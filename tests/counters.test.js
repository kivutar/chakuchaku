import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import * as FSRS from "ts-fsrs";
import "../vocabulary.js";
import "../counters.js";
import "../curriculum.js";
import "../learning-stats.js";
import "../statistics.js";
globalThis.FSRS = FSRS;
await import("../srs.js");

const counters = globalThis.JlptN5Counters;
const vocab = globalThis.JlptN5Vocabulary;
const stats = globalThis.JlptN5Stats;
const { translationToJapanese: write, japaneseToTranslation: read } = vocab.directions;
const source = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const catalogue = JSON.parse(await source("data/jlpt-n5-vocabulary.json"));
const cards = vocab.createVocabularyPool(catalogue).filter((entry) => entry.partOfSpeech === "counter");
const card = (unit) => cards.find((entry) => entry.term === "～" + unit);
const exercise = (unit, n, direction = write, locale = "en", calendar = false) =>
  counters.compose(card(unit), n, direction, locale, calendar);
const grade = (lesson, answer) => vocab.gradeAnswer(lesson, answer);
const recent = (value, number = "good", counter = "good") =>
  ({ section: "vocabulary", direction: read, counting: { value, number, counter } });

test("numerals use four-digit groups and irregular hundreds, thousands and trillions", () => {
  for (const [value, kanji, kana] of [
    [10, "十", "じゅう"], [300, "三百", "さんびゃく"], [601, "六百一", "ろっぴゃくいち"],
    [3800, "三千八百", "さんぜんはっぴゃく"], [8600, "八千六百", "はっせんろっぴゃく"],
    [125000, "十二万五千", "じゅうにまんごせん"], [10000000, "一千万", "いっせんまん"],
    [100000001, "一億一", "いちおくいち"], [1000000000000, "一兆", "いっちょう"],
    [9000000000000001n, "九千兆一", "きゅうせんちょういち"]
  ]) assert.deepEqual(counters.numeral(value), { kanji, kana });
  for (const n of [0, -1, 0.1, 10000000000000000n]) assert.throws(() => counters.numeral(n));
});

test("curated readings cover all 24 generated counters and both meanings of 一日", () => {
  const cases = {
    冊: { 1: "いっさつ", 6: "ろくさつ", 8: "はっさつ", 1200: "せんにひゃくさつ" },
    匹: { 1: "いっぴき", 3: "さんびき", 6: "ろっぴき", 30: "さんじゅっぴき", 100: "ひゃっぴき", 1000: "せんびき" },
    本: { 3: "さんぼん", 6: "ろっぽん", 11: "じゅういっぽん", 10000: "いちまんぼん" },
    枚: { 4: "よんまい", 350: "さんびゃくごじゅうまい" },
    個: { 1: "いっこ", 6: "ろっこ", 80: "はちじゅっこ", 300: "さんびゃっこ" },
    台: { 10: "じゅうだい" }, 人: { 1: "ひとり", 2: "ふたり", 14: "じゅうよにん", 21: "にじゅういちにん" },
    円: { 4: "よえん", 8600: "はっせんろっぴゃくえん", 100000000: "いちおくえん" },
    杯: { 1: "いっぱい", 3: "さんばい", 6: "ろっぱい" }, 軒: { 3: "さんげん", 6: "ろっけん" },
    歳: { 8: "はっさい", 20: "はたち", 21: "にじゅういっさい" },
    分: { 1: "いっぷん", 3: "さんぷん", 4: "よんぷん", 6: "ろっぷん", 7: "ななふん", 10: "じゅっぷん" },
    時: { 4: "よじ", 7: "しちじ", 9: "くじ" }, 時間: { 4: "よじかん", 9: "くじかん" },
    回: { 3: "さんかい", 6: "ろっかい" }, 度: { 10: "じゅうど" }, 階: { 3: "さんがい" },
    建て: { 2: "にかいだて", 3: "さんがいだて" }, 番: { 1: "いちばん" },
    日: { 1: "いちにち", 2: "ふつか", 7: "なのか", 14: "じゅうよっか", 19: "じゅうくにち", 20: "はつか", 24: "にじゅうよっか" },
    週間: { 1: "いっしゅうかん" }, か月: { 6: "ろっかげつ" }, 月: { 4: "しがつ", 7: "しちがつ", 9: "くがつ" },
    年: { 4: "よねん" }
  };
  assert.deepEqual(new Set(Object.keys(cases)), new Set(cards.filter(counters.supports).map((c) => c.term.slice(1))));
  for (const [unit, readings] of Object.entries(cases)) {
    for (const [n, reading] of Object.entries(readings)) {
      assert.equal(exercise(unit, Number(n)).solution, reading, n + unit);
    }
  }
  assert.equal(exercise("日", 1, write, "fr", true).solution, "ついたち");
  assert.equal(exercise("建て", 3).quantity.written, "三階建て");
  assert.notEqual(exercise("回", 2, read).quantity.cue, exercise("階", 2, read).quantity.cue);
});

