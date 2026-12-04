import { describe, expect, it } from 'vitest';
import { analyzePCM, renderChordPCM } from '../index';

describe('Offline electric-piano DSP sanity check', () => {
  it('renders Cmaj7 and G13 without silence, clipping, or NaN', () => {
    for (const midis of [
      [60, 64, 67, 71],
      [59, 64, 65, 69],
    ]) {
      const pcm = renderChordPCM(midis, 44100, 1.0);
      const stats = analyzePCM(pcm);
      expect(stats.hasNaN).toBe(false);
      expect(stats.rms).toBeGreaterThan(0.02);
      expect(stats.peak).toBeGreaterThan(0.1);
      expect(stats.peak).toBeLessThanOrEqual(0.99);
      expect(stats.tailRms).toBeLessThan(stats.rms);
    }
  });
});
