import { describe, expect, it } from 'vitest';
import {
  buildChord,
  buildChordVoicings,
  buildScale,
  findScalesContainingChord,
  getRelativeAndParallelScales,
  SCALE_DEFINITIONS,
} from '../index';

describe('Scales, modes, voicings, and chord-scale membership', () => {
  it('defines all 28 scale and mode families cleanly', () => {
    expect(SCALE_DEFINITIONS.length).toBe(28);
    for (const def of SCALE_DEFINITIONS) {
      const s = buildScale('C', def.id);
      expect(s.notes.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('verifies modal rotation pitch classes match their parent scale', () => {
    const cMajor = buildScale('C', 'major');
    const dDorian = buildScale('D', 'dorian');
    const fLydian = buildScale('F', 'lydian');
    const gMixolydian = buildScale('G', 'mixolydian');
    const bLocrian = buildScale('B', 'locrian');

    const cSet = new Set(cMajor.pitchClasses);
    for (const mode of [dDorian, fLydian, gMixolydian, bLocrian]) {
      expect(new Set(mode.pitchClasses)).toEqual(cSet);
    }
  });

  it('finds scales containing a chord including tonic and mode matches', () => {
    const dm7 = buildChord('D', 'm7');
    const matches = findScalesContainingChord(dm7, 16);
    const slugs = matches.map((m) => m.scale.slug);
    expect(slugs).toContain('d-dorian');
    expect(slugs).toContain('c-major');
    expect(slugs).toContain('d-natural-minor');
  });

  it('computes parent major, relative, and parallel scales', () => {
    const dDorian = buildScale('D', 'dorian');
    const rel = getRelativeAndParallelScales(dDorian);
    expect(rel.parentMajor?.slug).toBe('c-major');
    expect(rel.parallelScale?.slug).toBe('d-major');

    const cMajor = buildScale('C', 'major');
    const cRel = getRelativeAndParallelScales(cMajor);
    expect(cRel.relativeMinorOrMajor?.slug).toBe('a-natural-minor');
    expect(cRel.dominantNeighbor?.slug).toBe('g-major');
    expect(cRel.subdominantNeighbor?.slug).toBe('f-major');
  });

  it('builds 4 playable voicings including Rootless A and B for 7th chords', () => {
    const cMaj7 = buildChord('C', 'maj7');
    const voicings = buildChordVoicings(cMaj7);
    expect(voicings.length).toBe(4);
    expect(voicings.map((v) => v.id)).toEqual(['root', 'shell', 'rootless-a', 'rootless-b']);
    for (const v of voicings) {
      expect(v.midis.length).toBeGreaterThanOrEqual(3);
      for (let i = 1; i < v.midis.length; i++) {
        expect(v.midis[i]!).toBeGreaterThan(v.midis[i - 1]!);
      }
    }
  });
});
