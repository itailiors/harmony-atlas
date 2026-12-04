import type { ChordResolution, ChordSpec, ChordSubstitution, ScaleMatchForChord } from '../engine';
import { withArticle } from './grammar';

interface QualityEditorial {
  character: string;
  usage: string;
  voicingAdvice: string;
  registerTip: string;
}

const QUALITY_COPY: Record<string, QualityEditorial> = {
  major: {
    character:
      'Open, settled, and acoustically balanced: the natural major 3rd and pure perfect 5th reinforce the fundamental without harmonic friction.',
    usage:
      'Serves as the home tonic (I), bright subdominant (IV), or open dominant triad (V) in pop, folk, classical, and rock arrangements.',
    voicingAdvice:
      'Spread triads across two octaves or double the 5th instead of the 3rd when layering pads and acoustic piano chords.',
    registerTip:
      'Avoid crowding a tight root-position triad below C3—switch to an open spread (root–5th–10th) in lower registers.',
  },
  minor: {
    character:
      'Introspective and grounded: lowering the 3rd by one semitone darkens the overtone blend while keeping the stable frame of the perfect 5th.',
    usage:
      'Appears as the tonic i chord in minor keys and as ii, iii, or vi in major keys to supply emotional contrast.',
    voicingAdvice:
      'First inversion puts the ♭3rd in the bass for smooth stepwise bass lines; add the 9th on top when you want warmth without losing triad clarity.',
    registerTip:
      'In low registers, play root and 5th in the left hand and place the ♭3rd at least an octave above the bass.',
  },
  dim: {
    character:
      'Compressed and unstable: two stacked minor 3rds frame an exposed tritone between root and ♭5th, creating immediate harmonic pull.',
    usage:
      'Functions most often as vii° leading up by half step to tonic, or as a chromatic passing triad linking two diatonic chords.',
    voicingAdvice:
      'Keep diminished triads light in the mid-register or double the ♭3rd on top so the tritone guides cleanly into the next chord.',
    registerTip:
      'Best voiced around C4–G5; heavy low-register diminished triads sound muddy rather than urgent.',
  },
  aug: {
    character:
      'Symmetric and suspended in mid-air: two stacked major 3rds divide the octave into three equal steps, erasing any clear root pull.',
    usage:
      'Works as a chromatic passing chord between I and IV, as a line cliché (I → I+ → I6), or as a colorful V+ dominant setup.',
    voicingAdvice:
      'Place the ♯5th near the top of the voicing so listeners hear it as a rising melodic lift toward the 6th of the next chord.',
    registerTip:
      'Works cleanly across C3–C5; pair with whole-tone melodies when extending the color.',
  },
  sus2: {
    character:
      'Airy, modern, and gender-neutral: replacing the 3rd with a major 2nd removes major/minor commitment and lets the open 5th ring.',
    usage:
      'Ubiquitous in indie pop, cinematic cues, and ambient synth beds where harmonic ambiguity keeps a loop hypnotic.',
    voicingAdvice:
      'Stack fifths or place the 2nd an octave up as a 9th if you want extra sheen without crowding the bottom.',
    registerTip:
      'Sounds crystal clear across middle and upper registers; watch that the 2nd does not collide below C3.',
  },
  sus4: {
    character:
      'Expectant and resonant: the 4th holds melodic tension against the 5th until either resolving down to the 3rd or remaining as a quartal color.',
    usage:
      'Classic both as a delayed cadence (Vsus4 → V → I) and as a standalone modal vamp in gospel, R&B, and jazz.',
    voicingAdvice:
      'Voice the 4th above the 5th in open position or stack fourths (1–4–♭7–9 when extended) for contemporary modal comping.',
    registerTip:
      'Keep the bass on the root and let the right hand move cleanly from 4th to 3rd when resolving.',
  },
  '6': {
    character:
      'Warm, vintage, and grounded: the major 6th softens the major triad with swing-era brightness and zero leading-tone bite.',
    usage:
      'Frequently replaces maj7 on final tonic endings—especially when the melody sits on the root, where a major 7th would rub by a semitone.',
    voicingAdvice:
      'Drop the 6th into the inner voice (1–3–6–5 or 3–5–6–9) for classic block-chord and 6/9 piano textures.',
    registerTip:
      'Shines in the middle register (F3–A4); pair with a major pentatonic melody.',
  },
  m6: {
    character:
      'Bittersweet and poised: combining a minor 3rd with a raised natural 6th creates an internal tritone (♭3 to 6) inside a stable tonic frame.',
    usage:
      'The signature minor-tonic ending chord in jazz, bossa nova, and film noir, and also appears as a borrowed iv6 subdominant.',
    voicingAdvice:
      'Keep the ♭3rd and 6th clearly separated in the mid-register; note that m6 shares the exact four notes of a half-diminished 7th a minor 3rd below.',
    registerTip:
      'Place root on the bottom and voice ♭3–5–6–9 in the right hand for an effortless ballad sound.',
  },
  maj7: {
    character:
      'Luminous and poised: the major 7th adds a gentle major-third chime above the 5th while hovering one semitone below the octave.',
    usage:
      'Standard tonic (Imaj7) and subdominant (IVmaj7) harmony across jazz standards, neo-soul, lo-fi beats, and lush pop ballads.',
    voicingAdvice:
      'Watch out when the melody holds the root—if it does, tuck the major 7th below the melody (never a minor 2nd above) or use a 6/9.',
    registerTip:
      'Rootless A-form (3–5–7–9) and B-form (7–9–3–5) sit naturally around C3–G4.',
  },
  '7': {
    character:
      'Restless and directional: the major 3rd and ♭7th enclose a tritone that wants to expand or contract by half steps into a new key center.',
    usage:
      'Drives V7 → I cadences, secondary dominants (V7/ii, V7/V), and all three chords of a classic 12-bar blues.',
    voicingAdvice:
      'You can drop the 5th immediately—keeping just the root, 3rd, and ♭7th preserves 100% of the chord’s harmonic pull.',
    registerTip:
      'Keep the 3rd–♭7th guide-tone shell between E3 and B4 so the chord speaks without mud.',
  },
  m7: {
    character:
      'Smooth, supple, and conversational: two overlapping fifths (1–5 and ♭3–♭7) balance minor depth with relaxed seventh warmth.',
    usage:
      'Powers the ii chord in every major ii–V–I, as well as vi7, iii7, and Dorian modal vamps.',
    voicingAdvice:
      'Omit the root in the left hand and play ♭3–5–♭7–9 (or stack fourths from the ♭3rd) for crisp jazz and R&B comping.',
    registerTip:
      'The ♭3 and ♭7 shell sounds rich from F3 up to E5; avoid placing the ♭3rd too close to low bass notes below C3.',
  },
  m7b5: {
    character:
      'Yearning and transitional: a diminished triad topped with a soft minor 7th creates bittersweet tension without the harshness of full diminished.',
    usage:
      'Serves primarily as iiø7 in minor ii–V–i cadences and as viiø7 in major keys.',
    voicingAdvice:
      'Emphasize the ♭5th and ♭7th in the middle register; adding a natural 9th or 11th smooths the chord further.',
    registerTip:
      'Often voiced identically to a minor 6th chord built on its ♭3rd—a useful shortcut for fast sight-reading.',
  },
  dim7: {
    character:
      'Dense, symmetrical, and theatrical: four minor 3rds divide the octave evenly into two interlocking tritones, making every inversion sound alike.',
    usage:
      'Functions as a chromatic passing chord (♯I°7, ♯IV°7), a leading-tone vii°7 in minor keys, or an upper-structure 7♭9 without a root.',
    voicingAdvice:
      'Because any chord tone can act as the root, shift the entire shape up or down by minor 3rds (3 semitones) to harmonize melodies effortlessly.',
    registerTip:
      'Keep diminished 7ths out of the lowest octave; middle-register close voicings speak clearly.',
  },
  mMaj7: {
    character:
      'Cinematic and unresolved: pairing a dark minor 3rd with a sharp major 7th creates an internal augmented triad (♭3–5–7) inside a minor chord.',
    usage:
      'Heard at dramatic minor ballad endings, James Bond-style minor line clichés (i → i(maj7) → i7), and melodic-minor tonic vamps.',
    voicingAdvice:
      'Separate the minor 3rd and major 7th cleanly, or highlight the chromatic inner line moving down from root to 7 to ♭7.',
    registerTip:
      'Voice the 7th near the top of the right hand with the 9th for modern film-score shimmer.',
  },
  maj9: {
    character:
      'Expansive and velvety: stacking a major 9th above the major 7th adds fifths-based shimmer without disturbing tonic stability.',
    usage:
      'A favorite tonic and IV-chord voicing in jazz, neo-soul, city pop, and modern electronic pads.',
    voicingAdvice:
      'In rootless comping, drop the root and play 3–5–7–9—which happens to form a clean minor 7th chord on the 3rd.',
    registerTip:
      'Keep the 9th at least a major 2nd above the root (an octave plus a step) so it sparkles rather than clusters.',
  },
  '9': {
    character:
      'Funky, bright, and forward-leaning: the natural 9th adds open buoyancy to the dominant 7th tritone without darkening its direction.',
    usage:
      'Found throughout funk rhythm parts, soul vamps, backdoor ♭VII9 resolutions, and Mixolydian grooves.',
    voicingAdvice:
      'Drop the root in the left hand to play 3–5–♭7–9, which outlines a half-diminished 7th on the 3rd.',
    registerTip:
      'Spread the 3rd and ♭7th in the lower middle and place the 9th on top for snappy stabs.',
  },
  m9: {
    character:
      'Lush, smoky, and soulful: adding the major 9th above a minor 7th turns a routine ii7 or im7 into a rich harmonic cushion.',
    usage:
      'Staple voicing for minor ii chords, neo-soul loops, and Dorian vamps.',
    voicingAdvice:
      'Use Bill Evans’s rootless A-form (♭3–5–♭7–9), which is simply a major-7th chord built on the ♭3rd.',
    registerTip:
      'Keep the 9th above the ♭3rd by a major 7th or whole step in the upper hand to let both colors breathe.',
  },
  '11': {
    character:
      'Floating and spacious: combining the ♭7th, 9th, and 11th produces a suspended dominant feel (effectively a m7 or major triad over a dominant bass).',
    usage:
      'Common as a gentler alternative to sharp V7 chords in pop, gospel, and contemporary jazz (often written as IV/V or 9sus4).',
    voicingAdvice:
      'Play the 3rd lightly or omit it altogether—putting a ♭7–9–11–13 or minor-7th chord built on the 5th above the root prevents a muddy 3rd-vs-11th clash.',
    registerTip:
      'Keep the bass root clean and place the upper triad or m7 voicing around middle C to C5.',
  },
  '13': {
    character:
      'Full, brassy, and authoritative: adding the natural 13th and 9th crowns the dominant tritone with big-band warmth.',
    usage:
      'Go-to dominant chord in major ii–V–I cadences when the melody supports natural tensions.',
    voicingAdvice:
      'Omit the 5th (replaced by the 13th) and play the classic rootless 13th shape: 3–13–♭7–9 (A-form) or ♭7–9–3–13 (B-form).',
    registerTip:
      'Always keep the 13th above the ♭7th (or a major 6th above the 3rd) so it never rubs harshly as a minor 2nd.',
  },
  '7b9': {
    character:
      'Urgent and classical-jazz flavored: the ♭9th adds a diminished-7th tension cloud over the dominant 3rd and ♭7th.',
    usage:
      'Standard V7 in minor iiø–V7♭9–i cadences, and equally dramatic resolving to major tonics.',
    voicingAdvice:
      'Omit the root and play a diminished 7th chord from the major 3rd—every note aligns with 3–5–♭7–♭9.',
    registerTip:
      'Keep the ♭9th high enough above the root (at least a minor 9th) so it bites musically rather than rumbling.',
  },
  '7#9': {
    character:
      'Gritty, blues-drenched, and assertive: placing the ♯9th (enharmonic ♭3rd) above a major 3rd creates an unmistakable cross-relation crunch.',
    usage:
      'Iconic across hard bop, funk, fusion, and blues-rock turnarounds.',
    voicingAdvice:
      'Voice the major 3rd and ♭7th below the ♯9th—putting the ♯9th on top as the melody note makes the clash sound intentional and electric.',
    registerTip:
      'Never place the ♯9th below the major 3rd; keep at least a major 7th or minor 9th gap above the 3rd.',
  },
  '7#11': {
    character:
      'Shimmering and forward-tilted: the raised ♯11th removes the avoid-note 4th and gives the dominant chord a floating Lydian Dominant glow.',
    usage:
      'Essential on tritone substitutions (♭II7♯11), backdoor ♭VII7 chords, and non-resolving II7 dominants.',
    voicingAdvice:
      'Stack a major triad a whole step above the root (II / I7) in the right hand to get 9, ♯11, and 13 effortlessly.',
    registerTip:
      'Pairs cleanly with the root and 3rd–♭7th shell in the left hand across C3–C5.',
  },
  '7alt': {
    character:
      'Maximum chromatic saturation: pairing the 3rd–♭7th tritone with altered 9ths (♭9/♯9) and ♭13 creates intense pull toward tonic stability.',
    usage:
      'Used on V7 chords heading into minor keys or any major ii–V–I where the arranger wants maximum tension before release.',
    voicingAdvice:
      'Voice the rootless shape 3–♭13–♭7–♭9 (or play a major triad a tritone away over the 3rd and ♭7th) so every altered tone steps by half step into the tonic.',
    registerTip:
      'Keep altered tensions in the right hand above E4 so the tritone foundation stays clear.',
  },
  add9: {
    character:
      'Clean, nostalgic, and crystalline: adds the bright 9th directly onto a pure triad without introducing a 7th.',
    usage:
      'Mainstay of acoustic piano songwriting, modern pop, worship, and warm cinematic pads.',
    voicingAdvice:
      'Voice the 9th right next to the 3rd in close right-hand clusters (1–5–9–3) for that unmistakable shimmering acoustic piano sound.',
    registerTip:
      'Keep the root–5th open in the left hand and place the 9th–3rd pair above middle C.',
  },
};

