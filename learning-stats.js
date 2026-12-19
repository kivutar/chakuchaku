(function initializeLearningStats(global) {
  "use strict";

  const storageKey = "jlpt-n5.learning-stats.v1";
  const schemaVersion = 1;

  function createEmptyStats() {
    return {
      version: schemaVersion,
      updatedAt: null,
      grammarPoints: {},
      kana: {},
      vocabulary: {},
      kanji: {},
      conjugationPoints: {},
      exerciseHistory: []
    };
  }

  function getStorage(storage) {
    if (storage !== undefined) {
      return storage;
    }

    try {
      return global.JlptN5Storage?.storage || global.localStorage;
    } catch {
      return undefined;
    }
  }

  function getLocaleProperty(locale) {
    if (typeof locale !== "string" || locale.length > 35) {
      return {};
    }

    try {
      const [canonicalLocale] = Intl.getCanonicalLocales(locale);

      return canonicalLocale ? { locale: canonicalLocale } : {};
    } catch {
      return {};
    }
  }

  function normalizeBucket(bucket) {
    const normalized = {};

    if (!bucket || typeof bucket !== "object" || Array.isArray(bucket)) {
      return normalized;
    }

    for (const [id, entry] of Object.entries(bucket)) {
      const encounteredAt = Array.isArray(entry?.encounteredAt)
        ? entry.encounteredAt.filter((timestamp) => typeof timestamp === "string")
        : [];

      if (encounteredAt.length > 0) {
        normalized[id] = {
          encounterCount: encounteredAt.length,
          firstEncounteredAt: encounteredAt[0],
          lastEncounteredAt: encounteredAt[encounteredAt.length - 1],
          encounteredAt
        };
      }
    }

    return normalized;
  }

  function aiMetadata(exercise) {
    if (exercise.source !== "ai") return {};
    const { shape, purpose, topic, vocabularyIds } = exercise.aiContext || {};
    if (typeof shape !== "string" || shape.length > 56 ||
        typeof purpose !== "string" || purpose.length > 24 ||
        typeof topic !== "string" || topic.length > 24 ||
        !Array.isArray(vocabularyIds) || vocabularyIds.length > 28 ||
        vocabularyIds.some((id) => typeof id !== "string" || !/^vocab-[a-z0-9-]+$/u.test(id))) {
      return { source: "ai" };
    }
    return { source: "ai", aiContext: { shape, purpose, topic, vocabularyIds } };
  }

  function countingMetadata(counting) {
    if (!Number.isSafeInteger(counting?.value) || counting.value <= 0 ||
        !["good", "again"].includes(counting.number) || !["good", "again"].includes(counting.counter)) {
      return {};
    }
    const { value, number, counter } = counting;
    return { counting: { value, number, counter } };
  }

  function normalizeExerciseHistory(history) {
    if (!Array.isArray(history)) {
      return [];
    }

    return history
      .filter((attempt) => {
        return (
          typeof attempt?.exerciseId === "string" &&
          typeof attempt?.text === "string" &&
          typeof attempt?.answer === "string" &&
          typeof attempt?.submittedAt === "string" &&
          !Number.isNaN(Date.parse(attempt.submittedAt))
        );
      })
      .map((attempt) => {
        if (attempt.section === "conjugation") {
          return {
            section: "conjugation",
            exerciseId: attempt.exerciseId,
            conjugationPointId: typeof attempt.conjugationPointId === "string"
              ? attempt.conjugationPointId
              : "",
            vocabularyId: typeof attempt.vocabularyId === "string"
              ? attempt.vocabularyId
              : "",
            text: attempt.text,
            solution: typeof attempt.solution === "string" ? attempt.solution : "",
            term: typeof attempt.term === "string" ? attempt.term : "",
            reading: typeof attempt.reading === "string" ? attempt.reading : "",
            meaning: typeof attempt.meaning === "string" ? attempt.meaning : "",
            conjugationClass: typeof attempt.conjugationClass === "string"
              ? attempt.conjugationClass
              : typeof attempt.verbClass === "string"
                ? attempt.verbClass
                : "",
            form: typeof attempt.form === "string" ? attempt.form : "",
            ...getLocaleProperty(attempt.locale),
            answer: attempt.answer,
            submittedAt: attempt.submittedAt,
            conjugationRatings: normalizeConjugationRatings(attempt.conjugationRatings)
          };
        }

        if (attempt.section === "kanji") {
          return {
            section: "kanji",
            exerciseId: attempt.exerciseId,
            ...(typeof attempt.kanjiId === "string" && attempt.kanjiId
              ? { kanjiId: attempt.kanjiId }
              : {}),
            ...(typeof attempt.targetCharacter === "string" && attempt.targetCharacter
              ? { targetCharacter: attempt.targetCharacter }
              : {}),
            ...(typeof attempt.stage === "string" && attempt.stage
              ? { stage: attempt.stage }
              : {}),
            vocabularyId: typeof attempt.vocabularyId === "string"
              ? attempt.vocabularyId
              : "",
            text: attempt.text,
            solution: typeof attempt.solution === "string" ? attempt.solution : "",
            term: typeof attempt.term === "string" ? attempt.term : "",
            reading: typeof attempt.reading === "string" ? attempt.reading : "",
            meaning: typeof attempt.meaning === "string" ? attempt.meaning : "",
            ...getLocaleProperty(attempt.locale),
            direction: typeof attempt.direction === "string" ? attempt.direction : "",
            ...(attempt.assessmentKind === "vocabulary"
              ? {
                assessmentKind: "vocabulary",
                outcome: ["again", "good"].includes(attempt.outcome)
                  ? attempt.outcome
                  : ""
              }
              : {}),
            answer: attempt.answer,
            submittedAt: attempt.submittedAt,
            kanjiRatings: normalizeKanjiRatings(attempt.kanjiRatings)
          };
        }

        if (attempt.section === "vocabulary") {
          return {
            section: "vocabulary",
            ...countingMetadata(attempt.counting),
            exerciseId: attempt.exerciseId,
            vocabularyId: typeof attempt.vocabularyId === "string"
              ? attempt.vocabularyId
              : "",
            text: attempt.text,
            solution: typeof attempt.solution === "string" ? attempt.solution : "",
            term: typeof attempt.term === "string" ? attempt.term : "",
            reading: typeof attempt.reading === "string" ? attempt.reading : "",
            meaning: typeof attempt.meaning === "string" ? attempt.meaning : "",
            partOfSpeech: typeof attempt.partOfSpeech === "string"
              ? attempt.partOfSpeech
              : "",
            ...getLocaleProperty(attempt.locale),
            direction: typeof attempt.direction === "string" ? attempt.direction : "",
            answer: attempt.answer,
            submittedAt: attempt.submittedAt,
            outcome: ["again", "good"].includes(attempt.outcome) ? attempt.outcome : ""
          };
        }

        if (["hiragana", "katakana"].includes(attempt.section)) {
          return {
            section: attempt.section,
            exerciseId: attempt.exerciseId,
            text: attempt.text,
            solution: typeof attempt.solution === "string" ? attempt.solution : "",
            writtenForm: typeof attempt.writtenForm === "string" ? attempt.writtenForm : "",
            meaning: typeof attempt.meaning === "string" ? attempt.meaning : "",
            ...getLocaleProperty(attempt.locale),
            direction: typeof attempt.direction === "string" ? attempt.direction : "",
            answer: attempt.answer,
            submittedAt: attempt.submittedAt,
            kanaRatings: normalizeKanaRatings(attempt.kanaRatings)
          };
        }

        return {
          exerciseId: attempt.exerciseId,
          text: attempt.text,
          ...(typeof attempt.solution === "string" && attempt.solution
            ? { solution: attempt.solution }
            : {}),
          ...(attempt.type === "production" ? { type: "production" } : {}),
          ...aiMetadata(attempt),
          ...getLocaleProperty(attempt.locale),
          answer: attempt.answer,
          submittedAt: attempt.submittedAt,
          grammarRatings: normalizeGrammarRatings(attempt.grammarRatings)
        };
      });
  }

  function normalizeGrammarRatings(grammarRatings) {
    const normalized = new Map();

    if (!Array.isArray(grammarRatings)) {
      return [];
    }

    for (const rating of grammarRatings) {
      if (
        typeof rating?.grammarPointId === "string" &&
        rating.grammarPointId &&
        ["again", "good"].includes(rating.outcome)
      ) {
        normalized.set(rating.grammarPointId, rating.outcome);
      }
    }

    return [...normalized].map(([grammarPointId, outcome]) => ({
      grammarPointId,
      outcome
    }));
  }

  function normalizeKanaRatings(kanaRatings) {
    if (!Array.isArray(kanaRatings)) {
      return [];
    }

    return kanaRatings
      .filter((rating) => {
        return (
          typeof rating?.kana === "string" &&
          rating.kana &&
          ["again", "good"].includes(rating.outcome)
        );
      })
      .map(({ kana, outcome }) => ({ kana, outcome }));
  }

  function normalizeKanjiRatings(kanjiRatings) {
    const normalized = new Map();

    if (!Array.isArray(kanjiRatings)) {
      return [];
    }

    for (const rating of kanjiRatings) {
      if (
        typeof rating?.kanjiId === "string" &&
        rating.kanjiId &&
        ["again", "good"].includes(rating.outcome)
      ) {
        normalized.set(rating.kanjiId, rating.outcome);
      }
    }

    return [...normalized].map(([kanjiId, outcome]) => ({ kanjiId, outcome }));
  }

  function normalizeConjugationRatings(conjugationRatings) {
    const normalized = new Map();

    if (!Array.isArray(conjugationRatings)) {
      return [];
    }

    for (const rating of conjugationRatings) {
      if (
        typeof rating?.conjugationPointId === "string" &&
        rating.conjugationPointId &&
        ["again", "good"].includes(rating.outcome)
      ) {
        normalized.set(rating.conjugationPointId, rating.outcome);
      }
    }

    return [...normalized].map(([conjugationPointId, outcome]) => ({
      conjugationPointId,
      outcome
    }));
  }

  function readLearningStats({ storage } = {}) {
    const resolvedStorage = getStorage(storage);

    if (!resolvedStorage) {
      return createEmptyStats();
    }

    try {
      const storedValue = resolvedStorage.getItem(storageKey);

      if (!storedValue) {
        return createEmptyStats();
      }

      const parsed = JSON.parse(storedValue);

      if (!parsed || parsed.version !== schemaVersion) {
        return createEmptyStats();
      }

      return {
        version: schemaVersion,
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
        grammarPoints: normalizeBucket(parsed.grammarPoints),
        kana: normalizeBucket(parsed.kana),
        vocabulary: normalizeBucket(parsed.vocabulary),
        kanji: normalizeBucket(parsed.kanji),
        conjugationPoints: normalizeBucket(parsed.conjugationPoints),
        exerciseHistory: normalizeExerciseHistory(parsed.exerciseHistory)
      };
    } catch {
      return createEmptyStats();
    }
  }

  function incrementBucket(bucket, ids, encounteredAt) {
    for (const id of new Set(ids)) {
      if (typeof id !== "string" || !id) {
        continue;
      }

      const previous = bucket[id];
      const encounteredAtHistory = previous
        ? [...previous.encounteredAt, encounteredAt]
        : [encounteredAt];

      bucket[id] = {
        encounterCount: encounteredAtHistory.length,
        firstEncounteredAt: encounteredAtHistory[0],
        lastEncounteredAt: encounteredAtHistory[encounteredAtHistory.length - 1],
        encounteredAt: encounteredAtHistory
      };
    }
  }

  function writeLearningStats(stats, storage) {
    try {
      storage?.setItem(storageKey, JSON.stringify(stats));
    } catch {
      // Storage may be disabled or full; lesson rendering must still continue.
    }
  }

  function recordExerciseEncounter(exercise, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      !exercise ||
      !Array.isArray(exercise.grammarPointIds) ||
      !Array.isArray(exercise.vocabularyIds) ||
      !Array.isArray(exercise.kanjiIds)
    ) {
      return stats;
    }

    const encounteredAt = new Date(now).toISOString();

    incrementBucket(stats.grammarPoints, exercise.grammarPointIds, encounteredAt);
    incrementBucket(stats.vocabulary, exercise.vocabularyIds, encounteredAt);
    incrementBucket(stats.kanji, exercise.kanjiIds, encounteredAt);
    stats.updatedAt = encounteredAt;

    writeLearningStats(stats, resolvedStorage);

    return stats;
  }

  function recordExerciseAttempt(exercise, answer, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      !exercise ||
      typeof exercise.id !== "string" ||
      typeof exercise.text !== "string" ||
      typeof answer !== "string"
    ) {
      return stats;
    }

    const submittedAt = new Date(now).toISOString();

    stats.exerciseHistory.push({
      exerciseId: exercise.id,
      text: exercise.text,
      ...(typeof exercise.solution === "string" ? { solution: exercise.solution } : {}),
      ...(exercise.type === "production" ? { type: "production" } : {}),
      ...aiMetadata(exercise),
      ...getLocaleProperty(exercise.locale),
      answer,
      submittedAt,
      grammarRatings: []
    });
    stats.updatedAt = submittedAt;
    writeLearningStats(stats, resolvedStorage);

    return stats;
  }

  function recordKanaEncounter(exercise, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      !["hiragana", "katakana"].includes(exercise?.section) ||
      !Array.isArray(exercise.kanaParts)
    ) {
      return stats;
    }

    const encounteredAt = new Date(now).toISOString();
    const kanaParts = Array.isArray(exercise.reviewKanaParts)
      ? exercise.reviewKanaParts
      : exercise.kanaParts;

    incrementBucket(stats.kana, kanaParts, encounteredAt);
    incrementBucket(
      stats.vocabulary,
      typeof exercise.vocabularyId === "string" ? [exercise.vocabularyId] : [],
      encounteredAt
    );
    incrementBucket(stats.kanji, exercise.kanjiIds || [], encounteredAt);
    stats.updatedAt = encounteredAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordKanaAttempt(
    exercise,
    answer,
    kanaRatings,
    { storage, now = new Date() } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    const normalizedRatings = normalizeKanaRatings(kanaRatings);

    const isKanaSection = ["hiragana", "katakana"].includes(exercise?.section);
    const kana = exercise?.section === "katakana" ? exercise.katakana : exercise?.reading;

    if (
      !isKanaSection ||
      typeof exercise.id !== "string" ||
      typeof kana !== "string" ||
      typeof exercise.romaji !== "string" ||
      typeof answer !== "string" ||
      normalizedRatings.length === 0
    ) {
      return stats;
    }

    const submittedAt = new Date(now).toISOString();
    const kanaToRomaji = exercise.direction === "kana-to-romaji";
    const hiraganaToKatakana = exercise.direction === "hiragana-to-katakana";

    stats.exerciseHistory.push({
      section: exercise.section,
      exerciseId: exercise.id,
      text: kanaToRomaji
        ? kana
        : hiraganaToKatakana
          ? exercise.hiragana
          : exercise.romaji,
      solution: kanaToRomaji ? exercise.romaji : kana,
      writtenForm: exercise.writtenForm,
      meaning: exercise.meaning,
      ...getLocaleProperty(exercise.locale),
      direction: exercise.direction,
      answer,
      submittedAt,
      kanaRatings: normalizedRatings
    });
    stats.updatedAt = submittedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordVocabularyEncounter(exercise, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      exercise?.section !== "vocabulary" ||
      typeof exercise.vocabularyId !== "string" ||
      !exercise.vocabularyId
    ) {
      return stats;
    }

    const encounteredAt = new Date(now).toISOString();

    incrementBucket(stats.vocabulary, [exercise.vocabularyId], encounteredAt);
    incrementBucket(stats.kanji, exercise.kanjiIds || [], encounteredAt);
    stats.updatedAt = encounteredAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordVocabularyAttempt(
    exercise,
    answer,
    outcome,
    { storage, now = new Date(), counting } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      exercise?.section !== "vocabulary" ||
      typeof exercise.id !== "string" ||
      typeof exercise.vocabularyId !== "string" ||
      typeof exercise.prompt !== "string" ||
      typeof exercise.solution !== "string" ||
      typeof answer !== "string" ||
      !["again", "good"].includes(outcome)
    ) {
      return stats;
    }

    const submittedAt = new Date(now).toISOString();

    stats.exerciseHistory.push({
      section: "vocabulary",
      ...countingMetadata(counting),
      exerciseId: exercise.id,
      vocabularyId: exercise.vocabularyId,
      text: exercise.prompt,
      solution: exercise.solution,
      term: exercise.term,
      reading: exercise.reading,
      meaning: exercise.meaning,
      partOfSpeech: exercise.partOfSpeech,
      ...getLocaleProperty(exercise.locale),
      direction: exercise.direction,
      answer,
      submittedAt,
      outcome
    });
    stats.updatedAt = submittedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordVocabularyAttemptOutcome(
    exerciseId,
    submittedAt,
    outcome,
    { storage, now = new Date(), counting } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    let attempt;

    if (!["again", "good"].includes(outcome)) {
      return stats;
    }

    for (let index = stats.exerciseHistory.length - 1; index >= 0; index -= 1) {
      const candidate = stats.exerciseHistory[index];

      if (
        candidate.section === "vocabulary" &&
        candidate.exerciseId === exerciseId &&
        candidate.submittedAt === submittedAt
      ) {
        attempt = candidate;
        break;
      }
    }

    if (!attempt) {
      return stats;
    }

    const updatedAt = new Date(now).toISOString();

    attempt.outcome = outcome;
    if (attempt.counting) Object.assign(attempt, countingMetadata(counting));
    stats.updatedAt = updatedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordKanjiEncounter(exercise, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      exercise?.section !== "kanji" ||
      (
        exercise.assessmentKind === "vocabulary"
          ? !Array.isArray(exercise.kanjiIds) || exercise.kanjiIds.length === 0
          : typeof exercise.kanjiId !== "string" || !exercise.kanjiId
      )
    ) {
      return stats;
    }

    const encounteredAt = new Date(now).toISOString();
    const kanjiIds = Array.isArray(exercise.kanjiIds)
      ? exercise.kanjiIds
      : [exercise.kanjiId];

    incrementBucket(stats.kanji, kanjiIds, encounteredAt);
    incrementBucket(
      stats.vocabulary,
      typeof exercise.vocabularyId === "string" ? [exercise.vocabularyId] : [],
      encounteredAt
    );
    stats.updatedAt = encounteredAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordKanjiAttempt(
    exercise,
    answer,
    outcome,
    { storage, now = new Date() } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      exercise?.section !== "kanji" ||
      typeof exercise.id !== "string" ||
      (
        exercise.assessmentKind !== "vocabulary" &&
        (
          typeof exercise.kanjiId !== "string" ||
          typeof exercise.character !== "string"
        )
      ) ||
      (
        exercise.assessmentKind === "vocabulary" &&
        (typeof exercise.vocabularyId !== "string" || !exercise.vocabularyId)
      ) ||
      typeof exercise.prompt !== "string" ||
      typeof exercise.solution !== "string" ||
      typeof answer !== "string" ||
      !["again", "good"].includes(outcome)
    ) {
      return stats;
    }

    const submittedAt = new Date(now).toISOString();

    stats.exerciseHistory.push({
      section: "kanji",
      exerciseId: exercise.id,
      ...(exercise.assessmentKind === "vocabulary"
        ? {}
        : {
          kanjiId: exercise.kanjiId,
          targetCharacter: exercise.character,
          stage: exercise.stage
        }),
      vocabularyId: exercise.vocabularyId,
      text: exercise.prompt,
      solution: exercise.solution,
      term: exercise.term,
      reading: exercise.reading,
      meaning: exercise.meaning,
      ...getLocaleProperty(exercise.locale),
      direction: exercise.direction,
      ...(exercise.assessmentKind === "vocabulary"
        ? { assessmentKind: "vocabulary", outcome }
        : {}),
      answer,
      submittedAt,
      kanjiRatings: exercise.assessmentKind === "vocabulary"
        ? []
        : [{ kanjiId: exercise.kanjiId, outcome }]
    });
    stats.updatedAt = submittedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordKanjiAttemptOutcome(
    exerciseId,
    submittedAt,
    outcome,
    { storage, now = new Date() } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    let attempt;

    if (!["again", "good"].includes(outcome)) {
      return stats;
    }

    for (let index = stats.exerciseHistory.length - 1; index >= 0; index -= 1) {
      const candidate = stats.exerciseHistory[index];

      if (
        candidate.section === "kanji" &&
        candidate.exerciseId === exerciseId &&
        candidate.submittedAt === submittedAt
      ) {
        attempt = candidate;
        break;
      }
    }

    if (!attempt) {
      return stats;
    }

    const updatedAt = new Date(now).toISOString();

    if (attempt.assessmentKind === "vocabulary") {
      attempt.outcome = outcome;
      attempt.kanjiRatings = [];
    } else if (attempt.kanjiId) {
      attempt.kanjiRatings = [{ kanjiId: attempt.kanjiId, outcome }];
    } else {
      return stats;
    }
    stats.updatedAt = updatedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordConjugationEncounter(exercise, { storage, now = new Date() } = {}) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });

    if (
      exercise?.section !== "conjugation" ||
      !Array.isArray(exercise.conjugationPointIds) ||
      exercise.conjugationPointIds.length === 0
    ) {
      return stats;
    }

    const encounteredAt = new Date(now).toISOString();

    incrementBucket(stats.conjugationPoints, exercise.conjugationPointIds, encounteredAt);
    stats.updatedAt = encounteredAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordConjugationAttempt(
    exercise,
    answer,
    conjugationRatings,
    { storage, now = new Date() } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    const normalizedRatings = normalizeConjugationRatings(conjugationRatings);

    if (
      exercise?.section !== "conjugation" ||
      typeof exercise.id !== "string" ||
      typeof exercise.conjugationPointId !== "string" ||
      typeof exercise.term !== "string" ||
      typeof exercise.solution !== "string" ||
      typeof answer !== "string" ||
      normalizedRatings.length === 0
    ) {
      return stats;
    }

    const submittedAt = new Date(now).toISOString();

    stats.exerciseHistory.push({
      section: "conjugation",
      exerciseId: exercise.id,
      conjugationPointId: exercise.conjugationPointId,
      vocabularyId: exercise.vocabularyId,
      text: exercise.term,
      solution: exercise.solution,
      term: exercise.term,
      reading: exercise.reading,
      meaning: exercise.meaning,
      conjugationClass: exercise.conjugationClass,
      form: exercise.form,
      ...getLocaleProperty(exercise.locale),
      answer,
      submittedAt,
      conjugationRatings: normalizedRatings
    });
    stats.updatedAt = submittedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  function recordAttemptRatings(
    exerciseId,
    submittedAt,
    ratings,
    { sections, ratingsKey, storage, now = new Date() }
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    if (ratings.length === 0) return stats;

    for (let index = stats.exerciseHistory.length - 1; index >= 0; index -= 1) {
      const attempt = stats.exerciseHistory[index];
      if (
        sections.includes(attempt.section) &&
        attempt.exerciseId === exerciseId &&
        attempt.submittedAt === submittedAt
      ) {
        attempt[ratingsKey] = ratings;
        stats.updatedAt = new Date(now).toISOString();
        writeLearningStats(stats, resolvedStorage);
        break;
      }
    }
    return stats;
  }

  function recordKanaAttemptRatings(exerciseId, submittedAt, ratings, options = {}) {
    return recordAttemptRatings(exerciseId, submittedAt, normalizeKanaRatings(ratings), {
      ...options,
      sections: ["hiragana", "katakana"],
      ratingsKey: "kanaRatings"
    });
  }

  function recordConjugationAttemptRatings(exerciseId, submittedAt, ratings, options = {}) {
    return recordAttemptRatings(exerciseId, submittedAt, normalizeConjugationRatings(ratings), {
      ...options,
      sections: ["conjugation"],
      ratingsKey: "conjugationRatings"
    });
  }

  function recordExerciseGrammarRatings(
    exerciseId,
    submittedAt,
    grammarRatings,
    { storage, now = new Date() } = {}
  ) {
    const resolvedStorage = getStorage(storage);
    const stats = readLearningStats({ storage: resolvedStorage });
    const normalizedRatings = normalizeGrammarRatings(grammarRatings);
    let attempt;

    for (let index = stats.exerciseHistory.length - 1; index >= 0; index -= 1) {
      const candidate = stats.exerciseHistory[index];

      if (candidate.exerciseId === exerciseId && candidate.submittedAt === submittedAt) {
        attempt = candidate;
        break;
      }
    }

    if (!attempt || normalizedRatings.length === 0) {
      return stats;
    }

    const updatedAt = new Date(now).toISOString();

    attempt.grammarRatings = normalizedRatings;
    stats.updatedAt = updatedAt;
    writeLearningStats(stats, resolvedStorage);
    return stats;
  }

  global.JlptN5Stats = Object.freeze({
    storageKey,
    schemaVersion,
    readLearningStats,
    recordExerciseEncounter,
    recordExerciseAttempt,
    recordExerciseGrammarRatings,
    recordKanaEncounter,
    recordKanaAttempt,
    recordKanaAttemptRatings,
    recordVocabularyEncounter,
    recordVocabularyAttempt,
    recordVocabularyAttemptOutcome,
    recordKanjiEncounter,
    recordKanjiAttempt,
    recordKanjiAttemptOutcome,
    recordConjugationEncounter,
    recordConjugationAttempt,
    recordConjugationAttemptRatings,
    recordHiraganaEncounter: recordKanaEncounter,
    recordHiraganaAttempt: recordKanaAttempt
  });
})(globalThis);
