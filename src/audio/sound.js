/**
 * Offline synthesized Web Audio engine for Zoya's EscapeQuest.
 * Provides crisp tactile sound effects (footsteps, switches, pushes, barks, chimes)
 * plus a gentle toggleable storybook music-box ambient loop.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  tone(freq, duration = 0.12, type = 'sine', volume = 0.1, delay = 0, slideTo = null) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep() {
    this.tone(150 + Math.random() * 40, 0.045, 'triangle', 0.04, 0, 90);
  }

  playPush() {
    this.tone(110, 0.14, 'sawtooth', 0.06, 0, 68);
    this.tone(165, 0.09, 'triangle', 0.05, 0.04, 120);
  }

  playLift() {
    this.tone(280, 0.12, 'sine', 0.07, 0, 520);
  }

  playSwitch(on = true) {
    this.tone(on ? 380 : 300, 0.07, 'square', 0.06, 0, on ? 560 : 210);
  }

  playTick() {
    this.tone(820, 0.035, 'triangle', 0.045);
  }

  playPickup() {
    this.tone(523.25, 0.1, 'triangle', 0.09, 0);
    this.tone(659.25, 0.1, 'triangle', 0.09, 0.07);
    this.tone(783.99, 0.18, 'sine', 0.1, 0.14);
  }

  playUnlock() {
    this.tone(330, 0.09, 'triangle', 0.09, 0);
    this.tone(440, 0.09, 'triangle', 0.09, 0.08);
    this.tone(554.37, 0.12, 'triangle', 0.09, 0.16);
    this.tone(659.25, 0.25, 'sine', 0.11, 0.24);
  }

  playSolved() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.2, 'triangle', 0.1, idx * 0.08);
    });
  }

  playError() {
    this.tone(240, 0.13, 'sawtooth', 0.065, 0, 185);
    this.tone(190, 0.16, 'sawtooth', 0.055, 0.1, 145);
  }

  playTalk(pitch = 420) {
    this.tone(pitch + Math.random() * 55, 0.06, 'sine', 0.05, 0, pitch * 1.12);
  }

  playBark(high = false) {
    const base = high ? 520 : 340;
    this.tone(base, 0.085, 'triangle', 0.1, 0, base * 1.35);
    this.tone(base * 1.15, 0.1, 'triangle', 0.09, 0.11, base * 0.85);
  }

  playHoot() {
    this.tone(420, 0.14, 'sine', 0.07, 0, 390);
    this.tone(360, 0.24, 'sine', 0.07, 0.18, 330);
  }

  playVictory() {
    const melody = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const delays = [0, 0.12, 0.24, 0.36, 0.48];
    melody.forEach((freq, i) => {
      this.tone(freq, i === melody.length - 1 ? 0.55 : 0.16, 'triangle', 0.11, delays[i]);
    });
  }

  startMusic() {
    if (this.musicTimer) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle storybook pentatonic lullaby/mystery box melody (C major / A minor)
    const pattern = [
      392.0, 440.0, 523.25, 659.25,
      587.33, 523.25, 440.0, 392.0,
      329.63, 392.0, 440.0, 523.25,
      440.0, 392.0, 329.63, 293.66
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = pattern[this.musicStep % pattern.length];
      this.musicStep += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.62);
    }, 640);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