test("drills only ask for exact ages, even when age groups are due", () => {
  const group = card("代");
  assert.equal(group.partOfSpeech, "counter");
  assert.equal(counters.supports(group), false);
  assert.equal(counters.generate([group]), undefined);
  for (const stage of counters.ranges.keys()) {
    assert.equal(counters.fits("代", stage, true), false);
    assert.equal(counters.generate([group], { stage }), undefined);
  }
  const vocabularyCards = { [group.id]: { due: "2020-01-01" } };
  const age = counters.generate([group, card("歳")], { vocabularyCards, random: () => 0.5 });
  assert.equal(age.term, "～歳");
  assert.equal(exercise("歳", 12, write, "fr").solution, "じゅうにさい");
  assert.equal(grade(exercise("歳", 12, read, "fr"), "12 ans").correct, true);
  assert.equal(grade(exercise("歳", 12, read, "fr"), "de 10 à 19 ans").correct, false);
});

test("production requires the full reading and accepts sound variants without the normal prefix shortcut", () => {
  for (const [unit, n, answer] of [
    ["匹", 30, "さんじっぴき"], ["匹", 8, "はちひき"], ["本", 8, "はっぽん"],
    ["歳", 20, "にじゅっさい"], ["分", 4, "よんふん"], ["冊", 1200, "せん にひゃく さつ"],
    ["人", 7, "しちにん"], ["階", 3, "さんかい"], ["月", 7, "なながつ"], ["冊", 1200, "せんにひゃくさつ。"]
  ]) assert.equal(grade(exercise(unit, n), answer).correct, true, answer);
  const books = exercise("冊", 1200);
  for (const input of ["", "さつ", "冊", "1200冊", "千二百冊", "せんにひゃく", "せんにひゃくほん"]) {
    assert.equal(grade(books, input).correct, false, input);
  }
  assert.equal(grade(vocab.chooseExercise(cards, card("冊").id, write), "1200冊").correct, true);
});

test("number errors and counter errors are independent", () => {
  for (const [lesson, answer, number, counter] of [
    [exercise("冊", 1200), "せんさんびゃくさつ", "again", "good"],
    [exercise("冊", 1200), "せんにひゃくまい", "good", "again"],
    [exercise("匹", 3), "さんひき", "good", "again"],
    [exercise("匹", 3), "ろっぴき", "again", "good"],
    [exercise("匹", 3), "にひき", "again", "good"],
    [exercise("匹", 3), "にびき", "again", "again"],
    [exercise("匹", 3), "ひき", "again", "again"],
    [exercise("人", 1), "おにぎり", "again", "again"],
    [exercise("日", 2), "あめりか", "again", "again"],
    [exercise("人", 3), "ふたり", "again", "good"],
    [exercise("人", 3), "しちにん", "again", "good"],
    [exercise("分", 2), "いっぷん", "again", "good"],
    [exercise("歳", 21), "はたち", "again", "good"],
    [exercise("日", 14), "はつか", "again", "good"],
    [exercise("個", 1), "ろっぴゃっこ", "again", "good"],
    [exercise("円", 4), "いっちょういちおくよえん", "again", "good"],
    [exercise("匹", 1), "いちひき", "good", "again"],
    [exercise("冊", 1), "いちまい", "good", "again"],
    [exercise("冊", 1), "いちまんさつ", "again", "good"],
    [exercise("冊", 1200, read), "1300 books", "again", "good"],
    [exercise("冊", 1200, read), "1200 animaux", "good", "again"],
    [exercise("冊", 1200, read), "1200", "good", "again"],
    [exercise("冊", 1200, read), "livres", "again", "again"],
    [exercise("時", 9, read), "8:27", "again", "again"],
    [exercise("月", 4, read), "mars", "again", "good"],
    [exercise("月", 4, read), "month 13", "again", "again"],
    [exercise("度", 3, read), "twice", "again", "good"],
    [exercise("冊", 1200, read), "", "again", "again"]
  ]) {
    const result = grade(lesson, answer);
    assert.deepEqual(result.counting, { value: lesson.quantity.value, number, counter }, answer);
    assert.equal(result.outcome, "again");
  }
});

