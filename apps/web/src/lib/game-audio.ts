"use client";

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => undefined);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = "sine",
    gainPeak = 0.09,
    delaySec = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // ignore blocked audio errors
    }
  }

  click() {
    this.tone(520, 660, 0.055, "triangle", 0.05);
  }

  takeoff() {
    this.tone(180, 520, 0.38, "sawtooth", 0.05);
    this.tone(240, 720, 0.34, "triangle", 0.04, 0.04);
  }

  cashout() {
    this.tone(523.25, 523.25, 0.12, "triangle", 0.09, 0);
    this.tone(659.25, 659.25, 0.14, "triangle", 0.09, 0.07);
    this.tone(783.99, 1046.5, 0.24, "sine", 0.1, 0.14);
  }

  crash() {
    this.tone(320, 58, 0.42, "sawtooth", 0.08);
    this.tone(140, 42, 0.48, "square", 0.04, 0.03);
  }

  hop() {
    this.tone(280, 540, 0.11, "sine", 0.075);
    this.tone(420, 680, 0.09, "triangle", 0.04, 0.03);
  }

  burn() {
    this.tone(220, 70, 0.35, "sawtooth", 0.075);
    this.tone(160, 50, 0.42, "triangle", 0.06, 0.05);
  }

  drop() {
    this.tone(260, 120, 0.12, "triangle", 0.06);
  }

  stack(isPerfect: boolean) {
    if (isPerfect) {
      this.tone(587.33, 880, 0.14, "sine", 0.1);
      this.tone(880, 1174.66, 0.22, "triangle", 0.09, 0.07);
    } else {
      this.tone(150, 75, 0.14, "triangle", 0.09);
    }
  }

  shield() {
    this.tone(440, 660, 0.15, "sine", 0.08);
    this.tone(660, 990, 0.22, "sine", 0.08, 0.08);
  }

  unlock() {
    if (this.muted || typeof window === "undefined") return;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
  }

  // BDG WinGo countdown beep ("di1": played at 5, 4, 3, 2, 1 seconds left)
  wingoTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(988, now);
      osc.frequency.exponentialRampToValueAtTime(940, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // ignore blocked audio errors
    }
  }

  // BDG WinGo draw-close tone ("di2": played at 0 / period switch)
  wingoFinal() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(1318.5, now);
      osc2.frequency.setValueAtTime(1975.5, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
      gain.gain.setValueAtTime(0.11, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.44);
      osc2.stop(now + 0.44);
    } catch {
      // ignore blocked audio errors
    }
  }

  // BDG WinGo win fanfare ("win_explode")
  wingoWin() {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      this.tone(freq, freq * 1.01, idx === notes.length - 1 ? 0.36 : 0.16, "triangle", idx === notes.length - 1 ? 0.1 : 0.085, idx * 0.075);
    });
    this.tone(1567.98, 2093, 0.28, "sine", 0.055, 0.34);
    try {
      // Soft celebratory sparkle burst
      const now = ctx.currentTime + 0.04;
      const bufSize = Math.floor(ctx.sampleRate * 0.28);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 2800;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.29);
    } catch {
      // ignore noise errors
    }
  }

  // BDG WinGo loss sound ("lost_explode")
  wingoLose() {
    this.tone(330, 293.66, 0.2, "triangle", 0.075, 0);
    this.tone(277.18, 220, 0.28, "sawtooth", 0.04, 0.14);
    this.tone(164.81, 130.81, 0.38, "sine", 0.065, 0.26);
  }

  // Subtle roulette click for Random spin
  wingoRandomTick() {
    this.tone(760, 520, 0.035, "square", 0.025);
  }

  // Crisp bet placed confirmation
  wingoBetSuccess() {
    this.tone(587.33, 587.33, 0.08, "triangle", 0.06, 0);
    this.tone(880, 987.77, 0.14, "sine", 0.065, 0.06);
  }
}

export const gameAudio = new GameAudioEngine();
