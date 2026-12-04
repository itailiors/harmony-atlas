import type { DiatonicChordEntry, RelativeScaleLinks, ScaleSpec } from '../engine';

const SCALE_USAGE: Record<string, { sound: string; practice: string }> = {
  major: {
    sound: 'Bright, consonant, and balanced—the benchmark against which all modal alterations are measured.',
    practice: 'Watch the natural 4th against Imaj7 chords: treat it as a passing or suspension tone rather than a resting note.',
  },
  dorian: {
    sound: 'Grounded minor warmth lifted by a bright natural 6th—never as heavy as natural minor.',
    practice: 'Spotlight the characteristic natural 6th over iim7 chords and minor vamps, and voice quartal stacks (1–4–♭7–♭3) cleanly.',
  },
  phrygian: {
    sound: 'Dark, urgent, and Mediterranean—defined immediately by the half step between 1 and ♭2.',
    practice: 'Emphasize the ♭2 → 1 resolution in bass lines and upper melodies over sus♭9 or minor tonic pedals.',
  },
  lydian: {
    sound: 'Luminous, expansive, and weightless—raising the 4th to ♯4 removes the avoid note of major.',
    practice: 'Lean directly into the ♯4th on Imaj7♯11 or IVmaj7 chords; it sings clearly without clashing against the major 3rd.',
  },
  mixolydian: {
    sound: 'Open, driving, and blues-inflected—pairings of major 3rd and ♭7th give dominant chords steady groove.',
    practice: 'Use over non-resolving I7 or IV7 vamps and diatonic V7 chords before adding chromatic dominant tensions.',
  },
  'natural-minor': {
    sound: 'Lyrical and shadowed: the ♭3, ♭6, and ♭7 create classic minor melancholy without classical leading-tone tension.',
    practice: 'Highlight the ♭6 → 5 half-step pull and pair natural minor with harmonic minor when V7 resolves back to i.',
  },
  locrian: {
    sound: 'Unsettled and leaning forward—the diminished 5th strips away tonic stability in favor of half-diminished motion.',
    practice: 'Best treated as a color over iiø7 chords rather than a static tonic; keep the ♭5th audible in your lines.',
  },
  'harmonic-minor': {
    sound: 'Dramatic and pointed: the wide augmented-second gap between ♭6 and natural 7 gives minor keys classical urgency.',
    practice: 'Trace the ♭6 to ♮7 step around V7 → i cadences and resolve the leading tone cleanly up to 1.',
  },
  'locrian-natural-6': {
    sound: 'Half-diminished grit softened by an unexpected major 6th.',
    practice: 'Use over minor iiø7 chords when you want a brighter upper extension than standard Locrian.',
  },
  'ionian-augmented': {
    sound: 'Dreamy major-7th brightness stretched by a raised ♯5th.',
    practice: 'Outline the upper augmented triad (1–3–♯5) over maj7♯5 chords or passing film-score sonorities.',
  },
  'dorian-sharp-4': {
    sound: 'Folk-inflected minor mode blending Dorian’s natural 6th with a poignant ♯4.',
    practice: 'Resolve the ♯4 up to 5 or down to ♭3 over IV7-flavored minor vamps and dramatic solos.',
  },
  'phrygian-dominant': {
    sound: 'Fiery, tense, and unmistakably cadential—the ♭2 and major 3rd frame an evocative augmented second.',
    practice: 'The go-to scale for V7♭9 resolving to a minor tonic, or as a tonic flamenco/Middle-Eastern color.',
  },
  'lydian-sharp-2': {
    sound: 'Radiant yet exotic: stacks a raised ♯2 and ♯4 above a major 7th frame.',
    practice: 'Works as a luminous color over maj7 chords resolving to a minor tonic a half step below.',
  },
  'super-locrian-bb7': {
    sound: 'Tightly coiled diminished-7th symmetry packed into seven steps.',
    practice: 'Outline the dim7 arpeggio (1–♭3–♭5–♭♭7) over vii°7 leading-tone chords.',
  },
  'melodic-minor': {
    sound: 'Sleek, modern, and noir-tinted: a minor 3rd paired with a major 6th and major 7th.',
    practice: 'Ideal over m(maj7) and m6 tonic minor chords; notice how its upper four notes match a major scale.',
  },
  'dorian-b2': {
    sound: 'Velvety modal tension—combines Phrygian’s dark ♭2 with Dorian’s lifted natural 6th.',
    practice: 'Play over 7sus4♭9 chords or dark modal pedals where regular Phrygian feels too heavy.',
  },
  'lydian-augmented': {
    sound: 'Floating, modern jazz tonic color featuring both ♯4 and ♯5 over a major 7th.',
    practice: 'Arpeggiate the major triad built on degree 2 or the augmented triad on the root over maj7♯5 chords.',
  },
  'lydian-dominant': {
    sound: 'Crisp, buoyant, and sophisticated—the dominant ♭7th meets Lydian’s ♯4.',
    practice: 'Essential on tritone substitutions (♭II7♯11), backdoor ♭VII7 chords, and non-resolving II7 dominants.',
  },
  'mixolydian-b6': {
    sound: 'Wistful dominant warmth—bright major 3rd underneath a descending minor ♭6.',
    practice: 'Works wonderfully over V7 chords that resolve to major or borrow color from parallel minor.',
  },
  'locrian-natural-2': {
    sound: 'Smooth, singable half-diminished mode that replaces the harsh ♭2 with a warm natural 2nd (9th).',
    practice: 'Standard jazz choice over m7♭5 chords in minor ii–V–i cadences.',
  },
  altered: {
    sound: 'Maximum dominant chromaticism—contains ♭9, ♯9, ♯11, and ♭13 alongside the essential 3rd and ♭7th.',
    practice: 'Think "melodic minor up a half step" (e.g. D♭ melodic minor over C7alt) so your fingers find every altered tension instantly.',
  },
  'major-pentatonic': {
    sound: 'Open, vocal, and effortless—removes both semitones so every note sits comfortably over major harmony.',
    practice: 'Shift between root major pentatonic and the 5th-degree major pentatonic over maj9 chords for wide intervallic lines.',
  },
  'minor-pentatonic': {
    sound: 'Punchy, resilient, and universal—five notes packed with minor-3rd and fourth energy.',
    practice: 'Stack fourths inside the pentatonic box on piano for instant modern modal voicings.',
  },
  blues: {
    sound: 'Vocal and gritty—inserting the ♭5 blue note between 4 and 5 adds instant expressive bend.',
    practice: 'Treat the ♭5th as a sliding grace note into 4 or 5 rather than hanging on it statically.',
  },
  'major-blues': {
    sound: 'Upbeat gospel and swing warmth—sliding ♭3 into natural 3 brings horn-like inflection to piano.',
    practice: 'Pair with dominant 7th and major 6th chords in shuffles, blues, and soul progressions.',
  },
  'whole-tone': {
    sound: 'Weightless, shimmering, and symmetrical—six identical whole steps dissolve any sense of tonal gravity.',
    practice: 'Reserve for 7♯5 dominants and dreamy transition bars; there are only two distinct whole-tone collections in all of music.',
  },
  'half-whole-diminished': {
    sound: 'Brilliantly symmetric dominant tension—holds the 3rd, 5th, ♭7th, ♭9, ♯9, ♯11, and 13 in one 8-note grid.',
    practice: 'Ideal over V7♭9 or V13♭9 chords; repeat any four-note cell up or down in minor thirds.',
  },
  'whole-half-diminished': {
    sound: 'Crystalline octatonic symmetry built directly around the four tones of a diminished 7th chord.',
    practice: 'Place a passing note one whole step above each chord tone of a dim7 arpeggio.',
  },
};

