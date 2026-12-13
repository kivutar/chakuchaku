import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import * as FSRS from "ts-fsrs";
import "../exercise-selection.js";
import "../autocorrect.js";
import "../ai-grammar.js";
import "../learning-stats.js";
import "../progress.js";
import "../settings.js";

globalThis.FSRS = FSRS;
await import("../srs.js");
const ai = globalThis.JlptN5AiGrammar;
const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const index = (name) => new Map(JSON.parse(read("data/jlpt-n5-" + name + ".json")).map((e) => [e.id, e]));
const source = read("app.js");
const split = runInNewContext(source.slice(
  source.indexOf("function isPlainWordCharacter("), source.indexOf("function renderPlainSentence(")
) + "\nsplitPlainSentenceWithHints");
const data = {
  grammarPointById: index("grammar"), vocabularyById: index("vocabulary"), kanjiById: index("kanji"),
  exercises: JSON.parse(read("data/exercises.json"))
};
const catalogue = ai.indexCatalogue({ ...data, available: () => true });
const basics = ai.indexCatalogue({ ...data, available: (level) => level === "n5" });
const due = { due: "2026-01-01" };
const later = { due: "2027-01-01" };
const now = new Date("2026-12-01");
const vocabularyCards = Object.fromEntries([...data.vocabularyById.keys()].map((id) => [id, later]));
const options = { now, vocabularyCards, exerciseHistory: [], random: () => 0 };
function select(ids, extra = {}) {
  const cards = Object.fromEntries(ids.map((id) => [id, due]));
  return ai.selectPlan(catalogue, { ...options, cards, ...extra });
}

async function generate(plan, candidates, { accepted, locale = "fr", calls = [], ...extra } = {}) {
  return ai.generate({
    apiKey: "fake-key", catalogue, plan, split, locale,
    fetchImpl: async (url, options) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      assert.equal(url, "https://api.openai.com/v1/responses");
      assert.equal(body.model, "gpt-6.2-sol");
      assert.deepEqual(body.reasoning, { effort: "low" });
      assert.equal(body.store, false);
      assert.equal(body.text.format.strict, true);
      assert.doesNotMatch(options.body, /fake-key|private answer|2026-01-01|vocab-/u);
      const review = body.text.format.name === "review_exercises";
      const result = review
        ? { accepted: accepted ?? JSON.parse(body.input).candidates.map(() => true) }
        : { candidates };
      return { ok: true, json: async () => ({
        status: "completed", output: [{ type: "message", content: [
          { type: "output_text", text: JSON.stringify(result) }
        ] }]
      }) };
    }, ...extra
  });
}

function translation(text, mapping) {
  return { text, hints: Object.entries(mapping).map(([slot, word]) => ({ word, slots: [slot] })) };
}

const sudden = [
  {
    slots: { person: "弟", sudden: "歌い" },
    en: translation("My younger brother suddenly started singing.", { person: "younger brother", sudden: "singing" }),
    fr: translation("Mon petit frère s’est soudain mis à chanter.", { person: "petit frère", sudden: "chanter" })
  },
  {
    slots: { person: "妹", sudden: "泣き" },
    en: translation("My younger sister suddenly started crying.", { person: "younger sister", sudden: "crying" }),
    fr: translation("Ma petite sœur s’est soudain mise à pleurer.", { person: "petite sœur", sudden: "pleurer" })
  }
];

const prepare = [
  {
    slots: { modifier: "電車", object: "切符", prepare: "買っ" },
    en: translation("Please buy the train tickets in advance.", { prepare: "buy", modifier: "train", object: "tickets" }),
    fr: translation("Achète les billets de train à l’avance, s’il te plaît.", { prepare: "Achète", object: "billets", modifier: "train" })
  },
  {
    slots: { modifier: "教室", object: "窓", prepare: "開け" },
    en: translation("Please leave the classroom window open.", { modifier: "classroom", object: "window", prepare: "open" }),
    fr: translation("Laisse la fenêtre de la salle de classe ouverte, s’il te plaît.", { object: "fenêtre", modifier: "salle de classe", prepare: "ouverte" })
  }
];

