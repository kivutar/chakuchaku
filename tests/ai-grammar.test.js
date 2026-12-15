import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import * as FSRS from "ts-fsrs";
import "../exercise-selection.js";
import "../autocorrect.js";
import "../ai-grammar.js";
import "../conjugation.js";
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
const due = { due: "2026-01-01", reps: 4 };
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
  return { text, hints: Object.entries(mapping).map(([term, word]) => ({ word, terms: [term] })) };
}

function tokens(text) {
  return text.split(" ").map((item) => {
    const [surface, reading = surface, term = ""] = item.split("/");
    return { surface, reading, term };
  });
}

const sudden = [
  {
    purpose: "memory", topic: "family",
    tokens: tokens("弟/おとうと/弟 が 歌い/うたい/歌う 出し/だし ました 。"),
    highlights: [{ id: "stem-dasu", fragment: "出しました" }],
    en: translation("My younger brother suddenly started singing.", { 弟: "younger brother", 歌う: "singing" }),
    fr: translation("Mon petit frère s’est soudain mis à chanter.", { 弟: "petit frère", 歌う: "chanter" })
  },
  {
    purpose: "surprise", topic: "family",
    tokens: tokens("妹/いもうと/妹 が 泣き/なき/泣く 出し/だし ました 。"),
    highlights: [{ id: "stem-dasu", fragment: "出しました" }],
    en: translation("My younger sister suddenly started crying.", { 妹: "younger sister", 泣く: "crying" }),
    fr: translation("Ma petite sœur s’est soudain mise à pleurer.", { 妹: "petite sœur", 泣く: "pleurer" })
  }
];

const prepare = [
  {
    purpose: "request", topic: "travel",
    tokens: tokens("電車/でんしゃ/電車 の 切符/きっぷ/切符 を 買っ/かっ/買う て おい て ください 。"),
    highlights: [{ id: "te-oku", fragment: "ておいて" }, { id: "te-kudasai", fragment: "てください" }],
    en: translation("Please buy the train tickets in advance.", { 買う: "buy", 電車: "train", 切符: "tickets" }),
    fr: translation("Achète les billets de train à l’avance, s’il te plaît.", { 買う: "Achète", 切符: "billets", 電車: "train" })
  },
  {
    purpose: "request", topic: "school",
    tokens: tokens("教室/きょうしつ/教室 の 窓/まど/窓 を 開け/あけ/開ける て おい て ください 。"),
    highlights: [{ id: "te-oku", fragment: "ておいて" }, { id: "te-kudasai", fragment: "てください" }],
    en: translation("Please leave the classroom window open.", { 教室: "classroom", 窓: "window", 開ける: "open" }),
    fr: translation("Laisse la fenêtre de la salle de classe ouverte, s’il te plaît.", { 窓: "fenêtre", 教室: "salle de classe", 開ける: "ouverte" })
  }
];

const finish = [
  {
    purpose: "request", topic: "neighbourhood",
    tokens: tokens("この/この/この 本/ほん/本 を 読み/よみ/読む 終わっ/おわっ たら 、 図書館/としょかん/図書館 に 返し/かえし/返す て ください 。"),
    highlights: [{ id: "stem-owaru", fragment: "終わったら" }, { id: "tara-conditional", fragment: "たら" },
      { id: "te-kudasai", fragment: "てください" }],
    en: translation("When you finish reading this book, please return it to the library.",
      { この: "this", 本: "book", 読む: "reading", 図書館: "library", 返す: "return" }),
    fr: translation("Quand tu auras fini de lire ce livre, rends-le à la bibliothèque, s’il te plaît.",
      { この: "ce", 本: "livre", 読む: "lire", 図書館: "bibliothèque", 返す: "rends" })
  },
  {
    purpose: "request", topic: "school",
    tokens: tokens("この/この/この 手紙/てがみ/手紙 を 書き/かき/書く 終わっ/おわっ たら 、 先生/せんせい/先生 に 見せ/みせ/見せる て ください 。"),
    highlights: [{ id: "stem-owaru", fragment: "終わったら" }, { id: "tara-conditional", fragment: "たら" },
      { id: "te-kudasai", fragment: "てください" }],
    en: translation("When you finish writing this letter, please show it to the teacher.",
      { この: "this", 手紙: "letter", 書く: "writing", 先生: "teacher", 見せる: "show" }),
    fr: translation("Quand tu auras fini d’écrire cette lettre, montre-la au professeur, s’il te plaît.",
      { この: "cette", 手紙: "lettre", 書く: "écrire", 先生: "professeur", 見せる: "montre" })
  }
];

