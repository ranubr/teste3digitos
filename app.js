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

  const audio = new AudioEngine();

  const state = {
    autoSubmit: false,
    wizardStep: 0,
    currentExercise: null,
    trialIndex: 0,
    snr: INITIAL_SNR,
    repeatsLeft: MAX_REPEATS,
    targetDigits: [],
    selectedDigits: [],
    trialsLog: [],
    isPlaying: false,
    isFeedback: false,
    history: loadHistory()
  };

  const views = {
    setup: document.getElementById("view-setup"),
    menu: document.getElementById("view-menu"),
    training: document.getElementById("view-training"),
    results: document.getElementById("view-results")
  };

  const els = {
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
    toggleAutoSubmit: document.getElementById("toggle-auto-submit"),
    btnGoMenu: document.getElementById("btn-go-menu"),
    btnBackSetup: document.getElementById("btn-back-setup"),
    btnViewAllResults: document.getElementById("btn-view-all-results"),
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
    repeatsLeft: document.getElementById("repeats-left"),
    resultsTitle: document.getElementById("results-title"),
    resultsSelect: document.getElementById("results-select"),
    resultsEmpty: document.getElementById("results-empty"),
    resultsContent: document.getElementById("results-content"),
    statAccuracy: document.getElementById("stat-accuracy"),
    statFinalSnr: document.getElementById("stat-final-snr"),
    statAvgSnr: document.getElementById("stat-avg-snr"),
    statBestSnr: document.getElementById("stat-best-snr"),
    snrChart: document.getElementById("snr-chart"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    btnResultsMenu: document.getElementById("btn-results-menu")
  };

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
    } catch (_) {}
  }

  function stopAllAudio() {
    audio.stopCalibration();
    audio.stopBackgroundNoise();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    els.btnCalibrate.textContent = "Ouvir som de calibração";
    els.calibrationStatus.textContent = "Parado";
    els.calibrationStatus.classList.add("muted");
  }

  function showView(name) {
    stopAllAudio();
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
    if (name === "menu") renderExerciseMenu();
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
    return `${val > 0 ? "+" : ""}${val} dB`;
  }

  function generateThreeDigits() {
    const digits = [];
    for (let i = 0; i < 3; i++) {
      digits.push(Math.floor(Math.random() * 10));
    }
    return digits;
  }

  // Navigation
  els.navSetup.addEventListener("click", () => {
    goToWizardStep(0);
    showView("setup");
  });
  els.navMenu.addEventListener("click", () => showView("menu"));
  els.navResults.addEventListener("click", () => showView("results"));
  els.btnGoMenu.addEventListener("click", () => showView("menu"));
  els.btnBackSetup.addEventListener("click", () => {
    goToWizardStep(0);
    showView("setup");
  });
  els.btnViewAllResults.addEventListener("click", () => showView("results"));
  els.btnResultsMenu.addEventListener("click", () => showView("menu"));
  els.btnExitTraining.addEventListener("click", () => showView("menu"));

  // Wizard step buttons
  els.btnStep1Next.addEventListener("click", () => goToWizardStep(1));
  els.btnStep2Back.addEventListener("click", () => goToWizardStep(0));
  els.btnStep2Next.addEventListener("click", () => goToWizardStep(2));
  els.btnStep3Back.addEventListener("click", () => goToWizardStep(1));

  // Calibration button
  els.btnCalibrate.addEventListener("click", () => {
    const active = audio.toggleCalibration();
    els.btnCalibrate.textContent = active ? "Parar som de calibração" : "Ouvir som de calibração";
    els.calibrationStatus.textContent = active ? "A reproduzir…" : "Parado";
    els.calibrationStatus.classList.toggle("muted", !active);
  });

  els.toggleAutoSubmit.addEventListener("change", (e) => {
    state.autoSubmit = e.target.checked;
  });

  // Exercise menu
  function renderExerciseMenu() {
    els.exerciseGrid.innerHTML = "";
    for (let i = 1; i <= TOTAL_EXERCISES; i++) {
      const rec = state.history[i];
      const card = document.createElement("div");
      card.className = `exercise-card${rec ? " done" : ""}`;

      const accuracy = rec
        ? `${Math.round((rec.correctCount / rec.trials.length) * 100)}% acerto · S/R ${formatSnr(rec.finalSnr)}`
        : "25 sequências · ~5 min";

      card.innerHTML = `
        <h3>Exercício ${i}</h3>
        <span class="voice-badge">${getExerciseVoiceLabel(i)}</span>
        <p class="exercise-meta">${accuracy}</p>
        <button class="btn-primary" type="button">
          ${rec ? "Repetir" : "Começar"}
        </button>
      `;

      card.querySelector("button").addEventListener("click", () => startExercise(i));
      els.exerciseGrid.appendChild(card);
    }
  }

  // Training flow
  function startExercise(exNum) {
    state.currentExercise = exNum;
    state.trialIndex = 0;
    state.snr = INITIAL_SNR;
    state.trialsLog = [];
    showView("training");
    els.trainingTitle.textContent = `Exercício ${exNum}`;
    els.trainingVoice.textContent = getExerciseVoiceLabel(exNum);
    startNextTrial();
  }

  async function startNextTrial() {
    if (state.trialIndex >= TOTAL_TRIALS) {
      finishExercise();
      return;
    }
    state.targetDigits = generateThreeDigits();
    state.selectedDigits = [];
    state.repeatsLeft = MAX_REPEATS;
    state.isFeedback = false;
    updateTrainingUI();
    await playCurrentStimulus();
  }

  function updateTrainingUI() {
    const pct = (state.trialIndex / TOTAL_TRIALS) * 100;
    els.progressFill.style.width = `${pct}%`;
    els.progressBar.setAttribute("aria-valuenow", String(state.trialIndex));
    els.snrValue.textContent = formatSnr(state.snr);
    els.trialCounter.textContent = `Sequência ${state.trialIndex + 1} de ${TOTAL_TRIALS}`;
    els.repeatsLeft.textContent = String(state.repeatsLeft);
    els.btnRepeat.disabled = state.repeatsLeft <= 0 || state.isPlaying || state.isFeedback;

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

  async function playCurrentStimulus() {
    state.isPlaying = true;
    els.audioStatus.textContent = "A reproduzir…";
    updateTrainingUI();

    const gender = getExerciseGender(state.currentExercise);
    await audio.playSequence(state.targetDigits, gender, state.snr, true);

    state.isPlaying = false;
    els.audioStatus.textContent = "Escolha os 3 números";
    updateTrainingUI();
  }

  els.btnRepeat.addEventListener("click", async () => {
    if (state.repeatsLeft <= 0 || state.isPlaying || state.isFeedback) return;
    state.repeatsLeft--;
    await playCurrentStimulus();
  });

  els.keypadKeys.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.isPlaying || state.isFeedback || state.selectedDigits.length >= 3) return;
      state.selectedDigits.push(Number(btn.dataset.digit));
      updateTrainingUI();
      if (state.autoSubmit && state.selectedDigits.length === 3) {
        submitAnswer();
      }
    });
  });

  els.btnClear.addEventListener("click", () => {
    if (state.isPlaying || state.isFeedback || !state.selectedDigits.length) return;
    state.selectedDigits.pop();
    updateTrainingUI();
  });

  els.btnSubmit.addEventListener("click", submitAnswer);

  async function submitAnswer() {
    if (state.isPlaying || state.isFeedback || state.selectedDigits.length !== 3) return;

    state.isFeedback = true;
    els.keypadKeys.forEach((k) => (k.disabled = true));
    els.btnClear.disabled = true;
    els.btnSubmit.disabled = true;
    els.btnRepeat.disabled = true;

    const correct = state.targetDigits.every((d, i) => d === state.selectedDigits[i]);
    const currentSnr = state.snr;
    const gender = getExerciseGender(state.currentExercise);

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
      els.audioStatus.textContent = "S/R ajustada: -2 dB";
      state.snr = Math.max(MIN_SNR, state.snr - SNR_STEP);
      await audio.delay(1100);
    } else {
      els.slots.forEach((s) => s.classList.add("incorrect"));
      els.feedbackBanner.textContent = `Resposta: ${state.selectedDigits.join("-")} · Correta: ${state.targetDigits.join("-")}`;
      els.feedbackBanner.className = "feedback-banner err";
      els.audioStatus.textContent = "A comparar respostas…";
      state.snr = Math.min(MAX_SNR, state.snr + SNR_STEP);

      await audio.playSequence(state.selectedDigits, gender, null, false);
      await audio.delay(450);
      await audio.playSequence(state.targetDigits, gender, null, false);
      await audio.delay(700);
    }

    state.trialIndex++;
    startNextTrial();
  }

  function finishExercise() {
    const correctCount = state.trialsLog.filter((t) => t.correct).length;
    const snrs = state.trialsLog.map((t) => t.snr);
    const avgSnr = snrs.reduce((a, b) => a + b, 0) / snrs.length;
    const bestSnr = Math.min(...snrs);

    state.history[state.currentExercise] = {
      exercise: state.currentExercise,
      voice: getExerciseVoiceLabel(state.currentExercise),
      date: new Date().toLocaleDateString("pt-PT"),
      correctCount,
      finalSnr: state.snr,
      avgSnr: Number(avgSnr.toFixed(1)),
      bestSnr,
      trials: state.trialsLog
    };
    saveHistory();
    showView("results");
    els.resultsSelect.value = String(state.currentExercise);
    drawSelectedResult(state.currentExercise);
  }

  // Results & Chart
  function renderResults() {
    const keys = Object.keys(state.history).sort((a, b) => Number(a) - Number(b));
    if (!keys.length) {
      els.resultsEmpty.classList.remove("hidden");
      els.resultsContent.classList.add("hidden");
      els.resultsSelect.classList.add("hidden");
      return;
    }

    els.resultsEmpty.classList.add("hidden");
    els.resultsContent.classList.remove("hidden");
    els.resultsSelect.classList.remove("hidden");

    els.resultsSelect.innerHTML = keys
      .map((k) => `<option value="${k}">Exercício ${k} (${state.history[k].voice})</option>`)
      .join("");

    const defaultKey = state.currentExercise && state.history[state.currentExercise]
      ? String(state.currentExercise)
      : keys[keys.length - 1];

    els.resultsSelect.value = defaultKey;
    drawSelectedResult(Number(defaultKey));
  }

  els.resultsSelect.addEventListener("change", (e) => {
    drawSelectedResult(Number(e.target.value));
  });

  els.btnClearHistory.addEventListener("click", () => {
    state.history = {};
    saveHistory();
    renderResults();
  });

  function drawSelectedResult(exNum) {
    const rec = state.history[exNum];
    if (!rec) return;

    els.resultsTitle.textContent = `Resultados — Exercício ${exNum}`;
    els.statAccuracy.textContent = `${rec.correctCount}/${rec.trials.length} (${Math.round((rec.correctCount / rec.trials.length) * 100)}%)`;
    els.statFinalSnr.textContent = formatSnr(rec.finalSnr);
    els.statAvgSnr.textContent = formatSnr(rec.avgSnr);
    els.statBestSnr.textContent = formatSnr(rec.bestSnr);

    drawSnrChart(rec.trials);
  }

  function drawSnrChart(trials) {
    const canvas = els.snrChart;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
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

  renderExerciseMenu();
});
