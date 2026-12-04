export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export const LETTERS: readonly Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export const NATURAL_PC: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

export interface SpelledPitch {
  letter: Letter;
  acc: number; // -2 = bb, -1 = b, 0 = natural, +1 = #, +2 = ##
  pc: number; // 0..11
  ascii: string; // e.g. "F#", "Db", "F##", "Bbb"
  display: string; // e.g. "F♯", "D♭", "F♯♯", "B♭♭"
  slug: string; // URL-safe e.g. "f-sharp", "db"
}

export interface RootSpec {
  pc: number;
  ascii: string;
  display: string;
  slug: string;
  preferFlats: boolean;
  enharmonicAscii?: string;
  enharmonicDisplay?: string;
}

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

/** Wraps semitone offset into [-5, +6] so double accidentals stay unambiguous. */
export function signedMod12(n: number): number {
  const m = mod12(n);
  return m > 6 ? m - 12 : m;
}

export function formatAccidentalAscii(acc: number): string {
  if (acc === 0) return '';
  if (acc > 0) return '#'.repeat(acc);
  return 'b'.repeat(-acc);
}

export function formatAccidentalDisplay(acc: number): string {
  if (acc === 0) return '';
  if (acc > 0) return '♯'.repeat(acc);
  return '♭'.repeat(-acc);
}

