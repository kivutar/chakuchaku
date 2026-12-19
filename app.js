const studySections = new Set([
  "course",
  "review",
  "grammar",
  "conjugation",
  "hiragana",
  "katakana",
  "kanji",
  "vocabulary",
  "reading"
]);
const pathnameSection = window.location.pathname
  .replace(/\/+$/u, "")
  .split("/")
  .at(-1);
const currentStudySection = studySections.has(pathnameSection)
  ? pathnameSection
  : "grammar";
const exerciseTypes = new Set(["recognition", "production"]);
const requestedExerciseType = new URLSearchParams(window.location.search)
  .get("type");
const forcedExerciseType = exerciseTypes.has(requestedExerciseType)
  ? requestedExerciseType
  : undefined;
const characterDelay = 65;
const characterRevealDuration = 280;
const fadeDuration = 180;
const splashWasAlreadyShown = document.documentElement.dataset.splashShown === "true";
const minimumLoadingDuration = splashWasAlreadyShown ? 0 : 1600;
const loadingStartedAt = window.performance.now();
const preferredDarkColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const loadingScreen = document.querySelector("#loading-screen");
const mainElement = document.querySelector("main");
const profileMenuContainer = document.querySelector(".profile-menu-container");
const profileMenuButton = document.querySelector("#profile-menu-button");
const profileMenu = document.querySelector("#profile-menu");
const profileMenuItems = [...profileMenu.querySelectorAll('[role="menuitem"]')];
const currentStudyLabel = document.querySelector("#current-study-label");
const studyMenuItems = [...profileMenu.querySelectorAll("[data-study-section]")];
const settingsMenuItem = document.querySelector("#settings-menu-item");
const statisticsMenuItem = document.querySelector("#statistics-menu-item");
const historyMenuItem = document.querySelector("#history-menu-item");
const privacyMenuItem = document.querySelector("#privacy-menu-item");
const aboutMenuItem = document.querySelector("#about-menu-item");
const settingsDialog = document.querySelector("#settings-dialog");
const settingInputs = [...settingsDialog.querySelectorAll("[data-setting]")];
const settingStateElements = [...settingsDialog.querySelectorAll("[data-setting-state]")];
const studyLevelInput = settingsDialog.querySelector('[data-setting="studyLevel"]');
const newContentPaceInput = settingsDialog.querySelector('[data-setting="newContentPace"]');
const adaptiveFuriganaInput = settingsDialog.querySelector('[data-setting="adaptiveFurigana"]');
const openAiApiKeyInput = document.querySelector("#openai-api-key");
const aiMode = document.querySelector("#ai-grammar-mode");
const counterMode = document.querySelector("#counter-mode");
const counterOptions = document.querySelector("#counter-options");
const counterRange = document.querySelector("#counter-range");
const counterUnit = document.querySelector("#counter-unit");
const aiLoader = document.querySelector("#ai-grammar-loader");
const aiProgress = document.querySelector("#ai-grammar-progress");
const aiStop = document.querySelector("#ai-grammar-stop");
const aiExit = document.querySelector("#ai-grammar-exit");
const aiAnother = document.querySelector("#ai-grammar-another");
const aiDialog = document.querySelector("#ai-grammar-dialog");
const aiStatus = document.querySelector("#ai-grammar-status");
const aiCancel = document.querySelector("#ai-grammar-cancel");
const aiConfirm = document.querySelector("#ai-grammar-confirm");
const aiRetry = document.querySelector("#ai-grammar-retry");
const aiAutoCorrectInput = settingsDialog.querySelector('[data-setting="aiAutoCorrect"]');
const progressExportButton = document.querySelector("#progress-export-button");
const progressImportButton = document.querySelector("#progress-import-button");
const progressImportInput = document.querySelector("#progress-import-input");
const progressResetButton = document.querySelector("#progress-reset-button");
const progressTransferStatus = document.querySelector("#progress-transfer-status");
const reviewReminderTimeInput = document.querySelector("#review-reminder-time");
const activityDialog = document.querySelector("#activity-dialog");
const activityBody = activityDialog.querySelector(".activity-body");
const activityTitle = document.querySelector("#activity-title");
const activityPanels = [...activityDialog.querySelectorAll(".activity-panel")];
const statKindButtons = [...activityDialog.querySelectorAll("[data-stat-kind]")];
const statisticsContent = document.querySelector("#statistics-content");
const historyList = document.querySelector("#history-list");
const historyEmpty = document.querySelector("#history-empty");
const lessonElement = document.querySelector(".lesson");
const readingElement = document.querySelector("#reading-view");
const reviewProgress = document.querySelector("#review-progress");
const reviewProgressLabel = document.querySelector("#review-progress-label");
const reviewProgressTrack = document.querySelector("#review-progress-track");
const reviewProgressCount = document.querySelector("#review-progress-count");
const reviewProgressFill = document.querySelector("#review-progress-fill");
const reviewSectionBadge = document.querySelector("#review-section-badge");
const reviewSectionBadgeIcon = document.querySelector("#review-section-badge-icon");
const reviewSectionBadgeLabel = document.querySelector("#review-section-badge-label");
const reviewComplete = document.querySelector("#review-complete");
const reviewContinueButton = document.querySelector("#review-continue-button");
const reviewChooseSectionButton = document.querySelector("#review-choose-section-button");
const courseOverview = document.querySelector("#course-overview");
const courseStartButton = document.querySelector("#course-start-button");
const studyEmpty = document.querySelector("#study-empty");
const studyEmptySettingsButton = document.querySelector("#study-empty-settings-button");
const sentenceElement = document.querySelector("#lesson-sentence");
const newGrammarGuidance = document.querySelector("#new-grammar-guidance");
const newGrammarTitle = document.querySelector("#new-grammar-title");
const newGrammarPoints = document.querySelector("#new-grammar-points");
const lessonStage = document.querySelector("#lesson-stage");
const exerciseKindLabel = document.querySelector("#exercise-kind-label");
const kanaGuidance = document.querySelector("#kana-guidance");
const kanaWrittenForm = document.querySelector("#kana-written-form");
const kanaGuidanceDivider = document.querySelector("#kana-guidance-divider");
const kanaMeaning = document.querySelector("#kana-meaning");
const katakanaMeaningHint = document.querySelector("#katakana-meaning-hint");
const katakanaMeaning = document.querySelector("#katakana-meaning");
const kanjiGuidance = document.querySelector("#kanji-guidance");
const kanjiReading = document.querySelector("#kanji-reading");
const kanjiGuidanceDivider = document.querySelector("#kanji-guidance-divider");
const kanjiMeaningHint = document.querySelector("#kanji-meaning-hint");
const kanjiMeaning = document.querySelector("#kanji-meaning");
const vocabularyGuidance = document.querySelector("#vocabulary-guidance");
const vocabularyReadingHint = document.querySelector("#vocabulary-reading-hint");
const vocabularyReading = document.querySelector("#vocabulary-reading");
const vocabularyGuidanceDivider = document.querySelector("#vocabulary-guidance-divider");
const vocabularyPartOfSpeech = document.querySelector("#vocabulary-part-of-speech");
const conjugationGuidance = document.querySelector("#conjugation-guidance");
const conjugationReading = document.querySelector("#conjugation-reading");
const conjugationMeaning = document.querySelector("#conjugation-meaning");
const productionGuidance = document.querySelector("#production-guidance");
const productionGrammarTargets = document.querySelector("#production-grammar-targets");
const speakButton = document.querySelector("#speak-button");
const actionButton = document.querySelector("#action-button");
const translationInput = document.querySelector("#translation-input");
const kanjiChoiceGrid = document.querySelector("#kanji-choice-grid");
const solutionElement = document.querySelector("#solution");
const speechAvailabilityByUrl = new Map();
const bundledSpeechPathsPromise = globalThis.JlptN5Native?.isNative
  ? loadBundledSpeechPaths()
  : Promise.resolve(null);

let characterIndex = 0;
let currentLesson;
let grammarPointById = new Map();
let vocabularyById;
let kanjiById;
let acquiredKanjiCharacters = new Set();
let hiraganaWords;
let katakanaWords;
let kanjiExercisePool;
let vocabularyItems;
let conjugationExercisePool;
let conjugationPointById = new Map();
let hiraganaMetadata = [];
let katakanaMetadata = [];
let katakanaPairInventory = [];
let katakanaSingleItems = [];
let pairedHiraganaMetadata = [];
let previousExerciseId;
let previousHiraganaVocabularyId;
let previousKatakanaVocabularyId;
let previousKanjiVocabularyId;
let previousConjugationExerciseId;
let lessonRequestId = 0;
let speechPlaybackRequestId = 0;
let speechAudioPromise;
let speechAudioUrl;
let activeAudio;
let speechAvailable = false;
let autoPlayedLesson;
let controlRevealTimer;
let exerciseSubmitted = false;
let answerFeedbackShown = false;
let grammarRatings = new Map();
let vocabularyRating;
let countingRatings;
let counterSession;
let kanjiRating;
let kanaPartResults = [];
let conjugationRatings = [];
let resultReviewRecorded = false;
let selectedKanjiAnswer;
let currentAttemptSubmittedAt;
let contextualVocabularyReviewIds = [];
let revealedVocabularyIds = new Set();
let reviewSession;
let reviewFreePractice = false;
let currentReviewOutcomes = [];
let previousReviewPracticeSection;
let coursePlan;
let previousCourseSection;
let settings = { ...globalThis.JlptN5Settings.defaults };
let openAiApiKey = globalThis.JlptN5Settings.readOpenAiApiKey();
let autoCorrectController;
let aiSession;
let aiRequest;
let activeStatKind = [
  "conjugation",
  "hiragana",
  "katakana",
  "kanji",
  "vocabulary"
].includes(currentStudySection)
  ? currentStudySection
  : "overview";
let activeGrammarFilter = "all";
let activeExposureSort = "recent";
let historyDayPage = 0;
let expandedHistoryDayKey;
let historyAttemptPage = 0;
let kanaInputMode;
let curriculumDataPromise;
let curriculumModel;
let vocabularyDataPromise;
let vocabularyExampleDataPromise;
let kanjiDataPromise;
let kanjiContextDataPromise;
let exerciseDataPromise;
let conjugationDataPromise;
let activeStatisticsLevel = settings.studyLevel;
const reviewReminderNotificationId = 1905;

const curriculumCardBuckets = Object.freeze({
  grammar: "cards",
  conjugation: "conjugationCards",
  vocabulary: "vocabularyCards",
  kanji: "kanjiCards"
});
const curriculumEncounterBuckets = Object.freeze({
  grammar: "grammarPoints",
  conjugation: "conjugationPoints",
  vocabulary: "vocabulary",
  kanji: "kanji"
});

function t(key, parameters) {
  return globalThis.JlptN5I18n.t(key, parameters);
}

function getUserLocale() {
  return globalThis.JlptN5I18n.getLocale();
}

function getAcceptedTranslationLocales() {
  const activeLocale = getUserLocale();

  return [
    activeLocale,
    ...globalThis.JlptN5I18n.supportedLocales.filter((locale) => locale !== activeLocale)
  ];
}

function getStudyLevel(curriculum = curriculumModel) {
  return curriculum?.hasLevel(settings.studyLevel) && settings.studyLevel !== "foundation"
    ? settings.studyLevel
    : curriculum?.defaultLevel || "n5";
}

function selectProgressiveEntries(entries, kind, curriculum = curriculumModel) {
  const srsData = globalThis.JlptN5Srs.readSrsData();
  const learningStats = globalThis.JlptN5Stats.readLearningStats();
  const cards = srsData[curriculumCardBuckets[kind]] || {};
  const encounterBucket = learningStats[curriculumEncounterBuckets[kind]] || {};

  return curriculum.selectStudyEntries(entries, {
    through: getStudyLevel(curriculum),
    cards,
    encounteredIds: Object.keys(encounterBucket),
    maxNew: curriculum.getNewItemLimit(settings.newContentPace, kind)
  }).entries;
}

function filterCourseExercises(exercises) {
  return currentStudySection === "course"
    ? globalThis.JlptN5Course.filterExercises(exercises, {
      curriculum: curriculumModel, through: getStudyLevel()
    })
    : exercises;
}

function createEmptyStudyResult(section) {
  return Object.freeze({ status: "no-reviewed-cards", section });
}

function isEmptyStudyResult(result) {
  return result?.status === "no-reviewed-cards";
}

function filterVocabularyThroughStudyLevel(entriesById) {
  if (!curriculumModel) {
    return [...entriesById.values()];
  }

  return curriculumModel.filterAvailable([...entriesById.values()], {
    through: getStudyLevel(curriculumModel)
  });
}

function formatCurriculumLevel(level) {
  return level.toLocaleUpperCase("en");
}

function configureCurriculumControls(curriculum) {
  const studyLevels = curriculum.levels.filter(({ id }) => id !== "foundation");
  const validStudyLevel = studyLevels.some(({ id }) => id === settings.studyLevel);

  if (!validStudyLevel) {
    settings = globalThis.JlptN5Settings.writeSettings({
      studyLevel: curriculum.defaultLevel
    });
  }

  studyLevelInput.replaceChildren(...studyLevels.map(({ id }) => {
    const option = document.createElement("option");

    option.value = id;
    option.textContent = formatCurriculumLevel(id);
    return option;
  }));
  activeStatisticsLevel = getStudyLevel(curriculum);
}

function formatAcceptedTranslationLanguages() {
  const locale = getUserLocale();
  const displayNames = new Intl.DisplayNames([locale], { type: "language" });
  const languageNames = getAcceptedTranslationLocales().map((language) => {
    return displayNames.of(language) || language;
  });

  return new Intl.ListFormat(locale, { style: "long", type: "disjunction" })
    .format(languageNames);
}

function initializeDataPromises() {
  curriculumDataPromise = loadCurriculumData();
  vocabularyDataPromise = loadVocabularyData();
  vocabularyExampleDataPromise = loadVocabularyExampleData();
  kanjiDataPromise = loadKanjiData();
  kanjiContextDataPromise = loadKanjiContextData();
  exerciseDataPromise = loadExerciseData();
  conjugationDataPromise = loadConjugationData();
}

async function giveAnswerHaptic(succeeded) {
  const haptics = globalThis.JlptN5Native?.plugins?.haptics;

  if (!haptics) {
    return;
  }

  try {
    await haptics.notification({ type: succeeded ? "SUCCESS" : "ERROR" });
  } catch {
    // Haptics are enhancement-only and may be disabled by the device.
  }
}

function showAnswerFeedback(outcome) {
  const summary = solutionElement.querySelector(".solution-kana-summary");
  if (!summary) return;

  const firstFeedback = !answerFeedbackShown;
  const label = outcome === "good"
    ? t("feedback.correct")
    : currentLesson.quantity || ["grammar", "hiragana", "katakana"].includes(currentLesson.section)
      ? t("common.checkEachPart")
      : t("common.referenceAnswer");

  answerFeedbackShown = true;
  summary.hidden = false;
  solutionElement.dataset.feedbackOutcome = outcome;
  globalThis.JlptN5Feedback.show(summary, outcome, {
    label,
    animate: firstFeedback,
    // Pronunciation takes priority, including audio still being loaded.
    sound: firstFeedback && !(settings.autoPlayAudio && currentLesson.audio)
  });
  if (firstFeedback) void giveAnswerHaptic(outcome === "good");
}

function revealSolutionPanel(outcome) {
  const requestId = lessonRequestId;
  if (outcome) showAnswerFeedback(outcome);
  window.requestAnimationFrame(() => {
    if (requestId === lessonRequestId && exerciseSubmitted) {
      solutionElement.classList.add("is-visible");
    }
  });
}

