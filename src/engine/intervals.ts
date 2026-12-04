import { LETTERS, makeSpelledPitch, mod12, NATURAL_PC, signedMod12, type SpelledPitch } from './pitch';

export type IntervalQuality = 'perfect' | 'major' | 'minor' | 'augmented' | 'diminished';

export interface IntervalSpec {
  id: string;
  slug: string;
  symbol: string;
  shortFormula: string;
  name: string;
  semitones: number;
  letterSteps: number; // diatonic letter steps (0 = unison, 1 = 2nd, 6 = 7th, 7 = octave, 8 = 9th...)
  quality: IntervalQuality;
  consonance: 'open consonance' | 'imperfect consonance' | 'mild dissonance' | 'sharp dissonance' | 'tritone';
  inversionId: string;
  justRatio: string;
  cents: number;
}

export const INTERVALS: Record<string, IntervalSpec> = {
  P1: {
    id: 'P1',
    slug: 'unison',
    symbol: 'P1',
    shortFormula: '1',
    name: 'Perfect Unison',
    semitones: 0,
    letterSteps: 0,
    quality: 'perfect',
    consonance: 'open consonance',
    inversionId: 'P8',
    justRatio: '1:1',
    cents: 0,
  },
  m2: {
    id: 'm2',
    slug: 'minor-2nd',
    symbol: 'm2',
    shortFormula: '♭2',
    name: 'Minor 2nd',
    semitones: 1,
    letterSteps: 1,
    quality: 'minor',
    consonance: 'sharp dissonance',
    inversionId: 'M7',
    justRatio: '16:15',
    cents: 100,
  },
  M2: {
    id: 'M2',
    slug: 'major-2nd',
    symbol: 'M2',
    shortFormula: '2',
    name: 'Major 2nd',
    semitones: 2,
    letterSteps: 1,
    quality: 'major',
    consonance: 'mild dissonance',
    inversionId: 'm7',
    justRatio: '9:8',
    cents: 200,
  },
  A2: {
    id: 'A2',
    slug: 'minor-3rd',
    symbol: 'A2',
    shortFormula: '♯2',
    name: 'Augmented 2nd',
    semitones: 3,
    letterSteps: 1,
    quality: 'augmented',
    consonance: 'imperfect consonance',
    inversionId: 'd7',
    justRatio: '75:64',
    cents: 300,
  },
  m3: {
    id: 'm3',
    slug: 'minor-3rd',
    symbol: 'm3',
    shortFormula: '♭3',
    name: 'Minor 3rd',
    semitones: 3,
    letterSteps: 2,
    quality: 'minor',
    consonance: 'imperfect consonance',
    inversionId: 'M6',
    justRatio: '6:5',
    cents: 300,
  },
  M3: {
    id: 'M3',
    slug: 'major-3rd',
    symbol: 'M3',
    shortFormula: '3',
    name: 'Major 3rd',
    semitones: 4,
    letterSteps: 2,
    quality: 'major',
    consonance: 'imperfect consonance',
    inversionId: 'm6',
    justRatio: '5:4',
    cents: 400,
  },
  d4: {
    id: 'd4',
    slug: 'major-3rd',
    symbol: 'd4',
    shortFormula: '♭4',
    name: 'Diminished 4th',
    semitones: 4,
    letterSteps: 3,
    quality: 'diminished',
    consonance: 'imperfect consonance',
    inversionId: 'A5',
    justRatio: '32:25',
    cents: 400,
  },
  P4: {
    id: 'P4',
    slug: 'perfect-4th',
    symbol: 'P4',
    shortFormula: '4',
    name: 'Perfect 4th',
    semitones: 5,
    letterSteps: 3,
    quality: 'perfect',
    consonance: 'open consonance',
    inversionId: 'P5',
    justRatio: '4:3',
    cents: 500,
  },
  A4: {
    id: 'A4',
    slug: 'tritone',
    symbol: 'A4',
    shortFormula: '♯4',
    name: 'Tritone (Augmented 4th)',
    semitones: 6,
    letterSteps: 3,
    quality: 'augmented',
    consonance: 'tritone',
    inversionId: 'd5',
    justRatio: '45:32',
    cents: 600,
  },
  d5: {
    id: 'd5',
    slug: 'tritone',
    symbol: 'd5',
    shortFormula: '♭5',
    name: 'Diminished 5th (Tritone)',
    semitones: 6,
    letterSteps: 4,
    quality: 'diminished',
    consonance: 'tritone',
    inversionId: 'A4',
    justRatio: '64:45',
    cents: 600,
  },
  P5: {
    id: 'P5',
    slug: 'perfect-5th',
    symbol: 'P5',
    shortFormula: '5',
    name: 'Perfect 5th',
    semitones: 7,
    letterSteps: 4,
    quality: 'perfect',
    consonance: 'open consonance',
    inversionId: 'P4',
    justRatio: '3:2',
    cents: 700,
  },
  A5: {
    id: 'A5',
    slug: 'minor-6th',
    symbol: 'A5',
    shortFormula: '♯5',
    name: 'Augmented 5th',
    semitones: 8,
    letterSteps: 4,
    quality: 'augmented',
    consonance: 'imperfect consonance',
    inversionId: 'd4',
    justRatio: '25:16',
    cents: 800,
  },
  m6: {
    id: 'm6',
    slug: 'minor-6th',
    symbol: 'm6',
    shortFormula: '♭6',
    name: 'Minor 6th',
    semitones: 8,
    letterSteps: 5,
    quality: 'minor',
    consonance: 'imperfect consonance',
    inversionId: 'M3',
    justRatio: '8:5',
    cents: 800,
  },
  M6: {
    id: 'M6',
    slug: 'major-6th',
    symbol: 'M6',
    shortFormula: '6',
    name: 'Major 6th',
    semitones: 9,
    letterSteps: 5,
    quality: 'major',
    consonance: 'imperfect consonance',
    inversionId: 'm3',
    justRatio: '5:3',
    cents: 900,
  },
  d7: {
    id: 'd7',
    slug: 'major-6th',
    symbol: 'd7',
    shortFormula: '♭♭7',
    name: 'Diminished 7th',
    semitones: 9,
    letterSteps: 6,
    quality: 'diminished',
    consonance: 'imperfect consonance',
    inversionId: 'A2',
    justRatio: '128:75',
    cents: 900,
  },
  m7: {
    id: 'm7',
    slug: 'minor-7th',
    symbol: 'm7',
    shortFormula: '♭7',
    name: 'Minor 7th',
    semitones: 10,
    letterSteps: 6,
    quality: 'minor',
    consonance: 'mild dissonance',
    inversionId: 'M2',
    justRatio: '16:9',
    cents: 1000,
  },
  M7: {
    id: 'M7',
    slug: 'major-7th',
    symbol: 'M7',
    shortFormula: '7',
    name: 'Major 7th',
    semitones: 11,
    letterSteps: 6,
    quality: 'major',
    consonance: 'sharp dissonance',
    inversionId: 'm2',
    justRatio: '15:8',
    cents: 1100,
  },
  P8: {
    id: 'P8',
    slug: 'octave',
    symbol: 'P8',
    shortFormula: '8',
    name: 'Perfect Octave',
    semitones: 12,
    letterSteps: 7,
    quality: 'perfect',
    consonance: 'open consonance',
    inversionId: 'P1',
    justRatio: '2:1',
    cents: 1200,
  },
  b9: {
    id: 'b9',
    slug: 'minor-2nd',
    symbol: '♭9',
    shortFormula: '♭9',
    name: 'Minor 9th (♭9)',
    semitones: 13,
    letterSteps: 8,
    quality: 'minor',
    consonance: 'sharp dissonance',
    inversionId: 'M7',
    justRatio: '32:15',
    cents: 1300,
  },
  '9': {
    id: '9',
    slug: 'major-2nd',
    symbol: '9',
    shortFormula: '9',
    name: 'Major 9th (9)',
    semitones: 14,
    letterSteps: 8,
    quality: 'major',
    consonance: 'mild dissonance',
    inversionId: 'm7',
    justRatio: '9:4',
    cents: 1400,
  },
  '#9': {
    id: 'sharp9',
    slug: 'minor-3rd',
    symbol: '♯9',
    shortFormula: '♯9',
    name: 'Augmented 9th (♯9)',
    semitones: 15,
    letterSteps: 8,
    quality: 'augmented',
    consonance: 'imperfect consonance',
    inversionId: 'd7',
    justRatio: '75:32',
    cents: 1500,
  },
  '11': {
    id: '11',
    slug: 'perfect-4th',
    symbol: '11',
    shortFormula: '11',
    name: 'Perfect 11th (11)',
    semitones: 17,
    letterSteps: 10,
    quality: 'perfect',
    consonance: 'open consonance',
    inversionId: 'P5',
    justRatio: '8:3',
    cents: 1700,
  },
  '#11': {
    id: 'sharp11',
    slug: 'tritone',
    symbol: '♯11',
    shortFormula: '♯11',
    name: 'Augmented 11th (♯11)',
    semitones: 18,
    letterSteps: 10,
    quality: 'augmented',
    consonance: 'tritone',
    inversionId: 'd5',
    justRatio: '45:16',
    cents: 1800,
  },
  b13: {
    id: 'b13',
    slug: 'minor-6th',
    symbol: '♭13',
    shortFormula: '♭13',
    name: 'Minor 13th (♭13)',
    semitones: 20,
    letterSteps: 12,
    quality: 'minor',
    consonance: 'imperfect consonance',
    inversionId: 'M3',
    justRatio: '16:5',
    cents: 2000,
  },
  '13': {
    id: '13',
    slug: 'major-6th',
    symbol: '13',
    shortFormula: '13',
    name: 'Major 13th (13)',
    semitones: 21,
    letterSteps: 12,
    quality: 'major',
    consonance: 'imperfect consonance',
    inversionId: 'm3',
    justRatio: '10:3',
    cents: 2100,
  },
};