test("recognition accepts both languages, punctuation, ordinal suffixes and digit grouping", () => {
  for (const [unit, n, answer, calendar] of [
    ["冊", 1200, "1,200 books"], ["冊", 1200, "1 200 livres."], ["冊", 1200, "１２００livres"],
    ["匹", 30, "30 petits animaux"], ["本", 6, "6 bottles"], ["回", 2, "twice"],
    ["本", 1, "1 crayon"], ["本", 1, "1 pen"], ["本", 1, "1 pencil"], ["本", 1, "1 stylo"],
    ["度", 3, "3 fois"], ["度", 3, "3 times"], ["度", 3, "3 degrés"], ["度", 3, "3 degrees"],
    ["度", 1, "once"], ["度", 2, "twice"], ["番", 2, "2nd"], ["番", 2, "le 2ème"],
    ["番", 2, "2e"], ["番", 2, "the 2nd"], ["番", 2, "numéro 2"], ["番", 1, "1re"],
    ["階", 3, "3ème étage"], ["階", 3, "3rd floor"], ["円", 100000000, "¥100,000,000"],
    ["月", 4, "April"], ["月", 7, "juillet"], ["日", 1, "1er", true], ["日", 4, "le 4 du mois", true],
    ["時", 9, "9:00"], ["時", 4, "4h"], ["時間", 9, "9 heures"], ["年", 2, "2 ans"],
    ["建て", 3, "3-story building"]
  ]) assert.equal(grade(exercise(unit, n, read, "fr", calendar), answer).correct, true, answer);
  assert.equal(exercise("度", 3, write, "fr").prompt, "3 degrés");
  assert.equal(exercise("度", 3, read, "fr").meaning, "3 degrés / 3 fois");
  assert.equal(exercise("番", 2, read).meaning, "number 2 / 2nd");
});

test("drills adapt the numeric range independently of the counter rating", () => {
  const history = [];
  for (const [stage, [min]] of counters.ranges.entries()) {
    for (let i = 0; i < 4; i++) {
      assert.equal(counters.adaptiveStage(history), stage);
      history.push(recent(min, "good", "again"));
    }
  }
  history.push(...Array(4).fill(recent(100000000, "again")));
  assert.equal(counters.adaptiveStage(history), 4);
  assert.equal(counters.generate(cards, { history: [recent(1)] }).direction, write);
  assert.equal(counters.generate([card("冊")], { stage: 5 }).quantity.value >= 100000000, true);
  assert.equal(counters.generate([card("月")], { stage: 3 }), undefined);
});

test("automatic ranges back off after errors at the highest available stage", () => {
  const history = counters.ranges.slice(0, 5).flatMap(([min]) => Array(4).fill(recent(min)));
  const random = () => 0.58;
  assert.equal(counters.adaptiveStage(history), 5);
  assert.equal(counters.adaptiveStage(history, 4), 4);
  history.push(...Array(4).fill(recent(10000, "again")));
  const n5 = counters.generate(cards, { history, random, maxStage: 4 });
  assert.ok(n5.quantity.value >= 1000 && n5.quantity.value < 10000);
  assert.equal(counters.adaptiveStage(history), 5);
  history.push(...Array(2).fill(recent(1000, "again")));
  assert.equal(counters.adaptiveStage(history, 4), 2);
  history.push(...Array(4).fill(recent(30, "again")));
  assert.ok(counters.generate([card("匹")], { history, random }).quantity.value <= 10);
});

test("sample every counter and band and round-trip both languages and directions", async () => {
  let seed = 1253;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const locale of ["fr", "en"]) {
    const strings = JSON.parse(await source("locales/" + locale + ".json"));
    for (const item of cards.filter(counters.supports)) {
      const unit = item.term.slice(1);
      assert.ok(strings["counters.unit." + unit]);
      for (const [stage, [min, max]] of counters.ranges.entries()) {
        if (!counters.fits(unit, stage, true)) continue;
        for (let i = 0; i < 6; i++) {
          const lesson = counters.generate([item], { locale, history: i % 2 ? [] : [recent(1)], stage, random });
          assert.equal(lesson.vocabularyId, item.id);
          assert.equal(lesson.direction, i % 2 ? read : write);
          assert.ok(lesson.quantity.value >= min && lesson.quantity.value <= max);
          assert.match(lesson.reading, /^[ぁ-ゖ]+$/u);
          assert.equal(grade(lesson, lesson.solution).correct, true, lesson.solution);
          assert.equal(grade(lesson, "").correct, false);
          const other = lesson.quantity.value === 1 ? 2 : 1;
          const different = exercise(unit, other, lesson.direction, locale, lesson.quantity.calendar);
          const answers = lesson.direction === write ? lesson.quantity.variants.map((v) => v.reading) : [lesson.solution];
          for (const answer of answers) {
            assert.deepEqual(grade(different, answer).counting,
              { value: other, number: "again", counter: "good" }, answer + " vs " + different.solution);
          }
          assert.equal(lesson.audio, undefined);
        }
      }
    }
  }
});

