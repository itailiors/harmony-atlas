import { midiToFreq } from './pitch';

/**
 * Pure Rhodes-style electric piano sample synthesis used both to validate DSP behavior
 * in unit tests and as the mathematical blueprint for the Web Audio voice.
 */
export function renderNoteSample(
  freq: number,
  t: number,
  durationSec: number,
  velocity = 0.75
): number {
  if (t < 0 || t > durationSec + 0.35) return 0;

  const attack = 0.008;
  const releaseStart = durationSec;
  let env = 0;
  if (t < attack) {
    env = t / attack;
  } else if (t < releaseStart) {
    env = Math.exp(-(t - attack) * 2.1);
  } else {
    const rt = t - releaseStart;
    env = Math.exp(-(releaseStart - attack) * 2.1) * Math.exp(-rt * 11);
  }

  const fundamental = Math.sin(2 * Math.PI * freq * t);
  // Soft warm triangle approximation via odd harmonics (3rd harmonic gentle)
  const warmth = 0.22 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 4.5);
  // Electric piano bell tine at 2nd harmonic decaying rapidly
  const tine = 0.24 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 9.0);

  return velocity * env * (0.72 * fundamental + warmth + tine);
}

/**
 * Offline PCM buffer render for deterministic DSP sanity checks (non-silent, no clipping).
 */
export function renderChordPCM(
  midis: readonly number[],
  sampleRate = 44100,
  durationSec = 1.0
): Float32Array {
  const totalSamples = Math.floor(sampleRate * (durationSec + 0.3));
  const out = new Float32Array(totalSamples);
  const voiceScale = 1 / Math.max(2, Math.sqrt(midis.length));

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    let sum = 0;
    for (const midi of midis) {
      sum += renderNoteSample(midiToFreq(midi), t, durationSec, 0.72);
    }
    // Soft tanh limiter prevents hard clipping
    out[i] = Math.tanh(sum * voiceScale * 0.9);
  }

  return out;
}

export function analyzePCM(samples: Float32Array): {
  rms: number;
  peak: number;
  tailRms: number;
  hasNaN: boolean;
} {
  let sumSq = 0;
  let peak = 0;
  let tailSumSq = 0;
  let hasNaN = false;
  const tailStart = Math.floor(samples.length * 0.85);

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i]!;
    if (!Number.isFinite(s)) {
      hasNaN = true;
      continue;
    }
    const abs = Math.abs(s);
    if (abs > peak) peak = abs;
    sumSq += s * s;
    if (i >= tailStart) {
      tailSumSq += s * s;
    }
  }

  return {
    rms: Math.sqrt(sumSq / Math.max(1, samples.length)),
    peak,
    tailRms: Math.sqrt(tailSumSq / Math.max(1, samples.length - tailStart)),
    hasNaN,
  };
}
