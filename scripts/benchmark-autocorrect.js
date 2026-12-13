// Run without flags to validate the cases and report saved scores offline.
// --live sends at most one paid request per model and answer. --limit=1 runs a pilot.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import "../autocorrect.js";

const file = (name) => new URL("../" + name, import.meta.url);
const json = (name) => JSON.parse(readFileSync(file(name), "utf8"));
const samples = json("tests/fixtures/autocorrect-fr.json");
const exercises = new Map(json("data/exercises.json").map((e) => [e.id, e]));
const grammar = new Map(json("data/jlpt-n5-grammar.json").map((g) => [g.id, g]));
const frGrammar = json("data/locales/fr/grammar.json");
const fr = json("data/locales/fr/exercises.json");
const { assessGrammarPoints } = globalThis.JlptN5AutoCorrect;
const results = file(".cache/autocorrect-fr.jsonl");
// USD per million input, cached input and output tokens at Standard pricing.
const prices = { "gpt-6-luna": [0.10, 0.01, 0.50], "gpt-6.2-sol": [2, 0.10, 10] };
const models = Object.keys(prices);
const live = process.argv.includes("--live");
const limit = Number(process.argv.find((arg) => arg.startsWith("--limit="))?.slice(8) ?? samples.length);
assert.ok(Number.isInteger(limit) && limit >= 1 && limit <= 50);
assert.ok(samples.length <= 50);

// Recreate the French app's settings. Expected marks never enter the request.
async function prepare({ id, answer, again }) {
  const exercise = exercises.get(id);
  assert.ok(exercise && fr[id], id);
  const production = exercise.type === "production";
  const lesson = production
    ? { ...exercise, text: fr[id].translation }
    : { ...exercise, solution: fr[id].translation,
      referenceTranslations: { en: exercise.solution, fr: fr[id].translation } };
  const ids = exercise.grammarPointIds;
  assert.ok(again.every((g) => ids.includes(g)) && new Set(again).size === again.length, id);
  const expected = ids.map((g) => again.includes(g) ? "again" : "good");
  const grammarPoints = ids.map((g) => ({ ...grammar.get(g), ...frGrammar[g] }));
  const options = { lesson, grammarPoints, userAnswer: answer, locale: "fr", acceptedLocales: ["fr", "en"] };
  // Capture the exact request of the real grader before enabling network access.
  let request;
  await assessGrammarPoints({
    ...options, apiKey: "offline",
    fetchImpl: async (url, init) => {
      assert.equal(url, "https://api.openai.com/v1/responses");
      request = JSON.parse(init.body);
      return Response.json({status: "completed", output: [{type: "message", content: [
        {type: "output_text", text: JSON.stringify({ outcomes: ids.map(() => "again") })}
      ]}]});
    }
  });
  assert.ok(request, id + " would be graded locally");
  // The cache already distinguishes models. Keep all other settings identical to the app.
  const { model, ...body } = request;
  assert.ok(models.includes(model));
  const key = createHash("sha256").update(JSON.stringify(body)).digest("hex");
  return { id, ids, expected, options, key, body };
}

const cases = await Promise.all(samples.map(prepare));
assert.equal(new Set(cases.map((c) => c.key)).size, cases.length);
const history = existsSync(results)
  ? readFileSync(results, "utf8").split("\n").filter(Boolean).map(JSON.parse) : [];
const completed = new Map(history.map((r) => [r.key + r.model, r]));
console.log("Cases:", cases.length, "grammar marks:", cases.reduce((n, c) => n + c.ids.length, 0));

function loadKey() {
  const key = (process.env.OPENAI_API_KEY || readFileSync(file(".key"), "utf8")).trim()
    .replace(/^OPENAI_API_KEY=\s*/u, "").replace(/^(['"])(.+)\1$/u, "$2");
  if (!key || /\s/u.test(key)) throw new Error("Missing or invalid OpenAI key");
  return key;
}

async function grade(c, model, apiKey) {
  if (completed.has(c.key + model)) return;
  const start = performance.now();
  const row = { key: c.key, model, id: c.id };
  try {
    const ratings = await assessGrammarPoints({
      ...c.options, apiKey, signal: AbortSignal.timeout(45000),
      fetchImpl: async (url, init) => {
        assert.equal(url, "https://api.openai.com/v1/responses");
        const response = await fetch(url, { ...init, redirect: "error",
          body: JSON.stringify({ ...c.body, model }) });
        row.status = response.status;
        const payload = await response.json();
        if (!response.ok) {
          const code = payload.error?.code;
          if (/^[a-z_]{1,60}$/u.test(code)) row.error = code;
          return response;
        }
        const u = payload.usage;
        if (u) {
          row.input = u.input_tokens;
          row.cached = u.input_tokens_details?.cached_tokens ?? 0;
          row.output = u.output_tokens;
          row.reasoning = u.output_tokens_details?.reasoning_tokens ?? 0;
        }
        row.snapshot = payload.model;
        return Response.json(payload);
      }
    });
    row.actual = ratings.map((r) => r.outcome);
  } catch (error) {
    row.error ??= error.cause?.code || error.code || error.name;
  }
  row.ms = Math.round(performance.now() - start);
  if (row.status !== 200) {
    throw new Error([model, c.id, row.status || "network", row.error].join(" "));
  }
  appendFileSync(results, JSON.stringify(row) + "\n");
  completed.set(c.key + model, row);
}

function report(model) {
  let total = 0, correct = 0, exact = 0, valid = 0, falseGood = 0, falseAgain = 0, cost = 0;
  let inputTokens = 0, outputTokens = 0, over100 = 0;
  const times = [];
  for (const c of cases) {
    const row = completed.get(c.key + model);
    if (!row) continue;
    times.push(row.ms);
    const [input, cached, output] = prices[model];
    inputTokens += row.input;
    outputTokens += row.output;
    if (row.output > 100) over100++;
    cost += ((row.input - row.cached) * input + row.cached * cached + row.output * output) / 1e6;
    total += c.expected.length;
    if (!row.actual) {
      console.log(model, c.id, row.error);
      continue;
    }
    valid++;
    let mistakes = 0;
    c.expected.forEach((value, i) => {
      if (value === row.actual[i]) {
        correct++;
        return;
      }
      mistakes++;
      if (value === "again") falseGood++;
      else falseAgain++;
      console.log(model, c.id, c.ids[i], "expected", value, "got", row.actual[i]);
    });
    if (!mistakes) exact++;
  }
  if (!times.length) return;
  times.sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const medianMs = times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  console.log({ model, calls: times.length, valid, exact, correct, total, falseGood, falseAgain,
    medianMs, p95Ms: times[Math.ceil(times.length * 0.95) - 1], inputTokens, outputTokens,
    over100, usd: cost.toFixed(7) });
}

if (live) {
  const apiKey = loadKey();
  mkdirSync(file(".cache/"), {recursive: true});
  for (const [i, c] of cases.slice(0, limit).entries()) {
    if (models.every((m) => completed.has(c.key + m))) continue;
    const pair = i % 2 ? [...models].reverse() : models;
    const runs = await Promise.allSettled(pair.map((model) => grade(c, model, apiKey)));
    const failures = runs.filter((r) => r.status === "rejected");
    if (failures.length) {
      failures.forEach((r) => console.error(r.reason.message));
      process.exitCode = 1;
      break;
    }
    if ((i + 1) % 5 === 0) console.log("Finished", i + 1, "pairs");
    await delay(100);
  }
}
models.forEach(report);
