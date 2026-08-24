interface ToneOpts {
  type?: OscillatorType;
  vol?: number;
  slide?: number;
  delay?: number;
}

class SoundKit {
  muted = false;
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, opts: ToneOpts = {}) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const { type = "sine", vol = 0.12, slide = 0, delay = 0 } = opts;
    try {
      const t0 = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch {
      /* audio indisponible */
    }
  }

  click() {
    this.tone(340, 0.06, { type: "square", vol: 0.045 });
  }

  start() {
    this.tone(330, 0.1, { type: "triangle", vol: 0.1, slide: 180 });
    this.tone(660, 0.12, { type: "triangle", vol: 0.08, slide: 220, delay: 0.09 });
  }

  eat() {
    this.tone(520, 0.09, { type: "square", vol: 0.065, slide: 260 });
  }

  bonus() {
    this.tone(620, 0.1, { type: "triangle", vol: 0.11, slide: 200 });
    this.tone(930, 0.14, { type: "triangle", vol: 0.09, slide: 250, delay: 0.08 });
  }

  die() {
    this.tone(240, 0.5, { type: "sawtooth", vol: 0.1, slide: -190 });
    this.tone(120, 0.5, { type: "sawtooth", vol: 0.07, slide: -80, delay: 0.06 });
  }

  record() {
    this.tone(523, 0.12, { type: "triangle", vol: 0.1 });
    this.tone(659, 0.12, { type: "triangle", vol: 0.1, delay: 0.1 });
    this.tone(784, 0.18, { type: "triangle", vol: 0.1, delay: 0.2 });
  }
}

export const sound = new SoundKit();