test("standard introduction keeps its example, then a different quantity reviews the same card", async () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  const id = card("冊").vocabularyId;
  const entry = catalogue.find((word) => word.id === id);
  const api = globalThis.JlptN5Srs;
  const reviews = [];
  const ctx = {
    JlptN5Srs: {
      readSrsData: () => api.readSrsData({ storage }),
      recordVocabularyReviews(ratings) {
        reviews.push(...ratings);
        api.recordVocabularyReviews(ratings, { storage });
      }
    },
    JlptN5Stats: { readLearningStats: () => stats.readLearningStats({ storage }) },
    JlptN5Counters: counters, JlptN5Vocabulary: vocab,
    getUserLocale: () => "fr", getStudyLevel: () => "n5",
    vocabularyDataPromise: new Map([[id, entry]]), kanjiDataPromise: new Map(),
    vocabularyExampleDataPromise: new Map([[id, "二冊買います。"]]),
    prepareVocabularyItems: () => cards, selectProgressiveEntries: (items) => items,
    counterSession: undefined, currentLesson: undefined, vocabularyById: undefined, kanjiById: undefined,
    curriculumDataPromise: {}, settings: {}, counterRange: { value: "" }, counterUnit: { value: "" }
  };
  const app = await source("app.js");
  runInNewContext(app.slice(app.indexOf("function pickCounterExercise("), app.indexOf("async function pickNextKanjiExercise(")) +
    app.slice(app.indexOf("function recordCurrentVocabularyReview("), app.indexOf("function createVocabularySpeechButton(")), ctx);
  const intro = await ctx.pickNextVocabularyExercise(id);
  assert.equal(intro.term, "～冊");
  assert.equal(intro.example, "二冊買います。");
  assert.equal(intro.quantity, undefined);
  stats.recordVocabularyAttempt(intro, "books", "good", { storage });
  const lesson = await ctx.pickNextVocabularyExercise(id);
  assert.equal(lesson.vocabularyId, id);
  assert.equal(lesson.direction, write);
  const numberMistake = grade(lesson, "せんさんびゃくさつ");
  const { exerciseHistory } = stats.recordVocabularyAttempt(
    lesson, "せんさんびゃくさつ", numberMistake.outcome, { storage, counting: numberMistake.counting }
  );
  const recorded = exerciseHistory.at(-1);
  assert.deepEqual(recorded.counting, { value: lesson.quantity.value, number: "again", counter: "good" });
  assert.equal(recorded.outcome, "again");
  const model = globalThis.JlptN5Statistics.createStatisticsModel({
    vocabulary: [entry], learningStats: { exerciseHistory: [recorded] }
  });
  assert.equal(model.vocabulary.progressEntries[0].results.lastOutcome, "good");
  ctx.currentLesson = lesson;
  ctx.countingRatings = recorded.counting;
  ctx.vocabularyRating = recorded.counting.counter;
  ctx.recordCurrentVocabularyReview();
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].outcome, "good");
  assert.equal(reviews[0].vocabularyId, id);
  assert.deepEqual(Object.keys(api.readSrsData({ storage }).vocabularyCards), [id]);
  stats.recordVocabularyAttemptOutcome(lesson.id, recorded.submittedAt, "good", {
    storage, counting: { ...recorded.counting, number: "good" }
  });
  assert.equal(stats.readLearningStats({ storage }).exerciseHistory.at(-1).counting.number, "good");
  ctx.counterSession = { cards: [card("冊")] };
  ctx.currentLesson = await ctx.pickNextVocabularyExercise();
  assert.equal(ctx.currentLesson.practiceOnly, true);
  assert.equal(ctx.currentLesson.direction, read);
  ctx.recordCurrentVocabularyReview();
  assert.equal(reviews.length, 1);
  ctx.counterSession = undefined;
  const group = card("代");
  ctx.vocabularyDataPromise.set(group.id, catalogue.find((word) => word.id === group.id));
  ctx.vocabularyExampleDataPromise.set(group.id, "私は十代です。");
  const groupIntro = await ctx.pickNextVocabularyExercise(group.id);
  stats.recordVocabularyAttempt(groupIntro, groupIntro.solution, "good", { storage });
  const groupReview = await ctx.pickNextVocabularyExercise(group.id);
  assert.equal(groupReview.term, "～代");
  assert.equal(groupReview.example, "私は十代です。");
  assert.equal(groupReview.quantity, undefined);
  ctx.selectProgressiveEntries = () => [];
  ctx.counterSession = { cards: [card("匹")] };
  assert.equal((await ctx.pickNextVocabularyExercise()).practiceOnly, true);
});