export const CANONICAL_INTERVAL_PAGES: readonly IntervalSpec[] = [
  INTERVALS.P1!,
  INTERVALS.m2!,
  INTERVALS.M2!,
  INTERVALS.m3!,
  INTERVALS.M3!,
  INTERVALS.P4!,
  {
    ...INTERVALS.A4!,
    name: 'Tritone (Augmented 4th / Diminished 5th)',
    symbol: 'A4 / d5',
    shortFormula: '♯4 / ♭5',
  },
  INTERVALS.P5!,
  INTERVALS.m6!,
  INTERVALS.M6!,
  INTERVALS.m7!,
  INTERVALS.M7!,
  INTERVALS.P8!,
];

export function getIntervalSpec(id: string): IntervalSpec {
  const spec = INTERVALS[id];
  if (!spec) {
    throw new Error(`Unknown interval id: "${id}"`);
  }
  return spec;
}

const INTERVAL_INVERSION_IDS: Record<string, string> = {
  P1: 'P1',
  m2: 'M7',
  M2: 'm7',
  A2: 'd7',
  m3: 'M6',
  M3: 'm6',
  d4: 'A5',
  P4: 'P5',
  A4: 'd5',
  d5: 'A4',
  P5: 'P4',
  A5: 'd4',
  m6: 'M3',
  M6: 'm3',
  d7: 'A2',
  m7: 'M2',
  M7: 'm2',
  P8: 'P1',
};

