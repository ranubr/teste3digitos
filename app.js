/* Main application logic for 3-digits-in-noise auditory training */
document.addEventListener("DOMContentLoaded", () => {
  const TOTAL_EXERCISES = 6;
  const TOTAL_TRIALS = 25;
  const INITIAL_SNR = 10;
  const MIN_SNR = -20;
  const MAX_SNR = 20;
  const SNR_STEP = 2;
  const MAX_REPEATS = 3;
  const STORAGE_KEY = "treino_auditivo_3digitos_v2";
  const FARM_KEY = "treino_auditivo_quinta_v1";
  const DRAFT_KEY = "treino_auditivo_rascunho_v1";
  const TOTAL_DAYS = 28;
  const DEV_CLICKS_REQUIRED = 5;
  const DEV_CLICK_WINDOW_MS = 2500;

  const ANIMALS = [
    {
      id: "sheep",
      name: "ovelha",
      article: "a",
      poss: "tua",
      prepPoss: "à tua",
      objPron: "deixá-la",
      fedAdj: "alimentada",
      title: "Ganhaste uma ovelha!",
      week: 1
    },
    {
      id: "cow",
      name: "vaca",
      article: "a",
      poss: "tua",
      prepPoss: "à tua",
      objPron: "deixá-la",
      fedAdj: "alimentada",
      title: "Ganhaste uma vaca!",
      week: 2
    },
    {
      id: "chicken",
      name: "galinha",
      article: "a",
      poss: "tua",
      prepPoss: "à tua",
      objPron: "deixá-la",
      fedAdj: "alimentada",
      title: "Ganhaste uma galinha!",
      week: 3
    },
    {
      id: "pig",
      name: "porco",
      article: "o",
      poss: "teu",
      prepPoss: "ao teu",
      objPron: "deixá-lo",
      fedAdj: "alimentado",
      title: "Ganhaste um porco!",
      week: 4
    }
  ];

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  // DST-safe calendar day difference using UTC midnight
  function daysBetween(isoA, isoB) {
    const [y1, m1, d1] = isoA.split("-").map(Number);
    const [y2, m2, d2] = isoB.split("-").map(Number);
    return Math.floor((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  }

  function formatDateForDayNumber(dayNum) {
    const [y, m, d] = state.farm.startDate.split("-").map(Number);
    const dateObj = new Date(Date.UTC(y, m - 1, d + Math.max(0, dayNum - 1)));
    return dateObj.toLocaleDateString("pt-PT", { timeZone: "UTC" });
  }

  function getAnimalSvg(id, mood = "happy") {
    if (typeof mood === "boolean") mood = mood ? "sad" : "happy";
    const sad = mood === "sad";
    const sleep = mood === "sleep";
    const loved = mood === "loved";
    const tear = sad
      ? `<path d="M24 27 Q21 32 24 34 Q27 32 24 27 Z" fill="#4da6ff" />`
      : "";
    const zzz = sleep
      ? `<g fill="#3f7368" font-family="sans-serif" font-weight="800">
           <text x="41" y="18" font-size="9">z</text>
           <text x="46" y="12" font-size="11">Z</text>
           <text x="52" y="7" font-size="7">z</text>
         </g>`
      : "";
    const hearts = loved
      ? `<g fill="#e85d75">
           <path d="M16 11 c-2-3-6-1-6 2 0 3 6 6 6 6 s6-3 6-6 c0-3-4-5-6-2z"/>
           <path d="M44 9 c-1.5-2.2-4.5-0.8-4.5 1.5 0 2.2 4.5 4.5 4.5 4.5 s4.5-2.3 4.5-4.5 c0-2.3-3-3.7-4.5-1.5z"/>
         </g>`
      : "";
    const closedEyesDark = `<path d="M23.5 22 Q26 24.5 28.5 22" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M31.5 22 Q34 24.5 36.5 22" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/>`;
    const closedEyesLight = `<path d="M23.5 26 Q26 28.5 28.5 26" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M31.5 26 Q34 28.5 36.5 26" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>`;
    const mouth = sad
      ? `<path d="M27 32 Q30 29 33 32" fill="none" stroke="#3c4a46" stroke-width="1.9" stroke-linecap="round"/>`
      : sleep
      ? `<circle cx="30" cy="31.5" r="1.3" fill="#3c4a46"/>`
      : `<path d="M27 30 Q30 33 33 30" fill="none" stroke="#3c4a46" stroke-width="1.9" stroke-linecap="round"/>`;

    if (id === "sheep") {
      return `<svg viewBox="0 0 60 60" aria-label="Ovelha">
        <rect x="20" y="42" width="5.5" height="9" rx="2.5" fill="#5a5a5a"/>
        <rect x="34.5" y="42" width="5.5" height="9" rx="2.5" fill="#5a5a5a"/>
        <rect x="20" y="49" width="5.5" height="3.5" rx="1.5" fill="#3a3a3a"/>
        <rect x="34.5" y="49" width="5.5" height="3.5" rx="1.5" fill="#3a3a3a"/>
        <circle cx="20" cy="31" r="10.5" fill="#ffffff" stroke="#d5dfdc" stroke-width="1.3"/>
        <circle cx="40" cy="31" r="10.5" fill="#ffffff" stroke="#d5dfdc" stroke-width="1.3"/>
        <circle cx="24" cy="22" r="10" fill="#ffffff" stroke="#d5dfdc" stroke-width="1.3"/>
        <circle cx="36" cy="22" r="10" fill="#ffffff" stroke="#d5dfdc" stroke-width="1.3"/>
        <circle cx="30" cy="19" r="10" fill="#ffffff" stroke="#d5dfdc" stroke-width="1.3"/>
        <circle cx="30" cy="34" r="12" fill="#f9fbfa" stroke="#d5dfdc" stroke-width="1.3"/>
        <ellipse cx="18" cy="27" rx="5.5" ry="3" transform="rotate(-22 18 27)" fill="#4a4a4a"/>
        <ellipse cx="42" cy="27" rx="5.5" ry="3" transform="rotate(22 42 27)" fill="#4a4a4a"/>
        <circle cx="30" cy="28" r="10" fill="#4f4f4f"/>
        <circle cx="26" cy="19" r="4" fill="#ffffff"/>
        <circle cx="30" cy="18" r="4.5" fill="#ffffff"/>
        <circle cx="34" cy="19" r="4" fill="#ffffff"/>
        <circle cx="23.5" cy="30" r="2" fill="#f4a6b8" opacity="0.55"/>
        <circle cx="36.5" cy="30" r="2" fill="#f4a6b8" opacity="0.55"/>
        ${(sleep || loved) ? closedEyesLight : `<circle cx="26" cy="26" r="2" fill="#ffffff"/><circle cx="34" cy="26" r="2" fill="#ffffff"/><circle cx="26.5" cy="25.5" r="0.8" fill="#222"/><circle cx="34.5" cy="25.5" r="0.8" fill="#222"/>`}
        ${sad ? `<path d="M27 32.5 Q30 29.5 33 32.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>` : sleep ? `<circle cx="30" cy="32" r="1.2" fill="#ffffff"/>` : `<path d="M27 30.5 Q30 33.8 33 30.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>`}
        ${tear}${zzz}${hearts}
      </svg>`;
    }
    if (id === "cow") {
      return `<svg viewBox="0 0 60 60" aria-label="Vaca">
        <path d="M44 38 Q52 40 50 47" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="50" cy="48" r="2.2" fill="#3c4a46"/>
        <rect x="18" y="43" width="5.5" height="9" rx="2" fill="#ffffff" stroke="#3c4a46" stroke-width="1.2"/>
        <rect x="36.5" y="43" width="5.5" height="9" rx="2" fill="#ffffff" stroke="#3c4a46" stroke-width="1.2"/>
        <rect x="18" y="49" width="5.5" height="3.5" rx="1.2" fill="#3c4a46"/>
        <rect x="36.5" y="49" width="5.5" height="3.5" rx="1.2" fill="#3c4a46"/>
        <rect x="13" y="25" width="34" height="21" rx="10" fill="#ffffff" stroke="#3c4a46" stroke-width="1.4"/>
        <ellipse cx="21" cy="35" rx="5.5" ry="4.5" fill="#3c4a46"/>
        <ellipse cx="39" cy="33" rx="4.5" ry="4" fill="#3c4a46"/>
        <path d="M22 15 Q19 9 24 12" fill="#f3d5a5" stroke="#3c4a46" stroke-width="1"/>
        <path d="M38 15 Q41 9 36 12" fill="#f3d5a5" stroke="#3c4a46" stroke-width="1"/>
        <ellipse cx="16.5" cy="21" rx="5" ry="3" transform="rotate(-20 16.5 21)" fill="#ffffff" stroke="#3c4a46" stroke-width="1.2"/>
        <ellipse cx="43.5" cy="21" rx="5" ry="3" transform="rotate(20 43.5 21)" fill="#ffffff" stroke="#3c4a46" stroke-width="1.2"/>
        <ellipse cx="16.5" cy="21" rx="2.8" ry="1.4" transform="rotate(-20 16.5 21)" fill="#f4b6c2"/>
        <ellipse cx="43.5" cy="21" rx="2.8" ry="1.4" transform="rotate(20 43.5 21)" fill="#f4b6c2"/>
        <ellipse cx="30" cy="24" rx="12" ry="10.5" fill="#ffffff" stroke="#3c4a46" stroke-width="1.4"/>
        <ellipse cx="30" cy="29.5" rx="8.5" ry="5" fill="#f4b6c2" stroke="#d894a2" stroke-width="0.9"/>
        <circle cx="27" cy="28.5" r="1.1" fill="#8d4455"/>
        <circle cx="33" cy="28.5" r="1.1" fill="#8d4455"/>
        ${(sleep || loved) ? closedEyesDark : `<circle cx="25.5" cy="21" r="2.1" fill="#3c4a46"/><circle cx="34.5" cy="21" r="2.1" fill="#3c4a46"/><circle cx="26.2" cy="20.3" r="0.7" fill="#fff"/><circle cx="35.2" cy="20.3" r="0.7" fill="#fff"/>`}
        ${mouth}
        ${tear}${zzz}${hearts}
      </svg>`;
    }
    if (id === "chicken") {
      return `<svg viewBox="0 0 60 60" aria-label="Galinha">
        <path d="M24 46 L24 53 M21 53 L27 53" stroke="#e07a32" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M36 46 L36 53 M33 53 L39 53" stroke="#e07a32" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M25 14 Q29 6 32 13 Q35 7 38 14 Q34 17 22 15 Q22 10 25 14 Z" fill="#e05a47"/>
        <ellipse cx="30" cy="33" rx="14.5" ry="15" fill="#ffe066" stroke="#e0b83a" stroke-width="1.4"/>
        <path d="M16 32 Q11 38 19 42 Q21 37 16 32 Z" fill="#f7cf46" stroke="#e0b83a" stroke-width="1.2"/>
        <path d="M44 32 Q49 38 41 42 Q39 37 44 32 Z" fill="#f7cf46" stroke="#e0b83a" stroke-width="1.2"/>
        <circle cx="21.5" cy="30" r="2.2" fill="#f49d6e" opacity="0.55"/>
        <circle cx="38.5" cy="30" r="2.2" fill="#f49d6e" opacity="0.55"/>
        ${(sleep || loved) ? `<path d="M22.5 26 Q25 28.5 27.5 26" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/><path d="M32.5 26 Q35 28.5 37.5 26" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/>` : `<circle cx="25" cy="26" r="2.2" fill="#3c4a46"/><circle cx="35" cy="26" r="2.2" fill="#3c4a46"/><circle cx="25.7" cy="25.3" r="0.7" fill="#fff"/><circle cx="35.7" cy="25.3" r="0.7" fill="#fff"/>`}
        <polygon points="26.5,29.5 33.5,29.5 30,36" fill="#e07a32"/>
        <circle cx="30" cy="36.5" r="2.2" fill="#e05a47"/>
        ${tear}${zzz}${hearts}
      </svg>`;
    }
    return `<svg viewBox="0 0 60 60" aria-label="Porco">
      <path d="M45 36 C51 35 52 29 47 30 C44 31 46 35 50 33" fill="none" stroke="#e38da0" stroke-width="2" stroke-linecap="round"/>
      <rect x="19" y="44" width="5.5" height="8" rx="2" fill="#f4a6b8"/>
      <rect x="35.5" y="44" width="5.5" height="8" rx="2" fill="#f4a6b8"/>
      <rect x="19" y="49.5" width="5.5" height="3" rx="1.2" fill="#b86b7d"/>
      <rect x="35.5" y="49.5" width="5.5" height="3" rx="1.2" fill="#b86b7d"/>
      <polygon points="16,24 20,12 28,20" fill="#f4a6b8" stroke="#e38da0" stroke-width="1"/>
      <polygon points="44,24 40,12 32,20" fill="#f4a6b8" stroke="#e38da0" stroke-width="1"/>
      <polygon points="19,22 21,15 26,20" fill="#f9d0d9"/>
      <polygon points="41,22 39,15 34,20" fill="#f9d0d9"/>
      <ellipse cx="30" cy="33" rx="16.5" ry="14.5" fill="#f8b9c6" stroke="#e38da0" stroke-width="1.4"/>
      <circle cx="20.5" cy="31" r="2.6" fill="#f08ea3" opacity="0.55"/>
      <circle cx="39.5" cy="31" r="2.6" fill="#f08ea3" opacity="0.55"/>
      <ellipse cx="30" cy="31.5" rx="7.5" ry="5.2" fill="#f08ea3" stroke="#db768c" stroke-width="0.9"/>
      <circle cx="27.3" cy="31.5" r="1.4" fill="#8d4455"/>
      <circle cx="32.7" cy="31.5" r="1.4" fill="#8d4455"/>
      ${(sleep || loved) ? `<path d="M21.5 24 Q24 26.5 26.5 24" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/><path d="M33.5 24 Q36 26.5 38.5 24" fill="none" stroke="#3c4a46" stroke-width="1.8" stroke-linecap="round"/>` : `<circle cx="24" cy="24" r="2.1" fill="#3c4a46"/><circle cx="36" cy="24" r="2.1" fill="#3c4a46"/><circle cx="24.7" cy="23.3" r="0.7" fill="#fff"/><circle cx="36.7" cy="23.3" r="0.7" fill="#fff"/>`}
      ${tear}${zzz}${hearts}
    </svg>`;
  }

  function loadFarmState() {
    const today = todayIso();
    const fresh = {
      startDate: today,
      simDayOffset: 0,
      giftsOpenedByWeek: {},
      awakenedAnimals: {},
      fedDays: {},
      finalShown: false
    };
    try {
      const raw = localStorage.getItem(FARM_KEY);
      if (!raw) return fresh;
      const parsed = JSON.parse(raw);
      return Object.assign(fresh, parsed);
    } catch (_) {
      return fresh;
    }
  }

  function saveFarmState() {
    try {
      localStorage.setItem(FARM_KEY, JSON.stringify(state.farm));
    } catch (_) {}
  }

  function getCurrentDayNumber() {
    const diff = daysBetween(state.farm.startDate, todayIso());
    return Math.max(1, diff + 1 + (state.farm.simDayOffset || 0));
  }

  function getCurrentWeekNumber() {
    return Math.min(4, Math.floor((getCurrentDayNumber() - 1) / 7) + 1);
  }

  function getUnlockedAnimals(weekLimit = getCurrentWeekNumber()) {
    return ANIMALS.slice(0, weekLimit).filter((a) => state.farm.giftsOpenedByWeek[a.week]);
  }

  function getNextUnopenedGiftWeek(weekNum = getCurrentWeekNumber()) {
    for (let w = 1; w <= weekNum; w++) {
      if (!state.farm.giftsOpenedByWeek[w]) return w;
    }
    return null;
  }

  function getTodayCompletedMap() {
    const dayNum = getCurrentDayNumber();
    const dayEntry = state.daysHistory[dayNum];
    return dayEntry && dayEntry.exercises ? dayEntry.exercises : {};
  }

  function getCompletedCountForDay(dayNum) {
    const entry = state.daysHistory[dayNum];
    if (!entry || !entry.exercises) return 0;
    return Object.keys(entry.exercises).length;
  }

  function isYesterdayMissed() {
    const dayNum = getCurrentDayNumber();
    if (dayNum <= 1) return false;
    return getCompletedCountForDay(dayNum - 1) < TOTAL_EXERCISES;
  }

  function isAnimalSadToday() {
    const dayNum = getCurrentDayNumber();
    if (state.farm.fedDays[dayNum]) return false;
    return isYesterdayMissed();
  }

  function loadDaysHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (parsed && parsed._format === "days_v1" && parsed.days) {
        return parsed.days;
      }
      // Migrate old flat history (keys "1".."6") into Day 1
      const keys = Object.keys(parsed || {});
      if (keys.length && keys.every((k) => /^[1-6]$/.test(k))) {
        return {
          1: {
            dayNumber: 1,
            date: new Date().toLocaleDateString("pt-PT"),
            exercises: parsed
          }
        };
      }
      return {};
    } catch (_) {
      return {};
    }
  }

  function saveDaysHistory() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ _format: "days_v1", days: state.daysHistory }));
    } catch (_) {}
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed.exercise !== "number" ||
        !Array.isArray(parsed.trialsLog) ||
        parsed.trialsLog.length === 0 ||
        parsed.trialsLog.length >= TOTAL_TRIALS
      ) {
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function getActiveTodayDraft() {
    const draft = loadDraft();
    if (!draft) return null;
    if (draft.dayNumber !== getCurrentDayNumber()) {
      clearDraft();
      return null;
    }
    return draft;
  }

  function saveDraft() {
    if (state.isPractice || !state.currentExercise) return;
    if (state.trialsLog.length <= 0 || state.trialsLog.length >= state.totalTrials) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          dayNumber: getCurrentDayNumber(),
          exercise: state.currentExercise,
          trialIndex: state.trialsLog.length,
          snr: state.snr,
          trialsLog: state.trialsLog,
          savedAt: new Date().toISOString()
        })
      );
    } catch (_) {}
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
  }

  const audio = new AudioEngine();

  const state = {
    wizardStep: 0,
    currentExercise: null,
    isPractice: false,
    practiceFails: 0,
    recalibratingForPractice: false,
    totalTrials: TOTAL_TRIALS,
    devUnlocked: false,
    muteNoise: false,
    muteVoice: false,
    fastMode: false,
    playbackSpeed: 1,
    trialIndex: 0,
    snr: INITIAL_SNR,
    repeatsLeft: MAX_REPEATS,
    targetDigits: [],
    selectedDigits: [],
    trialsLog: [],
    isPlaying: false,
    isFeedback: false,
    sessionToken: 0,
    autoNextTimer: null,
    farm: loadFarmState(),
    daysHistory: loadDaysHistory(),
    selectedResultDay: null,
    selectedResultEx: null,
    expandedDays: {}
  };

  const views = {
    setup: document.getElementById("view-setup"),
    menu: document.getElementById("view-menu"),
    training: document.getElementById("view-training"),
    results: document.getElementById("view-results"),
    practiceConfirm: document.getElementById("view-practice-confirm"),
    audiologist: document.getElementById("view-audiologist")
  };

  const els = {
    btnInstallApp: document.getElementById("btn-install-app"),
    navSetup: document.getElementById("nav-setup"),
    navMenu: document.getElementById("nav-menu"),
    navResults: document.getElementById("nav-results"),
    stepDots: Array.from(document.querySelectorAll(".step-dot")),
    wizardSteps: Array.from(document.querySelectorAll(".wizard-step")),
    btnStep1Next: document.getElementById("btn-step1-next"),
    btnStep2Back: document.getElementById("btn-step2-back"),
    btnStep2Next: document.getElementById("btn-step2-next"),
    btnStep3Back: document.getElementById("btn-step3-back"),
    btnCalibrate: document.getElementById("btn-calibrate"),
    calibrationStatus: document.getElementById("calibration-status"),
    btnGoMenu: document.getElementById("btn-go-menu"),
    btnBackSetup: document.getElementById("btn-back-setup"),
    btnViewAllResults: document.getElementById("btn-view-all-results"),
    resumeBanner: document.getElementById("resume-banner"),
    resumeTitle: document.getElementById("resume-title"),
    resumeMeta: document.getElementById("resume-meta"),
    btnResumeDraft: document.getElementById("btn-resume-draft"),
    btnDiscardDraft: document.getElementById("btn-discard-draft"),
    exerciseGrid: document.getElementById("exercise-grid"),
    btnExitTraining: document.getElementById("btn-exit-training"),
    trainingTitle: document.getElementById("training-title"),
    trainingVoice: document.getElementById("training-voice"),
    progressFill: document.getElementById("progress-fill"),
    progressBar: document.querySelector(".progress-bar"),
    snrValue: document.getElementById("snr-value"),
    trialCounter: document.getElementById("trial-counter"),
    audioStatus: document.getElementById("audio-status"),
    slots: Array.from(document.querySelectorAll(".slot")),
    feedbackBanner: document.getElementById("feedback-banner"),
    keypadKeys: Array.from(document.querySelectorAll(".key[data-digit]")),
    btnClear: document.getElementById("btn-clear"),
    btnSubmit: document.getElementById("btn-submit"),
    btnRepeat: document.getElementById("btn-repeat"),
    btnNoHear: document.getElementById("btn-no-hear"),
    btnNextTrial: document.getElementById("btn-next-trial"),
    btnStartPractice: document.getElementById("btn-start-practice"),
    btnPracticeOk: document.getElementById("btn-practice-ok"),
    btnPracticeFail: document.getElementById("btn-practice-fail"),
    btnAudiologistReset: document.getElementById("btn-audiologist-reset"),
    countdownOverlay: document.getElementById("countdown-overlay"),
    countdownNumber: document.getElementById("countdown-number"),
    cornerBadge: document.getElementById("corner-badge"),
    devWraps: Array.from(document.querySelectorAll(".dev-wrap")),
    btnDevToggle: document.getElementById("btn-dev-toggle"),
    devPanel: document.getElementById("dev-panel"),
    devMuteNoise: document.getElementById("dev-mute-noise"),
    devMuteVoice: document.getElementById("dev-mute-voice"),
    devFastMode: document.getElementById("dev-fast-mode"),
    devSpeedBtns: Array.from(document.querySelectorAll(".dev-speed-btn")),
    repeatsLeft: document.getElementById("repeats-left"),
    resultsTitle: document.getElementById("results-title"),
    resultsDaysList: document.getElementById("results-days-list"),
    resultsDetailTitle: document.getElementById("results-detail-title"),
    resultsEmpty: document.getElementById("results-empty"),
    resultsContent: document.getElementById("results-content"),
    statAccuracy: document.getElementById("stat-accuracy"),
    statFinalSnr: document.getElementById("stat-final-snr"),
    statAvgSnr: document.getElementById("stat-avg-snr"),
    statBestSnr: document.getElementById("stat-best-snr"),
    snrChart: document.getElementById("snr-chart"),
    longitudinalChart: document.getElementById("longitudinal-chart"),
    btnExportPdf: document.getElementById("btn-export-pdf"),
    btnExportCsv: document.getElementById("btn-export-csv"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    btnResultsMenu: document.getElementById("btn-results-menu"),
    printReport: document.getElementById("print-report"),
    farmWidget: document.getElementById("farm-widget"),
    farmDayBadge: document.getElementById("farm-day-badge"),
    farmAnimalsLayer: document.getElementById("farm-animals-layer"),
    farmStatusText: document.getElementById("farm-status-text"),
    giftOverlay: document.getElementById("gift-overlay"),
    giftWeekBadge: document.getElementById("gift-week-badge"),
    giftClosedState: document.getElementById("gift-closed-state"),
    giftOpenState: document.getElementById("gift-open-state"),
    giftOpenBadge: document.getElementById("gift-open-badge"),
    giftAnimalReveal: document.getElementById("gift-animal-reveal"),
    giftAnimalTitle: document.getElementById("gift-animal-title"),
    giftAnimalDesc: document.getElementById("gift-animal-desc"),
    btnOpenGift: document.getElementById("btn-open-gift"),
    dailyStatusOverlay: document.getElementById("daily-status-overlay"),
    dailyStatusBadge: document.getElementById("daily-status-badge"),
    dailyStatusAnimals: document.getElementById("daily-status-animals"),
    dailyStatusTitle: document.getElementById("daily-status-title"),
    dailyStatusDesc: document.getElementById("daily-status-desc"),
    btnDailyStatusContinue: document.getElementById("btn-daily-status-continue"),
    btnFoodContinue: document.getElementById("btn-food-continue"),
    btnGiftContinue: document.getElementById("btn-gift-continue"),
    foodOverlay: document.getElementById("food-overlay"),
    foodAnimalPreview: document.getElementById("food-animal-preview"),
    foodDesc: document.getElementById("food-desc"),
    btnFeedAnimal: document.getElementById("btn-feed-animal"),
    foodBtnLabel: document.getElementById("food-btn-label"),
    finalOverlay: document.getElementById("final-overlay"),
    finalFarmAnimals: document.getElementById("final-farm-animals"),
    btnFinalClose: document.getElementById("btn-final-close"),
    confettiCanvas: document.getElementById("confetti-canvas"),
    btnDevFarmToggle: document.getElementById("btn-dev-farm-toggle"),
    devFarmPanel: document.getElementById("dev-farm-panel"),
    btnSimNextDay: document.getElementById("btn-sim-next-day"),
    btnSimNextDayHappy: document.getElementById("btn-sim-next-day-happy"),
    btnSimCompleteAll: document.getElementById("btn-sim-complete-all"),
    btnSimNextWeek: document.getElementById("btn-sim-next-week"),
    btnSimNextWeekHappy: document.getElementById("btn-sim-next-week-happy"),
    btnSimGift: document.getElementById("btn-sim-gift"),
    btnSimFeed: document.getElementById("btn-sim-feed"),
    btnSimFinal: document.getElementById("btn-sim-final"),
    btnSimClearStorage: document.getElementById("btn-sim-clear-storage")
  };

  function launchConfetti() {
    const canvas = els.confettiCanvas;
    if (!canvas) return;
    canvas.classList.remove("hidden");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#3f7368", "#f4a261", "#e86f51", "#ffe066", "#2e8b67", "#8ecae6", "#f4b6c2"];
    const pieces = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: -2.2 + Math.random() * 4.4,
      vy: 2.5 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: -0.15 + Math.random() * 0.3
    }));
    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 130) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add("hidden");
      }
    }
    requestAnimationFrame(step);
  }

  let farmWalkTimers = [];

  function clearFarmWalkTimers() {
    farmWalkTimers.forEach((id) => clearTimeout(id));
    farmWalkTimers = [];
  }

  function startAnimalRoam(el, startX, startY, isSad) {
    const MIN_X = 16;
    const MAX_X = 228;
    const MIN_Y = 24;
    const MAX_Y = 104;

    let x = startX;
    let y = startY;
    const applyPos = (px, py, hopOffset = 0) => {
      el.style.left = `${px.toFixed(1)}px`;
      el.style.top = `${(py - hopOffset).toFixed(1)}px`;
      el.style.zIndex = String(10 + Math.round(py));
    };
    applyPos(x, y, 0);

    function scheduleNextDestination() {
      const pauseMin = isSad ? 3500 : 2000;
      const pauseMax = isSad ? 7500 : 5000;
      const wait = pauseMin + Math.random() * (pauseMax - pauseMin);
      const t = setTimeout(() => {
        if (!el.isConnected) return;
        const tx = MIN_X + Math.random() * (MAX_X - MIN_X);
        const ty = MIN_Y + Math.random() * (MAX_Y - MIN_Y);
        walkToward(tx, ty);
      }, wait);
      farmWalkTimers.push(t);
    }

    function walkToward(tx, ty) {
      if (!el.isConnected) return;
      const dx = tx - x;
      const dy = ty - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        scheduleNextDestination();
        return;
      }
      const stepLen = isSad ? 11 : 16;
      const ratio = Math.min(1, stepLen / dist);
      const nextX = x + dx * ratio;
      const nextY = y + dy * ratio;
      const hopPeak = isSad ? 6 : 11;
      const hopDuration = isSad ? 280 : 210;
      const stepPause = isSad ? 240 : 140;
      const startTime = performance.now();

      function animateHop(now) {
        if (!el.isConnected) return;
        const p = Math.min(1, (now - startTime) / hopDuration);
        const cx = x + (nextX - x) * p;
        const cy = y + (nextY - y) * p;
        const arc = Math.sin(p * Math.PI) * hopPeak;
        applyPos(cx, cy, arc);
        if (p < 1) {
          requestAnimationFrame(animateHop);
        } else {
          x = nextX;
          y = nextY;
          applyPos(x, y, 0);
          const t = setTimeout(() => walkToward(tx, ty), stepPause);
          farmWalkTimers.push(t);
        }
      }
      requestAnimationFrame(animateHop);
    }

    const initDelay = 120 + Math.random() * 480;
    const t0 = setTimeout(() => {
      if (!el.isConnected) return;
      const tx = MIN_X + Math.random() * (MAX_X - MIN_X);
      const ty = MIN_Y + Math.random() * (MAX_Y - MIN_Y);
      walkToward(tx, ty);
    }, initDelay);
    farmWalkTimers.push(t0);
  }

  function renderFarmWidget() {
    clearFarmWalkTimers();
    const dayNum = getCurrentDayNumber();
    const weekNum = getCurrentWeekNumber();
    const sad = isAnimalSadToday();
    const fedToday = !!state.farm.fedDays[dayNum];
    const doneCount = getCompletedCountForDay(dayNum);

    els.farmDayBadge.textContent = `Dia ${dayNum} · Sem. ${weekNum}`;
    els.farmAnimalsLayer.innerHTML = "";

    const positions = [20, 84, 148, 210];
    const startYs = [72, 54, 82, 62];
    if (!state.farm.awakenedAnimals) state.farm.awakenedAnimals = {};

    let hasSleepingAnimal = false;
    const visibleAnimals = [];

    for (let w = 1; w <= weekNum; w++) {
      if (!state.farm.giftsOpenedByWeek[w]) continue;
      const animal = ANIMALS[w - 1];
      visibleAnimals.push(animal);

      const div = document.createElement("div");
      const isSleeping = !state.farm.awakenedAnimals[w];
      if (isSleeping) hasSleepingAnimal = true;
      const mood = isSleeping ? "sleep" : sad ? "sad" : "happy";
      const cls = isSleeping ? "sleep" : sad ? "sad" : "hop";
      div.className = `farm-animal ${cls}`;
      div.innerHTML = getAnimalSvg(animal.id, mood);
      els.farmAnimalsLayer.appendChild(div);
      if (isSleeping) {
        div.style.left = `${positions[w - 1]}px`;
        div.style.top = `${startYs[w - 1]}px`;
        div.style.zIndex = String(10 + startYs[w - 1]);
      } else {
        startAnimalRoam(div, positions[w - 1], startYs[w - 1], sad);
      }
    }

    if (visibleAnimals.length === 0) {
      els.farmStatusText.textContent = "Abre o presente para ganhares o teu primeiro animal!";
    } else if (fedToday) {
      if (visibleAnimals.length === 1) {
        const a = visibleAnimals[0];
        const artCap = a.article.toUpperCase();
        els.farmStatusText.textContent = `${artCap} ${a.poss} ${a.name} está feliz e ${a.fedAdj}!`;
      } else {
        els.farmStatusText.textContent = "Os teus animais estão felizes e alimentados!";
      }
    } else if (hasSleepingAnimal && !sad) {
      els.farmStatusText.textContent = "O animal está a dormir, completa os exercícios todos para o acordares!";
    } else if (sad) {
      if (visibleAnimals.length === 1) {
        const a = visibleAnimals[0];
        const artCap = a.article.toUpperCase();
        els.farmStatusText.textContent = `${artCap} ${a.name} está triste… faz os 6 exercícios hoje!`;
      } else {
        els.farmStatusText.textContent = "Os teus animais estão tristes… faz os 6 exercícios hoje!";
      }
    } else {
      els.farmStatusText.textContent = `Hoje: ${doneCount}/6 exercícios concluídos`;
    }
  }

  function focusModalControl(el) {
    if (el && typeof el.focus === "function") {
      setTimeout(() => el.focus(), 30);
    }
  }

  function openGiftModal(weekNum) {
    const animal = ANIMALS[Math.min(4, Math.max(1, weekNum)) - 1];
    els.giftWeekBadge.textContent = `Semana ${animal.week}`;
    els.giftOpenBadge.textContent = `Semana ${animal.week} · Novo amigo!`;
    els.giftAnimalReveal.innerHTML = getAnimalSvg(animal.id, "sleep");
    els.giftAnimalTitle.textContent = animal.title;
    els.giftAnimalDesc.innerHTML = `
      Completa todos os <strong>6 exercícios</strong> de hoje para lhe dares de comer e ${animal.objPron} feliz!
      Todas as semanas, no primeiro dia, vais ganhar um animal novo para a tua quinta.
    `;
    els.giftClosedState.classList.remove("hidden");
    els.giftOpenState.classList.add("hidden");
    els.giftOverlay.classList.remove("hidden");
    els.giftOverlay.dataset.week = String(animal.week);
    focusModalControl(els.btnOpenGift);
  }

  function openDailyStatusModal(isHappy) {
    const weekNum = getCurrentWeekNumber();
    const prevWeek = Math.max(1, Math.min(4, Math.floor((getCurrentDayNumber() - 2) / 7) + 1));
    const count = Math.min(weekNum, prevWeek);
    const unlocked = getUnlockedAnimals(count);
    if (unlocked.length === 0) unlocked.push(ANIMALS[0]);
    const single = unlocked.length === 1;
    const first = unlocked[0];

    els.dailyStatusBadge.textContent = isHappy ? "Excelente trabalho!" : "Novo dia!";
    els.dailyStatusTitle.textContent = isHappy ? "Parabéns!" : "Vamos tentar de novo!";
    els.dailyStatusAnimals.innerHTML = unlocked
      .map((a) => getAnimalSvg(a.id, isHappy ? "loved" : "sad"))
      .join("");

    if (isHappy) {
      els.dailyStatusDesc.textContent = single
        ? `Fizeste todos os exercícios ontem e por isso ${first.article} ${first.name} está feliz. Continua o bom trabalho!`
        : "Fizeste todos os exercícios ontem e por isso os teus animais estão felizes. Continua o bom trabalho!";
    } else {
      els.dailyStatusDesc.textContent = single
        ? `Não fizeste os exercícios todos ontem e ${first.article} ${first.name} ficou triste. Não te preocupes porque hoje é um novo dia — tenta novamente!`
        : "Não fizeste os exercícios todos ontem e os teus animais ficaram tristes. Não te preocupes porque hoje é um novo dia — tenta novamente!";
    }
    els.dailyStatusOverlay.classList.remove("hidden");
    focusModalControl(els.btnDailyStatusContinue);
  }

  function openFoodModal() {
    const weekNum = getCurrentWeekNumber();
    let unlocked = getUnlockedAnimals(weekNum);
    if (unlocked.length === 0) unlocked = [ANIMALS[0]];
    const single = unlocked.length === 1;
    const first = unlocked[0];

    if (!state.farm.awakenedAnimals) state.farm.awakenedAnimals = {};
    els.foodAnimalPreview.innerHTML = unlocked
      .map((a) => getAnimalSvg(a.id, state.farm.awakenedAnimals[a.week] ? "happy" : "sleep"))
      .join("");
    els.foodDesc.textContent = single
      ? `Carrega na comida para dares de comer ${first.prepPoss} ${first.name} e ${first.objPron} feliz!`
      : "Carrega na comida para dares de comer a todos os teus animais e deixá-los felizes!";
    els.foodBtnLabel.textContent = "Dar de comer!";
    els.btnFeedAnimal.classList.remove("hidden");
    els.btnFoodContinue.classList.add("hidden");
    els.foodOverlay.classList.remove("hidden");
    focusModalControl(els.btnFeedAnimal);
  }

  function openFinalModal() {
    els.finalFarmAnimals.innerHTML = ANIMALS.map(
      (a, idx) => `<div class="farm-animal ${idx % 2 === 0 ? "hop" : "hop-fast"}">${getAnimalSvg(a.id, "loved")}</div>`
    ).join("");
    els.finalOverlay.classList.remove("hidden");
    launchConfetti();
    focusModalControl(els.btnFinalClose);
  }

  function maybeOpenPendingGiftOrFinal() {
    const dayNum = getCurrentDayNumber();
    const weekNum = getCurrentWeekNumber();
    const nextGiftWeek = getNextUnopenedGiftWeek(weekNum);
    if (nextGiftWeek !== null) {
      openGiftModal(nextGiftWeek);
      return true;
    }
    // Show final celebration only after Day 28 is completed (fed), or starting Day 29+ once all 4 gifts are opened
    const completedProgram =
      (dayNum >= TOTAL_DAYS && !!state.farm.fedDays[dayNum]) || dayNum > TOTAL_DAYS;
    if (completedProgram && !state.farm.finalShown) {
      state.farm.finalShown = true;
      saveFarmState();
      openFinalModal();
      return true;
    }
    return false;
  }

  function checkDailyAndWeeklyPopups() {
    const dayNum = getCurrentDayNumber();
    if (dayNum > 1 && state.farm.lastDailyPopupDay !== dayNum) {
      state.farm.lastDailyPopupDay = dayNum;
      const missed = isYesterdayMissed();
      if (missed) {
        const prevWeek = Math.max(1, Math.min(4, Math.floor((dayNum - 2) / 7) + 1));
        if (!state.farm.awakenedAnimals) state.farm.awakenedAnimals = {};
        for (let w = 1; w <= prevWeek; w++) {
          if (state.farm.giftsOpenedByWeek[w]) {
            state.farm.awakenedAnimals[w] = true;
          }
        }
      }
      saveFarmState();
      renderFarmWidget();
      openDailyStatusModal(!missed);
      return;
    }
    maybeOpenPendingGiftOrFinal();
  }

  function stopAllAudio() {
    audio.stopAll();
    els.btnCalibrate.textContent = "Ouvir som de calibração";
    els.calibrationStatus.textContent = "Parado";
    els.calibrationStatus.classList.add("muted");
  }

  function clearAutoNextTimer() {
    if (state.autoNextTimer !== null) {
      clearTimeout(state.autoNextTimer);
      state.autoNextTimer = null;
    }
  }

  function showView(name) {
    state.sessionToken++;
    state.isPlaying = false;
    state.isFeedback = false;
    clearAutoNextTimer();
    stopAllAudio();
    if (els.countdownOverlay) {
      els.countdownOverlay.classList.add("hidden");
    }
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
    els.farmWidget.classList.toggle("visible", name === "menu");
    document.body.classList.toggle("farm-visible", name === "menu");
    if (name === "menu") {
      renderExerciseMenu();
      renderFarmWidget();
      checkDailyAndWeeklyPopups();
    }
    if (name === "results") renderResults();
  }

  function goToWizardStep(index) {
    stopAllAudio();
    state.wizardStep = index;
    els.wizardSteps.forEach((step, i) => {
      step.classList.toggle("active", i === index);
    });
    els.stepDots.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });
  }

  function getExerciseGender(exNum) {
    return exNum <= 3 ? "female" : "male";
  }

  function getExerciseVoiceLabel(exNum) {
    return exNum <= 3 ? "Voz feminina" : "Voz masculina";
  }

  function formatSnr(val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return "—";
    const num = Number(val);
    return `${num > 0 ? "+" : ""}${num} dB`;
  }

  // Generate 3 distinct digits without repetition in the same triplet (DIN standard)
  function generateThreeDigits() {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  }

  function computeExerciseMetrics(trialsLog, finalSnr) {
    const correctCount = trialsLog.filter((t) => t.correct).length;
    const snrs = trialsLog.map((t) => t.snr);
    // Standard DIN SRT50: discard initial 4 adaptation trials (average trials 5..25 + next SNR)
    const srtWindow = snrs.length >= 5 ? [...snrs.slice(4), finalSnr] : snrs;
    const avgSnr = srtWindow.length
      ? Number((srtWindow.reduce((a, b) => a + b, 0) / srtWindow.length).toFixed(1))
      : finalSnr;
    // Best SNR achieved on a correct trial
    const correctSnrs = trialsLog.filter((t) => t.correct).map((t) => t.snr);
    const bestSnr = correctSnrs.length ? Math.min(...correctSnrs) : null;
    return { correctCount, avgSnr, bestSnr };
  }

  function createSimulatedExerciseRecord(exNum, dateStr) {
    let snr = INITIAL_SNR;
    const trials = [];
    for (let t = 1; t <= TOTAL_TRIALS; t++) {
      const target = generateThreeDigits();
      // Realistic convergence around -2 dB to 0 dB
      const probCorrect = snr > 0 ? 0.85 : snr === 0 ? 0.55 : 0.35;
      const correct = Math.random() < probCorrect;
      const response = correct ? target : generateThreeDigits();
      trials.push({
        trial: t,
        target: target.join("-"),
        response: response.join("-"),
        snr,
        correct
      });
      snr = correct ? Math.max(MIN_SNR, snr - SNR_STEP) : Math.min(MAX_SNR, snr + SNR_STEP);
    }
    const { correctCount, avgSnr, bestSnr } = computeExerciseMetrics(trials, snr);
    return {
      exercise: exNum,
      voice: getExerciseVoiceLabel(exNum),
      date: dateStr,
      correctCount,
      finalSnr: snr,
      avgSnr,
      bestSnr,
      trials
    };
  }

  // Hidden Dev/Test mode unlock: 5 clicks on bottom-right corner badge within 2.5s
  let badgeClickTimes = [];

  function resetDevOptions() {
    clearAutoNextTimer();
    state.muteNoise = false;
    state.muteVoice = false;
    state.fastMode = false;
    state.playbackSpeed = 1;
    els.devMuteNoise.checked = false;
    els.devMuteVoice.checked = false;
    els.devFastMode.checked = false;
    els.devSpeedBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.speed) === 1));
    els.devPanel.classList.add("hidden");
    els.btnDevToggle.classList.remove("active");
    const ind = document.getElementById("dev-indicator");
    if (ind) ind.textContent = "";
    els.devFarmPanel.classList.add("hidden");
    els.btnDevFarmToggle.classList.remove("active");
    const farmInd = document.getElementById("dev-farm-indicator");
    if (farmInd) farmInd.textContent = "";
  }

  function setDevUnlocked(unlocked) {
    state.devUnlocked = unlocked;
    els.devWraps.forEach((wrap) => wrap.classList.toggle("hidden", !unlocked));
    els.cornerBadge.classList.toggle("dev-unlocked", unlocked);
    els.cornerBadge.textContent = unlocked
      ? "Reabilitação Auditiva 26/27 · Modo Teste"
      : "Reabilitação Auditiva 26/27";
    if (!unlocked) {
      resetDevOptions();
    }
  }

  els.cornerBadge.addEventListener("click", () => {
    const now = Date.now();
    badgeClickTimes = badgeClickTimes.filter((t) => now - t <= DEV_CLICK_WINDOW_MS);
    badgeClickTimes.push(now);
    if (badgeClickTimes.length >= DEV_CLICKS_REQUIRED) {
      badgeClickTimes = [];
      setDevUnlocked(!state.devUnlocked);
    }
  });

  // PWA Service Worker & install prompt (only on http/https; silent on file://)
  let deferredInstallPrompt = null;
  if (
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (els.btnInstallApp) {
      els.btnInstallApp.classList.remove("hidden");
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (els.btnInstallApp) {
      els.btnInstallApp.classList.add("hidden");
    }
  });

  if (els.btnInstallApp) {
    els.btnInstallApp.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      els.btnInstallApp.classList.add("hidden");
    });
  }

  function confirmLeaveTrainingIfNeeded() {
    if (
      views.training.classList.contains("active") &&
      !state.isPractice &&
      state.trialsLog.length > 0 &&
      state.trialsLog.length < state.totalTrials
    ) {
      const ok = window.confirm(
        "Queres sair agora? O teu progresso neste exercício fica guardado para poderes retomar mais tarde."
      );
      if (!ok) return false;
      saveDraft();
    }
    return true;
  }

  // Navigation
  els.navSetup.addEventListener("click", () => {
    if (!confirmLeaveTrainingIfNeeded()) return;
    goToWizardStep(0);
    showView("setup");
  });
  els.navMenu.addEventListener("click", () => {
    if (!confirmLeaveTrainingIfNeeded()) return;
    showView("menu");
  });
  els.navResults.addEventListener("click", () => {
    if (!confirmLeaveTrainingIfNeeded()) return;
    showView("results");
  });
  els.btnGoMenu.addEventListener("click", () => showView("menu"));
  els.btnBackSetup.addEventListener("click", () => {
    goToWizardStep(0);
    showView("setup");
  });
  els.btnViewAllResults.addEventListener("click", () => showView("results"));
  els.btnResultsMenu.addEventListener("click", () => showView("menu"));
  els.btnExitTraining.addEventListener("click", () => {
    if (!confirmLeaveTrainingIfNeeded()) return;
    showView("menu");
  });

  els.btnResumeDraft.addEventListener("click", () => {
    const draft = getActiveTodayDraft();
    if (!draft) {
      renderExerciseMenu();
      return;
    }
    resumeExerciseFromDraft(draft);
  });

  els.btnDiscardDraft.addEventListener("click", () => {
    if (!window.confirm("Tens a certeza que queres descartar o exercício interrompido?")) {
      return;
    }
    clearDraft();
    renderExerciseMenu();
  });

  els.btnPracticeOk.addEventListener("click", () => {
    state.practiceFails = 0;
    state.recalibratingForPractice = false;
    showView("menu");
  });
  els.btnPracticeFail.addEventListener("click", () => {
    state.practiceFails++;
    if (state.practiceFails > 2) {
      state.recalibratingForPractice = false;
      showView("audiologist");
    } else {
      state.recalibratingForPractice = true;
      showView("setup");
      goToWizardStep(1);
    }
  });
  els.btnAudiologistReset.addEventListener("click", () => {
    state.practiceFails = 0;
    state.recalibratingForPractice = false;
    showView("setup");
    goToWizardStep(0);
  });
  els.btnStartPractice.addEventListener("click", () => startPractice());

  // Ensure dev-mode controls always start reset and locked on page load
  setDevUnlocked(false);

  els.btnDevToggle.addEventListener("click", () => {
    const open = els.devPanel.classList.toggle("hidden") === false;
    els.btnDevToggle.classList.toggle("active", open);
    const ind = document.getElementById("dev-indicator");
    if (ind) ind.textContent = open ? "✓ " : "";
    if (!open) {
      clearAutoNextTimer();
      state.muteNoise = false;
      state.muteVoice = false;
      state.fastMode = false;
      state.playbackSpeed = 1;
      els.devMuteNoise.checked = false;
      els.devMuteVoice.checked = false;
      els.devFastMode.checked = false;
      els.devSpeedBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.speed) === 1));
    }
  });
  els.devMuteNoise.addEventListener("change", (e) => {
    state.muteNoise = e.target.checked;
  });
  els.devMuteVoice.addEventListener("change", (e) => {
    state.muteVoice = e.target.checked;
  });
  els.devFastMode.addEventListener("change", (e) => {
    state.fastMode = e.target.checked;
    if (!state.fastMode) clearAutoNextTimer();
  });
  els.devSpeedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.playbackSpeed = Number(btn.dataset.speed) || 1;
      els.devSpeedBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // Wizard step buttons
  els.btnStep1Next.addEventListener("click", () => goToWizardStep(1));
  els.btnStep2Back.addEventListener("click", () => goToWizardStep(0));
  els.btnStep2Next.addEventListener("click", () => {
    if (state.recalibratingForPractice) {
      state.recalibratingForPractice = false;
      startPractice();
    } else {
      goToWizardStep(2);
    }
  });
  els.btnStep3Back.addEventListener("click", () => goToWizardStep(1));

  // Calibration button
  els.btnCalibrate.addEventListener("click", () => {
    const active = audio.toggleCalibration();
    els.btnCalibrate.textContent = active ? "Parar som de calibração" : "Ouvir som de calibração";
    els.calibrationStatus.textContent = active ? "A reproduzir…" : "Parado";
    els.calibrationStatus.classList.toggle("muted", !active);
  });

  // Exercise menu
  function renderExerciseMenu() {
    els.exerciseGrid.innerHTML = "";
    const todayMap = getTodayCompletedMap();
    const draft = getActiveTodayDraft();

    if (els.resumeBanner) {
      if (draft) {
        els.resumeTitle.textContent = `Exercício ${draft.exercise} em curso (${draft.trialsLog.length}/${TOTAL_TRIALS} sequências)`;
        els.resumeMeta.textContent = `${getExerciseVoiceLabel(draft.exercise)} · S/R atual: ${formatSnr(draft.snr)}`;
        els.resumeBanner.classList.remove("hidden");
      } else {
        els.resumeBanner.classList.add("hidden");
      }
    }

    for (let i = 1; i <= TOTAL_EXERCISES; i++) {
      const rec = todayMap[i];
      const isDraftHere = draft && draft.exercise === i;
      const card = document.createElement("div");
      card.className = `exercise-card${rec ? " done" : ""}${isDraftHere ? " in-progress" : ""}`;

      const hasValidStats = rec && Array.isArray(rec.trials) && rec.trials.length > 0 && typeof rec.correctCount === "number";
      const accuracy = isDraftHere
        ? `Em curso: ${draft.trialsLog.length}/${TOTAL_TRIALS} · S/R ${formatSnr(draft.snr)}`
        : hasValidStats
        ? `${Math.round((rec.correctCount / rec.trials.length) * 100)}% acerto · SRT ${formatSnr(rec.avgSnr)}`
        : rec
        ? "Concluído hoje"
        : "25 jogos · mais ou menos 5 min";

      const starHtml = rec
        ? `<div class="exercise-star" title="Exercício concluído hoje!" aria-label="Concluído hoje">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#2e8b67" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>`
        : "";

      const btnLabel = isDraftHere ? "Retomar" : rec ? "Repetir" : "Começar";

      card.innerHTML = `
        ${starHtml}
        <h3>Exercício ${i}</h3>
        <span class="voice-badge">${getExerciseVoiceLabel(i)}</span>
        <p class="exercise-meta">${accuracy}</p>
        <button class="btn-primary" type="button">
          ${btnLabel}
        </button>
      `;

      card.querySelector("button").addEventListener("click", () => {
        if (isDraftHere) {
          resumeExerciseFromDraft(draft);
        } else {
          startExercise(i);
        }
      });
      els.exerciseGrid.appendChild(card);
    }
  }

  // Gamification modal events
  els.btnOpenGift.addEventListener("click", () => {
    els.giftClosedState.classList.add("hidden");
    els.giftOpenState.classList.remove("hidden");
    launchConfetti();
    focusModalControl(els.btnGiftContinue);
  });
  els.btnGiftContinue.addEventListener("click", () => {
    const w = Number(els.giftOverlay.dataset.week) || getCurrentWeekNumber();
    state.farm.giftsOpenedByWeek[w] = true;
    saveFarmState();
    els.giftOverlay.classList.add("hidden");
    renderFarmWidget();
    // If multiple weeks were skipped, offer the next pending gift or final celebration
    maybeOpenPendingGiftOrFinal();
  });
  els.btnDailyStatusContinue.addEventListener("click", () => {
    els.dailyStatusOverlay.classList.add("hidden");
    maybeOpenPendingGiftOrFinal();
  });
  els.btnFeedAnimal.addEventListener("click", () => {
    const dayNum = getCurrentDayNumber();
    const weekNum = getCurrentWeekNumber();
    if (!state.farm.awakenedAnimals) state.farm.awakenedAnimals = {};
    for (let w = 1; w <= weekNum; w++) {
      if (state.farm.giftsOpenedByWeek[w]) {
        state.farm.awakenedAnimals[w] = true;
      }
    }
    state.farm.fedDays[dayNum] = true;
    saveFarmState();

    let unlocked = getUnlockedAnimals(weekNum);
    if (unlocked.length === 0) unlocked = [ANIMALS[0]];
    const first = unlocked[0];
    const artCap = first.article.toUpperCase();

    els.foodAnimalPreview.innerHTML = unlocked
      .map((a) => getAnimalSvg(a.id, "loved"))
      .join("");
    els.foodDesc.textContent = unlocked.length === 1
      ? `${artCap} ${first.poss} ${first.name} está super feliz e ${first.fedAdj}!`
      : "Todos os teus animais estão super felizes e alimentados!";
    els.btnFeedAnimal.classList.add("hidden");
    els.btnFoodContinue.classList.remove("hidden");
    launchConfetti();
    renderFarmWidget();
    focusModalControl(els.btnFoodContinue);
  });
  els.btnFoodContinue.addEventListener("click", () => {
    els.foodOverlay.classList.add("hidden");
    const dayNum = getCurrentDayNumber();
    if (dayNum >= TOTAL_DAYS && !state.farm.finalShown) {
      state.farm.finalShown = true;
      saveFarmState();
      openFinalModal();
    }
  });
  els.btnFinalClose.addEventListener("click", () => {
    els.finalOverlay.classList.add("hidden");
  });

  // Farm test mode toggle
  els.btnDevFarmToggle.addEventListener("click", () => {
    const isHidden = els.devFarmPanel.classList.toggle("hidden");
    els.btnDevFarmToggle.classList.toggle("active", !isHidden);
    const farmInd = document.getElementById("dev-farm-indicator");
    if (farmInd) farmInd.textContent = isHidden ? "" : "✓ ";
  });

  function closeParentDetails(e) {
    const details = e && e.currentTarget ? e.currentTarget.closest("details") : null;
    if (details) details.open = false;
  }

  // Farm simulator buttons
  els.btnSimNextDay.addEventListener("click", (e) => {
    closeParentDetails(e);
    state.farm.simDayOffset = (state.farm.simDayOffset || 0) + 1;
    saveFarmState();
    renderExerciseMenu();
    renderFarmWidget();
    checkDailyAndWeeklyPopups();
  });

  function advanceDaysWithAllDone(days) {
    const prevDay = getCurrentDayNumber();
    const targetPrevDay = prevDay + days - 1;
    for (const d of [prevDay, targetPrevDay]) {
      const dateStr = formatDateForDayNumber(d);
      if (!state.daysHistory[d]) {
        state.daysHistory[d] = { dayNumber: d, date: dateStr, exercises: {} };
      }
      if (!state.daysHistory[d].exercises) {
        state.daysHistory[d].exercises = {};
      }
      for (let i = 1; i <= TOTAL_EXERCISES; i++) {
        if (!state.daysHistory[d].exercises[i]) {
          state.daysHistory[d].exercises[i] = createSimulatedExerciseRecord(i, dateStr);
        }
      }
      state.farm.fedDays[d] = true;
    }
    if (!state.farm.awakenedAnimals) state.farm.awakenedAnimals = {};
    for (let w = 1; w <= getCurrentWeekNumber(); w++) {
      state.farm.giftsOpenedByWeek[w] = true;
      state.farm.awakenedAnimals[w] = true;
    }
    saveDaysHistory();
    state.farm.simDayOffset = (state.farm.simDayOffset || 0) + days;
    saveFarmState();
    renderExerciseMenu();
    renderFarmWidget();
    checkDailyAndWeeklyPopups();
  }

  els.btnSimNextDayHappy.addEventListener("click", (e) => {
    closeParentDetails(e);
    advanceDaysWithAllDone(1);
  });
  els.btnSimNextWeek.addEventListener("click", (e) => {
    closeParentDetails(e);
    state.farm.simDayOffset = (state.farm.simDayOffset || 0) + 7;
    saveFarmState();
    renderExerciseMenu();
    renderFarmWidget();
    checkDailyAndWeeklyPopups();
  });
  els.btnSimNextWeekHappy.addEventListener("click", (e) => {
    closeParentDetails(e);
    advanceDaysWithAllDone(7);
  });
  els.btnSimGift.addEventListener("click", () => {
    openGiftModal(getCurrentWeekNumber());
  });
  els.btnSimFeed.addEventListener("click", () => {
    openFoodModal();
  });
  els.btnSimFinal.addEventListener("click", () => {
    openFinalModal();
  });
  els.btnSimCompleteAll.addEventListener("click", () => {
    const dayNum = getCurrentDayNumber();
    const dateStr = formatDateForDayNumber(dayNum);
    if (!state.daysHistory[dayNum]) {
      state.daysHistory[dayNum] = { dayNumber: dayNum, date: dateStr, exercises: {} };
    }
    if (!state.daysHistory[dayNum].exercises) {
      state.daysHistory[dayNum].exercises = {};
    }
    for (let i = 1; i <= TOTAL_EXERCISES; i++) {
      if (!state.daysHistory[dayNum].exercises[i]) {
        state.daysHistory[dayNum].exercises[i] = createSimulatedExerciseRecord(i, dateStr);
      }
    }
    saveDaysHistory();
    renderExerciseMenu();
    renderFarmWidget();
  });
  els.btnSimClearStorage.addEventListener("click", () => {
    if (!window.confirm("Tens a certeza que queres apagar todos os dados (resultados e progresso da quinta)?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(FARM_KEY);
    localStorage.removeItem(DRAFT_KEY);
    state.farm = loadFarmState();
    state.daysHistory = {};
    state.selectedResultDay = null;
    state.selectedResultEx = null;
    state.expandedDays = {};
    renderExerciseMenu();
    renderFarmWidget();
  });

  // Training flow
  function startPractice() {
    state.isPractice = true;
    state.totalTrials = 1;
    state.currentExercise = 1;
    state.trialIndex = 0;
    state.snr = INITIAL_SNR;
    state.trialsLog = [];
    showView("training");
    els.trainingTitle.textContent = "Exercício Teste";
    els.trainingVoice.textContent = "Sem ruído";
    els.progressBar.setAttribute("aria-valuemax", "1");
    startNextTrial();
  }

  function startExercise(exNum) {
    const existingDraft = getActiveTodayDraft();
    if (existingDraft && existingDraft.exercise !== exNum) {
      const ok = window.confirm(
        `Tens o Exercício ${existingDraft.exercise} por terminar (${existingDraft.trialsLog.length}/${TOTAL_TRIALS}). Queres descartá-lo e começar o Exercício ${exNum}?`
      );
      if (!ok) return;
      clearDraft();
    }
    state.isPractice = false;
    state.totalTrials = TOTAL_TRIALS;
    state.currentExercise = exNum;
    state.trialIndex = 0;
    state.snr = INITIAL_SNR;
    state.trialsLog = [];
    showView("training");
    els.trainingTitle.textContent = `Exercício ${exNum}`;
    els.trainingVoice.textContent = getExerciseVoiceLabel(exNum);
    els.progressBar.setAttribute("aria-valuemax", String(TOTAL_TRIALS));
    startNextTrial();
  }

  function resumeExerciseFromDraft(draft) {
    state.isPractice = false;
    state.totalTrials = TOTAL_TRIALS;
    state.currentExercise = draft.exercise;
    state.trialsLog = draft.trialsLog.slice();
    state.trialIndex = state.trialsLog.length;
    state.snr = typeof draft.snr === "number" ? draft.snr : INITIAL_SNR;
    showView("training");
    els.trainingTitle.textContent = `Exercício ${draft.exercise}`;
    els.trainingVoice.textContent = getExerciseVoiceLabel(draft.exercise);
    els.progressBar.setAttribute("aria-valuemax", String(TOTAL_TRIALS));
    startNextTrial();
  }

  async function startNextTrial() {
    const token = state.sessionToken;
    if (state.trialIndex >= state.totalTrials) {
      finishExercise();
      return;
    }
    state.targetDigits = generateThreeDigits();
    state.selectedDigits = [];
    state.repeatsLeft = MAX_REPEATS;
    state.isFeedback = false;
    updateTrainingUI();

    if (!state.fastMode) {
      const completed = await runCountdown(3, token);
      if (!completed || token !== state.sessionToken) return;
    }
    await playCurrentStimulus(token);
  }

  function updateTrainingUI() {
    const pct = (state.trialIndex / state.totalTrials) * 100;
    els.progressFill.style.width = `${pct}%`;
    els.progressBar.setAttribute("aria-valuenow", String(state.trialIndex));
    els.snrValue.textContent = state.isPractice ? "Sem ruído" : formatSnr(state.snr);
    els.trialCounter.textContent = `Sequência ${state.trialIndex + 1} de ${state.totalTrials}`;
    els.repeatsLeft.textContent = String(state.repeatsLeft);
    els.btnRepeat.disabled = state.repeatsLeft <= 0 || state.isPlaying || state.isFeedback;
    els.btnNoHear.disabled = state.isPlaying || state.isFeedback;
    els.btnNextTrial.classList.add("hidden");

    els.slots.forEach((slot, idx) => {
      const val = state.selectedDigits[idx];
      slot.textContent = val !== undefined ? val : "—";
      slot.className = "slot" + (val !== undefined ? " filled" : "");
    });

    els.feedbackBanner.textContent = "";
    els.feedbackBanner.className = "feedback-banner";

    const locked = state.isPlaying || state.isFeedback;
    els.keypadKeys.forEach((k) => (k.disabled = locked));
    els.btnClear.disabled = locked || state.selectedDigits.length === 0;
    els.btnSubmit.disabled = locked || state.selectedDigits.length !== 3;
  }

  async function runCountdown(seconds, token) {
    state.isPlaying = true;
    els.keypadKeys.forEach((k) => (k.disabled = true));
    els.btnClear.disabled = true;
    els.btnSubmit.disabled = true;
    els.btnRepeat.disabled = true;
    els.btnNoHear.disabled = true;

    const overlay = els.countdownOverlay;
    const numEl = els.countdownNumber;
    overlay.classList.remove("hidden");
    try {
      for (let s = seconds; s >= 1; s--) {
        if (token !== state.sessionToken) return false;
        numEl.textContent = String(s);
        numEl.classList.remove("pop");
        void numEl.offsetWidth;
        numEl.classList.add("pop");
        audio.playChime(s);
        await audio.delay(900);
        if (token !== state.sessionToken) return false;
      }
      return token === state.sessionToken;
    } finally {
      overlay.classList.add("hidden");
      if (token === state.sessionToken) {
        state.isPlaying = false;
      }
    }
  }

  async function playCurrentStimulus(token = state.sessionToken) {
    if (token !== state.sessionToken) return;
    state.isPlaying = true;
    els.audioStatus.textContent = "A reproduzir…";
    updateTrainingUI();

    const gender = getExerciseGender(state.currentExercise);
    const useNoise = !state.isPractice && !state.muteNoise;
    const snrForAudio = state.isPractice ? null : state.snr;

    const finished = await audio.playSequence(
      state.targetDigits,
      gender,
      snrForAudio,
      useNoise,
      state.muteVoice,
      state.playbackSpeed,
      state.fastMode
    );

    if (!finished || token !== state.sessionToken) return;

    state.isPlaying = false;
    els.audioStatus.textContent = "Escolhe os 3 números";
    updateTrainingUI();
  }

  els.btnRepeat.addEventListener("click", async () => {
    if (state.repeatsLeft <= 0 || state.isPlaying || state.isFeedback) return;
    state.repeatsLeft--;
    await playCurrentStimulus(state.sessionToken);
  });

  els.keypadKeys.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.isPlaying || state.isFeedback || state.selectedDigits.length >= 3) return;
      state.selectedDigits.push(Number(btn.dataset.digit));
      updateTrainingUI();
    });
  });

  els.btnClear.addEventListener("click", () => {
    if (state.isPlaying || state.isFeedback || !state.selectedDigits.length) return;
    state.selectedDigits.pop();
    updateTrainingUI();
  });

  function advanceAfterFeedback(token) {
    if (token !== state.sessionToken) return;
    if (state.fastMode) {
      clearAutoNextTimer();
      els.btnNextTrial.classList.add("hidden");
      state.autoNextTimer = setTimeout(() => {
        state.autoNextTimer = null;
        if (token !== state.sessionToken || !state.isFeedback || !views.training.classList.contains("active")) {
          return;
        }
        state.trialIndex++;
        startNextTrial();
      }, 1000);
    } else {
      els.btnNextTrial.classList.remove("hidden");
    }
  }

  els.btnNextTrial.addEventListener("click", () => {
    clearAutoNextTimer();
    els.btnNextTrial.classList.add("hidden");
    state.trialIndex++;
    startNextTrial();
  });

  els.btnSubmit.addEventListener("click", submitAnswer);

  els.btnNoHear.addEventListener("click", async () => {
    if (state.isPlaying || state.isFeedback) return;
    const token = state.sessionToken;
    state.isFeedback = true;
    els.keypadKeys.forEach((k) => (k.disabled = true));
    els.btnClear.disabled = true;
    els.btnSubmit.disabled = true;
    els.btnRepeat.disabled = true;
    els.btnNoHear.disabled = true;

    state.trialsLog.push({
      trial: state.trialIndex + 1,
      target: state.targetDigits.join("-"),
      response: "—",
      snr: state.snr,
      correct: false
    });

    els.slots.forEach((s, idx) => {
      s.textContent = state.targetDigits[idx];
      s.className = "slot incorrect";
    });
    els.feedbackBanner.textContent = `Sem problema! A resposta correta era: ${state.targetDigits.join("-")}`;
    els.feedbackBanner.className = "feedback-banner err";
    els.audioStatus.textContent = state.isPractice ? "Sem problema! Podes avançar." : "S/R ajustada: +2 dB";
    if (!state.isPractice) {
      state.snr = Math.min(MAX_SNR, state.snr + SNR_STEP);
      saveDraft();
    }
    audio.playErrorSound();
    if (!state.fastMode) {
      await audio.delay(2000);
      if (token !== state.sessionToken) return;
    }
    advanceAfterFeedback(token);
  });

  async function submitAnswer() {
    if (state.isPlaying || state.isFeedback || state.selectedDigits.length !== 3) return;
    const token = state.sessionToken;

    state.isFeedback = true;
    els.keypadKeys.forEach((k) => (k.disabled = true));
    els.btnClear.disabled = true;
    els.btnSubmit.disabled = true;
    els.btnRepeat.disabled = true;
    els.btnNoHear.disabled = true;

    const correct = state.targetDigits.every((d, i) => d === state.selectedDigits[i]);
    const currentSnr = state.snr;

    state.trialsLog.push({
      trial: state.trialIndex + 1,
      target: state.targetDigits.join("-"),
      response: state.selectedDigits.join("-"),
      snr: currentSnr,
      correct
    });

    if (correct) {
      els.slots.forEach((s) => s.classList.add("correct"));
      els.feedbackBanner.textContent = "Correto! Muito bem.";
      els.feedbackBanner.className = "feedback-banner ok";
      els.audioStatus.textContent = state.isPractice ? "Resposta correta!" : "S/R ajustada: -2 dB";
      if (!state.isPractice) {
        state.snr = Math.max(MIN_SNR, state.snr - SNR_STEP);
        saveDraft();
      }
      audio.playSuccessSound();
      if (!state.fastMode) {
        await audio.delay(2000);
        if (token !== state.sessionToken) return;
      }
    } else {
      els.slots.forEach((s) => s.classList.add("incorrect"));
      els.feedbackBanner.textContent = `Quase lá! A tua resposta: ${state.selectedDigits.join("-")} · Resposta correta: ${state.targetDigits.join("-")}`;
      els.feedbackBanner.className = "feedback-banner err";
      els.audioStatus.textContent = state.isPractice ? "Resposta incorreta" : "S/R ajustada: +2 dB";
      if (!state.isPractice) {
        state.snr = Math.min(MAX_SNR, state.snr + SNR_STEP);
        saveDraft();
      }
      audio.playErrorSound();
      if (!state.fastMode) {
        await audio.delay(2000);
        if (token !== state.sessionToken) return;
      }
    }

    advanceAfterFeedback(token);
  }

  function finishExercise() {
    if (state.isPractice) {
      showView("practiceConfirm");
      return;
    }

    clearDraft();
    const { correctCount, avgSnr, bestSnr } = computeExerciseMetrics(state.trialsLog, state.snr);
    const dayNum = getCurrentDayNumber();
    const dateStr = formatDateForDayNumber(dayNum);

    if (!state.daysHistory[dayNum]) {
      state.daysHistory[dayNum] = {
        dayNumber: dayNum,
        date: dateStr,
        exercises: {}
      };
    }
    state.daysHistory[dayNum].exercises[state.currentExercise] = {
      exercise: state.currentExercise,
      voice: getExerciseVoiceLabel(state.currentExercise),
      date: dateStr,
      correctCount,
      finalSnr: state.snr,
      avgSnr,
      bestSnr,
      trials: state.trialsLog
    };
    saveDaysHistory();
    state.selectedResultDay = dayNum;
    state.selectedResultEx = state.currentExercise;
    state.expandedDays[dayNum] = true;

    const doneToday = getCompletedCountForDay(dayNum);
    if (doneToday >= TOTAL_EXERCISES && !state.farm.fedDays[dayNum]) {
      showView("menu");
      openFoodModal();
    } else {
      showView("results");
    }
  }

  // CSV Export
  function escapeCsvCell(val) {
    const str = val === null || val === undefined ? "" : String(val);
    if (/[;"\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportResultsCsv() {
    const dayKeys = Object.keys(state.daysHistory)
      .filter((d) => state.daysHistory[d] && Object.keys(state.daysHistory[d].exercises || {}).length > 0)
      .sort((a, b) => Number(a) - Number(b));
    if (!dayKeys.length) return;

    const headers = [
      "Dia",
      "Data",
      "Exercicio",
      "Voz",
      "Acertos",
      "Total_Sequencias",
      "Percentagem_Acerto",
      "SR_Final_dB",
      "SRT_Media_dB",
      "Melhor_SR_dB",
      "Sequencia",
      "Alvo",
      "Resposta",
      "SR_Sequencia_dB",
      "Correto"
    ];

    const rows = [headers.join(";")];
    dayKeys.forEach((dayKey) => {
      const entry = state.daysHistory[dayKey];
      const exKeys = Object.keys(entry.exercises || {}).sort((a, b) => Number(a) - Number(b));
      exKeys.forEach((exKey) => {
        const rec = entry.exercises[exKey];
        const trials = Array.isArray(rec.trials) ? rec.trials : [];
        const total = trials.length;
        const pct = total > 0 && typeof rec.correctCount === "number"
          ? Math.round((rec.correctCount / total) * 100)
          : "";
        if (trials.length === 0) {
          rows.push(
            [
              dayKey,
              rec.date || entry.date || "",
              rec.exercise,
              rec.voice || "",
              rec.correctCount ?? "",
              total,
              pct,
              rec.finalSnr ?? "",
              rec.avgSnr ?? "",
              rec.bestSnr ?? "",
              "",
              "",
              "",
              "",
              ""
            ]
              .map(escapeCsvCell)
              .join(";")
          );
        } else {
          trials.forEach((t) => {
            rows.push(
              [
                dayKey,
                rec.date || entry.date || "",
                rec.exercise,
                rec.voice || "",
                rec.correctCount ?? "",
                total,
                pct,
                rec.finalSnr ?? "",
                rec.avgSnr ?? "",
                rec.bestSnr ?? "",
                t.trial,
                t.target,
                t.response,
                t.snr,
                t.correct ? "Sim" : "Não"
              ]
                .map(escapeCsvCell)
                .join(";")
            );
          });
        }
      });
    });

    const csvContent = "\uFEFF" + rows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `teste3digitos_resultados_${todayIso()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  els.btnExportCsv.addEventListener("click", exportResultsCsv);

  // Print / PDF Clinical Report
  function escapeHtml(val) {
    return String(val === null || val === undefined ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function printResultsPdf() {
    const dayKeys = Object.keys(state.daysHistory)
      .filter((d) => state.daysHistory[d] && Object.keys(state.daysHistory[d].exercises || {}).length > 0)
      .sort((a, b) => Number(a) - Number(b));
    if (!dayKeys.length || !els.printReport) return;

    // Ensure both charts are freshly drawn before capturing
    if (state.selectedResultDay && state.selectedResultEx) {
      drawSelectedResult(state.selectedResultDay, state.selectedResultEx);
    }
    drawLongitudinalChart();

    const selEntry = state.daysHistory[state.selectedResultDay];
    const selRec = selEntry && selEntry.exercises ? selEntry.exercises[state.selectedResultEx] : null;
    const chartDataUrl = els.snrChart ? els.snrChart.toDataURL("image/png") : "";
    const longitudinalDataUrl = els.longitudinalChart ? els.longitudinalChart.toDataURL("image/png") : "";

    // Aggregate global summary across all recorded exercises
    let totalExercisesDone = 0;
    let totalCorrect = 0;
    let totalTrialsAll = 0;
    const femaleSrts = [];
    const maleSrts = [];
    const summaryRowsHtml = [];

    dayKeys.forEach((dayKey) => {
      const entry = state.daysHistory[dayKey];
      const exKeys = Object.keys(entry.exercises || {}).sort((a, b) => Number(a) - Number(b));
      exKeys.forEach((exKey) => {
        const rec = entry.exercises[exKey];
        totalExercisesDone++;
        const trials = Array.isArray(rec.trials) ? rec.trials : [];
        const hasStats = trials.length > 0 && typeof rec.correctCount === "number";
        if (hasStats) {
          totalCorrect += rec.correctCount;
          totalTrialsAll += trials.length;
        }
        if (typeof rec.avgSnr === "number" && !Number.isNaN(rec.avgSnr)) {
          if (Number(exKey) <= 3) femaleSrts.push(rec.avgSnr);
          else maleSrts.push(rec.avgSnr);
        }
        const accText = hasStats
          ? `${rec.correctCount}/${trials.length} (${Math.round((rec.correctCount / trials.length) * 100)}%)`
          : "—";
        summaryRowsHtml.push(`
          <tr>
            <td>Dia ${escapeHtml(dayKey)}</td>
            <td>${escapeHtml(rec.date || entry.date || "—")}</td>
            <td>Exercício ${escapeHtml(exKey)}</td>
            <td>${escapeHtml(rec.voice || getExerciseVoiceLabel(Number(exKey)))}</td>
            <td>${escapeHtml(accText)}</td>
            <td>${escapeHtml(formatSnr(rec.finalSnr))}</td>
            <td>${escapeHtml(formatSnr(rec.avgSnr))}</td>
            <td>${escapeHtml(formatSnr(rec.bestSnr))}</td>
          </tr>
        `);
      });
    });

    const meanOf = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null);
    const globalPct = totalTrialsAll > 0 ? `${Math.round((totalCorrect / totalTrialsAll) * 100)}%` : "—";
    const meanFemaleSrt = formatSnr(meanOf(femaleSrts));
    const meanMaleSrt = formatSnr(meanOf(maleSrts));

    let selectedDetailHtml = "";
    if (selRec) {
      const selTrials = Array.isArray(selRec.trials) ? selRec.trials : [];
      const selAcc = selTrials.length > 0 && typeof selRec.correctCount === "number"
        ? `${selRec.correctCount}/${selTrials.length} (${Math.round((selRec.correctCount / selTrials.length) * 100)}%)`
        : "—";

      const renderTrialRows = (subset) =>
        subset
          .map(
            (t) => `
          <tr>
            <td>${escapeHtml(t.trial)}</td>
            <td>${escapeHtml(t.target)}</td>
            <td>${escapeHtml(t.response)}</td>
            <td>${escapeHtml(formatSnr(t.snr))}</td>
            <td class="${t.correct ? "pr-badge-ok" : "pr-badge-err"}">${t.correct ? "Acerto" : "Erro"}</td>
          </tr>`
          )
          .join("");

      const mid = Math.ceil(selTrials.length / 2);
      const leftTrials = selTrials.slice(0, mid);
      const rightTrials = selTrials.slice(mid);

      selectedDetailHtml = `
        <div class="pr-section">
          <h2 class="pr-section-title">Exercício selecionado — Dia ${escapeHtml(state.selectedResultDay)} · Exercício ${escapeHtml(state.selectedResultEx)} (${escapeHtml(selRec.voice || "")})</h2>
          <div class="pr-kpi-grid">
            <div class="pr-kpi"><span>Respostas corretas</span><strong>${escapeHtml(selAcc)}</strong></div>
            <div class="pr-kpi"><span>S/R final</span><strong>${escapeHtml(formatSnr(selRec.finalSnr))}</strong></div>
            <div class="pr-kpi"><span>S/R média (SRT)</span><strong>${escapeHtml(formatSnr(selRec.avgSnr))}</strong></div>
            <div class="pr-kpi"><span>Melhor S/R</span><strong>${escapeHtml(formatSnr(selRec.bestSnr))}</strong></div>
          </div>
          ${chartDataUrl ? `<img class="pr-chart-img" src="${chartDataUrl}" alt="Gráfico de evolução da S/R" />` : ""}
          <div class="pr-legend">
            <span><i class="dot dot-ok"></i> Acerto (-2 dB)</span>
            <span><i class="dot dot-err"></i> Erro (+2 dB)</span>
          </div>
        </div>
        ${
          selTrials.length
            ? `<div class="pr-section">
                <h2 class="pr-section-title">Registo detalhado das sequências</h2>
                <div class="pr-trials-grid">
                  <table class="pr-table">
                    <thead><tr><th>#</th><th>Alvo</th><th>Resposta</th><th>S/R</th><th>Resultado</th></tr></thead>
                    <tbody>${renderTrialRows(leftTrials)}</tbody>
                  </table>
                  <table class="pr-table">
                    <thead><tr><th>#</th><th>Alvo</th><th>Resposta</th><th>S/R</th><th>Resultado</th></tr></thead>
                    <tbody>${renderTrialRows(rightTrials)}</tbody>
                  </table>
                </div>
              </div>`
            : ""
        }
      `;
    }

    const generatedAt = new Date().toLocaleString("pt-PT");
    els.printReport.innerHTML = `
      <header class="pr-header">
        <div>
          <h1 class="pr-title">Teste dos Três Dígitos — Relatório de Resultados</h1>
          <p class="pr-subtitle">Reabilitação Auditiva 26/27 · Protocolo adaptativo 3 dígitos em ruído (65 dBA, 1 m, 0° azimute)</p>
        </div>
        <div class="pr-meta">
          <div><strong>Gerado em:</strong> ${escapeHtml(generatedAt)}</div>
          <div><strong>Dias registados:</strong> ${dayKeys.length}</div>
        </div>
      </header>

      <div class="pr-patient-row">
        <div><strong>Utente / Criança:</strong> _________________________________</div>
        <div><strong>Audiologista:</strong> _________________________________</div>
      </div>

      <div class="pr-section">
        <h2 class="pr-section-title">Resumo global</h2>
        <div class="pr-kpi-grid">
          <div class="pr-kpi"><span>Exercícios concluídos</span><strong>${totalExercisesDone}</strong></div>
          <div class="pr-kpi"><span>Acerto global</span><strong>${escapeHtml(globalPct)}</strong></div>
          <div class="pr-kpi"><span>SRT média (Voz fem.)</span><strong>${escapeHtml(meanFemaleSrt)}</strong></div>
          <div class="pr-kpi"><span>SRT média (Voz masc.)</span><strong>${escapeHtml(meanMaleSrt)}</strong></div>
        </div>
        ${
          longitudinalDataUrl
            ? `<img class="pr-chart-img" src="${longitudinalDataUrl}" alt="Evolução longitudinal da SRT" />
               <div class="pr-legend">
                 <span><i class="dot dot-female"></i> Voz feminina (SRT média)</span>
                 <span><i class="dot dot-male"></i> Voz masculina (SRT média)</span>
               </div>`
            : ""
        }
      </div>

      ${selectedDetailHtml}

      <div class="pr-section">
        <h2 class="pr-section-title">Histórico completo de exercícios</h2>
        <table class="pr-table">
          <thead>
            <tr>
              <th>Dia</th>
              <th>Data</th>
              <th>Exercício</th>
              <th>Voz</th>
              <th>Acerto</th>
              <th>S/R Final</th>
              <th>S/R Média (SRT)</th>
              <th>Melhor S/R</th>
            </tr>
          </thead>
          <tbody>${summaryRowsHtml.join("")}</tbody>
        </table>
      </div>

      <footer class="pr-footer">
        Nota clínica: S/R média (SRT) calculada nas sequências 5 a 25 (+ S/R seguinte), descartando as 4 sequências iniciais de adaptação.
      </footer>
    `;

    window.print();
  }

  els.btnExportPdf.addEventListener("click", printResultsPdf);

  // Results & Accordion List
  function renderResults() {
    const dayKeys = Object.keys(state.daysHistory)
      .filter((d) => state.daysHistory[d] && Object.keys(state.daysHistory[d].exercises || {}).length > 0)
      .sort((a, b) => Number(b) - Number(a));

    if (!dayKeys.length) {
      els.resultsEmpty.classList.remove("hidden");
      els.resultsDaysList.classList.add("hidden");
      els.resultsContent.classList.add("hidden");
      els.btnExportPdf.classList.add("hidden");
      els.btnExportCsv.classList.add("hidden");
      return;
    }

    els.resultsEmpty.classList.add("hidden");
    els.resultsDaysList.classList.remove("hidden");
    els.btnExportPdf.classList.remove("hidden");
    els.btnExportCsv.classList.remove("hidden");

    if (!state.selectedResultDay || !state.daysHistory[state.selectedResultDay]) {
      state.selectedResultDay = Number(dayKeys[0]);
    }
    const selDayEntry = state.daysHistory[state.selectedResultDay];
    const exKeysInSelDay = Object.keys(selDayEntry.exercises || {}).sort((a, b) => Number(a) - Number(b));
    if (!state.selectedResultEx || !selDayEntry.exercises[state.selectedResultEx]) {
      state.selectedResultEx = Number(exKeysInSelDay[0]);
    }
    if (state.expandedDays[state.selectedResultDay] === undefined) {
      state.expandedDays[state.selectedResultDay] = true;
    }

    els.resultsDaysList.innerHTML = "";
    dayKeys.forEach((dayKey) => {
      const dayNum = Number(dayKey);
      const entry = state.daysHistory[dayKey];
      const exKeys = Object.keys(entry.exercises || {}).sort((a, b) => Number(a) - Number(b));
      const isExpanded = !!state.expandedDays[dayNum];

      const wrapper = document.createElement("div");
      wrapper.className = "day-accordion";

      const header = document.createElement("button");
      header.type = "button";
      header.className = "day-accordion-header";
      header.innerHTML = `
        <span>${isExpanded ? "▾" : "▸"} Dia ${dayNum}</span>
        <span class="day-accordion-meta">${entry.date || ""} · ${exKeys.length}/6 exercícios</span>
      `;
      header.addEventListener("click", () => {
        state.expandedDays[dayNum] = !state.expandedDays[dayNum];
        renderResults();
      });

      const body = document.createElement("div");
      body.className = `day-accordion-body${isExpanded ? "" : " collapsed"}`;
      exKeys.forEach((exKey) => {
        const exNum = Number(exKey);
        const rec = entry.exercises[exKey];
        const btn = document.createElement("button");
        btn.type = "button";
        const active = dayNum === Number(state.selectedResultDay) && exNum === Number(state.selectedResultEx);
        btn.className = `day-ex-btn${active ? " active" : ""}`;
        const pctLabel =
          Array.isArray(rec.trials) && rec.trials.length > 0 && typeof rec.correctCount === "number"
            ? `${Math.round((rec.correctCount / rec.trials.length) * 100)}%`
            : "—";
        btn.textContent = `Ex. ${exNum} (${pctLabel})`;
        btn.addEventListener("click", () => {
          state.selectedResultDay = dayNum;
          state.selectedResultEx = exNum;
          renderResults();
        });
        body.appendChild(btn);
      });

      wrapper.appendChild(header);
      wrapper.appendChild(body);
      els.resultsDaysList.appendChild(wrapper);
    });

    els.resultsContent.classList.remove("hidden");
    drawSelectedResult(state.selectedResultDay, state.selectedResultEx);
    drawLongitudinalChart();
  }

  els.btnClearHistory.addEventListener("click", () => {
    if (!window.confirm("Tens a certeza que queres apagar todos os resultados guardados? Esta ação não pode ser desfeita.")) {
      return;
    }
    state.daysHistory = {};
    state.selectedResultDay = null;
    state.selectedResultEx = null;
    state.expandedDays = {};
    saveDaysHistory();
    renderResults();
  });

  function drawSelectedResult(dayNum, exNum) {
    const entry = state.daysHistory[dayNum];
    const rec = entry && entry.exercises ? entry.exercises[exNum] : null;
    if (!rec) return;

    const trials = Array.isArray(rec.trials) ? rec.trials : [];
    els.resultsTitle.textContent = `Resultados — Dia ${dayNum}`;
    els.resultsDetailTitle.textContent = `Dia ${dayNum} · Exercício ${exNum} (${rec.voice || getExerciseVoiceLabel(exNum)})`;

    if (trials.length > 0 && typeof rec.correctCount === "number") {
      els.statAccuracy.textContent = `${rec.correctCount}/${trials.length} (${Math.round((rec.correctCount / trials.length) * 100)}%)`;
    } else {
      els.statAccuracy.textContent = "—";
    }
    els.statFinalSnr.textContent = formatSnr(rec.finalSnr);
    els.statAvgSnr.textContent = formatSnr(rec.avgSnr);
    els.statBestSnr.textContent = formatSnr(rec.bestSnr);

    drawSnrChart(trials);
  }

  function drawSnrChart(trials) {
    const canvas = els.snrChart;
    const ctx = canvas.getContext("2d");
    const w = 840;
    const h = 300;
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = { top: 24, right: 24, bottom: 38, left: 52 };
    ctx.clearRect(0, 0, w, h);

    const minY = -20;
    const maxY = 20;
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const xFor = (i) => pad.left + (i / Math.max(1, trials.length - 1)) * plotW;
    const yFor = (snr) => pad.top + ((maxY - snr) / (maxY - minY)) * plotH;

    ctx.strokeStyle = "#e6ecea";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#60726e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let y = minY; y <= maxY; y += 10) {
      const py = yFor(y);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(w - pad.right, py);
      ctx.stroke();
      ctx.fillText(`${y > 0 ? "+" : ""}${y} dB`, pad.left - 8, py);
    }

    ctx.strokeStyle = "#b9c9c4";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, yFor(0));
    ctx.lineTo(w - pad.right, yFor(0));
    ctx.stroke();
    ctx.setLineDash([]);

    if (!trials.length) return;

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    [1, 5, 10, 15, 20, 25].forEach((n) => {
      if (n <= trials.length) {
        ctx.fillText(String(n), xFor(n - 1), h - pad.bottom + 10);
      }
    });

    ctx.strokeStyle = "#3f7368";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    trials.forEach((t, i) => {
      const px = xFor(i);
      const py = yFor(t.snr);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    trials.forEach((t, i) => {
      const px = xFor(i);
      const py = yFor(t.snr);
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = t.correct ? "#2e8b67" : "#c45750";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  function drawLongitudinalChart() {
    const canvas = els.longitudinalChart;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = 840;
    const h = 280;
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = { top: 24, right: 24, bottom: 40, left: 54 };
    ctx.clearRect(0, 0, w, h);

    const dayKeys = Object.keys(state.daysHistory)
      .filter((d) => state.daysHistory[d] && Object.keys(state.daysHistory[d].exercises || {}).length > 0)
      .map(Number)
      .sort((a, b) => a - b);

    const minY = -20;
    const maxY = 20;
    const maxDay = Math.max(TOTAL_DAYS, dayKeys.length ? dayKeys[dayKeys.length - 1] : TOTAL_DAYS);
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const xForDay = (day) => pad.left + ((day - 1) / Math.max(1, maxDay - 1)) * plotW;
    const yFor = (snr) => pad.top + ((maxY - snr) / (maxY - minY)) * plotH;

    // Horizontal grid & Y labels
    ctx.strokeStyle = "#e6ecea";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#60726e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let y = minY; y <= maxY; y += 10) {
      const py = yFor(y);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(w - pad.right, py);
      ctx.stroke();
      ctx.fillText(`${y > 0 ? "+" : ""}${y} dB`, pad.left - 8, py);
    }

    // Week separators (Days 8, 15, 22)
    ctx.strokeStyle = "#eef2f0";
    ctx.setLineDash([3, 4]);
    [8, 15, 22].forEach((wkStart) => {
      if (wkStart <= maxDay) {
        const px = xForDay(wkStart);
        ctx.beginPath();
        ctx.moveTo(px, pad.top);
        ctx.lineTo(px, h - pad.bottom);
        ctx.stroke();
      }
    });

    // 0 dB reference line
    ctx.strokeStyle = "#b9c9c4";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, yFor(0));
    ctx.lineTo(w - pad.right, yFor(0));
    ctx.stroke();
    ctx.setLineDash([]);

    // X axis labels (Days 1, 7, 14, 21, 28)
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#60726e";
    const ticks = [1, 7, 14, 21, 28];
    if (maxDay > 28 && !ticks.includes(maxDay)) ticks.push(maxDay);
    ticks.forEach((d) => {
      if (d <= maxDay) {
        ctx.fillText(`Dia ${d}`, xForDay(d), h - pad.bottom + 10);
      }
    });

    // Compute daily mean SRT for female (1..3) and male (4..6) voices
    const femalePts = [];
    const malePts = [];

    dayKeys.forEach((dayNum) => {
      const exMap = state.daysHistory[dayNum].exercises || {};
      const fVals = [];
      const mVals = [];
      Object.keys(exMap).forEach((k) => {
        const exNum = Number(k);
        const rec = exMap[k];
        if (rec && typeof rec.avgSnr === "number" && !Number.isNaN(rec.avgSnr)) {
          if (exNum <= 3) fVals.push(rec.avgSnr);
          else mVals.push(rec.avgSnr);
        }
      });
      if (fVals.length) {
        femalePts.push({ day: dayNum, srt: fVals.reduce((a, b) => a + b, 0) / fVals.length });
      }
      if (mVals.length) {
        malePts.push({ day: dayNum, srt: mVals.reduce((a, b) => a + b, 0) / mVals.length });
      }
    });

    const drawSeries = (pts, color) => {
      if (!pts.length) return;
      if (pts.length > 1) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          const px = xForDay(pt.day);
          const py = yFor(pt.srt);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
      pts.forEach((pt) => {
        const px = xForDay(pt.day);
        const py = yFor(pt.srt);
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      });
    };

    drawSeries(femalePts, "#3f7368");
    drawSeries(malePts, "#e07a5f");
  }

  renderExerciseMenu();
});