function getStudyUrl(section) {
  const pathname = window.location.pathname;

  if (/\/(?:course|review|grammar|conjugation|hiragana|katakana|kanji|vocabulary|reading)\/?$/u.test(pathname)) {
    return pathname.replace(
      /\/(?:course|review|grammar|conjugation|hiragana|katakana|kanji|vocabulary|reading)\/?$/u,
      `/${section}`
    );
  }

  const directory = pathname.endsWith("/")
    ? pathname.replace(/\/+$/u, "")
    : pathname.slice(0, pathname.lastIndexOf("/"));

  return `${directory}/${section}`.replace(/^\/\//u, "/");
}

function configureStudyNavigation() {
  const label = {
    course: t("section.course"),
    review: t("section.review"),
    grammar: t("section.grammar"),
    conjugation: t("section.conjugation"),
    hiragana: t("section.hiragana"),
    katakana: t("section.katakana"),
    kanji: t("section.kanji"),
    vocabulary: t("section.vocabulary"),
    reading: t("section.reading")
  }[currentStudySection];

  currentStudyLabel.textContent = label;
  document.title = `${label} · ${t("app.title")}`;
  privacyMenuItem.href = `https://kivutar.github.io/chakuchaku/privacy.html?lang=${getUserLocale()}`;
  aboutMenuItem.href = `https://kivutar.github.io/chakuchaku/?lang=${getUserLocale()}`;

  for (const menuItem of studyMenuItems) {
    const isCurrent = menuItem.dataset.studySection === currentStudySection;

    menuItem.href = getStudyUrl(menuItem.dataset.studySection);

    if (isCurrent) {
      menuItem.setAttribute("aria-current", "page");
    } else {
      menuItem.removeAttribute("aria-current");
    }
  }

  for (const kindButton of statKindButtons) {
    kindButton.setAttribute(
      "aria-pressed",
      String(kindButton.dataset.statKind === activeStatKind)
    );
  }

  if (!studySections.has(pathnameSection)) {
    window.history.replaceState(
      null,
      "",
      `${getStudyUrl(currentStudySection)}${window.location.search}${window.location.hash}`
    );
  }
}

function getExerciseType(lesson) {
  return lesson?.type || "recognition";
}

function getJapaneseText(lesson) {
  return getExerciseType(lesson) === "production" ? lesson.solution : lesson.text;
}

function getVocabularyReadingLabel(lesson) {
  return [...new Set([
    lesson?.reading,
    ...(Array.isArray(lesson?.alternateReadings) ? lesson.alternateReadings : [])
  ].filter(Boolean))].join(" / ");
}

function setKanaInputMode(mode) {
  const isEnabled = translationInput.hasAttribute("data-wanakana-id");

  if (isEnabled && kanaInputMode !== mode) {
    globalThis.wanakana.unbind(translationInput);
  }

  if (mode && !translationInput.hasAttribute("data-wanakana-id")) {
    const options = mode === "hiragana"
      ? { IMEMode: "toHiragana" }
      : mode === "katakana"
        ? { IMEMode: "toKatakana" }
        : undefined;

    globalThis.wanakana.bind(translationInput, options);
  }

  kanaInputMode = mode;
}

function resizeTranslationInput() {
  if (!translationInput.value) {
    translationInput.style.height = "";
    return;
  }

  translationInput.style.height = "auto";
  translationInput.style.height = `${translationInput.scrollHeight}px`;
}

function handleTranslationInputResize() {
  window.requestAnimationFrame(resizeTranslationInput);
}

function clearTranslationInput() {
  translationInput.value = "";
  translationInput.style.height = "";
}

function isKanjiChoiceExercise(lesson) {
  return lesson?.section === "kanji" && lesson.direction ===
    globalThis.JlptN5Kanji.directions.readingToKanji;
}

function isWholeWordVocabularyExercise(lesson) {
  return lesson?.section === "kanji" &&
    lesson.assessmentKind === "vocabulary" &&
    Boolean(lesson.wholeWordReading);
}

function configureAnswerControls(lesson) {
  const usesKanjiChoices = isKanjiChoiceExercise(lesson);

  translationInput.hidden = usesKanjiChoices;
  kanjiChoiceGrid.hidden = !usesKanjiChoices;
}

function renderKanjiChoices(lesson) {
  selectedKanjiAnswer = undefined;
  kanjiChoiceGrid.replaceChildren();
  delete kanjiChoiceGrid.dataset.submitted;

  if (!isKanjiChoiceExercise(lesson)) {
    return;
  }

  for (const character of lesson.choices || []) {
    const button = document.createElement("button");

    button.type = "button";
    button.lang = "ja";
    button.dataset.kanjiChoice = character;
    button.setAttribute("aria-pressed", "false");
    button.textContent = character;
    kanjiChoiceGrid.append(button);
  }

  actionButton.disabled = true;
}

function selectKanjiChoice(character) {
  if (
    exerciseSubmitted ||
    !isKanjiChoiceExercise(currentLesson) ||
    !currentLesson.choices?.includes(character)
  ) {
    return;
  }

  selectedKanjiAnswer = character;
  translationInput.value = character;

  for (const button of kanjiChoiceGrid.querySelectorAll("button[data-kanji-choice]")) {
    button.setAttribute("aria-pressed", String(button.dataset.kanjiChoice === character));
  }

  actionButton.disabled = false;
}

function handleKanjiChoiceClick(event) {
  const button = event.target.closest("button[data-kanji-choice]");

  if (!button || !kanjiChoiceGrid.contains(button)) {
    return;
  }

  selectKanjiChoice(button.dataset.kanjiChoice);
}

function commitPendingKanaInput() {
  if (!kanaInputMode || !translationInput.value) {
    return;
  }

  const convert = kanaInputMode === "hiragana"
    ? globalThis.wanakana.toHiragana
    : kanaInputMode === "katakana"
      ? globalThis.wanakana.toKatakana
      : globalThis.wanakana.toKana;
  const committedValue = convert(translationInput.value);

  if (committedValue !== translationInput.value) {
    translationInput.value = committedValue;
    resizeTranslationInput();
  }
}

function applySettings() {
  const autoCorrectAvailable = Boolean(openAiApiKey);

  document.documentElement.dataset.furigana = String(settings.furigana);
  document.documentElement.dataset.adaptiveFurigana = String(settings.adaptiveFurigana);
  document.documentElement.dataset.tokenColoring = String(settings.tokenColoring);
  document.documentElement.dataset.translationTooltips = String(settings.translationTooltips);
  document.documentElement.dataset.visualEffects = String(settings.visualEffects);
  globalThis.JlptN5Feedback.configure(settings);

  for (const input of settingInputs) {
    const value = settings[input.dataset.setting];

    if (input.type === "checkbox") {
      input.checked = value;
    } else {
      input.value = value;
    }
  }

  for (const stateElement of settingStateElements) {
    const settingName = stateElement.dataset.settingState;
    const enabled = settingName === "aiAutoCorrect"
      ? settings[settingName] && autoCorrectAvailable
      : settings[settingName];

    stateElement.textContent = enabled ? t("common.on") : t("common.off");
  }

  openAiApiKeyInput.value = openAiApiKey;
  aiAutoCorrectInput.disabled = !autoCorrectAvailable;
  aiAutoCorrectInput.closest(".setting-row").classList.toggle(
    "is-disabled",
    !autoCorrectAvailable
  );
  reviewReminderTimeInput.disabled = !settings.reviewReminder;
  reviewReminderTimeInput.closest(".setting-row").classList.toggle(
    "is-disabled",
    !settings.reviewReminder
  );
  adaptiveFuriganaInput.disabled = !settings.furigana;
  adaptiveFuriganaInput.closest(".setting-row").classList.toggle("is-disabled", !settings.furigana);
  refreshAdaptiveFurigana();
}

async function synchronizeReviewReminder({ requestPermission = false } = {}) {
  const native = globalThis.JlptN5Native;
  const notifications = native?.plugins?.localNotifications;

  if (!native?.isNative || !notifications) {
    return;
  }

  try {
    await notifications.cancel({
      notifications: [{ id: reviewReminderNotificationId }]
    });

    if (!settings.reviewReminder) {
      return;
    }

    let permission = await notifications.checkPermissions();

    if (permission.display !== "granted" && requestPermission) {
      permission = await notifications.requestPermissions();
    }

    if (permission.display !== "granted") {
      settings = globalThis.JlptN5Settings.writeSettings({ reviewReminder: false });
      applySettings();
      setProgressTransferStatus(
        requestPermission
          ? t("settings.notificationsDenied")
          : t("settings.notificationsPermission"),
        true
      );
      return;
    }

    if (native.platform === "android") {
      await notifications.createChannel({
        id: "study-reminders",
        name: t("settings.reminderChannel"),
        description: t("settings.reminderChannelDescription"),
        importance: 3,
        visibility: 1
      });
    }

    const [hour, minute] = settings.reviewReminderTime.split(":").map(Number);

    await notifications.schedule({
      notifications: [{
        id: reviewReminderNotificationId,
        title: t("settings.reminderTitle"),
        body: t("settings.reminderBody"),
        channelId: native.platform === "android" ? "study-reminders" : undefined,
        schedule: {
          on: { hour, minute },
          repeats: true,
          isExactNotification: false
        }
      }]
    });
    setProgressTransferStatus(t("settings.reminderSet", { time: settings.reviewReminderTime }));
  } catch (error) {
    console.error(error);
    setProgressTransferStatus(t("settings.reminderFailed"), true);
  }
}

async function handleSettingChange(event) {
  const input = event.target;

  if (input === openAiApiKeyInput) {
    openAiApiKey = globalThis.JlptN5Settings.writeOpenAiApiKey(input.value);
    if (aiSession) leaveAiGrammar();

    if (!openAiApiKey && settings.aiAutoCorrect) {
      settings = globalThis.JlptN5Settings.writeSettings({ aiAutoCorrect: false });
    }

    applySettings();
    return;
  }

  if (!input.dataset.setting) {
    return;
  }

  const value = input.type === "checkbox" ? input.checked : input.value;

  settings = globalThis.JlptN5Settings.writeSettings({
    [input.dataset.setting]: value
  });
  applySettings();

  if (input.dataset.setting === "soundEffects" && value) {
    void globalThis.JlptN5Feedback.playSound("good");
  }

  if (["userLanguage", "studyLevel", "newContentPace"].includes(input.dataset.setting)) {
    if (aiSession) leaveAiGrammar();
    if (await flushLearnerData()) {
      window.location.reload();
    }
    return;
  }

  if (["reviewReminder", "reviewReminderTime"].includes(input.dataset.setting)) {
    void synchronizeReviewReminder({
      requestPermission: input.dataset.setting === "reviewReminder" && value
    });
  }

  if (
    input.dataset.setting === "autoPlayAudio" &&
    value &&
    currentLesson &&
    lessonElement.classList.contains("controls-visible")
  ) {
    maybeAutoPlaySpeech();
  }
}

function openSettings() {
  closeProfileMenu();
  settingsDialog.showModal();
}

function setProgressTransferStatus(message, isError = false) {
  progressTransferStatus.textContent = message;
  progressTransferStatus.classList.toggle("is-error", isError);
}

async function flushLearnerData() {
  try {
    await globalThis.JlptN5Storage.flush();
    return true;
  } catch (error) {
    console.error(error);
    window.alert(t("progress.saveFailed"));
    return false;
  }
}

function getProgressBackupFilename(now = new Date()) {
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  return `chakuchaku-progress-${date}.json`;
}

async function exportProgress() {
  progressExportButton.disabled = true;

  try {
    const contents = globalThis.JlptN5Progress.serializeBackup();
    const filename = getProgressBackupFilename();
    const nativePlugins = globalThis.JlptN5Native?.plugins;

    if (globalThis.JlptN5Native?.isNative && nativePlugins?.filesystem && nativePlugins?.share) {
      const file = await nativePlugins.filesystem.writeFile({
        path: filename,
        data: contents,
        directory: nativePlugins.filesystemDirectory.Cache,
        encoding: nativePlugins.filesystemEncoding.UTF8
      });

      await nativePlugins.share.share({
        title: t("progress.backupTitle"),
        files: [file.uri],
        dialogTitle: t("progress.backupDialog")
      });
    } else {
      const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    }

    setProgressTransferStatus(t("progress.exported"));
  } catch (error) {
    console.error(error);
    setProgressTransferStatus(t("progress.exportFailed"), true);
  } finally {
    progressExportButton.disabled = false;
  }
}

function chooseProgressImport() {
  progressImportInput.value = "";
  progressImportInput.click();
}

async function importProgress() {
  const [file] = progressImportInput.files;

  if (!file) {
    return;
  }

  progressImportButton.disabled = true;
  setProgressTransferStatus(t("progress.checking"));

  try {
    if (file.size > globalThis.JlptN5Progress.maximumImportBytes) {
      throw new Error(t("progress.tooLarge"));
    }

    const result = globalThis.JlptN5Progress.importBackup(await file.text());

    await globalThis.JlptN5Storage.flush();
    setProgressTransferStatus(
      t("progress.imported", { cards: result.cardCount, history: result.historyCount })
    );
    window.setTimeout(() => window.location.reload(), 500);
  } catch (error) {
    console.error(error);
    const localizedError = typeof error.code === "string"
      ? t(`progress.error.${error.code}`)
      : t("progress.importFailed");
    setProgressTransferStatus(localizedError, true);
    progressImportButton.disabled = false;
  }
}

async function resetProgress() {
  const confirmed = window.confirm(
    t("progress.resetConfirm")
  );

  if (!confirmed) {
    return;
  }

  progressResetButton.disabled = true;

  try {
    globalThis.JlptN5Progress.clearProgress();
    await globalThis.JlptN5Storage.flush();
    window.location.reload();
  } catch (error) {
    console.error(error);
    setProgressTransferStatus(t("progress.saveFailed"), true);
    progressResetButton.disabled = false;
  }
}

function formatShortDate(value) {
  return new Intl.DateTimeFormat(getUserLocale(), { dateStyle: "medium" })
    .format(new Date(value));
}

function formatDueDate(value, now = new Date()) {
  const milliseconds = Date.parse(value) - now.getTime();

  if (milliseconds <= 0) {
    return t("statistics.dueNow");
  }

  const minutes = Math.ceil(milliseconds / 60_000);

  if (minutes < 60) {
    return t("statistics.inMinutes", { count: minutes });
  }

  const hours = Math.ceil(milliseconds / 3_600_000);

  if (hours < 24) {
    return t("statistics.inHours", { count: hours });
  }

  const days = Math.ceil(milliseconds / 86_400_000);
  const relative = new Intl.RelativeTimeFormat(getUserLocale(), { numeric: "auto" })
    .format(days, "day");

  return relative.charAt(0).toUpperCase() + relative.slice(1);
}

function formatStability(value) {
  const days = Number(value);

  if (!Number.isFinite(days)) {
    return t("statistics.unknownStability");
  }

  const roundedDays = days < 10
    ? Math.round(days * 10) / 10
    : Math.round(days);
  return t("statistics.stability", { days: roundedDays });
}

function getStatisticDisplayStatus(entry) {
  if (entry.status.key === "due") {
    return entry.status;
  }

  if (
    ["mastered", "mature", "consolidating"].includes(entry.knowledge?.key) ||
    (entry.knowledge?.key === "learning" && entry.status.key === "review")
  ) {
    return entry.knowledge;
  }

  return entry.status;
}

function createSrsFilterChoices(entries) {
  const dueCount = entries.filter(({ status }) => status.key === "due").length;
  const masteredCount = entries.filter(({ knowledge }) => knowledge.key === "mastered").length;
  const matureCount = entries.filter(({ knowledge }) => knowledge.key === "mature").length;
  const consolidatingCount = entries.filter(({ knowledge }) => {
    return knowledge.key === "consolidating";
  }).length;

  return [
    ["all", t("statistics.all")],
    ["mastered", `${t("statistics.mastered")} (${masteredCount})`],
    ["mature", `${t("statistics.mature")} (${matureCount})`],
    ["consolidating", `${t("statistics.consolidating")} (${consolidatingCount})`],
    ["due", `${t("statistics.due")} (${dueCount})`],
    ["learning", t("statistics.learning")],
    ["new", t("statistics.new")]
  ];
}

function filterSrsEntries(entries) {
  return entries.filter((entry) => {
    if (activeGrammarFilter === "due") {
      return entry.status.key === "due";
    }

    if (["mastered", "mature", "consolidating", "learning"].includes(activeGrammarFilter)) {
      return entry.knowledge.key === activeGrammarFilter;
    }

    if (activeGrammarFilter === "new") {
      return !entry.card;
    }

    return true;
  });
}

function createStatisticsSummary(metrics) {
  const summary = document.createElement("dl");

  summary.className = "statistics-summary";

  for (const metric of metrics) {
    const item = document.createElement("div");
    const label = document.createElement("dt");
    const value = document.createElement("dd");
    const detail = document.createElement("span");

    item.className = "statistics-summary-item";
    item.dataset.metric = metric.key;
    label.textContent = metric.label;
    value.textContent = metric.value;
    detail.textContent = metric.detail;
    value.append(detail);
    item.append(label, value);
    summary.append(item);
  }

  return summary;
}

function createResultCounts(results) {
  const counts = document.createElement("span");
  const success = document.createElement("span");
  const failure = document.createElement("span");

  counts.className = "grammar-result-counts";
  counts.setAttribute(
    "aria-label",
    t("statistics.resultsLabel", results)
  );
  success.className = "grammar-result-success";
  success.setAttribute("aria-hidden", "true");
  success.textContent = `✓ ${results.good}`;
  failure.className = "grammar-result-failure";
  failure.setAttribute("aria-hidden", "true");
  failure.textContent = `× ${results.again}`;
  counts.append(success, failure);
  return counts;
}

function createChoiceControl(choices, activeValue, datasetName, ariaLabel) {
  const control = document.createElement("div");

  control.className = "statistics-filter-control";
  control.setAttribute("role", "group");
  control.setAttribute("aria-label", ariaLabel);

  for (const [value, label] of choices) {
    const button = document.createElement("button");

    button.type = "button";
    button.dataset[datasetName] = value;
    button.setAttribute("aria-pressed", String(value === activeValue));
    button.textContent = label;
    control.append(button);
  }

  return control;
}

function createCoverageHeader(
  label,
  encounteredCount,
  totalCount,
  totalEncounters,
  progressBreakdown
) {
  const header = document.createElement("div");
  const line = document.createElement("div");
  const title = document.createElement("strong");
  const value = document.createElement("span");
  const progress = document.createElement("div");
  const legend = document.createElement("ul");
  const detail = document.createElement("p");
  const percentage = totalCount === 0 ? 0 : Math.round(encounteredCount / totalCount * 100);
  const progressStates = [
    ["mastered", t("statistics.mastered")],
    ["mature", t("statistics.mature")],
    ["consolidating", t("statistics.consolidating")],
    ["learning", t("statistics.learning")],
    ["encountered", t("statistics.encountered")],
    ["new", t("statistics.new")]
  ];

  header.className = "statistics-coverage";
  line.className = "statistics-coverage-line";
  title.textContent = label;
  value.textContent = `${encounteredCount} / ${totalCount}`;
  progress.className = "statistics-progress";
  progress.setAttribute("role", "img");
  progress.setAttribute(
    "aria-label",
    t("statistics.progressLabel", { label, ...progressBreakdown })
  );
  legend.className = "statistics-progress-legend";

  for (const [key, stateLabel] of progressStates) {
    const count = progressBreakdown[key];
    const segment = document.createElement("span");
    const legendItem = document.createElement("li");

    segment.className = "statistics-progress-segment";
    segment.dataset.progressState = key;
    segment.style.setProperty("--progress-count", String(count));
    segment.setAttribute("aria-hidden", "true");
    legendItem.dataset.progressState = key;
    legendItem.textContent = `${stateLabel} ${count}`;

    progress.append(segment);
    legend.append(legendItem);
  }

  detail.textContent = t("statistics.coverage", {
    percent: percentage,
    count: totalEncounters
  });
  line.append(title, value);
  header.append(line, progress, legend, detail);
  return header;
}

function createReviewChart(reviewDays) {
  const section = document.createElement("section");
  const header = document.createElement("div");
  const heading = document.createElement("h3");
  const legend = document.createElement("div");
  const successLegend = document.createElement("span");
  const failureLegend = document.createElement("span");
  const chart = document.createElement("div");
  const maximum = Math.max(1, ...reviewDays.map(({ good, again }) => good + again));
  const totals = reviewDays.reduce(
    (counts, day) => ({ good: counts.good + day.good, again: counts.again + day.again }),
    { good: 0, again: 0 }
  );
  const dayFormatter = new Intl.DateTimeFormat(getUserLocale(), { day: "numeric" });
  const titleFormatter = new Intl.DateTimeFormat(getUserLocale(), {
    month: "short",
    day: "numeric"
  });

  section.className = "statistics-section review-activity";
  header.className = "statistics-section-header";
  heading.textContent = t("statistics.last14Days");
  legend.className = "review-chart-legend";
  successLegend.className = "review-chart-success";
  successLegend.textContent = t("statistics.success");
  failureLegend.className = "review-chart-failure";
  failureLegend.textContent = t("statistics.failed");
  legend.append(successLegend, failureLegend);
  header.append(heading, legend);
  chart.className = "review-chart";
  chart.setAttribute("role", "img");
  chart.setAttribute(
    "aria-label",
    t("statistics.chartSummary", totals)
  );

  for (const day of reviewDays) {
    const column = document.createElement("div");
    const meter = document.createElement("div");
    const stack = document.createElement("div");
    const success = document.createElement("span");
    const failure = document.createElement("span");
    const label = document.createElement("span");
    const total = day.good + day.again;
    const date = new Date(day.date);

    column.className = "review-chart-column";
    column.title = t("statistics.dayResults", {
      date: titleFormatter.format(date),
      good: day.good,
      again: day.again
    });
    meter.className = "review-chart-meter";
    stack.className = "review-chart-stack";
    stack.style.height = `${total === 0 ? 0 : Math.max(8, total / maximum * 100)}%`;
    success.className = "review-chart-segment review-chart-success";
    success.style.flexGrow = String(day.good);
    failure.className = "review-chart-segment review-chart-failure";
    failure.style.flexGrow = String(day.again);
    label.className = "review-chart-label";
    label.textContent = dayFormatter.format(date);
    stack.append(success, failure);
    meter.append(stack);
    column.append(meter, label);
    chart.append(column);
  }

  section.append(header, chart);
  return section;
}

function createAttentionItem(entry) {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const pattern = document.createElement("strong");
  const meaning = document.createElement("span");
  const details = document.createElement("span");
  const status = document.createElement("span");

  item.className = "attention-item";
  description.className = "statistic-description";
  pattern.className = "statistic-primary";
  pattern.lang = "ja";
  pattern.textContent = entry.metadata.pattern;
  meaning.className = "statistic-secondary";
  meaning.textContent = `${entry.metadata.name}: ${entry.metadata.meaning}`;
  details.className = "attention-details";
  status.className = "grammar-status";
  status.dataset.status = entry.status.key === "due" ? "due" : "failed";
  status.textContent = entry.status.key === "due"
    ? t("statistics.dueNow")
    : t("statistics.failedLastTime");
  details.append(status, createResultCounts(entry.results));
  description.append(pattern, meaning);
  item.append(description, details);
  return item;
}

function renderOverviewStatistics(model) {
  const { overview } = model;
  const dueDetail = overview.dueCount > 0
    ? t("statistics.readyForReview")
    : overview.nextDue
      ? t("statistics.nextReview", { date: formatDueDate(overview.nextDue) })
      : t("statistics.noReviewsScheduled");
  const fragment = document.createDocumentFragment();

  fragment.append(createStatisticsSummary([
    {
      key: "mastered",
      label: t("statistics.mastered"),
      value: `${overview.knowledge.mastered} / ${overview.knowledge.total}`,
      detail: [
        t("statistics.grammarCount", { count: overview.knowledge.masteredByKind.grammar }),
        t("statistics.conjugationCount", {
          count: overview.knowledge.masteredByKind.conjugation
        }),
        t("statistics.kanaCount", { count: overview.knowledge.masteredByKind.kana }),
        t("statistics.kanjiCount", { count: overview.knowledge.masteredByKind.kanji }),
        t("statistics.vocabularyCount", {
          count: overview.knowledge.masteredByKind.vocabulary
        })
      ].join(" · ")
    },
    {
      key: "due",
      label: t("statistics.dueNow"),
      value: String(overview.dueCount),
      detail: dueDetail
    },
    {
      key: "exercises",
      label: t("statistics.exercisesCompleted"),
      value: String(overview.exerciseCounts.total),
      detail: [
        `${overview.exerciseCounts.grammar} ${t("section.grammar").toLocaleLowerCase(getUserLocale())}`,
        t("statistics.conjugationCount", { count: overview.exerciseCounts.conjugation }),
        `${overview.exerciseCounts.hiragana} hiragana`,
        `${overview.exerciseCounts.katakana} katakana`,
        t("statistics.kanjiCount", { count: overview.exerciseCounts.kanji }),
        t("statistics.vocabularyCount", { count: overview.exerciseCounts.vocabulary })
      ].join(" · ")
    },
    {
      key: "results",
      label: t("statistics.recentResults"),
      value: `✓ ${overview.recentResults.good}  × ${overview.recentResults.again}`,
      detail: overview.recentResultCount > 0
        ? t("statistics.lastRatings")
        : t("statistics.noRatings")
    },
    {
      key: "streak",
      label: t("statistics.studyStreak"),
      value: t("statistics.days", { count: overview.studyStreak }),
      detail: t("statistics.consecutiveDays")
    }
  ]));
  fragment.append(createReviewChart(overview.reviewDays));

  const attentionSection = document.createElement("section");
  const heading = document.createElement("h3");
  const attentionEntries = overview.needsAttention.slice(0, 5);

  attentionSection.className = "statistics-section attention-section";
  heading.textContent = t("statistics.needsAttention");
  attentionSection.append(heading);

  if (attentionEntries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "statistics-inline-empty";
    empty.textContent = overview.reviewedCount === 0
      ? t("statistics.completeToSchedule")
      : overview.dueCount > 0
        ? t("statistics.reviewsReady", { count: overview.dueCount })
        : overview.nextDue
          ? t("statistics.nothingDue", {
            date: formatDueDate(overview.nextDue).toLocaleLowerCase(getUserLocale())
          })
          : t("statistics.noneNeedsAttention");
    attentionSection.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "attention-list";
    list.append(...attentionEntries.map(createAttentionItem));
    attentionSection.append(list);
  }

  fragment.append(attentionSection);
  statisticsContent.replaceChildren(fragment);
}

function createGrammarStatisticItem(entry, kind = "grammar") {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const pattern = document.createElement("strong");
  const meaning = document.createElement("span");
  const details = document.createElement("span");
  const status = document.createElement("span");
  const schedule = document.createElement("span");
  const lastReview = document.createElement("span");
  const displayStatus = getStatisticDisplayStatus(entry);
  const encounterText = t("statistics.seen", { count: entry.encounterCount });

  item.className = "statistic-item grammar-statistic-item";
  item.dataset.statKind = kind;
  description.className = "statistic-description";
  pattern.className = "statistic-primary";
  pattern.lang = "ja";
  pattern.textContent = entry.metadata.pattern;
  meaning.className = "statistic-secondary";
  meaning.textContent = `${entry.metadata.name}: ${entry.metadata.meaning} · ${encounterText}`;
  details.className = "grammar-statistic-details";
  status.className = "grammar-status";
  status.dataset.status = displayStatus.key;
  status.textContent = t(`statistics.${displayStatus.key}`);
  schedule.className = "grammar-schedule";
  schedule.textContent = entry.card
    ? `${formatStability(entry.card.stability)} · ${formatDueDate(entry.card.due)}`
    : t("statistics.notScheduled");
  lastReview.className = "grammar-last-review";
  lastReview.textContent = entry.lastReviewedAt
    ? t("statistics.last", { date: formatShortDate(entry.lastReviewedAt) })
    : t("statistics.notReviewed");
  description.append(pattern, meaning);
  details.append(status, createResultCounts(entry.results), schedule, lastReview);
  item.append(description, details);
  return item;
}

function renderConjugationStatistics(model) {
  const reviewedCount = model.conjugation.filter(({ card }) => card).length;
  const totalEncounters = model.conjugation.reduce((sum, entry) => {
    return sum + entry.encounterCount;
  }, 0);
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    t("statistics.conjugationReviewed"),
    reviewedCount,
    model.conjugation.length,
    totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(model.conjugation)
  ));
  fragment.append(createChoiceControl(
    createSrsFilterChoices(model.conjugation),
    activeGrammarFilter,
    "grammarFilter",
    t("statistics.conjugationStatus")
  ));

  const entries = filterSrsEntries(model.conjugation);

  if (entries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noConjugation");
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list grammar-statistics-list";
    list.append(...entries.map((entry) => createGrammarStatisticItem(entry, "conjugation")));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function renderGrammarStatistics(model) {
  const reviewedCount = model.grammar.filter(({ card }) => card).length;
  const totalEncounters = model.grammar.reduce((sum, entry) => sum + entry.encounterCount, 0);
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    t("statistics.grammarReviewed"),
    reviewedCount,
    model.grammar.length,
    totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(model.grammar)
  ));
  fragment.append(createChoiceControl(
    createSrsFilterChoices(model.grammar),
    activeGrammarFilter,
    "grammarFilter",
    t("statistics.grammarStatus")
  ));

  const entries = filterSrsEntries(model.grammar);

  if (entries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noGrammar");
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list grammar-statistics-list";
    list.append(...entries.map(createGrammarStatisticItem));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function createKanaStatisticItem(entry, kind) {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const kana = document.createElement("strong");
  const romaji = document.createElement("span");
  const details = document.createElement("span");
  const status = document.createElement("span");
  const schedule = document.createElement("span");
  const lastReview = document.createElement("span");
  const displayStatus = getStatisticDisplayStatus(entry);
  const encounterText = t("statistics.seen", { count: entry.encounterCount });

  item.className = "statistic-item grammar-statistic-item kana-statistic-item";
  item.dataset.statKind = kind;
  description.className = "statistic-description";
  kana.className = "statistic-primary";
  kana.lang = "ja";
  kana.textContent = entry.metadata.kana;
  romaji.className = "statistic-secondary";
  romaji.textContent = `${entry.metadata.romaji} · ${encounterText}`;
  details.className = "grammar-statistic-details";
  status.className = "grammar-status";
  status.dataset.status = displayStatus.key;
  status.textContent = t(`statistics.${displayStatus.key}`);
  schedule.className = "grammar-schedule";
  schedule.textContent = entry.card
    ? `${formatStability(entry.card.stability)} · ${formatDueDate(entry.card.due)}`
    : t("statistics.notScheduled");
  lastReview.className = "grammar-last-review";
  lastReview.textContent = entry.lastReviewedAt
    ? t("statistics.last", { date: formatShortDate(entry.lastReviewedAt) })
    : t("statistics.notReviewed");
  description.append(kana, romaji);
  details.append(status, createResultCounts(entry.results), schedule, lastReview);
  item.append(description, details);
  return item;
}

function renderKanaStatistics(model, kind) {
  const label = kind === "katakana" ? t("section.katakana") : t("section.hiragana");
  const entriesForKind = model[kind];
  const reviewedCount = entriesForKind.filter(({ card }) => card).length;
  const totalEncounters = entriesForKind.reduce((sum, entry) => {
    return sum + entry.encounterCount;
  }, 0);
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    t("statistics.reviewed", { label }),
    reviewedCount,
    entriesForKind.length,
    totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(entriesForKind)
  ));
  fragment.append(createChoiceControl(
    createSrsFilterChoices(entriesForKind),
    activeGrammarFilter,
    "grammarFilter",
    t("statistics.status", { label })
  ));

  const entries = filterSrsEntries(entriesForKind);

  if (entries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noKana", {
      script: label.toLocaleLowerCase(getUserLocale())
    });
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list grammar-statistics-list kana-statistics-list";
    list.append(...entries.map((entry) => createKanaStatisticItem(entry, kind)));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function createVocabularyStatisticItem(entry) {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const term = document.createElement("strong");
  const meaning = document.createElement("span");
  const details = document.createElement("span");
  const status = document.createElement("span");
  const schedule = document.createElement("span");
  const lastReview = document.createElement("span");
  const displayStatus = getStatisticDisplayStatus(entry);
  const encounterText = t("statistics.seen", { count: entry.encounterCount });

  item.className = "statistic-item grammar-statistic-item vocabulary-statistic-item";
  item.dataset.statKind = "vocabulary";
  description.className = "statistic-description";
  term.className = "statistic-primary";
  term.lang = "ja";
  term.textContent = entry.metadata.term === entry.metadata.reading
    ? entry.metadata.term
    : `${entry.metadata.term} (${entry.metadata.reading})`;
  meaning.className = "statistic-secondary";
  meaning.textContent = [
    entry.metadata.meaning,
    t(`partOfSpeech.${entry.metadata.partOfSpeech}`),
    encounterText
  ].filter(Boolean).join(" · ");
  details.className = "grammar-statistic-details";
  status.className = "grammar-status";
  status.dataset.status = displayStatus.key;
  status.textContent = t(`statistics.${displayStatus.key}`);
  schedule.className = "grammar-schedule";
  schedule.textContent = entry.card
    ? `${formatStability(entry.card.stability)} · ${formatDueDate(entry.card.due)}`
    : t("statistics.notScheduled");
  lastReview.className = "grammar-last-review";
  lastReview.textContent = entry.lastReviewedAt
    ? t("statistics.last", { date: formatShortDate(entry.lastReviewedAt) })
    : t("statistics.notReviewed");
  description.append(term, meaning);
  details.append(status, createResultCounts(entry.results), schedule, lastReview);
  item.append(description, details);
  return item;
}

