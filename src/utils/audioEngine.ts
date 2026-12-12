import type { MusicTheme } from '../types/birthday';

// Gentle romantic chord progression (G - D/F# - Em7 - Cmaj9) inspired by acoustic guitar serenade
const ACOUSTIC_PROGRESSION: number[][] = [
  [196.0, 246.94, 293.66, 392.0, 493.88], // G major
  [185.0, 220.0, 293.66, 369.99, 440.0], // D/F#
  [164.81, 246.94, 293.66, 392.0, 493.88], // Em7
  [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
];

const MUSICBOX_MELODY: Array<{ freq: number; beat: number }> = [
  { freq: 523.25, beat: 0 },
  { freq: 659.25, beat: 1 },
  { freq: 783.99, beat: 2 },
  { freq: 1046.5, beat: 3 },
  { freq: 987.77, beat: 4 },
  { freq: 783.99, beat: 5 },
  { freq: 659.25, beat: 6 },
  { freq: 587.33, beat: 7 },
  { freq: 523.25, beat: 8 },
  { freq: 587.33, beat: 9 },
  { freq: 659.25, beat: 10 },
  { freq: 783.99, beat: 11 },
  { freq: 659.25, beat: 12 },
  { freq: 523.25, beat: 14 },
];

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMuted = false;
  private isPlayingMusic = false;
  private currentTheme: MusicTheme = 'acoustic';
  private customAudioUrl = '';
  private customAudioEl: HTMLAudioElement | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.26;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartMusic(theme: MusicTheme, customUrl = '') {
    this.currentTheme = theme;
    this.customAudioUrl = customUrl;
    this.ensureContext();
    if (!this.isPlayingMusic) {
      this.startMusic();
    }
  }

  public setTheme(theme: MusicTheme, customUrl = '') {
    const changed = theme !== this.currentTheme || customUrl !== this.customAudioUrl;
    this.currentTheme = theme;
    this.customAudioUrl = customUrl;
    if (changed && this.isPlayingMusic) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public startMusic() {
    this.ensureContext();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    if (this.currentTheme === 'custom' && this.customAudioUrl) {
      try {
        this.customAudioEl = new Audio(this.customAudioUrl);
        this.customAudioEl.loop = true;
        this.customAudioEl.volume = this.isMuted ? 0 : 0.5;
        void this.customAudioEl.play().catch(() => {
          // Graceful fallback to synthesized acoustic music if custom audio fails
          this.customAudioEl = null;
          this.startSynthLoop();
        });
        return;
      } catch {
        this.customAudioEl = null;
      }
    }

    this.startSynthLoop();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.src = '';
      this.customAudioEl = null;
    }
  }

  public toggleMusic(): boolean {
    if (this.isPlayingMusic) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = muted ? 0 : 0.5;
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsPlaying(): boolean {
    return this.isPlayingMusic;
  }

  private startSynthLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
    }
    this.stepIndex = 0;

    const intervalMs = this.currentTheme === 'pad' ? 2400 : 420;
    this.tickSynth();
    this.loopTimer = window.setInterval(() => {
      if (!this.isPlayingMusic) return;
      this.tickSynth();
    }, intervalMs);
  }

  private tickSynth() {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || this.isMuted) return;
    const now = ctx.currentTime;

    if (this.currentTheme === 'musicbox') {
      const note = MUSICBOX_MELODY[this.stepIndex % MUSICBOX_MELODY.length];
      this.playPluck(note.freq, now, 1.4, 'sine', 0.14);
      if (this.stepIndex % 4 === 0) {
        this.playPluck(note.freq / 2, now, 1.8, 'triangle', 0.08);
      }
      this.stepIndex++;
      return;
    }

    if (this.currentTheme === 'pad') {
      const chord = ACOUSTIC_PROGRESSION[this.stepIndex % ACOUSTIC_PROGRESSION.length];
      chord.slice(0, 4).forEach((freq) => {
        this.playWarmPad(freq, now, 2.5, 0.055);
      });
      this.stepIndex++;
      return;
    }

    // Default: Acoustic serenade arpeggio
    const chordIdx = Math.floor(this.stepIndex / 8) % ACOUSTIC_PROGRESSION.length;
    const pattern = [0, 1, 2, 3, 4, 3, 2, 1];
    const noteIdx = pattern[this.stepIndex % pattern.length];
    const chord = ACOUSTIC_PROGRESSION[chordIdx];
    const freq = chord[noteIdx];
    this.playAcousticNote(freq, now, 1.35, noteIdx === 0 ? 0.19 : 0.12);
    this.stepIndex++;
  }

  private playAcousticNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private playPluck(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private playWarmPad(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // --- Sound Effects ---

  private playSfxTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    peak = 0.2,
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  public playKeyTap(digit = 1) {
    const freqs = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 493.88];
    this.playSfxTone(freqs[digit % freqs.length], 0.14, 'sine', 0.16);
  }

  public playErrorTone() {
    this.playSfxTone(220, 0.14, 'triangle', 0.2, 0);
    this.playSfxTone(185, 0.2, 'triangle', 0.18, 0.11);
  }

  public playUnlockChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playSfxTone(f, 0.45, 'sine', 0.2, idx * 0.075);
    });
  }

  public playCatchSparkle(count = 1) {
    const base = 587.33 * Math.pow(1.06, Math.min(count, 6));
    this.playSfxTone(base, 0.28, 'sine', 0.18, 0);
    this.playSfxTone(base * 1.25, 0.35, 'triangle', 0.15, 0.06);
    this.playSfxTone(base * 1.5, 0.45, 'sine', 0.16, 0.12);
  }

  public playBlowWind() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const duration = 0.7;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start();
  }

  public playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, idx) => {
      this.playSfxTone(f, 0.7, idx % 2 === 0 ? 'sine' : 'triangle', 0.18, idx * 0.075);
    });
  }

  public playEnvelopeOpen() {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      this.playSfxTone(f, 0.5, 'sine', 0.16, idx * 0.09);
    });
  }

  public playBalloonPop(index = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 + index * 45, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);

    this.playSfxTone(660 + index * 90, 0.25, 'triangle', 0.14, 0.04);
  }

  public playLanternRelease() {
    this.playSfxTone(392, 0.4, 'sine', 0.15, 0);
    this.playSfxTone(587.33, 0.55, 'sine', 0.14, 0.08);
    this.playSfxTone(783.99, 0.7, 'triangle', 0.12, 0.18);
  }

  public playGiftTap(tapNumber = 1) {
    const base = tapNumber === 1 ? 587.33 : tapNumber === 2 ? 739.99 : 880;
    this.playSfxTone(base, 0.24, 'sine', 0.18, 0);
    this.playSfxTone(base * 1.25, 0.34, 'triangle', 0.14, 0.055);
  }

  public playGiftOpen() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((freq, idx) => {
      this.playSfxTone(freq, 0.85, idx % 2 === 0 ? 'sine' : 'triangle', 0.17, idx * 0.075);
    });
    // High golden shimmer tail
    this.playSfxTone(1975.53, 0.65, 'sine', 0.11, 0.48);
    this.playSfxTone(2093.0, 0.75, 'sine', 0.11, 0.58);
  }

  public dispose() {
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioEngine = new BirthdayAudioEngine();
