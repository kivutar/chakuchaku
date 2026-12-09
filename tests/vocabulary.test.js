import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

await import("../vocabulary.js");

const {
  directions,
  normalizeEnglish,
  normalizeTranslation,
  normalizeJapanese,
  findContextualVocabularyIds,
  findRecognizedVocabularyIds,
  createEnglishAnswers,
  createVocabularyPool,
  getNextDirection,
  chooseExercise,
  gradeAnswer
} = globalThis.JlptN5Vocabulary;

const contextualVocabulary = [
  { id: "book", term: "本", reading: "ほん" },
  { id: "japan", term: "日本", reading: "にほん" },
  {
    id: "eat",
    term: "食べる",
    reading: "たべる",
    inflections: [{ surface: "食べ", reading: "たべ" }]
  },
  { id: "do", term: "する", reading: "する" },
  { id: "island", term: "島", reading: "しま" }
];

test("contextual vocabulary detection follows prepared tokens and inflected surfaces", () => {
  const tokens = [
    { surface: "本", reading: "ほん", vocabularyId: "book" },
    { surface: "を", reading: "を" },
    { surface: "食べ", reading: "たべ", vocabularyId: "eat" },
    { surface: "まし", reading: "まし" },
    { surface: "た", reading: "た" },
    { surface: "。", reading: "。" }
  ];

  assert.deepEqual(findContextualVocabularyIds({
    tokens,
    answer: "本を食べました。",
    vocabulary: contextualVocabulary
  }), ["book", "eat"]);
  assert.deepEqual(findContextualVocabularyIds({
    tokens,
    answer: "ほんをたべました",
    vocabulary: contextualVocabulary
  }), ["book", "eat"]);
});

test("contextual vocabulary detection avoids substring and short-stem false positives", () => {
  const bookTokens = [
    { surface: "本", reading: "ほん", vocabularyId: "book" },
    { surface: "を", reading: "を" }
  ];
  const doTokens = [
    { surface: "し", reading: "し", vocabularyId: "do" },
    { surface: "て", reading: "て" },
    { surface: "から", reading: "から" }
  ];

  assert.deepEqual(findContextualVocabularyIds({
    tokens: bookTokens,
    answer: "日本を",
    vocabulary: contextualVocabulary
  }), []);
  assert.deepEqual(findContextualVocabularyIds({
    tokens: doTokens,
    answer: "島から",
    vocabulary: contextualVocabulary
  }), []);
  assert.deepEqual(findContextualVocabularyIds({
    tokens: doTokens,
    answer: "してから",
    vocabulary: contextualVocabulary
  }), ["do"]);
});

test("contextual vocabulary detection excludes revealed hints and absent words", () => {
  const tokens = [
    { surface: "本", reading: "ほん", vocabularyId: "book" },
    { surface: "を", reading: "を" },
    { surface: "食べ", reading: "たべ", vocabularyId: "eat" },
    { surface: "ます", reading: "ます" }
  ];

  assert.deepEqual(findContextualVocabularyIds({
    tokens,
    answer: "本を読みます",
    vocabulary: contextualVocabulary,
    excludedVocabularyIds: ["book"]
  }), []);
  assert.deepEqual(findContextualVocabularyIds({
    tokens,
    answer: "食べます",
    vocabulary: contextualVocabulary
  }), ["eat"]);
});