export function invertIntervalId(id: string): string {
  return INTERVAL_INVERSION_IDS[id] ?? getIntervalSpec(id).inversionId;
}

/**
 * Exact enharmonic transposition:
 * advances diatonic letter by `letterSteps`, then solves accidental so pitch class
 * equals `root.pc + interval.semitones (mod 12)`.
 */
export function transposePitch(root: SpelledPitch, interval: IntervalSpec): SpelledPitch {
  const startLetterIdx = LETTERS.indexOf(root.letter);
  const targetLetter = LETTERS[(startLetterIdx + interval.letterSteps) % 7]!;
  const targetPc = mod12(root.pc + interval.semitones);
  const naturalPc = NATURAL_PC[targetLetter];
  const acc = signedMod12(targetPc - naturalPc);
  return makeSpelledPitch(targetLetter, acc);
}

/**
 * Computes exact spelled interval name between two spelled pitches.
 */
export function describeSpelledInterval(low: SpelledPitch, high: SpelledPitch): IntervalSpec {
  const letterSteps = (LETTERS.indexOf(high.letter) - LETTERS.indexOf(low.letter) + 7) % 7;
  const semitones = mod12(high.pc - low.pc);
  for (const spec of Object.values(INTERVALS)) {
    if (spec.letterSteps === letterSteps && mod12(spec.semitones) === semitones) {
      return spec;
    }
  }
  // Fallback by semitones
  return CANONICAL_INTERVAL_PAGES.find((i) => mod12(i.semitones) === semitones) ?? INTERVALS.P1!;
}
