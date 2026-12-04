import { getIntervalSpec, transposePitch, type IntervalSpec } from './intervals';
import { getCanonicalRootByPc, mod12, parseSpelledPitch, type SpelledPitch } from './pitch';

export type ScaleFamily =
  | 'Major & Modes'
  | 'Harmonic Minor & Modes'
  | 'Melodic Minor & Modes'
  | 'Pentatonic, Blues & Symmetric';

export interface ScaleDefinition {
  id: string;
  slug: string;
  name: string;
  family: ScaleFamily;
  modeNumber?: number;
  parentId?: string;
  intervalIds: readonly string[];
  formula: readonly string[];
  stepPattern: readonly string[];
  characteristicDegree: string;
  summaryTag: string;
}

export const SCALE_DEFINITIONS: readonly ScaleDefinition[] = [
  // Major & 7 modes
  {
    id: 'major',
    slug: 'major',
    name: 'Major (Ionian)',
    family: 'Major & Modes',
    modeNumber: 1,
    parentId: 'major',
    intervalIds: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'],
    formula: ['1', '2', '3', '4', '5', '6', '7'],
    stepPattern: ['W', 'W', 'H', 'W', 'W', 'W', 'H'],
    characteristicDegree: '4 & 7',
    summaryTag: 'Bright diatonic reference scale',
  },
  {
    id: 'dorian',
    slug: 'dorian',
    name: 'Dorian',
    family: 'Major & Modes',
    modeNumber: 2,
    parentId: 'major',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'm7'],
    formula: ['1', '2', '♭3', '4', '5', '6', '♭7'],
    stepPattern: ['W', 'H', 'W', 'W', 'W', 'H', 'W'],
    characteristicDegree: 'Natural 6',
    summaryTag: 'Warm minor mode for ii chords and modal grooves',
  },
  {
    id: 'phrygian',
    slug: 'phrygian',
    name: 'Phrygian',
    family: 'Major & Modes',
    modeNumber: 3,
    parentId: 'major',
    intervalIds: ['P1', 'm2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    formula: ['1', '♭2', '♭3', '4', '5', '♭6', '♭7'],
    stepPattern: ['H', 'W', 'W', 'W', 'H', 'W', 'W'],
    characteristicDegree: '♭2',
    summaryTag: 'Dark minor mode driven by the half-step above the root',
  },
  {
    id: 'lydian',
    slug: 'lydian',
    name: 'Lydian',
    family: 'Major & Modes',
    modeNumber: 4,
    parentId: 'major',
    intervalIds: ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'M7'],
    formula: ['1', '2', '3', '♯4', '5', '6', '7'],
    stepPattern: ['W', 'W', 'W', 'H', 'W', 'W', 'H'],
    characteristicDegree: '♯4',
    summaryTag: 'Luminous major mode with a raised fourth',
  },
  {
    id: 'mixolydian',
    slug: 'mixolydian',
    name: 'Mixolydian',
    family: 'Major & Modes',
    modeNumber: 5,
    parentId: 'major',
    intervalIds: ['P1', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7'],
    formula: ['1', '2', '3', '4', '5', '6', '♭7'],
    stepPattern: ['W', 'W', 'H', 'W', 'W', 'H', 'W'],
    characteristicDegree: '♭7',
    summaryTag: 'Blues-friendly dominant mode',
  },
  {
    id: 'natural-minor',
    slug: 'natural-minor',
    name: 'Natural Minor (Aeolian)',
    family: 'Major & Modes',
    modeNumber: 6,
    parentId: 'major',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    formula: ['1', '2', '♭3', '4', '5', '♭6', '♭7'],
    stepPattern: ['W', 'H', 'W', 'W', 'H', 'W', 'W'],
    characteristicDegree: '♭6',
    summaryTag: 'Standard minor scale with natural seventh',
  },
  {
    id: 'locrian',
    slug: 'locrian',
    name: 'Locrian',
    family: 'Major & Modes',
    modeNumber: 7,
    parentId: 'major',
    intervalIds: ['P1', 'm2', 'm3', 'P4', 'd5', 'm6', 'm7'],
    formula: ['1', '♭2', '♭3', '4', '♭5', '♭6', '♭7'],
    stepPattern: ['H', 'W', 'W', 'H', 'W', 'W', 'W'],
    characteristicDegree: '♭5 & ♭2',
    summaryTag: 'Half-diminished mode anchored by a diminished fifth',
  },

  // Harmonic minor & 7 modes
  {
    id: 'harmonic-minor',
    slug: 'harmonic-minor',
    name: 'Harmonic Minor',
    family: 'Harmonic Minor & Modes',
    modeNumber: 1,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'P5', 'm6', 'M7'],
    formula: ['1', '2', '♭3', '4', '5', '♭6', '7'],
    stepPattern: ['W', 'H', 'W', 'W', 'H', 'WH', 'H'],
    characteristicDegree: '♭6 to ♮7',
    summaryTag: 'Minor key scale with a classical leading tone',
  },
  {
    id: 'locrian-natural-6',
    slug: 'locrian-natural-6',
    name: 'Locrian ♮6',
    family: 'Harmonic Minor & Modes',
    modeNumber: 2,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'm2', 'm3', 'P4', 'd5', 'M6', 'm7'],
    formula: ['1', '♭2', '♭3', '4', '♭5', '6', '♭7'],
    stepPattern: ['H', 'W', 'W', 'H', 'WH', 'H', 'W'],
    characteristicDegree: '♮6 over ♭5',
    summaryTag: 'Half-diminished color with a bright natural sixth',
  },
  {
    id: 'ionian-augmented',
    slug: 'ionian-augmented',
    name: 'Ionian ♯5 (Augmented Major)',
    family: 'Harmonic Minor & Modes',
    modeNumber: 3,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'M2', 'M3', 'P4', 'A5', 'M6', 'M7'],
    formula: ['1', '2', '3', '4', '♯5', '6', '7'],
    stepPattern: ['W', 'W', 'H', 'WH', 'H', 'W', 'H'],
    characteristicDegree: '♯5',
    summaryTag: 'Major seventh sound with an augmented fifth',
  },
  {
    id: 'dorian-sharp-4',
    slug: 'dorian-sharp-4',
    name: 'Dorian ♯4 (Ukrainian Dorian)',
    family: 'Harmonic Minor & Modes',
    modeNumber: 4,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'M2', 'm3', 'A4', 'P5', 'M6', 'm7'],
    formula: ['1', '2', '♭3', '♯4', '5', '6', '♭7'],
    stepPattern: ['W', 'H', 'WH', 'H', 'W', 'H', 'W'],
    characteristicDegree: '♯4',
    summaryTag: 'Expressive minor mode with an augmented second leap',
  },
  {
    id: 'phrygian-dominant',
    slug: 'phrygian-dominant',
    name: 'Phrygian Dominant',
    family: 'Harmonic Minor & Modes',
    modeNumber: 5,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'm2', 'M3', 'P4', 'P5', 'm6', 'm7'],
    formula: ['1', '♭2', '3', '4', '5', '♭6', '♭7'],
    stepPattern: ['H', 'WH', 'H', 'W', 'H', 'W', 'W'],
    characteristicDegree: '♭2 & ♮3',
    summaryTag: 'Primary scale for V7♭9 resolving to minor',
  },
  {
    id: 'lydian-sharp-2',
    slug: 'lydian-sharp-2',
    name: 'Lydian ♯2',
    family: 'Harmonic Minor & Modes',
    modeNumber: 6,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'A2', 'M3', 'A4', 'P5', 'M6', 'M7'],
    formula: ['1', '♯2', '3', '♯4', '5', '6', '7'],
    stepPattern: ['WH', 'H', 'W', 'H', 'W', 'W', 'H'],
    characteristicDegree: '♯2 & ♯4',
    summaryTag: 'Exotic major seventh color from the sixth degree of harmonic minor',
  },
  {
    id: 'super-locrian-bb7',
    slug: 'super-locrian-bb7',
    name: 'Super Locrian ♭♭7 (Altered ♭♭7)',
    family: 'Harmonic Minor & Modes',
    modeNumber: 7,
    parentId: 'harmonic-minor',
    intervalIds: ['P1', 'm2', 'm3', 'd4', 'd5', 'm6', 'd7'],
    formula: ['1', '♭2', '♭3', '♭4', '♭5', '♭6', '♭♭7'],
    stepPattern: ['H', 'W', 'H', 'W', 'W', 'H', 'WH'],
    characteristicDegree: '♭♭7',
    summaryTag: 'Symmetric diminished-7th parent mode',
  },

  // Melodic minor & 7 modes
  {
    id: 'melodic-minor',
    slug: 'melodic-minor',
    name: 'Melodic Minor (Jazz Minor)',
    family: 'Melodic Minor & Modes',
    modeNumber: 1,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'P5', 'M6', 'M7'],
    formula: ['1', '2', '♭3', '4', '5', '6', '7'],
    stepPattern: ['W', 'H', 'W', 'W', 'W', 'W', 'H'],
    characteristicDegree: '♭3 & ♮7',
    summaryTag: 'Tonic minor-major seventh sound and jazz harmonic parent',
  },
  {
    id: 'dorian-b2',
    slug: 'dorian-b2',
    name: 'Dorian ♭2 (Phrygian ♮6)',
    family: 'Melodic Minor & Modes',
    modeNumber: 2,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'm2', 'm3', 'P4', 'P5', 'M6', 'm7'],
    formula: ['1', '♭2', '♭3', '4', '5', '6', '♭7'],
    stepPattern: ['H', 'W', 'W', 'W', 'W', 'H', 'W'],
    characteristicDegree: '♭2 & ♮6',
    summaryTag: 'Dark yet lifted mode used over sus♭9 chords',
  },
  {
    id: 'lydian-augmented',
    slug: 'lydian-augmented',
    name: 'Lydian Augmented',
    family: 'Melodic Minor & Modes',
    modeNumber: 3,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'M2', 'M3', 'A4', 'A5', 'M6', 'M7'],
    formula: ['1', '2', '3', '♯4', '♯5', '6', '7'],
    stepPattern: ['W', 'W', 'W', 'W', 'H', 'W', 'H'],
    characteristicDegree: '♯4 & ♯5',
    summaryTag: 'Modern maj7♯5 color',
  },
  {
    id: 'lydian-dominant',
    slug: 'lydian-dominant',
    name: 'Lydian Dominant',
    family: 'Melodic Minor & Modes',
    modeNumber: 4,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'M2', 'M3', 'A4', 'P5', 'M6', 'm7'],
    formula: ['1', '2', '3', '♯4', '5', '6', '♭7'],
    stepPattern: ['W', 'W', 'W', 'H', 'W', 'H', 'W'],
    characteristicDegree: '♯4 & ♭7',
    summaryTag: 'Go-to scale for non-resolving dominants, 7♯11, and tritone subs',
  },
  {
    id: 'mixolydian-b6',
    slug: 'mixolydian-b6',
    name: 'Mixolydian ♭6 (Aeolian Dominant)',
    family: 'Melodic Minor & Modes',
    modeNumber: 5,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'M2', 'M3', 'P4', 'P5', 'm6', 'm7'],
    formula: ['1', '2', '3', '4', '5', '♭6', '♭7'],
    stepPattern: ['W', 'W', 'H', 'W', 'H', 'W', 'W'],
    characteristicDegree: '♮3 & ♭6',
    summaryTag: 'Bittersweet dominant sound for V7 in major/minor crossovers',
  },
  {
    id: 'locrian-natural-2',
    slug: 'locrian-natural-2',
    name: 'Locrian ♮2 (Half-Diminished)',
    family: 'Melodic Minor & Modes',
    modeNumber: 6,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'd5', 'm6', 'm7'],
    formula: ['1', '2', '♭3', '4', '♭5', '♭6', '♭7'],
    stepPattern: ['W', 'H', 'W', 'H', 'W', 'W', 'W'],
    characteristicDegree: '♮2 & ♭5',
    summaryTag: 'Smooth jazz choice over m7♭5 chords',
  },
  {
    id: 'altered',
    slug: 'altered',
    name: 'Altered (Super Locrian)',
    family: 'Melodic Minor & Modes',
    modeNumber: 7,
    parentId: 'melodic-minor',
    intervalIds: ['P1', 'm2', 'm3', 'd4', 'd5', 'm6', 'm7'],
    formula: ['1', '♭9', '♯9', '3', '♯11', '♭13', '♭7'],
    stepPattern: ['H', 'W', 'H', 'W', 'W', 'W', 'W'],
    characteristicDegree: '♭9, ♯9, ♯11, ♭13',
    summaryTag: 'Maximum dominant tension before resolving down a fifth',
  },

  // Pentatonic, Blues & Symmetric
  {
    id: 'major-pentatonic',
    slug: 'major-pentatonic',
    name: 'Major Pentatonic',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'M2', 'M3', 'P5', 'M6'],
    formula: ['1', '2', '3', '5', '6'],
    stepPattern: ['W', 'W', 'm3', 'W', 'm3'],
    characteristicDegree: 'No half-steps',
    summaryTag: 'Open 5-note major vocabulary with zero avoid notes',
  },
  {
    id: 'minor-pentatonic',
    slug: 'minor-pentatonic',
    name: 'Minor Pentatonic',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'm3', 'P4', 'P5', 'm7'],
    formula: ['1', '♭3', '4', '5', '♭7'],
    stepPattern: ['m3', 'W', 'W', 'm3', 'W'],
    characteristicDegree: '♭3 & ♭7',
    summaryTag: 'Core 5-note minor, soul, and improvisation scale',
  },
  {
    id: 'blues',
    slug: 'blues',
    name: 'Minor Blues',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'm3', 'P4', 'd5', 'P5', 'm7'],
    formula: ['1', '♭3', '4', '♭5', '5', '♭7'],
    stepPattern: ['m3', 'W', 'H', 'H', 'm3', 'W'],
    characteristicDegree: '♭5 blue note',
    summaryTag: 'Minor pentatonic plus the chromatic ♭5 passing tone',
  },
  {
    id: 'major-blues',
    slug: 'major-blues',
    name: 'Major Blues',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'M2', 'm3', 'M3', 'P5', 'M6'],
    formula: ['1', '2', '♭3', '3', '5', '6'],
    stepPattern: ['W', 'H', 'H', 'm3', 'W', 'm3'],
    characteristicDegree: '♭3 → ♮3 slide',
    summaryTag: 'Gospel and country-jazz major pentatonic with chromatic third',
  },
  {
    id: 'whole-tone',
    slug: 'whole-tone',
    name: 'Whole-Tone',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'M2', 'M3', 'A4', 'A5', 'm7'],
    formula: ['1', '2', '3', '♯4', '♯5', '♭7'],
    stepPattern: ['W', 'W', 'W', 'W', 'W', 'W'],
    characteristicDegree: 'All whole steps',
    summaryTag: 'Symmetric 6-note scale for 7♯5 and dreamy ambiguity',
  },
  {
    id: 'half-whole-diminished',
    slug: 'half-whole-diminished',
    name: 'Half-Whole Diminished (Dominant Diminished)',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'm2', 'm3', 'M3', 'A4', 'P5', 'M6', 'm7'],
    formula: ['1', '♭9', '♯9', '3', '♯11', '5', '13', '♭7'],
    stepPattern: ['H', 'W', 'H', 'W', 'H', 'W', 'H', 'W'],
    characteristicDegree: '♭9, ♯9, ♯11, 13',
    summaryTag: '8-note octatonic scale tailored for 7♭9 and 13♭9 dominants',
  },
  {
    id: 'whole-half-diminished',
    slug: 'whole-half-diminished',
    name: 'Whole-Half Diminished',
    family: 'Pentatonic, Blues & Symmetric',
    intervalIds: ['P1', 'M2', 'm3', 'P4', 'd5', 'm6', 'd7', 'M7'],
    formula: ['1', '2', '♭3', '4', '♭5', '♭6', '♭♭7', '7'],
    stepPattern: ['W', 'H', 'W', 'H', 'W', 'H', 'W', 'H'],
    characteristicDegree: 'Symmetric W-H',
    summaryTag: '8-note octatonic scale built for diminished seventh chords',
  },
];