test("meal and cinema hints exclude the complete revealed word from contextual SRS credit", async () => {
  const [exercises, vocabulary] = await Promise.all([
    readFile(new URL("../data/exercises.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8").then(JSON.parse)
  ]);
  const meals = new Set(["朝御飯", "昼御飯", "晩御飯", "映画館"]);
  const mealIds = new Set(vocabulary.filter(({ term }) => meals.has(term)).map(({ id }) => id));
  const checkedMeals = new Set();

  for (const exercise of exercises.filter(({ type }) => type === "production")) {
    for (const hint of exercise.promptVocabularyHints || []) {
      const mealId = hint.vocabularyIds.find((id) => mealIds.has(id));
      if (!mealId) continue;
      checkedMeals.add(mealId);
      assert.ok(exercise.tokens.some(({ vocabularyId }) => vocabularyId === mealId),
        `${exercise.id}: the hint and the prepared word must share an ID`);

      for (const answer of [
        exercise.solution,
        exercise.tokens.map(({ reading, surface }) => reading || surface).join("")
      ]) {
        const unrevealed = findContextualVocabularyIds({
          tokens: exercise.tokens, answer, vocabulary
        });
        assert.ok(unrevealed.includes(mealId), `${exercise.id}: unaided recall earns credit`);
        const revealed = findContextualVocabularyIds({
          tokens: exercise.tokens, answer, vocabulary, excludedVocabularyIds: hint.vocabularyIds
        });
        assert.deepEqual(new Set(revealed),
          new Set(unrevealed.filter((id) => !hint.vocabularyIds.includes(id))),
          `${exercise.id}: only unrevealed words earn credit`);
      }
    }
  }
  assert.deepEqual(checkedMeals, mealIds);
});

test("contextual vocabulary detection keeps short verb stems before punctuation and quotes", () => {
  const vocabulary = [
    { id: "look", term: "見る", reading: "みる" },
    { id: "sea", term: "海", reading: "うみ" }
  ];
  const tokens = [
    { surface: "見", reading: "み", vocabularyId: "look" },
    { surface: "て", reading: "て" },
    { surface: "、" },
    { surface: "「" },
    { surface: "海", reading: "うみ", vocabularyId: "sea" },
    { surface: "」" }
  ];
  for (const answer of ["見て、「海」", "見て『海』", "みて、うみ", "みて『うみ』"]) {
    assert.deepEqual(new Set(findContextualVocabularyIds({ tokens, answer, vocabulary })),
      new Set(["look", "sea"]), answer);
  }
  for (const answer of ["見", "み", "海", "うみ"]) {
    assert.ok(!findContextualVocabularyIds({ tokens, answer, vocabulary }).includes("look"), answer);
  }
});

test("contextual vocabulary detection keeps quoted verbs after と when punctuation is omitted", () => {
  const vocabulary = [
    { id: "train", term: "電車", reading: "でんしゃ" },
    { id: "ten", term: "十", reading: "とお" },
    { id: "teach", term: "教える", reading: "おしえる" },
    { id: "think", term: "思う", reading: "おもう" }
  ];

  for (const [id, surface, reading, ending] of [
    ["teach", "教え", "おしえ", "てくれました"],
    ["think", "思い", "おもい", "ました"]
  ]) {
    const tokens = [
      { surface: "「" },
      { surface: "電車", reading: "でんしゃ", vocabularyId: "train" },
      { surface: "ですよ", reading: "ですよ" },
      { surface: "」" },
      { surface: "と", reading: "と" },
      { surface, reading, vocabularyId: id },
      { surface: ending, reading: ending },
      { surface: "。" }
    ];
    for (const answer of [
      `「電車ですよ」と${surface}${ending}。`,
      `『でんしゃですよ』と${reading}${ending}。`,
      `“でんしゃですよ”と${reading}${ending}。`,
      `でんしゃですよと${reading}${ending}`,
      `そのひとはでんしゃですよと${reading}${ending}`
    ]) {
      assert.deepEqual(new Set(findContextualVocabularyIds({ tokens, answer, vocabulary })),
        new Set(["train", id]), answer);
      assert.deepEqual(findContextualVocabularyIds({
        tokens, answer, vocabulary, excludedVocabularyIds: [id]
      }), ["train"], `revealed ${id}: ${answer}`);
    }
    assert.deepEqual(findContextualVocabularyIds({
      tokens, answer: "でんしゃですよとおなじです", vocabulary
    }), ["train"], "an unrelated お-word must not earn verb credit");
  }
});

test("contextual vocabulary detection recovers every prepared word in kanji and kana reference productions", async () => {
  const [exercises, vocabulary] = await Promise.all([
    readFile(new URL("../data/exercises.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8")
      .then(JSON.parse)
  ]);

  for (const exercise of exercises.filter(({ type }) => type === "production")) {
    const expectedIds = new Set(exercise.tokens
      .map(({ vocabularyId }) => vocabularyId)
      .filter(Boolean));
    const kana = exercise.tokens.map(({ reading, surface }) => reading || surface).join("");

    for (const answer of new Set([
      exercise.solution,
      exercise.solution.replace(/[\p{P}\p{S}]/gu, ""),
      kana,
      kana.replace(/[\p{P}\p{S}]/gu, "")
    ])) {
      const detectedIds = new Set(findContextualVocabularyIds({
        tokens: exercise.tokens,
        answer,
        vocabulary
      }));

      assert.deepEqual(detectedIds, expectedIds, `${exercise.id}: ${answer}`);
    }
  }
});

test("grammar answers reinforce complete compounds in Japanese, English, and French", async () => {
  const [exercises, vocabulary, french, frenchExercises] = await Promise.all([
    readFile(new URL("../data/exercises.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/locales/fr/vocabulary.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/locales/fr/exercises.json", import.meta.url), "utf8").then(JSON.parse)
  ]);
  const localized = vocabulary.map((entry) => ({
    ...entry,
    translations: { fr: french[entry.id] }
  }));

  for (const [id, vocabularyId] of [
    ["restaurant-anything-delicious", "vocab-befa979d0246"],
    ["production-morning-soon-finish", "vocab-d1ce9c780dd7"]
  ]) {
    const exercise = exercises.find((entry) => entry.id === id);
    const japanese = exercise.type === "production" ? exercise.solution : exercise.text;
    const kana = exercise.tokens.map(({ reading, surface }) => reading || surface).join("");
    for (const answer of [japanese, kana]) {
      assert.ok(findContextualVocabularyIds({ tokens: exercise.tokens, answer, vocabulary })
        .includes(vocabularyId), `${id}: ${answer}`);
      assert.ok(!findContextualVocabularyIds({
        tokens: exercise.tokens, answer, vocabulary, excludedVocabularyIds: [vocabularyId]
      }).includes(vocabularyId));
    }
    const referenceTranslations = {
      en: exercise.type === "production" ? exercise.text : exercise.solution,
      fr: frenchExercises[id].translation
    };
    for (const answer of Object.values(referenceTranslations)) {
      assert.ok(findRecognizedVocabularyIds({
        tokens: exercise.tokens, answer, referenceTranslations, vocabulary: localized,
        acceptedLocales: ["en", "fr"]
      }).includes(vocabularyId), `${id}: ${answer}`);
      assert.ok(!findRecognizedVocabularyIds({
        tokens: exercise.tokens, answer, referenceTranslations, vocabulary: localized,
        acceptedLocales: ["en", "fr"], excludedVocabularyIds: [vocabularyId]
      }).includes(vocabularyId));
    }
  }

  const morning = exercises.find((entry) => entry.id === "production-morning-soon-finish");
  assert.ok(!findContextualVocabularyIds({
    tokens: morning.tokens, answer: "午前の授業はもうすぐ終わります。", vocabulary
  }).includes("vocab-d1ce9c780dd7"));
});

test("もうすぐ means soon, not a bare unit of days", async () => {
  const [vocabulary, french] = await Promise.all([
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/locales/fr/vocabulary.json", import.meta.url), "utf8").then(JSON.parse)
  ]);
  const entry = vocabulary.find(({ term }) => term === "もうすぐ");
  const pool = createVocabularyPool([{ ...entry, translations: { fr: french[entry.id] } }]);
  const exercise = chooseExercise(pool, entry.id, directions.japaneseToEnglish);
  for (const answer of ["very soon", "in a few moments", "très bientôt", "bientôt", "dans quelques instants"]) {
    assert.equal(gradeAnswer(exercise, answer).correct, true, answer);
  }
  for (const answer of ["days", "jours", "day", "jour"]) {
    assert.equal(gradeAnswer(exercise, answer).correct, false, answer);
  }
});

test("grammar recognition detects accepted vocabulary meanings in complete translations", () => {
  const vocabulary = [
    {
      id: "restaurant",
      term: "レストラン",
      reading: "れすとらん",
      meaning: "restaurant",
      partOfSpeech: "noun",
      translations: {
        en: { meaning: "restaurant" },
        fr: { meaning: "restaurant", acceptedAnswers: ["restaurant"] }
      }
    },
    {
      id: "eat",
      term: "食べる",
      reading: "たべる",
      meaning: "to eat",
      partOfSpeech: "verb",
      translations: {
        en: { meaning: "to eat" },
        fr: { meaning: "manger", acceptedAnswers: ["manger"] }
      }
    }
  ];
  const tokens = [
    { surface: "レストラン", vocabularyId: "restaurant" },
    { surface: "で" },
    { surface: "食べ", vocabularyId: "eat" }
  ];
  const referenceTranslations = {
    en: "Shall we eat lunch at that restaurant?",
    fr: "Et si nous mangions au restaurant ?"
  };

  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "How about we have lunch in that restaurant?",
    referenceTranslations,
    vocabulary,
    acceptedLocales: ["en", "fr"]
  }), ["restaurant"]);
  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "Et si nous mangions au restaurant ?",
    referenceTranslations,
    vocabulary,
    acceptedLocales: ["fr", "en"]
  }), ["restaurant", "eat"]);
});