function renderVocabularyStatistics(model) {
  const entries = model.vocabulary.progressEntries;
  const reviewedCount = entries.filter(({ card }) => card).length;
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    t("statistics.vocabularyReviewed"),
    reviewedCount,
    entries.length,
    model.vocabulary.totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(entries)
  ));
  fragment.append(createChoiceControl(
    createSrsFilterChoices(entries),
    activeGrammarFilter,
    "grammarFilter",
    t("statistics.vocabularyStatus")
  ));

  const filteredEntries = filterSrsEntries(entries);

  if (filteredEntries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noVocabulary");
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list grammar-statistics-list vocabulary-statistics-list";
    list.append(...filteredEntries.map(createVocabularyStatisticItem));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function createKanjiStatisticItem(entry) {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const character = document.createElement("strong");
  const meaning = document.createElement("span");
  const details = document.createElement("span");
  const status = document.createElement("span");
  const schedule = document.createElement("span");
  const lastReview = document.createElement("span");
  const displayStatus = getStatisticDisplayStatus(entry);
  const encounterText = t("statistics.seen", { count: entry.encounterCount });
  const readings = [
    entry.metadata.onReadings?.length > 0
      ? `On: ${entry.metadata.onReadings.join("、")}`
      : "",
    entry.metadata.kunReadings?.length > 0
      ? `Kun: ${entry.metadata.kunReadings.join("、")}`
      : ""
  ].filter(Boolean);

  item.className = "statistic-item grammar-statistic-item kanji-statistic-item";
  item.dataset.statKind = "kanji";
  description.className = "statistic-description";
  character.className = "statistic-primary";
  character.lang = "ja";
  character.textContent = entry.metadata.character;
  meaning.className = "statistic-secondary";
  meaning.textContent = [
    entry.metadata.stage,
    entry.metadata.meaning,
    ...readings,
    encounterText
  ].filter(Boolean).join(" · ");
  details.className = "grammar-statistic-details";
  status.className = "grammar-status";
  status.dataset.status = displayStatus.key;
  status.textContent = t(`statistics.${displayStatus.key}`);
  schedule.className = "grammar-schedule";
  schedule.textContent = entry.card
    ? `${formatStability(entry.card.stability)} · ${formatDueDate(entry.card.due)}`
    : t("statistics.notScheduled");
  lastReview.className = "grammar-last-review";
  lastReview.textContent = entry.lastReviewedAt
    ? t("statistics.last", { date: formatShortDate(entry.lastReviewedAt) })
    : t("statistics.notReviewed");
  description.append(character, meaning);
  details.append(status, createResultCounts(entry.results), schedule, lastReview);
  item.append(description, details);
  return item;
}

function renderKanjiStatistics(model) {
  const entries = model.kanji.progressEntries;
  const reviewedCount = entries.filter(({ card }) => card).length;
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    t("statistics.kanjiReviewed"),
    reviewedCount,
    entries.length,
    model.kanji.totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(entries)
  ));
  fragment.append(createChoiceControl(
    createSrsFilterChoices(entries),
    activeGrammarFilter,
    "grammarFilter",
    t("statistics.kanjiStatus")
  ));

  const filteredEntries = filterSrsEntries(entries);

  if (filteredEntries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noKanji");
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list grammar-statistics-list kanji-statistics-list";
    list.append(...filteredEntries.map(createKanjiStatisticItem));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function createExposureStatisticItem(entry, kind) {
  const item = document.createElement("li");
  const description = document.createElement("span");
  const primary = document.createElement("strong");
  const secondary = document.createElement("span");
  const details = document.createElement("span");
  const count = document.createElement("strong");
  const lastSeen = document.createElement("span");

  item.className = "statistic-item exposure-statistic-item";
  item.dataset.statKind = kind;
  description.className = "statistic-description";
  primary.className = "statistic-primary";
  primary.lang = "ja";
  secondary.className = "statistic-secondary";
  details.className = "exposure-statistic-details";
  count.textContent = t("statistics.times", { count: entry.encounterCount });
  lastSeen.textContent = t("statistics.last", { date: formatShortDate(entry.lastEncounteredAt) });

  if (kind === "vocabulary") {
    primary.textContent = `${entry.metadata.term} (${entry.metadata.reading})`;
    secondary.textContent = entry.metadata.meaning;
  } else {
    const readings = [
      entry.metadata.onReadings.length > 0
        ? `On: ${entry.metadata.onReadings.join("、")}`
        : "",
      entry.metadata.kunReadings.length > 0
        ? `Kun: ${entry.metadata.kunReadings.join("、")}`
        : ""
    ].filter(Boolean);

    primary.textContent = entry.metadata.character;
    secondary.textContent = [entry.metadata.stage, entry.metadata.meaning, ...readings].join(" · ");
  }

  description.append(primary, secondary);
  details.append(count, lastSeen);
  item.append(description, details);
  return item;
}

function renderExposureStatistics(model, kind) {
  const exposure = model[kind];
  const label = kind === "vocabulary"
    ? t("statistics.vocabularyEncountered")
    : t("statistics.kanjiEncountered");
  const fragment = document.createDocumentFragment();

  fragment.append(createCoverageHeader(
    label,
    exposure.encounteredCount,
    exposure.totalCount,
    exposure.totalEncounters,
    globalThis.JlptN5Statistics.createProgressBreakdown(
      exposure.entries,
      exposure.totalCount
    )
  ));
  fragment.append(createChoiceControl(
    [
      ["recent", t("statistics.recent")],
      ["most", t("statistics.mostSeen")],
      ["least", t("statistics.leastSeen")]
    ],
    activeExposureSort,
    "exposureSort",
    t("statistics.sorting", {
      label: kind === "vocabulary" ? t("section.vocabulary") : t("section.kanji")
    })
  ));

  const entries = [...exposure.entries].sort((left, right) => {
    if (activeExposureSort === "recent") {
      const dateDifference = Date.parse(right.lastEncounteredAt) - Date.parse(left.lastEncounteredAt);

      if (dateDifference !== 0) {
        return dateDifference;
      }
    } else if (left.encounterCount !== right.encounterCount) {
      return activeExposureSort === "most"
        ? right.encounterCount - left.encounterCount
        : left.encounterCount - right.encounterCount;
    }

    const leftLabel = kind === "vocabulary" ? left.metadata.term : left.metadata.character;
    const rightLabel = kind === "vocabulary" ? right.metadata.term : right.metadata.character;
    return leftLabel.localeCompare(rightLabel, "ja");
  });

  if (entries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "activity-empty";
    empty.textContent = t("statistics.noEncountered", {
      kind: kind === "vocabulary"
        ? t("section.vocabulary").toLocaleLowerCase(getUserLocale())
        : t("section.kanji").toLocaleLowerCase(getUserLocale())
    });
    fragment.append(empty);
  } else {
    const list = document.createElement("ul");

    list.className = "statistics-list exposure-statistics-list";
    list.append(...entries.map((entry) => createExposureStatisticItem(entry, kind)));
    fragment.append(list);
  }

  statisticsContent.replaceChildren(fragment);
}

function renderStatistics() {
  const learningStats = globalThis.JlptN5Stats.readLearningStats();
  const srsData = globalThis.JlptN5Srs.readSrsData();
  const filterByStatisticsLevel = (entries) => {
    if (activeStatisticsLevel === "all") {
      return entries;
    }

    return entries.filter(({ introducedAt }) => {
      return introducedAt === activeStatisticsLevel || (
        activeStatisticsLevel === "n5" && introducedAt === "foundation"
      );
    });
  };
  const grammarPoints = filterByStatisticsLevel([...grammarPointById.values()]);
  const conjugationPoints = filterByStatisticsLevel([...conjugationPointById.values()]);
  const vocabulary = filterByStatisticsLevel([...vocabularyById.values()]);
  const kanji = filterByStatisticsLevel([...kanjiById.values()]);
  const includeFoundationStatistics =
    ["all", "n5"].includes(activeStatisticsLevel) ||
    ["hiragana", "katakana"].includes(activeStatKind);
  const grammarIds = new Set(grammarPoints.map(({ id }) => id));
  const conjugationIds = new Set(conjugationPoints.map(({ id }) => id));
  const vocabularyIds = new Set(vocabulary.map(({ id }) => id));
  const kanjiIds = new Set(kanji.map(({ id }) => id));
  const filteredExerciseHistory = activeStatisticsLevel === "all"
    ? learningStats.exerciseHistory
    : learningStats.exerciseHistory.flatMap((attempt) => {
      if (["hiragana", "katakana"].includes(attempt.section)) {
        return includeFoundationStatistics ? [attempt] : [];
      }

      if (attempt.section === "vocabulary") {
        return vocabularyIds.has(attempt.vocabularyId) ? [attempt] : [];
      }

      if (attempt.section === "kanji" && attempt.assessmentKind === "vocabulary") {
        return vocabularyIds.has(attempt.vocabularyId) ? [attempt] : [];
      }

      const ratingConfiguration = attempt.section === "conjugation"
        ? ["conjugationRatings", "conjugationPointId", conjugationIds]
        : attempt.section === "kanji"
          ? ["kanjiRatings", "kanjiId", kanjiIds]
          : ["grammarRatings", "grammarPointId", grammarIds];
      const [ratingField, idField, allowedIds] = ratingConfiguration;
      const originalRatings = attempt[ratingField] || [];
      const ratings = originalRatings.filter((rating) => {
        return allowedIds.has(rating[idField]);
      });

      if (originalRatings.length === 0 && activeStatisticsLevel === "n5") {
        return [attempt];
      }

      return ratings.length > 0 ? [{ ...attempt, [ratingField]: ratings }] : [];
    });
  const filteredLearningStats = activeStatisticsLevel === "all"
    ? learningStats
    : { ...learningStats, exerciseHistory: filteredExerciseHistory };
  const model = globalThis.JlptN5Statistics.createStatisticsModel({
    grammarPoints,
    conjugation: conjugationPoints,
    hiragana: includeFoundationStatistics
      ? [...new Map(
        [...hiraganaMetadata, ...pairedHiraganaMetadata].map((entry) => [entry.id, entry])
      ).values()]
      : [],
    katakana: includeFoundationStatistics ? katakanaMetadata : [],
    vocabulary,
    kanji,
    activeKanjiIds: kanji.map(({ id }) => id),
    learningStats: filteredLearningStats,
    srsData
  });

  if (activeStatKind === "overview") {
    renderOverviewStatistics(model);
  } else if (["hiragana", "katakana"].includes(activeStatKind)) {
    renderKanaStatistics(model, activeStatKind);
  } else if (activeStatKind === "vocabulary") {
    renderVocabularyStatistics(model);
  } else if (activeStatKind === "kanji") {
    renderKanjiStatistics(model);
  } else if (activeStatKind === "grammar") {
    renderGrammarStatistics(model);
  } else if (activeStatKind === "conjugation") {
    renderConjugationStatistics(model);
  } else {
    renderExposureStatistics(model, activeStatKind);
  }

  if (!["hiragana", "katakana"].includes(activeStatKind) && curriculumModel) {
    const choices = curriculumModel.levels
      .filter(({ id }) => id !== "foundation")
      .map(({ id }) => [id, formatCurriculumLevel(id)]);

    choices.push(["all", t("statistics.level.all")]);
    const control = createChoiceControl(
      choices,
      activeStatisticsLevel,
      "statisticsLevel",
      t("statistics.level")
    );

    control.classList.add("statistics-level-control");
    statisticsContent.prepend(control);
  }
}

function getLocalDayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createHistoryAttemptItem(attempt, timeFormatter) {
  const item = document.createElement("li");
  const time = document.createElement("time");
  const sentence = document.createElement("p");
  const answer = document.createElement("p");
  const answerLabel = document.createElement("span");
  const ratingList = document.createElement("ul");
  const isKanaAttempt = ["hiragana", "katakana"].includes(attempt.section);
  const isVocabularyAttempt = attempt.section === "vocabulary";
  const isKanjiAttempt = attempt.section === "kanji";
  const assessesVocabulary = isVocabularyAttempt ||
    (isKanjiAttempt && attempt.assessmentKind === "vocabulary");
  const isConjugationAttempt = attempt.section === "conjugation";
  const attemptLocale = attempt.locale || "en";

  item.className = "history-attempt";
  time.dateTime = attempt.submittedAt;
  time.textContent = timeFormatter.format(attempt.date);
  if (attempt.source === "ai") time.textContent += " · " + t("aiGrammar.title");
  sentence.className = "history-sentence";
  sentence.lang = isKanjiAttempt || isConjugationAttempt
    ? "ja"
    : isKanaAttempt
    ? attempt.direction === "romaji-to-kana" ? "en" : "ja"
    : isVocabularyAttempt && attempt.direction === "english-to-japanese"
      ? attemptLocale
      : getExerciseType(attempt) === "production"
        ? attemptLocale
        : "ja";
  sentence.textContent = attempt.text;
  answer.className = "history-answer";
  answer.lang = isKanjiAttempt || isConjugationAttempt
    ? "ja"
    : isKanaAttempt
    ? sentence.lang === "ja" ? "en" : "ja"
    : isVocabularyAttempt
      ? attempt.direction === "english-to-japanese" ? "ja" : attemptLocale
      : getExerciseType(attempt) === "production" ? "ja" : attemptLocale;
  answerLabel.textContent = t("history.yourAnswer");
  answer.append(answerLabel, document.createTextNode(attempt.answer || t("common.noAnswer")));
  ratingList.className = "history-grammar-ratings";

  if (isKanaAttempt || isVocabularyAttempt || isKanjiAttempt || isConjugationAttempt) {
    const reference = document.createElement("span");

    reference.className = "history-reference-answer";
    reference.lang = isKanjiAttempt || isConjugationAttempt
      ? "ja"
      : isVocabularyAttempt && attempt.direction === "english-to-japanese"
      ? "ja"
      : isKanaAttempt
        ? sentence.lang === "ja" ? "en" : "ja"
        : attemptLocale;
    reference.textContent = t("history.correct", { answer: attempt.solution });
    answer.append(reference);
  }

  for (const rating of attempt.grammarRatings || []) {
    const grammarPoint = grammarPointById.get(rating.grammarPointId);

    if (!grammarPoint) {
      continue;
    }

    const tag = document.createElement("li");
    const mark = document.createElement("span");
    const succeeded = rating.outcome === "good";

    tag.className = "history-grammar-tag";
    tag.dataset.outcome = rating.outcome;
    tag.lang = "ja";
    tag.setAttribute(
      "aria-label",
      `${grammarPoint.name}: ${t(succeeded ? "common.succeeded" : "common.failed")}`
    );
    tag.title = `${grammarPoint.name}: ${grammarPoint.meaning}`;
    mark.className = "history-grammar-tag-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = succeeded ? "✓" : "×";
    tag.append(mark, document.createTextNode(grammarPoint.pattern));
    ratingList.append(tag);
  }

  for (const rating of attempt.conjugationRatings || []) {
    const point = conjugationPointById.get(rating.conjugationPointId);

    if (!point) {
      continue;
    }

    const tag = document.createElement("li");
    const mark = document.createElement("span");
    const succeeded = rating.outcome === "good";

    tag.className = "history-grammar-tag history-conjugation-tag";
    tag.dataset.outcome = rating.outcome;
    tag.lang = "ja";
    tag.setAttribute(
      "aria-label",
      `${point.name}: ${t(succeeded ? "common.succeeded" : "common.failed")}`
    );
    tag.title = `${point.name}: ${point.meaning}`;
    mark.className = "history-grammar-tag-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = succeeded ? "✓" : "×";
    tag.append(mark, document.createTextNode(point.pattern));
    ratingList.append(tag);
  }

  for (const rating of attempt.kanaRatings || []) {
    const tag = document.createElement("li");
    const mark = document.createElement("span");
    const succeeded = rating.outcome === "good";
    const metadata = (
      attempt.section === "katakana"
        ? [...katakanaMetadata, ...pairedHiraganaMetadata]
        : hiraganaMetadata
    ).find(({ id }) => id === rating.kana);

    tag.className = "history-grammar-tag history-kana-tag";
    tag.dataset.outcome = rating.outcome;
    tag.lang = "ja";
    tag.setAttribute(
      "aria-label",
      `${rating.kana}: ${t(succeeded ? "common.succeeded" : "common.failed")}`
    );
    tag.title = metadata?.romaji || rating.kana;
    mark.className = "history-grammar-tag-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = succeeded ? "✓" : "×";
    tag.append(mark, document.createTextNode(rating.kana));
    ratingList.append(tag);
  }

  for (const rating of attempt.kanjiRatings || []) {
    const metadata = kanjiById.get(rating.kanjiId);

    if (!metadata) {
      continue;
    }

    const tag = document.createElement("li");
    const mark = document.createElement("span");
    const succeeded = rating.outcome === "good";

    tag.className = "history-grammar-tag history-kanji-tag";
    tag.dataset.outcome = rating.outcome;
    tag.lang = "ja";
    tag.setAttribute(
      "aria-label",
      `${metadata.character}: ${t(succeeded ? "common.succeeded" : "common.failed")}`
    );
    tag.title = metadata.meaning || metadata.character;
    mark.className = "history-grammar-tag-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = succeeded ? "✓" : "×";
    tag.append(mark, document.createTextNode(metadata.character));
    ratingList.append(tag);
  }

  if (attempt.counting) {
    const tag = document.createElement("li");
    const { number, value } = attempt.counting;
    tag.className = "history-grammar-tag";
    tag.dataset.outcome = number;
    tag.textContent = (number === "good" ? "✓ " : "× ") + value.toLocaleString(getUserLocale());
    ratingList.append(tag);
  }

  if (assessesVocabulary && ["again", "good"].includes(attempt.outcome)) {
    const metadata = vocabularyById.get(attempt.vocabularyId);
    const tag = document.createElement("li");
    const mark = document.createElement("span");
    const outcome = attempt.counting?.counter || attempt.outcome;
    const succeeded = outcome === "good";
    const term = metadata?.term || attempt.term || attempt.vocabularyId;

    tag.className = "history-grammar-tag history-vocabulary-tag";
    tag.dataset.outcome = outcome;
    tag.lang = "ja";
    tag.setAttribute(
      "aria-label",
      `${term}: ${t(succeeded ? "common.succeeded" : "common.failed")}`
    );
    tag.title = metadata?.meaning || attempt.meaning || term;
    mark.className = "history-grammar-tag-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = succeeded ? "✓" : "×";
    tag.append(mark, document.createTextNode(term));
    ratingList.append(tag);
  }

  item.append(time, sentence, answer);

  if (ratingList.hasChildNodes()) {
    item.append(ratingList);
  }

  return item;
}

function createHistoryPagination(kind, page, statusText) {
  const navigation = document.createElement("nav");
  const newer = document.createElement("button");
  const status = document.createElement("span");
  const older = document.createElement("button");
  const isDayNavigation = kind === "days";

  navigation.className = `history-pagination history-${kind}-pagination`;
  navigation.setAttribute(
    "aria-label",
    t(isDayNavigation ? "history.dayNavigation" : "history.attemptNavigation")
  );
  newer.type = "button";
  newer.dataset.historyPageKind = kind;
  newer.dataset.historyPageDirection = "newer";
  newer.disabled = !page.hasNewer;
  newer.textContent = t(isDayNavigation ? "history.newerDays" : "history.newerAttempts");
  status.className = "history-pagination-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = statusText;
  older.type = "button";
  older.dataset.historyPageKind = kind;
  older.dataset.historyPageDirection = "older";
  older.disabled = !page.hasOlder;
  older.textContent = t(isDayNavigation ? "history.olderDays" : "history.olderAttempts");
  navigation.append(newer, status, older);
  return navigation;
}

function formatHistoryDaySummary(group) {
  const resultCount = group.results.good + group.results.again;
  const parts = [t("history.exerciseCount", { count: group.attempts.length })];

  if (resultCount > 0) {
    parts.push(t("history.successRate", {
      percent: Math.round(group.results.good / resultCount * 100)
    }));
  }

  return parts.join(" · ");
}

function createHistoryDaySection(group, dateFormatter, timeFormatter) {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  const toggle = document.createElement("button");
  const headingText = document.createElement("span");
  const date = document.createElement("span");
  const summary = document.createElement("span");
  const chevron = document.createElement("span");
  const content = document.createElement("div");
  const expanded = expandedHistoryDayKey === group.key;
  const contentId = `history-day-${group.key}`;

  section.className = "history-day";
  section.dataset.historyDay = group.key;
  heading.className = "history-day-heading";
  toggle.className = "history-day-toggle";
  toggle.type = "button";
  toggle.dataset.historyDayKey = group.key;
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.setAttribute("aria-controls", contentId);
  headingText.className = "history-day-heading-text";
  date.className = "history-day-date";
  date.textContent = dateFormatter.format(group.date);
  summary.className = "history-day-summary";
  summary.textContent = formatHistoryDaySummary(group);
  chevron.className = "history-day-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.textContent = "⌄";
  headingText.append(date, summary);
  toggle.append(headingText, chevron);
  heading.append(toggle);
  content.id = contentId;
  content.className = "history-day-content";
  content.hidden = !expanded;

  if (expanded) {
    const attemptPage = globalThis.JlptN5History.createPage(
      group.attempts,
      historyAttemptPage,
      globalThis.JlptN5History.attemptsPerPage
    );
    const list = document.createElement("ol");

    historyAttemptPage = attemptPage.page;
    list.className = "history-attempts";
    list.append(...attemptPage.items.map((attempt) => {
      return createHistoryAttemptItem(attempt, timeFormatter);
    }));
    content.append(list);

    if (attemptPage.pageCount > 1) {
      content.append(createHistoryPagination(
        "attempts",
        attemptPage,
        t("history.attemptRange", {
          start: attemptPage.start + 1,
          end: attemptPage.end,
          total: attemptPage.total
        })
      ));
    }
  }

  section.append(heading, content);
  return section;
}

function resetHistoryView() {
  historyDayPage = 0;
  expandedHistoryDayKey = undefined;
  historyAttemptPage = 0;
}

function renderHistory() {
  const stats = globalThis.JlptN5Stats.readLearningStats();
  const dateFormatter = new Intl.DateTimeFormat(getUserLocale(), { dateStyle: "long" });
  const pageDateFormatter = new Intl.DateTimeFormat(getUserLocale(), { dateStyle: "medium" });
  const timeFormatter = new Intl.DateTimeFormat(getUserLocale(), { timeStyle: "short" });
  const days = globalThis.JlptN5History.createHistoryDays(
    stats.exerciseHistory,
    getLocalDayKey
  );
  const dayPage = globalThis.JlptN5History.createPage(
    days,
    historyDayPage,
    globalThis.JlptN5History.daysPerPage
  );
  const visibleDayKeys = new Set(dayPage.items.map(({ key }) => key));

  historyDayPage = dayPage.page;

  if (
    expandedHistoryDayKey === undefined ||
    (expandedHistoryDayKey !== null && !visibleDayKeys.has(expandedHistoryDayKey))
  ) {
    expandedHistoryDayKey = dayPage.items[0]?.key ?? null;
    historyAttemptPage = 0;
  }

  const sections = dayPage.items.map((group) => {
    return createHistoryDaySection(group, dateFormatter, timeFormatter);
  });

  if (dayPage.pageCount > 1) {
    const newestDate = dayPage.items[0]?.date;
    const oldestDate = dayPage.items.at(-1)?.date;

    sections.push(createHistoryPagination(
      "days",
      dayPage,
      t("history.dayRange", {
        start: pageDateFormatter.format(oldestDate),
        end: pageDateFormatter.format(newestDate)
      })
    ));
  }

  historyList.replaceChildren(...sections);
  historyEmpty.hidden = days.length > 0;
}

function handleHistoryListClick(event) {
  const dayToggle = event.target.closest("button[data-history-day-key]");

  if (dayToggle) {
    const dayKey = dayToggle.dataset.historyDayKey;

    expandedHistoryDayKey = expandedHistoryDayKey === dayKey ? null : dayKey;
    historyAttemptPage = 0;
    renderHistory();
    historyList.querySelector(`button[data-history-day-key="${dayKey}"]`)?.focus({
      preventScroll: true
    });
    return;
  }

  const pageButton = event.target.closest("button[data-history-page-kind]");

  if (!pageButton || pageButton.disabled) {
    return;
  }

  const delta = pageButton.dataset.historyPageDirection === "older" ? 1 : -1;

  if (pageButton.dataset.historyPageKind === "days") {
    historyDayPage += delta;
    expandedHistoryDayKey = undefined;
    historyAttemptPage = 0;
    renderHistory();
    activityBody.scrollTop = 0;
  } else {
    historyAttemptPage += delta;
    renderHistory();
  }

  historyList.querySelector("button[data-history-day-key][aria-expanded=\"true\"]")?.focus({
    preventScroll: true
  });
}

function selectActivityView(viewName) {
  activityTitle.textContent = viewName === "history"
    ? t("history.title")
    : t("statistics.title");

  for (const panel of activityPanels) {
    panel.hidden = panel.id !== `${viewName}-panel`;
  }

  if (viewName === "history") {
    renderHistory();
  } else {
    renderStatistics();
  }
}

async function openActivity(tabName) {
  closeProfileMenu();
  const [, entriesById, kanjiEntriesById] = await Promise.all([
    exerciseDataPromise,
    vocabularyDataPromise,
    kanjiDataPromise,
    conjugationDataPromise
  ]);

  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  prepareHiraganaWords(entriesById);
  prepareKatakanaWords(entriesById);
  prepareVocabularyItems(entriesById);

  if (tabName === "history") {
    resetHistoryView();
  }

  selectActivityView(tabName);
  activityDialog.showModal();
}

function handleStatKindClick(event) {
  const button = event.target.closest("[data-stat-kind]");

  if (!button) {
    return;
  }

  activeStatKind = button.dataset.statKind;

  for (const kindButton of statKindButtons) {
    kindButton.setAttribute("aria-pressed", String(kindButton === button));
  }

  renderStatistics();
}

function handleStatisticsContentClick(event) {
  const grammarFilterButton = event.target.closest("[data-grammar-filter]");
  const exposureSortButton = event.target.closest("[data-exposure-sort]");
  const statisticsLevelButton = event.target.closest("[data-statistics-level]");

  if (grammarFilterButton) {
    activeGrammarFilter = grammarFilterButton.dataset.grammarFilter;
  } else if (exposureSortButton) {
    activeExposureSort = exposureSortButton.dataset.exposureSort;
  } else if (statisticsLevelButton) {
    activeStatisticsLevel = statisticsLevelButton.dataset.statisticsLevel;
  } else {
    return;
  }

  renderStatistics();
}

function handleActivityBackdropClick(event) {
  if (event.target === activityDialog) {
    activityDialog.close();
  }
}

function handleSettingsBackdropClick(event) {
  if (event.target === settingsDialog) {
    settingsDialog.close();
  }
}

async function navigateToStudyMenuItem(menuItem) {
  if (await flushLearnerData()) {
    window.location.assign(menuItem.href);
  }
}

function navigateToStudySection(section) {
  return navigateToStudyMenuItem({ href: getStudyUrl(section) });
}

function handleProfileMenuClick(event) {
  const menuItem = event.target.closest('[role="menuitem"]');

  if (menuItem === settingsMenuItem) {
    openSettings();
  } else if (menuItem === statisticsMenuItem) {
    void openActivity("statistics");
  } else if (menuItem === historyMenuItem) {
    void openActivity("history");
  } else if (
    menuItem?.dataset.studySection &&
    (
      globalThis.JlptN5Native?.isNative ||
      (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
    )
  ) {
    event.preventDefault();
    closeProfileMenu();
    void navigateToStudyMenuItem(menuItem);
  } else if (menuItem) {
    closeProfileMenu();
  }
}

function openProfileMenu(itemToFocus = profileMenuItems[0]) {
  profileMenu.hidden = false;
  profileMenuButton.setAttribute("aria-expanded", "true");
  itemToFocus?.focus();
}

function closeProfileMenu(restoreFocus = false) {
  profileMenu.hidden = true;
  profileMenuButton.setAttribute("aria-expanded", "false");

  if (restoreFocus) {
    profileMenuButton.focus();
  }
}

function handleProfileMenuButtonClick() {
  if (profileMenu.hidden) {
    openProfileMenu();
  } else {
    closeProfileMenu(true);
  }
}

function handleProfileMenuButtonKeydown(event) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    openProfileMenu();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    openProfileMenu(profileMenuItems.at(-1));
  }
}

function handleProfileMenuKeydown(event) {
  const currentIndex = profileMenuItems.indexOf(document.activeElement);
  let nextIndex;

  if (event.key === "Escape") {
    event.preventDefault();
    closeProfileMenu(true);
    return;
  }

  if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = profileMenuItems.length - 1;
  } else if (event.key === "ArrowDown") {
    nextIndex = (currentIndex + 1) % profileMenuItems.length;
  } else if (event.key === "ArrowUp") {
    nextIndex = (currentIndex - 1 + profileMenuItems.length) % profileMenuItems.length;
  } else {
    return;
  }

  event.preventDefault();
  profileMenuItems[nextIndex].focus();
}

function handleOutsideProfileMenuClick(event) {
  if (!profileMenu.hidden && !profileMenuContainer.contains(event.target)) {
    closeProfileMenu();
  }
}

function positionTokenGloss(token) {
  if (!settings.translationTooltips || !token?.dataset.gloss) {
    return;
  }

  const viewport = window.visualViewport;
  const viewportLeft = viewport?.offsetLeft || 0;
  const viewportWidth = viewport?.width || document.documentElement.clientWidth;
  const margin = 8;

  token.style.setProperty("--gloss-max-width", `${Math.max(0, viewportWidth - margin * 2)}px`);
  token.classList.add("is-measuring-gloss");
  const width = Number.parseFloat(window.getComputedStyle(token, "::after").width);
  token.classList.remove("is-measuring-gloss");

  if (!Number.isFinite(width)) {
    return;
  }

  const rect = token.getBoundingClientRect();
  const centeredLeft = rect.left + rect.width / 2 - width / 2;
  const left = Math.max(viewportLeft + margin, Math.min(
    centeredLeft,
    viewportLeft + viewportWidth - margin - width
  ));
  token.style.setProperty("--gloss-offset", `${left - centeredLeft}px`);
}

function handleTokenGlossPointerEnter(event) {
  positionTokenGloss(event.currentTarget);
}

function repositionVisibleTokenGlosses() {
  for (const token of document.querySelectorAll(
    ".token[data-gloss].is-touch-active, .token[data-gloss]:hover"
  )) {
    positionTokenGloss(token);
  }
}

function handleTokenTap(event) {
  const activeToken = getTokenContainer().querySelector(".token.is-touch-active");
  const tappedToken = event.currentTarget;

  event.stopPropagation();

  activeToken?.classList.remove("is-touch-active");

  if (tappedToken !== activeToken) {
    positionTokenGloss(tappedToken);
    tappedToken.classList.add("is-touch-active");
  }
}

function markVocabularyHintRevealed(event) {
  if (exerciseSubmitted || !settings.translationTooltips) {
    return;
  }

  for (const vocabularyId of event.currentTarget.dataset.vocabularyIds?.split(" ") || []) {
    if (vocabularyId) {
      revealedVocabularyIds.add(vocabularyId);
    }
  }
}

function handlePromptVocabularyHintTap(event) {
  markVocabularyHintRevealed(event);
  handleTokenTap(event);
}

function getTokenContainer() {
  return currentStudySection === "reading" ? readingElement : sentenceElement;
}

function dismissActiveToken() {
  getTokenContainer().querySelector(".token.is-touch-active")
    ?.classList.remove("is-touch-active");
}

function handleProfileMenuFocusOut(event) {
  if (!profileMenuContainer.contains(event.relatedTarget)) {
    closeProfileMenu();
  }
}

function getCharacterRevealDelay(index, includeRevealDuration = false) {
  if (currentStudySection === "review") {
    return 0;
  }

  const delay = index * characterDelay;
  return (currentLesson?.quantity ? Math.min(delay, 360) : delay) +
    (includeRevealDuration ? characterRevealDuration : 0);
}

function getSentenceDrawDuration() {
  return characterIndex === 0
    ? 0
    : getCharacterRevealDelay(characterIndex - 1, true);
}

function createCharacterElement(character) {
  const characterElement = document.createElement("span");
  characterElement.className = "character";
  characterElement.style.setProperty(
    "--delay",
    `${getCharacterRevealDelay(characterIndex)}ms`
  );
  characterElement.textContent = character;
  characterIndex += 1;
  return characterElement;
}

function getAcquiredKanjiCharacters(kanji, cards, now = new Date()) {
  return new Set([...kanji.values()].filter(({ id }) => {
    const knowledge = globalThis.JlptN5Statistics.getKnowledgeLevel(
      cards[id], now, globalThis.JlptN5Srs.getRetrievability
    );
    return ["mature", "mastered"].includes(knowledge.key);
  }).map(({ character }) => character));
}

function hasOnlyKnownKanji(surface, knownCharacters) {
  // Furigana annotate whole tokens; do not guess how to split compound readings.
  // The iteration mark repeats a preceding kanji, not a separate SRS unit.
  const characters = [...surface].filter((character) =>
    character !== "々" && /\p{Script=Han}/u.test(character));
  return characters.length > 0 && characters.every((character) => knownCharacters.has(character));
}

function markAdaptiveFurigana(ruby, surface) {
  ruby.dataset.furiganaSurface = surface;
  ruby.classList.toggle("has-known-kanji", hasOnlyKnownKanji(surface, acquiredKanjiCharacters));
}

function refreshAdaptiveFurigana() {
  if (!settings.adaptiveFurigana || !kanjiById) return;
  acquiredKanjiCharacters = getAcquiredKanjiCharacters(
    kanjiById, globalThis.JlptN5Srs.readSrsData().kanjiCards
  );
  for (const ruby of document.querySelectorAll("ruby[data-furigana-surface]")) {
    markAdaptiveFurigana(ruby, ruby.dataset.furiganaSurface);
  }
}

function createTokenElement(token, newGrammarPointIds = [], {
  animate = true, adaptiveFurigana = false
} = {}) {
  const tokenElement = document.createElement("span");
  const vocabularyEntry = vocabularyById?.get(token.vocabularyId);
  let exposesVocabularyMeaning = false;
  tokenElement.className = "token";

  if (token.category) {
    tokenElement.dataset.category = token.category;
    tokenElement.addEventListener("click", handleTokenTap);
  }

  if (
    (animate && currentLesson?.source !== "ai"
      ? ["noun", "verb", "adjective", "adverb", "interjection"].includes(token.category)
      : Boolean(token.vocabularyId)) &&
    vocabularyEntry
  ) {
    tokenElement.dataset.gloss = vocabularyEntry.meaning;
    tokenElement.addEventListener("pointerenter", handleTokenGlossPointerEnter);
    exposesVocabularyMeaning = true;
  }

  if (newGrammarPointIds.length > 0) {
    tokenElement.dataset.newGrammar = newGrammarPointIds.join(" ");
    tokenElement.setAttribute("aria-describedby", newGrammarPointIds
      .map((id) => `new-grammar-${id}`).join(" "));
  }

  if (exposesVocabularyMeaning && animate) {
    tokenElement.dataset.vocabularyIds = token.vocabularyId;
    tokenElement.addEventListener("pointerenter", markVocabularyHintRevealed);
    tokenElement.addEventListener("click", markVocabularyHintRevealed);
  }

  if (!animate) {
    tokenElement.append(createFuriganaContent(token.surface, token.reading, { adaptiveFurigana }));
    if (exposesVocabularyMeaning) {
      tokenElement.tabIndex = 0;
    }
    return tokenElement;
  }

  if (token.reading && /\p{Script=Han}/u.test(token.surface)) {
    const ruby = document.createElement("ruby");
    const annotation = document.createElement("rt");

    for (const character of token.surface) {
      ruby.append(createCharacterElement(character));
    }

    annotation.textContent = token.reading;
    annotation.style.setProperty(
      "--delay",
      `${getCharacterRevealDelay(characterIndex - 1, true)}ms`
    );
    ruby.append(annotation);
    if (adaptiveFurigana) markAdaptiveFurigana(ruby, token.surface);
    tokenElement.append(ruby);
  } else {
    for (const character of token.surface) {
      tokenElement.append(createCharacterElement(character));
    }
  }

  tokenElement.style.setProperty(
    "--token-delay",
    `${getCharacterRevealDelay(characterIndex - 1, true)}ms`
  );

  return tokenElement;
}