export interface ScaleNote {
  degreeNumber: number;
  formula: string;
  pitch: SpelledPitch;
  interval: IntervalSpec;
}

export interface ScaleSpec {
  root: SpelledPitch;
  definition: ScaleDefinition;
  fullName: string;
  slug: string;
  notes: readonly ScaleNote[];
  pitchClasses: readonly number[];
  enharmonicRootNote?: string;
  preferFlats: boolean;
}

export function getScaleDefinition(idOrSlug: string): ScaleDefinition {
  const def = SCALE_DEFINITIONS.find((s) => s.id === idOrSlug || s.slug === idOrSlug);
  if (!def) {
    throw new Error(`Unknown scale definition: "${idOrSlug}"`);
  }
  return def;
}

export function buildScale(rootInput: string | SpelledPitch, scaleId: string): ScaleSpec {
  const root = typeof rootInput === 'string' ? parseSpelledPitch(rootInput) : rootInput;
  const definition = getScaleDefinition(scaleId);
  const notes: ScaleNote[] = definition.intervalIds.map((ivId, idx) => {
    const interval = getIntervalSpec(ivId);
    const pitch = transposePitch(root, interval);
    return {
      degreeNumber: idx + 1,
      formula: definition.formula[idx] ?? interval.shortFormula,
      pitch,
      interval,
    };
  });

  const canonicalRoot = getCanonicalRootByPc(root.pc);
  const preferFlats = root.acc < 0 || (root.acc === 0 && canonicalRoot.preferFlats);
  const pitchClasses = notes.map((n) => mod12(n.pitch.pc));

  return {
    root,
    definition,
    fullName: `${root.display} ${definition.name}`,
    slug: `${canonicalRoot.slug}-${definition.slug}`,
    notes,
    pitchClasses,
    enharmonicRootNote: canonicalRoot.enharmonicDisplay
      ? `${root.ascii === canonicalRoot.ascii ? canonicalRoot.enharmonicDisplay : canonicalRoot.display} ${definition.name}`
      : undefined,
    preferFlats,
  };
}

export function buildCanonicalScale(pc: number, scaleId: string): ScaleSpec {
  const root = getCanonicalRootByPc(pc);
  return buildScale(root.ascii, scaleId);
}
