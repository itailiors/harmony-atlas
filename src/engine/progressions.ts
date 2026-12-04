import { buildChord, simplifyRootForChord, type ChordSpec } from './chords';
import { getIntervalSpec, transposePitch } from './intervals';
import { getCanonicalRootByPc, parseSpelledPitch, type SpelledPitch } from './pitch';
import { buildChordVoicings } from './voicings';

export interface ProgressionBarSpec {
  roman: string;
  degreeSemis: number;
  qualityId: string;
  beats: number;
  recommendedScaleId: string;
  roleNote: string;
}

export interface ProgressionDefinition {
  id: string;
  slug: string;
  name: string;
  genre: string;
  meter: string;
  defaultTempoBpm: number;
  isMinorKey?: boolean;
  summary: string;
  bars: readonly ProgressionBarSpec[];
  reharmIdeas: readonly string[];
  faqs: readonly { q: string; a: string }[];
}

export interface TransposedProgressionBar {
  index: number;
  roman: string;
  chord: ChordSpec;
  beats: number;
  recommendedScaleName: string;
  recommendedScaleSlug: string;
  roleNote: string;
  voiceLedMidis: readonly number[];
  rootlessMidis: readonly number[];
}

export interface TransposedProgression {
  definition: ProgressionDefinition;
  keyRoot: SpelledPitch;
  keyLabel: string;
  bars: readonly TransposedProgressionBar[];
}

