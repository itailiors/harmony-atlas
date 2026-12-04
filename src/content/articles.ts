export interface ArticleDemoConfig {
  label: string;
  caption: string;
  chords: Array<{ label: string; midis: number[] }>;
}

export interface GuideArticle {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  readingTime: string;
  category: string;
  relatedLinks: Array<{ label: string; route: string }>;
  demos: ArticleDemoConfig[];
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

export const GUIDE_ARTICLES: readonly GuideArticle[] = [
  {
    slug: 'what-is-voice-leading',
    title: 'What Is Voice Leading?',
    subtitle: 'How keeping individual notes close together turns choppy chord jumps into effortless piano lines.',
    description:
      'Learn what voice leading means on piano and in DAWs: guide tones, common-tone retention, stepwise resolution, and how to connect ii–V–I chords without jumping.',
    readingTime: '5 min read',
    category: 'Harmony & Voicing',
    relatedLinks: [
      { label: 'Major ii–V–I Progression', route: '/progressions/ii-v-i-in-c/' },
      { label: 'Rootless Voicings Explained', route: '/guides/rootless-voicings-explained/' },
      { label: 'Tonnetz Explorer', route: '/tools/tonnetz/' },
    ],
    demos: [
      {
        label: 'Hear Choppy vs. Smooth ii–V–I in C',
        caption: 'Compare jumping root-position shapes against smooth guide-tone voice leading where only one note moves at a time.',
        chords: [
          { label: 'Dm7 (F–A–C–E)', midis: [53, 57, 60, 64] },
          { label: 'G13 (F–A–B–E)', midis: [53, 57, 59, 64] },
          { label: 'Cmaj9 (E–G–B–D)', midis: [52, 55, 59, 62] },
        ],
      },
    ],
    sections: [
      {
        heading: 'Chords are snapshots; voice leading is the movie',
        paragraphs: [
          'When beginners learn chords on a keyboard or in a piano roll, they usually memorize one frozen shape—say, root-position C major (C–E–G)—and drag that entire block up to F (F–A–C) and G (G–B–D). Every note leaps together by four or five semitones. The harmony is technically right, yet the result sounds stiff, boxy, and disconnected.',
          'Voice leading looks at harmony horizontally instead of vertically. Rather than asking "what chord am I on?", you ask "where does each individual finger or synth voice travel from this chord to the next?" Imagine a four-voice choir singing your chord progression. Good voice leading gives each singer a singable line: hold shared notes still whenever possible, and move the remaining voices by a half step or whole step.',
        ],
      },
      {
        heading: 'Two golden rules: hold common tones, step the rest',
        paragraphs: [
          'Take a basic C major to A minor change. C major contains C, E, and G; A minor contains A, C, and E. Two of the three notes—C and E—are already shared. Instead of jumping your whole hand down to A–C–E, simply move the top G up one whole step to A while holding C and E steady. The chord changes completely while your hand barely shifts.',
          'The exact same principle applies to C major moving to F major. Keep the C rooted on the bottom, step E up a half step to F, and step G up a whole step to A. You get C–F–A—a second-inversion F major triad—with just three semitones of total finger motion across the entire hand. Producers notice the difference immediately: pads glide smoothly, acoustic pianos stop sounding blocky, and bass lines can move freely underneath.',
        ],
      },
      {
        heading: 'Guide tones: the 3rd and 7th engine',
        paragraphs: [
          'In seventh-chord harmony—jazz, neo-soul, R&B, gospel, and cinematic scoring—two notes do almost all the voice-leading heavy lifting: the 3rd and the 7th, known together as guide tones. The root tells you where the chord stands, the 5th merely reinforces it, and extensions like 9ths and 13ths add color. The 3rd and 7th define whether a chord is major, minor, or dominant.',
          'Watch what happens across a ii–V–I in C major (Dm7 → G7 → Cmaj7). In Dm7, the 3rd is F and the 7th is C. When the harmony shifts to G7, F stays right where it is—becoming the ♭7th of G7—while C drops one single half step to B, the 3rd of G7. When G7 resolves to Cmaj7, B holds steady as the major 7th of C while F steps down one half step to E, the major 3rd of C. Every chord change across the entire cadence is driven by one semitone step at a time.',
        ],
      },
      {
        heading: 'Contrary motion and avoiding muddy low registers',
        paragraphs: [
          'Another reliable voice-leading habit is contrary motion: when your bass note leaps up, let your upper chord voices drift slightly downward, and vice versa. Contrary motion keeps an arrangement feeling balanced and prevents everything from piling up into the upper octaves after eight bars.',
          'Register matters just as much as note choice. Thirds and seconds sound clear and expressive around middle C (C3–G5), but sound thick and indistinct below C3. Keep bass notes low and spacious, place your guide tones around F3 to B4, and reserve close-interval clusters for the middle and upper hands. Once you start hearing each note as an independent thread rather than a static block, every progression in the Harmony Atlas becomes easier to memorize and far better to play.',
        ],
      },
    ],
  },
  {
    slug: 'rootless-voicings-explained',
    title: 'Rootless Voicings Explained',
    subtitle: 'The Bill Evans left-hand system that frees your bass player—and connects ii–V–I chords by step.',
    description:
      'Understand rootless piano voicings (A-form and B-form): why pianists drop the root, how 3–5–7–9 and 7–9–3–5 shapes lock together, and how to practice them in all keys.',
    readingTime: '6 min read',
    category: 'Jazz Piano',
    relatedLinks: [
      { label: 'Dm9 Chord Voicings', route: '/chords/d-minor-9/' },
      { label: 'G13 Chord Voicings', route: '/chords/g-dominant-13/' },
      { label: 'What Am I Playing? Chord Finder', route: '/tools/chord-finder/' },
    ],
    demos: [
      {
        label: 'A-Form vs. B-Form Rootless ii–V–I',
        caption: 'Start Dm9 on the 3rd (A-form), drop only one note to hit G13 (A-form), then settle into Cmaj9.',
        chords: [
          { label: 'Dm9 (A: F–A–C–E)', midis: [53, 57, 60, 64] },
          { label: 'G13 (A: F–A–B–E)', midis: [53, 57, 59, 64] },
          { label: 'Cmaj9 (A: E–G–B–D)', midis: [52, 55, 59, 62] },
        ],
      },
    ],
    sections: [
      {
        heading: 'Why pianists leave the root out',
        paragraphs: [
          'If you play solo piano, your left hand has to supply the bass note. The moment a bassist—or a synth bass track in your DAW—takes over the low end, doubling the root inside your left-hand chord creates two problems at once. First, low roots eat up clarity and collide with the bass instrument. Second, jumping down to every new root forces your comping hand to leap wildly across the keyboard while sacrificing your fingers for upper colors like the 9th and 13th.',
          'Rootless voicings solve both issues by deleting the root completely and putting the chord’s core identity—its 3rd, 7th, 5th (or 13th), and 9th—right in the middle of the keyboard, roughly between C3 and G4. Your left hand covers the entire harmonic palette in four notes while your right hand is completely free to play melodies or improvised solos.',
        ],
      },
      {
        heading: 'A-Form and B-Form: only two shapes to learn',
        paragraphs: [
          'Pianist Bill Evans popularized a brilliantly symmetrical pair of four-note shapes called A-form and B-form. Every chord type uses the exact same four ingredients: 3rd, 5th (or 13th), 7th, and 9th. The only difference is which guide tone sits on the bottom.',
          'In A-form, the 3rd sits on the bottom: 3 – 5 – 7 – 9 (or 3 – 13 – 7 – 9 on a dominant). For Dm9, that spells F – A – C – E. Notice a handy shortcut: F–A–C–E is simply an Fmaj7 chord built on the ♭3rd of D. For Cmaj9, A-form spells E – G – B – D (an Em7 chord built on the 3rd of C).',
          'In B-form, you invert the stack so the 7th sits on the bottom: 7 – 9 – 3 – 5 (or 7 – 9 – 3 – 13 on a dominant). For Dm9, B-form spells C – E – F – A. For G13, A-form puts the 3rd on bottom (B – E – F – A), whereas B-form puts the ♭7th on bottom (F – A – B – E). Keeping both forms within the middle C3–G4 comfort zone lets you stay in the sweet spot of the piano without drifting too high or too low.',
        ],
      },
      {
        heading: 'How A and B alternate in a ii–V–I',
        paragraphs: [
          'Here is the real magic of the system: when roots move down by fifth (such as Dm9 → G13 → Cmaj9), you pair an A-form ii9 with a B-form V13 and return to an A-form Imaj9—or start on B-form ii9, move to A-form V13, and land on B-form Imaj9.',
          'Look at the actual keys on Dm9 (A-form) → G13 (B-form) → Cmaj9 (A-form): Dm9 is F–A–C–E. To turn that into G13 B-form, keep F, A, and E completely still and move only the C down one half step to B (F–A–B–E). To resolve to Cmaj9 A-form, keep B still and drop F, A, and E by a half or whole step to E, G, and D (E–G–B–D). One finger moves per bar, the voices never jump, and every chord rings with full 9th and 13th sophistication.',
        ],
      },
      {
        heading: 'Playing rootless voicings solo or in production',
        paragraphs: [
          'What if you are practicing alone without a bass player? Tap the root lightly in the bass on beat 1, engage the sustain pedal (or let your ear supply the bass), and jump cleanly up to the rootless shape on beat 2. In a DAW, pair a clean sub-bass or upright bass sample on the roots with four-note rootless Rhodes or synth stabs panned slightly wide—and test your voicings on the Harmony Atlas Chord Finder to verify that your rootless grips still register as Dm9, G13, and Cmaj9.',
        ],
      },
    ],
  },
  {
    slug: 'tritone-substitution',
    title: 'Tritone Substitution',
    subtitle: 'Why swapping G7 for D♭7 keeps the exact same tension while turning your bassline chromatic.',
    description:
      'Learn how tritone substitution works: shared 3rd and ♭7th guide tones, chromatic bass motion (ii → ♭II7 → I), Lydian Dominant tensions, and practical piano voicings.',
    readingTime: '5 min read',
    category: 'Reharmonization',
    relatedLinks: [
      { label: 'Tritone-Sub ii–♭II7–I Progression', route: '/progressions/tritone-sub-ii-v-i-in-c/' },
      { label: 'G7 Dominant 7th', route: '/chords/g-dominant-7/' },
      { label: 'D♭7♯11 Lydian Dominant', route: '/chords/db-dominant-7-sharp-11/' },
    ],
    demos: [
      {
        label: 'Standard V7 vs. Tritone Sub ♭II7♯11',
        caption: 'Listen to how D♭7♯11 keeps the exact B and F guide tones of G7 while stepping the bass down D → D♭ → C.',
        chords: [
          { label: 'Dm9', midis: [50, 53, 57, 60, 64] },
          { label: 'D♭7♯11 (keeps B & F!)', midis: [49, 53, 55, 59, 63] },
          { label: 'Cmaj9', midis: [48, 52, 55, 59, 62] },
        ],
      },
    ],
    sections: [
      {
        heading: 'The secret lives inside two notes',
        paragraphs: [
          'Every dominant seventh chord gets its forward pull from one specific pair of notes: its major 3rd and its minor 7th (♭7). On G7, those two notes are B (the 3rd) and F (the ♭7th). Count the distance between B and F and you get six semitones—an exact tritone that cuts the twelve-note octave neatly in half.',
          'Because six semitones is half of twelve, flipping a tritone upside down produces the exact same interval. Now ask: which other dominant seventh chord uses F and B as its 3rd and ♭7th? Count down a major 3rd from F (or up a tritone from G) and you land on D♭. On D♭7, F is the major 3rd and C♭—enharmonically identical to B—is the ♭7th.',
        ],
      },
      {
        heading: 'Same guide tones, silky chromatic bass',
        paragraphs: [
          'That shared tritone is why D♭7 can step straight into G7’s shoes before resolving to Cmaj7. In a standard ii–V–I in C, the bass leaps by fourths and fifths: D → G → C. Swap G7 for D♭7 and the bass glides straight down by half steps: D → D♭ → C. Meanwhile, the upper harmonic tension resolves identically—F still steps down a half step to E, and B/C♭ holds or steps smoothly into Cmaj7.',
          'Even better, you do not have to relearn your right-hand dominant voicings to use a tritone sub. Try playing a rootless G7alt voicing (B – E♭ – F – A♭) in your right hand while your left hand hits G in the bass. Now keep your right hand completely frozen and move only your left-hand bass note to D♭. Instantly, B (C♭) becomes the ♭7th of D♭, F becomes the 3rd, E♭ becomes the 9th, and A♭ becomes the 5th—a pristine D♭9 chord with zero right-hand movement.',
        ],
      },
      {
        heading: 'Why 7♯11 and Lydian Dominant fit so naturally',
        paragraphs: [
          'If you look at the full D♭7 chord in the context of C major, you will notice something useful about its extensions. The natural 9th of D♭7 is E♭ (great if you want blue tension, or already part of G7alt). The ♯11th of D♭7 is G—the original V root and the 5th of C major! And the 13th of D♭7 is B♭ (or natural 6/13). By voicing the tritone sub as D♭7♯11 or D♭9♯11 and soloing with D♭ Lydian Dominant (D♭–E♭–F–G–A♭–B♭–C♭), you anchor the substitute chord directly into the home key of C while preserving its chromatic bass surprise.',
        ],
      },
      {
        heading: 'Where tritone subs shine (and where to hold back)',
        paragraphs: [
          'Tritone substitutions work on almost any resolving dominant—not just V7 → I, but secondary dominants too. Turn I–VI7–ii7–V7 into I–♭III7–ii7–♭II7 for a smooth chromatic turnaround, or substitute ♭VI7 before a minor tonic. Just watch the melody note on top: if the singer or lead line sits firmly on the tonic root or natural 4th, test whether D♭7♯11 supports that melody note (root C acts as the major 7th clash against D♭7, though F works beautifully as the 3rd!). Used deliberately, tritone substitution turns routine cadences into sleek, harmonic curves.',
          'To hear the difference immediately on a keyboard, loop a four-bar progression in C: play Dm9 → G13 → Cmaj9 on the first pass, then play Dm9 → D♭9♯11 → Cmaj9 on the second pass. Keep your right hand playing the exact same 3rd and ♭7th guide tones (F and B) while your left hand switches the bass note from G to D♭. You will hear right away how the upper tension stays completely familiar while the harmonic floor slides smoothly by half step into tonic home.',
        ],
      },
    ],
  },
  {
    slug: 'the-modes-practically',
    title: 'The Modes, Practically',
    subtitle: 'Stop memorizing seven parent-key math puzzles—hear each mode by its bright-to-dark color tone.',
    description:
      'A practical guide to the 7 modes of the major scale (Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian) arranged from brightest to darkest for real playing.',
    readingTime: '6 min read',
    category: 'Scales & Modes',
    relatedLinks: [
      { label: 'D Dorian Scale', route: '/scales/d-dorian/' },
      { label: 'F Lydian Scale', route: '/scales/f-lydian/' },
      { label: 'Dorian Modal Vamp', route: '/progressions/modal-dorian-vamp-in-c/' },
    ],
    demos: [
      {
        label: 'Hear C Parallel Modes (Brightest to Darkest)',
        caption: 'Contrast C Lydian (♯4), C Major, C Mixolydian (♭7), and C Dorian (♭3, ♮6, ♭7) over a C center.',
        chords: [
          { label: 'C Lydian (C–E–G–B–F♯)', midis: [48, 52, 55, 59, 66] },
          { label: 'C Mixolydian (C–E–G–B♭–D)', midis: [48, 52, 55, 58, 62] },
          { label: 'C Dorian (C–E♭–G–B♭–A)', midis: [48, 51, 55, 58, 69] },
        ],
      },
    ],
    sections: [
      {
        heading: 'The trap of "parent major" thinking',
        paragraphs: [
          'Most theory intros teach modes as rotations of C major: D Dorian is "C major starting on D," E Phrygian is "C major starting on E," and so on. That arithmetic helps you locate the notes on a white-key keyboard once, yet it actively gets in the way when you try to make music. When you are soloing over an E minor vamp and thinking "C major starting on E," your phrases still gravitate toward C instead of treating E as home.',
          'Working musicians flip the perspective from relative to parallel. Compare every mode against a common tonic—say, C—and listen for the one or two notes that differ from C Major or C Natural Minor. Once you hear a mode’s signature color interval against a steady tonic drone, you can summon it instantly in any key.',
        ],
      },
      {
        heading: 'The brightness spectrum from Lydian to Locrian',
        paragraphs: [
          'Order the seven diatonic modes from brightest (most sharp/raised intervals) to darkest (most flat/lowered intervals), and each step changes only one note:',
          '1. Lydian (1–2–3–♯4–5–6–7): Brighter than major because of the raised ♯4. Ideal over static maj7♯11 chords and hopeful cinematic pads. 2. Ionian / Major (1–2–3–4–5–6–7): The balanced major baseline. 3. Mixolydian (1–2–3–4–5–6–♭7): Major with a relaxed ♭7th—home base for dominant 7th vamps and rock grooves.',
          '4. Dorian (1–2–♭3–4–5–6–♭7): Enters minor territory with ♭3, yet stays warm and lifted thanks to its natural 6th. 5. Aeolian / Natural Minor (1–2–♭3–4–5–♭6–♭7): Lowers the 6th to ♭6 for classic minor weight. 6. Phrygian (1–♭2–♭3–4–5–♭6–♭7): Lowers the 2nd to ♭2, creating intense Mediterranean and metal tension. 7. Locrian (1–♭2–♭3–4–♭5–♭6–♭7): Lowers the 5th to ♭5, turning the tonic chord half-diminished.',
        ],
      },
      {
        heading: 'How modes behave over progressions vs. vamps',
        paragraphs: [
          'It helps to separate two situations where musicians mention modes. In a functional chord progression like Dm7 → G7 → Cmaj7, the underlying key is still C major; saying "play D Dorian over Dm7 and G Mixolydian over G7" simply describes targeting the chord tones of Dm7 and G7 inside C major. You do not need to shift your tonal anchor three times in two bars.',
          'True modal writing slows the harmonic rhythm down so a single mode becomes the entire tonal landscape. When a groove sits on Dm9 → G13 for sixteen bars—or camps on a single Em7 chord—your ear stops expecting a resolution to C major. Suddenly, D’s natural 6th (B) or E’s natural 2nd vs. ♭2nd becomes the dramatic centerpiece of the music.',
        ],
      },
      {
        heading: 'A two-minute practice routine',
        paragraphs: [
          'Hold a low C–G fifth drone in your left hand. With your right hand, improvise slow phrases first in C Ionian, then raise F to F♯ to feel C Lydian open up. Drop B to B♭ for C Mixolydian, drop E to E♭ for C Dorian, drop A to A♭ for C Aeolian, and finally drop D to D♭ for C Phrygian. Doing that parallel sweep on one root trains your ear faster than memorizing twenty key charts.',
          'In production or arranging, you can also lock in a mode’s mood simply by pairing the tonic chord with its signature neighboring chord rather than a traditional V7 → I cadence. Play Cmaj7 alternating with D/C (or Dmaj7) to highlight Lydian’s ♯4th; alternate Cm7 with F7 (or Dm7) to spotlight Dorian’s natural 6th; or move between Cm and D♭maj7 to expose Phrygian’s half-step ♭2 pull. Once you know which characteristic chord creates each color, choosing the matching mode for melodies and synth leads becomes second nature.',
        ],
      },
    ],
  },
  {
    slug: 'reading-chord-symbols',
    title: 'Reading Chord Symbols',
    subtitle: 'A clear decoder for maj7, m7♭5, add9, sus4, slash chords, and altered dominants.',
    description:
      'Decode jazz, pop, and producer chord symbols fast: how root, triad quality, 7th quality, tensions (9/11/13), alterations, and slash bass notes stack together.',
    readingTime: '5 min read',
    category: 'Foundations',
    relatedLinks: [
      { label: 'Browse All 288 Chords', route: '/chords/' },
      { label: 'C Major 7th', route: '/chords/c-major-7/' },
      { label: 'What Am I Playing? Chord Finder', route: '/tools/chord-finder/' },
    ],
    demos: [
      {
        label: 'How Symbols Stack on C',
        caption: 'Hear the difference between Cmaj7, C7, Cm7, Cm7♭5, and Cadd9 starting from the same root.',
        chords: [
          { label: 'Cmaj7', midis: [48, 52, 55, 59] },
          { label: 'C7', midis: [48, 52, 55, 58] },
          { label: 'Cm7', midis: [48, 51, 55, 58] },
          { label: 'Cm7♭5', midis: [48, 51, 54, 58] },
        ],
      },
    ],
    sections: [
      {
        heading: 'Read every symbol in four quick layers',
        paragraphs: [
          'Chord charts can look intimidating when symbols pack letters, triangles, flats, and numbers together—like E♭m7♭5 or G13♯11/B. Fortunately, almost every modern chord symbol reads strictly from left to right in four predictable layers: (1) the Root, (2) the Triad quality, (3) the Seventh & Extensions, and (4) any Alterations or Bass note.',
          'First, read the capital letter (plus ♯ or ♭) at the very front: that is your root. Nothing else overrides it unless a slash appears at the end. Second, check right after the root for "m" (or "min" / "−"), "dim" ("°"), "aug" ("+"), or "sus2"/"sus4". If none of those appear—or if "maj" precedes a 7, as in Cmaj7—the underlying triad is major.',
        ],
      },
      {
        heading: 'The "maj7" vs. "7" rule everyone trips over',
        paragraphs: [
          'The single most common misreading in chord notation is confusing Cm7, C7, and Cmaj7. In chord symbols, the plain number "7" always means a minor 7th (♭7, ten semitones above the root). Only the word "maj" (or a triangle Δ) before the 7 raises it to a major 7th (eleven semitones).',
          'So C7 has a major 3rd and a ♭7th (C–E–G–B♭). Cm7 has a minor 3rd and a ♭7th (C–E♭–G–B♭). Cmaj7 has a major 3rd and a natural 7th (C–E–G–B). Put "m" and "(maj7)" together in Cm(maj7) and you get a minor 3rd with a major 7th (C–E♭–G–B). Once that rule clicks, half the mystery of jazz charts vanishes.',
        ],
      },
      {
        heading: 'Extensions (9, 11, 13) vs. "add9"',
        paragraphs: [
          'When a symbol says Cmaj9, C9, or Cm9, the number 9 implies that the 7th is already present underneath (plus optionally the 5th). Similarly, C13 assumes the root, major 3rd, ♭7th, and usually the 9th and 13th (pianists routinely skip the 11th on major/dominant 13 chords because a natural 11 clashes with the major 3rd).',
          'When an arranger wants the color of the 9th without a seventh—common in pop, folk, and film music—they write "add9" (Cadd9 = C–E–G–D). You will also see "6" or "6/9" (C6/9 = C–E–G–A–D), which swaps the 7th for a warm major 6th.',
        ],
      },
      {
        heading: 'Alterations and slash chords',
        paragraphs: [
          'Parentheses or accidentals attached to numbers modify only those specific extensions: G7♭9 lowers the 9th (A → A♭), C7♯11 raises the 11th (F → F♯), and Cm7♭5 lowers the 5th (G → G♭, also written Cø7). The shorthand "7alt" signals a dominant 7th where both the 9th and 5th/13th are altered (♭9/♯9 and ♯11/♭13) to pull hard toward the next chord.',
          'Finally, a slash at the end—such as Cmaj7/E or F/G—never creates a fraction. Everything to the left of the slash is the chord; the single letter to the right of the slash is the lowest bass note. Cmaj7/E means play Cmaj7 with E in the bass (first inversion), while F/G puts an F major triad over a G bass (producing a rich G11/9sus4 sound).',
          'One practical reading tip when sight-reading dense charts at tempo: treat extensions and alterations as optional color on your first pass and prioritize the first three layers—root, 3rd, and 7th. Whether a bar asks for G13, G7♭9, or G7alt, locking down the root plus the B–F guide-tone shell guarantees the harmony functions correctly while leaving your ears and upper fingers free to add 9ths, 13ths, or altered tensions once you settle into the groove.',
        ],
      },
    ],
  },
  {
    slug: 'the-tonnetz-in-plain-language',
    title: 'The Tonnetz in Plain Language',
    subtitle: 'Why a 19th-century triangular pitch map makes neo-Riemannian transformations click on sight.',
    description:
      'A plain-English guide to the musical Tonnetz: fifths, major thirds, minor thirds, triad triangles, and the three P, R, and L single-finger transformations.',
    readingTime: '6 min read',
    category: 'Visual Harmony',
    relatedLinks: [
      { label: 'Interactive Tonnetz Explorer', route: '/tools/tonnetz/' },
      { label: 'What Is Voice Leading?', route: '/guides/what-is-voice-leading/' },
      { label: 'Circle of Fifths Explorer', route: '/tools/circle-of-fifths/' },
    ],
    demos: [
      {
        label: 'P, R, and L Moves from C Major',
        caption: 'Start on C major (C–E–G), then flip one note at a time to reach Cm (P), Am (R), and Em (L).',
        chords: [
          { label: 'C Major (C–E–G)', midis: [60, 64, 67] },
          { label: 'P → C Minor (C–E♭–G)', midis: [60, 63, 67] },
          { label: 'R → A Minor (A–C–E)', midis: [57, 60, 64] },
          { label: 'L → E Minor (E–G–B)', midis: [64, 67, 71] },
        ],
      },
    ],
    sections: [
      {
        heading: 'A map built by intervals, not by scale order',
        paragraphs: [
          'On a piano keyboard, notes line up strictly by pitch height from low to high. That layout is wonderful for playing melodies, yet it hides harmonic closeness: C and G sit seven keys apart, and C and A♭ feel distant even though they form a smooth cinematic progression. The Tonnetz—German for "tone network," originally sketched by Leonhard Euler in 1739 and developed by 19th-century theorists—rearranges the twelve pitch classes onto a two-dimensional triangular grid.',
          'Every line on the Tonnetz represents one of the three building blocks of triadic harmony. Walk horizontally to the right and you move up by a Perfect 5th (C → G → D → A). Walk diagonally up and right and you move by a Major 3rd (C → E → G♯). Walk along the third diagonal and you move by a Minor 3rd (C → E♭ → G♭).',
        ],
      },
      {
        heading: 'Every triangle is a chord',
        paragraphs: [
          'Because major and minor triads are built entirely from a Perfect 5th, a Major 3rd, and a Minor 3rd, every single triangle on the grid forms a complete triad. Pointing-up triangles are major chords: C at the bottom-left, G on the bottom-right, and E at the top vertex gives C major. Pointing-down triangles are minor chords: flip below the C–G edge and you touch E♭, forming C minor.',
          'This geometric arrangement gives you an instant visual test for voice leading. Two chords that share two notes sit right next to each other across a shared triangle edge. Changing from one triangle to its neighbor requires moving only a single vertex—one finger on the keyboard.',
        ],
      },
      {
        heading: 'The three single-step moves: P, R, and L',
        paragraphs: [
          'Neo-Riemannian theory names the three possible edge-flips from any major or minor triad P, R, and L:',
          '• P (Parallel): Keeps the root and 5th fixed and flips across their shared fifth edge to swap major and minor. From C major (C–E–G), E drops one half step to E♭, giving C minor. Flip P again and you return straight back to C major.',
          '• R (Relative): Keeps the major 3rd and root (or minor 3rd and 5th) fixed and moves the remaining note by a whole step. From C major (C–E–G), G steps up to A, producing A minor (A–C–E)—the relative minor.',
          '• L (Leading-Tone Exchange): Keeps the minor 3rd/major 3rd and 5th fixed and steps the root down (or 5th up) by a single half step. From C major (C–E–G), C drops one semitone to B, producing E minor (E–G–B).',
        ],
      },
      {
        heading: 'Using the Tonnetz for modern songwriting and film scoring',
        paragraphs: [
          'Film composers and electronic producers love chains of P, R, and L moves because they unlock dramatic, non-diatonic key shifts that still feel seamless. Try chaining P and L together from C major: C → Em (L) → E (P) → G♯m (L) → A♭ (P). Every single chord shift moves only one note by a half step, gliding effortlessly across distant keys. Open the Harmony Atlas Tonnetz Explorer to click triangles directly, audition P/R/L buttons, and watch how the piano keyboard tracks each single-note pivot.',
          'The Tonnetz also illuminates chromatic mediants—pairs of chords whose roots sit a major or minor third apart, such as C major to A♭ major or C major to E major. On a standard Circle of Fifths, C and A♭ look four flat-key signatures away from each other; on the Tonnetz, they sit just two single-step triangle flips apart (L followed by P, or P followed by L), sharing a common tone (C or E) that glues the progression together smoothly.',
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((a) => a.slug === slug);
}
