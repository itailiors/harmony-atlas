import { getIntervalSpec, transposePitch, type IntervalSpec } from './intervals';
import {
  chooseRootForKey,
  FLAT_PC_NAMES,
  getCanonicalRootByPc,
  mod12,
  parseSpelledPitch,
  SHARP_PC_NAMES,
  simplifyPitch,
  type SpelledPitch,
} from './pitch';

export type ChordFamily = 'triad' | 'suspended' | 'sixth' | 'seventh' | 'extended' | 'altered';

export type ToneRole = 'root' | 'guide' | 'fifth' | 'tension' | 'altered';

export interface ChordQualitySpec {
  id: string;
  slug: string;
  name: string;
  symbolAscii: string;
  symbolDisplay: string;
  family: ChordFamily;
  intervalIds: readonly string[]; // includes 'P1'
  formula: readonly string[];
  guideToneIds: readonly string[];
  tensionIds: readonly string[];
  triadMatch: 'major' | 'minor' | 'dim' | 'aug' | 'sus';
  aliases: readonly string[];
}

export const CHORD_QUALITIES: readonly ChordQualitySpec[] = [
  {
    id: 'major',
    slug: 'major',
    name: 'Major Triad',
    symbolAscii: '',
    symbolDisplay: '',
    family: 'triad',
    intervalIds: ['P1', 'M3', 'P5'],
    formula: ['1', '3', '5'],
    guideToneIds: ['M3'],
    tensionIds: ['9', '#11', '13'],
    triadMatch: 'major',
    aliases: ['maj', 'M'],
  },
  {
    id: 'minor',
    slug: 'minor',
    name: 'Minor Triad',
    symbolAscii: 'm',
    symbolDisplay: 'm',
    family: 'triad',
    intervalIds: ['P1', 'm3', 'P5'],
    formula: ['1', '♭3', '5'],
    guideToneIds: ['m3'],
    tensionIds: ['9', '11', '13'],
    triadMatch: 'minor',
    aliases: ['min', '-'],
  },
  {
    id: 'dim',
    slug: 'diminished',
    name: 'Diminished Triad',
    symbolAscii: 'dim',
    symbolDisplay: 'dim',
    family: 'triad',
    intervalIds: ['P1', 'm3', 'd5'],
    formula: ['1', '♭3', '♭5'],
    guideToneIds: ['m3', 'd5'],
    tensionIds: ['9', '11'],
    triadMatch: 'dim',
    aliases: ['°', 'mb5'],
  },
  {
    id: 'aug',
    slug: 'augmented',
    name: 'Augmented Triad',
    symbolAscii: 'aug',
    symbolDisplay: 'aug',
    family: 'triad',
    intervalIds: ['P1', 'M3', 'A5'],
    formula: ['1', '3', '♯5'],
    guideToneIds: ['M3', 'A5'],
    tensionIds: ['9', '#11'],
    triadMatch: 'aug',
    aliases: ['+', '(#5)'],
  },
  {
    id: 'sus2',
    slug: 'sus2',
    name: 'Suspended 2nd',
    symbolAscii: 'sus2',
    symbolDisplay: 'sus2',
    family: 'suspended',
    intervalIds: ['P1', 'M2', 'P5'],
    formula: ['1', '2', '5'],
    guideToneIds: ['M2', 'P5'],
    tensionIds: ['11', '13'],
    triadMatch: 'sus',
    aliases: ['2'],
  },
  {
    id: 'sus4',
    slug: 'sus4',
    name: 'Suspended 4th',
    symbolAscii: 'sus4',
    symbolDisplay: 'sus4',
    family: 'suspended',
    intervalIds: ['P1', 'P4', 'P5'],
    formula: ['1', '4', '5'],
    guideToneIds: ['P4', 'P5'],
    tensionIds: ['9', '13'],
    triadMatch: 'sus',
    aliases: ['sus'],
  },
  {
    id: '6',
    slug: 'major-6',
    name: 'Major 6th',
    symbolAscii: '6',
    symbolDisplay: '6',
    family: 'sixth',
    intervalIds: ['P1', 'M3', 'P5', 'M6'],
    formula: ['1', '3', '5', '6'],
    guideToneIds: ['M3', 'M6'],
    tensionIds: ['9', '#11'],
    triadMatch: 'major',
    aliases: ['maj6', 'add6'],
  },
  {
    id: 'm6',
    slug: 'minor-6',
    name: 'Minor 6th',
    symbolAscii: 'm6',
    symbolDisplay: 'm6',
    family: 'sixth',
    intervalIds: ['P1', 'm3', 'P5', 'M6'],
    formula: ['1', '♭3', '5', '6'],
    guideToneIds: ['m3', 'M6'],
    tensionIds: ['9', '11'],
    triadMatch: 'minor',
    aliases: ['min6', '-6'],
  },
  {
    id: 'maj7',
    slug: 'major-7',
    name: 'Major 7th',
    symbolAscii: 'maj7',
    symbolDisplay: 'maj7',
    family: 'seventh',
    intervalIds: ['P1', 'M3', 'P5', 'M7'],
    formula: ['1', '3', '5', '7'],
    guideToneIds: ['M3', 'M7'],
    tensionIds: ['9', '#11', '13'],
    triadMatch: 'major',
    aliases: ['M7', 'Δ7'],
  },
  {
    id: '7',
    slug: 'dominant-7',
    name: 'Dominant 7th',
    symbolAscii: '7',
    symbolDisplay: '7',
    family: 'seventh',
    intervalIds: ['P1', 'M3', 'P5', 'm7'],
    formula: ['1', '3', '5', '♭7'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['9', '13', '#11'],
    triadMatch: 'major',
    aliases: ['dom7'],
  },
  {
    id: 'm7',
    slug: 'minor-7',
    name: 'Minor 7th',
    symbolAscii: 'm7',
    symbolDisplay: 'm7',
    family: 'seventh',
    intervalIds: ['P1', 'm3', 'P5', 'm7'],
    formula: ['1', '♭3', '5', '♭7'],
    guideToneIds: ['m3', 'm7'],
    tensionIds: ['9', '11', '13'],
    triadMatch: 'minor',
    aliases: ['min7', '-7'],
  },
  {
    id: 'm7b5',
    slug: 'half-diminished-7',
    name: 'Half-Diminished 7th',
    symbolAscii: 'm7b5',
    symbolDisplay: 'm7♭5',
    family: 'seventh',
    intervalIds: ['P1', 'm3', 'd5', 'm7'],
    formula: ['1', '♭3', '♭5', '♭7'],
    guideToneIds: ['m3', 'm7'],
    tensionIds: ['9', '11', 'b13'],
    triadMatch: 'dim',
    aliases: ['ø7', 'ø', 'min7b5'],
  },
  {
    id: 'dim7',
    slug: 'diminished-7',
    name: 'Diminished 7th',
    symbolAscii: 'dim7',
    symbolDisplay: 'dim7',
    family: 'seventh',
    intervalIds: ['P1', 'm3', 'd5', 'd7'],
    formula: ['1', '♭3', '♭5', '♭♭7'],
    guideToneIds: ['m3', 'd7'],
    tensionIds: ['9', '11', 'b13'],
    triadMatch: 'dim',
    aliases: ['°7'],
  },
  {
    id: 'mMaj7',
    slug: 'minor-major-7',
    name: 'Minor Major 7th',
    symbolAscii: 'm(maj7)',
    symbolDisplay: 'm(maj7)',
    family: 'seventh',
    intervalIds: ['P1', 'm3', 'P5', 'M7'],
    formula: ['1', '♭3', '5', '7'],
    guideToneIds: ['m3', 'M7'],
    tensionIds: ['9', '11', '13'],
    triadMatch: 'minor',
    aliases: ['mMaj7', '-Δ7'],
  },
  {
    id: 'maj9',
    slug: 'major-9',
    name: 'Major 9th',
    symbolAscii: 'maj9',
    symbolDisplay: 'maj9',
    family: 'extended',
    intervalIds: ['P1', 'M3', 'P5', 'M7', '9'],
    formula: ['1', '3', '5', '7', '9'],
    guideToneIds: ['M3', 'M7'],
    tensionIds: ['#11', '13'],
    triadMatch: 'major',
    aliases: ['M9', 'Δ9'],
  },
  {
    id: '9',
    slug: 'dominant-9',
    name: 'Dominant 9th',
    symbolAscii: '9',
    symbolDisplay: '9',
    family: 'extended',
    intervalIds: ['P1', 'M3', 'P5', 'm7', '9'],
    formula: ['1', '3', '5', '♭7', '9'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['#11', '13'],
    triadMatch: 'major',
    aliases: ['dom9'],
  },
  {
    id: 'm9',
    slug: 'minor-9',
    name: 'Minor 9th',
    symbolAscii: 'm9',
    symbolDisplay: 'm9',
    family: 'extended',
    intervalIds: ['P1', 'm3', 'P5', 'm7', '9'],
    formula: ['1', '♭3', '5', '♭7', '9'],
    guideToneIds: ['m3', 'm7'],
    tensionIds: ['11', '13'],
    triadMatch: 'minor',
    aliases: ['min9', '-9'],
  },
  {
    id: '11',
    slug: 'dominant-11',
    name: 'Dominant 11th',
    symbolAscii: '11',
    symbolDisplay: '11',
    family: 'extended',
    intervalIds: ['P1', 'M3', 'P5', 'm7', '9', '11'],
    formula: ['1', '3', '5', '♭7', '9', '11'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['13'],
    triadMatch: 'sus',
    aliases: ['9sus4'],
  },
  {
    id: '13',
    slug: 'dominant-13',
    name: 'Dominant 13th',
    symbolAscii: '13',
    symbolDisplay: '13',
    family: 'extended',
    intervalIds: ['P1', 'M3', 'P5', 'm7', '9', '13'],
    formula: ['1', '3', '5', '♭7', '9', '13'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['#11'],
    triadMatch: 'major',
    aliases: ['dom13'],
  },
  {
    id: '7b9',
    slug: 'dominant-7-flat-9',
    name: 'Dominant 7♭9',
    symbolAscii: '7b9',
    symbolDisplay: '7♭9',
    family: 'altered',
    intervalIds: ['P1', 'M3', 'P5', 'm7', 'b9'],
    formula: ['1', '3', '5', '♭7', '♭9'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['b13', '13'],
    triadMatch: 'major',
    aliases: ['7-9'],
  },
  {
    id: '7#9',
    slug: 'dominant-7-sharp-9',
    name: 'Dominant 7♯9',
    symbolAscii: '7#9',
    symbolDisplay: '7♯9',
    family: 'altered',
    intervalIds: ['P1', 'M3', 'P5', 'm7', '#9'],
    formula: ['1', '3', '5', '♭7', '♯9'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['b13', '#11'],
    triadMatch: 'major',
    aliases: ['7+9'],
  },
  {
    id: '7#11',
    slug: 'dominant-7-sharp-11',
    name: 'Lydian Dominant 7♯11',
    symbolAscii: '7#11',
    symbolDisplay: '7♯11',
    family: 'altered',
    intervalIds: ['P1', 'M3', 'P5', 'm7', '#11'],
    formula: ['1', '3', '5', '♭7', '♯11'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['9', '13'],
    triadMatch: 'major',
    aliases: ['7b5', 'lydian dominant'],
  },
  {
    id: '7alt',
    slug: 'altered-dominant',
    name: 'Altered Dominant',
    symbolAscii: '7alt',
    symbolDisplay: '7alt',
    family: 'altered',
    intervalIds: ['P1', 'M3', 'm7', 'b9', 'b13'],
    formula: ['1', '3', '♭7', '♭9', '♭13'],
    guideToneIds: ['M3', 'm7'],
    tensionIds: ['#9', '#11'],
    triadMatch: 'major',
    aliases: ['7alt', '7#9b13'],
  },
  {
    id: 'add9',
    slug: 'add9',
    name: 'Major add9',
    symbolAscii: 'add9',
    symbolDisplay: 'add9',
    family: 'extended',
    intervalIds: ['P1', 'M3', 'P5', '9'],
    formula: ['1', '3', '5', '9'],
    guideToneIds: ['M3'],
    tensionIds: ['13', '#11'],
    triadMatch: 'major',
    aliases: ['add2'],
  },
];

export interface ChordNote {
  pitch: SpelledPitch;
  interval: IntervalSpec;
  degree: string;
  role: ToneRole;
}

export interface ChordSpec {
  root: SpelledPitch;
  quality: ChordQualitySpec;
  symbolAscii: string;
  symbolDisplay: string;
  fullName: string;
  slug: string;
  notes: readonly ChordNote[];
  pitchClasses: readonly number[];
  guideTones: readonly ChordNote[];
  tensions: readonly IntervalSpec[];
  enharmonicSymbol?: string;
  symmetryOrder: number;
  preferFlats: boolean;
}

export function getChordQuality(idOrSlug: string): ChordQualitySpec {
  const q = CHORD_QUALITIES.find((item) => item.id === idOrSlug || item.slug === idOrSlug);
  if (!q) {
    throw new Error(`Unknown chord quality: "${idOrSlug}"`);
  }
  return q;
}

function classifyToneRole(intervalId: string, guideToneIds: readonly string[]): ToneRole {
  if (intervalId === 'P1') return 'root';
  if (guideToneIds.includes(intervalId)) return 'guide';
  if (intervalId === 'P5') return 'fifth';
  if (intervalId === 'b9' || intervalId === '#9' || intervalId === '#11' || intervalId === 'b13' || intervalId === 'd5' || intervalId === 'A5') {
    return 'altered';
  }
  return 'tension';
}

export function computeSymmetryOrder(pcs: readonly number[]): number {
  const unique = [...new Set(pcs.map(mod12))];
  if (unique.length <= 1) return 1;
  const set = new Set(unique);
  for (const step of [2, 3, 4, 6]) {
    if (unique.every((pc) => set.has((pc + step) % 12))) {
      return 12 / step;
    }
  }
  return 1;
}

export function buildChord(rootInput: string | SpelledPitch, qualityId: string): ChordSpec {
  const root = typeof rootInput === 'string' ? parseSpelledPitch(rootInput) : rootInput;
  const quality = getChordQuality(qualityId);
  const notes: ChordNote[] = quality.intervalIds.map((ivId, idx) => {
    const interval = getIntervalSpec(ivId);
    const pitch = transposePitch(root, interval);
    return {
      pitch,
      interval,
      degree: quality.formula[idx] ?? interval.shortFormula,
      role: classifyToneRole(ivId, quality.guideToneIds),
    };
  });

  const canonicalRoot = getCanonicalRootByPc(root.pc);
  const preferFlats = root.acc < 0 || (root.acc === 0 && canonicalRoot.preferFlats);
  const guideTones = notes.filter((n) => quality.guideToneIds.includes(n.interval.id));
  const tensions = quality.tensionIds.map(getIntervalSpec);
  const pitchClasses = [...new Set(notes.map((n) => n.pitch.pc))];

  let enharmonicSymbol: string | undefined;
  if (canonicalRoot.enharmonicDisplay) {
    const altRoot = root.ascii === canonicalRoot.ascii ? canonicalRoot.enharmonicDisplay : canonicalRoot.display;
    enharmonicSymbol = `${altRoot}${quality.symbolDisplay}`;
  }

  return {
    root,
    quality,
    symbolAscii: `${root.ascii}${quality.symbolAscii}`,
    symbolDisplay: `${root.display}${quality.symbolDisplay}`,
    fullName: `${root.display} ${quality.name}`,
    slug: `${canonicalRoot.slug}-${quality.slug}`,
    notes,
    pitchClasses,
    guideTones,
    tensions,
    enharmonicSymbol,
    symmetryOrder: computeSymmetryOrder(pitchClasses),
    preferFlats,
  };
}

export function buildCanonicalChord(pc: number, qualityId: string): ChordSpec {
  const root = getCanonicalRootByPc(pc);
  return buildChord(root.ascii, qualityId);
}

/**
 * Simplifies a derived chord root according to the documented enharmonic rule:
 * 1. Never keep a double-sharp/double-flat chord root (e.g. D##m -> Em, Bbb -> A).
 * 2. Keep exact letter-derived roots (e.g. D#m, G#m, C#7, E#m7b5, Cbmaj7, Gbmaj7) whenever
 *    their chord tones contain zero double accidentals.
 * 3. If a derived root is an awkward accidental root (e.g. E#maj7, Cb7, Fb7, D#maj7) whose
 *    chord tones would require double accidentals (G##, Bbb, Ebb, F##), swap to its simpler
 *    single/natural enharmonic root when that strictly reduces double accidentals.
 */
export function simplifyRootForChord(pitch: SpelledPitch, qualityId: string): SpelledPitch {
  const base = simplifyPitch(pitch);
  const baseChord = buildChord(base, qualityId);
  const baseDoubles = baseChord.notes.filter((n) => Math.abs(n.pitch.acc) >= 2).length;
  if (baseDoubles === 0 || base.acc === 0) return base;

  const altAscii = base.acc > 0 ? FLAT_PC_NAMES[base.pc]! : SHARP_PC_NAMES[base.pc]!;
  const alt = parseSpelledPitch(altAscii);
  const altChord = buildChord(alt, qualityId);
  const altDoubles = altChord.notes.filter((n) => Math.abs(n.pitch.acc) >= 2).length;
  return altDoubles < baseDoubles ? alt : base;
}

/**
 * Helper for key-contextual chord building (e.g. picking sharp vs flat root spelling).
 */
export function buildChordInKey(pc: number, qualityId: string, preferFlats: boolean): ChordSpec {
  const root = chooseRootForKey(pc, preferFlats);
  return buildChord(root, qualityId);
}