const finish = [
  {
    slots: { which: "この", document: "本", finish: "読み", recipient: "図書館", request: "返し" },
    en: translation("When you finish reading this book, please return it to the library.",
      { which: "this", document: "book", finish: "reading", recipient: "library", request: "return" }),
    fr: translation("Quand tu auras fini de lire ce livre, rends-le à la bibliothèque, s’il te plaît.",
      { which: "ce", document: "livre", finish: "lire", recipient: "bibliothèque", request: "rends" })
  },
  {
    slots: { which: "この", document: "手紙", finish: "書き", recipient: "先生", request: "見せ" },
    en: translation("When you finish writing this letter, please show it to the teacher.",
      { which: "this", document: "letter", finish: "writing", recipient: "teacher", request: "show" }),
    fr: translation("Quand tu auras fini d’écrire cette lettre, montre-la au professeur, s’il te plaît.",
      { which: "cette", document: "lettre", finish: "écrire", recipient: "professeur", request: "montre" })
  }
];

const examples = [
  [["stem-dasu"], sudden, ["弟が歌い出しました。", "妹が泣き出しました。"]],
  [["te-oku", "te-kudasai"], prepare, ["電車の切符を買っておいてください。", "教室の窓を開けておいてください。"]],
  [["stem-owaru", "tara-conditional", "te-kudasai"], finish,
    ["この本を読み終わったら、図書館に返してください。", "この手紙を書き終わったら、先生に見せてください。"]]
];

test("all constructions resolve to local grammar, dictionary tokens and valid spans", () => {
  assert.equal(catalogue.frames.length, 43);
  assert.ok(basics.frames.length > 10);
  for (const { tokens, slots, grammarPointIds, grammarHighlights } of catalogue.frames) {
    assert.ok(grammarPointIds.length >= 1 && grammarPointIds.length <= 3);
    assert.deepEqual([...new Set(grammarPointIds)], grammarPointIds);
    assert.deepEqual(grammarHighlights.map((h) => h.grammarPointId), grammarPointIds);
    for (const { tokenStart, tokenEnd } of grammarHighlights) {
      assert.ok(tokenStart >= 0 && tokenEnd > tokenStart && tokenEnd < tokens.length);
    }
    assert.deepEqual(tokens.filter((t) => /[a-z]/u.test(t)), slots);
    for (const slot of slots) {
      assert.ok(catalogue.banks[slot].length > 0);
      for (const token of catalogue.banks[slot]) {
        assert.ok(data.vocabularyById.has(token.vocabularyId));
        assert.ok(token.reading);
      }
    }
  }
  for (const frame of basics.frames) {
    for (const id of frame.grammarPointIds) {
      assert.equal(data.grammarPointById.get(id).introducedAt, "n5");
    }
  }
});

test("only previously studied points, due first, same targets on replacement", () => {
  assert.equal(select([]), undefined);
  assert.equal(ai.selectPlan(basics, { ...options, cards: { "stem-dasu": due } }), undefined);
  const plan = select([], { cards: { "te-oku": later, "stem-dasu": due } });
  assert.equal(plan.primary, "stem-dasu");
  const next = select(["te-oku", "te-kudasai", "stem-dasu"], { previous: plan });
  assert.deepEqual(next.frame, plan.frame);
  const beginner = select(["stem-dasu"], { vocabularyCards: {} });
  assert.equal(beginner.choices.sudden.has("泣き"), false);
  assert.equal(next.choices.sudden.has("泣き"), true);
});

