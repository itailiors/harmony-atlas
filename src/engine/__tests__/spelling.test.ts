import { describe, expect, it } from 'vitest';
import {
  buildChord,
  buildScale,
  CHORD_QUALITIES,
  getDiatonicChords,
  getIntervalSpec,
  parseSpelledPitch,
  transposePitch,
} from '../index';

describe('Enharmonic spelling and transposition', () => {
  it('spells known tricky chords and scales with exact letters and accidentals', () => {
    const chordCases: Array<[string, string, string[]]> = [
      ['F#', 'maj7', ['F#', 'A#', 'C#', 'E#']],
      ['Gb', 'maj7', ['Gb', 'Bb', 'Db', 'F']],
      ['C', 'dim7', ['C', 'Eb', 'Gb', 'Bbb']],
      ['Ab', 'm7b5', ['Ab', 'Cb', 'Ebb', 'Gb']],
      ['C#', '7', ['C#', 'E#', 'G#', 'B']],
      ['Db', 'm7', ['Db', 'Fb', 'Ab', 'Cb']],
      ['F#', '7alt', ['F#', 'A#', 'E', 'G', 'D']],
      ['Eb', 'maj9', ['Eb', 'G', 'Bb', 'D', 'F']],
    ];

    for (const [root, quality, expected] of chordCases) {
      const chord = buildChord(root, quality);
      expect(chord.notes.map((n) => n.pitch.ascii)).toEqual(expected);
    }

    const scaleCases: Array<[string, string, string[]]> = [
      ['Db', 'major', ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C']],
      ['G#', 'major', ['G#', 'A#', 'B#', 'C#', 'D#', 'E#', 'F##']],
      ['Gb', 'major', ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F']],
      ['C#', 'natural-minor', ['C#', 'D#', 'E', 'F#', 'G#', 'A', 'B']],
      ['A', 'harmonic-minor', ['A', 'B', 'C', 'D', 'E', 'F', 'G#']],
      ['D', 'melodic-minor', ['D', 'E', 'F', 'G', 'A', 'B', 'C#']],
      ['F#', 'phrygian-dominant', ['F#', 'G', 'A#', 'B', 'C#', 'D', 'E']],
      ['C', 'altered', ['C', 'Db', 'Eb', 'Fb', 'Gb', 'Ab', 'Bb']],
    ];

    for (const [root, scaleId, expected] of scaleCases) {
      const scale = buildScale(root, scaleId);
      expect(scale.notes.map((n) => n.pitch.ascii)).toEqual(expected);
    }
  });

  it('transposes edge intervals cleanly', () => {
    expect(transposePitch(parseSpelledPitch('G#'), getIntervalSpec('M7')).ascii).toBe('F##');
    expect(transposePitch(parseSpelledPitch('F#'), getIntervalSpec('M7')).ascii).toBe('E#');
    expect(transposePitch(parseSpelledPitch('C'), getIntervalSpec('d7')).ascii).toBe('Bbb');
    expect(transposePitch(parseSpelledPitch('Gb'), getIntervalSpec('P4')).ascii).toBe('Cb');
    expect(transposePitch(parseSpelledPitch('Db'), getIntervalSpec('m3')).ascii).toBe('Fb');
  });

  it('generates sharp-key and flat-key diatonic chords faithfully', () => {
    const dMaj = getDiatonicChords('D', 'major');
    expect(dMaj.map((d) => d.seventhSymbol)).toEqual([
      'Dmaj7',
      'Em7',
      'F♯m7',
      'Gmaj7',
      'A7',
      'Bm7',
      'C♯m7♭5',
    ]);

    const dbMaj = getDiatonicChords('Db', 'major');
    expect(dbMaj.map((d) => d.seventhSymbol)).toEqual([
      'D♭maj7',
      'E♭m7',
      'Fm7',
      'G♭maj7',
      'A♭7',
      'B♭m7',
      'Cm7♭5',
    ]);
  });

  it('supports all 24 required chord qualities', () => {
    expect(CHORD_QUALITIES.length).toBe(24);
    for (const q of CHORD_QUALITIES) {
      const c = buildChord('C', q.id);
      expect(c.notes.length).toBeGreaterThanOrEqual(3);
    }
  });
});
