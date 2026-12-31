/* Built-in Web Audio API engine for 3-digits-in-noise training
 * No external files required: synthesized speech babble noise + built-in browser voices.
 * Fixed speech reference level (65 dBA after calibration) and variable babble noise level.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.noiseSource = null;
    this.noiseGain = null;
    this.calibrationSource = null;
    this.speechRefGain = 0.7;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  createBabbleBuffer(seconds = 6) {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise with gentle multi-talker amplitude modulation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;

      const t = i / sampleRate;
      const mod =
        0.74 +
        0.13 * Math.sin(2 * Math.PI * 3.1 * t) +
        0.08 * Math.sin(2 * Math.PI * 4.7 * t) +
        0.05 * Math.sin(2 * Math.PI * 6.3 * t);
      data[i] = pink * mod;
    }
    return buffer;
  }

  getNoiseGainForSnr(snrDb) {
    const gain = this.speechRefGain * Math.pow(10, -snrDb / 20);
    return Math.min(gain, 2.5);
  }

  startBackgroundNoise(snrDb) {
    this.stopBackgroundNoise();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const buffer = this.createBabbleBuffer();
    if (!buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.45;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    const target = this.getNoiseGainForSnr(snrDb);
    gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.18);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.noiseSource = source;
    this.noiseGain = gain;
  }

  stopBackgroundNoise() {
    if (this.noiseSource && this.noiseGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.noiseGain.gain.cancelScheduledValues(now);
        this.noiseGain.gain.setValueAtTime(this.noiseGain.gain.value, now);
        this.noiseGain.gain.linearRampToValueAtTime(0.0001, now + 0.15);
        this.noiseSource.stop(now + 0.18);
      } catch (_) {}
    }
    this.noiseSource = null;
    this.noiseGain = null;
  }

  toggleCalibration() {
    if (this.calibrationSource) {
      this.stopCalibration();
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const buffer = this.createBabbleBuffer(4);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.45;

    const gain = ctx.createGain();
    gain.gain.value = this.speechRefGain * 0.65;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    this.calibrationSource = source;
    return true;
  }

  stopCalibration() {
    if (this.calibrationSource) {
      try {
        this.calibrationSource.stop();
      } catch (_) {}
      this.calibrationSource = null;
    }
  }

  pickTtsVoice(gender) {
    const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    if (!voices.length) return null;
    const ptVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("pt"));
    const pool = ptVoices.length ? ptVoices : voices;

    const femaleHints = ["joana", "maria", "ines", "inês", "raquel", "fernanda", "female", "luciana", "catarina"];
    const maleHints = ["duarte", "cristiano", "tiago", "paulo", "felipe", "male", "ricardo", "daniel"];
    const hints = gender === "female" ? femaleHints : maleHints;

    const match = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
    return match || pool[0];
  }

  speakDigit(digit, gender) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        setTimeout(resolve, 450);
        return;
      }
      const utter = new SpeechSynthesisUtterance(String(digit));
      utter.lang = "pt-PT";
      utter.rate = 0.92;
      utter.pitch = gender === "female" ? 1.18 : 0.82;
      const voice = this.pickTtsVoice(gender);
      if (voice) utter.voice = voice;
      utter.onend = resolve;
      utter.onerror = resolve;
      window.speechSynthesis.speak(utter);
    });
  }

  async playSequence(digits, gender, snrDb = null, withNoise = true) {
    if (withNoise && snrDb !== null) {
      this.startBackgroundNoise(snrDb);
      await this.delay(350);
    }

    for (let i = 0; i < digits.length; i++) {
      await this.speakDigit(digits[i], gender);
      if (i < digits.length - 1) {
        await this.delay(240);
      }
    }

    if (withNoise && snrDb !== null) {
      await this.delay(350);
      this.stopBackgroundNoise();
    }
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

window.AudioEngine = AudioEngine;
