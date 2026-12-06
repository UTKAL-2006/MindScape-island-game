class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientStarted = false;
    this.masterGain = null;
    this.musicBus = null;
    this.musicFilter = null;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.trackIndex = 0; // 0 = Sky Sanctuary Piano, 1 = Starlight Chimes, 2 = Off
    this.trackNames = ['Sky Sanctuary Piano', 'Starlight Chimes', 'Music Off'];
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);

      // Warm felt-piano lowpass + soft echo bus for Minecraft-style atmosphere
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 1250;
      this.musicFilter.Q.value = 0.6;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.42;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.24;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;

      this.musicBus.connect(this.musicFilter);
      this.musicFilter.connect(this.masterGain);

      this.musicFilter.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playPianoNote(freq, duration = 2.6, volume = 0.14, harmonicGain = 0.25) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.musicBus) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle warm overtone for acoustic felt-piano timbre (no harsh buzz)
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.035);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * harmonicGain, now + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.musicBus);
    g2.connect(this.musicBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration * 0.5 + 0.05);
  }

  scheduleNextMusicStep() {
    if (!this.ambientStarted || this.trackIndex === 2) return;

    // Gentle Minecraft-inspired sparse felt-piano sequences (frequencies in Hz)
    const skySanctuary = [
      // Fmaj7 calm phrase
      { notes: [174.61, 261.63], dur: 3.4, delayMs: 1100 }, // F3 + C4
      { notes: [329.63], dur: 2.8, delayMs: 950 },          // E4
      { notes: [440.0], dur: 3.2, delayMs: 1550 },          // A4
      { notes: [392.0], dur: 2.6, delayMs: 1200 },          // G4
      // Cmaj7 phrase
      { notes: [130.81, 261.63], dur: 3.6, delayMs: 1150 }, // C3 + C4
      { notes: [329.63], dur: 2.8, delayMs: 950 },          // E4
      { notes: [493.88], dur: 3.2, delayMs: 1650 },         // B4
      { notes: [], dur: 0, delayMs: 900 },                  // peaceful rest
      // Am9 phrase
      { notes: [110.0, 220.0], dur: 3.5, delayMs: 1100 },   // A2 + A3
      { notes: [261.63, 329.63], dur: 3.0, delayMs: 1050 }, // C4 + E4
      { notes: [392.0], dur: 3.0, delayMs: 1250 },          // G4
      { notes: [329.63], dur: 3.2, delayMs: 1450 },         // E4
      // G6 turnaround
      { notes: [98.0, 196.0], dur: 3.5, delayMs: 1150 },    // G2 + G3
      { notes: [293.66], dur: 2.8, delayMs: 950 },          // D4
      { notes: [329.63], dur: 3.2, delayMs: 1500 },         // E4
      { notes: [], dur: 0, delayMs: 1300 }                  // breathing space
    ];

    const starlightChimes = [
      { notes: [293.66, 440.0], dur: 3.2, delayMs: 950 },   // D4 + A4
      { notes: [587.33], dur: 2.6, delayMs: 850 },          // D5
      { notes: [659.25], dur: 2.8, delayMs: 1200 },         // E5
      { notes: [587.33], dur: 2.6, delayMs: 1000 },         // D5
      { notes: [196.0, 392.0], dur: 3.4, delayMs: 1050 },   // G3 + G4
      { notes: [493.88], dur: 2.8, delayMs: 900 },          // B4
      { notes: [587.33], dur: 3.0, delayMs: 1400 },         // D5
      { notes: [], dur: 0, delayMs: 850 },
      { notes: [246.94, 369.99], dur: 3.2, delayMs: 1000 }, // B3 + F#4
      { notes: [440.0], dur: 2.8, delayMs: 950 },           // A4
      { notes: [554.37], dur: 3.0, delayMs: 1350 },         // C#5
      { notes: [440.0], dur: 3.2, delayMs: 1500 }           // A4
    ];

    const seq = this.trackIndex === 0 ? skySanctuary : starlightChimes;
    const step = seq[this.stepIndex % seq.length];
    this.stepIndex += 1;

    if (!this.muted && step.notes.length > 0) {
      step.notes.forEach((freq, idx) => {
        const vol = idx === 0 ? 0.13 : 0.1;
        this.playPianoNote(freq, step.dur, vol, this.trackIndex === 1 ? 0.45 : 0.22);
      });
    }

    this.musicTimer = setTimeout(() => this.scheduleNextMusicStep(), step.delayMs);
  }

  startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientStarted) return;
    this.ambientStarted = true;
    this.scheduleNextMusicStep();
  }

  cycleMusicTrack() {
    this.trackIndex = (this.trackIndex + 1) % this.trackNames.length;
    this.stepIndex = 0;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.trackIndex !== 2) {
      this.ambientStarted = true;
      this.scheduleNextMusicStep();
    }
    return this.trackNames[this.trackIndex];
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  playTone(freq, duration = 0.18, type = 'sine', volume = 0.22, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(220, 0.14, 'sine', 0.14, 380);
  }

  playCollect(combo = 1) {
    const base = 440 + Math.min(combo, 8) * 45;
    this.playTone(base, 0.22, 'sine', 0.18, base * 1.25);
    setTimeout(() => this.playTone(base * 1.5, 0.28, 'sine', 0.14), 65);
  }

  playConnect() {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.3, 'sine', 0.15), i * 70);
    });
  }

  playPulse() {
    this.playTone(300, 0.26, 'triangle', 0.14, 110);
  }

  playHurt() {
    this.playTone(170, 0.24, 'triangle', 0.16, 85);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.5, 'sine', 0.18), i * 120);
    });
  }

  playPet() {
    this.playTone(587.33, 0.14, 'sine', 0.16, 783.99);
    setTimeout(() => this.playTone(880, 0.18, 'sine', 0.14), 85);
  }

  playBlockPlace() {
    this.playTone(240, 0.08, 'triangle', 0.14, 310);
  }

  playBreak() {
    this.playTone(190, 0.09, 'triangle', 0.14, 110);
  }

  playExplosion() {
    this.playTone(120, 0.45, 'triangle', 0.28, 38);
    setTimeout(() => this.playTone(85, 0.35, 'sine', 0.22, 32), 45);
  }

  playLaunch() {
    this.playTone(190, 0.32, 'sine', 0.18, 620);
  }

  playChest() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.25, 'sine', 0.17), i * 60);
    });
  }
}

export const sound = new SoundEngine();
