import { buildChord, INTERVALS, parseSpelledPitch, simplifyPitch, transposePitch, type IntervalSpec } from '../engine';
import { withArticle } from './grammar';

const INTERVAL_USAGE: Record<string, { sound: string; examples: string }> = {
  unison: {
    sound: 'Zero harmonic friction—two voices lock onto the exact same frequency and reinforce each other.',
    examples: 'Used for doubling melodies at unison in choir, synth layers, and ensemble unisons.',
  },
  'minor-2nd': {
    sound: 'Sharp, immediate semitone rub—the smallest step on the piano and the primary engine of leading-tone resolution.',
    examples: 'Drives the half-step pull from 7 → 1 in major keys, ♭2 → 1 in Phrygian, and guide-tone resolution in V7 → I.',
  },
  'major-2nd': {
    sound: 'Warm whole-step motion—gentle dissonance when struck together, smooth melodic flow when played sequentially.',
    examples: 'Defines sus2 chords, whole-tone scales, and the 9th extension in maj9, m9, and 9 chords.',
  },
  'minor-3rd': {
    sound: 'Dark, grounded, and expressive—determines minor chord quality without losing acoustic blend.',
    examples: 'Stacks inside minor triads, m7 chords, and diminished 7ths, and supplies the characteristic blue note in minor pentatonics.',
  },
  'major-3rd': {
    sound: 'Luminous, open, and warm—anchors major triads, major 7ths, and dominant 7ths.',
    examples: 'Divides the octave into three equal steps in augmented triads and Coltrane major-third cycles.',
  },
  'perfect-4th': {
    sound: 'Hollow, poised, and resonant—neither clearly major nor minor, which makes it ideal for modal and suspended harmony.',
    examples: 'Forms sus4 chords, quartal jazz voicings, and the bass leap of every V → I cadence.',
  },
  tritone: {
    sound: 'Restless and magnetically unstable—bisects the 12-tone octave cleanly at 6 semitones and demands resolution.',
    examples: 'Lives between the 3rd and ♭7th of every dominant 7th chord, making tritone substitutions possible.',
  },
  'perfect-5th': {
    sound: 'The bedrock of harmonic stability—reinforces the fundamental cleanly with almost zero acoustic beating.',
    examples: 'Frames power chords, major/minor triads, and the Circle of Fifths that organizes all 12 keys.',
  },
  'minor-6th': {
    sound: 'Poignant and yearning—a major 3rd inverted, carrying subtle dramatic lift.',
    examples: 'Defines the ♭6 color in natural/harmonic minor and the ♭13 alteration on dominant chords.',
  },
  'major-6th': {
    sound: 'Sweet, nostalgic, and buoyant—brightens major 6th chords and supplies the characteristic note of Dorian mode.',
    examples: 'Powers 6/9 voicings, m6 tonic endings, and the 13th extension on dominant chords.',
  },
  'minor-7th': {
    sound: 'Relaxed, conversational warmth—softens triads into m7 and dominant 7th colors.',
    examples: 'Pairs with the 3rd to form the essential guide-tone shell of ii7 and V7 chords.',
  },
  'major-7th': {
    sound: 'Dreamy, shimmering tension—one half step shy of the octave, balancing poignancy and poise.',
    examples: 'Defines maj7, maj9, and m(maj7) chords, and acts as the leading tone in major and harmonic minor scales.',
  },
  octave: {
    sound: 'Complete tonal unity at a 2:1 frequency ratio—the same pitch class reborn an octave higher.',
    examples: 'Frames piano two-handed voicings, octave bass reinforcement, and full-scale span.',
  },
};

export function buildIntervalEditorial(spec: IntervalSpec): {
  overviewParagraphs: readonly string[];
  faqs: readonly { q: string; a: string }[];
  inversionSpec: IntervalSpec;
  examplePairs: readonly { from: string; to: string }[];
} {
  const copy = INTERVAL_USAGE[spec.slug] ?? INTERVAL_USAGE['perfect-5th']!;
  const inversionSpec = INTERVALS[spec.inversionId] ?? INTERVALS.P5!;

  const sampleRoots = ['C', 'F', 'G', 'D', 'Bb', 'Eb'];
  const examplePairs = sampleRoots.map((r) => {
    const p = parseSpelledPitch(r);
    const target = simplifyPitch(transposePitch(p, spec));
    return { from: p.display, to: target.display };
  });

  const cMajorRef = buildChord('C', 'major');
  const p1 = `${spec.name} (${spec.symbol}, ${spec.semitones} semitone${spec.semitones === 1 ? '' : 's'}) spans ${spec.letterSteps + 1} letter name${spec.letterSteps === 0 ? '' : 's'} and measures ${spec.cents} cents in equal temperament (just ratio ${spec.justRatio}). ${copy.sound}`;
  const p2 = `${copy.examples} Acoustically classified as ${spec.consonance}, inverting ${withArticle(spec.name)} turns it upside down into ${withArticle(inversionSpec.name)} (${inversionSpec.symbol}, ${inversionSpec.semitones} semitones)—their semitones always sum to 12.`;
  const p3 = `On the piano, practice hearing ${spec.name} both harmonically (pressed together) and melodically (rising and falling). Starting from ${cMajorRef.root.display}, ${spec.name} lands on ${examplePairs[0]!.to}; starting from ${examplePairs[1]!.from}, it lands on ${examplePairs[1]!.to}.`;

  const faqs = [
    {
      q: `How many semitones are in ${withArticle(spec.name)}?`,
      a: `${withArticle(spec.name, true)} spans exactly ${spec.semitones} semitone${spec.semitones === 1 ? '' : 's'} (${spec.cents} cents in 12-tone equal temperament).`,
    },
    {
      q: `What is the inversion of ${withArticle(spec.name)}?`,
      a: `Inverting ${withArticle(spec.name)} (moving the bottom note up an octave) produces ${withArticle(inversionSpec.name)} (${inversionSpec.symbol}, ${inversionSpec.semitones} semitones).`,
    },
    {
      q: `Where does the ${spec.name} appear in chords and scales?`,
      a: `${copy.examples} Its just-intonation frequency ratio is ${spec.justRatio}.`,
    },
  ];

  return {
    overviewParagraphs: [p1, p2, p3],
    faqs,
    inversionSpec,
    examplePairs,
  };
}
