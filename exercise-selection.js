(function initializeExerciseSelection(global) {
  "use strict";

  const productionInterval = 5;
  const recognitionThreshold = 2;
  const newGrammarPointLimit = 1;

  function getExerciseType(exercise) {
    return exercise?.type === "production" ? "production" : "recognition";
  }

  function isCompletedAttempt(attempt) {
    return Array.isArray(attempt?.grammarRatings) && attempt.grammarRatings.length > 0;
  }

  function createRecognitionIndex(exercises, exerciseHistory) {
    const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const recognitionIdsByGrammarPoint = new Map();

    for (const attempt of exerciseHistory) {
      if (!isCompletedAttempt(attempt)) {
        continue;
      }
      const generated = attempt.source === "ai" && attempt.exerciseId?.startsWith("ai-grammar-");
      const exercise = generated ? attempt : exercisesById.get(attempt.exerciseId);

      if (!exercise || getExerciseType(exercise) !== "recognition") {
        continue;
      }

      for (const { grammarPointId } of attempt.grammarRatings) {
        if (!generated && !exercise.grammarPointIds.includes(grammarPointId)) {
          continue;
        }

        const exerciseIds = recognitionIdsByGrammarPoint.get(grammarPointId) || new Set();

        exerciseIds.add(generated ? attempt.exerciseId : exercise.id);
        recognitionIdsByGrammarPoint.set(grammarPointId, exerciseIds);
      }
    }

    return recognitionIdsByGrammarPoint;
  }

  function limitNewGrammarPoints(candidates, exerciseHistory) {
    // Any rating means the point has been introduced; Good versus Again is
    // mastery information handled separately by the SRS.
    const introducedGrammarPointIds = new Set(
      exerciseHistory.flatMap((attempt) => {
        return Array.isArray(attempt?.grammarRatings)
          ? attempt.grammarRatings.map(({ grammarPointId }) => grammarPointId)
          : [];
      })
    );
    const candidatesWithCounts = candidates.map((exercise) => ({
      exercise,
      newGrammarPointCount: exercise.grammarPointIds.filter((grammarPointId) => {
        return !introducedGrammarPointIds.has(grammarPointId);
      }).length
    }));
    const minimumCount = Math.min(
      ...candidatesWithCounts.map(({ newGrammarPointCount }) => newGrammarPointCount)
    );

    // Introduce at most one point when possible. Falling back to the smallest
    // available count lets a fresh learner bootstrap and avoids curriculum dead ends.
    const effectiveLimit = Math.max(newGrammarPointLimit, minimumCount);

    return candidatesWithCounts
      .filter(({ newGrammarPointCount }) => newGrammarPointCount <= effectiveLimit)
      .map(({ exercise }) => exercise);
  }

  function selectExerciseTypePool({
    exercises,
    candidates,
    exerciseHistory,
    forcedExerciseType
  }) {
    if (forcedExerciseType) {
      return candidates.filter((exercise) => {
        return getExerciseType(exercise) === forcedExerciseType;
      });
    }

    const recognitionExercises = candidates.filter((exercise) => {
      return getExerciseType(exercise) === "recognition";
    });
    const completedExerciseCount = exerciseHistory.filter(isCompletedAttempt).length;
    const shouldUseProduction = (completedExerciseCount + 1) % productionInterval === 0;

    if (!shouldUseProduction) {
      return recognitionExercises;
    }

    const recognitionIndex = createRecognitionIndex(exercises, exerciseHistory);
    const productionExercises = candidates.filter((exercise) => {
      return (
        getExerciseType(exercise) === "production" &&
        exercise.grammarPointIds.every((grammarPointId) => {
          return (recognitionIndex.get(grammarPointId)?.size || 0) >= recognitionThreshold;
        })
      );
    });

    return productionExercises.length > 0 ? productionExercises : recognitionExercises;
  }

  function japaneseSentence(exercise) {
    return getExerciseType(exercise) === "production" ? exercise.solution : exercise.text;
  }

  function preferUnseenSentences(candidates, exerciseHistory) {
    if (candidates.length < 2) return candidates;

    // Recognition and production can share the same Japanese sentence.
    // Keep an ID fallback for history without the original reference answer.
    const sentences = new Map(candidates.map((exercise) => [
      exercise.id, japaneseSentence(exercise) || exercise.id
    ]));
    const unseen = new Set(sentences.values());
    if (unseen.size < 2) return candidates;

    let lastSeen;
    for (let i = exerciseHistory.length - 1; i >= 0; i--) {
      const attempt = exerciseHistory[i];
      if (!Array.isArray(attempt?.grammarRatings)) continue;

      const sentence = sentences.get(attempt.exerciseId) ?? japaneseSentence(attempt);
      if (!unseen.delete(sentence)) continue;
      lastSeen ??= sentence;

      // When all contexts are familiar, avoid repeating the last matching
      // one even if other exercises or a page reload intervened.
      if (unseen.size === 0) {
        return candidates.filter(({ id }) => sentences.get(id) !== lastSeen);
      }
    }

    return candidates.filter(({ id }) => unseen.has(sentences.get(id)));
  }

  function selectTargetExercisePool({
    candidates,
    exerciseHistory,
    targetGrammarPointId,
    forcedExerciseType
  }) {
    const targetedExercises = candidates.filter(({ grammarPointIds }) => {
      return grammarPointIds.includes(targetGrammarPointId);
    });

    // Limit introductions only after the SRS target is known. This keeps the
    // one-new-point preference without hiding points that only occur together.
    const limitIntroductions = !forcedExerciseType &&
      targetedExercises.some((exercise) => getExerciseType(exercise) === "recognition");
    const eligible = limitIntroductions
      ? limitNewGrammarPoints(targetedExercises, exerciseHistory)
      : targetedExercises;
    return preferUnseenSentences(eligible, exerciseHistory);
  }

  global.JlptN5ExerciseSelection = Object.freeze({
    newGrammarPointLimit,
    productionInterval,
    recognitionThreshold,
    createRecognitionIndex,
    selectExerciseTypePool,
    selectTargetExercisePool
  });
})(globalThis);