const examples = [
  [["stem-dasu"], sudden, ["弟が歌い出しました。", "妹が泣き出しました。"]],
  [["te-oku", "te-kudasai"], prepare, ["電車の切符を買っておいてください。", "教室の窓を開けておいてください。"]],
  [["stem-owaru", "tara-conditional", "te-kudasai"], finish,
    ["この本を読み終わったら、図書館に返してください。", "この手紙を書き終わったら、先生に見せてください。"]]
];

const wordId = (term) => catalogue.words.find((w) => w.term === term).id;
const attempt = (id, outcome = "good", type) => ({
  grammarRatings: [{ grammarPointId: id, outcome }], type,
  text: "private history", answer: "private answer"
});
const practice = (id, n, outcome, type) => Array.from({ length: n }, () => attempt(id, outcome, type));

test("every studied point is eligible without authored examples, with level limits", () => {
  assert.equal(select([]), undefined);
  assert.equal(ai.selectPlan(basics, { ...options, cards: { "stem-dasu": due } }), undefined);
  const empty = ai.indexCatalogue({ ...data, exercises: [], available: () => true });
  assert.equal(empty.grammar.length, data.grammarPointById.size);
  assert.ok(basics.grammar.every((p) => p.introducedAt === "n5"));
  for (const { id } of empty.grammar) {
    const plan = ai.selectPlan(empty, { cards: { [id]: due } });
    assert.equal(plan.primary, id);
    assert.deepEqual(plan.targets.map((p) => p.id), [id]);
  }
  assert.equal(select(["stem-dasu"], { vocabularyCards: {} }).words.has("泣く"), false);
  assert.equal(select(["stem-dasu"]).words.has("泣く"), true);
  assert.equal(select(["aru-existence"]).words.has("泣く"), false);
});

test("prioritize due points, repeated directional misses and likely forgetting, with a cooldown", () => {
  const ids = ["te-oku", "stem-dasu", "wa-topic"];
  const cards = { "te-oku": due, "stem-dasu": later, "wa-topic": later };
  assert.equal(select(ids, { cards }).primary, "te-oku");
  const history = [...practice("stem-dasu", 3, "again"), ...practice("wa-topic", 4)];
  assert.equal(select(ids, { cards, exerciseHistory: history }).primary, "stem-dasu");
  assert.equal(select(ids, { cards, exerciseHistory: history, forcedExerciseType: "production" }).primary, "te-oku");
  assert.equal(select(ids, { exerciseHistory: [attempt("te-oku")] }).primary, "stem-dasu");
  const old = { ...due, last_review: "2026-01-02", state: 2, reps: 12, lapses: 0 };
  assert.equal(select(ids, { cards: {
    "te-oku": { ...old, stability: 80 }, "stem-dasu": { ...old, stability: 1 }
  } }).primary, "stem-dasu");
});

test("adjust complexity to recent ratings and keep production prerequisites", () => {
  const ids = ["te-oku", "stem-dasu", "te-kudasai", "verb-masu", "wa-topic"];
  const planFor = (good) => select(ids, { exerciseHistory: [
    ...practice("wa-topic", 20 - good, "again"), ...practice("wa-topic", good)
  ] });
  assert.equal(planFor(15).maxPoints, 1);
  assert.equal(planFor(16).maxPoints, 2);
  assert.equal(planFor(17).maxPoints, 3);
  assert.equal(planFor(17).production, false);
  const ready = [1, 2].map((n) => ({
    ...attempt("te-oku"), source: "ai", exerciseId: "ai-grammar-" + n
  }));
  const writingGap = [...ready, ...practice("te-oku", 2, "again", "production"), ...practice("wa-topic", 3)];
  const plan = select(ids, { exerciseHistory: writingGap });
  assert.equal(plan.production, true);
  assert.equal(plan.primary, "te-oku");
  assert.equal(plan.maxPoints, 1);
  assert.equal(select(ids, { exerciseHistory: writingGap.slice(2) }).production, false);
  assert.equal(select(ids, { exerciseHistory: [...ready, ...practice("wa-topic", 5)] }).production, false);
  assert.equal(select(ids, { exerciseHistory: [...ready, ...practice("wa-topic", 10)] }).production, true);
});