function renderSentence(text, tokens, grammarHighlights = []) {
  if (tokens.map(({ surface }) => surface).join("") !== text) {
    throw new Error("Tokenizer output does not match the lesson sentence.");
  }

  sentenceElement.replaceChildren();
  sentenceElement.setAttribute("aria-label", text);
  characterIndex = 0;

  let phraseElement = document.createElement("span");
  phraseElement.className = "phrase";
  const grammarPointIdsByToken = new Map();

  for (const { grammarPointId, tokenStart, tokenEnd } of grammarHighlights) {
    for (let tokenIndex = tokenStart; tokenIndex < tokenEnd; tokenIndex += 1) {
      const grammarPointIds = grammarPointIdsByToken.get(tokenIndex) || [];

      grammarPointIds.push(grammarPointId);
      grammarPointIdsByToken.set(tokenIndex, grammarPointIds);
    }
  }

  for (const [tokenIndex, token] of tokens.entries()) {
    phraseElement.append(createTokenElement(
      token,
      grammarPointIdsByToken.get(tokenIndex),
      { adaptiveFurigana: true }
    ));

    if (token.surface.endsWith("。")) {
      sentenceElement.append(phraseElement);
      phraseElement = document.createElement("span");
      phraseElement.className = "phrase";
    }
  }

  if (phraseElement.hasChildNodes()) {
    sentenceElement.append(phraseElement);
  }

  return getSentenceDrawDuration();
}

function getNewGrammarPointIds(lesson) {
  if (lesson.source === "ai" || getExerciseType(lesson) === "production") {
    return [];
  }

  const encounteredGrammarPoints = globalThis.JlptN5Stats.readLearningStats().grammarPoints;

  return lesson.grammarPointIds.filter((id) => {
    return !Object.hasOwn(encounteredGrammarPoints, id);
  });
}

function renderNewGrammarGuidance(grammarPointIds) {
  const points = [...new Set(grammarPointIds)]
    .map((id) => grammarPointById.get(id)).filter(Boolean);

  newGrammarGuidance.hidden = points.length === 0;
  newGrammarTitle.textContent = t("exercise.newGrammar", { count: points.length });
  newGrammarPoints.replaceChildren(...points.map((point) => {
    const item = document.createElement("li");
    const heading = document.createElement("div");
    const pattern = document.createElement("h3");
    const name = document.createElement("span");
    const explanation = document.createElement("p");

    item.id = `new-grammar-${point.id}`;
    heading.className = "new-grammar-heading";
    pattern.className = "new-grammar-pattern";
    pattern.lang = "ja";
    pattern.textContent = point.pattern;
    name.className = "new-grammar-name";
    name.textContent = point.name;
    explanation.className = "new-grammar-explanation";
    explanation.textContent = point.meaning;
    heading.append(pattern, name);
    item.append(heading, explanation);
    return item;
  }));
}

function createFuriganaContent(surface, reading, { adaptiveFurigana = false } = {}) {
  if (reading && /\p{Script=Han}/u.test(surface)) {
    const ruby = document.createElement("ruby");
    const annotation = document.createElement("rt");

    ruby.append(surface);
    annotation.textContent = reading;
    ruby.append(annotation);
    if (adaptiveFurigana) markAdaptiveFurigana(ruby, surface);
    return ruby;
  }

  return document.createTextNode(surface);
}

function renderFuriganaText(element, text, tokens, options = {}) {
  if (tokens.map(({ surface }) => surface).join("") !== text) {
    throw new Error("Tokenizer output does not match the solution.");
  }

  element.replaceChildren();
  element.setAttribute("aria-label", text);

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (
      index === options.targetTokenStart &&
      Number.isInteger(options.targetTokenEnd) &&
      options.targetTokenEnd > index
    ) {
      const targetTokens = tokens.slice(index, options.targetTokenEnd);
      const targetText = targetTokens.map(({ surface }) => surface).join("");
      const targetReading = options.targetReading || targetTokens
        .map(({ reading, surface }) => reading || surface)
        .join("");
      const target = document.createElement("mark");

      target.className = "vocabulary-example-target";
      target.append(createFuriganaContent(targetText, targetReading, options));
      element.append(target);
      index = options.targetTokenEnd - 1;
    } else {
      element.append(createFuriganaContent(token.surface, token.reading, options));
    }
  }
}

function formatVocabularyHint(vocabularyIds) {
  return vocabularyIds.map((vocabularyId) => {
    const entry = vocabularyById?.get(vocabularyId);

    if (!entry) {
      return "";
    }

    return entry.reading && entry.reading !== entry.term
      ? `${entry.term}（${entry.reading}）`
      : entry.term;
  }).filter(Boolean).join(" · ");
}

function isPlainWordCharacter(character) {
  return Boolean(character && /[\p{L}\p{N}]/u.test(character));
}

