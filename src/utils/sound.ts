import { ChessThemeId } from '../types/game';

class SoundFXEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    freqEnd?: number,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  playMove(theme: ChessThemeId) {
    if (theme === 'pokemon') {
      this.playTone(520, 0.07, 'triangle', 0.07, 680);
    } else if (theme === 'hollow_knight') {
      this.playTone(340, 0.12, 'sine', 0.06, 280);
    } else if (theme === 'love_is_war') {
      this.playTone(620, 0.08, 'sine', 0.06, 560);
    } else if (theme === 'hazbin_hotel') {
      this.playTone(440, 0.07, 'triangle', 0.06, 390);
    } else {
      this.playTone(220, 0.06, 'triangle', 0.08, 160);
    }
  }

  playCapture(theme: ChessThemeId) {
    if (theme === 'pokemon') {
      this.playTone(440, 0.08, 'square', 0.06, 220);
      this.playTone(660, 0.1, 'triangle', 0.06, 880, 0.05);
    } else if (theme === 'hollow_knight') {
      this.playTone(480, 0.14, 'sawtooth', 0.04, 190);
      this.playTone(920, 0.16, 'sine', 0.04, 620, 0.03);
    } else if (theme === 'love_is_war') {
      this.playTone(784, 0.08, 'triangle', 0.06, 523);
      this.playTone(1046, 0.1, 'sine', 0.05, 880, 0.04);
    } else if (theme === 'hazbin_hotel') {
      this.playTone(330, 0.08, 'sawtooth', 0.04, 260);
      this.playTone(660, 0.12, 'triangle', 0.06, 587, 0.04);
    } else {
      this.playTone(180, 0.09, 'triangle', 0.1, 95);
    }
  }

  playCheck(theme: ChessThemeId) {
    if (theme === 'pokemon') {
      this.playTone(740, 0.08, 'square', 0.05);
      this.playTone(987, 0.14, 'square', 0.05, undefined, 0.07);
    } else if (theme === 'hollow_knight') {
      this.playTone(587, 0.18, 'sine', 0.07);
      this.playTone(880, 0.22, 'sine', 0.05, undefined, 0.08);
    } else if (theme === 'love_is_war') {
      this.playTone(880, 0.09, 'sine', 0.07);
      this.playTone(1174, 0.15, 'sine', 0.06, undefined, 0.07);
    } else if (theme === 'hazbin_hotel') {
      this.playTone(523, 0.1, 'triangle', 0.07);
      this.playTone(784, 0.16, 'triangle', 0.06, undefined, 0.06);
    } else {
      this.playTone(520, 0.1, 'triangle', 0.08);
      this.playTone(660, 0.12, 'triangle', 0.07, undefined, 0.07);
    }
  }

  playWin() {
    this.playTone(523.25, 0.12, 'triangle', 0.08, undefined, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, undefined, 0.1);
    this.playTone(783.99, 0.14, 'triangle', 0.08, undefined, 0.2);
    this.playTone(1046.5, 0.28, 'triangle', 0.09, undefined, 0.32);
  }

  playDraw() {
    this.playTone(392, 0.15, 'sine', 0.06, 370, 0);
    this.playTone(349.23, 0.24, 'sine', 0.06, 330, 0.16);
  }
}

export const soundFX = new SoundFXEngine();