export function buildScaleEditorial(opts: {
  scale: ScaleSpec;
  diatonicChords: readonly DiatonicChordEntry[];
  relatives: RelativeScaleLinks;
}): {
  overviewParagraphs: readonly string[];
  faqs: readonly { q: string; a: string }[];
} {
  const { scale, diatonicChords, relatives } = opts;
  const copy = SCALE_USAGE[scale.definition.id] ?? SCALE_USAGE.major!;
  const noteList = scale.notes.map((n) => n.pitch.display).join(' – ');
  const stepStr = scale.definition.stepPattern.join(' · ');

  const p1 = `${scale.fullName} consists of ${scale.notes.length} notes: ${noteList}, following the interval formula ${scale.definition.formula.join(' – ')} and step pattern ${stepStr}. ${copy.sound}${
    scale.enharmonicRootNote
      ? ` Its enharmonic twin is ${scale.enharmonicRootNote}, which sounds identical on piano but swaps sharps and flats to match the surrounding key signature.`
      : ''
  }`;

  const diatonicSentence =
    diatonicChords.length === 7
      ? ` Harmonizing every degree in thirds builds seven diatonic chords: ${diatonicChords
          .map((d) => `${d.roman} (${d.seventhSymbol})`)
          .join(', ')}.`
      : ` Because this collection has ${scale.notes.length} notes rather than a standard seven-note heptatonic layout, musicians pair it directly with target chord shells rather than full seven-degree diatonic harmony.`;

  const relParts: string[] = [];
  if (relatives.parentMajor) {
    relParts.push(`parent scale ${relatives.parentMajor.fullName}`);
  }
  if (relatives.relativeMinorOrMajor) {
    relParts.push(`relative key ${relatives.relativeMinorOrMajor.fullName}`);
  }
  if (relatives.parallelScale) {
    relParts.push(`parallel ${relatives.parallelScale.fullName}`);
  }

  const p2 = `${copy.practice}${diatonicSentence}${
    relParts.length > 0 ? ` Directly connected keys include ${relParts.join(', ')}.` : ''
  }`;

  const p3 = `To hear ${scale.fullName} clearly on the keyboard, hold the tonic note (or root–5th drone) in your left hand while playing the scale slowly up and down in the right hand—paying special attention to its characteristic ${scale.definition.characteristicDegree} color.`;

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `What are the notes in the ${scale.fullName} scale?`,
      a: `The notes of ${scale.fullName} are ${noteList}.`,
    },
    {
      q: `What makes ${scale.fullName} sound distinct?`,
      a: `Its signature interval color comes from ${scale.definition.characteristicDegree} within the formula ${scale.definition.formula.join(' – ')}. ${scale.definition.summaryTag}.`,
    },
    {
      q: `Which chords work with ${scale.fullName}?`,
      a:
        diatonicChords.length === 7
          ? `Over its tonic, pair it with ${diatonicChords[0]!.seventhSymbol}; across the full key, it naturally supports ${diatonicChords
              .slice(0, 4)
              .map((d) => d.seventhSymbol)
              .join(', ')}, and ${diatonicChords[4]!.seventhSymbol}.`
          : `Use it over chords that match its core third and seventh intervals—such as ${
              scale.notes.some((n) => n.interval.id === 'm3') ? 'minor or diminished' : 'major or dominant'
            } voicings built on ${scale.root.display}.`,
    },
  ];

  return {
    overviewParagraphs: [p1, p2, p3],
    faqs,
  };
}