test("returning from drills preserves the draft and respects both the daily budget and previous reviews", async () => {
  const app = await source("app.js");
  const functions = (from, to) => app.slice(app.indexOf("function " + from + "("), app.indexOf("function " + to + "("));
  const code = functions("getStudyLevel", "filterCourseExercises") +
    functions("pickCounterExercise", "changeCounterOptions") +
    functions("recordCurrentVocabularyReview", "createVocabularySpeechButton");
  const curriculumModel = globalThis.JlptN5Curriculum.createCurriculum(JSON.parse(await source("data/curriculum.json")));
  const api = globalThis.JlptN5Srs;
  const book = card("冊");
  const words = catalogue.filter((entry) => entry.introducedAt === "n5" && entry.partOfSpeech !== "counter");
  const original = vocab.createVocabularyPool(words.slice(0, 1))[0];
  const limit = curriculumModel.getNewItemLimit("gentle", "vocabulary");
  for (const scenario of ["last slot", "same card", "spare slot"]) {
    const data = new Map();
    const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
    const srs = () => api.readSrsData({ storage });
    const record = (reviews) => api.recordVocabularyReviews(reviews, { storage });
    if (scenario === "last slot") {
      record(words.slice(1, limit).map((entry) => ({ vocabularyId: entry.id, outcome: "good" })));
    } else if (scenario === "same card") {
      api.recordVocabularyReviews([{ vocabularyId: book.id, outcome: "good" }],
        { storage, now: new Date(Date.now() - 86400000) });
    }
    const lesson = scenario === "same card" ? exercise("冊", 1, read) : vocab.chooseExercise([original], original.id, read);
    const ctx = {
      JlptN5Srs: { readSrsData: srs, recordVocabularyReviews: record },
      JlptN5Stats: { readLearningStats: () => stats.readLearningStats({ storage }), recordVocabularyAttemptOutcome() {} },
      JlptN5Counters: counters, JlptN5Vocabulary: vocab, curriculumModel,
      curriculumCardBuckets: { vocabulary: "vocabularyCards" }, curriculumEncounterBuckets: { vocabulary: "vocabulary" },
      settings: { newContentPace: "gentle", studyLevel: "n5" }, getUserLocale: () => "en",
      vocabularyById: new Map(catalogue.map((entry) => [entry.id, entry])),
      counterSession: { lesson, draft: "unfinished" }, counterRange: { value: "" }, counterOptions: {},
      lessonStage: { classList: { contains: () => false } }, lessonRequestId: 0, translationInput: {}, actionButton: {},
      configureAnswerControls() {}, resizeTranslationInput() {},
      displayLesson(restored) { ctx.currentLesson = restored; },
      currentLesson: lesson, exerciseSubmitted: true, vocabularyRating: "good", currentAttemptSubmittedAt: ""
    };
    runInNewContext(code, ctx);
    ctx.currentLesson = ctx.pickCounterExercise([book], []);
    assert.equal(ctx.currentLesson.practiceOnly, false);
    ctx.countingRatings = grade(ctx.currentLesson, ctx.currentLesson.solution).counting;
    ctx.toggleCounterPractice();
    assert.equal(ctx.translationInput.value, "unfinished");
    assert.equal(ctx.currentLesson, lesson);
    assert.equal(Boolean(lesson.practiceOnly), scenario !== "spare slot", scenario);
    const scheduled = srs().vocabularyCards[book.id];
    assert.equal(scheduled.reps, scenario === "same card" ? 2 : 1);
    ctx.countingRatings = lesson.quantity ? grade(lesson, lesson.solution).counting : undefined;
    ctx.recordCurrentVocabularyReview();
    assert.deepEqual(srs().vocabularyCards[book.id], scheduled);
    assert.equal(Boolean(srs().vocabularyCards[original.id]), scenario === "spare slot");
    assert.ok(Object.keys(srs().vocabularyCards).length <= limit);
  }
});

test("number exercises are included on every app surface and in the offline shell", async () => {
  const html = await source("index.html");
  assert.match(html, /src="vocabulary\.js"[\s\S]*src="counters\.js"[\s\S]*src="app\.js"/u);
  for (const file of ["scripts/serve.js", "scripts/build-static.js", "service-worker.js"]) {
    assert.ok((await source(file)).includes('"counters.js"'), file);
  }
});
