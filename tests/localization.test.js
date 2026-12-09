import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";

import {
  hasPromptHint,
  splitPromptTokens,
  validateFrenchContent,
  validateUiCatalogs
} from "../scripts/localization.js";

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (path) => readFile(join(rootDirectory, path), "utf8").then(JSON.parse);

test("Prompt hints support contractions and phrases without matching inside words", () => {
  assert.equal(hasPromptHint("Je vais à l’école aujourd’hui.", "école"), true);
  assert.equal(hasPromptHint("Je vais à l’école aujourd’hui.", "aujourd’hui"), true);
  assert.equal(hasPromptHint("Qu’est-ce que tu as acheté ?", "Qu’"), true);
  assert.equal(hasPromptHint("encore", "or"), false);
  assert.equal(hasPromptHint("My younger brother got up early.", "younger brother", "en"), true);
  assert.equal(hasPromptHint("My younger brother got up early.", "GOT UP", "en"), true);
  assert.equal(hasPromptHint("My younger brothers got up early.", "younger brother", "en"), false);
});

test("every English and French production hint is reachable in the actual sentence renderer", async () => {
  const [exercises, french, vocabulary, app] = await Promise.all([
    readJson("data/exercises.json"), readJson("data/locales/fr/exercises.json"),
    readJson("data/jlpt-n5-vocabulary.json"), readFile(join(rootDirectory, "app.js"), "utf8")
  ]);
  const splitterSource = app.slice(app.indexOf("function isPlainWordCharacter("),
    app.indexOf("function renderPlainSentence("));
  const knownIds = new Set(vocabulary.map(({ id }) => id));
  for (const locale of ["en", "fr"]) {
    const split = runInNewContext(`${splitterSource}\nsplitPlainSentenceWithHints`, {
      getUserLocale: () => locale
    });
    for (const exercise of exercises.filter(({ type }) => type === "production")) {
      const localized = locale === "fr" ? french[exercise.id] : exercise;
      const text = locale === "fr" ? localized.translation : exercise.text;
      const hints = localized.promptVocabularyHints;
      const context = `${exercise.id} (${locale})`;
      assert.ok(hints.length > 0, context);
      assert.equal(new Set(hints.map(({ word }) => word.toLocaleLowerCase(locale))).size,
        hints.length, `${context}: duplicate hint surface`);
      assert.deepEqual(hints.map(({ vocabularyIds }) => vocabularyIds),
        exercise.promptVocabularyHints.map(({ vocabularyIds }) => vocabularyIds), context);
      assert.ok(hints.every(({ vocabularyIds }) => vocabularyIds.every((id) => knownIds.has(id))), context);
      const segments = split(text, hints);
      assert.equal(segments.map(({ text }) => text).join(""), text, context);
      const visibleWords = new Set(segments.filter(({ hint }) => hint).map(({ hint }) => hint.word));
      for (const { word } of hints) {
        assert.ok(visibleWords.has(word), `${context}: hidden or unmatched hint "${word}"`);
      }
    }
  }
});

test("sentence hints cover content words and distinguish coffee from the cafe", async () => {
  const [exercises, french, vocabulary] = await Promise.all([
    readJson("data/exercises.json"), readJson("data/locales/fr/exercises.json"),
    readJson("data/jlpt-n5-vocabulary.json")
  ]);
  const terms = new Map(vocabulary.map(({ id, term }) => [id, term]));
  for (const [id, expectedTerms] of [
    ["production-story-evening-curry-not-too-spicy", ["辛い", "物", "食べる", "友達", "なるべく", "余り"]],
    ["production-story-hungry-student-already-knows-sit", ["犬", "座る", "言う", "すぐに", "うち"]],
    ["production-snow-falling-now", ["雪", "降る", "今"]],
    ["production-morning-newspaper-breakfast-work", ["朝御飯", "食べる"]]
  ]) {
    const exercise = exercises.find((entry) => entry.id === id);
    const hintedTerms = new Set(exercise.promptVocabularyHints.flatMap(({ vocabularyIds }) =>
      vocabularyIds.map((id) => terms.get(id))));
    for (const term of expectedTerms) assert.ok(hintedTerms.has(term), `${id}: missing ${term}`);
  }
  const cafe = french["production-cafe-then-cinema"].promptVocabularyHints;
  assert.deepEqual(cafe.find(({ word }) => word === "du café").vocabularyIds.map((id) => terms.get(id)),
    ["コーヒー", "飲む"]);
  assert.deepEqual(cafe.find(({ word }) => word === "un café").vocabularyIds.map((id) => terms.get(id)),
    ["喫茶店"]);
});

test("French prompt tokens handle apostrophes and punctuation", () => {
  assert.deepEqual(splitPromptTokens("J’étudie à l’école, aujourd’hui."), [
    "J",
    "étudie",
    "à",
    "l",
    "école",
    "aujourd",
    "hui"
  ]);
});

test("content localization validates exact ids, hints, and accepted answers", () => {
  const sources = {
    exercises: [{
      id: "production-school",
      text: "I go to school.",
      solution: "学校へ行きます。",
      type: "production",
      promptVocabularyHints: [{ word: "school", vocabularyIds: ["school"] }]
    }],
    grammar: [{ id: "e-direction" }],
    vocabulary: [{ id: "school" }],
    kanji: [{ id: "kanji-school" }],
    vocabularyExamples: [{ vocabularyId: "school" }]
  };
  const localizations = {
    exercises: {
      "production-school": {
        translation: "Je vais à l’école.",
        promptVocabularyHints: [{ word: "école", vocabularyIds: ["school"] }]
      }
    },
    grammar: { "e-direction": { name: "Direction avec へ", meaning: "Indique une direction." } },
    vocabulary: { school: { meaning: "école", acceptedAnswers: ["école"] } },
    kanji: { "kanji-school": { meaning: "école" } },
    "vocabulary-examples": { school: { translation: "Je vais à l’école." } }
  };

  assert.deepEqual(validateFrenchContent({ ...sources, localizations }), []);

  localizations.exercises["production-school"].promptVocabularyHints[0].word = "collège";
  assert.match(validateFrenchContent({ ...sources, localizations }).join("\n"), /not a prompt token/);
});

