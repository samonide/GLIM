import { clamp, lerp } from '../engine/shader';
import type { MicroAudio } from './microAudio';

export interface MicToggleResult {
  active: boolean;
  fallback?: boolean;
}

export class MicReactive {
  public micOn = false;
  public micLevel = 0;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micData: Uint8Array<ArrayBuffer> | null = null;
  private readonly audio: MicroAudio;

  constructor(audio: MicroAudio) {
    this.audio = audio;
  }

  async toggle(): Promise<MicToggleResult> {
    if (this.micOn) {
      this.stop();
      return { active: false };
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('unsupported');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = this.audio.ensureCtx();
      if (!ctx) {
        stream.getTracks().forEach((t) => t.stop());
        throw new Error('no-audio-context');
      }
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      this.micStream = stream;
      this.analyser = analyser;
      this.micData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.micOn = true;
      return { active: true };
    } catch {
      this.micOn = false;
      return { active: false, fallback: true };
    }
  }

  stop(): void {
    this.micOn = false;
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.analyser = null;
    this.micData = null;
    this.micLevel = 0;
  }

  sample(): number {
    if (!this.micOn || !this.analyser || !this.micData) {
      this.micLevel = lerp(this.micLevel, 0, 0.2);
      return 0;
    }
    this.analyser.getByteTimeDomainData(this.micData);
    let sum = 0;
    for (let i = 0; i < this.micData.length; i++) {
      const v = (this.micData[i] - 128) / 128;
      sum += v * v;
    }
    const norm = clamp((Math.sqrt(sum / this.micData.length) - 0.015) * 6.5, 0, 1);
    this.micLevel = lerp(this.micLevel, norm, 0.35);
    return this.micLevel;
  }
}