for (const [ids, candidates, japanese] of examples) {
  test("bilingual hints and silent exercises in both directions for " + ids.join(", "), async () => {
    for (const locale of ["en", "fr"]) {
      for (const forcedExerciseType of ["production", "recognition"]) {
        const plan = select(ids, { forcedExerciseType, exerciseHistory: [{ answer: "private answer" }] });
        const calls = [];
        const lessons = await generate(plan, candidates, { locale, calls });
        assert.equal(calls.length, 2);
        assert.equal(lessons.length, 2);
        for (const [i, lesson] of lessons.entries()) {
          assert.equal(lesson.source, "ai");
          assert.equal(lesson.section, "grammar");
          assert.equal(Object.hasOwn(lesson, "audio"), false);
          assert.deepEqual(lesson.grammarPointIds, ids);
          assert.equal(lesson.tokens.map((t) => t.surface).join(""), japanese[i]);
          assert.ok(lesson.kanjiIds.every((id) => data.kanjiById.has(id)));
          assert.equal(lesson.vocabularyIds.length, Object.keys(candidates[i].slots).length);
          if (forcedExerciseType === "production") {
            assert.equal(lesson.solution, japanese[i]);
            assert.equal(lesson.text, candidates[i][locale].text);
            assert.deepEqual(lesson.promptVocabularyHints.flatMap((h) => h.vocabularyIds), lesson.vocabularyIds);
          } else {
            assert.equal(lesson.text, japanese[i]);
            assert.equal(lesson.solution, candidates[i][locale].text);
            assert.equal(lesson.referenceTranslations.en, candidates[i].en.text);
            assert.equal(lesson.referenceTranslations.fr, candidates[i].fr.text);
          }
          if (ids.length === 2) {
            assert.deepEqual(lesson.grammarHighlights.map(({ tokenStart, tokenEnd }) =>
              lesson.tokens.slice(tokenStart, tokenEnd).map((token) => token.surface).join("")
            ), ["ておいて", "てください"]);
          }
        }
      }
    }
  });
}

test("unusable candidates never trigger a second request", async () => {
  const plan = select(["te-oku", "te-kudasai"]);
  for (const mutate of [
    (c) => { c.slots.prepare = "買い"; },
    (c) => { c.slots.object = "vocab-made-up"; },
    (c) => { c.slots.extra = "旅行"; },
    (c) => { c.fr.hints.pop(); },
    (c) => { c.en.hints[0].slots = ["object"]; },
    (c) => { c.en.hints[0].word = "bu"; },
    (c) => { c.en.text += " buy"; },
    (c) => { c.fr.text += " 買って"; },
    (c) => { c.en.text += " word".repeat(20); }
  ]) {
    const candidate = structuredClone(prepare[0]);
    mutate(candidate);
    const calls = [];
    assert.deepEqual(await generate(plan, [candidate], { calls }), []);
    assert.equal(calls.length, 1);
  }
  const expanded = { ...plan, frame: { ...plan.frame, tokens: [...plan.frame.tokens, "あ".repeat(28)] } };
  assert.deepEqual(await generate(expanded, prepare), []);
});

test("deduplicate against catalogue and recent history in either direction, fail closed on review", async () => {
  const [ids, candidates, japanese] = examples[0];
  const plan = select(ids, { exerciseHistory: [
    { type: "production", solution: japanese[0], source: "ai" },
    { text: japanese[1].replace("。", "！"), source: "ai" }
  ] });
  assert.deepEqual(await generate(plan, candidates), []);
  const fresh = select(ids);
  assert.deepEqual(await generate(fresh, candidates, { catalogue: {
    ...catalogue, excluded: new Set(japanese.map(ai.fingerprint))
  } }), []);
  assert.equal((await generate(fresh, [sudden[0], sudden[0]])).length, 1);
  assert.deepEqual(await generate(fresh, candidates, { accepted: [true] }), []);
  assert.deepEqual(await generate(fresh, candidates, { accepted: [false, "yes"] }), []);
  const accepted = await generate(fresh, candidates, { accepted: [false, true] });
  assert.deepEqual(accepted.map((lesson) => lesson.text), [japanese[1]]);
  const calls = [];
  assert.deepEqual(await generate(fresh, candidates, { apiKey: "", calls }), []);
  assert.equal(calls.length, 0);
  const controller = new AbortController();
  await assert.rejects(generate(fresh, candidates, {
    signal: controller.signal, onReview: () => controller.abort(), calls
  }), { name: "AbortError" });
  assert.equal(calls.length, 1);
});