export function slugifyPitch(ascii: string): string {
  return ascii
    .replace(/##/g, '-double-sharp')
    .replace(/#/g, '-sharp')
    .replace(/bb/g, '-double-flat')
    .replace(/([A-G])b/g, '$1b')
    .toLowerCase();
}

export function makeSpelledPitch(letter: Letter, acc: number): SpelledPitch {
  const pc = mod12(NATURAL_PC[letter] + acc);
  const ascii = `${letter}${formatAccidentalAscii(acc)}`;
  const display = `${letter}${formatAccidentalDisplay(acc)}`;
  return {
    letter,
    acc,
    pc,
    ascii,
    display,
    slug: slugifyPitch(ascii),
  };
}

export function parseSpelledPitch(input: string): SpelledPitch {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error(`Invalid pitch string: "${input}"`);
  }
  const letter = trimmed[0]!.toUpperCase() as Letter;
  if (!LETTERS.includes(letter)) {
    throw new Error(`Invalid pitch letter in "${input}"`);
  }
  const rest = trimmed.slice(1);
  let acc = 0;
  for (const ch of rest) {
    if (ch === '#' || ch === '♯') acc += 1;
    else if (ch === 'b' || ch === '♭') acc -= 1;
    else if (ch === 'x' || ch === '𝄪') acc += 2;
    else if (ch === '♮') acc += 0;
    else throw new Error(`Invalid accidental character "${ch}" in "${input}"`);
  }
  return makeSpelledPitch(letter, acc);
}

export const CANONICAL_ROOTS: readonly RootSpec[] = [
  { pc: 0, ascii: 'C', display: 'C', slug: 'c', preferFlats: false },
  { pc: 1, ascii: 'Db', display: 'D♭', slug: 'db', preferFlats: true, enharmonicAscii: 'C#', enharmonicDisplay: 'C♯' },
  { pc: 2, ascii: 'D', display: 'D', slug: 'd', preferFlats: false },
  { pc: 3, ascii: 'Eb', display: 'E♭', slug: 'eb', preferFlats: true, enharmonicAscii: 'D#', enharmonicDisplay: 'D♯' },
  { pc: 4, ascii: 'E', display: 'E', slug: 'e', preferFlats: false },
  { pc: 5, ascii: 'F', display: 'F', slug: 'f', preferFlats: true },
  { pc: 6, ascii: 'F#', display: 'F♯', slug: 'f-sharp', preferFlats: false, enharmonicAscii: 'Gb', enharmonicDisplay: 'G♭' },
  { pc: 7, ascii: 'G', display: 'G', slug: 'g', preferFlats: false },
  { pc: 8, ascii: 'Ab', display: 'A♭', slug: 'ab', preferFlats: true, enharmonicAscii: 'G#', enharmonicDisplay: 'G♯' },
  { pc: 9, ascii: 'A', display: 'A', slug: 'a', preferFlats: false },
  { pc: 10, ascii: 'Bb', display: 'B♭', slug: 'bb', preferFlats: true, enharmonicAscii: 'A#', enharmonicDisplay: 'A♯' },
  { pc: 11, ascii: 'B', display: 'B', slug: 'b', preferFlats: false, enharmonicAscii: 'Cb', enharmonicDisplay: 'C♭' },
];

export const SHARP_PC_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export const FLAT_PC_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export const SHARP_PC_DISPLAY = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const FLAT_PC_DISPLAY = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

export const ALL_PRACTICAL_ROOTS: readonly string[] = [
  'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B', 'Cb',
];

/**
 * Enharmonic root simplification rule:
 * When interval transposition yields a double-sharp or double-flat root (e.g. D##, F##, Bbb, Ebb),
 * respell it to the simpler natural or single-accidental pitch keeping the accidental direction
 * (sharps stay sharp-leaning, flats stay flat-leaning) so derived chord/scale names stay readable
 * while exact scale/chord degrees keep their true double accidentals.
 */
export function simplifyPitch(pitch: SpelledPitch): SpelledPitch {
  if (Math.abs(pitch.acc) < 2) return pitch;
  const preferFlats = pitch.acc < 0;
  return parseSpelledPitch(preferFlats ? FLAT_PC_NAMES[pitch.pc]! : SHARP_PC_NAMES[pitch.pc]!);
}

/**
 * Written staff octave for an enharmonically spelled pitch at a given MIDI note
 * (e.g. B#3 = MIDI 60, Cb4 = MIDI 59, C4 = MIDI 60).
 */
export function octaveForSpelledMidi(midi: number, pitch: SpelledPitch): number {
  return Math.floor((midi - pitch.acc) / 12) - 1;
}

export function getCanonicalRootByPc(pc: number): RootSpec {
  return CANONICAL_ROOTS[mod12(pc)]!;
}

export function getCanonicalRootBySlug(slug: string): RootSpec | undefined {
  return CANONICAL_ROOTS.find((r) => r.slug === slug);
}

export function chooseRootForKey(pc: number, preferFlats: boolean): SpelledPitch {
  const m = mod12(pc);
  return parseSpelledPitch(preferFlats ? FLAT_PC_NAMES[m]! : SHARP_PC_NAMES[m]!);
}

export function formatPcDisplay(pc: number, preferFlats = true): string {
  const m = mod12(pc);
  return preferFlats ? FLAT_PC_DISPLAY[m]! : SHARP_PC_DISPLAY[m]!;
}

export function formatPcAscii(pc: number, preferFlats = true): string {
  const m = mod12(pc);
  return preferFlats ? FLAT_PC_NAMES[m]! : SHARP_PC_NAMES[m]!;
}

export function midiToPitchClass(midi: number): number {
  return mod12(Math.round(midi));
}

export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function pitchToMidi(pc: number, octave: number): number {
  return (octave + 1) * 12 + mod12(pc);
}

export function formatMidiNoteDisplay(midi: number, preferFlats = true): string {
  return `${formatPcDisplay(midiToPitchClass(midi), preferFlats)}${midiToOctave(midi)}`;
}

/**
 * Returns key signature accidental count & label for major/minor keys.
 * Positive = sharps, negative = flats.
 */
export function keySignatureForRoot(rootAscii: string, mode: 'major' | 'minor' = 'major'): {
  count: number;
  label: string;
} {
  const majorMap: Record<string, number> = {
    C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7,
    F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7,
  };
  const parsed = parseSpelledPitch(rootAscii);
  let count = majorMap[parsed.ascii];
  if (count === undefined) {
    // Fallback via pitch class canonical root
    const canon = getCanonicalRootByPc(parsed.pc);
    count = majorMap[canon.ascii] ?? 0;
  }
  if (mode === 'minor') {
    count -= 3;
  }
  if (count === 0) return { count: 0, label: '0 accidentals' };
  if (count > 0) return { count, label: `${count} sharp${count === 1 ? '' : 's'}` };
  const abs = Math.abs(count);
  return { count, label: `${abs} flat${abs === 1 ? '' : 's'}` };
}