test("grammar recognition handles common English and French inflections mechanically", () => {
  const vocabulary = [
    {
      id: "umbrella",
      term: "傘",
      reading: "かさ",
      meaning: "umbrella",
      partOfSpeech: "noun",
      translations: {
        en: { meaning: "umbrella" },
        fr: { meaning: "parapluie", acceptedAnswers: ["parapluie"] }
      }
    },
    {
      id: "go",
      term: "行く",
      reading: "いく",
      meaning: "to go",
      partOfSpeech: "verb",
      translations: {
        en: { meaning: "to go" },
        fr: { meaning: "aller", acceptedAnswers: ["aller"] }
      }
    }
  ];
  const tokens = [
    { surface: "傘", vocabularyId: "umbrella" },
    { surface: "行っ", vocabularyId: "go" }
  ];

  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "I went to buy umbrellas.",
    referenceTranslations: { en: "I went to buy umbrellas." },
    vocabulary,
    acceptedLocales: ["en"]
  }), ["umbrella", "go"]);
  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "Je vais acheter des parapluies.",
    referenceTranslations: { fr: "Je vais acheter des parapluies." },
    vocabulary,
    acceptedLocales: ["fr"]
  }), ["umbrella", "go"]);
});

test("grammar recognition requires reference support, word boundaries, and hidden meanings", () => {
  const vocabulary = [{
    id: "car",
    term: "車",
    reading: "くるま",
    meaning: "car",
    translations: { en: { meaning: "car" } }
  }];
  const tokens = [{ surface: "車", vocabularyId: "car" }];

  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "I sent a postcard.",
    referenceTranslations: { en: "I sent a card." },
    vocabulary,
    acceptedLocales: ["en"]
  }), []);
  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "I drove a car.",
    referenceTranslations: { en: "I sent a card." },
    vocabulary,
    acceptedLocales: ["en"]
  }), []);
  assert.deepEqual(findRecognizedVocabularyIds({
    tokens,
    answer: "I drove a car.",
    referenceTranslations: { en: "I drove a car." },
    vocabulary,
    acceptedLocales: ["en"],
    excludedVocabularyIds: ["car"]
  }), []);
});

test("grammar recognition treats a French apostrophe as a word boundary", () => {
  const vocabulary = [{
    id: "school",
    term: "学校",
    reading: "がっこう",
    meaning: "school",
    partOfSpeech: "noun",
    translations: {
      en: { meaning: "school" },
      fr: { meaning: "école", acceptedAnswers: ["école"] }
    }
  }];

  assert.deepEqual(findRecognizedVocabularyIds({
    tokens: [{ surface: "学校", vocabularyId: "school" }],
    answer: "Je vais à l’école.",
    referenceTranslations: { fr: "Je vais à l’école." },
    vocabulary,
    acceptedLocales: ["fr"]
  }), ["school"]);
});