test("the full-screen loader ignores late responses after cancelling a replacement", async () => {
  const pending = [];
  const context = {
    AbortController, window: { setTimeout, clearTimeout }, navigator: { onLine: true },
    t: (key) => key, getUserLocale: () => "fr", splitPlainSentenceWithHints: split,
    aiSession: { catalogue, seen: new Set() }, openAiApiKey: "test", forcedExerciseType: undefined,
    currentLesson: { source: "ai" }, resultReviewRecorded: false, aiRequest: undefined,
    aiDialog: { open: true, close() { this.open = false; } },
    mainElement: {}, profileMenuContainer: {}, aiLoader: { hidden: true },
    aiProgress: { focus() {} }, aiAnother: { focus() {} },
    JlptN5Srs: { readSrsData: () => ({}) }, JlptN5Stats: { readLearningStats: () => ({}) },
    JlptN5AiGrammar: {
      selectPlan: () => ({}),
      generate: ({ signal, onReview }) => new Promise((resolve) => {
        pending.push({ signal, onReview, resolve });
      })
    }
  };
  runInNewContext(source.slice(
    source.indexOf("function showAiLoader("), source.indexOf("function toggleAiGrammar(")
  ), context);
  const shown = [];
  context.displayGeneratedLesson = (lesson) => shown.push(lesson.id);
  const first = context.requestAiLesson(true);
  assert.equal(context.aiDialog.open, false);
  assert.equal(context.aiLoader.hidden, false);
  assert.equal(context.mainElement.inert, true);
  assert.equal(context.profileMenuContainer.inert, true);
  context.cancelAiPrompt();
  assert.equal(pending[0].signal.aborted, true);
  assert.equal(context.aiLoader.hidden, true);
  assert.equal(context.mainElement.inert, false);

  const second = context.requestAiLesson(true);
  pending[0].onReview();
  pending[0].resolve([{ id: "stale" }]);
  await first;
  assert.equal(context.aiProgress.textContent, "aiGrammar.loading");
  assert.equal(context.aiLoader.hidden, false);
  pending[1].onReview();
  assert.equal(context.aiProgress.textContent, "aiGrammar.review");
  pending[1].resolve([{ id: "current" }]);
  await second;
  assert.deepEqual(shown, ["current"]);
  assert.equal(context.aiLoader.hidden, true);
  assert.equal(context.mainElement.inert, false);
  assert.equal(context.profileMenuContainer.inert, false);
});

test("backup preserves AI history and distinct completed recognitions unlock production", async () => {
  const ids = ["stem-dasu"];
  const lessons = await generate(select(ids), sudden);
  const storage = () => {
    const values = new Map();
    return {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key)
    };
  };
  const a = storage();
  const b = storage();
  const stats = globalThis.JlptN5Stats;
  const progress = globalThis.JlptN5Progress;
  for (const lesson of lessons) {
    const { submittedAt } = stats.recordExerciseAttempt(lesson, "answer", { storage: a }).exerciseHistory.at(-1);
    stats.recordExerciseGrammarRatings(lesson.id, submittedAt, [
      { grammarPointId: ids[0], outcome: "good" }
    ], { storage: a });
  }
  progress.importBackup(progress.serializeBackup({ storage: a }), { storage: b });
  const [one, two] = stats.readLearningStats({ storage: b }).exerciseHistory;
  assert.equal(one.source, "ai");
  assert.equal(one.text, lessons[0].text);
  assert.equal(one.solution, lessons[0].solution);
  assert.equal(one.answer, "answer");
  const next = (last) => select(ids, { exerciseHistory: [one, one, one, last] }).frame.type;
  assert.equal(next(one), undefined);
  assert.equal(next({ ...two, type: "production" }), undefined);
  assert.equal(next(two), "production");
});
