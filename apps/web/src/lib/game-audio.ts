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
}

export const gameAudio = new GameAudioEngine();