test("personalize the brief from vocabulary and conjugation, without sending examples or learner records", async () => {
  const exerciseHistory = [
    { section: "vocabulary", vocabularyId: wordId("泣く"), outcome: "again" },
    { section: "conjugation", conjugationRatings: [{ conjugationPointId: "godan-plain-past-negative", outcome: "again" }] },
    { source: "ai", text: "private history", answer: "private answer" }
  ];
  const plan = select(["stem-dasu"], { exerciseHistory,
    conjugationCards: { "godan-plain-past-negative": later, "godan-polite-present": due } });
  const calls = [];
  const [lesson] = await generate(plan, sudden, { calls });
  assert.equal(lesson.text, "妹が泣き出しました。");
  const input = JSON.parse(calls[0].input);
  assert.deepEqual(input.focusWords, ["泣く"]);
  assert.deepEqual(input.conjugation, { group: "godan", form: "plain-past-negative" });
  assert.equal(input.targets[0].id, "stem-dasu");
  assert.doesNotMatch(JSON.stringify(calls), /private history|grammarRatings|vocabularyCards|last_review/u);
  assert.doesNotMatch(JSON.stringify(calls[0]), /frame|slot|。[^ ]*[ぁ-ゖ]|妹が泣き/u);
  for (const e of catalogue.exercises) {
    assert.ok(!calls[0].input.includes(e.type === "production" ? e.solution : e.text));
  }
});

test("replacement preserves only the tested points and direction and varies the context", async () => {
  const ids = ["te-oku", "te-kudasai", "verb-masu"];
  const first = select(ids, { forcedExerciseType: "production" });
  const [lesson] = await generate(first, prepare);
  const previous = { primary: first.primary, required: lesson.grammarPointIds, production: first.production };
  const seen = new Map([[ai.fingerprint(lesson.solution), lesson.aiContext]]);
  const next = select(ids, { previous, seen });
  assert.deepEqual(next.targets.map((t) => t.id), ["te-oku", "te-kudasai"]);
  assert.equal(next.production, true);
  assert.ok(!next.suggestedTopics.includes("travel"));
  assert.ok(!next.suggestedPurposes.includes("request"));
  const [replacement] = await generate(next, prepare);
  assert.equal(replacement.solution, "教室の窓を開けておいてください。");
  const wrong = structuredClone(prepare[1]);
  wrong.highlights.pop();
  assert.deepEqual(await generate(next, [wrong]), []);
  const [only, extra] = await generate(first, [prepare[0], wrong]);
  assert.deepEqual(only.grammarPointIds, lesson.grammarPointIds);
  assert.equal(extra, undefined);
});

test("rank a fresh structure ahead of another noun swap, even with no shared words", async () => {
  const ids = ["te-oku", "te-kudasai"];
  const [first] = await generate(select(ids), prepare);
  const plan = select(ids, { exerciseHistory: [{
    source: "ai", text: first.text, aiContext: first.aiContext
  }] });
  const novel = {
    purpose: "request", topic: "school",
    tokens: tokens("窓/まど/窓 は 開け/あけ/開ける て おい て ください 。"),
    highlights: prepare[0].highlights,
    en: translation("Please leave the window open.", { 窓: "window", 開ける: "open" }),
    fr: translation("Laisse la fenêtre ouverte, s’il te plaît.", { 窓: "fenêtre", 開ける: "ouverte" })
  };
  const [lesson] = await generate(plan, [prepare[1], novel]);
  assert.equal(lesson.text, "窓は開けておいてください。");
});