export const PROGRESSIONS: readonly ProgressionDefinition[] = [
  {
    id: 'ii-v-i',
    slug: 'ii-v-i-in-c',
    name: 'Major ii–V–I Cadence',
    genre: 'Jazz Standard',
    meter: '4/4',
    defaultTempoBpm: 112,
    summary:
      'The backbone cadence of tonal jazz and Great American Songbook harmony: predominant ii7 sets up dominant V7, which resolves smoothly down a fifth into Imaj7.',
    bars: [
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Predominant warmth; the ♭7th becomes the 3rd of V7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Active dominant tritone pulling toward the tonic 1 and 3.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 8, recommendedScaleId: 'major', roleNote: 'Stable major-7th home resolution.' },
    ],
    reharmIdeas: [
      'Replace V7 with ♭II7♯11 (tritone substitution) to turn the bass into a chromatic descent.',
      'Color V7 as V7alt or V13♭9 before returning to Imaj9.',
      'Delay the resolution by inserting V7/ii on beat 3 of the final bar.',
    ],
    faqs: [
      { q: 'Why does the ii–V–I sound so smooth on piano?', a: 'Between ii7 and V7, only one guide tone moves by half step while the other stays put; between V7 and Imaj7, the tritone resolves stepwise into the new 3rd and 7th.' },
      { q: 'Which voicings work best for a left-hand ii–V–I?', a: 'Alternating Rootless A-Form on ii9 with Rootless B-Form on V13 keeps every voice moving by zero, one, or two semitones.' },
      { q: 'What scales fit a major ii–V–I?', a: 'Play Dorian over ii7, Mixolydian (or Altered/Half-Whole Diminished for tension) over V7, and Ionian or Lydian over Imaj7.' },
    ],
  },
  {
    id: 'minor-ii-v-i',
    slug: 'minor-ii-v-i-in-c',
    name: 'Minor iiø–V7alt–i Cadence',
    genre: 'Minor Jazz / Ballad',
    meter: '4/4',
    defaultTempoBpm: 98,
    isMinorKey: true,
    summary:
      'The minor-key counterpart to the ii–V–I uses a half-diminished iiø7 and an altered dominant V7♭9 or V7alt resolving to minor tonic i.',
    bars: [
      { roman: 'iiø7', degreeSemis: 2, qualityId: 'm7b5', beats: 4, recommendedScaleId: 'locrian-natural-2', roleNote: 'Half-diminished color with the key’s natural ♭6 on top.' },
      { roman: 'V7alt', degreeSemis: 7, qualityId: '7alt', beats: 4, recommendedScaleId: 'altered', roleNote: 'Supplies ♭9 and ♭13 tones already belonging to the target minor key.' },
      { roman: 'im7', degreeSemis: 0, qualityId: 'm7', beats: 8, recommendedScaleId: 'dorian', roleNote: 'Minor tonic home; try m6 or m(maj7) on final endings.' },
    ],
    reharmIdeas: [
      'Resolve to im(maj7) or im6 for a classic film-noir or ballad ending.',
      'Substitute ♭VI7 or ♭II7♯11 for V7alt for a chromatic bass cadence.',
    ],
    faqs: [
      { q: 'Why use V7alt or V7♭9 in a minor ii–V–i?', a: 'The ♭9 and ♭13 of the V chord are diatonic to the target minor key, so they connect naturally into the 5th and ♭3rd of the minor tonic.' },
      { q: 'Should the tonic minor chord be m7 or m6?', a: 'In the middle of a tune, m7 keeps momentum flowing; at the end of a phrase, m6 or m(maj7) feels more settled.' },
      { q: 'What scale works over iiø7?', a: 'Locrian ♮2 (the 6th mode of melodic minor) avoids the harsh ♭2 clash against the chord root.' },
    ],
  },
  {
    id: 'i-vi-ii-v',
    slug: 'i-vi-ii-v-turnaround-in-c',
    name: 'I–vi–ii–V Standard Turnaround',
    genre: 'Jazz / Swing / Pop',
    meter: '4/4',
    defaultTempoBpm: 126,
    summary:
      'The classic four-chord turnaround loops endlessly back to bar 1 by chaining root motion in fifths through vi, ii, and V.',
    bars: [
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Establishes the home tonic.' },
      { roman: 'vim7', degreeSemis: 9, qualityId: 'm7', beats: 2, recommendedScaleId: 'natural-minor', roleNote: 'Relative minor pivot; often turned into VI7.' },
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Predominant launch into the cadence.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Dominant turnaround back to I.' },
    ],
    reharmIdeas: [
      'Change vim7 to VI7 (dominant) for a brighter "I Got Rhythm" turnaround.',
      'Replace I–vi–ii–V with iii–♭III7–ii–♭II7 for a smooth chromatic descending line.',
    ],
    faqs: [
      { q: 'Why does I–vi–ii–V loop so naturally?', a: 'After stepping down a minor 3rd from I to vi, every remaining root moves down a fifth (vi → ii → V → I).' },
      { q: 'Can I turn vi into a dominant chord?', a: 'Yes—playing VI7 turns the sequence into a chain of secondary dominants pointing at ii.' },
      { q: 'Where do you hear I–vi–ii–V most often?', a: 'Everywhere from 1930s swing standards and doo-wop ballads to modern R&B and neo-soul vamps.' },
    ],
  },
  {
    id: '12-bar-jazz-blues',
    slug: '12-bar-jazz-blues-in-c',
    name: '12-Bar Jazz Blues',
    genre: 'Jazz Blues / Bebop',
    meter: '4/4',
    defaultTempoBpm: 124,
    summary:
      'Expands the 12-bar blues with a bar-2 IV7 quick change, a passing diminished chord in bar 6, a VI7 turnaround setup in bar 8, and a ii–V cadence in bars 9–10.',
    bars: [
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 1: Dominant-flavored blues tonic.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'lydian-dominant', roleNote: 'Bar 2: Quick change to the subdominant.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 3: Return to I7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'altered', roleNote: 'Bar 4: Secondary dominant tension heading into bar 5.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'lydian-dominant', roleNote: 'Bar 5: Primary arrival on the IV chord.' },
      { roman: '#IVdim7', degreeSemis: 6, qualityId: 'dim7', beats: 4, recommendedScaleId: 'whole-half-diminished', roleNote: 'Bar 6: Chromatic passing diminished lifting the bass.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 7: Home tonic arrival.' },
      { roman: 'VI7', degreeSemis: 9, qualityId: '7b9', beats: 4, recommendedScaleId: 'phrygian-dominant', roleNote: 'Bar 8: Dominant of ii launching the turnaround.' },
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Bar 9: Predominant ii7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 10: Dominant V7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 11: Tonic turnaround start.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 12: Final dominant back to the top.' },
    ],
    reharmIdeas: [
      'Use iii7–VI7 in bars 7–8 for smoother guide-tone motion into bar 9.',
      'Replace V7 in bar 10 with ♭II7♯11 for a tritone-sub bass walk.',
    ],
    faqs: [
      { q: 'What makes a jazz blues different from a rock or folk blues?', a: 'Jazz blues adds a quick-change IV7 in bar 2, a ♯IVdim7 passing chord in bar 6, a VI7 setup in bar 8, and a ii–V cadence in bars 9–10.' },
      { q: 'Why do all three main chords (I, IV, V) take dominant 7ths?', a: 'The ♭7th on I7 and IV7 preserves the blues minor-pentatonic inflection while keeping harmonic momentum active.' },
      { q: 'Why does ♯IVdim7 fit so cleanly in bar 6?', a: 'Its bass note steps chromatically between IV and V/I, and its upper tones match a rootless IV7♭9 chord.' },
    ],
  },
  {
    id: '12-bar-blues',
    slug: '12-bar-blues-in-c',
    name: 'Classic 12-Bar Blues',
    genre: 'Blues / R&B / Rock',
    meter: '4/4',
    defaultTempoBpm: 108,
    summary:
      'Three four-bar phrases built purely on I7, IV7, and V7—the foundational harmonic cycle of blues, early rock, and soul.',
    bars: [
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 1: Statement on I7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 2: Hold I7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 3: Hold I7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 4: Dominant pull toward IV7.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 5: Shift to IV7.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 6: Hold IV7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 7: Return home to I7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 8: Hold I7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 9: Peak tension on V7.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 10: Step down to IV7.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 4, recommendedScaleId: 'blues', roleNote: 'Bar 11: Resolution on I7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 12: Turnaround dominant.' },
    ],
    reharmIdeas: [
      'Drop in a quick-change IV7 in bar 2 for extra lift.',
      'Play I9, IV9, and V9 voicings for a fuller electric-piano groove.',
    ],
    faqs: [
      { q: 'Why does the Minor Blues scale work over major-3rd I7 chords?', a: 'The rub between the scale’s ♭3 and the chord’s natural 3rd creates the signature vocal tension of the blues.' },
      { q: 'What is the turnaround at bar 12 for?', a: 'Returning to V7 in the final bar signals the band that the form is restarting at bar 1.' },
      { q: 'Can I play triads instead of 7th chords?', a: 'Yes—pure major triads give a straight rock feel, while adding the ♭7th creates classic Chicago and soul blues.' },
    ],
  },
  {
    id: 'rhythm-changes-a',
    slug: 'rhythm-changes-a-in-c',
    name: 'Rhythm Changes (A-Section)',
    genre: 'Bebop / Swing',
    meter: '4/4',
    defaultTempoBpm: 168,
    summary:
      'Eight-bar A-section from George Gershwin’s "I Got Rhythm" template: two turnaround bars, an ascent through I7 to IV and ♯IVdim7, and a closing turnaround.',
    bars: [
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Bar 1 beat 1: Home.' },
      { roman: 'vim7', degreeSemis: 9, qualityId: 'm7', beats: 2, recommendedScaleId: 'natural-minor', roleNote: 'Bar 1 beat 3: Relative minor.' },
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 2 beat 1: ii.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 2 beat 3: V.' },
      { roman: 'iii7', degreeSemis: 4, qualityId: 'm7', beats: 2, recommendedScaleId: 'phrygian', roleNote: 'Bar 3 beat 1: Ascending iii7.' },
      { roman: 'VI7', degreeSemis: 9, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian-b6', roleNote: 'Bar 3 beat 3: Secondary dominant.' },
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 4 beat 1: ii.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 4 beat 3: V.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Bar 5: Tonic setup.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 5 beat 3: V7/IV.' },
      { roman: 'IVmaj7', degreeSemis: 5, qualityId: 'maj7', beats: 2, recommendedScaleId: 'lydian', roleNote: 'Bar 6 beat 1: Subdominant arrival.' },
      { roman: '#IVdim7', degreeSemis: 6, qualityId: 'dim7', beats: 2, recommendedScaleId: 'whole-half-diminished', roleNote: 'Bar 6 beat 3: Chromatic bass lift.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Bar 7: Tonic cadence start.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 7 beat 3: Dominant.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 4, recommendedScaleId: 'major', roleNote: 'Bar 8: Cadence home.' },
    ],
    reharmIdeas: [
      'Use rootless 3-to-7 shells at fast tempos so you never miss a two-beat chord change.',
      'Soloists often simplify bars 1–4 with a single I major pentatonic or bebop scale.',
    ],
    faqs: [
      { q: 'How do jazz pianists voice two-beat Rhythm Changes smoothly?', a: 'Keep the left hand in the middle register (around C3–E4) with 3-note shells or 4-note rootless voicings so every change moves by step.' },
      { q: 'Why does I7 appear in bar 5 after Imaj7?', a: 'Changing the major 7th to a ♭7th turns the tonic into V7/IV, pulling strongly into bar 6.' },
      { q: 'What key is Rhythm Changes usually played in?', a: 'B♭ major is the standard jam-session key, though practicing it in C makes every voice-leading pattern easy to transpose.' },
    ],
  },
  {
    id: 'rhythm-changes-bridge',
    slug: 'rhythm-changes-bridge-in-c',
    name: 'Rhythm Changes Bridge (Dominant Cycle)',
    genre: 'Bebop / Swing',
    meter: '4/4',
    defaultTempoBpm: 160,
    summary:
      'Eight bars of dominant seventh chords moving around the Circle of Fifths: III7 → VI7 → II7 → V7, each lasting two bars.',
    bars: [
      { roman: 'III7', degreeSemis: 4, qualityId: '7', beats: 8, recommendedScaleId: 'mixolydian', roleNote: 'Bars 1–2: Bright jump to the mediant dominant.' },
      { roman: 'VI7', degreeSemis: 9, qualityId: '7', beats: 8, recommendedScaleId: 'mixolydian', roleNote: 'Bars 3–4: Resolves down a fifth to VI7.' },
      { roman: 'II7', degreeSemis: 2, qualityId: '7', beats: 8, recommendedScaleId: 'mixolydian', roleNote: 'Bars 5–6: Resolves down a fifth to II7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 8, recommendedScaleId: 'mixolydian', roleNote: 'Bars 7–8: Final V7 setting up the last A-section.' },
    ],
    reharmIdeas: [
      'Preceding each dominant with its own ii chord (e.g. vii–III7, iii–VI7) doubles harmonic density.',
      'Tritone-substitute VI7 and V7 for a slick chromatic descending bridge.',
    ],
    faqs: [
      { q: 'How do the guide tones move across the Rhythm Changes bridge?', a: 'The 3rd of each dominant drops one semitone to become the ♭7th of the next chord, while its ♭7th becomes the new 3rd.' },
      { q: 'Why start on III7 instead of I?', a: 'Leaping to the major chord a third away creates instant harmonic contrast after sixteen bars of I major.' },
      { q: 'What scale works best on each two-bar dominant?', a: 'Mixolydian outlines the pure chord, while Lydian Dominant adds ♯11 sparkle without altering the bass root.' },
    ],
  },
  {
    id: 'autumn-leaves-cycle',
    slug: 'autumn-leaves-cycle-in-c',
    name: 'Diatonic Fourths Cycle (Autumn-Leaves Style)',
    genre: 'Jazz Standard / Chanson',
    meter: '4/4',
    defaultTempoBpm: 118,
    summary:
      'Links a major ii–V–I directly into a minor iiø–V7–i across the relative major and minor keys via an uninterrupted chain of diatonic fourths.',
    bars: [
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Starts the major ii–V.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Major dominant.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 4, recommendedScaleId: 'major', roleNote: 'Major tonic.' },
      { roman: 'IVmaj7', degreeSemis: 5, qualityId: 'maj7', beats: 4, recommendedScaleId: 'lydian', roleNote: 'Lydian subdominant pivot into relative minor.' },
      { roman: 'viiø7', degreeSemis: 11, qualityId: 'm7b5', beats: 4, recommendedScaleId: 'locrian-natural-2', roleNote: 'Acts as iiø7 of the relative minor key.' },
      { roman: 'III7b9', degreeSemis: 4, qualityId: '7b9', beats: 4, recommendedScaleId: 'phrygian-dominant', roleNote: 'Dominant of the relative minor.' },
      { roman: 'vim7', degreeSemis: 9, qualityId: 'm7', beats: 8, recommendedScaleId: 'natural-minor', roleNote: 'Settles on the relative minor tonic.' },
    ],
    reharmIdeas: [
      'Voice the entire cycle in alternating Rootless A and B forms—watch how rarely your fingers jump.',
      'Slip a chromatic passing ♭III7 between IVmaj7 and viiø7.',
    ],
    faqs: [
      { q: 'Why does IVmaj7 move to viiø7 across a tritone?', a: 'Although the bass leaps a diminished fifth (F to B in C major), the upper triad of Bø7 (D–F–A) is already inside Fmaj7.' },
      { q: 'How does this cycle connect major and relative minor?', a: 'It pairs a major ii–V–I with a minor iiø–V7–i built on the 6th degree, using IVmaj7 as the bridge.' },
      { q: 'Why is this progression essential for beginners?', a: 'Practicing one 7-bar cycle covers major ii–V–I, minor ii–V–i, Lydian IV chords, and rootless voice leading all at once.' },
    ],
  },
  {
    id: 'coltrane-changes',
    slug: 'coltrane-changes-in-c',
    name: 'Coltrane Major-Thirds Cycle',
    genre: 'Modern Jazz',
    meter: '4/4',
    defaultTempoBpm: 138,
    summary:
      'Divides the octave into three equal major-third tonal centers (I → ♭VI → III → I), each approached by its own dominant seventh chord.',
    bars: [
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'First tonal center (0).' },
      { roman: 'V7/♭VI', degreeSemis: 3, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Dominant leaping to ♭VI.' },
      { roman: '♭VImaj7', degreeSemis: 8, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Second tonal center (major 3rd below I).' },
      { roman: 'V7/III', degreeSemis: 11, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Dominant leaping to III.' },
      { roman: 'IIImaj7', degreeSemis: 4, qualityId: 'maj7', beats: 2, recommendedScaleId: 'major', roleNote: 'Third tonal center (major 3rd above I).' },
      { roman: 'V7/I', degreeSemis: 7, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Dominant returning home.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 4, recommendedScaleId: 'major', roleNote: 'Completes the symmetrical triangle.' },
    ],
    reharmIdeas: [
      'Outline each chord with 1–2–3–5 digital patterns (tetrachords) to hear the three tonal centers clearly.',
      'Reharmonize any static 2-bar Imaj7–V7 cadence with this three-center cycle.',
    ],
    faqs: [
      { q: 'What symmetry powers Coltrane changes?', a: 'The three tonic centers sit 4 semitones apart (forming an augmented triad on the pitch-class circle) and divide the 12-tone octave evenly.' },
      { q: 'How do you solo smoothly across three distant keys?', a: 'Keep phrases rooted in 1–2–3–5 triad shapes on each chord and target the common tones shared across major-third shifts.' },
      { q: 'Can this replace a standard ii–V–I?', a: 'Yes—jazz musicians often substitute Coltrane cycles over standard turnaround bars or static major-seventh vamps.' },
    ],
  },
  {
    id: 'andalusian-cadence',
    slug: 'andalusian-cadence-in-c',
    name: 'Andalusian Cadence (i–♭VII–♭VI–V)',
    genre: 'Flamenco / Classical / Rock',
    meter: '4/4',
    defaultTempoBpm: 110,
    isMinorKey: true,
    summary:
      'A descending tetrachord bass line walks stepwise down from the minor tonic (1 → ♭7 → ♭6 → 5) into an unresolved major V dominant.',
    bars: [
      { roman: 'im', degreeSemis: 0, qualityId: 'minor', beats: 4, recommendedScaleId: 'natural-minor', roleNote: 'Minor tonic departure.' },
      { roman: '♭VII', degreeSemis: 10, qualityId: 'major', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Step down to major ♭VII.' },
      { roman: '♭VI', degreeSemis: 8, qualityId: 'major', beats: 4, recommendedScaleId: 'lydian', roleNote: 'Step down to dramatic ♭VI.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'phrygian-dominant', roleNote: 'Lands on V7 (or Phrygian Dominant home).' },
    ],
    reharmIdeas: [
      'Use slash inversions (i – i/♭7 – ♭VI – V) to highlight the descending bass step.',
      'Treat the final V chord as a Phrygian Dominant home base for soloing.',
    ],
    faqs: [
      { q: 'Why does the Andalusian cadence sound so dramatic?', a: 'The relentless four-note stepwise bass descent builds momentum until it lands on the raised major 3rd of the V chord.' },
      { q: 'Which scale fits the entire progression?', a: 'Natural minor covers bars 1–3, then Phrygian Dominant (5th mode of the tonic’s harmonic minor) lights up bar 4.' },
      { q: 'Can I play 7th chords on the Andalusian cadence?', a: 'Yes: im7 – ♭VII7 – ♭VImaj7 – V7♭9 gives a modern jazz-flamenco edge.' },
    ],
  },
  {
    id: 'backdoor-ii-v',
    slug: 'backdoor-ii-v-in-c',
    name: 'Backdoor Cadence (iv7–♭VII7–Imaj7)',
    genre: 'Jazz / Neo-Soul / Pop',
    meter: '4/4',
    defaultTempoBpm: 104,
    summary:
      'Approaches Imaj7 from a whole step below via the borrowed minor subdominant iv7 and dominant ♭VII7—creating a warm, soulful alternative to V7.',
    bars: [
      { roman: 'ivm7', degreeSemis: 5, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Minor subdominant borrowed from parallel minor.' },
      { roman: '♭VII9', degreeSemis: 10, qualityId: '9', beats: 4, recommendedScaleId: 'lydian-dominant', roleNote: 'Backdoor dominant (share ♭6 and 1 with the tonic).' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 8, recommendedScaleId: 'major', roleNote: 'Warm resolution up a whole step in the bass.' },
    ],
    reharmIdeas: [
      'Voice ♭VII9 as ♭VII13♯11 (a minor-iv triad or m7♭5 over the ♭VII bass).',
      'Chain IVmaj7 → ivm7 → ♭VII7 → Imaj7 for a classic ballad turn.',
    ],
    faqs: [
      { q: 'Why is ♭VII7 called the "backdoor" dominant?', a: 'Instead of resolving down a fifth (V → I) or down a half step (♭II → I), it steps up a whole step from ♭VII to I.' },
      { q: 'What makes ♭VII7 resolve smoothly to Imaj7?', a: 'Its upper structure already contains the 9th, 5th, and 3rd of Imaj7—making it feel closer to a minor plagal cadence.' },
      { q: 'What scale works best over ♭VII7?', a: 'Lydian Dominant (Mixolydian ♯11) preserves both the key’s major 3rd and ♭7th.' },
    ],
  },
  {
    id: 'tritone-sub-ii-v-i',
    slug: 'tritone-sub-ii-v-i-in-c',
    name: 'Tritone-Sub ii–♭II7–I',
    genre: 'Jazz / Neo-Soul',
    meter: '4/4',
    defaultTempoBpm: 108,
    summary:
      'Swaps V7 for ♭II7♯11—a dominant a tritone away—turning the bass line into a silky chromatic half-step walk: 2 → ♭2 → 1.',
    bars: [
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Starts on scale degree 2.' },
      { roman: '♭II7♯11', degreeSemis: 1, qualityId: '7#11', beats: 4, recommendedScaleId: 'lydian-dominant', roleNote: 'Substitutes for V7; keeps the exact same 3rd and 7th tritone.' },
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 8, recommendedScaleId: 'major', roleNote: 'Lands smoothly on degree 1.' },
    ],
    reharmIdeas: [
      'Keep your exact same right-hand V7 voicing while dropping the left-hand bass a tritone to ♭2.',
      'Use Lydian Dominant on ♭II7♯11 to spotlight the ♯11 (which is the dominant root!).',
    ],
    faqs: [
      { q: 'Why can ♭II7 replace V7 without breaking the harmony?', a: 'Both chords share the identical tritone guide tones (for example, F and B are the 7th and 3rd of G7, and the 3rd and 7th of D♭7).' },
      { q: 'Why add ♯11 to the tritone-sub chord?', a: 'The ♯11 of ♭II7 is the original V root (and the 5th of the key), tying the substitution directly into the key.' },
      { q: 'Does this work in minor keys too?', a: 'Yes—iiø7 → ♭II7♯11 → im7 is a staple ending in minor jazz ballads.' },
    ],
  },
  {
    id: 'pop-i-v-vi-iv',
    slug: 'pop-i-v-vi-iv-in-c',
    name: 'I–V–vi–IV Four-Chord Loop',
    genre: 'Pop / Indie / Cinematic',
    meter: '4/4',
    defaultTempoBpm: 105,
    summary:
      'Four diatonic chords cycling effortlessly between bright major tonic, dominant lift, relative minor contrast, and warm subdominant lift back to I.',
    bars: [
      { roman: 'I', degreeSemis: 0, qualityId: 'major', beats: 4, recommendedScaleId: 'major', roleNote: 'Home tonic.' },
      { roman: 'V', degreeSemis: 7, qualityId: 'major', beats: 4, recommendedScaleId: 'major', roleNote: 'Open dominant.' },
      { roman: 'vim', degreeSemis: 9, qualityId: 'minor', beats: 4, recommendedScaleId: 'natural-minor', roleNote: 'Relative minor emotional pivot.' },
      { roman: 'IV', degreeSemis: 5, qualityId: 'major', beats: 4, recommendedScaleId: 'lydian', roleNote: 'Plagal launch back to I.' },
    ],
    reharmIdeas: [
      'Add a shared 9th/add9 top note across all four chords for modern producer shimmer.',
      'Use V/7 (first inversion) so the bass walks stepwise 1 → 7 → 6 → 4.',
    ],
    faqs: [
      { q: 'How can pianists make I–V–vi–IV sound less basic?', a: 'Try add9 and sus2 voicings, or put the 3rd in the bass on the V chord so the bassline steps smoothly down from 1 to 7 to 6.' },
      { q: 'Why does IV → I feel gentler than V → I?', a: 'Moving from IV to I (a plagal cadence) avoids the sharp leading-tone pull of V, making the loop feel seamless.' },
      { q: 'What scale works over all four chords?', a: 'The parent major scale and major pentatonic fit every chord in the loop.' },
    ],
  },
  {
    id: 'pachelbel-canon',
    slug: 'pachelbel-canon-in-c',
    name: 'Descending-Thirds Canon Sequence (I–V–vi–iii–IV–I–IV–V)',
    genre: 'Baroque / Pop / Ballad',
    meter: '4/4',
    defaultTempoBpm: 88,
    summary:
      'Alternates descending fourths and ascending steps in the bass (1 → 5 → 6 → 3 → 4 → 1 → 4 → 5), creating an interlocking diatonic chain.',
    bars: [
      { roman: 'I', degreeSemis: 0, qualityId: 'major', beats: 2, recommendedScaleId: 'major', roleNote: 'Home.' },
      { roman: 'V', degreeSemis: 7, qualityId: 'major', beats: 2, recommendedScaleId: 'major', roleNote: 'Down a 4th.' },
      { roman: 'vim', degreeSemis: 9, qualityId: 'minor', beats: 2, recommendedScaleId: 'natural-minor', roleNote: 'Step up to vi.' },
      { roman: 'iiim', degreeSemis: 4, qualityId: 'minor', beats: 2, recommendedScaleId: 'phrygian', roleNote: 'Down a 4th to iii.' },
      { roman: 'IV', degreeSemis: 5, qualityId: 'major', beats: 2, recommendedScaleId: 'lydian', roleNote: 'Step up to IV.' },
      { roman: 'I', degreeSemis: 0, qualityId: 'major', beats: 2, recommendedScaleId: 'major', roleNote: 'Down a 4th to I.' },
      { roman: 'IV', degreeSemis: 5, qualityId: 'major', beats: 2, recommendedScaleId: 'lydian', roleNote: 'Subdominant setup.' },
      { roman: 'V', degreeSemis: 7, qualityId: 'major', beats: 2, recommendedScaleId: 'major', roleNote: 'Dominant turnaround.' },
    ],
    reharmIdeas: [
      'Replace I in bar 6 (the beat-3 chord) with I/3 for a continuous stepwise descending bass line.',
      'Reharmonize with maj7 and m7 chords for a warm cinematic lo-fi ballad.',
    ],
    faqs: [
      { q: 'Why does the Canon sequence feel so inevitable?', a: 'Every pair of chords follows the exact same "down a fourth, up a second" pattern, allowing a continuous stepwise melody on top.' },
      { q: 'How do you make the bassline completely stepwise?', a: 'Play V in first inversion (7 in the bass) and the second I in first inversion (3 in the bass) to walk down 1–7–6–5–4–3–4–5.' },
      { q: 'Is it only for classical music?', a: 'No—dozens of modern pop ballads and film cues borrow this exact 8-chord harmonic template.' },
    ],
  },
  {
    id: 'bird-blues',
    slug: 'bird-blues-in-c',
    name: 'Bebop / Bird Blues Cycle',
    genre: 'Bebop',
    meter: '4/4',
    defaultTempoBpm: 144,
    summary:
      'Charlie Parker’s chromatic ii–V cascade descends by whole step from I to IV across bars 1–5 before finishing with a standard turnaround.',
    bars: [
      { roman: 'Imaj7', degreeSemis: 0, qualityId: 'maj7', beats: 4, recommendedScaleId: 'major', roleNote: 'Bar 1: Starts as major 7th rather than dominant.' },
      { roman: 'viiø7', degreeSemis: 11, qualityId: 'm7b5', beats: 2, recommendedScaleId: 'locrian-natural-2', roleNote: 'Bar 2: Minor iiø of vi.' },
      { roman: 'III7', degreeSemis: 4, qualityId: '7b9', beats: 2, recommendedScaleId: 'altered', roleNote: 'Bar 2: Secondary dominant.' },
      { roman: 'vim7', degreeSemis: 9, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 3: ii of V.' },
      { roman: 'II7', degreeSemis: 2, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 3: Secondary dominant.' },
      { roman: 'vm7', degreeSemis: 7, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 4: ii of IV.' },
      { roman: 'I7', degreeSemis: 0, qualityId: '7', beats: 2, recommendedScaleId: 'mixolydian', roleNote: 'Bar 4: Dominant pointing to IV.' },
      { roman: 'IV7', degreeSemis: 5, qualityId: '7', beats: 4, recommendedScaleId: 'lydian-dominant', roleNote: 'Bar 5: Arrival on IV7.' },
      { roman: 'ivm7', degreeSemis: 5, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 6: Backdoor iv7.' },
      { roman: '♭VII7', degreeSemis: 10, qualityId: '7', beats: 2, recommendedScaleId: 'lydian-dominant', roleNote: 'Bar 6: Backdoor ♭VII7.' },
      { roman: 'iii7', degreeSemis: 4, qualityId: 'm7', beats: 2, recommendedScaleId: 'dorian', roleNote: 'Bar 7: Turnaround.' },
      { roman: 'VI7', degreeSemis: 9, qualityId: '7b9', beats: 2, recommendedScaleId: 'altered', roleNote: 'Bar 7: Dominant of ii.' },
      { roman: 'iim7', degreeSemis: 2, qualityId: 'm7', beats: 4, recommendedScaleId: 'dorian', roleNote: 'Bar 8–9: ii7.' },
      { roman: 'V7', degreeSemis: 7, qualityId: '7', beats: 4, recommendedScaleId: 'mixolydian', roleNote: 'Bar 10–12: V7 cadence.' },
    ],
    reharmIdeas: [
      'Notice the chromatic ii–V slide in bars 2–4: each pair drops one whole step (vii–III7 → vi–II7 → v–I7).',
      'Use guide-tone target notes (3rds and 7ths) on beat 1 of each half-bar change.',
    ],
    faqs: [
      { q: 'Why does Bird Blues start on Imaj7 instead of I7?', a: 'Starting on a clean major-7th tonic lets the chromatic ii–V cascade feel like a deliberate departure before hitting IV7 in bar 5.' },
      { q: 'What happens in bar 6 of Bird Blues?', a: 'It uses a iv7–♭VII7 backdoor cadence right out of bar 5’s IV7 before gliding into iii–VI7–ii–V.' },
      { q: 'How do pianists practice Bird Blues?', a: 'Loop bars 1–5 slowly with rootless A/B shapes so the descending whole-step ii–V pattern locks into muscle memory.' },
    ],
  },
  {
    id: 'modal-dorian-vamp',
    slug: 'modal-dorian-vamp-in-c',
    name: 'Dorian Modal Vamp (im7–IV7)',
    genre: 'Modal Jazz / Funk / Soul',
    meter: '4/4',
    defaultTempoBpm: 100,
    isMinorKey: true,
    summary:
      'Alternates the minor tonic im7 with a major IV triad or IV7 chord, spotlighting the natural 6th that defines the Dorian sound.',
    bars: [
      { roman: 'im9', degreeSemis: 0, qualityId: 'm9', beats: 8, recommendedScaleId: 'dorian', roleNote: 'Two bars of spacious minor-9th groove.' },
      { roman: 'IV13', degreeSemis: 5, qualityId: '13', beats: 8, recommendedScaleId: 'mixolydian', roleNote: 'Lifts onto the bright major 3rd of IV (the natural 6th of the key).' },
    ],
    reharmIdeas: [
      'Try "So What" quartal voicings (4–4–4–3 semitone stack) sliding up and down the Dorian scale.',
      'Slip ♭IImaj7 or ii7 briefly between bars to vary the vamp without leaving Dorian.',
    ],
    faqs: [
      { q: 'Why does IV7 fit over a minor key here?', a: 'Because the Dorian mode raises the 6th degree of natural minor by a half step, the diatonic IV chord becomes major/dominant instead of minor.' },
      { q: 'What notes should you emphasize on the vamp?', a: 'Target the natural 6th (A in C Dorian) and 9th (D) to separate Dorian from Aeolian.' },
      { q: 'Do quartal voicings work well on Dorian vamps?', a: 'Yes—stacking fourths inside the Dorian scale produces an open, modern modal color.' },
    ],
  },
];

export function getProgressionBySlug(slug: string): ProgressionDefinition | undefined {
  return PROGRESSIONS.find((p) => p.slug === slug || p.id === slug);
}

/**
 * Picks the closest voicing from a chord's available voicings to minimize average voice movement
 * from `prevMidis`.
 */
function pickSmoothVoicing(prevMidis: readonly number[] | null, candidates: readonly (readonly number[])[]): readonly number[] {
  if (!prevMidis || prevMidis.length === 0) return candidates[0]!;
  const prevAvg = prevMidis.reduce((a, b) => a + b, 0) / prevMidis.length;
  let best = candidates[0]!;
  let bestDist = Infinity;
  for (const cand of candidates) {
    const avg = cand.reduce((a, b) => a + b, 0) / cand.length;
    const dist = Math.abs(avg - prevAvg);
    if (dist < bestDist) {
      bestDist = dist;
      best = cand;
    }
  }
  return best;
}

export function transposeProgression(
  progIdOrSlug: string,
  targetRootInput: string | SpelledPitch = 'C'
): TransposedProgression {
  const def = getProgressionBySlug(progIdOrSlug);
  if (!def) {
    throw new Error(`Unknown progression: "${progIdOrSlug}"`);
  }
  const keyRoot =
    typeof targetRootInput === 'string' ? parseSpelledPitch(targetRootInput) : targetRootInput;

  const canonicalKey = getCanonicalRootByPc(keyRoot.pc);

  let prevSmooth: readonly number[] | null = null;
  let prevRootless: readonly number[] | null = null;

  // Map semitone offset + harmonic Roman function to exact intervalId from the tonic
  const intervalForBar = (bar: ProgressionBarSpec): string => {
    const r = bar.roman;
    if (bar.degreeSemis === 0) return 'P1';
    if (bar.degreeSemis === 1) return 'm2';
    if (bar.degreeSemis === 2) return 'M2';
    if (bar.degreeSemis === 3) return r.includes('♭VI') ? 'A2' : 'm3'; // V7/bVI is M3 below V or m3 above I (Eb7 in C)
    if (bar.degreeSemis === 4) return 'M3';
    if (bar.degreeSemis === 5) return 'P4';
    if (bar.degreeSemis === 6) return r.includes('#IV') ? 'A4' : 'd5';
    if (bar.degreeSemis === 7) return 'P5';
    if (bar.degreeSemis === 8) return 'm6';
    if (bar.degreeSemis === 9) return 'M6';
    if (bar.degreeSemis === 10) return 'm7';
    if (bar.degreeSemis === 11) return 'M7';
    return 'P1';
  };

  const bars: TransposedProgressionBar[] = def.bars.map((bar, index) => {
    const rawBarRoot = transposePitch(keyRoot, getIntervalSpec(intervalForBar(bar)));
    const barRoot = simplifyRootForChord(rawBarRoot, bar.qualityId);
    const chord = buildChord(barRoot, bar.qualityId);
    const voicings = buildChordVoicings(chord);

    const smoothCandidates = voicings.map((v) => v.midis);
    const voiceLedMidis = pickSmoothVoicing(prevSmooth, smoothCandidates);
    prevSmooth = voiceLedMidis;

    const rootlessCandidates = voicings.filter((v) => v.id.startsWith('rootless')).map((v) => v.midis);
    const rootlessMidis =
      rootlessCandidates.length > 0
        ? pickSmoothVoicing(prevRootless, rootlessCandidates)
        : voiceLedMidis;
    prevRootless = rootlessMidis;

    const scaleCanon = getCanonicalRootByPc(barRoot.pc);
    const scaleSlug = `${scaleCanon.slug}-${bar.recommendedScaleId}`;
    const scaleName = `${barRoot.display} ${bar.recommendedScaleId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`;

    return {
      index,
      roman: bar.roman,
      chord,
      beats: bar.beats,
      recommendedScaleName: scaleName,
      recommendedScaleSlug: scaleSlug,
      roleNote: bar.roleNote,
      voiceLedMidis,
      rootlessMidis,
    };
  });

  return {
    definition: def,
    keyRoot,
    keyLabel: `${keyRoot.display} ${def.isMinorKey ? 'Minor' : 'Major'}`,
    bars,
  };
}
