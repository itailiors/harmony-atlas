import { midiToFreq } from '../engine/pitch';

interface ActiveVoice {
  stop: (releaseSec?: number) => void;
}

class ElectricPianoSynth {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private master: GainNode | null = null;
  private heldVoices = new Map<number, ActiveVoice>();
  private scheduledTimers: number[] = [];

  private async ensureContext(): Promise<AudioContext | null> {
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return null;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.16;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.72;

      this.compressor.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startVoice(midi: number, velocity = 0.75, polyScale = 1): ActiveVoice | null {
    if (!this.ctx || !this.compressor) return null;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freq = midiToFreq(midi);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * (3.8 + velocity * 4.5)), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 2.1), now + 0.75);

    const voiceGain = ctx.createGain();
    const peak = 0.24 * velocity * polyScale;
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(peak, now + 0.009);
    voiceGain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak * 0.42), now + 0.65);

    // Warm electric-piano body (triangle) + decaying 2nd harmonic tine (sine)
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq, now);

    const tineOsc = ctx.createOscillator();
    tineOsc.type = 'sine';
    tineOsc.frequency.setValueAtTime(freq * 2, now);

    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(0.26 * velocity, now);
    tineGain.gain.exponentialRampToValueAtTime(0.015, now + 0.24);

    bodyOsc.connect(filter);
    tineOsc.connect(tineGain);
    tineGain.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(this.compressor);

    bodyOsc.start(now);
    tineOsc.start(now);

    let stopped = false;
    return {
      stop: (releaseSec = 0.28) => {
        if (stopped) return;
        stopped = true;
        const t = ctx.currentTime;
        voiceGain.gain.cancelScheduledValues(t);
        voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), t);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + releaseSec);
        try {
          bodyOsc.stop(t + releaseSec + 0.04);
          tineOsc.stop(t + releaseSec + 0.04);
        } catch {
          // ignore already stopped
        }
      },
    };
  }

  public clearSequenceTimers(): void {
    for (const id of this.scheduledTimers) {
      window.clearTimeout(id);
    }
    this.scheduledTimers = [];
  }

  public async playSingle(midi: number, durationSec = 0.9, velocity = 0.78): Promise<void> {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    const voice = this.startVoice(midi, velocity, 1);
    if (!voice) return;
    const id = window.setTimeout(() => voice.stop(0.28), durationSec * 1000);
    this.scheduledTimers.push(id);
  }

  public async playChord(midis: readonly number[], durationSec = 1.4): Promise<void> {
    const ctx = await this.ensureContext();
    if (!ctx || midis.length === 0) return;
    const polyScale = Math.min(1, 2.2 / Math.max(2, midis.length));
    for (const m of midis) {
      const voice = this.startVoice(m, 0.76, polyScale);
      if (voice) {
        const id = window.setTimeout(() => voice.stop(0.38), durationSec * 1000);
        this.scheduledTimers.push(id);
      }
    }
  }

  public async playSequence(
    midis: readonly number[],
    stepMs = 175,
    noteDurationSec = 0.55,
    onStep?: (midi: number, idx: number) => void
  ): Promise<void> {
    this.clearSequenceTimers();
    const ctx = await this.ensureContext();
    if (!ctx) return;
    midis.forEach((midi, idx) => {
      const id = window.setTimeout(() => {
        onStep?.(midi, idx);
        const voice = this.startVoice(midi, 0.76, 0.95);
        if (voice) {
          const stopId = window.setTimeout(() => voice.stop(0.22), noteDurationSec * 1000);
          this.scheduledTimers.push(stopId);
        }
      }, idx * stepMs);
      this.scheduledTimers.push(id);
    });
  }

  public async noteOn(midi: number, velocity = 0.78): Promise<void> {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    this.noteOff(midi);
    const voice = this.startVoice(midi, velocity, 0.7);
    if (voice) {
      this.heldVoices.set(midi, voice);
    }
  }

  public noteOff(midi: number): void {
    const v = this.heldVoices.get(midi);
    if (v) {
      v.stop(0.2);
      this.heldVoices.delete(midi);
    }
  }

  public allNotesOff(): void {
    this.clearSequenceTimers();
    for (const v of this.heldVoices.values()) {
      v.stop(0.08);
    }
    this.heldVoices.clear();
  }
}

export const atlasSynth = new ElectricPianoSynth();

/**
 * Browser OfflineAudioContext sanity check used by headless verification.
 */
export async function verifyOfflineAudioRender(midis: readonly number[] = [60, 64, 67, 71]): Promise<{
  rms: number;
  peak: number;
  length: number;
}> {
  const sampleRate = 22050;
  const length = sampleRate;
  const offline = new OfflineAudioContext(1, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.6 / Math.max(2, Math.sqrt(midis.length));
  master.connect(offline.destination);

  for (const m of midis) {
    const osc = offline.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(m), 0);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, 0);
    g.gain.linearRampToValueAtTime(0.4, 0.01);
    g.gain.exponentialRampToValueAtTime(0.01, 0.9);
    osc.connect(g);
    g.connect(master);
    osc.start(0);
    osc.stop(0.95);
  }

  const buffer = await offline.startRendering();
  const data = buffer.getChannelData(0);
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < data.length; i++) {
    const v = data[i]!;
    sumSq += v * v;
    const a = Math.abs(v);
    if (a > peak) peak = a;
  }
  return {
    rms: Math.sqrt(sumSq / data.length),
    peak,
    length: data.length,
  };
}