test("prefer a useful discovery or question over a trivial existence statement for a confident learner", async () => {
  const plan = select([], {
    cards: { "aru-existence": due, "wa-topic": later, "verb-masu": later },
    exerciseHistory: practice("wa-topic", 10), vocabularyCards: {}
  });
  const highlights = [{ id: "aru-existence", fragment: "があります" }];
  const candidates = [
    {
      purpose: "other", topic: "school", highlights,
      tokens: tokens("学校/がっこう/学校 に 窓/まど/窓 が あります 。"),
      en: translation("There are windows at school.", { 学校: "school", 窓: "windows" }),
      fr: translation("Il y a des fenêtres à l’école.", { 学校: "école", 窓: "fenêtres" })
    },
    {
      purpose: "question", topic: "travel", highlights,
      tokens: tokens("駅/えき/駅 の 近く/ちかく/近く に 銀行/ぎんこう/銀行 が あります か ？"),
      en: translation("Is there a bank near the station?", { 駅: "station", 近く: "near", 銀行: "bank" }),
      fr: translation("Y a-t-il une banque près de la gare ?", { 駅: "gare", 近く: "près", 銀行: "banque" })
    }
  ];
  assert.equal(plan.difficulty, "stretch");
  assert.equal(plan.primary, "aru-existence");
  const [preferred] = await generate(plan, candidates);
  assert.equal(preferred.text, "駅の近くに銀行がありますか？");
  const reviewed = await generate(plan, candidates, { accepted: [false, true] });
  assert.deepEqual(reviewed.map((lesson) => lesson.text), [preferred.text]);
});

