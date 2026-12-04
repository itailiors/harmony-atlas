import { describe, expect, it } from 'vitest';
import { withArticle } from '../../content/grammar';
import { buildSingleChordPage } from '../../pages/chordPages';
import {
  buildChord,
  buildScale,
  CIRCLE_OF_FIFTHS,
  getChordSubstitutions,
  getDiatonicChords,
  getDominantOfChord,
  getParallelMinorChord,
  getRelativeAndParallelScales,
  getRelativeMinorChord,
  getTritoneSubChord,
  transposeProgression,
} from '../index';

describe('Key-context enharmonic spelling across all 12 roots & enharmonic twins', () => {
  it('computes relative minor, parallel minor, tritone sub, and dominant across all 12 roots + enharmonic twins', () => {
    // [root, relativeMinor, parallelMinor, tritoneSub7, dominant7]
    const table: Array<[string, string, string, string, string]> = [
      ['C', 'Am', 'Cm', 'G♭7', 'G7'],
      ['G', 'Em', 'Gm', 'D♭7', 'D7'],
      ['D', 'Bm', 'Dm', 'A♭7', 'A7'],
      ['A', 'F♯m', 'Am', 'E♭7', 'E7'],
      ['E', 'C♯m', 'Em', 'B♭7', 'B7'],
      ['B', 'G♯m', 'Bm', 'F7', 'F♯7'],
      ['F#', 'D♯m', 'F♯m', 'C7', 'C♯7'],
      ['Gb', 'E♭m', 'G♭m', 'C7', 'D♭7'],
      ['Db', 'B♭m', 'D♭m', 'G7', 'A♭7'],
      ['C#', 'A♯m', 'C♯m', 'G7', 'G♯7'],
      ['Ab', 'Fm', 'A♭m', 'D7', 'E♭7'],
      ['G#', 'E♯m', 'G♯m', 'D7', 'E♭7'], // D#7 has F## so simplified to Eb7
      ['Eb', 'Cm', 'E♭m', 'A7', 'B♭7'],
      ['D#', 'Cm', 'D♯m', 'A7', 'B♭7'], // B#m has F## -> Cm; A#7 has C## -> Bb7
      ['Bb', 'Gm', 'B♭m', 'E7', 'F7'],
      ['A#', 'Gm', 'A♯m', 'E7', 'F7'], // F##m -> Gm; E#7 has G## -> F7
      ['F', 'Dm', 'Fm', 'B7', 'C7'],
    ];

    for (const [root, expRel, expPar, expTT, expDom] of table) {
      expect(getRelativeMinorChord(root).symbolDisplay).toBe(expRel);
      expect(getParallelMinorChord(root).symbolDisplay).toBe(expPar);
      expect(getTritoneSubChord(root).symbolDisplay).toBe(expTT);
      expect(getDominantOfChord(root).symbolDisplay).toBe(expDom);
    }
  });

  it('produces exact diatonic 7th chords for all 12 standard major keys', () => {
    const keys: Array<[string, string[]]> = [
      ['C', ['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7♭5']],
      ['G', ['Gmaj7', 'Am7', 'Bm7', 'Cmaj7', 'D7', 'Em7', 'F♯m7♭5']],
      ['D', ['Dmaj7', 'Em7', 'F♯m7', 'Gmaj7', 'A7', 'Bm7', 'C♯m7♭5']],
      ['A', ['Amaj7', 'Bm7', 'C♯m7', 'Dmaj7', 'E7', 'F♯m7', 'G♯m7♭5']],
      ['E', ['Emaj7', 'F♯m7', 'G♯m7', 'Amaj7', 'B7', 'C♯m7', 'D♯m7♭5']],
      ['B', ['Bmaj7', 'C♯m7', 'D♯m7', 'Emaj7', 'F♯7', 'G♯m7', 'A♯m7♭5']],
      ['F#', ['F♯maj7', 'G♯m7', 'A♯m7', 'Bmaj7', 'C♯7', 'D♯m7', 'E♯m7♭5']],
      ['Db', ['D♭maj7', 'E♭m7', 'Fm7', 'G♭maj7', 'A♭7', 'B♭m7', 'Cm7♭5']],
      ['Ab', ['A♭maj7', 'B♭m7', 'Cm7', 'D♭maj7', 'E♭7', 'Fm7', 'Gm7♭5']],
      ['Eb', ['E♭maj7', 'Fm7', 'Gm7', 'A♭maj7', 'B♭7', 'Cm7', 'Dm7♭5']],
      ['Bb', ['B♭maj7', 'Cm7', 'Dm7', 'E♭maj7', 'F7', 'Gm7', 'Am7♭5']],
      ['F', ['Fmaj7', 'Gm7', 'Am7', 'B♭maj7', 'C7', 'Dm7', 'Em7♭5']],
    ];

    for (const [root, expected] of keys) {
      expect(getDiatonicChords(root, 'major').map((d) => d.seventhSymbol)).toEqual(expected);
    }
  });

  it('computes Circle of Fifths relative minors and scale relationships with exact accidentals', () => {
    const cofMinors = CIRCLE_OF_FIFTHS.map((c) => `${c.majorRootDisplay}:${c.minorRootDisplay}m`);
    expect(cofMinors).toEqual([
      'C:Am',
      'G:Em',
      'D:Bm',
      'A:F♯m',
      'E:C♯m',
      'B:G♯m',
      'F♯:D♯m',
      'D♭:B♭m',
      'A♭:Fm',
      'E♭:Cm',
      'B♭:Gm',
      'F:Dm',
    ]);

    expect(getRelativeAndParallelScales(buildScale('F#', 'major')).relativeMinorOrMajor?.fullName).toBe(
      'D♯ Natural Minor (Aeolian)'
    );
    expect(getRelativeAndParallelScales(buildScale('B', 'major')).relativeMinorOrMajor?.fullName).toBe(
      'G♯ Natural Minor (Aeolian)'
    );
    expect(getRelativeAndParallelScales(buildScale('F#', 'lydian')).parentMajor?.fullName).toBe(
      'C♯ Major (Ionian)'
    );
  });

  it('uses context-aware substitutions on F# major, B major, and progressions', () => {
    const fSharpSubs = getChordSubstitutions(buildChord('F#', 'major'));
    expect(fSharpSubs.find((s) => s.title.includes('Relative Minor'))?.chordSymbol).toBe('D♯m');
    expect(fSharpSubs.find((s) => s.title.includes('Mediant'))?.chordSymbol).toBe('A♯m');

    const bSubs = getChordSubstitutions(buildChord('B', 'major'));
    expect(bSubs.find((s) => s.title.includes('Relative Minor'))?.chordSymbol).toBe('G♯m');
    expect(bSubs.find((s) => s.title.includes('Mediant'))?.chordSymbol).toBe('D♯m');

    expect(transposeProgression('tritone-sub-ii-v-i', 'C').bars.map((b) => b.chord.symbolDisplay)).toEqual([
      'Dm7',
      'D♭7♯11',
      'Cmaj7',
    ]);
    expect(transposeProgression('coltrane-changes', 'C').bars.map((b) => b.chord.symbolDisplay)).toEqual([
      'Cmaj7',
      'E♭7',
      'A♭maj7',
      'B7',
      'Emaj7',
      'G7',
      'Cmaj7',
    ]);
  });

  it('uses correct a/an articles and non-repetitive chord H1s', () => {
    expect(withArticle('F♯')).toBe('an F♯');
    expect(withArticle('E♭m7')).toBe('an E♭m7');
    expect(withArticle('A')).toBe('an A');
    expect(withArticle('B')).toBe('a B');
    expect(withArticle('Cmaj7')).toBe('a Cmaj7');
    expect(withArticle('G♯m')).toBe('a G♯m');
    expect(withArticle('Octave')).toBe('an Octave');
    expect(withArticle('Perfect Unison')).toBe('a Perfect Unison');

    const fSharpPage = buildSingleChordPage('F#', 'major');
    expect(fSharpPage.html).toContain('<h1>F♯ Major Triad</h1>');
    expect(fSharpPage.html).toContain('What notes are in an F♯ chord?');
    expect(fSharpPage.html).not.toContain('in a F♯');
    expect(fSharpPage.html).not.toContain('E♭m');
  });
});