test("grammar recognition credits every word in the older-brother snack sentence", async () => {
  const [exercises, vocabulary] = await Promise.all([
    readFile(new URL("../data/exercises.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8")
      .then(JSON.parse)
  ]);
  const exercise = exercises.find(({ id }) => id === "brother-buys-five-snacks");

  assert.deepEqual(findRecognizedVocabularyIds({
    tokens: exercise.tokens,
    answer: "My older brother bought up to five snacks.",
    referenceTranslations: { en: exercise.solution },
    vocabulary,
    acceptedLocales: ["en"]
  }), exercise.vocabularyIds);
});

test("vocabulary normalization is case, width, whitespace, and punctuation tolerant", () => {
  assert.equal(normalizeEnglish("  Older BROTHER! "), "older brother");
  assert.equal(normalizeEnglish("bread & butter"), "bread and butter");
  assert.equal(normalizeJapanese(" ～ ご　ろ。 "), "ごろ");
  assert.equal(normalizeJapanese("１,０００円"), "1000円");
  assert.equal(normalizeJapanese("Ｎ"), "n");
});

test("the vocabulary pool carries only packaged M4A narration paths", () => {
  const baseEntry = {
    term: "雨",
    reading: "あめ",
    meaning: "rain",
    scope: "core"
  };
  const [narrated] = createVocabularyPool([{
    ...baseEntry,
    id: "rain",
    audio: "assets/voices/vocab/rain.m4a"
  }]);
  const [legacyWav] = createVocabularyPool([{
    ...baseEntry,
    id: "rain-wav",
    audio: "assets/voices/vocab/rain.wav"
  }]);

  assert.equal(narrated.audio, "assets/voices/vocab/rain.m4a");
  assert.equal(legacyWav.audio, undefined);
});

test("the vocabulary pool retains reading-level whole-word notes", () => {
  const specialReadings = [{
    reading: "あした",
    type: "whole-word",
    category: "jukujikun",
    meaningStory: "The bright day ahead.",
    readingStory: "ASH plus TA."
  }];
  const [entry] = createVocabularyPool([{
    id: "tomorrow",
    term: "明日",
    reading: "あした",
    meaning: "tomorrow",
    scope: "core",
    specialReadings
  }]);

  assert.deepEqual(entry.specialReadings, specialReadings);
  assert.deepEqual(
    chooseExercise([entry], "tomorrow", directions.japaneseToEnglish).specialReadings,
    specialReadings
  );
});

test("curated English gloss alternatives are accepted mechanically", () => {
  assert.deepEqual(createEnglishAnswers("to meet, to see"), [
    "to meet to see",
    "meet to see",
    "to meet",
    "meet",
    "to see",
    "see"
  ]);
  assert.ok(createEnglishAnswers("(my) older brother (humble)").includes("older brother"));
  assert.ok(createEnglishAnswers("fall (season)").includes("fall"));
});

test("displayed English glosses remain individually accepted alongside hidden aliases", () => {
  const [entry] = createVocabularyPool([{
    id: "snack",
    term: "お菓子",
    reading: "おかし",
    meaning: "confections, sweets, snack",
    acceptedAnswers: ["candy", "treat"],
    scope: "core",
    partOfSpeech: "noun"
  }]);
  const exercise = chooseExercise(
    [entry],
    "snack",
    directions.japaneseToEnglish
  );

  assert.equal(gradeAnswer(exercise, "snack").correct, true);
  assert.equal(gradeAnswer(exercise, "sweets").correct, true);
  assert.equal(gradeAnswer(exercise, "candy").correct, true);
});

test("French vocabulary grading accepts accents, apostrophes, articles, and curated equivalents", () => {
  const [entry] = createVocabularyPool([{
    id: "school",
    term: "学校",
    reading: "がっこう",
    meaning: "école",
    canonicalMeaning: "school",
    acceptedTranslationAnswers: ["école", "l’école"],
    scope: "core",
    partOfSpeech: "noun"
  }], { locale: "fr" });
  const exercise = {
    ...chooseExercise([entry], "school", directions.japaneseToEnglish),
    locale: "fr"
  };

  assert.equal(normalizeTranslation(" ÉCOLE ! ", "fr"), "ecole");
  assert.equal(normalizeTranslation(" SŒUR ! ", "fr"), "soeur");
  assert.equal(gradeAnswer(exercise, "école").correct, true);
  assert.equal(gradeAnswer(exercise, "ecole").correct, true);
  assert.equal(gradeAnswer(exercise, "l’école").correct, true);
  assert.equal(gradeAnswer(exercise, "school").correct, true);
  assert.equal(gradeAnswer(exercise, "université").correct, false);
});

test("French vocabulary grading accepts each displayed gloss independently", () => {
  const [entry] = createVocabularyPool([{
    id: "home",
    term: "うち",
    reading: "うち",
    meaning: "chez soi ; sa maison",
    canonicalMeaning: "home; house; my place",
    acceptedTranslationAnswers: ["maison", "chez moi"],
    scope: "core",
    partOfSpeech: "noun"
  }], { locale: "fr" });
  const exercise = {
    ...chooseExercise([entry], "home", directions.japaneseToEnglish),
    locale: "fr"
  };

  assert.equal(gradeAnswer(exercise, "chez soi").correct, true);
  assert.equal(gradeAnswer(exercise, "sa maison").correct, true);
});

test("localized vocabulary grading accepts a gloss without its explanatory parentheses", () => {
  const [entry] = createVocabularyPool([{
    id: "takes",
    term: "かかる",
    reading: "かかる",
    meaning: "prendre (temps, argent)",
    canonicalMeaning: "it takes (time, money)",
    acceptedTranslationAnswers: ["prendre (temps, argent)"],
    scope: "core",
    partOfSpeech: "verb"
  }], { locale: "fr" });
  const exercise = {
    ...chooseExercise([entry], "takes", directions.japaneseToEnglish),
    locale: "fr"
  };

  assert.equal(gradeAnswer(exercise, "prendre").correct, true);
});

test("French vocabulary recognition accepts the canonical English gloss", () => {
  const [entry] = createVocabularyPool([{
    id: "take-photo",
    term: "撮る",
    reading: "とる",
    meaning: "prendre une photo ; filmer",
    canonicalMeaning: "to take (a photo), to make (a film)",
    acceptedTranslationAnswers: ["prendre une photo", "filmer"],
    scope: "core",
    partOfSpeech: "verb"
  }], { locale: "fr" });
  const exercise = {
    ...chooseExercise([entry], "take-photo", directions.japaneseToEnglish),
    locale: "fr"
  };

  assert.equal(gradeAnswer(exercise, "to take a photo").correct, true);
  assert.equal(gradeAnswer(exercise, "take a photo").correct, true);
  assert.equal(gradeAnswer(exercise, "to borrow").correct, false);
});

test("English vocabulary recognition accepts the French translation", () => {
  const [entry] = createVocabularyPool([{
    id: "take-photo",
    term: "撮る",
    reading: "とる",
    meaning: "to take (a photo), to make (a film)",
    translations: {
      en: { meaning: "to take (a photo), to make (a film)" },
      fr: {
        meaning: "prendre une photo ; filmer",
        acceptedAnswers: ["prendre une photo", "filmer"]
      }
    },
    scope: "core",
    partOfSpeech: "verb"
  }], { locale: "en" });
  const exercise = {
    ...chooseExercise([entry], "take-photo", directions.japaneseToEnglish),
    locale: "en"
  };

  assert.equal(gradeAnswer(exercise, "prendre une photo").correct, true);
  assert.equal(gradeAnswer(exercise, "filmer").correct, true);
  assert.equal(gradeAnswer(exercise, "emprunter").correct, false);
});

test("vocabulary recognition accepts a newly configured language without grading changes", () => {
  const [entry] = createVocabularyPool([{
    id: "take-photo",
    term: "撮る",
    reading: "とる",
    meaning: "prendre une photo ; filmer",
    canonicalMeaning: "to take (a photo), to make (a film)",
    translations: {
      en: { meaning: "to take (a photo), to make (a film)" },
      fr: {
        meaning: "prendre une photo ; filmer",
        acceptedAnswers: ["prendre une photo", "filmer"]
      },
      es: {
        meaning: "hacer una foto; filmar",
        acceptedAnswers: ["hacer una foto", "filmar"]
      }
    },
    scope: "core",
    partOfSpeech: "verb"
  }], { locale: "fr" });
  const exercise = {
    ...chooseExercise([entry], "take-photo", directions.japaneseToEnglish),
    locale: "fr"
  };

  assert.equal(gradeAnswer(exercise, "hacer una foto").correct, true);
  assert.equal(gradeAnswer(exercise, "filmar").correct, true);
});

test("the vocabulary pool contains the complete curated inventory", async () => {
  const vocabulary = JSON.parse(await readFile(
    new URL("../data/jlpt-n5-vocabulary.json", import.meta.url),
    "utf8"
  ));
  const pool = createVocabularyPool(vocabulary);

  assert.equal(pool.length, vocabulary.length);
  assert.equal(new Set(pool.map(({ vocabularyId }) => vocabularyId)).size, vocabulary.length);
  assert.equal(pool.some(({ term }) => term === "N"), false);
  assert.equal(pool.every(({ acceptedAnswersByLocale }) => {
    return acceptedAnswersByLocale.en.length > 0;
  }), true);
  assert.equal(pool.every(({ acceptedJapaneseAnswers }) => acceptedJapaneseAnswers.length > 0), true);
  assert.equal(pool.filter(({ partOfSpeech }) => partOfSpeech === "number").every(({ variants }) => {
    return variants.some((variant) => /^\d/u.test(normalizeJapanese(variant)));
  }), true);
  assert.equal(pool.filter(({ term }) => /^[一二三四五六七八九]つ$/u.test(term)).every((entry) => {
    return entry.variants.some((variant) => /^\dつ$/u.test(normalizeJapanese(variant)));
  }), true);
  assert.equal(pool.filter(({ partOfSpeech }) => partOfSpeech === "counter").every(({ term }) => {
    return term.startsWith("～");
  }), true);

  const goodMorning = pool.find(({ term }) => term === "おはようございます");
  const goodMorningRecall = chooseExercise(
    pool,
    goodMorning.vocabularyId,
    directions.englishToJapanese
  );

  assert.equal(gradeAnswer(goodMorningRecall, "おはよう").correct, true);

  const dayCounter = pool.find(({ vocabularyId }) => {
    return vocabularyId === "vocab-a759a7d58008";
  });
  const dayCounterRecall = chooseExercise(
    pool,
    dayCounter.vocabularyId,
    directions.englishToJapanese
  );

  assert.deepEqual(dayCounter.alternateReadings, ["～か"]);
  assert.equal(gradeAnswer(dayCounterRecall, "にち").correct, true);
  assert.equal(gradeAnswer(dayCounterRecall, "か").correct, true);
  assert.equal(gradeAnswer(dayCounterRecall, "3日").correct, true);
  assert.equal(gradeAnswer(dayCounterRecall, "三日").correct, true);
  assert.equal(gradeAnswer(dayCounterRecall, "３か").correct, true);
  assert.equal(gradeAnswer(dayCounterRecall, "3回").correct, false);

  const numericAnswers = new Map([
    ["vocab-dc8d0860b963", "4"],
    ["vocab-277587e6fa07", "1つ"],
    ["vocab-08e3c50181be", "20日"],
    ["vocab-09ef4d4dc05a", "100,000,000"]
  ]);

  for (const [vocabularyId, answer] of numericAnswers) {
    const recall = chooseExercise(pool, vocabularyId, directions.englishToJapanese);

    assert.equal(gradeAnswer(recall, answer).correct, true, vocabularyId);
  }

  const sufficient = pool.find(({ term, reading }) => {
    return term === "十分" && reading === "じゅうぶん";
  });
  const sufficientRecall = chooseExercise(
    pool,
    sufficient.vocabularyId,
    directions.englishToJapanese
  );

  assert.equal(gradeAnswer(sufficientRecall, "10分").correct, false);

  const expectedReversePrompts = new Map([
    ["vocab-f14c108fc553", "over there (away from both people; casual)"],
    ["vocab-c20b735fa41d", "how (polite); in what way"],
    ["vocab-9567eaf8fe9b", "student (especially at college or university)"],
    ["vocab-5d786dbb29fc", "pupil; school student"],
    ["vocab-3c0f1d5e3156", "that way; over there (near the listener; polite)"],
    ["vocab-5e5184c8d19e", "that way; over there (near the listener; casual)"],
    ["vocab-bffa6c2157d5", "test; quiz"],
    ["vocab-64a7f6bc77c9", "who (polite)"],
    ["vocab-0c4d68e2ec4d", "exam; examination"],
    ["vocab-95c68043ed38", "about (a quantity or duration)"],
    ["vocab-6d49d0cfb7ad", "around (a point in time)"],
    [
      "vocab-42964aea18cf",
      "evening (especially in expressions such as tonight or every evening)"
    ],
    ["vocab-ba0c8a160c33", "night; evening (the nighttime period)"]
  ]);

  for (const [vocabularyId, prompt] of expectedReversePrompts) {
    assert.equal(
      chooseExercise(pool, vocabularyId, directions.englishToJapanese).prompt,
      prompt
    );
  }

  const dinnerRecall = chooseExercise(
    pool,
    "vocab-696613003517",
    directions.englishToJapanese
  );
  const zeroRecall = chooseExercise(
    pool,
    "vocab-8b4d4e4df6e7",
    directions.englishToJapanese
  );

  assert.equal(gradeAnswer(dinnerRecall, "夕飯").correct, true);
  assert.equal(gradeAnswer(zeroRecall, "零").correct, true);

  const hangingRecognition = chooseExercise(
    pool,
    "vocab-173b02087d96",
    directions.japaneseToEnglish
  );
  const callingRecognition = chooseExercise(
    pool,
    "vocab-115e9c23e2b9",
    directions.japaneseToEnglish
  );

  assert.equal(hangingRecognition.prompt, "掛ける（眼鏡・壁）");
  assert.equal(callingRecognition.prompt, "掛ける（電話・腰）");

  for (const entry of pool) {
    const recognition = chooseExercise(
      pool,
      entry.vocabularyId,
      directions.japaneseToEnglish
    );
    const recall = chooseExercise(
      pool,
      entry.vocabularyId,
      directions.englishToJapanese
    );

    assert.equal(gradeAnswer(recognition, entry.meaning).correct, true, entry.vocabularyId);
    assert.equal(gradeAnswer(recall, entry.term).correct, true, entry.vocabularyId);
    assert.equal(gradeAnswer(recall, entry.reading).correct, true, entry.vocabularyId);
  }

  for (const sourceEntry of vocabulary.filter(({ acceptedAnswers }) => {
    return Array.isArray(acceptedAnswers);
  })) {
    const entry = pool.find(({ vocabularyId }) => vocabularyId === sourceEntry.id);
    const recognition = chooseExercise(
      pool,
      sourceEntry.id,
      directions.japaneseToEnglish
    );
    assert.equal(sourceEntry.acceptedAnswers.length > 0, true);
    assert.equal(sourceEntry.acceptedAnswers.every((answer) => {
      return typeof answer === "string" && answer.trim();
    }), true, `${sourceEntry.id} has an invalid hidden answer`);
    const normalizedAliases = sourceEntry.acceptedAnswers.map(normalizeEnglish);

    assert.equal(
      new Set(normalizedAliases).size,
      normalizedAliases.length,
      `${sourceEntry.id} has duplicate hidden answers`
    );
    assert.equal(recognition.solution, sourceEntry.meaning);

    for (const answer of sourceEntry.acceptedAnswers) {
      assert.equal(
        gradeAnswer(recognition, answer).correct,
        true,
        `${sourceEntry.id} should accept ${answer}`
      );
    }
  }
});

test("every curated French vocabulary alias is unique and accepted", async () => {
  const [vocabulary, frenchCatalog] = await Promise.all([
    readFile(new URL("../data/jlpt-n5-vocabulary.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/locales/fr/vocabulary.json", import.meta.url), "utf8").then(JSON.parse)
  ]);
  const localizedVocabulary = vocabulary.map((entry) => ({
    ...entry,
    canonicalMeaning: entry.meaning,
    meaning: frenchCatalog[entry.id].meaning,
    acceptedTranslationAnswers: frenchCatalog[entry.id].acceptedAnswers,
    translations: {
      en: {
        meaning: entry.meaning,
        acceptedAnswers: entry.acceptedAnswers
      },
      fr: frenchCatalog[entry.id]
    }
  }));
  const pool = createVocabularyPool(localizedVocabulary, { locale: "fr" });
  const expectedReversePrompts = new Map([
    ["vocab-f5f2c2dca175", "café (boisson)"],
    ["vocab-caa3749b479b", "café (établissement)"],
    ["vocab-c7012a730acb", "appartement dans un petit immeuble locatif"],
    ["vocab-27c6bc8b49e4", "appartement en résidence moderne ; immeuble résidentiel"],
    ["vocab-ca8d0efe19a3", "bibliothèque"],
    ["vocab-1ff0ae81b873", "étagère à livres"],
    ["vocab-3c687e40b035", "carte géographique ; plan"],
    ["vocab-a586e52ce913", "carte"],
    ["vocab-fbb71c77ac0e", "salle de classe"],
    ["vocab-387efc2c5389", "classe ; groupe"],
    ["vocab-032ac6757485", "commencer (intransitif)"],
    ["vocab-79261a065ba5", "commencer (transitif)"],
    ["vocab-bffa6c2157d5", "test ; contrôle"],
    ["vocab-0c4d68e2ec4d", "examen"],
    ["vocab-2bc567b674d1", "raviolis japonais poêlés"],
    ["vocab-d75585f50ea4", "bouchées chinoises vapeur ouvertes"],
    ["vocab-72c5b362c4f2", "se lever du lit ; se produire"],
    ["vocab-17e3177c62d5", "se mettre debout"],
    ["vocab-43b5bbb2773d", "policier (terme amical)"],
    ["vocab-53592db36a13", "agent de police (terme neutre ou formel)"],
    ["vocab-173b02087d96", "mettre (des lunettes) ; accrocher"],
    ["vocab-115e9c23e2b9", "téléphoner ; s’asseoir"],
    ["vocab-e6870aa0d14e", "langue japonaise"],
    ["vocab-7cc12ffb6420", "personne japonaise"],
    ["vocab-56e27b2da5a6", "porte (style japonais)"],
    ["vocab-fdfb55d69509", "portail"],
    ["vocab-5400f9f54134", "quel ~ (choix parmi plusieurs)"],
    ["vocab-89335bcfbc88", "quel genre de ~ ; de quelle nature"],
    ["vocab-3b010d61ddd5", "quoi ; que"],
    ["vocab-074acfd9fb0c", "quel ~ / combien de ~ (préfixe interrogatif)"],
    ["vocab-95c68043ed38", "environ (une quantité ou une durée)"],
    ["vocab-6d49d0cfb7ad", "vers (une heure ou un moment)"],
    [
      "vocab-42964aea18cf",
      "soir (notamment dans « ce soir » ou « tous les soirs »)"
    ],
    ["vocab-ba0c8a160c33", "nuit ; soir (période nocturne)"]
  ]);

  assert.ok(
    frenchCatalog["vocab-367ca325e078"].acceptedAnswers.includes("le premier jour"),
    "ついたち should accept le premier jour"
  );
  assert.ok(
    frenchCatalog["vocab-c5f621b979db"].acceptedAnswers.includes("compteur d'occurences"),
    "～回 should accept the common compteur d'occurences spelling"
  );
  assert.ok(
    frenchCatalog["vocab-e7ce924c4696"].acceptedAnswers.includes("l'an dernier"),
    "去年 should accept l'an dernier"
  );
  assert.ok(
    frenchCatalog["vocab-fd63d3fc7c86"].acceptedAnswers.includes("compteur de semaines"),
    "～週間 should accept compteur de semaines"
  );
  assert.ok(
    frenchCatalog["vocab-fd63d3fc7c86"].acceptedAnswers.includes("nombre de semaines"),
    "～週間 should accept nombre de semaines"
  );
  assert.ok(
    frenchCatalog["vocab-1e9c76154fae"].acceptedAnswers.includes("à côté"),
    "隣 should accept à côté"
  );

  const numericThingAnswers = new Map([
    ["vocab-277587e6fa07", "1 chose"],
    ["vocab-bb85f028d944", "2 choses"],
    ["vocab-8b887bc8af0c", "3 choses"],
    ["vocab-947395f42397", "4 choses"],
    ["vocab-084edf1fdd10", "5 choses"],
    ["vocab-df70a01acaec", "6 choses"],
    ["vocab-f6bc974a7405", "7 choses"],
    ["vocab-6c9351ae67e6", "8 choses"],
    ["vocab-0d0163a40587", "9 choses"],
    ["vocab-e527c2381833", "10 choses"]
  ]);

  for (const [vocabularyId, numericAnswer] of numericThingAnswers) {
    assert.ok(
      frenchCatalog[vocabularyId].acceptedAnswers.includes(numericAnswer),
      `${vocabularyId} should accept ${numericAnswer}`
    );
  }

  for (const [vocabularyId, prompt] of expectedReversePrompts) {
    assert.equal(
      chooseExercise(pool, vocabularyId, directions.englishToJapanese).prompt,
      prompt
    );
  }

  for (const entry of pool) {
    const aliases = frenchCatalog[entry.vocabularyId].acceptedAnswers;
    const normalizedAliases = aliases.map((answer) => normalizeTranslation(answer, "fr"));
    const recognition = {
      ...chooseExercise(
        pool,
        entry.vocabularyId,
        directions.japaneseToEnglish
      ),
      locale: "fr"
    };

    assert.equal(
      new Set(normalizedAliases).size,
      normalizedAliases.length,
      `${entry.vocabularyId} has duplicate French answers`
    );

    for (const answer of aliases) {
      assert.equal(
        gradeAnswer(recognition, answer).correct,
        true,
        `${entry.vocabularyId} should accept ${answer}`
      );
    }

    for (const answer of aliases.filter((candidate) => candidate.includes("œ"))) {
      const keyboardAnswer = answer.replace(/œ/gu, "oe");

      assert.equal(
        gradeAnswer(recognition, keyboardAnswer).correct,
        true,
        `${entry.vocabularyId} should accept ${keyboardAnswer} without requiring the œ ligature`
      );
    }
  }
});

test("Japanese-to-English grading accepts individual curated glosses", () => {
  const [entry] = createVocabularyPool([{
    id: "meet",
    term: "会う",
    reading: "あう",
    meaning: "to meet, to see",
    scope: "core",
    partOfSpeech: "verb"
  }]);
  const exercise = chooseExercise(
    [entry],
    "meet",
    directions.japaneseToEnglish
  );

  assert.equal(gradeAnswer(exercise, "meet").correct, true);
  assert.equal(gradeAnswer(exercise, "to see!").correct, true);
  assert.equal(gradeAnswer(exercise, "meeting").correct, false);
});

test("hidden English vocabulary aliases are accepted without changing the displayed answer", () => {
  const [entry] = createVocabularyPool([{
    id: "grandfather",
    term: "おじいさん",
    reading: "おじいさん",
    meaning: "grandfather, male senior citizen",
    acceptedAnswers: ["granddad", "grand dad", "grandpa", "old man"],
    scope: "core",
    partOfSpeech: "noun"
  }]);
  const exercise = chooseExercise(
    [entry],
    "grandfather",
    directions.japaneseToEnglish
  );

  assert.equal(exercise.solution, "grandfather, male senior citizen");
  assert.equal(gradeAnswer(exercise, "grand dad").correct, true);
  assert.equal(gradeAnswer(exercise, "old man").correct, true);
  assert.equal(gradeAnswer(exercise, "young man").correct, false);
});

test("English-to-Japanese grading accepts readings, variants, and unambiguous synonyms", () => {
  const pool = createVocabularyPool([
    {
      id: "milk-kanji",
      term: "牛乳",
      reading: "ぎゅうにゅう",
      meaning: "milk",
      scope: "core",
      partOfSpeech: "noun"
    },
    {
      id: "milk-katakana",
      term: "ミルク",
      reading: "みるく",
      meaning: "milk",
      scope: "core",
      partOfSpeech: "noun"
    },
    {
      id: "blue-noun",
      term: "青",
      reading: "あお",
      meaning: "blue",
      scope: "core",
      partOfSpeech: "noun"
    },
    {
      id: "blue-adjective",
      term: "青い",
      reading: "あおい",
      meaning: "blue",
      scope: "core",
      partOfSpeech: "adjective"
    }
  ]);
  const milk = chooseExercise(pool, "milk-kanji", directions.englishToJapanese);
  const blue = chooseExercise(pool, "blue-noun", directions.englishToJapanese);

  assert.equal(gradeAnswer(milk, "牛乳").correct, true);
  assert.equal(gradeAnswer(milk, "ぎゅうにゅう").correct, true);
  assert.equal(gradeAnswer(milk, "ミルク").correct, true);
  assert.equal(gradeAnswer(blue, "あお").correct, true);
  assert.equal(gradeAnswer(blue, "青い").correct, false);
});

test("vocabulary directions alternate independently from other sections", () => {
  const vocabularyAttempt = { section: "vocabulary", outcome: "good" };

  assert.equal(getNextDirection([]), directions.japaneseToEnglish);
  assert.equal(getNextDirection([
    { section: "katakana", kanaRatings: [{ kana: "コ", outcome: "good" }] }
  ]), directions.japaneseToEnglish);
  assert.deepEqual(
    Array.from({ length: 4 }, (_, count) => {
      return getNextDirection(Array(count).fill(vocabularyAttempt));
    }),
    [
      directions.japaneseToEnglish,
      directions.englishToJapanese,
      directions.japaneseToEnglish,
      directions.englishToJapanese
    ]
  );
});