function splitPlainSentenceWithHints(text, vocabularyHints, locale = getUserLocale()) {
  const hints = vocabularyHints
    .map((hint) => ({ ...hint, normalizedWord: hint.word.toLocaleLowerCase(locale) }))
    .sort((left, right) => right.word.length - left.word.length);
  const segments = [];
  let plainStart = 0;
  let cursor = 0;

  const appendPlainText = (end) => {
    for (const segment of text.slice(plainStart, end).split(/(\s+|[.,!?;:'"’«»()]+)/u)) {
      if (segment) {
        segments.push({ text: segment });
      }
    }
  };

  while (cursor < text.length) {
    const hint = hints.find(({ word, normalizedWord }) => {
      const candidate = text.slice(cursor, cursor + word.length).toLocaleLowerCase(locale);
      const before = text[cursor - 1];
      const after = text[cursor + word.length];
      const needsBoundaryBefore = isPlainWordCharacter(word[0]);
      const needsBoundaryAfter = isPlainWordCharacter(word[word.length - 1]);

      return candidate === normalizedWord &&
        (!needsBoundaryBefore || !isPlainWordCharacter(before)) &&
        (!needsBoundaryAfter || !isPlainWordCharacter(after));
    });

    if (!hint) {
      cursor += 1;
      continue;
    }

    appendPlainText(cursor);
    segments.push({ text: text.slice(cursor, cursor + hint.word.length), hint });
    cursor += hint.word.length;
    plainStart = cursor;
  }

  appendPlainText(text.length);
  return segments;
}

function renderPlainSentence(text, vocabularyHints = []) {
  sentenceElement.replaceChildren();
  sentenceElement.setAttribute("aria-label", text);
  characterIndex = 0;

  for (const { text: segment, hint } of splitPlainSentenceWithHints(text, vocabularyHints)) {
    if (!segment) {
      continue;
    }

    if (/^\s+$/.test(segment)) {
      sentenceElement.append(document.createTextNode(segment));
      continue;
    }

    const phraseElement = document.createElement("span");
    const contentElement = hint ? document.createElement("span") : phraseElement;

    phraseElement.className = "phrase";

    if (hint) {
      contentElement.className = "token prompt-vocabulary-hint";
      contentElement.dataset.gloss = formatVocabularyHint(hint.vocabularyIds);
      contentElement.dataset.vocabularyIds = hint.vocabularyIds.join(" ");
      contentElement.addEventListener("pointerenter", handleTokenGlossPointerEnter);
      contentElement.addEventListener("pointerenter", markVocabularyHintRevealed);
      contentElement.addEventListener("click", handlePromptVocabularyHintTap);
    }

    for (const character of segment) {
      contentElement.append(createCharacterElement(character));
    }

    if (hint) {
      contentElement.style.setProperty(
        "--token-delay",
        `${getCharacterRevealDelay(characterIndex - 1, true)}ms`
      );
      phraseElement.append(contentElement);
    }

    sentenceElement.append(phraseElement);
  }

  return getSentenceDrawDuration();
}

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${url} could not be loaded.`);
  }

  return response.json();
}

async function fetchContentLocalizations(kind, locale = getUserLocale()) {
  if (locale === "en") {
    return {};
  }

  const localizations = await fetchJson(`data/locales/${locale}/${kind}.json`);

  if (!localizations || typeof localizations !== "object" || Array.isArray(localizations)) {
    throw new Error(`The ${kind} translation catalogue is invalid.`);
  }

  return localizations;
}

async function loadCurriculumData() {
  const manifest = await fetchJson("data/curriculum.json");

  curriculumModel = globalThis.JlptN5Curriculum.createCurriculum(manifest);
  return curriculumModel;
}

async function loadVocabularyData() {
  const { defaultLocale, supportedLocales } = globalThis.JlptN5I18n;
  const { getVocabularyVoicePath, validateVocabularyVoiceSlugs } =
    globalThis.JlptN5VoicePaths;
  const localizedLocales = supportedLocales.filter((locale) => locale !== defaultLocale);
  const [curriculum, allVocabulary, localizedCatalogEntries] = await Promise.all([
    curriculumDataPromise,
    fetchJson("data/jlpt-n5-vocabulary.json"),
    Promise.all(localizedLocales.map(async (locale) => [
      locale,
      await fetchContentLocalizations("vocabulary", locale)
    ]))
  ]);

  const vocabulary = allVocabulary;

  validateVocabularyVoiceSlugs(vocabulary);

  const catalogsByLocale = new Map(localizedCatalogEntries);
  const activeLocale = getUserLocale();
  const localizedVocabulary = vocabulary.map((entry) => {
    const translations = Object.fromEntries(supportedLocales.flatMap((locale) => {
      const translation = locale === defaultLocale
        ? {
            meaning: entry.meaning,
            ...(Array.isArray(entry.acceptedAnswers)
              ? { acceptedAnswers: entry.acceptedAnswers }
              : {})
          }
        : catalogsByLocale.get(locale)?.[entry.id];

      return translation ? [[locale, translation]] : [];
    }));
    const localized = translations[activeLocale] || translations[defaultLocale];
    const localizedSpecialReadings = localized.specialReadings &&
      typeof localized.specialReadings === "object" &&
      !Array.isArray(localized.specialReadings)
      ? localized.specialReadings
      : {};
    const specialReadings = Array.isArray(entry.specialReadings)
      ? entry.specialReadings.map((specialReading) => ({
          ...specialReading,
          ...(localizedSpecialReadings[specialReading.reading] || {})
        }))
      : [];

    return {
      ...entry,
      audio: getVocabularyVoicePath(entry),
      canonicalMeaning: entry.meaning,
      translations,
      meaning: localized.meaning,
      acceptedTranslationAnswers: localized.acceptedAnswers,
      specialReadings
    };
  });
  const entriesById = new Map(localizedVocabulary.map((entry) => [entry.id, entry]));

  if (entriesById.size !== localizedVocabulary.length) {
    throw new Error("Vocabulary ids must be unique.");
  }

  return entriesById;
}

async function loadVocabularyExampleData() {
  const [examples, localizations] = await Promise.all([
    fetchJson("data/vocabulary-examples.json"),
    fetchContentLocalizations("vocabulary-examples")
  ]);
  const localizedExamples = examples.map((example) => ({
    ...example,
    ...(localizations[example.vocabularyId]
      ? { translation: localizations[example.vocabularyId].translation }
      : {})
  }));
  const examplesByVocabularyId = new Map(localizedExamples.map((example) => [
    example.vocabularyId,
    example
  ]));

  if (examplesByVocabularyId.size !== localizedExamples.length) {
    throw new Error("Vocabulary example ids must be unique.");
  }

  return examplesByVocabularyId;
}

async function loadKanjiData() {
  const [curriculum, allKanji, localizations, mnemonics, mnemonicLocalizations] =
    await Promise.all([
      curriculumDataPromise,
      fetchJson("data/jlpt-n5-kanji.json"),
      fetchContentLocalizations("kanji"),
      fetchJson("data/kanji-mnemonics.json"),
      fetchContentLocalizations("kanji-mnemonics")
    ]);
  const kanji = allKanji;
  const mnemonicsById = new Map(mnemonics.map((entry) => [entry.kanjiId, entry]));
  const localizedKanji = kanji.map((entry) => ({
    ...entry,
    ...(localizations[entry.id] ? { meaning: localizations[entry.id].meaning } : {}),
    ...(mnemonicsById.has(entry.id)
      ? { mnemonic: mnemonicLocalizations[entry.id] || mnemonicsById.get(entry.id) }
      : {})
  }));
  const entriesById = new Map(localizedKanji.map((entry) => [entry.id, entry]));

  if (entriesById.size !== localizedKanji.length) {
    throw new Error("Kanji ids must be unique.");
  }

  return entriesById;
}

async function loadKanjiContextData() {
  const [curriculum, entriesById, allContexts, localizations] = await Promise.all([
    curriculumDataPromise,
    vocabularyDataPromise,
    fetchJson("data/kanji-contexts.json"),
    fetchContentLocalizations("kanji-contexts")
  ]);
  const contexts = globalThis.JlptN5Kanji.linkVocabularyEntries(
    [...entriesById.values()],
    allContexts
  );

  return contexts.map((entry) => ({
    ...entry,
    audio: entry.audio || globalThis.JlptN5VoicePaths.getVocabularyVoicePath(entry),
    ...(localizations[entry.id] ? { meaning: localizations[entry.id].meaning } : {})
  }));
}

function prepareHiraganaWords(entriesById) {
  if (hiraganaWords) {
    return hiraganaWords;
  }

  hiraganaWords = globalThis.JlptN5Hiragana.createWordPool(
    filterVocabularyThroughStudyLevel(entriesById)
  );
  hiraganaMetadata = globalThis.JlptN5Hiragana.createKanaInventory(hiraganaWords)
    .map((kana) => ({
      id: kana,
      kana,
      introducedAt: "foundation",
      romaji: kana === "っ"
        ? t("exercise.consonantDoubling")
        : globalThis.JlptN5Hiragana.romanizeParts([kana])[0]
    }));

  if (hiraganaWords.length === 0 || hiraganaMetadata.length === 0) {
    throw new Error("No N5 vocabulary is available for hiragana exercises.");
  }

  return hiraganaWords;
}

function createPairedHiraganaMetadata({ hiragana, katakana }) {
  return {
    id: hiragana,
    kana: hiragana,
    introducedAt: "foundation",
    romaji: katakana === "ッ"
      ? t("exercise.consonantDoubling")
      : katakana === "ー"
        ? t("exercise.longVowel")
        : globalThis.JlptN5Katakana.romanizeParts([katakana])[0]
  };
}

function prepareKatakanaWords(entriesById) {
  if (katakanaWords) {
    return katakanaWords;
  }

  katakanaWords = globalThis.JlptN5Katakana.createWordPool(
    filterVocabularyThroughStudyLevel(entriesById)
  );
  katakanaMetadata = globalThis.JlptN5Katakana.createKanaInventory(katakanaWords)
    .map((kana) => ({
      id: kana,
      kana,
      introducedAt: "foundation",
      romaji: kana === "ッ"
        ? t("exercise.consonantDoubling")
        : kana === "ー"
          ? t("exercise.longVowel")
          : globalThis.JlptN5Katakana.romanizeParts([kana])[0]
    }));
  katakanaPairInventory = globalThis.JlptN5Katakana.createKanaPairInventory(
    katakanaWords
  );
  katakanaSingleItems = globalThis.JlptN5Katakana.createSingleKanaPool(
    katakanaWords
  );
  pairedHiraganaMetadata = [...new Map(
    katakanaPairInventory.map((pair) => [pair.hiragana, pair])
  ).values()].map(createPairedHiraganaMetadata);

  if (
    katakanaWords.length === 0 ||
    katakanaMetadata.length === 0 ||
    katakanaPairInventory.length === 0 ||
    katakanaSingleItems.length === 0
  ) {
    throw new Error("No N5 vocabulary is available for katakana exercises.");
  }

  return katakanaWords;
}

function prepareKanjiExercises(entriesById, kanjiEntriesById, kanjiContexts) {
  if (kanjiExercisePool) {
    return kanjiExercisePool;
  }

  const vocabulary = [...entriesById.values()];
  const linkedContexts = globalThis.JlptN5Kanji.linkVocabularyEntries(
    vocabulary,
    kanjiContexts
  );
  const wordsById = new Map([...vocabulary, ...linkedContexts].map((word) => [word.id, word]));

  kanjiExercisePool = globalThis.JlptN5Kanji.createExercisePool(
    [...kanjiEntriesById.values()],
    [...vocabulary, ...linkedContexts]
  ).map((exercise) => ({
    ...exercise,
    minimumLevel: curriculumModel.highestLevel([
      exercise.introducedAt,
      wordsById.get(exercise.kanjiContextId || exercise.vocabularyId).introducedAt,
      ...(exercise.vocabularyId ? [entriesById.get(exercise.vocabularyId).introducedAt] : [])
    ])
  }));
  const inventory = globalThis.JlptN5Kanji.getKanjiInventory(kanjiExercisePool);
  const expectedInventoryCount = kanjiEntriesById.size;

  if (inventory.length !== expectedInventoryCount) {
    throw new Error(
      `The active kanji curriculum needs ${expectedInventoryCount} contextual exercise items.`
    );
  }

  return kanjiExercisePool;
}

function prepareVocabularyItems(entriesById) {
  if (vocabularyItems) {
    return vocabularyItems;
  }

  vocabularyItems = globalThis.JlptN5Vocabulary.createVocabularyPool(
    [...entriesById.values()],
    { locale: getUserLocale() }
  ).map((entry) => ({ ...entry, locale: getUserLocale() }));

  if (vocabularyItems.length === 0) {
    throw new Error("No N5 vocabulary is available for vocabulary exercises.");
  }

  return vocabularyItems;
}

async function loadConjugationData() {
  const [curriculumModel, allCurriculumEntries, entriesById] = await Promise.all([
    curriculumDataPromise,
    fetchJson("data/jlpt-n5-conjugation.json"),
    vocabularyDataPromise
  ]);
  const curriculum = allCurriculumEntries;
  const availablePoints = globalThis.JlptN5Conjugation.points;

  conjugationPointById = new Map(availablePoints.map((point) => {
    const form = t(point.formKey);
    const group = t(point.groupKey);

    return [point.id, {
      ...point,
      name: form,
      meaning: group
    }];
  }));
  conjugationExercisePool = globalThis.JlptN5Conjugation.createExercisePool(
    entriesById,
    curriculum
  ).map((exercise) => ({
    ...exercise,
    minimumLevel: curriculumModel.highestLevel([
      exercise.introducedAt,
      entriesById.get(exercise.vocabularyId).introducedAt,
      conjugationPointById.get(exercise.conjugationPointId).introducedAt
    ]),
    audio: globalThis.JlptN5VoicePaths.getConjugationVoicePath(exercise),
    locale: getUserLocale()
  }));

  const coveredPointIds = new Set(conjugationExercisePool.flatMap((exercise) => {
    return exercise.conjugationPointIds;
  }));
  const missingPointIds = [...conjugationPointById.keys()].filter((id) => {
    return !coveredPointIds.has(id);
  });

  if (conjugationExercisePool.length === 0 || missingPointIds.length > 0) {
    throw new Error(`Conjugation curriculum is missing: ${missingPointIds.join(", ")}.`);
  }

  return conjugationExercisePool;
}

async function loadExerciseData() {
  const { defaultLocale, supportedLocales } = globalThis.JlptN5I18n;
  const localizedLocales = supportedLocales.filter((locale) => locale !== defaultLocale);
  const [curriculum, allGrammarPoints, allExercises, grammarLocalizations,
    exerciseCatalogEntries,
    entriesById, kanjiEntriesById] = await Promise.all([
    curriculumDataPromise,
    fetchJson("data/jlpt-n5-grammar.json"),
    fetchJson("data/exercises.json"),
    fetchContentLocalizations("grammar"),
    Promise.all(localizedLocales.map(async (locale) => [
      locale,
      await fetchContentLocalizations("exercises", locale)
    ])),
    vocabularyDataPromise,
    kanjiDataPromise
  ]);
  const baseGrammarPoints = allGrammarPoints;
  const baseExercises = allExercises;
  const exerciseCatalogsByLocale = new Map(exerciseCatalogEntries);
  const exerciseLocalizations = exerciseCatalogsByLocale.get(getUserLocale()) || {};
  const grammarPoints = baseGrammarPoints.map((entry) => ({
    ...entry,
    ...(grammarLocalizations[entry.id] || {})
  }));
  const exercises = baseExercises.map((exercise) => {
    const localized = exerciseLocalizations[exercise.id];

    if (getExerciseType(exercise) === "production") {
      return localized
        ? {
          ...exercise,
          text: localized.translation,
          promptVocabularyHints: localized.promptVocabularyHints
        }
        : exercise;
    }

    const referenceTranslations = Object.fromEntries([
      [defaultLocale, exercise.solution],
      ...localizedLocales.flatMap((locale) => {
        const translation = exerciseCatalogsByLocale.get(locale)?.[exercise.id]?.translation;

        return translation ? [[locale, translation]] : [];
      })
    ]);

    return {
      ...exercise,
      referenceTranslations,
      solution: localized?.translation || exercise.solution
    };
  });
  const grammarPointIds = new Set(grammarPoints.map(({ id }) => id));
  const validExercises = exercises.filter((exercise) => {
    return (
      typeof exercise.solution === "string" &&
      exercise.solution.trim().length > 0 &&
      (exercise.type === undefined || exerciseTypes.has(exercise.type)) &&
      (exercise.promptVocabularyHints === undefined || (
        getExerciseType(exercise) === "production" &&
        Array.isArray(exercise.promptVocabularyHints) &&
        exercise.promptVocabularyHints.every((hint) => {
          const { word, vocabularyIds } = hint || {};

          return (
            typeof word === "string" &&
            word.length > 0 &&
            Array.isArray(vocabularyIds) &&
            vocabularyIds.length > 0 &&
            vocabularyIds.every((id) => entriesById.has(id))
          );
        })
      )) &&
      Array.isArray(exercise.tokens) &&
      exercise.tokens.map(({ surface }) => surface).join("") === getJapaneseText(exercise) &&
      exercise.tokens.every(({ vocabularyId }) => {
        return !vocabularyId || entriesById.has(vocabularyId);
      }) &&
      Array.isArray(exercise.kanjiIds) &&
      exercise.kanjiIds.every((id) => kanjiEntriesById.has(id)) &&
      Array.isArray(exercise.grammarPointIds) &&
      exercise.grammarPointIds.length >= (getExerciseType(exercise) === "production" ? 1 : 2) &&
      exercise.grammarPointIds.every((id) => grammarPointIds.has(id)) &&
      Array.isArray(exercise.grammarHighlights) &&
      exercise.grammarHighlights.every(({ grammarPointId, tokenStart, tokenEnd }) => {
        return (
          exercise.grammarPointIds.includes(grammarPointId) &&
          Number.isInteger(tokenStart) &&
          Number.isInteger(tokenEnd) &&
          tokenStart >= 0 &&
          tokenStart < tokenEnd &&
          tokenEnd <= exercise.tokens.length
        );
      })
    );
  });

  if (validExercises.length === 0) {
    throw new Error("No exercise references the required known grammar points.");
  }

  grammarPointById = new Map(
    grammarPoints.map((grammarPoint) => [grammarPoint.id, grammarPoint])
  );
  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  return validExercises;
}

async function pickNextExercise(requestedGrammarPointId) {
  const [exercises, curriculum] = await Promise.all([
    exerciseDataPromise,
    curriculumDataPromise
  ]);
  const exerciseHistory = globalThis.JlptN5Stats.readLearningStats().exerciseHistory;
  const eligibleGrammarPointIds = new Set(selectProgressiveEntries(
    [...grammarPointById.values()],
    "grammar",
    curriculum
  ).map(({ id }) => id));

  if (eligibleGrammarPointIds.size === 0 && settings.newContentPace === "reviews") {
    return createEmptyStudyResult("grammar");
  }

  const targetLevel = getStudyLevel(curriculum);
  const typeExercises = forcedExerciseType
    ? exercises.filter((exercise) => {
      return getExerciseType(exercise) === forcedExerciseType;
    })
    : exercises;
  const studyExercises = filterCourseExercises(typeExercises).filter((exercise) => {
    const eligiblePointIds = exercise.grammarPointIds.filter((id) => {
      return eligibleGrammarPointIds.has(id);
    });

    return eligiblePointIds.length > 0 && (
      curriculum.isAvailable(exercise.minimumLevel, targetLevel) ||
      eligiblePointIds.some((id) => {
        const point = grammarPointById.get(id);

        return point &&
          !curriculum.isAvailable(point.introducedAt, targetLevel);
      })
    );
  });

  if (studyExercises.length === 0) {
    throw new Error(`No exercises are available for ${forcedExerciseType}.`);
  }

  const targetedExercises = requestedGrammarPointId
    ? studyExercises.filter(({ grammarPointIds }) => {
      return grammarPointIds.includes(requestedGrammarPointId);
    })
    : studyExercises;

  if (targetedExercises.length === 0) {
    throw new Error(`No exercise is available for ${requestedGrammarPointId}.`);
  }

  const choices = targetedExercises.filter(({ id }) => id !== previousExerciseId);
  const availableExercises = choices.length > 0 ? choices : targetedExercises;
  const selectedTypePool = globalThis.JlptN5ExerciseSelection.selectExerciseTypePool({
    exercises: studyExercises,
    candidates: availableExercises,
    exerciseHistory,
    forcedExerciseType
  });

  if (selectedTypePool.length === 0) {
    throw new Error("No exercise is available for the selected exercise type.");
  }

  const availableGrammarPointIds = [
    ...new Set(selectedTypePool.flatMap(({ grammarPointIds }) => grammarPointIds))
  ].filter((id) => eligibleGrammarPointIds.has(id));
  const targetGrammarPointId = requestedGrammarPointId ||
    globalThis.JlptN5Srs.pickNextGrammarPoint(availableGrammarPointIds);
  const exercisePool = globalThis.JlptN5ExerciseSelection.selectTargetExercisePool({
    candidates: selectedTypePool,
    exerciseHistory,
    targetGrammarPointId,
    forcedExerciseType
  });

  if (exercisePool.length === 0) {
    throw new Error(`No exercise is available for ${targetGrammarPointId}.`);
  }

  const exercise = exercisePool[Math.floor(Math.random() * exercisePool.length)];

  previousExerciseId = exercise.id;
  return { ...exercise, section: "grammar" };
}

async function pickNextHiraganaExercise(requestedKana) {
  const [entriesById, kanjiEntriesById] = await Promise.all([
    vocabularyDataPromise,
    kanjiDataPromise
  ]);
  const words = prepareHiraganaWords(entriesById);
  const exerciseHistory = globalThis.JlptN5Stats.readLearningStats().exerciseHistory;
  const direction = globalThis.JlptN5Hiragana.getNextDirection(exerciseHistory);
  const targetKana = requestedKana || globalThis.JlptN5Srs.pickNextKana(
    hiraganaMetadata.map(({ id }) => id)
  );
  const exercise = globalThis.JlptN5Hiragana.chooseExercise(
    words,
    targetKana,
    direction,
    { previousVocabularyId: previousHiraganaVocabularyId }
  );

  if (!exercise) {
    throw new Error(`No hiragana exercise is available for ${targetKana}.`);
  }

  const kanjiIdByCharacter = new Map(
    [...kanjiEntriesById.values()].map((entry) => [entry.character, entry.id])
  );

  exercise.kanjiIds = [...new Set(
    [...exercise.writtenForm]
      .map((character) => kanjiIdByCharacter.get(character))
      .filter(Boolean)
  )];
  previousHiraganaVocabularyId = exercise.vocabularyId;
  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  return exercise;
}

async function pickNextKatakanaExercise(requestedKana) {
  const [entriesById, kanjiEntriesById] = await Promise.all([
    vocabularyDataPromise,
    kanjiDataPromise
  ]);
  const words = prepareKatakanaWords(entriesById);
  const exerciseHistory = globalThis.JlptN5Stats.readLearningStats().exerciseHistory;
  let { direction, exerciseKind } = globalThis.JlptN5Katakana
    .getNextExerciseMode(exerciseHistory);
  const preferredModeSupportsTarget = !requestedKana || (
    exerciseKind === globalThis.JlptN5Katakana.exerciseKinds.singleKana
      ? katakanaSingleItems.some(({ katakana }) => katakana === requestedKana)
      : direction === globalThis.JlptN5Katakana.directions.hiraganaToKatakana
        ? katakanaPairInventory.some(({ hiragana, katakana }) => {
          return hiragana === requestedKana || katakana === requestedKana;
        })
        : katakanaMetadata.some(({ id }) => id === requestedKana)
  );

  if (!preferredModeSupportsTarget) {
    const needsPairedExercise = katakanaPairInventory.some(({ hiragana }) => {
      return hiragana === requestedKana;
    });

    direction = needsPairedExercise
      ? globalThis.JlptN5Katakana.directions.hiraganaToKatakana
      : globalThis.JlptN5Katakana.directions.kanaToRomaji;
    exerciseKind = globalThis.JlptN5Katakana.exerciseKinds.word;
  }
  const isSingleKana = exerciseKind ===
    globalThis.JlptN5Katakana.exerciseKinds.singleKana;
  const targetInventory = isSingleKana
    ? katakanaSingleItems.map(({ katakana }) => katakana)
    : direction === globalThis.JlptN5Katakana.directions.hiraganaToKatakana
      ? katakanaPairInventory.flatMap(({ hiragana, katakana }) => [hiragana, katakana])
      : katakanaMetadata.map(({ id }) => id);
  const targetKana = requestedKana || globalThis.JlptN5Srs.pickNextKana(
    [...new Set(targetInventory)]
  );
  const exercise = isSingleKana
    ? globalThis.JlptN5Katakana.chooseSingleKanaExercise(
      katakanaSingleItems,
      targetKana
    )
    : globalThis.JlptN5Katakana.chooseExercise(
      words,
      targetKana,
      direction,
      { previousVocabularyId: previousKatakanaVocabularyId }
    );

  if (!exercise) {
    throw new Error(`No katakana exercise is available for ${targetKana}.`);
  }

  exercise.kanjiIds = [];
  if (exercise.vocabularyId) {
    previousKatakanaVocabularyId = exercise.vocabularyId;
  }
  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  return exercise;
}

function pickCounterExercise(cards, history) {
  const { vocabularyCards } = globalThis.JlptN5Srs.readSrsData();
  const lesson = globalThis.JlptN5Counters.generate(cards, {
    history, vocabularyCards, locale: getUserLocale(),
    previous: currentLesson,
    maxStage: getStudyLevel() === "n5" ? 4 : 5,
    stage: counterSession && counterRange.value !== "" ? Number(counterRange.value) : undefined
  });
  if (lesson && counterSession) {
    // Unlimited drills shouldn't repeatedly reschedule the same card or
    // introduce more cards than the learner's daily allowance.
    const card = vocabularyCards[lesson.vocabularyId];
    lesson.practiceOnly = card ? Date.parse(card.due) > Date.now() :
      !selectProgressiveEntries([vocabularyById.get(lesson.vocabularyId)], "vocabulary").length;
  }
  return lesson;
}

function toggleCounterPractice() {
  if (lessonStage.classList.contains("is-leaving")) return;
  if (counterSession) {
    if (exerciseSubmitted) recordCurrentVocabularyReview();
    const { lesson, draft } = counterSession;
    counterSession = undefined;
    counterOptions.hidden = true;
    if (lesson.id === "study-empty") {
      displayStudyEmpty("vocabulary");
    } else {
      // The drills may have taken the last new-card slot. Always preserve
      // the draft, even when it can now only count as extra practice.
      const entry = vocabularyById.get(lesson.vocabularyId);
      if (!selectProgressiveEntries([entry], "vocabulary").length) lesson.practiceOnly = true;
      ++lessonRequestId;
      displayLesson(lesson, { restoring: true });
      configureAnswerControls(lesson);
      translationInput.value = draft;
      resizeTranslationInput();
      actionButton.disabled = false;
    }
    return;
  }
  const cards = prepareVocabularyItems(vocabularyById).filter((entry) =>
    globalThis.JlptN5Counters.supports(entry) && curriculumModel.isAvailable(entry.introducedAt, getStudyLevel())
  );
  const byName = (a, b) => a.text.localeCompare(b.text, getUserLocale());
  counterUnit.replaceChildren(new Option(t("counters.all"), ""), ...cards.map(({ term }) =>
    new Option(t("counters.unit." + term.slice(1)), term)
  ).sort(byName));
  counterRange.replaceChildren(new Option(t("counters.auto"), ""),
    ...globalThis.JlptN5Counters.ranges.map(([min, max], index) =>
      new Option(index >= 4 ? t("counters.range." + index)
        : min.toLocaleString(getUserLocale()) + "–" + max.toLocaleString(getUserLocale()), String(index))
    ));
  counterSession = { cards, lesson: currentLesson, draft: translationInput.value };
  void showNextExercise();
}

function changeCounterOptions() {
  if (!counterSession || exerciseSubmitted) return;
  for (const option of counterRange.options) {
    option.disabled = Boolean(counterUnit.value && option.value &&
      !globalThis.JlptN5Counters.fits(counterUnit.value.slice(1), Number(option.value), true));
    if (option.disabled && option.selected) counterRange.value = "";
  }
  void showNextExercise();
}

function updateCounterMode() {
  counterMode.hidden = currentStudySection !== "vocabulary";
  counterMode.querySelector(".counter-mode-icon").textContent = counterSession ? "←" : "数";
  counterMode.querySelector(".counter-mode-label").textContent = t(counterSession ? "counters.leave" : "counters.title");
  counterOptions.hidden = !counterSession;
  counterRange.disabled = counterUnit.disabled = false;
}

async function pickNextVocabularyExercise(requestedVocabularyId) {
  const [entriesById, kanjiEntriesById, examplesByVocabularyId, curriculum] = await Promise.all([
    vocabularyDataPromise,
    kanjiDataPromise,
    vocabularyExampleDataPromise,
    curriculumDataPromise
  ]);
  const items = prepareVocabularyItems(entriesById);
  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  const exerciseHistory = globalThis.JlptN5Stats.readLearningStats().exerciseHistory;
  if (counterSession) {
    const cards = counterSession.cards.filter((card) => !counterUnit.value || card.term === counterUnit.value);
    return pickCounterExercise(cards, exerciseHistory);
  }
  const eligibleVocabularyIds = new Set(selectProgressiveEntries(
    [...entriesById.values()],
    "vocabulary",
    curriculum
  ).map(({ id }) => id));

  if (eligibleVocabularyIds.size === 0 && settings.newContentPace === "reviews") {
    return createEmptyStudyResult("vocabulary");
  }

  const studyItems = items.filter(({ vocabularyId }) => {
    return eligibleVocabularyIds.has(vocabularyId);
  });
  const direction = globalThis.JlptN5Vocabulary.getNextDirection(exerciseHistory);
  const targetVocabularyId = requestedVocabularyId ||
    globalThis.JlptN5Srs.pickNextVocabulary(
      studyItems.map(({ vocabularyId }) => vocabularyId)
    );
  const exercise = globalThis.JlptN5Vocabulary.chooseExercise(
    studyItems,
    targetVocabularyId,
    direction
  );

  if (!exercise) {
    throw new Error(`No vocabulary exercise is available for ${targetVocabularyId}.`);
  }

  // Give the original card (including audio and example) on introduction.
  if (globalThis.JlptN5Counters.supports(exercise) && exerciseHistory.some((attempt) =>
    attempt.section === "vocabulary" && attempt.vocabularyId === targetVocabularyId &&
    !attempt.counting && attempt.outcome
  )) {
    const generated = pickCounterExercise([exercise], exerciseHistory);
    if (generated) return generated;
  }

  const example = examplesByVocabularyId.get(exercise.vocabularyId);

  if (!example) {
    throw new Error(`No vocabulary example is available for ${exercise.vocabularyId}.`);
  }

  exercise.example = example;

  const kanjiIdByCharacter = new Map(
    [...kanjiEntriesById.values()].map((entry) => [entry.character, entry.id])
  );

  exercise.kanjiIds = [...new Set(
    [...exercise.term]
      .map((character) => kanjiIdByCharacter.get(character))
      .filter(Boolean)
  )];
  const specialReading = currentSpecialReading(exercise);

  if (specialReading?.type === "whole-word") {
    exercise.wholeWordReading = {
      ...specialReading,
      kanji: [...new Set([...exercise.term])]
        .map((character) => kanjiEntriesById.get(
          kanjiIdByCharacter.get(character)
        ))
        .filter(Boolean)
    };
  }
  return exercise;
}

function currentSpecialReading(entry) {
  return Array.isArray(entry?.specialReadings)
    ? entry.specialReadings.find(({ reading }) => reading === entry.reading)
    : undefined;
}

async function pickNextKanjiExercise(requestedKanjiId) {
  const [
    entriesById,
    kanjiEntriesById,
    kanjiContexts,
    examplesByVocabularyId,
    curriculum
  ] = await Promise.all([
    vocabularyDataPromise,
    kanjiDataPromise,
    kanjiContextDataPromise,
    vocabularyExampleDataPromise,
    curriculumDataPromise
  ]);
  const pool = filterCourseExercises(prepareKanjiExercises(entriesById, kanjiEntriesById, kanjiContexts));
  const exerciseHistory = globalThis.JlptN5Stats.readLearningStats().exerciseHistory;
  const direction = globalThis.JlptN5Kanji.getNextDirection(exerciseHistory);
  const inventory = globalThis.JlptN5Kanji.getKanjiInventory(pool);
  const eligibleKanjiIds = new Set(selectProgressiveEntries(
    [...kanjiEntriesById.values()],
    "kanji",
    curriculum
  ).map(({ id }) => id));

  if (eligibleKanjiIds.size === 0 && settings.newContentPace === "reviews") {
    return createEmptyStudyResult("kanji");
  }

  const eligibleVocabularyIds = new Set(selectProgressiveEntries(
    [...entriesById.values()],
    "vocabulary",
    curriculum
  ).map(({ id }) => id));
  let exercise;

  if (
    !requestedKanjiId &&
    direction === globalThis.JlptN5Kanji.directions.kanjiToReading &&
    globalThis.JlptN5Kanji.shouldUseWholeWordReading(exerciseHistory)
  ) {
    // Explicit daily-review Kanji targets always receive a Kanji-rated prompt.
    // Free Kanji study can occasionally teach a due whole-word reading instead.
    const wholeWordVocabularyIds = [...new Set(pool
      .filter(({ vocabularyId, wholeWordReading }) => {
        return vocabularyId && wholeWordReading && eligibleVocabularyIds.has(vocabularyId);
      })
      .map(({ vocabularyId }) => vocabularyId))];
    const newOrDueVocabularyIds = globalThis.JlptN5Srs.filterNewOrDueVocabulary(
      wholeWordVocabularyIds
    );
    const targetVocabularyId = newOrDueVocabularyIds.length > 0
      ? globalThis.JlptN5Srs.pickNextVocabulary(newOrDueVocabularyIds)
      : undefined;

    if (targetVocabularyId) {
      exercise = globalThis.JlptN5Kanji.chooseWholeWordReadingExercise(
        pool,
        targetVocabularyId
      );
    }
  }

  let targetKanjiId;

  if (!exercise) {
    targetKanjiId = requestedKanjiId || globalThis.JlptN5Srs.pickNextKanji(
      inventory.map(({ id }) => id).filter((id) => eligibleKanjiIds.has(id))
    );
    exercise = globalThis.JlptN5Kanji.chooseExercise(
      pool,
      targetKanjiId,
      direction,
      { previousVocabularyId: previousKanjiVocabularyId }
    );
  }

  if (!exercise) {
    throw new Error(`No kanji exercise is available for ${targetKanjiId}.`);
  }

  if (exercise.mnemonic && !exercise.wholeWordReading) {
    exercise.mnemonic = {
      ...exercise.mnemonic,
      readings: exercise.mnemonic.readings.map((readingMnemonic) => {
        const anchor = entriesById.get(readingMnemonic.anchorId) ||
          kanjiContexts.find(({ id }) => id === readingMnemonic.anchorId);

        if (!anchor) {
          throw new Error(
            `No mnemonic anchor is available for ${exercise.kanjiId}:${readingMnemonic.reading}.`
          );
        }

        const resolvedAnchor = globalThis.JlptN5Kanji.resolveMnemonicAnchor(
          anchor,
          readingMnemonic.anchorSurface
        );

        if (!resolvedAnchor) {
          throw new Error(
            `No mnemonic anchor form is available for ${exercise.kanjiId}:${readingMnemonic.reading}.`
          );
        }

        return { ...readingMnemonic, anchor: resolvedAnchor };
      })
    };
  }

  if (exercise.wholeWordReading) {
    const kanjiIdByCharacter = new Map(
      [...kanjiEntriesById.values()].map((entry) => [entry.character, entry.id])
    );

    exercise.wholeWordReading = {
      ...exercise.wholeWordReading,
      kanji: [...new Set([...exercise.term])]
        .map((character) => kanjiEntriesById.get(kanjiIdByCharacter.get(character)))
        .filter(Boolean)
    };
  }

  const exampleId = exercise.vocabularyId || exercise.kanjiContextId;
  const example = examplesByVocabularyId.get(exampleId);

  if (!example) {
    throw new Error(`No kanji example is available for ${exampleId}.`);
  }

  exercise.example = example;
  previousKanjiVocabularyId = exercise.vocabularyId || exercise.kanjiContextId;
  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  return exercise;
}

async function pickNextConjugationExercise(requestedPointId) {
  const [pool, curriculum] = await Promise.all([
    conjugationDataPromise,
    curriculumDataPromise
  ]);
  const eligiblePointIds = new Set(selectProgressiveEntries(
    [...conjugationPointById.values()],
    "conjugation",
    curriculum
  ).map(({ id }) => id));

  if (eligiblePointIds.size === 0 && settings.newContentPace === "reviews") {
    return createEmptyStudyResult("conjugation");
  }

  const targetLevel = getStudyLevel(curriculum);
  const studyPool = filterCourseExercises(pool).filter((exercise) => {
    if (!exercise.conjugationPointIds.some((id) => eligiblePointIds.has(id))) {
      return false;
    }

    if (curriculum.isAvailable(exercise.minimumLevel, targetLevel)) {
      return true;
    }

    return exercise.conjugationPointIds.some((id) => {
      const point = conjugationPointById.get(id);

      return point &&
        !curriculum.isAvailable(point.introducedAt, targetLevel);
    });
  });
  const selectablePointIds = [...eligiblePointIds].filter((id) => {
    return studyPool.some(({ conjugationPointIds }) => conjugationPointIds.includes(id));
  });
  const targetPointId = requestedPointId ||
    globalThis.JlptN5Srs.pickNextConjugationPoint(
      selectablePointIds
    );
  const exercise = globalThis.JlptN5Conjugation.chooseExercise(
    studyPool,
    targetPointId,
    { previousExerciseId: previousConjugationExerciseId }
  );

  if (!exercise) {
    throw new Error(`No conjugation exercise is available for ${targetPointId}.`);
  }

  previousConjugationExerciseId = exercise.id;
  vocabularyById ||= await vocabularyDataPromise;
  return exercise;
}

function pickExerciseForSection(section, targetId) {
  if (section === "conjugation") {
    return pickNextConjugationExercise(targetId);
  }

  if (section === "hiragana") {
    return pickNextHiraganaExercise(targetId);
  }

  if (section === "katakana") {
    return pickNextKatakanaExercise(targetId);
  }

  if (section === "vocabulary") {
    return pickNextVocabularyExercise(targetId);
  }

  if (section === "kanji") {
    return pickNextKanjiExercise(targetId);
  }

  return pickNextExercise(targetId);
}

async function loadEligibleDailyReviewItems() {
  const [
    exercises,
    entriesById,
    kanjiEntriesById,
    kanjiContexts,
    conjugationPool
  ] = await Promise.all([
    exerciseDataPromise,
    vocabularyDataPromise,
    kanjiDataPromise,
    kanjiContextDataPromise,
    conjugationDataPromise
  ]);

  const hiraganaPool = prepareHiraganaWords(entriesById);
  const katakanaPool = prepareKatakanaWords(entriesById);
  const vocabularyPool = prepareVocabularyItems(entriesById);
  const kanjiPool = prepareKanjiExercises(entriesById, kanjiEntriesById, kanjiContexts);
  const eligibleGrammarIds = new Set(exercises.flatMap(({ grammarPointIds }) => {
    return grammarPointIds;
  }));
  const eligibleHiraganaIds = new Set(
    globalThis.JlptN5Hiragana.createKanaInventory(hiraganaPool)
  );
  const eligibleKatakanaIds = new Set(
    globalThis.JlptN5Katakana.createKanaInventory(katakanaPool)
  );
  const pairedHiraganaIds = new Set(
    katakanaPairInventory.map(({ hiragana }) => hiragana)
  );
  const eligibleVocabularyIds = new Set(
    vocabularyPool.map(({ vocabularyId }) => vocabularyId)
  );
  const eligibleConjugationIds = new Set(
    conjugationPool.flatMap(({ conjugationPointIds }) => conjugationPointIds)
  );
  const eligibleKanjiIds = new Set(
    globalThis.JlptN5Kanji.getKanjiInventory(kanjiPool).map(({ id }) => id)
  );
  const dueItems = globalThis.JlptN5Review.createDailyItems(
    globalThis.JlptN5Srs.readSrsData(),
    { now: new Date() }
  );
  const eligibleItems = dueItems.flatMap((item) => {
    let section;

    if (item.kind === "grammar" && eligibleGrammarIds.has(item.itemId)) {
      section = "grammar";
    } else if (
      item.kind === "conjugation" && eligibleConjugationIds.has(item.itemId)
    ) {
      section = "conjugation";
    } else if (
      item.kind === "vocabulary" && eligibleVocabularyIds.has(item.itemId)
    ) {
      section = "vocabulary";
    } else if (item.kind === "kanji" && eligibleKanjiIds.has(item.itemId)) {
      section = "kanji";
    } else if (item.kind === "kana" && eligibleHiraganaIds.has(item.itemId)) {
      section = "hiragana";
    } else if (
      item.kind === "kana" &&
      (eligibleKatakanaIds.has(item.itemId) || pairedHiraganaIds.has(item.itemId))
    ) {
      section = "katakana";
    }

    return section ? [{ ...item, section }] : [];
  });

  return eligibleItems;
}

async function createDailyReviewSession() {
  return globalThis.JlptN5Review.createSession(
    await loadEligibleDailyReviewItems()
  );
}

async function loadDailyCoursePlan() {
  const [exercises, entriesById, kanjiEntriesById, contexts, conjugationPool, curriculum] =
    await Promise.all([
      exerciseDataPromise, vocabularyDataPromise, kanjiDataPromise,
      kanjiContextDataPromise, conjugationDataPromise, curriculumDataPromise
    ]);

  vocabularyById ||= entriesById;
  kanjiById ||= kanjiEntriesById;
  prepareHiraganaWords(entriesById);
  prepareKatakanaWords(entriesById);

  const grammarIds = new Set(filterCourseExercises(exercises)
    .filter((exercise) => !forcedExerciseType || getExerciseType(exercise) === forcedExerciseType)
    .flatMap(({ grammarPointIds }) => grammarPointIds));
  const vocabularyIds = new Set(prepareVocabularyItems(entriesById)
    .map(({ vocabularyId }) => vocabularyId));
  const kanjiIds = new Set(globalThis.JlptN5Kanji.getKanjiInventory(
    filterCourseExercises(prepareKanjiExercises(entriesById, kanjiEntriesById, contexts))
  ).map(({ id }) => id));
  const conjugationIds = new Set(filterCourseExercises(conjugationPool)
    .flatMap(({ conjugationPointIds }) => conjugationPointIds));
  const kana = [
    ...hiraganaMetadata.map((entry) => ({ ...entry, section: "hiragana" })),
    ...pairedHiraganaMetadata.filter(({ id }) => !hiraganaMetadata.some((entry) => entry.id === id))
      .map((entry) => ({ ...entry, section: "katakana" })),
    ...katakanaMetadata.map((entry) => ({ ...entry, section: "katakana" }))
  ];

  return globalThis.JlptN5Course.createPlan({
    curriculum,
    through: getStudyLevel(curriculum),
    pace: settings.newContentPace,
    srsData: globalThis.JlptN5Srs.readSrsData(),
    entriesByKind: {
      grammar: [...grammarPointById.values()].filter(({ id }) => grammarIds.has(id)),
      vocabulary: [...entriesById.values()].filter(({ id }) => vocabularyIds.has(id)),
      kanji: [...kanjiEntriesById.values()].filter(({ id }) => kanjiIds.has(id)),
      conjugation: [...conjugationPointById.values()].filter(({ id }) => conjugationIds.has(id)),
      kana
    }
  });
}

async function displayCourseOverview() {
  coursePlan = await loadDailyCoursePlan();
  document.body.classList.add("course-page");
  cancelAutoCorrect();
  hideControls();
  resetSpeechAudio();
  setKanaInputMode(undefined);
  currentLesson = { id: "course-overview", section: "course" };
  currentReviewOutcomes = [];
  exerciseSubmitted = true;
  speechAvailable = false;
  for (const element of [
    sentenceElement, newGrammarGuidance, reviewComplete, studyEmpty, exerciseKindLabel, kanaGuidance,
    kanjiGuidance, vocabularyGuidance, conjugationGuidance, productionGuidance,
    translationInput, kanjiChoiceGrid, speakButton, actionButton
  ]) {
    element.hidden = true;
  }
  renderReviewSectionBadge();
  solutionElement.classList.remove("is-visible");
  solutionElement.replaceChildren();
  setSpeakButtonState("unavailable");
  courseOverview.hidden = false;
  const finished = coursePlan.remaining === 0 && !coursePlan.paused;
  courseOverview.classList.toggle("is-complete", finished);
  document.querySelector("#course-date").textContent = new Intl.DateTimeFormat(getUserLocale(), {
    weekday: "long", month: "long", day: "numeric"
  }).format(new Date());
  document.querySelector("#course-title").textContent = t(
    finished ? "course.completeTitle" : "section.course"
  );
  document.querySelector("#course-description").textContent = t(
    coursePlan.paused ? "course.paused" : finished ? "course.completeMessage" : "course.description"
  );
  document.querySelector("#course-meta").textContent = t("course.meta", {
    level: formatCurriculumLevel(getStudyLevel()),
    pace: t(`settings.pace.${settings.newContentPace}`)
  });
  const labels = { grammar: "文", vocabulary: "語", kanji: "漢", conjugation: "活", kana: "あ" };
  const groups = coursePlan.groups.filter(({ total }) => total > 0).map((group) => {
    const row = document.createElement("li");
    const icon = document.createElement("span");
    const label = document.createElement("span");
    const count = document.createElement("strong");
    icon.className = "course-group-icon";
    icon.lang = "ja";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = labels[group.kind];
    label.textContent = t(group.kind === "kana" ? "course.kana" : `section.${group.kind}`);
    count.textContent = t("course.introduced", { count: group.completed });
    row.dataset.kind = group.kind;
    row.classList.toggle("is-complete", group.remaining === 0);
    row.setAttribute("aria-label", `${label.textContent}: ${t("course.introducedToday", {
      count: group.completed
    })}`);
    row.append(icon, label, count);
    return row;
  });
  document.querySelector("#course-groups").replaceChildren(...groups);
  document.querySelector("#course-summary").textContent = t(
    coursePlan.paused ? "course.pausedSummary" : coursePlan.remaining ? "course.remaining" : coursePlan.completed ? "course.learned" : "course.noNew",
    { count: coursePlan.remaining || coursePlan.completed }
  );
  courseStartButton.hidden = coursePlan.remaining === 0;
  courseStartButton.textContent = t(coursePlan.completed ? "course.resume" : "course.start");
  renderReviewProgress();
  lessonStage.classList.remove("is-leaving");
  lessonElement.classList.add("controls-visible");
  (coursePlan.remaining ? courseStartButton : document.querySelector("#course-review-button"))
    .focus({ preventScroll: true });
}

async function pickNextCourseExercise() {
  coursePlan = await loadDailyCoursePlan();
  renderReviewProgress();
  const target = globalThis.JlptN5Course.pickNextItem(coursePlan, {
    previousSection: previousCourseSection
  });

  if (!target) {
    return undefined;
  }

  previousCourseSection = target.section;
  return pickExerciseForSection(target.section, target.itemId);
}

async function refreshDailyReviewSession() {
  if (!reviewSession) {
    return;
  }

  reviewSession.addItems(await loadEligibleDailyReviewItems());
  renderReviewProgress();
}

function renderReviewProgress() {
  const isReview = currentStudySection === "review" && reviewSession;
  const isCourse = currentStudySection === "course" && coursePlan;

  reviewProgress.hidden = !isReview && (!isCourse || coursePlan.paused);

  if (!isReview && (!isCourse || coursePlan.paused)) {
    return;
  }

  reviewProgressLabel.hidden = Boolean(isCourse);
  reviewProgressTrack.hidden = Boolean(isCourse);
  if (isCourse) {
    reviewProgressLabel.textContent = t("section.course");
    reviewProgressCount.textContent = t("course.introducedToday", { count: coursePlan.completed });
    return;
  }

  const { completed, total } = reviewSession.getProgress();
  reviewProgressLabel.textContent = t("review.today");
  const accessibleTotal = Math.max(1, total);
  const accessibleCompleted = total === 0 ? 1 : completed;
  const percentage = total === 0 ? 100 : completed / total * 100;

  reviewProgressCount.textContent = `${completed} / ${total}`;
  reviewProgressTrack.setAttribute("aria-valuemax", String(accessibleTotal));
  reviewProgressTrack.setAttribute("aria-valuenow", String(accessibleCompleted));
  reviewProgressTrack.setAttribute("aria-label", t("review.progress", { completed, total }));
  reviewProgressFill.style.width = `${percentage}%`;
}

function renderReviewSectionBadge(section) {
  const details = {
    grammar: { icon: "文", label: t("section.grammar") },
    conjugation: { icon: "活", label: t("section.conjugation") },
    hiragana: { icon: "あ", label: t("section.hiragana") },
    katakana: { icon: "ア", label: t("section.katakana") },
    kanji: { icon: "漢", label: t("section.kanji") },
    vocabulary: { icon: "語", label: t("section.vocabulary") }
  }[section];
  const shouldShow = ["review", "course"].includes(currentStudySection) && Boolean(details);

  reviewSectionBadge.hidden = !shouldShow;

  if (!shouldShow) {
    delete reviewSectionBadge.dataset.section;
    reviewSectionBadgeIcon.textContent = "";
    reviewSectionBadgeLabel.textContent = "";
    return;
  }

  reviewSectionBadge.dataset.section = section;
  reviewSectionBadgeIcon.textContent = details.icon;
  reviewSectionBadgeLabel.textContent = details.label;
}

function completeCurrentReviewExercise() {
  if (currentStudySection !== "review" || !reviewSession) {
    return;
  }

  reviewSession.recordOutcomes(currentReviewOutcomes);
  renderReviewProgress();
}

async function pickNextReviewPracticeExercise() {
  const sections = [...studySections].filter((section) => {
    return section !== "course" && section !== "review" && section !== "reading" && section !== previousReviewPracticeSection;
  });

  while (sections.length > 0) {
    const index = Math.floor(Math.random() * sections.length);
    const [section] = sections.splice(index, 1);
    const exercise = await pickExerciseForSection(section);

    if (!isEmptyStudyResult(exercise)) {
      previousReviewPracticeSection = section;
      return exercise;
    }
  }

  return createEmptyStudyResult("review");
}

async function pickNextReviewExercise({ refreshWhenEmpty = true } = {}) {
  let target = reviewSession?.pickNext();

  if (!target && !reviewFreePractice && refreshWhenEmpty) {
    await refreshDailyReviewSession();
    target = reviewSession?.pickNext();
  }

  if (target) {
    return pickExerciseForSection(target.section, target.itemId);
  }

  return reviewFreePractice ? pickNextReviewPracticeExercise() : undefined;
}

function pickNextStudyExercise() {
  if (currentStudySection === "course") {
    return pickNextCourseExercise();
  }
  if (currentStudySection === "review") {
    return pickNextReviewExercise();
  }

  return pickExerciseForSection(currentStudySection);
}

function resetSpeechAudio() {
  speechPlaybackRequestId += 1;
  activeAudio?.pause();
  activeAudio = undefined;
  speechAudioPromise = undefined;
  globalThis.JlptN5Feedback.setSpeechActive(false);

  if (speechAudioUrl) {
    URL.revokeObjectURL(speechAudioUrl);
    speechAudioUrl = undefined;
  }
}

function getSpeechAvailability(audioUrl) {
  if (!speechAvailabilityByUrl.has(audioUrl)) {
    const availability = globalThis.JlptN5Native?.isNative
      ? bundledSpeechPathsPromise.then((paths) => paths.has(audioUrl)).catch(() => false)
      : fetch(audioUrl, { method: "HEAD" })
        .then((response) => response.ok)
        .catch(() => false);

    speechAvailabilityByUrl.set(audioUrl, availability);
  }

  return speechAvailabilityByUrl.get(audioUrl);
}

async function loadBundledSpeechPaths() {
  const response = await fetch("data/available-voices.json");

  if (!response.ok) {
    throw new Error("Bundled speech catalogue could not be loaded.");
  }

  const paths = await response.json();

  if (!Array.isArray(paths) || paths.some((path) => typeof path !== "string")) {
    throw new Error("Bundled speech catalogue is invalid.");
  }

  return new Set(paths);
}

async function updateSpeechAvailability(lesson, button = speakButton, autoPlay = true) {
  setSpeakButtonState("checking", button);
  const available = await getSpeechAvailability(lesson.audio);

  if (currentLesson !== lesson) {
    return;
  }

  speechAvailable = available;
  setSpeakButtonState(available ? "ready" : "unavailable", button);

  if (autoPlay) {
    maybeAutoPlaySpeech();
  }
}

function maybeAutoPlaySpeech() {
  if (
    settings.autoPlayAudio &&
    speechAvailable &&
    autoPlayedLesson !== currentLesson &&
    (!shouldDelayKanaPromptAudio(currentLesson) || exerciseSubmitted) &&
    lessonElement.classList.contains("controls-visible")
  ) {
    autoPlayedLesson = currentLesson;
    void speakSentence();
  }
}

async function updateSolutionSpeech(lesson, button, hideWhenUnavailable = false) {
  const shouldAutoPlay = settings.autoPlayAudio;
  const playbackRequestId = speechPlaybackRequestId;

  if (shouldAutoPlay) {
    // Reserve this lesson's automatic playback so a pending prompt availability
    // check cannot race the solution and start the same recording twice.
    autoPlayedLesson = lesson;
  }

  await updateSpeechAvailability(lesson, button, false);

  if (currentLesson !== lesson) {
    return;
  }

  if (hideWhenUnavailable) {
    button.hidden = !speechAvailable;
  }

  if (
    shouldAutoPlay &&
    settings.autoPlayAudio &&
    playbackRequestId === speechPlaybackRequestId &&
    currentLesson === lesson &&
    speechAvailable
  ) {
    void speakSentence(button);
  }
}

function shouldDelayKanaPromptAudio(lesson) {
  const kanaApi = lesson?.section === "hiragana"
    ? globalThis.JlptN5Hiragana
    : lesson?.section === "katakana"
      ? globalThis.JlptN5Katakana
      : undefined;

  return lesson?.direction === kanaApi?.directions.kanaToRomaji;
}

function hideControls() {
  globalThis.JlptN5Feedback.reset();
  answerFeedbackShown = false;
  delete solutionElement.dataset.feedbackOutcome;
  window.clearTimeout(controlRevealTimer);
  lessonElement.classList.remove("controls-visible");
}

function revealControlsAfter(delay) {
  hideControls();
  const effectiveDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : delay;

  controlRevealTimer = window.setTimeout(() => {
    lessonElement.classList.add("controls-visible");

    maybeAutoPlaySpeech();

    if (!translationInput.hidden) {
      translationInput.focus({ preventScroll: true });
    } else if (!kanjiChoiceGrid.hidden) {
      kanjiChoiceGrid.querySelector("button")?.focus({ preventScroll: true });
    }
  }, effectiveDelay);
}

function cancelAutoCorrect() {
  autoCorrectController?.abort();
  autoCorrectController = undefined;
}

function setMeaningHintExpanded(button, content, expanded, kind = "Meaning") {
  const isExpanded = Boolean(expanded);

  button.classList.toggle("is-expanded", isExpanded);
  button.setAttribute("aria-expanded", String(isExpanded));
  button.setAttribute(
    "aria-label",
    isExpanded
      ? t(`common.hide${kind}`, { meaning: content.textContent, reading: content.textContent })
      : t(`common.reveal${kind}`)
  );
  content.setAttribute("aria-hidden", String(!isExpanded));
}

function bindHintHover(button, setExpanded) {
  // Hover uses the same state as taps and keyboard activation, including ARIA.
  // Touch pointerenter must not open the hint before the following click.
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setExpanded(true);
  });
  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") setExpanded(false);
  });
}

function setKatakanaMeaningHintExpanded(expanded) {
  setMeaningHintExpanded(katakanaMeaningHint, katakanaMeaning, expanded);
}

function handleKatakanaMeaningHintClick() {
  setKatakanaMeaningHintExpanded(
    katakanaMeaningHint.getAttribute("aria-expanded") !== "true"
  );
}

function setVocabularyReadingHintExpanded(expanded) {
  setMeaningHintExpanded(vocabularyReadingHint, vocabularyReading, expanded, "Reading");
}

function handleVocabularyReadingHintClick() {
  setVocabularyReadingHintExpanded(
    vocabularyReadingHint.getAttribute("aria-expanded") !== "true"
  );
}

function setKanjiMeaningHintExpanded(expanded) {
  setMeaningHintExpanded(kanjiMeaningHint, kanjiMeaning, expanded);
}

function handleKanjiMeaningHintClick() {
  setKanjiMeaningHintExpanded(
    kanjiMeaningHint.getAttribute("aria-expanded") !== "true"
  );
}

function showAiDialog(message, confirm, action, cancel = "cancel", retry) {
  aiStatus.textContent = t("aiGrammar." + message) + (retry ? "\n\n" + t("aiGrammar.retryCost") : "");
  const cancelLabel = t("aiGrammar." + cancel);
  aiCancel.className = retry ? "dialog-close-button" : "ai-grammar-link";
  aiCancel.textContent = retry ? "×" : cancelLabel;
  aiCancel.ariaLabel = cancelLabel;
  aiCancel.title = retry ? cancelLabel : "";
  aiRetry.hidden = !retry;
  aiRetry.onclick = retry || null;
  aiConfirm.className = retry ? "ai-grammar-link" : "action-button";
  aiConfirm.hidden = !confirm;
  aiConfirm.textContent = confirm ? t(confirm) : "";
  aiConfirm.onclick = action || null;
  if (!aiDialog.open) aiDialog.showModal();
  (confirm ? aiConfirm : aiCancel).focus();
}

function showAiLoader() {
  aiDialog.close();
  mainElement.inert = true;
  profileMenuContainer.inert = true;
  aiProgress.textContent = t("aiGrammar.loading");
  aiLoader.hidden = false;
  aiProgress.focus({ preventScroll: true });
}

function finishAiRequest() {
  if (!aiRequest) return;
  aiRequest = undefined;
  aiLoader.hidden = true;
  mainElement.inert = false;
  profileMenuContainer.inert = false;
}

function showGrammarLesson(lesson, draft = "", restoring = false) {
  ++lessonRequestId;
  displayLesson(lesson, { restoring });
  configureAnswerControls(lesson);
  translationInput.value = draft;
  resizeTranslationInput();
  actionButton.disabled = false;
}

function leaveAiGrammar() {
  aiRequest?.abort();
  finishAiRequest();
  aiDialog.close();
  if (aiSession && currentLesson.source === "ai") {
    const { lesson, draft, revealed } = aiSession.saved;
    showGrammarLesson(lesson, draft, true);
    revealedVocabularyIds = revealed;
  }
  aiSession = undefined;
}

function cancelAiPrompt() {
  // A cancelled replacement keeps the current draft or editable ratings intact.
  if (currentLesson?.source === "ai" && !resultReviewRecorded) {
    aiRequest?.abort();
    finishAiRequest();
    aiDialog.close();
    aiAnother.focus({ preventScroll: true });
  } else {
    leaveAiGrammar();
    aiMode.focus({ preventScroll: true });
  }
}

function offerCatalogue(message, primary, retry) {
  const replacing = currentLesson.source === "ai" && !resultReviewRecorded;
  showAiDialog(message, retry ? "aiGrammar.catalogueShort" : "aiGrammar.catalogue", async () => {
    aiConfirm.disabled = aiRetry.disabled = true;
    const session = aiSession;
    try {
      const exercise = await pickNextExercise(primary);
      if (aiSession !== session || !aiDialog.open) return;
      if (isEmptyStudyResult(exercise)) return leaveAiGrammar();
      aiSession = undefined;
      aiDialog.close();
      showGrammarLesson(exercise);
    } catch {
      leaveAiGrammar();
    } finally {
      aiConfirm.disabled = aiRetry.disabled = false;
    }
  }, replacing ? "keep" : "leave", retry);
}

function displayGeneratedLesson(lesson) {
  aiSession.seen.set(globalThis.JlptN5AiGrammar.fingerprint(getJapaneseText(lesson)), lesson.aiContext);
  showGrammarLesson(lesson);
}

async function requestAiLesson(replacing = false, retryPlan) {
  if (aiRequest || !aiSession) return;
  if (replacing && aiSession.alternative) {
    displayGeneratedLesson(aiSession.alternative);
    aiSession.alternative = undefined;
    return;
  }
  const ai = globalThis.JlptN5AiGrammar;
  const session = aiSession;
  const { cards, vocabularyCards, conjugationCards } = globalThis.JlptN5Srs.readSrsData();
  const { exerciseHistory } = globalThis.JlptN5Stats.readLearningStats();
  const plan = ai.selectPlan(session.catalogue, {
    cards, vocabularyCards, conjugationCards, exerciseHistory, forcedExerciseType, seen: session.seen,
    previous: replacing ? session.plan : retryPlan
  });
  if (!plan) {
    showAiDialog("none", undefined, undefined, "leave");
    return;
  }
  if (!navigator.onLine || !openAiApiKey) {
    offerCatalogue(!openAiApiKey ? "key" : "offline", plan.primary);
    return;
  }
  const controller = new AbortController();
  // Retry only on an explicit click. The completed exercise is already saved.
  const retry = () => requestAiLesson(replacing, {
    primary: plan.primary, production: plan.production, required: plan.required
  });
  let reviewing = false;
  aiRequest = controller;
  showAiLoader();
  const timer = window.setTimeout(() => controller.abort(), 45000);
  try {
    const [lesson, alternative] = await ai.generate({
      catalogue: session.catalogue, plan, apiKey: openAiApiKey, signal: controller.signal,
      locale: getUserLocale(), split: splitPlainSentenceWithHints,
      onReview() {
        reviewing = true;
        if (aiRequest === controller) aiProgress.textContent = t("aiGrammar.review");
      }
    });
    if (aiRequest !== controller) return;
    if (controller.signal.aborted) {
      offerCatalogue("timeout", plan.primary, retry);
      return;
    }
    if (!lesson) {
      // On Next we may still have a second, fully reviewed context in this direction.
      if (!replacing && resultReviewRecorded && session.alternative &&
          session.plan.production === plan.production) {
        const spare = session.alternative;
        session.alternative = undefined;
        displayGeneratedLesson(spare);
        return;
      }
      offerCatalogue(reviewing ? "rejected" : "failed", plan.primary, retry);
      return;
    }
    session.plan = { primary: plan.primary, production: plan.production, required: lesson.grammarPointIds };
    session.alternative = alternative;
    displayGeneratedLesson(lesson);
  } catch (error) {
    if (aiRequest !== controller) return;
    if (error.status === 401 || error.status === 429 || !navigator.onLine) {
      offerCatalogue(!navigator.onLine ? "offline" : error.status === 401 ? "invalidKey" : "limit", plan.primary);
    } else {
      const message = controller.signal.aborted ? "timeout" :
        error.code === "max_output_tokens" ? "incomplete" : "unavailable";
      offerCatalogue(message, plan.primary, retry);
    }
  } finally {
    window.clearTimeout(timer);
    if (aiRequest === controller) finishAiRequest();
  }
}

function toggleAiGrammar() {
  if (currentLesson.source === "ai") return leaveAiGrammar();
  if (exerciseSubmitted || lessonStage.classList.contains("is-leaving")) return;
  if (!openAiApiKey) {
    showAiDialog("key", "settings.title", () => {
      aiDialog.close();
      openSettings();
      openAiApiKeyInput.focus();
    });
    return;
  }
  showAiDialog("intro", "aiGrammar.start", async () => {
    const exercises = await exerciseDataPromise;
    if (!aiDialog.open || aiSession) return;
    const level = getStudyLevel();
    const catalogue = globalThis.JlptN5AiGrammar.indexCatalogue({
      exercises, grammarPointById, vocabularyById, kanjiById,
      available: (introducedAt) => curriculumModel.isAvailable(introducedAt, level)
    });
    aiSession = {
      catalogue, seen: new Map(),
      saved: { lesson: currentLesson, draft: translationInput.value, revealed: revealedVocabularyIds }
    };
    void requestAiLesson();
  }, "leave");
}

function displayLesson(lesson, { restoring = false } = {}) {
  document.body.classList.remove("course-page");
  courseOverview.hidden = true;
  lesson.locale = getUserLocale();
  const isKana = ["hiragana", "katakana"].includes(lesson.section);
  const isKatakana = lesson.section === "katakana";
  const isKanji = lesson.section === "kanji";
  const isVocabulary = lesson.section === "vocabulary";
  const isConjugation = lesson.section === "conjugation";
  const kanaApi = isKatakana
    ? globalThis.JlptN5Katakana
    : globalThis.JlptN5Hiragana;
  const kanaValue = isKatakana ? lesson.katakana : lesson.reading;
  const isProduction = getExerciseType(lesson) === "production";
  const isRomajiToKana = isKana &&
    lesson.direction === kanaApi.directions.romajiToKana;
  const isHiraganaToKatakana = isKatakana &&
    lesson.direction === kanaApi.directions.hiraganaToKatakana;
  const isSingleKatakana = isKatakana && lesson.exerciseKind ===
    globalThis.JlptN5Katakana.exerciseKinds.singleKana;
  const expectsKana = isRomajiToKana || isHiraganaToKatakana;
  const isEnglishToJapanese = isVocabulary && lesson.direction ===
    globalThis.JlptN5Vocabulary.directions.englishToJapanese;
  const isKanjiToReading = isKanji && lesson.direction ===
    globalThis.JlptN5Kanji.directions.kanjiToReading;

  cancelAutoCorrect();
  hideControls();
  resetSpeechAudio();
  currentLesson = lesson;
  lessonElement.classList.toggle("is-counting", Boolean(lesson.quantity));
  aiMode.hidden = currentStudySection !== "grammar";
  updateCounterMode();
  aiExit.hidden = lesson.source !== "ai";
  aiAnother.hidden = lesson.source !== "ai";
  renderReviewSectionBadge(lesson.section);
  currentReviewOutcomes = [];
  speechAvailable = false;
  autoPlayedLesson = undefined;
  exerciseSubmitted = false;
  grammarRatings = new Map();
  vocabularyRating = undefined;
  countingRatings = undefined;
  kanjiRating = undefined;
  kanaPartResults = [];
  conjugationRatings = [];
  resultReviewRecorded = false;
  selectedKanjiAnswer = undefined;
  currentAttemptSubmittedAt = undefined;
  contextualVocabularyReviewIds = [];
  revealedVocabularyIds = new Set();
  translationInput.disabled = false;
  sentenceElement.hidden = false;
  renderNewGrammarGuidance([]);
  reviewComplete.hidden = true;
  studyEmpty.hidden = true;
  actionButton.hidden = false;
  solutionElement.classList.remove("is-visible");
  solutionElement.textContent = "";
  sentenceElement.classList.toggle("is-single-kana", isSingleKatakana);
  actionButton.textContent = t("common.submit");
  setKanaInputMode(
    isKanjiToReading || (lesson.quantity && isEnglishToJapanese)
      ? "hiragana"
      : isConjugation || isProduction || isEnglishToJapanese
      ? "mixed"
      : expectsKana
        ? lesson.section
        : undefined
  );
  exerciseKindLabel.hidden = !isKana && !isKanji && !isVocabulary && !isConjugation;
  kanaGuidance.hidden = !isKana || isSingleKatakana;
  kanjiGuidance.hidden = !isKanji;
  kanjiReading.hidden = !isKanji || isKanjiToReading;
  kanjiGuidanceDivider.hidden = !isKanji || isKanjiToReading;
  vocabularyGuidance.hidden = !isVocabulary;
  conjugationGuidance.hidden = !isConjugation;
  productionGuidance.hidden = !isProduction;
  productionGrammarTargets.replaceChildren();
  kanaMeaning.hidden = isKatakana;
  katakanaMeaningHint.hidden = !isKatakana || isSingleKatakana;
  setKatakanaMeaningHintExpanded(false);
  setKanjiMeaningHintExpanded(false);
  setVocabularyReadingHintExpanded(false);
  renderKanjiChoices(lesson);

  if (isConjugation) {
    const point = conjugationPointById.get(lesson.conjugationPointId);

    if (!point) {
      throw new Error(`Unknown conjugation point: ${lesson.conjugationPointId}.`);
    }

    exerciseKindLabel.textContent = t("exercise.conjugationPrompt", {
      form: t(point.formKey)
    });
    conjugationReading.textContent = lesson.reading;
    conjugationMeaning.textContent = lesson.meaning;
    sentenceElement.lang = "ja";
    translationInput.lang = "ja";
    translationInput.placeholder = t("exercise.writeConjugatedForm");
    translationInput.setAttribute("aria-label", t("exercise.conjugatedAnswer"));
    speakButton.hidden = true;
    setSpeakButtonState("unavailable");
    const sentenceDrawDuration = renderPlainSentence(lesson.term);

    globalThis.JlptN5Stats.recordConjugationEncounter(lesson);
    revealControlsAfter(sentenceDrawDuration);
    return;
  }

  if (isKanji) {
    exerciseKindLabel.textContent = isKanjiToReading
      ? t("exercise.kanjiToReading")
      : t("exercise.readingToKanji");
    kanjiReading.textContent = lesson.reading;
    kanjiMeaning.textContent = lesson.meaning;
    sentenceElement.lang = "ja";
    translationInput.lang = "ja";
    translationInput.placeholder = isKanjiToReading
      ? t("exercise.writeHiragana")
      : t("exercise.chooseMissingKanji");
    translationInput.setAttribute(
      "aria-label",
      isKanjiToReading ? t("exercise.hiraganaAnswer") : t("exercise.missingKanjiAnswer")
    );
    speakButton.hidden = true;
    setSpeakButtonState("unavailable");
    const sentenceDrawDuration = renderPlainSentence(lesson.prompt);

    globalThis.JlptN5Stats.recordKanjiEncounter(lesson);
    revealControlsAfter(sentenceDrawDuration);
    return;
  }

  if (isVocabulary) {
    const readingLabel = getVocabularyReadingLabel(lesson);
    const showReading = !lesson.quantity && !isEnglishToJapanese && readingLabel !== lesson.term;

    exerciseKindLabel.textContent = isEnglishToJapanese
      ? t(`exercise.vocabularyToJapanese.${getUserLocale()}`)
      : t(`exercise.vocabularyFromJapanese.${getUserLocale()}`);
    vocabularyReadingHint.hidden = !showReading;
    vocabularyReading.textContent = showReading ? readingLabel : "";
    vocabularyGuidanceDivider.hidden = !showReading;
    vocabularyPartOfSpeech.textContent = t(`partOfSpeech.${lesson.partOfSpeech}`);
    sentenceElement.lang = isEnglishToJapanese ? getUserLocale() : "ja";
    translationInput.lang = isEnglishToJapanese ? "ja" : getUserLocale();
    translationInput.placeholder = isEnglishToJapanese
      ? t("exercise.writeJapanese")
      : t("exercise.translateToAcceptedLanguages", {
        languages: formatAcceptedTranslationLanguages()
      });
    translationInput.setAttribute(
      "aria-label",
      isEnglishToJapanese
        ? t("exercise.japaneseAnswer")
        : t("exercise.acceptedTranslationAnswer", {
          languages: formatAcceptedTranslationLanguages()
        })
    );
    speakButton.hidden = isEnglishToJapanese || !lesson.audio;
    if (lesson.quantity) {
      exerciseKindLabel.textContent = t("counters.title");
      const instruction = isEnglishToJapanese ? t("counters.writeReading") :
        t(lesson.quantity.unit === "月" ? "counters.writeMonth" : "counters.translate");
      vocabularyPartOfSpeech.textContent = [lesson.quantity.cue, instruction].filter(Boolean).join(" · ");
      translationInput.placeholder = t(isEnglishToJapanese ? "exercise.writeHiragana" : "counters.answer");
      translationInput.setAttribute("aria-label", vocabularyPartOfSpeech.textContent);
    }
    const sentenceDrawDuration = renderPlainSentence(lesson.prompt);

    if (!restoring) globalThis.JlptN5Stats.recordVocabularyEncounter(lesson);

    if (!isEnglishToJapanese && lesson.audio) {
      void updateSpeechAvailability(lesson);
    } else {
      setSpeakButtonState("unavailable");
    }

    revealControlsAfter(sentenceDrawDuration);
    return;
  }

  if (isKana) {
    const scriptLabel = isKatakana ? t("section.katakana") : t("section.hiragana");
    const prompt = isRomajiToKana
      ? lesson.romaji
      : isHiraganaToKatakana
        ? lesson.hiragana
        : kanaValue;
    const showWrittenForm = Boolean(
      lesson.writtenForm && lesson.writtenForm !== kanaValue
    );

    exerciseKindLabel.textContent = isSingleKatakana
      ? t("exercise.singleKatakana")
      : isHiraganaToKatakana
        ? t("exercise.hiraganaToKatakana")
        : isRomajiToKana
          ? t("exercise.romajiToScript", { script: scriptLabel })
          : t("exercise.scriptToRomaji", { script: scriptLabel });
    kanaWrittenForm.hidden = !showWrittenForm;
    kanaWrittenForm.textContent = showWrittenForm ? lesson.writtenForm : "";
    kanaGuidanceDivider.hidden = !showWrittenForm;
    kanaMeaning.textContent = isKatakana ? "" : lesson.meaning;
    katakanaMeaning.textContent = isKatakana ? lesson.meaning : "";
    sentenceElement.lang = isRomajiToKana ? "en" : "ja";
    translationInput.lang = expectsKana ? "ja" : "en";
    translationInput.placeholder = expectsKana
      ? t(isKatakana ? "exercise.writeKatakana" : "exercise.writeHiragana")
      : t("exercise.writeRomaji");
    translationInput.setAttribute(
      "aria-label",
      expectsKana
        ? t(isKatakana ? "exercise.katakanaAnswer" : "exercise.hiraganaAnswer")
        : t("exercise.romajiAnswer")
    );
    const delayKanaPromptAudio = shouldDelayKanaPromptAudio(lesson);

    speakButton.hidden = !lesson.audio || delayKanaPromptAudio;
    const sentenceDrawDuration = renderPlainSentence(prompt);

    globalThis.JlptN5Stats.recordKanaEncounter(lesson);

    if (lesson.audio) {
      void updateSpeechAvailability(lesson, speakButton, !delayKanaPromptAudio);
    } else {
      setSpeakButtonState("unavailable");
    }

    revealControlsAfter(sentenceDrawDuration);
    return;
  }

  sentenceElement.lang = isProduction ? getUserLocale() : "ja";
  translationInput.lang = isProduction ? "ja" : getUserLocale();
  translationInput.placeholder = isProduction
    ? t("exercise.writeJapanese")
    : t("exercise.translateToAcceptedLanguages", {
      languages: formatAcceptedTranslationLanguages()
    });
  translationInput.setAttribute(
    "aria-label",
    isProduction
      ? t("exercise.japaneseAnswer")
      : t("exercise.acceptedTranslationAnswer", {
        languages: formatAcceptedTranslationLanguages()
      })
  );
  speakButton.hidden = isProduction || lesson.source === "ai";

  if (isProduction) {
    for (const grammarPointId of lesson.grammarPointIds) {
      const grammarPoint = grammarPointById.get(grammarPointId);

      if (!grammarPoint) {
        continue;
      }

      const target = document.createElement("span");

      target.className = "production-grammar-target";
      target.textContent = grammarPoint.pattern;
      productionGrammarTargets.append(target);
    }
  }

  refreshAdaptiveFurigana();
  const newGrammarPointIds = getNewGrammarPointIds(lesson);
  renderNewGrammarGuidance(newGrammarPointIds);
  const sentenceDrawDuration = isProduction
    ? renderPlainSentence(lesson.text, lesson.promptVocabularyHints)
    : renderSentence(
      lesson.text,
      lesson.tokens,
      lesson.grammarHighlights.filter(({ grammarPointId }) => {
        return newGrammarPointIds.includes(grammarPointId);
      })
    );

  if (lesson.source !== "ai" && !restoring) {
    globalThis.JlptN5Stats?.recordExerciseEncounter(lesson);
  }

  if (isProduction || lesson.source === "ai") {
    setSpeakButtonState("unavailable");
  } else {
    void updateSpeechAvailability(lesson);
  }
  revealControlsAfter(sentenceDrawDuration);
}

async function displayInitialExercise() {
  const requestId = ++lessonRequestId;

  try {
    const exercise = await pickNextStudyExercise();

    if (requestId !== lessonRequestId) {
      return;
    }
    if (isEmptyStudyResult(exercise)) {
      displayStudyEmpty(exercise.section);
      return;
    }

    displayLesson(exercise);
    clearTranslationInput();
    configureAnswerControls(exercise);
  } catch (error) {
    console.error(error);
  }
}

function displayStudyEmpty(section) {
  lessonElement.classList.remove("is-counting");
  updateCounterMode();
  cancelAutoCorrect();
  hideControls();
  resetSpeechAudio();
  setKanaInputMode(undefined);
  currentLesson = { id: "study-empty", section };
  renderReviewSectionBadge();
  currentReviewOutcomes = [];
  exerciseSubmitted = true;
  speechAvailable = false;
  sentenceElement.hidden = true;
  newGrammarGuidance.hidden = true;
  reviewComplete.hidden = true;
  studyEmpty.hidden = false;
  exerciseKindLabel.hidden = true;
  kanaGuidance.hidden = true;
  kanjiGuidance.hidden = true;
  vocabularyGuidance.hidden = true;
  conjugationGuidance.hidden = true;
  productionGuidance.hidden = true;
  translationInput.hidden = true;
  kanjiChoiceGrid.hidden = true;
  speakButton.hidden = true;
  actionButton.hidden = true;
  solutionElement.classList.remove("is-visible");
  solutionElement.replaceChildren();
  setSpeakButtonState("unavailable");
  lessonStage.classList.remove("is-leaving");
  lessonElement.classList.add("controls-visible");
  studyEmptySettingsButton.focus({ preventScroll: true });
}

function displayReviewComplete() {
  lessonElement.classList.remove("is-counting");
  cancelAutoCorrect();
  hideControls();
  resetSpeechAudio();
  setKanaInputMode(undefined);
  currentLesson = { id: "review-complete", section: "review" };
  renderReviewSectionBadge();
  currentReviewOutcomes = [];
  exerciseSubmitted = true;
  speechAvailable = false;
  sentenceElement.hidden = true;
  newGrammarGuidance.hidden = true;
  reviewComplete.hidden = false;
  studyEmpty.hidden = true;
  exerciseKindLabel.hidden = true;
  kanaGuidance.hidden = true;
  kanjiGuidance.hidden = true;
  vocabularyGuidance.hidden = true;
  conjugationGuidance.hidden = true;
  productionGuidance.hidden = true;
  translationInput.hidden = true;
  kanjiChoiceGrid.hidden = true;
  speakButton.hidden = true;
  actionButton.hidden = true;
  solutionElement.classList.remove("is-visible");
  solutionElement.replaceChildren();
  setSpeakButtonState("unavailable");
  renderReviewProgress();
  lessonElement.classList.add("controls-visible");
  reviewContinueButton.focus({ preventScroll: true });
  // Opening an already-empty review queue is not a newly completed session.
  if (reviewSession?.getProgress().completed > 0) {
    globalThis.JlptN5Feedback.show(
      reviewComplete.querySelector(".review-complete-mark"),
      "good",
      { label: "", complete: true }
    );
  }
}

async function displayInitialReviewExercise() {
  const requestId = ++lessonRequestId;

  try {
    reviewSession = await createDailyReviewSession();
    renderReviewProgress();
    const exercise = await pickNextReviewExercise({ refreshWhenEmpty: false });

    if (requestId !== lessonRequestId) {
      return;
    }

    if (!exercise) {
      displayReviewComplete();
      return;
    }

    displayLesson(exercise);
    clearTranslationInput();
    configureAnswerControls(exercise);
  } catch (error) {
    console.error(error);
  }
}

function handleReviewContinueClick() {
  reviewFreePractice = true;
  void showNextExercise();
}

function handleReviewChooseSectionClick() {
  openProfileMenu(studyMenuItems.find(({ dataset }) => {
    return dataset.studySection !== "review";
  }));
}

function handleStudyEmptySettingsClick() {
  openSettings();
  newContentPaceInput.focus({ preventScroll: true });
}

function waitForFadeOut() {
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : fadeDuration;
  return new Promise((resolve) => window.setTimeout(resolve, delay));
}

async function showNextExercise() {
  cancelAutoCorrect();
  const requestId = ++lessonRequestId;
  hideControls();
  actionButton.disabled = true;
  lessonStage.classList.add("is-leaving");

  try {
    const exercise = await pickNextStudyExercise();

    await waitForFadeOut();

    if (requestId !== lessonRequestId) {
      return;
    }

    if (!exercise && currentStudySection === "course") {
      await displayCourseOverview();
      return;
    }

    if (!exercise && currentStudySection === "review") {
      displayReviewComplete();
      lessonStage.classList.remove("is-leaving");
      return;
    }

    if (!exercise) {
      throw new Error("No exercise is available.");
    }

    if (isEmptyStudyResult(exercise)) {
      displayStudyEmpty(exercise.section);
      return;
    }

    displayLesson(exercise);
    clearTranslationInput();
    configureAnswerControls(exercise);
    lessonStage.classList.remove("is-leaving");
  } catch (error) {
    console.error(error);
    lessonStage.classList.remove("is-leaving");
    revealControlsAfter(0);
  } finally {
    actionButton.disabled = isKanjiChoiceExercise(currentLesson) &&
      !exerciseSubmitted && !selectedKanjiAnswer;
  }
}

function revealKanaSolution() {
  const isKatakana = currentLesson.section === "katakana";
  const kanaApi = isKatakana
    ? globalThis.JlptN5Katakana
    : globalThis.JlptN5Hiragana;
  const kanaValue = isKatakana ? currentLesson.katakana : currentLesson.reading;
  const result = kanaApi.gradeAnswer({
    ...(isKatakana
      ? { katakana: kanaValue, hiragana: currentLesson.hiragana }
      : { reading: kanaValue }),
    direction: currentLesson.direction,
    answer: translationInput.value
  });
  const answerRow = document.createElement("div");
  const answer = document.createElement("p");
  const kanaSection = document.createElement("section");
  const summary = document.createElement("p");
  const kanaList = document.createElement("ol");
  const kanaRatings = kanaApi.createKanaRatings(result.parts);
  const isRomajiToKana = currentLesson.direction ===
    kanaApi.directions.romajiToKana;
  const isHiraganaToKatakana = isKatakana && currentLesson.direction ===
    kanaApi.directions.hiraganaToKatakana;
  const expectsKana = isRomajiToKana || isHiraganaToKatakana;

  kanaPartResults = result.parts;
  const stats = globalThis.JlptN5Stats.recordKanaAttempt(
    currentLesson,
    translationInput.value,
    kanaRatings
  );
  currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  exerciseSubmitted = true;
  translationInput.disabled = true;
  answerRow.className = "solution-answer-row";
  answer.className = "solution-answer";
  answer.lang = expectsKana ? "ja" : "en";
  answer.textContent = result.expectedAnswer;
  answerRow.append(answer);
  kanaSection.className = "solution-kana";
  summary.className = "solution-kana-summary";
  summary.dataset.outcome = result.correct ? "good" : "again";
  summary.textContent = result.correct ? t("common.correct") : t("common.checkEachPart");
  kanaList.className = "solution-kana-list";

  for (const [index, part] of kanaPartResults.entries()) {
    const item = document.createElement("li");
    const ratingButton = document.createElement("button");
    const mark = document.createElement("span");
    const kana = document.createElement("strong");
    const romaji = document.createElement("span");
    ratingButton.type = "button";
    ratingButton.className = "solution-kana-item";
    ratingButton.dataset.resultRating = "kana";
    ratingButton.dataset.partIndex = String(index);
    const partLabel = part.pairedKana
      ? t("exercise.kanaPair", { from: part.pairedKana, to: part.kana })
      : part.kana;

    mark.className = "solution-kana-mark";
    mark.setAttribute("aria-hidden", "true");
    kana.lang = "ja";
    kana.textContent = part.pairedKana || part.kana;
    romaji.lang = part.pairedKana ? "ja" : "en";
    romaji.textContent = part.pairedKana ? `→ ${part.kana}` : part.romaji;
    ratingButton.append(mark, kana, romaji);
    updateResultRatingButton(ratingButton, partLabel, part.outcome);
    item.append(ratingButton);
    kanaList.append(item);
  }

  kanaSection.append(summary, kanaList);
  solutionElement.replaceChildren(answerRow, kanaSection);
  actionButton.textContent = t("common.next");
  actionButton.disabled = false;

  if (shouldDelayKanaPromptAudio(currentLesson) && currentLesson.audio) {
    speakButton.hidden = false;
    void updateSolutionSpeech(currentLesson, speakButton);
  }

  revealSolutionPanel(result.correct ? "good" : "again");
}

function revealConjugationSolution() {
  const result = globalThis.JlptN5Conjugation.gradeAnswer(
    currentLesson,
    translationInput.value
  );
  const point = conjugationPointById.get(currentLesson.conjugationPointId);
  const answerRow = document.createElement("div");
  const answer = document.createElement("p");
  const pointSection = document.createElement("section");
  const summary = document.createElement("p");
  const pointList = document.createElement("ol");
  const item = document.createElement("li");
  const ratingButton = document.createElement("button");
  const mark = document.createElement("span");
  const pattern = document.createElement("strong");
  const name = document.createElement("span");

  conjugationRatings = result.ratings;
  const stats = globalThis.JlptN5Stats.recordConjugationAttempt(
    currentLesson,
    translationInput.value,
    conjugationRatings
  );
  currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  exerciseSubmitted = true;
  translationInput.disabled = true;
  answerRow.className = "solution-answer-row";
  answer.className = "solution-answer";
  answer.lang = "ja";
  answer.append(createFuriganaContent(result.expectedAnswer, result.expectedReading));
  answerRow.append(answer);
  if (currentLesson.audio) {
    const answerSpeakButton = speakButton.cloneNode(true);

    answerSpeakButton.removeAttribute("id");
    answerSpeakButton.hidden = true;
    answerSpeakButton.className = "speak-button solution-speak-button";
    answerSpeakButton.addEventListener("click", () => {
      void speakSentence(answerSpeakButton);
    });
    answerRow.append(answerSpeakButton);
    void updateSolutionSpeech(currentLesson, answerSpeakButton, true);
  }
  pointSection.className = "solution-kana solution-conjugation";
  summary.className = "solution-kana-summary";
  summary.dataset.outcome = result.outcome;
  summary.textContent = result.correct ? t("common.correct") : t("common.referenceAnswer");
  pointList.className = "solution-kana-list solution-conjugation-list";
  ratingButton.type = "button";
  ratingButton.className = "solution-kana-item solution-conjugation-item";
  ratingButton.dataset.resultRating = "conjugation";
  mark.className = "solution-kana-mark";
  mark.setAttribute("aria-hidden", "true");
  pattern.lang = "ja";
  pattern.textContent = point?.pattern || currentLesson.conjugationPointId;
  name.textContent = point ? `${point.name} · ${point.meaning}` : "";
  ratingButton.append(mark, pattern, name);
  updateResultRatingButton(
    ratingButton,
    point?.name || currentLesson.conjugationPointId,
    result.outcome
  );
  item.append(ratingButton);
  pointList.append(item);
  pointSection.append(summary, pointList);
  solutionElement.replaceChildren(answerRow, pointSection);
  actionButton.textContent = t("common.next");
  actionButton.disabled = false;

  revealSolutionPanel(result.outcome);
}

function updateResultRatingButton(button, partLabel, outcome) {
  const correct = outcome === "good";
  button.dataset.outcome = outcome;
  button.dataset.partLabel = partLabel;
  button.setAttribute("aria-pressed", String(correct));
  button.title = t(correct ? "exercise.markIncorrect" : "exercise.markCorrect");
  button.setAttribute("aria-label", `${t("exercise.partResult", {
    part: partLabel,
    result: t(correct ? "common.correct" : "common.incorrect")
  })}. ${button.title}`);
  button.querySelector(".solution-kana-mark").textContent = correct ? "✓" : "×";
}

function handleResultRating(event) {
  const button = event.target.closest("button[data-result-rating]");
  if (!button || !solutionElement.contains(button) || !exerciseSubmitted || resultReviewRecorded) {
    return;
  }

  const outcome = button.dataset.outcome === "good" ? "again" : "good";
  let allCorrect;

  if (button.dataset.resultRating === "counting" && countingRatings) {
    const field = button.dataset.field;
    if (!["number", "counter"].includes(field)) return;
    countingRatings[field] = outcome;
    vocabularyRating = countingRatings.counter;
    allCorrect = countingRatings.number === "good" && vocabularyRating === "good";
    globalThis.JlptN5Stats.recordVocabularyAttemptOutcome(
      currentLesson.id, currentAttemptSubmittedAt, allCorrect ? "good" : "again", { counting: countingRatings }
    );
  } else if (button.dataset.resultRating === "kana" && ["hiragana", "katakana"].includes(currentLesson.section)) {
    const part = kanaPartResults[Number(button.dataset.partIndex)];
    if (!part) return;
    part.outcome = outcome;
    const kanaApi = currentLesson.section === "katakana"
      ? globalThis.JlptN5Katakana
      : globalThis.JlptN5Hiragana;
    globalThis.JlptN5Stats.recordKanaAttemptRatings(
      currentLesson.id,
      currentAttemptSubmittedAt,
      kanaApi.createKanaRatings(kanaPartResults)
    );
    allCorrect = kanaPartResults.every((part) => part.outcome === "good");
  } else if (button.dataset.resultRating === "conjugation" && currentLesson.section === "conjugation") {
    if (!conjugationRatings.length) return;
    conjugationRatings = conjugationRatings.map((rating) => ({ ...rating, outcome }));
    globalThis.JlptN5Stats.recordConjugationAttemptRatings(
      currentLesson.id,
      currentAttemptSubmittedAt,
      conjugationRatings
    );
    allCorrect = outcome === "good";
  } else {
    return;
  }

  updateResultRatingButton(button, button.dataset.partLabel, outcome);
  showAnswerFeedback(allCorrect ? "good" : "again");
}

function recordCurrentResultReview() {
  if (resultReviewRecorded) return;

  if (["hiragana", "katakana"].includes(currentLesson.section)) {
    const kanaApi = currentLesson.section === "katakana"
      ? globalThis.JlptN5Katakana
      : globalThis.JlptN5Hiragana;
    const reviews = kanaApi.summarizeKanaRatings(kanaPartResults);
    if (!reviews.length) return;
    globalThis.JlptN5Srs.recordKanaReviews(reviews);
    currentReviewOutcomes = reviews.map(({ kana, outcome }) => ({
      kind: "kana", itemId: kana, outcome
    }));
  } else if (currentLesson.section === "conjugation" && conjugationRatings.length) {
    globalThis.JlptN5Srs.recordConjugationReviews(conjugationRatings);
    currentReviewOutcomes = conjugationRatings.map(({ conjugationPointId, outcome }) => ({
      kind: "conjugation", itemId: conjugationPointId, outcome
    }));
  } else {
    return;
  }

  resultReviewRecorded = true;
  for (const button of solutionElement.querySelectorAll("button[data-result-rating]")) {
    button.disabled = true;
  }
}

function createVocabularyExampleElement(example) {
  const section = document.createElement("section");
  const label = document.createElement("p");
  const japanese = document.createElement("p");
  const translation = document.createElement("p");

  section.className = "vocabulary-example";
  label.className = "vocabulary-example-label";
  label.textContent = t("exercise.inContext");
  japanese.className = "vocabulary-example-japanese";
  japanese.lang = "ja";
  renderFuriganaText(japanese, example.text, example.tokens, {
    targetTokenStart: example.targetTokenStart,
    targetTokenEnd: example.targetTokenEnd,
    targetReading: example.targetReading
  });
  translation.className = "vocabulary-example-translation";
  translation.lang = getUserLocale();
  translation.textContent = example.translation;
  section.append(label, japanese, translation);
  return section;
}

function createWholeWordKanjiElement(kanji) {
  const item = document.createElement("article");
  const keyword = document.createElement("p");
  const character = document.createElement("span");

  item.className = "whole-word-kanji";
  keyword.className = "whole-word-kanji-keyword";
  character.lang = "ja";
  character.textContent = kanji.character;
  keyword.append(character, ` — ${kanji.meaning}`);
  item.append(keyword);

  if (Array.isArray(kanji.mnemonic?.components) && kanji.mnemonic.components.length > 0) {
    item.append(createKanjiComponentsElement(
      kanji.mnemonic.components,
      "whole-word-kanji-components"
    ));
  }

  if (kanji.mnemonic?.meaningStory) {
    const story = document.createElement("p");

    story.className = "whole-word-kanji-story";
    story.textContent = kanji.mnemonic.meaningStory;
    item.append(story);
  }

  return item;
}

function createWholeWordReadingElement(exercise) {
  const specialReading = exercise?.wholeWordReading;

  if (!specialReading?.meaningStory || !specialReading?.readingStory) {
    return undefined;
  }

  const card = document.createElement("section");
  const heading = document.createElement("h3");
  const category = document.createElement("span");
  const keyword = document.createElement("p");
  const word = document.createElement("span");
  const explanation = document.createElement("p");
  const compositionHeading = document.createElement("h4");
  const composition = document.createElement("div");
  const meaningStory = document.createElement("p");
  const readingStory = document.createElement("p");
  const meaningLabel = document.createElement("strong");
  const readingLabel = document.createElement("strong");

  card.className = "kanji-mnemonic whole-word-reading";
  card.lang = getUserLocale();
  heading.className = "kanji-mnemonic-heading whole-word-reading-heading";
  heading.textContent = t("exercise.wholeWordReading");
  category.className = "whole-word-reading-category";
  const categoryKey = `exercise.readingCategory.${specialReading.category}`;
  const categoryLabel = t(categoryKey);

  category.textContent = categoryLabel === categoryKey
    ? specialReading.category
    : categoryLabel;
  heading.setAttribute(
    "aria-label",
    `${t("exercise.wholeWordReading")}: ${category.textContent}`
  );
  heading.append(category);
  keyword.className = "kanji-mnemonic-keyword whole-word-reading-keyword";
  word.lang = "ja";
  word.textContent = `${exercise.term}（${specialReading.reading}）`;
  keyword.append(word, ` — ${exercise.meaning}`);
  explanation.className = "whole-word-reading-explanation";
  explanation.textContent = t("exercise.wholeWordReadingExplanation", {
    reading: specialReading.reading,
    term: exercise.term
  });
  compositionHeading.className = "whole-word-reading-subheading";
  compositionHeading.textContent = t("exercise.wordComposition");
  composition.className = "whole-word-kanji-list";

  for (const kanji of specialReading.kanji || []) {
    composition.append(createWholeWordKanjiElement(kanji));
  }

  meaningStory.className = "kanji-mnemonic-story whole-word-reading-story";
  meaningLabel.textContent = `${t("exercise.wordMeaningMnemonic")} `;
  meaningStory.append(meaningLabel, specialReading.meaningStory);
  readingStory.className = "kanji-mnemonic-reading whole-word-reading-story";
  readingLabel.textContent = `${t("exercise.wordReadingMnemonic")} `;
  readingStory.append(readingLabel, specialReading.readingStory);
  card.append(heading, keyword, explanation);

  if (composition.childElementCount > 0) {
    card.append(compositionHeading, composition);
  }

  card.append(meaningStory, readingStory);
  return card;
}

function createKanjiComponentsElement(componentEntries, extraClass = "") {
  const components = document.createElement("ul");

  components.className = ["kanji-mnemonic-components", extraClass]
    .filter(Boolean)
    .join(" ");
  components.setAttribute("aria-label", t("exercise.components"));

  for (const component of componentEntries) {
    const item = document.createElement("li");
    const symbol = document.createElement("span");
    const meaning = document.createElement("span");

    symbol.className = "kanji-mnemonic-component-symbol";
    symbol.lang = "ja";
    symbol.textContent = component.symbol;
    meaning.textContent = component.meaning;
    item.append(symbol, meaning);
    components.append(item);
  }

  return components;
}

function showExtraPracticeNote() {
  if (!currentLesson.practiceOnly) return;
  const note = document.createElement("p");
  note.className = "counter-note";
  note.textContent = t("counters.extra");
  solutionElement.append(note);
}

function revealCountingSolution(result) {
  const { quantity, meaning } = currentLesson;
  countingRatings = result.counting;
  vocabularyRating = countingRatings.counter;
  counterRange.disabled = counterUnit.disabled = true;
  const solution = document.createElement("div");
  solution.className = "counter-solution";
  const written = document.createElement("strong");
  written.lang = "ja";
  written.textContent = quantity.written;
  const kana = document.createElement("span");
  kana.lang = "ja";
  kana.textContent = result.form.reading;
  const translation = document.createElement("span");
  translation.textContent = meaning;
  solution.append(written, kana, translation);
  const summary = document.createElement("p");
  summary.className = "solution-kana-summary";
  const parts = document.createElement("div");
  parts.className = "counter-results";
  const { stem, ending } = result.form;
  for (const [field, text, sound] of [
    ["number", quantity.value.toLocaleString(getUserLocale()), ending ? stem : ""],
    ["counter", currentLesson.term, ending]
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "solution-kana-item";
    button.dataset.resultRating = "counting";
    button.dataset.field = field;
    const mark = document.createElement("span");
    mark.className = "solution-kana-mark";
    mark.setAttribute("aria-hidden", "true");
    const value = document.createElement("strong");
    value.textContent = sound || text;
    if (sound || field === "counter") value.lang = "ja";
    const label = document.createElement("span");
    label.textContent = t("counters." + field) + (sound ? " · " + text : "");
    button.append(mark, value, label);
    updateResultRatingButton(button, label.textContent + " " + value.textContent, countingRatings[field]);
    parts.append(button);
  }
  solutionElement.replaceChildren(solution, summary, parts);
  showExtraPracticeNote();
  actionButton.textContent = t("common.next");
  actionButton.disabled = false;
  revealSolutionPanel(result.outcome);
}

function revealVocabularySolution() {
  const result = globalThis.JlptN5Vocabulary.gradeAnswer(
    currentLesson,
    translationInput.value
  );
  const answerRow = document.createElement("div");
  const answer = document.createElement("p");
  const summary = document.createElement("p");
  const ratingControl = document.createElement("div");
  let solutionSpeakButton = speakButton;
  const isEnglishToJapanese = currentLesson.direction ===
    globalThis.JlptN5Vocabulary.directions.englishToJapanese;

  const stats = globalThis.JlptN5Stats.recordVocabularyAttempt(
    currentLesson,
    translationInput.value,
    result.outcome,
    { counting: result.counting }
  );
  currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  exerciseSubmitted = true;
  translationInput.disabled = true;
  if (!counterSession) counterMode.hidden = true;
  if (result.counting) return revealCountingSolution(result);
  answerRow.className = "solution-answer-row";
  answer.className = "solution-answer";
  answer.lang = isEnglishToJapanese ? "ja" : getUserLocale();
  answer.textContent = result.expectedAnswer;

  if (
    isEnglishToJapanese &&
    currentLesson.reading &&
    currentLesson.reading !== currentLesson.term
  ) {
    const reading = document.createElement("span");

    reading.className = "vocabulary-solution-reading";
    reading.lang = "ja";
    reading.textContent = getVocabularyReadingLabel(currentLesson);
    answer.append(reading);
  }

  answerRow.append(answer);

  if (isEnglishToJapanese && currentLesson.audio) {
    const answerSpeakButton = speakButton.cloneNode(true);

    answerSpeakButton.removeAttribute("id");
    answerSpeakButton.hidden = false;
    answerSpeakButton.className = "speak-button solution-speak-button";
    answerSpeakButton.addEventListener("click", () => {
      void speakSentence(answerSpeakButton);
    });
    answerRow.append(answerSpeakButton);
    solutionSpeakButton = answerSpeakButton;
  }

  if (currentLesson.audio) {
    void updateSolutionSpeech(currentLesson, solutionSpeakButton);
  }

  summary.className = "solution-kana-summary solution-vocabulary-summary";
  summary.dataset.outcome = result.outcome;
  summary.textContent = result.correct ? t("common.correct") : t("common.referenceAnswer");
  ratingControl.className = "solution-grammar-rating solution-vocabulary-rating";
  ratingControl.setAttribute("role", "group");
  ratingControl.setAttribute(
    "aria-label",
    t("exercise.selfAssessment", { name: currentLesson.term })
  );

  for (const [outcome, label] of [
    ["again", t("exercise.again")],
    ["good", t("exercise.good")]
  ]) {
    const ratingButton = document.createElement("button");

    ratingButton.type = "button";
    ratingButton.lang = getUserLocale();
    ratingButton.dataset.vocabularyRating = outcome;
    ratingButton.setAttribute("aria-pressed", "false");
    ratingButton.textContent = label;
    ratingControl.append(ratingButton);
  }

  const wholeWordReading = createWholeWordReadingElement(currentLesson);

  solutionElement.replaceChildren(
    answerRow,
    summary,
    ratingControl,
    ...(wholeWordReading ? [wholeWordReading] : []),
    createVocabularyExampleElement(currentLesson.example)
  );
  showExtraPracticeNote();
  selectVocabularyRating(result.outcome, false);
  actionButton.textContent = t("common.next");
  actionButton.disabled = false;

  revealSolutionPanel(result.outcome);
}

function selectVocabularyRating(outcome, persist = true) {
  const ratingControl = solutionElement.querySelector(".solution-vocabulary-rating");

  if (!ratingControl || !["again", "good"].includes(outcome)) {
    return;
  }

  vocabularyRating = outcome;

  for (const button of ratingControl.querySelectorAll("button[data-vocabulary-rating]")) {
    button.setAttribute("aria-pressed", String(button.dataset.vocabularyRating === outcome));
  }

  const summary = solutionElement.querySelector(".solution-vocabulary-summary");

  if (summary) {
    summary.dataset.outcome = outcome;
    summary.textContent = outcome === "good"
      ? t("common.correct")
      : t("common.referenceAnswer");
  }

  if (persist && currentAttemptSubmittedAt) {
    globalThis.JlptN5Stats.recordVocabularyAttemptOutcome(
      currentLesson.id,
      currentAttemptSubmittedAt,
      outcome
    );
  }
  if (persist) showAnswerFeedback(outcome);
}

function handleVocabularyRating(event) {
  const ratingButton = event.target.closest("button[data-vocabulary-rating]");

  if (!ratingButton || !solutionElement.contains(ratingButton)) {
    return;
  }

  selectVocabularyRating(ratingButton.dataset.vocabularyRating);
}

function recordCurrentVocabularyReview() {
  if (currentLesson.practiceOnly || !["again", "good"].includes(vocabularyRating)) {
    return;
  }

  globalThis.JlptN5Srs.recordVocabularyReviews([{
    vocabularyId: currentLesson.vocabularyId,
    outcome: vocabularyRating
  }]);
  // A drill can target the same card that is waiting behind it.
  if (counterSession?.lesson?.vocabularyId === currentLesson.vocabularyId) {
    counterSession.lesson.practiceOnly = true;
  }
  currentReviewOutcomes = [{
    kind: "vocabulary",
    itemId: currentLesson.vocabularyId,
    outcome: vocabularyRating
  }];
  // Counting history stores both scores and overall correctness. Only the
  // counter score belongs to the existing vocabulary card.
  if (countingRatings) return;
  globalThis.JlptN5Stats.recordVocabularyAttemptOutcome(
    currentLesson.id,
    currentAttemptSubmittedAt,
    vocabularyRating
  );
}

function createVocabularySpeechButton(entry) {
  if (!entry.audio) {
    return undefined;
  }

  const lesson = currentLesson;
  const requestId = lessonRequestId;
  const button = speakButton.cloneNode(true);
  const isCurrent = () => currentLesson === lesson && requestId === lessonRequestId;

  button.removeAttribute("id");
  button.className = "speak-button solution-speak-button kanji-anchor-speak-button";
  button.dataset.speechTerm = entry.term;
  button.hidden = true;
  setSpeakButtonState("checking", button);
  void getSpeechAvailability(entry.audio).then((available) => {
    if (!isCurrent()) return;
    button.hidden = !available;
    setSpeakButtonState(available ? "ready" : "unavailable", button);
  });
  button.addEventListener("click", async () => {
    if (!isCurrent()) return;
    const playbackRequestId = ++speechPlaybackRequestId;
    autoPlayedLesson = lesson;
    setSpeakButtonState("loading", button);

    try {
      await playSpeechAudio(new Audio(new URL(entry.audio, document.baseURI).href));
      if (isCurrent()) setSpeakButtonState("ready", button);
    } catch (error) {
      if (!isCurrent()) return;
      if (playbackRequestId !== speechPlaybackRequestId) {
        setSpeakButtonState("ready", button);
        return;
      }
      globalThis.JlptN5Feedback.setSpeechActive(false);
      console.error(error);
      setSpeakButtonState("error", button);
    }
  });

  return button;
}

function createKanjiMnemonicElement(mnemonic, character, kanjiMeaning) {
  if (
    !mnemonic ||
    !Array.isArray(mnemonic.components) ||
    mnemonic.components.length === 0 ||
    !mnemonic.meaningStory
  ) {
    return undefined;
  }

  const card = document.createElement("section");
  const heading = document.createElement("h3");
  const keyword = document.createElement("p");
  const target = document.createElement("span");
  const meaningStory = document.createElement("p");

  card.className = "kanji-mnemonic";
  card.lang = getUserLocale();
  heading.className = "kanji-mnemonic-heading";
  heading.textContent = t("exercise.memoryAid");
  keyword.className = "kanji-mnemonic-keyword";
  target.lang = "ja";
  target.textContent = character;
  keyword.append(target, ` — ${kanjiMeaning}`);
  meaningStory.className = "kanji-mnemonic-story";
  meaningStory.textContent = mnemonic.meaningStory;
  card.append(
    heading,
    keyword,
    createKanjiComponentsElement(mnemonic.components),
    meaningStory
  );

  for (const readingMnemonic of mnemonic.readings || []) {
    const readingStory = document.createElement("p");
    const label = document.createElement("strong");
    const reading = document.createElement("span");

    readingStory.className = "kanji-mnemonic-reading";
    label.textContent = `${t("exercise.readingMnemonic")} `;
    reading.lang = "ja";
    reading.textContent = readingMnemonic.reading;
    readingStory.append(label, reading, ` — ${readingMnemonic.story}`);
    card.append(readingStory);

    if (readingMnemonic.anchor?.term && readingMnemonic.anchor?.reading) {
      const anchor = document.createElement("p");
      const anchorLabel = document.createElement("strong");
      const word = document.createElement("span");

      anchor.className = "kanji-mnemonic-anchor";
      anchorLabel.textContent = `${t("exercise.anchorWord")} `;
      word.lang = "ja";
      word.textContent = `${readingMnemonic.anchor.term}（${readingMnemonic.anchor.reading}）`;
      anchor.append(anchorLabel, word);

      const sampleButton = createVocabularySpeechButton(readingMnemonic.anchor);

      if (sampleButton) anchor.append(sampleButton);

      if (readingMnemonic.anchor.meaning) {
        anchor.append(` — ${readingMnemonic.anchor.meaning}`);
      }

      card.append(anchor);
    }
  }

  return card;
}

function revealKanjiSolution() {
  const submittedAnswer = isKanjiChoiceExercise(currentLesson)
    ? selectedKanjiAnswer || ""
    : translationInput.value;
  const result = globalThis.JlptN5Kanji.gradeAnswer(
    currentLesson,
    submittedAnswer
  );
  const answerRow = document.createElement("div");
  const answer = document.createElement("p");
  const term = document.createElement("span");
  const reading = document.createElement("span");
  const meaning = document.createElement("span");
  const summary = document.createElement("p");
  const ratingControl = document.createElement("div");
  let solutionSpeakButton = speakButton;
  const stats = globalThis.JlptN5Stats.recordKanjiAttempt(
    currentLesson,
    submittedAnswer,
    result.outcome
  );

  currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  exerciseSubmitted = true;
  translationInput.disabled = true;

  if (isKanjiChoiceExercise(currentLesson)) {
    kanjiChoiceGrid.dataset.submitted = "true";

    for (const button of kanjiChoiceGrid.querySelectorAll("button[data-kanji-choice]")) {
      button.disabled = true;
    }
  }

  answerRow.className = "solution-answer-row";
  answer.className = "solution-answer solution-kanji-answer";
  answer.lang = "ja";
  term.className = "kanji-solution-term";

  for (const character of currentLesson.term) {
    if (
      !isWholeWordVocabularyExercise(currentLesson) &&
      character === currentLesson.character
    ) {
      const target = document.createElement("strong");

      target.className = "kanji-solution-target";
      target.textContent = character;
      term.append(target);
    } else {
      term.append(character);
    }
  }

  reading.className = "vocabulary-solution-reading";
  reading.textContent = currentLesson.reading;
  meaning.className = "kanji-solution-meaning";
  meaning.lang = getUserLocale();
  meaning.textContent = currentLesson.meaning;
  answer.append(term, reading, meaning);
  answerRow.append(answer);

  if (currentLesson.audio) {
    const answerSpeakButton = speakButton.cloneNode(true);

    answerSpeakButton.removeAttribute("id");
    answerSpeakButton.hidden = false;
    answerSpeakButton.className = "speak-button solution-speak-button";
    answerSpeakButton.addEventListener("click", () => {
      void speakSentence(answerSpeakButton);
    });
    answerRow.append(answerSpeakButton);
    solutionSpeakButton = answerSpeakButton;
    void updateSolutionSpeech(currentLesson, solutionSpeakButton);
  }

  summary.className = "solution-kana-summary solution-vocabulary-summary solution-kanji-summary";
  summary.dataset.outcome = result.outcome;
  summary.textContent = result.correct ? t("common.correct") : t("common.referenceAnswer");
  ratingControl.className = "solution-grammar-rating solution-vocabulary-rating solution-kanji-rating";
  ratingControl.setAttribute("role", "group");
  ratingControl.setAttribute(
    "aria-label",
    t("exercise.selfAssessment", {
      name: isWholeWordVocabularyExercise(currentLesson)
        ? currentLesson.term
        : currentLesson.character
    })
  );

  for (const [outcome, label] of [
    ["again", t("exercise.again")],
    ["good", t("exercise.good")]
  ]) {
    const ratingButton = document.createElement("button");

    ratingButton.type = "button";
    ratingButton.lang = getUserLocale();
    ratingButton.dataset.kanjiRating = outcome;
    ratingButton.setAttribute("aria-pressed", "false");
    ratingButton.textContent = label;
    ratingControl.append(ratingButton);
  }

  const mnemonic = currentLesson.wholeWordReading
    ? createWholeWordReadingElement(currentLesson)
    : createKanjiMnemonicElement(
      currentLesson.mnemonic,
      currentLesson.character,
      currentLesson.kanjiMeaning
    );

  solutionElement.replaceChildren(
    answerRow,
    summary,
    ratingControl,
    ...(mnemonic ? [mnemonic] : []),
    createVocabularyExampleElement(currentLesson.example)
  );
  selectKanjiRating(result.outcome, false);
  actionButton.textContent = t("common.next");
  actionButton.disabled = false;

  if (isKanjiChoiceExercise(currentLesson)) {
    actionButton.focus({ preventScroll: true });
  }

  revealSolutionPanel(result.outcome);
}

function selectKanjiRating(outcome, persist = true) {
  const ratingControl = solutionElement.querySelector(".solution-kanji-rating");

  if (!ratingControl || !["again", "good"].includes(outcome)) {
    return;
  }

  kanjiRating = outcome;

  for (const button of ratingControl.querySelectorAll("button[data-kanji-rating]")) {
    button.setAttribute("aria-pressed", String(button.dataset.kanjiRating === outcome));
  }

  const summary = solutionElement.querySelector(".solution-kanji-summary");

  if (summary) {
    summary.dataset.outcome = outcome;
    summary.textContent = outcome === "good"
      ? t("common.correct")
      : t("common.referenceAnswer");
  }

  if (persist && currentAttemptSubmittedAt) {
    globalThis.JlptN5Stats.recordKanjiAttemptOutcome(
      currentLesson.id,
      currentAttemptSubmittedAt,
      outcome
    );
  }
  if (persist) showAnswerFeedback(outcome);
}

function handleKanjiRating(event) {
  const ratingButton = event.target.closest("button[data-kanji-rating]");

  if (!ratingButton || !solutionElement.contains(ratingButton)) {
    return;
  }

  selectKanjiRating(ratingButton.dataset.kanjiRating);
}

function recordCurrentKanjiReview() {
  if (!["again", "good"].includes(kanjiRating)) {
    return;
  }

  if (isWholeWordVocabularyExercise(currentLesson)) {
    globalThis.JlptN5Srs.recordVocabularyReviews([{
      vocabularyId: currentLesson.vocabularyId,
      outcome: kanjiRating
    }]);
    currentReviewOutcomes = [{
      kind: "vocabulary",
      itemId: currentLesson.vocabularyId,
      outcome: kanjiRating
    }];
    globalThis.JlptN5Stats.recordKanjiAttemptOutcome(
      currentLesson.id,
      currentAttemptSubmittedAt,
      kanjiRating
    );
    return;
  }

  globalThis.JlptN5Srs.recordKanjiReviews([{
    kanjiId: currentLesson.kanjiId,
    outcome: kanjiRating
  }]);
  currentReviewOutcomes = [{
    kind: "kanji",
    itemId: currentLesson.kanjiId,
    outcome: kanjiRating
  }];
  globalThis.JlptN5Stats.recordKanjiAttemptOutcome(
    currentLesson.id,
    currentAttemptSubmittedAt,
    kanjiRating
  );

  const positiveVocabularyRating = globalThis.JlptN5Kanji.createPositiveVocabularyRating(
    currentLesson,
    kanjiRating
  );

  if (
    positiveVocabularyRating &&
    globalThis.JlptN5Srs.filterNewOrDueVocabulary([
      positiveVocabularyRating.vocabularyId
    ]).length > 0
  ) {
    globalThis.JlptN5Srs.recordVocabularyReviews([positiveVocabularyRating]);
    currentReviewOutcomes.push({
      kind: "vocabulary",
      itemId: positiveVocabularyRating.vocabularyId,
      outcome: positiveVocabularyRating.outcome
    });
  }
}

function revealSolution() {
  const isProduction = getExerciseType(currentLesson) === "production";

  contextualVocabularyReviewIds = isProduction
    ? globalThis.JlptN5Vocabulary.findContextualVocabularyIds({
      tokens: currentLesson.tokens,
      answer: translationInput.value,
      vocabulary: vocabularyById,
      excludedVocabularyIds: revealedVocabularyIds
    })
    : globalThis.JlptN5Vocabulary.findRecognizedVocabularyIds({
      tokens: currentLesson.tokens,
      answer: translationInput.value,
      referenceTranslations: currentLesson.referenceTranslations,
      vocabulary: vocabularyById,
      acceptedLocales: getAcceptedTranslationLocales(),
      excludedVocabularyIds: revealedVocabularyIds
    });
  if (currentLesson.source === "ai") {
    translationInput.disabled = true;
  } else {
    aiMode.hidden = true;
    const stats = globalThis.JlptN5Stats.recordExerciseAttempt(
      currentLesson,
      translationInput.value
    );
    currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  }
  exerciseSubmitted = true;
  const answer = document.createElement("p");
  const answerRow = document.createElement("div");
  const grammarSection = document.createElement("section");
  const grammarList = document.createElement("ul");
  const autoCorrectEnabled = settings.aiAutoCorrect && openAiApiKey;
  const autoCorrectStatus = autoCorrectEnabled ? document.createElement("p") : undefined;

  answer.className = "solution-answer";
  answer.lang = isProduction ? "ja" : getUserLocale();

  if (isProduction) {
    renderFuriganaText(answer, currentLesson.solution, currentLesson.tokens, { adaptiveFurigana: true });
  } else {
    answer.textContent = currentLesson.solution;
  }

  answerRow.className = "solution-answer-row";
  answerRow.append(answer);

  if (isProduction && currentLesson.audio) {
    const answerSpeakButton = speakButton.cloneNode(true);

    answerSpeakButton.removeAttribute("id");
    answerSpeakButton.hidden = false;
    answerSpeakButton.className = "speak-button solution-speak-button";
    answerSpeakButton.addEventListener("click", () => {
      void speakSentence(answerSpeakButton);
    });
    answerRow.append(answerSpeakButton);
    void updateSpeechAvailability(currentLesson, answerSpeakButton, false);
  }
  grammarSection.className = "solution-grammar";
  const summary = document.createElement("p");
  summary.className = "solution-kana-summary solution-grammar-summary";
  summary.hidden = true;
  grammarSection.append(summary);
  grammarList.className = "solution-grammar-list";

  if (autoCorrectStatus) {
    autoCorrectStatus.className = "solution-autocorrect-status";
    autoCorrectStatus.lang = getUserLocale();
    autoCorrectStatus.dataset.state = "loading";
    autoCorrectStatus.textContent = t("autocorrect.checking");
  }

  for (const grammarPointId of currentLesson.grammarPointIds) {
    const grammarPoint = grammarPointById.get(grammarPointId);

    if (!grammarPoint) {
      continue;
    }

    const item = document.createElement("li");
    const pattern = document.createElement("span");
    const description = document.createElement("span");
    const name = document.createElement("strong");
    const meaning = document.createElement("span");
    const ratingControl = document.createElement("div");

    item.className = "solution-grammar-item";
    pattern.className = "solution-grammar-pattern";
    pattern.lang = "ja";
    pattern.textContent = grammarPoint.pattern;
    if (currentLesson.source === "ai") {
      const { fragment: expression } = currentLesson.grammarHighlights.find(
        (range) => range.grammarPointId === grammarPointId
      );
      const fragment = document.createElement("span");
      fragment.className = "ai-grammar-fragment";
      fragment.textContent = expression;
      pattern.append(fragment);
    }
    description.className = "solution-grammar-description";
    name.className = "solution-grammar-name";
    name.textContent = grammarPoint.name;
    meaning.className = "solution-grammar-meaning";
    meaning.textContent = grammarPoint.meaning;
    ratingControl.className = "solution-grammar-rating";
    ratingControl.dataset.grammarPointId = grammarPointId;
    ratingControl.setAttribute("role", "group");
    ratingControl.setAttribute(
      "aria-label",
      t("exercise.selfAssessment", { name: grammarPoint.name })
    );

    for (const [outcome, label] of [
      ["again", t("exercise.again")],
      ["good", t("exercise.good")]
    ]) {
      const ratingButton = document.createElement("button");

      ratingButton.type = "button";
      ratingButton.lang = getUserLocale();
      ratingButton.dataset.grammarRating = outcome;
      ratingButton.setAttribute("aria-pressed", "false");
      ratingButton.textContent = label;
      ratingControl.append(ratingButton);
    }

    description.append(name, meaning);
    item.append(pattern, description, ratingControl);
    grammarList.append(item);
  }

  if (autoCorrectStatus) {
    grammarSection.append(autoCorrectStatus);
  }

  grammarSection.append(grammarList);
  solutionElement.replaceChildren(answerRow, grammarSection);
  actionButton.textContent = t("common.next");
  actionButton.disabled = true;

  revealSolutionPanel();

  if (autoCorrectEnabled) {
    void autoCorrectGrammarRatings();
  }
}

function updateGrammarRatingSummary() {
  const ratedCount = grammarRatings.size;
  const totalCount = currentLesson.grammarPointIds.length;
  actionButton.disabled = ratedCount !== totalCount;
  if (ratedCount === totalCount && totalCount > 0) {
    showAnswerFeedback([...grammarRatings.values()].every((outcome) => outcome === "good")
      ? "good"
      : "again");
  }
}

function selectGrammarRating(grammarPointId, outcome, updateSummary = true) {
  const ratingControl = [...solutionElement.querySelectorAll(".solution-grammar-rating")]
    .find((control) => control.dataset.grammarPointId === grammarPointId);

  if (!ratingControl || !["again", "good"].includes(outcome)) {
    return;
  }

  grammarRatings.set(grammarPointId, outcome);

  for (const button of ratingControl.querySelectorAll("button[data-grammar-rating]")) {
    button.setAttribute("aria-pressed", String(button.dataset.grammarRating === outcome));
  }

  if (updateSummary) {
    updateGrammarRatingSummary();
  }
}

async function autoCorrectGrammarRatings() {
  const lesson = currentLesson;
  const controller = new AbortController();
  const status = solutionElement.querySelector(".solution-autocorrect-status");
  const grammarPoints = lesson.grammarPointIds
    .map((grammarPointId) => grammarPointById.get(grammarPointId))
    .filter(Boolean);

  cancelAutoCorrect();
  autoCorrectController = controller;

  try {
    const ratings = await globalThis.JlptN5AutoCorrect.assessGrammarPoints({
      apiKey: openAiApiKey,
      lesson,
      grammarPoints,
      userAnswer: translationInput.value,
      locale: getUserLocale(),
      acceptedLocales: getAcceptedTranslationLocales(),
      signal: controller.signal
    });

    if (controller.signal.aborted || currentLesson !== lesson || !exerciseSubmitted) {
      return;
    }

    for (const { grammarPointId, outcome } of ratings) {
      if (!grammarRatings.has(grammarPointId)) {
        selectGrammarRating(grammarPointId, outcome, false);
      }
    }

    updateGrammarRatingSummary();
    status.dataset.state = "success";
    status.textContent = t("autocorrect.done");
  } catch (error) {
    if (error.name === "AbortError" || controller.signal.aborted) {
      return;
    }

    console.warn(error);
    status.dataset.state = "error";
    if (error.status === 401) {
      status.textContent = t("autocorrect.badKey");
    } else if (error.code === "max_output_tokens") {
      status.textContent = t("autocorrect.limit");
    } else {
      status.textContent = t("autocorrect.failed");
    }
  } finally {
    if (autoCorrectController === controller) {
      autoCorrectController = undefined;
    }
  }
}

function handleGrammarRating(event) {
  const ratingButton = event.target.closest("button[data-grammar-rating]");

  if (!ratingButton || !solutionElement.contains(ratingButton)) {
    return;
  }

  const ratingControl = ratingButton.closest(".solution-grammar-rating");

  selectGrammarRating(
    ratingControl.dataset.grammarPointId,
    ratingButton.dataset.grammarRating
  );
}

function recordCurrentGrammarReviews() {
  if (currentLesson.source === "ai") {
    globalThis.JlptN5Stats.recordExerciseEncounter(currentLesson);
    const stats = globalThis.JlptN5Stats.recordExerciseAttempt(currentLesson, translationInput.value);
    currentAttemptSubmittedAt = stats.exerciseHistory.at(-1)?.submittedAt;
  }
  const reviews = currentLesson.grammarPointIds.map((grammarPointId) => ({
    grammarPointId,
    outcome: grammarRatings.get(grammarPointId)
  }));

  globalThis.JlptN5Srs.recordReviews(reviews);
  currentReviewOutcomes = reviews.map(({ grammarPointId, outcome }) => ({
    kind: "grammar",
    itemId: grammarPointId,
    outcome
  }));
  globalThis.JlptN5Stats.recordExerciseGrammarRatings(
    currentLesson.id,
    currentAttemptSubmittedAt,
    reviews
  );

  const vocabularyIds = globalThis.JlptN5Srs.filterNewOrDueVocabulary(
    contextualVocabularyReviewIds
  );

  globalThis.JlptN5Srs.recordVocabularyReviews(vocabularyIds.map((vocabularyId) => ({
    vocabularyId,
    outcome: "good"
  })));
  currentReviewOutcomes.push(...vocabularyIds.map((vocabularyId) => ({
    kind: "vocabulary",
    itemId: vocabularyId,
    outcome: "good"
  })));
}

function advanceToNextExercise() {
  completeCurrentReviewExercise();
  void showNextExercise();
}

function handleAction() {
  if (aiDialog.open || aiRequest) return;
  if (currentLesson.section === "review") {
    return;
  }

  if (!exerciseSubmitted) {
    commitPendingKanaInput();
  }

  if (currentLesson.section === "conjugation") {
    if (exerciseSubmitted) {
      recordCurrentResultReview();
      advanceToNextExercise();
    } else {
      revealConjugationSolution();
    }
    return;
  }

  if (currentLesson.section === "vocabulary") {
    if (exerciseSubmitted) {
      recordCurrentVocabularyReview();
      advanceToNextExercise();
    } else {
      revealVocabularySolution();
    }
    return;
  }

  if (currentLesson.section === "kanji") {
    if (exerciseSubmitted) {
      recordCurrentKanjiReview();
      advanceToNextExercise();
    } else {
      revealKanjiSolution();
    }
    return;
  }

  if (["hiragana", "katakana"].includes(currentLesson.section)) {
    if (exerciseSubmitted) {
      recordCurrentResultReview();
      advanceToNextExercise();
    } else {
      revealKanaSolution();
    }
    return;
  }

  if (exerciseSubmitted) {
    if (currentLesson.source === "ai") {
      if (resultReviewRecorded || grammarRatings.size !== currentLesson.grammarPointIds.length) return;
      resultReviewRecorded = true;
      actionButton.disabled = true;
      cancelAutoCorrect();
      recordCurrentGrammarReviews();
      void requestAiLesson();
      return;
    }
    recordCurrentGrammarReviews();
    advanceToNextExercise();
    return;
  }

  revealSolution();
}

function handleTranslationInputKeydown(event) {
  if (event.key !== "Enter" || event.isComposing) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  actionButton.click();
}

function handleResultKeydown(event) {
  if (aiRequest) {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelAiPrompt();
    }
    return;
  }
  if (currentStudySection === "reading" || aiDialog.open ||
      event.target === aiMode || event.target === aiAnother || event.target === counterMode) return;
  const canSubmitKanjiChoice = !exerciseSubmitted &&
    isKanjiChoiceExercise(currentLesson) && Boolean(selectedKanjiAnswer);

  if (
    event.key !== "Enter" ||
    event.isComposing ||
    (!exerciseSubmitted && !canSubmitKanjiChoice) ||
    actionButton.hidden ||
    actionButton.disabled ||
    settingsDialog.open ||
    activityDialog.open ||
    !profileMenu.hidden ||
    event.target === actionButton ||
    event.target.closest("button[data-result-rating]")
  ) {
    return;
  }

  event.preventDefault();
  actionButton.click();
}

function setSpeakButtonState(state, button = speakButton) {
  const isLoading = state === "loading";
  const isChecking = state === "checking";
  const isUnavailable = state === "unavailable";
  const hasError = state === "error";
  let label = t("speech.play");

  if (isUnavailable) {
    label = t("speech.unavailable");
  } else if (hasError) {
    label = t("speech.retry");
  } else if (isLoading) {
    label = t("speech.loading");
  } else if (isChecking) {
    label = t("speech.checking");
  }

  if (button.dataset.speechTerm) label = `${label} — ${button.dataset.speechTerm}`;

  button.disabled = isLoading || isChecking || isUnavailable;
  button.classList.toggle("is-loading", isLoading);
  button.classList.toggle("no-audio", isUnavailable);
  button.classList.toggle("has-error", hasError);
  button.setAttribute("aria-busy", String(isLoading || isChecking));
  button.setAttribute("aria-label", label);
  button.title = label;
}

async function loadSpeechAudio() {
  const lesson = currentLesson;
  const requestId = lessonRequestId;
  if (globalThis.JlptN5Native?.isNative) {
    return new Audio(new URL(lesson.audio, document.baseURI).href);
  }

  const response = await fetch(lesson.audio);

  if (!response.ok) {
    throw new Error("Speech could not be loaded.");
  }

  const audioBlob = await response.blob();
  if (currentLesson !== lesson || requestId !== lessonRequestId) {
    throw new DOMException("The exercise changed before audio loaded.", "AbortError");
  }
  speechAudioUrl = URL.createObjectURL(audioBlob);
  return new Audio(speechAudioUrl);
}

async function playSpeechAudio(audio) {
  activeAudio?.pause();
  activeAudio = audio;
  globalThis.JlptN5Feedback.setSpeechActive(true);
  const releaseFeedbackAudio = () => {
    if (activeAudio === audio) globalThis.JlptN5Feedback.setSpeechActive(false);
  };
  audio.onended = releaseFeedbackAudio;
  audio.onpause = releaseFeedbackAudio;
  audio.onerror = releaseFeedbackAudio;
  audio.currentTime = 0;
  await audio.play();
}

async function speakSentence(button = speakButton) {
  if (!speechAvailable) {
    return;
  }

  const lesson = currentLesson;
  const requestId = lessonRequestId;
  const playbackRequestId = ++speechPlaybackRequestId;
  setSpeakButtonState("loading", button);
  globalThis.JlptN5Feedback.setSpeechActive(true);

  try {
    speechAudioPromise ||= loadSpeechAudio().catch((error) => {
      if (currentLesson === lesson && requestId === lessonRequestId) {
        speechAudioPromise = undefined;
      }
      throw error;
    });

    const audio = await speechAudioPromise;
    if (currentLesson !== lesson || requestId !== lessonRequestId) return;
    if (playbackRequestId !== speechPlaybackRequestId) {
      setSpeakButtonState("ready", button);
      return;
    }
    await playSpeechAudio(audio);
    if (currentLesson !== lesson || requestId !== lessonRequestId) return;
    setSpeakButtonState("ready", button);
  } catch (error) {
    if (currentLesson !== lesson || requestId !== lessonRequestId) return;
    if (playbackRequestId !== speechPlaybackRequestId) {
      setSpeakButtonState("ready", button);
      return;
    }
    globalThis.JlptN5Feedback.setSpeechActive(false);
    console.error(error);
    setSpeakButtonState("error", button);
  }
}

profileMenuButton.addEventListener("click", handleProfileMenuButtonClick);
profileMenuButton.addEventListener("keydown", handleProfileMenuButtonKeydown);
profileMenu.addEventListener("keydown", handleProfileMenuKeydown);
profileMenu.addEventListener("click", handleProfileMenuClick);
profileMenuContainer.addEventListener("focusout", handleProfileMenuFocusOut);
document.addEventListener("pointerdown", handleOutsideProfileMenuClick);
document.addEventListener("click", dismissActiveToken);
document.addEventListener("keydown", handleResultKeydown);
settingsDialog.addEventListener("click", handleSettingsBackdropClick);
settingsDialog.addEventListener("close", () => profileMenuButton.focus());
settingsDialog.addEventListener("change", handleSettingChange);
aiMode.addEventListener("click", toggleAiGrammar);
counterMode.addEventListener("click", toggleCounterPractice);
counterOptions.addEventListener("change", changeCounterOptions);
aiAnother.addEventListener("click", () => { void requestAiLesson(true); });
aiStop.addEventListener("click", cancelAiPrompt);
aiCancel.addEventListener("click", cancelAiPrompt);
aiDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelAiPrompt();
});
window.addEventListener("pagehide", () => {
  if (aiDialog.open || aiRequest) cancelAiPrompt();
});
openAiApiKeyInput.addEventListener("input", handleSettingChange);
progressExportButton.addEventListener("click", exportProgress);
progressImportButton.addEventListener("click", chooseProgressImport);
progressImportInput.addEventListener("change", () => {
  void importProgress();
});
progressResetButton.addEventListener("click", () => {
  void resetProgress();
});
activityDialog.addEventListener("click", handleActivityBackdropClick);
activityDialog.addEventListener("close", () => profileMenuButton.focus());
activityDialog.querySelector(".stat-kind-control").addEventListener("click", handleStatKindClick);
statisticsContent.addEventListener("click", handleStatisticsContentClick);
historyList.addEventListener("click", handleHistoryListClick);
actionButton.addEventListener("click", handleAction);
reviewContinueButton.addEventListener("click", handleReviewContinueClick);
reviewChooseSectionButton.addEventListener("click", handleReviewChooseSectionClick);
courseStartButton.addEventListener("click", () => { void showNextExercise(); });
document.querySelector("#course-settings-button").addEventListener("click", handleStudyEmptySettingsClick);
document.querySelector("#course-review-button").addEventListener("click", () => {
  void navigateToStudySection("review");
});
document.querySelector("#review-course-button").addEventListener("click", () => {
  void navigateToStudySection("course");
});
studyEmptySettingsButton.addEventListener("click", handleStudyEmptySettingsClick);
translationInput.addEventListener("keydown", handleTranslationInputKeydown);
translationInput.addEventListener("input", handleTranslationInputResize);
kanjiChoiceGrid.addEventListener("click", handleKanjiChoiceClick);
katakanaMeaningHint.addEventListener("click", handleKatakanaMeaningHintClick);
kanjiMeaningHint.addEventListener("click", handleKanjiMeaningHintClick);
vocabularyReadingHint.addEventListener("click", handleVocabularyReadingHintClick);
bindHintHover(katakanaMeaningHint, setKatakanaMeaningHintExpanded);
bindHintHover(kanjiMeaningHint, setKanjiMeaningHintExpanded);
bindHintHover(vocabularyReadingHint, setVocabularyReadingHintExpanded);
window.addEventListener("resize", repositionVisibleTokenGlosses);
window.visualViewport?.addEventListener("resize", repositionVisibleTokenGlosses);
window.visualViewport?.addEventListener("scroll", repositionVisibleTokenGlosses);
solutionElement.addEventListener("click", handleGrammarRating);
solutionElement.addEventListener("click", handleVocabularyRating);
solutionElement.addEventListener("click", handleKanjiRating);
solutionElement.addEventListener("click", handleResultRating);
speakButton.addEventListener("click", () => {
  void speakSentence(speakButton);
});
window.addEventListener("beforeunload", resetSpeechAudio);

async function synchronizeNativeColorScheme() {
  const native = globalThis.JlptN5Native;
  const statusBar = native?.plugins?.statusBar;
  const isDark = preferredDarkColorScheme.matches;

  document.documentElement.dataset.colorScheme = isDark ? "dark" : "light";

  if (!native?.isNative || !statusBar) {
    return;
  }

  try {
    await statusBar.setStyle({ style: isDark ? "DARK" : "LIGHT" });

    if (native.platform === "android") {
      await statusBar.setBackgroundColor({
        color: isDark ? "#101412" : "#fafafa"
      });
    }
  } catch (error) {
    console.warn("The native system bar theme could not be updated.", error);
  }
}

async function configureNativeBehavior() {
  const native = globalThis.JlptN5Native;
  const app = native?.plugins?.app;

  await synchronizeNativeColorScheme();
  preferredDarkColorScheme.addEventListener("change", () => {
    void synchronizeNativeColorScheme();
  });

  if (!native?.isNative || native.platform !== "android" || !app) {
    return;
  }

  await app.addListener("backButton", async ({ canGoBack }) => {
    if (aiDialog.open || aiRequest) {
      cancelAiPrompt();
      return;
    }
    if (settingsDialog.open) {
      settingsDialog.close();
      return;
    }

    if (activityDialog.open) {
      activityDialog.close();
      return;
    }

    if (!profileMenu.hidden) {
      closeProfileMenu(true);
      return;
    }

    if (aiSession) {
      leaveAiGrammar();
      return;
    }

    if (getTokenContainer().querySelector(".token.is-touch-active")) {
      dismissActiveToken();
      return;
    }

    if (canGoBack) {
      if (await flushLearnerData()) {
        window.history.back();
      }
    } else {
      if (await flushLearnerData()) {
        await app.exitApp();
      }
    }
  });
}

async function dismissLoadingScreen() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nativeSplash = globalThis.JlptN5Native?.plugins?.splashScreen;
  const elapsedLoadingDuration = window.performance.now() - loadingStartedAt;
  const remainingDelay = Math.max(
    0,
    minimumLoadingDuration - elapsedLoadingDuration
  );

  if (remainingDelay > 0) {
    await new Promise((resolve) => window.setTimeout(resolve, remainingDelay));
  }

  document.documentElement.dataset.splashShown = "true";

  try {
    sessionStorage.setItem("chakuchaku:splash-shown", "true");
  } catch {
    // The next page can show the splash again if session storage is unavailable.
  }

  document.body.classList.remove("app-loading");

  if (nativeSplash) {
    loadingScreen.remove();

    try {
      await nativeSplash.hide({ fadeOutDuration: reduceMotion ? 0 : 220 });
    } catch (error) {
      console.warn("The native splash screen could not be hidden cleanly.", error);
    }
    return;
  }

  if (reduceMotion) {
    loadingScreen.remove();
    return;
  }

  loadingScreen.classList.add("is-hiding");
  await new Promise((resolve) => {
    const fallbackTimer = window.setTimeout(resolve, 300);

    loadingScreen.addEventListener("transitionend", () => {
      window.clearTimeout(fallbackTimer);
      resolve();
    }, { once: true });
  });
  loadingScreen.remove();
}

async function startApp() {
  try {
    await globalThis.JlptN5Storage.ready();
    settings = globalThis.JlptN5Settings.readSettings();
    await globalThis.JlptN5I18n.initialize(settings.userLanguage);
    globalThis.JlptN5I18n.applyDocument();
    initializeDataPromises();
    configureCurriculumControls(await curriculumDataPromise);
    await configureNativeBehavior();

    if (!openAiApiKey && settings.aiAutoCorrect) {
      settings = globalThis.JlptN5Settings.writeSettings({ aiAutoCorrect: false });
    }

    configureStudyNavigation();
    applySettings();

    if (settings.reviewReminder) {
      void synchronizeReviewReminder();
    }

    if (currentStudySection === "reading") {
      document.body.classList.add("reading-page");
      lessonElement.hidden = true;
      try {
        const [entriesById, kanjiEntriesById] = await Promise.all([
          vocabularyDataPromise, kanjiDataPromise
        ]);
        vocabularyById = entriesById;
        kanjiById ||= kanjiEntriesById;
        refreshAdaptiveFurigana();
        const passages = globalThis.JlptN5Reading.validatePassages(await fetchJson("data/readings.json"));
        globalThis.JlptN5ReadingView.mountLibrary({
          root: readingElement,
          passages,
          locale: getUserLocale(),
          t,
          createToken: (token) => createTokenElement(token, [], {
            animate: false, adaptiveFurigana: true
          }),
          getAudioAvailability: getSpeechAvailability,
          onSpeechActive: (active) => globalThis.JlptN5Feedback.setSpeechActive(active)
        });
      } catch (error) {
        console.error(error);
        readingElement.hidden = false;
        const title = document.createElement("h1");
        title.id = "reading-title";
        title.textContent = t("section.reading");
        const message = document.createElement("p");
        message.textContent = t("reading.loadError");
        const reload = document.createElement("button");
        reload.type = "button";
        reload.className = "reading-retry";
        reload.textContent = t("reading.reload");
        reload.addEventListener("click", () => window.location.reload());
        readingElement.replaceChildren(title, message, reload);
      }
    } else if (currentStudySection === "course") {
      await displayCourseOverview();
    } else if (currentStudySection === "review") {
      await displayInitialReviewExercise();
    } else {
      await displayInitialExercise();
    }
  } finally {
    await dismissLoadingScreen();
  }
}

void startApp();