for (const [ids, candidates, japanese] of examples) {
  test("bilingual hints and silent exercises in both directions for " + ids.join(", "), async () => {
    for (const locale of ["en", "fr"]) {
      for (const forcedExerciseType of ["production", "recognition"]) {
        const plan = select(ids, { forcedExerciseType, exerciseHistory: practice("wa-topic", 10, "good", forcedExerciseType) });
        const calls = [];
        const lessons = await generate(plan, candidates, { locale, calls });
        assert.equal(calls.length, 2);
        assert.equal(lessons.length, 2);
        for (const [i, lesson] of lessons.entries()) {
          assert.equal(lesson.source, "ai");
          assert.equal(lesson.section, "grammar");
          assert.equal(Object.hasOwn(lesson, "audio"), false);
          assert.equal(lesson.grammarPointIds[0], ids[0]);
          assert.deepEqual(new Set(lesson.grammarPointIds), new Set(ids));
          assert.equal(lesson.tokens.map((t) => t.surface).join(""), japanese[i]);
          assert.ok(lesson.kanjiIds.every((id) => data.kanjiById.has(id)));
          assert.equal(lesson.vocabularyIds.length, candidates[i].tokens.filter((t) => t.term).length);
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

test("overlapping targets can start inside a conjugation without changing readings or grading", async () => {
  const plan = select(["te-oku", "te-kudasai"]);
  const candidate = structuredClone(prepare[0]);
  candidate.tokens = tokens("電車/でんしゃ/電車 の 切符/きっぷ/切符 を 買って/かって/買う おいて ください 。");
  const calls = [];
  const [lesson] = await generate(plan, [candidate], { calls });
  assert.equal(calls.length, 2);
  assert.equal(lesson.text, "電車の切符を買っておいてください。");
  assert.equal(lesson.tokens[4].reading, "かって");
  assert.deepEqual(lesson.grammarHighlights.map((span) => span.fragment), ["ておいて", "てください"]);
  const grammarPoints = lesson.grammarPointIds.map((id) => data.grammarPointById.get(id));
  await globalThis.JlptN5AutoCorrect.assessGrammarPoints({
    apiKey: "test-key", lesson, grammarPoints, userAnswer: "Je ne sais pas.", locale: "fr",
    fetchImpl: async (url, options) => {
      const { grammar } = JSON.parse(JSON.parse(options.body).input);
      assert.deepEqual(grammar.map((p) => p.expression), ["ておいて", "てください"]);
      return { ok: true, json: async () => ({
        status: "completed", output: [{ type: "message", content: [
          { type: "output_text", text: JSON.stringify({ outcomes: ["again", "again"] }) }
        ] }]
      }) };
    }
  });
  candidate.highlights[0].fragment = "て";
  assert.deepEqual(await generate(plan, [candidate]), []);
  candidate.highlights[0].fragment = "車";
  assert.deepEqual(await generate(plan, [candidate]), []);
});

test("derive omitted kana readings and match French hint typography without changing the displayed text", async () => {
  const plan = select(["te-oku", "te-kudasai"], { forcedExerciseType: "production" });
  const candidate = structuredClone(prepare[1]);
  candidate.tokens[1].reading = "";
  candidate.tokens.at(-1).surface = "!";
  candidate.fr.text = "Laisse la fenêtre de la salle de classe ouverte, s’il te plaît !";
  const [lesson] = await generate(plan, [candidate]);
  assert.equal(lesson.solution, "教室の窓を開けておいてください！");
  assert.equal(lesson.tokens[1].reading, "の");
  assert.equal(lesson.text, candidate.fr.text);
  assert.equal(lesson.promptVocabularyHints[0].word, "salle de classe");
  assert.equal(split(lesson.text, lesson.promptVocabularyHints, "fr").filter((p) => p.hint).length, 3);
  candidate.tokens[0].reading = "";
  assert.deepEqual(await generate(plan, [candidate]), []);
  const letter = structuredClone(finish[1]);
  letter.fr.hints.find((h) => h.word === "écrire").word = "d'écrire";
  const advanced = select(examples[2][0], { forcedExerciseType: "production",
    exerciseHistory: practice("wa-topic", 10, "good", "production") });
  const [production] = await generate(advanced, [letter]);
  assert.equal(production.promptVocabularyHints[2].word, "d’écrire");
});

test("unusable candidates never trigger a second request", async () => {
  const plan = select(["te-oku", "te-kudasai"]);
  for (const mutate of [
    (c) => { c.tokens[4].surface = "買い"; },
    (c) => { c.tokens[2].term = "vocab-made-up"; },
    (c) => { c.tokens[4].term = "返す"; },
    (c) => { c.tokens[2].reading = "きぷ"; },
    (c) => { c.tokens[2].term = ""; },
    (c) => { c.tokens.push(...tokens("。")); },
    (c) => { c.tokens.unshift(...tokens("あ".repeat(28))); },
    (c) => { c.highlights[0].id = "made-up"; },
    (c) => { c.highlights[0].fragment = "てある"; },
    (c) => { c.highlights[0].fragment = "て"; },
    (c) => { c.highlights.shift(); },
    (c) => { c.highlights[1].id = "te-oku"; },
    (c) => { c.highlights.push(c.highlights[0]); },
    (c) => { c.fr.hints.pop(); },
    (c) => { c.en.hints[0].terms = ["切符"]; },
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
  const beginner = select(["stem-dasu"], { vocabularyCards: {} });
  assert.deepEqual(await generate(beginner, [sudden[1]]), []);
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

function practiceSession() {
  const button = () => ({ focus() {} });
  const context = {
    AbortController, window: { setTimeout, clearTimeout }, navigator: { onLine: true },
    t: (key) => key, getUserLocale: () => "fr", splitPlainSentenceWithHints: split,
    aiSession: { catalogue, seen: new Map() }, openAiApiKey: "test", forcedExerciseType: "recognition",
    currentLesson: { section: "grammar" }, resultReviewRecorded: false, aiRequest: undefined,
    aiDialog: { open: true, close() { this.open = false; }, showModal() { this.open = true; } },
    aiCancel: button(), aiStatus: {}, aiRetry: button(), aiConfirm: button(),
    mainElement: {}, profileMenuContainer: {}, aiLoader: { hidden: true },
    aiProgress: button(), aiAnother: button(), actionButton: button(),
    cancelAutoCorrect() {}, recorded: 0, exerciseSubmitted: false,
    JlptN5Srs: { readSrsData: () => ({ cards: { "stem-dasu": due }, vocabularyCards }) },
    JlptN5Stats: { readLearningStats: () => ({ exerciseHistory: [] }) },
    JlptN5AiGrammar: { ...ai, generate: async () => [] },
    getJapaneseText: (l) => l.text
  };
  runInNewContext(source.slice(source.indexOf("function showAiDialog("), source.indexOf("function toggleAiGrammar("))
    + source.slice(source.indexOf("function handleAction("), source.indexOf("function handleTranslationInputKeydown(")), context);
  context.recordCurrentGrammarReviews = () => context.recorded++;
  context.showGrammarLesson = (lesson) => {
    context.currentLesson = lesson;
    context.resultReviewRecorded = false;
  };
  return context;
}

test("after Next a failed generation can use the unused reviewed alternative exactly once", async () => {
  const ctx = practiceSession();
  const lessons = await generate(select(["stem-dasu"]), sudden);
  let requests = 0;
  ctx.JlptN5AiGrammar.generate = async () => ++requests === 1 ? lessons : [];
  await ctx.requestAiLesson();
  assert.equal(ctx.currentLesson.id, lessons[0].id);
  ctx.exerciseSubmitted = true;
  ctx.grammarRatings = new Map([["stem-dasu", "good"]]);
  ctx.handleAction();
  ctx.handleAction();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(ctx.recorded, 1);
  assert.equal(requests, 2);
  assert.equal(ctx.currentLesson.id, lessons[1].id);
  assert.equal(ctx.aiSession.seen.size, 2);
  assert.equal(ctx.aiSession.alternative, undefined);
  assert.equal(ctx.aiDialog.open, false);
  ctx.handleAction();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(ctx.recorded, 2);
  assert.equal(requests, 3);
  assert.equal(ctx.aiDialog.open, true);
  assert.match(ctx.aiStatus.textContent, /aiGrammar.failed/);
  assert.equal(ctx.aiRetry.hidden, false);
});

test("retry keeps the primary target and direction without resubmitting the previous review", async () => {
  const ctx = practiceSession();
  const [first, second] = await generate(select(["stem-dasu"]), sudden);
  const plans = [];
  ctx.JlptN5AiGrammar.generate = async ({ plan, onReview }) => {
    plans.push(plan);
    onReview();
    return plans.length === 1 ? [first] : plans.length === 2 ? [] : [second];
  };
  await ctx.requestAiLesson();
  ctx.exerciseSubmitted = true;
  ctx.grammarRatings = new Map([["stem-dasu", "again"]]);
  ctx.handleAction();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(plans.length, 2);
  assert.match(ctx.aiStatus.textContent, /aiGrammar.rejected/);
  assert.match(ctx.aiStatus.textContent, /aiGrammar.retryCost/);
  assert.equal(ctx.aiRetry.hidden, false);
  await ctx.aiRetry.onclick();
  assert.equal(ctx.recorded, 1);
  assert.equal(ctx.currentLesson.id, second.id);
  assert.equal(ctx.aiDialog.open, false);
  assert.equal(plans.length, 3);
  assert.equal(plans[2].primary, plans[1].primary);
  assert.equal(plans[2].production, plans[1].production);
  assert.equal(plans[2].excluded.has(ai.fingerprint(first.text)), true);
});

test("timeout and API failures have distinct feedback and never start another paid call", async () => {
  const ctx = practiceSession();
  for (const [error, message, canRetry] of [
    [{ code: "max_output_tokens" }, "incomplete", true], [{ status: 503 }, "unavailable", true],
    [{ status: 429 }, "limit", false], [{ status: 401 }, "invalidKey", false]
  ]) {
    let count = 0;
    ctx.JlptN5AiGrammar.generate = async () => { count++; throw error; };
    await ctx.requestAiLesson();
    assert.equal(count, 1);
    assert.ok(ctx.aiStatus.textContent.startsWith("aiGrammar." + message));
    assert.equal(ctx.aiRetry.hidden, !canRetry);
  }
  ctx.window.setTimeout = (callback) => callback();
  ctx.JlptN5AiGrammar.generate = async ({ signal }) => signal.throwIfAborted();
  await ctx.requestAiLesson();
  assert.match(ctx.aiStatus.textContent, /aiGrammar.timeout/);
  assert.equal(ctx.aiRetry.hidden, false);
});

test("the full-screen loader ignores late responses after cancelling a replacement", async () => {
  const pending = [];
  const context = {
    AbortController, window: { setTimeout, clearTimeout }, navigator: { onLine: true },
    t: (key) => key, getUserLocale: () => "fr", splitPlainSentenceWithHints: split,
    aiSession: { catalogue, seen: new Map() }, openAiApiKey: "test", forcedExerciseType: undefined,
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
  assert.deepEqual(one.aiContext, lessons[0].aiContext);
  assert.equal(one.text, lessons[0].text);
  assert.equal(one.solution, lessons[0].solution);
  assert.equal(one.answer, "answer");
  const next = (last) => select(ids, { exerciseHistory: [one, one, one, last] }).production;
  assert.equal(next(one), false);
  assert.equal(next({ ...two, type: "production" }), false);
  assert.equal(next(two), true);
});
