export class MicroAudio {
  private ctx: AudioContext | null = null;
  public soundOn = false;

  ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  bloop(f0 = 420, f1 = 680, dur = 0.085, vol = 0.08): void {
    if (!this.soundOn) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playPoke(): void {
    this.bloop(360, 740, 0.09, 0.09);
  }

  playSwap(): void {
    this.bloop(520, 640, 0.065, 0.06);
  }

  playRandom(): void {
    this.bloop(420, 620, 0.07, 0.06);
    setTimeout(() => this.bloop(580, 880, 0.08, 0.07), 55);
  }

  playComfort(): void {
    this.bloop(480, 660, 0.08, 0.07);
    setTimeout(() => this.bloop(660, 920, 0.11, 0.07), 70);
  }
}
