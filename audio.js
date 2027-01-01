/* Web Audio API engine for 3-digits-in-noise auditory training.
 * Uses embedded normalized MP3 assets (-24 dBFS active RMS) loaded via audio-data.js.
 *
 * Calibrated level strategy (accurate SNR from -20 dB to +20 dB without clipping):
 *  - Calibration: babble noise played at refGain (set laptop volume to 65 dBA at 1 m).
 *  - SNR >= 0 dB: speech fixed at refGain (65 dBA), babble attenuated by 10^(-snrDb / 20).
 *  - SNR < 0 dB:  babble fixed at refGain (65 dBA), speech attenuated by 10^(snrDb / 20).
 *  - Without noise (practice or muted noise): speech played at refGain (65 dBA).
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.noiseSource = null;
    this.noiseGain = null;
    this.noiseWanted = false;
    this.noiseToken = 0;

    this.calibrationSource = null;
    this.calibrationWanted = false;
    this.calibrationToken = 0;

    this.activeDigitSource = null;
    this.activeAudioEl = null;
    this.activeDigitResolve = null;
    this.playbackToken = 0;
    this.pendingTimers = new Set();

    // All MP3 files are normalized to -24 dBFS active RMS (max peak <= -6.8 dBFS).
    // At refGain = 0.85, worst-case combined peak at 0 dB SNR stays well below 0 dBFS.
    this.refGain = 0.85;
    this.babbleBuffer = null;
    this.digitBuffers = { female: {}, male: {} };
    this.readyPromise = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  async ensureContextAsync() {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (_) {}
    }
    return ctx;
  }

  async decodeDataUri(uri) {
    const ctx = await this.ensureContextAsync();
    if (!ctx || !uri) return null;
    const base64 = uri.split(",")[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return await ctx.decodeAudioData(bytes.buffer.slice(0));
  }

  async ensureLoaded() {
    if (this.babbleBuffer && Object.keys(this.digitBuffers.female).length === 10) {
      return;
    }
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = (async () => {
      const src = window.EMBEDDED_AUDIO;
      if (!src) return;
      try {
        this.babbleBuffer = await this.decodeDataUri(src.babble);
      } catch (_) {}
      for (const gender of ["female", "male"]) {
        for (let d = 0; d <= 9; d++) {
          const k = String(d);
          try {
            if (src[gender] && src[gender][k]) {
              this.digitBuffers[gender][k] = await this.decodeDataUri(src[gender][k]);
            }
          } catch (_) {}
        }
      }
      if (!this.babbleBuffer) {
        this.readyPromise = null;
      }
    })();
    return this.readyPromise;
  }

  getGainsForSnr(snrDb, withNoise) {
    if (!withNoise || snrDb === null || snrDb === undefined) {
      return { speechGain: this.refGain, noiseGain: 0 };
    }
    if (snrDb >= 0) {
      return {
        speechGain: this.refGain,
        noiseGain: this.refGain * Math.pow(10, -snrDb / 20)
      };
    }
    return {
      speechGain: this.refGain * Math.pow(10, snrDb / 20),
      noiseGain: this.refGain
    };
  }

  async startBackgroundNoise(targetGain) {
    this.stopBackgroundNoise();
    const token = ++this.noiseToken;
    this.noiseWanted = true;

    const ctx = await this.ensureContextAsync();
    if (!ctx) return;
    await this.ensureLoaded();
    if (!this.noiseWanted || token !== this.noiseToken || !this.babbleBuffer) return;

    const source = ctx.createBufferSource();
    source.buffer = this.babbleBuffer;
    source.loop = true;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 0.16);

    source.connect(gain);
    gain.connect(ctx.destination);

    // Start at a random offset so the masker pattern is not identical on every trial
    const offset = Math.random() * this.babbleBuffer.duration;
    source.start(0, offset);

    this.noiseSource = source;
    this.noiseGain = gain;
  }

  stopBackgroundNoise() {
    this.noiseWanted = false;
    this.noiseToken++;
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
    if (this.calibrationWanted || this.calibrationSource) {
      this.stopCalibration();
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.calibrationWanted = true;
    const token = ++this.calibrationToken;

    this.ensureContextAsync()
      .then(() => this.ensureLoaded())
      .then(() => {
        if (!this.calibrationWanted || token !== this.calibrationToken || !this.babbleBuffer) {
          return;
        }
        const source = ctx.createBufferSource();
        source.buffer = this.babbleBuffer;
        source.loop = true;
        const gain = ctx.createGain();
        // Exact same reference gain as speech at 65 dBA (babble & digits share -24 dBFS RMS)
        gain.gain.value = this.refGain;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0, Math.random() * this.babbleBuffer.duration);
        this.calibrationSource = source;
      });
    return true;
  }

  stopCalibration() {
    this.calibrationWanted = false;
    this.calibrationToken++;
    if (this.calibrationSource) {
      try {
        this.calibrationSource.stop();
      } catch (_) {}
      this.calibrationSource = null;
    }
  }

  stopVoice() {
    this.playbackToken++;
    if (this.activeDigitSource) {
      try {
        this.activeDigitSource.onended = null;
        this.activeDigitSource.stop();
      } catch (_) {}
      this.activeDigitSource = null;
    }
    if (this.activeAudioEl) {
      try {
        this.activeAudioEl.onended = null;
        this.activeAudioEl.onerror = null;
        this.activeAudioEl.pause();
        this.activeAudioEl.currentTime = 0;
      } catch (_) {}
      this.activeAudioEl = null;
    }
    if (this.activeDigitResolve) {
      const resolve = this.activeDigitResolve;
      this.activeDigitResolve = null;
      resolve();
    }
    for (const entry of Array.from(this.pendingTimers)) {
      clearTimeout(entry.id);
      this.pendingTimers.delete(entry);
      entry.resolve();
    }
  }

  stopAll() {
    this.stopCalibration();
    this.stopBackgroundNoise();
    this.stopVoice();
  }

  async playDigitBuffer(digit, gender, rate = 1.0, speechGain = this.refGain, token = this.playbackToken) {
    if (token !== this.playbackToken) return;

    // Use HTMLAudioElement with preservesPitch when changing speed so voice pitch stays natural
    const embeddedSrc =
      window.EMBEDDED_AUDIO &&
      window.EMBEDDED_AUDIO[gender] &&
      window.EMBEDDED_AUDIO[gender][String(digit)];
    if (rate !== 1.0 && embeddedSrc) {
      return new Promise((resolve) => {
        if (token !== this.playbackToken) {
          resolve();
          return;
        }
        const el = new Audio(embeddedSrc);
        el.volume = Math.min(1, Math.max(0, speechGain));
        el.preservesPitch = true;
        el.mozPreservesPitch = true;
        el.webkitPreservesPitch = true;
        el.playbackRate = rate;

        const finish = () => {
          if (this.activeAudioEl === el) this.activeAudioEl = null;
          if (this.activeDigitResolve === finish) this.activeDigitResolve = null;
          resolve();
        };

        this.activeAudioEl = el;
        this.activeDigitResolve = finish;
        el.onended = finish;
        el.onerror = finish;
        const playPromise = el.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(finish);
        }
      });
    }

    const ctx = await this.ensureContextAsync();
    if (!ctx || token !== this.playbackToken) return;
    await this.ensureLoaded();
    if (token !== this.playbackToken) return;

    const buf = this.digitBuffers[gender] && this.digitBuffers[gender][String(digit)];
    if (!buf) {
      await this.delay(450);
      return;
    }

    return new Promise((resolve) => {
      if (token !== this.playbackToken) {
        resolve();
        return;
      }
      const source = ctx.createBufferSource();
      source.buffer = buf;
      source.playbackRate.value = rate;
      const gain = ctx.createGain();
      gain.gain.value = speechGain;
      source.connect(gain);
      gain.connect(ctx.destination);

      const finish = () => {
        if (this.activeDigitSource === source) this.activeDigitSource = null;
        if (this.activeDigitResolve === finish) this.activeDigitResolve = null;
        resolve();
      };

      this.activeDigitSource = source;
      this.activeDigitResolve = finish;
      source.onended = finish;
      source.start();
    });
  }

  async playSequence(digits, gender, snrDb = null, withNoise = true, muteVoice = false, rate = 1.0, fastMode = false) {
    this.stopVoice();
    const token = ++this.playbackToken;

    await this.ensureContextAsync();
    await this.ensureLoaded();
    if (token !== this.playbackToken) return false;

    const { speechGain, noiseGain } = this.getGainsForSnr(snrDb, withNoise);
    const playNoise = withNoise && snrDb !== null && noiseGain > 0;
    const noisePad = fastMode || rate > 1 ? 0 : 350;

    if (playNoise) {
      await this.startBackgroundNoise(noiseGain);
      if (token !== this.playbackToken) {
        this.stopBackgroundNoise();
        return false;
      }
      if (noisePad > 0) {
        await this.delay(noisePad);
        if (token !== this.playbackToken) {
          this.stopBackgroundNoise();
          return false;
        }
      }
    }

    // Digits are trimmed with ~90 ms total edge padding; 350 ms gap gives natural ~1 s rhythm
    const gap = fastMode ? 60 : Math.round(350 / rate);
    for (let i = 0; i < digits.length; i++) {
      if (token !== this.playbackToken) {
        if (playNoise) this.stopBackgroundNoise();
        return false;
      }
      if (!muteVoice) {
        await this.playDigitBuffer(digits[i], gender, rate, speechGain, token);
      } else {
        await this.delay(Math.round((fastMode ? 120 : 550) / rate));
      }
      if (token !== this.playbackToken) {
        if (playNoise) this.stopBackgroundNoise();
        return false;
      }
      if (i < digits.length - 1 && gap > 0) {
        await this.delay(gap);
      }
    }

    if (playNoise) {
      if (noisePad > 0 && token === this.playbackToken) {
        await this.delay(noisePad);
      }
      this.stopBackgroundNoise();
    }
    return token === this.playbackToken;
  }

  playSuccessSound() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = now + idx * 0.11;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  playErrorSound() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 261.63].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = now + idx * 0.13;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  playChime(step = 3) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    // Gentle ascending bell tone (3 -> 2 -> 1)
    osc.frequency.value = step === 1 ? 784 : step === 2 ? 659 : 587;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  delay(ms) {
    return new Promise((resolve) => {
      const entry = { id: null, resolve };
      entry.id = setTimeout(() => {
        this.pendingTimers.delete(entry);
        resolve();
      }, ms);
      this.pendingTimers.add(entry);
    });
  }
}

window.AudioEngine = AudioEngine;