test("localized whole-word reading stories mirror canonical readings", () => {
  const sources = {
    exercises: [],
    grammar: [],
    vocabulary: [{
      id: "tomorrow",
      specialReadings: [{
        reading: "あした",
        type: "whole-word",
        category: "jukujikun",
        meaningStory: "Bright day ahead.",
        readingStory: "ASH plus TA."
      }]
    }],
    kanji: [],
    vocabularyExamples: []
  };
  const localizations = {
    exercises: {},
    grammar: {},
    vocabulary: {
      tomorrow: {
        meaning: "demain",
        acceptedAnswers: ["demain"],
        specialReadings: {
          "あした": {
            meaningStory: "Le jour clair qui vient.",
            readingStory: "ACHÈTE À manger."
          }
        }
      }
    },
    kanji: {},
    "vocabulary-examples": {}
  };

  assert.deepEqual(validateFrenchContent({ ...sources, localizations }), []);
  delete localizations.vocabulary.tomorrow.specialReadings["あした"].readingStory;
  assert.match(
    validateFrenchContent({ ...sources, localizations }).join("\n"),
    /special-reading stories are required/
  );
});

test("kanji component label overrides must be translated for the same symbols", () => {
  const sources = {
    exercises: [], grammar: [], vocabulary: [], vocabularyExamples: [],
    kanji: [{ id: "kanji-test" }],
    kanjiComponents: { "月": "moon" },
    kanjiMnemonics: [{
      kanjiId: "kanji-test",
      components: ["月"],
      componentLabels: { "月": "shape, not moon" },
      meaningStory: "A visual memory cue.",
      readings: [{ reading: "つき", story: "Moon sounds like つき." }]
    }]
  };
  const localizations = {
    exercises: {}, grammar: {}, vocabulary: {},
    kanji: { "kanji-test": { meaning: "test" } },
    "kanji-components": { "月": "lune" },
    "kanji-mnemonics": {
      "kanji-test": {
        meaningStory: "Une image visuelle.",
        readings: ["La lune rappelle つき."],
        componentLabels: { "月": "forme, pas la lune" }
      }
    }
  };

  assert.deepEqual(validateFrenchContent({ ...sources, localizations }), []);
  delete localizations["kanji-mnemonics"]["kanji-test"].componentLabels;
  assert.match(
    validateFrenchContent({ ...sources, localizations }).join("\n"),
    /component labels must match the source/u
  );
});

test("UI catalog validation requires matching keys, plurals, and placeholders", () => {
  assert.deepEqual(validateUiCatalogs(
    { greeting: "Hello {name}", count: { one: "{count} item", other: "{count} items" } },
    { greeting: "Bonjour {name}", count: { one: "{count} élément", other: "{count} éléments" } }
  ), []);

  assert.match(validateUiCatalogs(
    { greeting: "Hello {name}" },
    { greeting: "Bonjour" }
  ).join("\n"), /placeholders/);
});

test("committed French catalogs completely cover canonical content", async () => {
  const kanjiCurriculumSources = await readJson("data/source/kanji-curricula.json");
  const mnemonicFiles = kanjiCurriculumSources.map(({ mnemonicSource }) => mnemonicSource);
  const [
    exercises,
    grammar,
    vocabulary,
    kanji,
    kanjiComponents,
    kanjiMnemonicGroups,
    vocabularyExamples,
    englishUi,
    frenchUi,
    localizedExercises,
    localizedGrammar,
    localizedVocabulary,
    localizedKanji,
    localizedKanjiComponents,
    localizedKanjiMnemonicGroups,
    localizedVocabularyExamples
  ] = await Promise.all([
    readJson("data/source/exercises.json"),
    readJson("data/jlpt-n5-grammar.json"),
    readJson("data/jlpt-n5-vocabulary.json"),
    readJson("data/jlpt-n5-kanji.json"),
    readJson("data/source/kanji-components.json"),
    Promise.all(mnemonicFiles.map((filename) => readJson(`data/source/${filename}`))),
    readJson("data/source/vocabulary-examples.json"),
    readJson("locales/en.json"),
    readJson("locales/fr.json"),
    readJson("data/source/locales/fr/exercises.json"),
    readJson("data/source/locales/fr/grammar.json"),
    readJson("data/source/locales/fr/vocabulary.json"),
    readJson("data/source/locales/fr/kanji.json"),
    readJson("data/source/locales/fr/kanji-components.json"),
    Promise.all(mnemonicFiles.map((filename) => (
      readJson(`data/source/locales/fr/${filename}`)
    ))),
    readJson("data/source/locales/fr/vocabulary-examples.json")
  ]);

  assert.deepEqual(validateUiCatalogs(englishUi, frenchUi), []);
  assert.deepEqual(validateFrenchContent({
    exercises,
    grammar,
    vocabulary,
    kanji,
    kanjiComponents,
    kanjiMnemonics: kanjiMnemonicGroups.flat(),
    vocabularyExamples,
    localizations: {
      exercises: localizedExercises,
      grammar: localizedGrammar,
      vocabulary: localizedVocabulary,
      kanji: localizedKanji,
      "kanji-components": localizedKanjiComponents,
      "kanji-mnemonics": Object.assign({}, ...localizedKanjiMnemonicGroups),
      "vocabulary-examples": localizedVocabularyExamples
    }
  }), []);
});