export function buildChordEditorial(opts: {
  chord: ChordSpec;
  scalesContaining: readonly ScaleMatchForChord[];
  substitutions: readonly ChordSubstitution[];
  resolutions: readonly ChordResolution[];
}): {
  overviewParagraphs: readonly string[];
  faqs: readonly { q: string; a: string }[];
} {
  const { chord, scalesContaining, substitutions, resolutions } = opts;
  const copy = QUALITY_COPY[chord.quality.id] ?? QUALITY_COPY.major!;
  const noteNames = chord.notes.map((n) => n.pitch.display).join(' – ');
  const guideNames = chord.guideTones.map((g) => `${g.pitch.display} (${g.degree})`).join(' and ');
  const tensionNames = chord.tensions.map((t) => t.shortFormula).join(', ');

  const topScale = scalesContaining[0];
  const secondScale = scalesContaining[1];

  const p1 = `${chord.fullName} (${chord.symbolDisplay}) is spelled ${noteNames} from the formula ${chord.quality.formula.join(' – ')}. ${copy.character}${
    chord.enharmonicSymbol
      ? ` Enharmonically equivalent to ${chord.enharmonicSymbol}, choose ${chord.symbolDisplay} whenever the surrounding key signature favors ${chord.preferFlats ? 'flats' : 'sharps'}.`
      : ''
  }`;

  const p2 = `${copy.usage} Its core guide tones are ${guideNames || noteNames}, which anchor the chord’s quality and determine how smoothly it connects to neighboring chords.${
    tensionNames
      ? ` Common upper tensions available over ${chord.symbolDisplay} include ${tensionNames}.`
      : ''
  }`;

  const scaleSentence = topScale
    ? `${chord.symbolDisplay} appears naturally inside ${topScale.scale.fullName} (${topScale.roman})${
        secondScale ? ` and ${secondScale.scale.fullName} (${secondScale.roman})` : ''
      }.`
    : '';

  const resSentence = resolutions[0]
    ? ` Most commonly it moves into ${resolutions[0].targetSymbol} (${resolutions[0].cadenceLabel}).`
    : '';

  const p3 = `${copy.voicingAdvice} ${copy.registerTip} ${scaleSentence}${resSentence}`.trim();

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `What notes are in ${withArticle(chord.symbolDisplay)} chord?`,
      a: `${chord.symbolDisplay} contains ${chord.notes.length} notes: ${chord.notes
        .map((n) => `${n.pitch.display} (${n.degree}, ${n.interval.name})`)
        .join(', ')}.`,
    },
    {
      q: `Which scales work best over ${chord.symbolDisplay}?`,
      a:
        scalesContaining.length > 0
          ? `Every tone of ${chord.symbolDisplay} fits inside ${scalesContaining
              .slice(0, 3)
              .map((m) => m.scale.fullName)
              .join(', ')}.`
          : `Use chord tones (${noteNames}) combined with stepwise passing notes from the surrounding key.`,
    },
    {
      q: `How do you voice ${chord.symbolDisplay} smoothly on piano?`,
      a:
        substitutions[0]
          ? `${copy.voicingAdvice} You can also reharmonize or substitute it with ${substitutions[0].chordSymbol} (${substitutions[0].title}).`
          : copy.voicingAdvice,
    },
  ];

  return {
    overviewParagraphs: [p1, p2, p3],
    faqs,
  };
}
