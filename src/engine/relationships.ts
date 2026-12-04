import { buildChord, simplifyRootForChord, type ChordSpec } from './chords';
import { withArticle } from '../content/grammar';
import { getIntervalSpec, invertIntervalId, transposePitch } from './intervals';
import {
  ALL_PRACTICAL_ROOTS,
  CANONICAL_ROOTS,
  getCanonicalRootByPc,
  keySignatureForRoot,
  mod12,
  parseSpelledPitch,
  simplifyPitch,
  type SpelledPitch,
} from './pitch';
import { buildScale, SCALE_DEFINITIONS, type ScaleSpec } from './scales';

export interface DiatonicChordEntry {
  degreeNumber: number;
  roman: string;
  chordRoot: SpelledPitch;
  triadQualityId: string;
  triadSymbol: string;
  triadSlug: string;
  seventhQualityId: string;
  seventhSymbol: string;
  seventhSlug: string;
  functionLabel: string;
}

export interface ScaleMatchForChord {
  scale: ScaleSpec;
  degreeNumber: number;
  roman: string;
  isTonicMatch: boolean;
  priority: number;
}

export interface RelativeScaleLinks {
  parentMajor?: ScaleSpec;
  relativeMinorOrMajor?: ScaleSpec;
  parallelScale?: ScaleSpec;
  dominantNeighbor?: ScaleSpec;
  subdominantNeighbor?: ScaleSpec;
}

export interface ChordSubstitution {
  title: string;
  chordSymbol: string;
  chordSlug: string;
  explanation: string;
}

export interface ChordResolution {
  targetSymbol: string;
  targetSlug: string;
  cadenceLabel: string;
  voiceLeadingNote: string;
}

export interface CircleOfFifthsEntry {
  index: number;
  majorRootAscii: string;
  majorRootDisplay: string;
  majorSlug: string;
  minorRootAscii: string;
  minorRootDisplay: string;
  minorSlug: string;
  accidentalsLabel: string;
  sharpsOrFlats: number;
  diatonicMajorChordSlugs: readonly string[];
  diatonicMajorChords: readonly { roman: string; symbol: string; slug: string }[];
}

const MAJOR_ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

function identifyTriadQuality(third: number, fifth: number): string {
  if (third === 4 && fifth === 7) return 'major';
  if (third === 3 && fifth === 7) return 'minor';
  if (third === 3 && fifth === 6) return 'dim';
  if (third === 4 && fifth === 8) return 'aug';
  if (third === 5 && fifth === 7) return 'sus4';
  if (third === 2 && fifth === 7) return 'sus2';
  return 'major';
}

function identifySeventhQuality(third: number, fifth: number, seventh: number): string {
  if (third === 4 && fifth === 7 && seventh === 11) return 'maj7';
  if (third === 4 && fifth === 7 && seventh === 10) return '7';
  if (third === 3 && fifth === 7 && seventh === 10) return 'm7';
  if (third === 3 && fifth === 6 && seventh === 10) return 'm7b5';
  if (third === 3 && fifth === 6 && seventh === 9) return 'dim7';
  if (third === 3 && fifth === 7 && seventh === 11) return 'mMaj7';
  if (third === 4 && fifth === 8 && seventh === 11) return 'maj7';
  if (third === 4 && fifth === 8 && seventh === 10) return '7';
  return identifyTriadQuality(third, fifth);
}

function formatRomanNumeral(degreeIdx: number, triadQuality: string, seventhQuality: string): string {
  const base = MAJOR_ROMANS[degreeIdx] ?? `${degreeIdx + 1}`;
  if (triadQuality === 'minor') return `${base.toLowerCase()}${seventhQuality === 'mMaj7' ? '(maj7)' : seventhQuality === 'm7' ? '7' : ''}`;
  if (triadQuality === 'dim') {
    if (seventhQuality === 'm7b5') return `${base.toLowerCase()}ø7`;
    if (seventhQuality === 'dim7') return `${base.toLowerCase()}°7`;
    return `${base.toLowerCase()}°`;
  }
  if (triadQuality === 'aug') return `${base}+`;
  if (seventhQuality === 'maj7') return `${base}maj7`;
  if (seventhQuality === '7') return `${base}7`;
  return base;
}

function degreeFunctionLabel(scaleId: string, degreeIdx: number): string {
  if (scaleId === 'major') {
    return ['Tonic', 'Predominant', 'Tonic / Mediant', 'Subdominant', 'Dominant', 'Submediant', 'Leading-Tone'][degreeIdx] ?? 'Diatonic';
  }
  if (scaleId === 'natural-minor' || scaleId === 'harmonic-minor' || scaleId === 'melodic-minor') {
    return ['Tonic', 'Supertonic / Predominant', 'Mediant', 'Subdominant', 'Dominant', 'Submediant', 'Subtonic / Leading'][degreeIdx] ?? 'Diatonic';
  }
  return `Degree ${degreeIdx + 1}`;
}

function toSpelledRoot(rootInput: string | SpelledPitch): SpelledPitch {
  return typeof rootInput === 'string' ? parseSpelledPitch(rootInput) : rootInput;
}

/**
 * Relative minor chord (vi) derived by transposing the major root by a Major 6th (or down m3).
 * Simplifies double-accidentals or awkward double-accidental chord stacks cleanly.
 */
export function getRelativeMinorChord(rootInput: string | SpelledPitch, qualityId = 'minor'): ChordSpec {
  const root = toSpelledRoot(rootInput);
  const relPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('M6')), qualityId);
  return buildChord(relPitch, qualityId);
}

/**
 * Parallel minor chord (i) sharing the exact same tonic spelling.
 */
export function getParallelMinorChord(rootInput: string | SpelledPitch, qualityId = 'minor'): ChordSpec {
  return buildChord(toSpelledRoot(rootInput), qualityId);
}

/**
 * Tritone substitution (♭II7): prefers Diminished 5th (letter + 4 steps, e.g. G7 -> Db7, C7 -> Gb7),
 * falling back to Augmented 4th (letter + 3 steps, e.g. F7 -> B7, Bb7 -> E7, Db7 -> G7) whenever
 * d5 would yield a double-accidental root or force double-accidental chord tones (Cb7 -> Bbb, Fb7 -> Ebb).
 */
export function getTritoneSubChord(rootInput: string | SpelledPitch, qualityId = '7'): ChordSpec {
  const root = toSpelledRoot(rootInput);
  const d5Pitch = transposePitch(root, getIntervalSpec('d5'));
  if (Math.abs(d5Pitch.acc) < 2) {
    const d5Chord = buildChord(d5Pitch, qualityId);
    const hasDoubleTone = d5Chord.notes.some((n) => Math.abs(n.pitch.acc) >= 2);
    if (!hasDoubleTone) return d5Chord;
  }
  const a4Pitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('A4')), qualityId);
  return buildChord(a4Pitch, qualityId);
}

/**
 * Dominant chord (V7) built a Perfect 5th above the given root.
 */
export function getDominantOfChord(rootInput: string | SpelledPitch, qualityId = '7'): ChordSpec {
  const root = toSpelledRoot(rootInput);
  const domPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('P5')), qualityId);
  return buildChord(domPitch, qualityId);
}

/**
 * Subdominant chord (IV) built a Perfect 4th above the given root.
 */
export function getSubdominantOfChord(rootInput: string | SpelledPitch, qualityId = 'maj7'): ChordSpec {
  const root = toSpelledRoot(rootInput);
  const subPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('P4')), qualityId);
  return buildChord(subPitch, qualityId);
}

export function getDiatonicChords(rootInput: string | SpelledPitch, scaleId: string): DiatonicChordEntry[] {
  const scale = buildScale(rootInput, scaleId);
  if (scale.notes.length !== 7) {
    return [];
  }

  return scale.notes.map((note, idx) => {
    const n3 = scale.notes[(idx + 2) % 7]!;
    const n5 = scale.notes[(idx + 4) % 7]!;
    const n7 = scale.notes[(idx + 6) % 7]!;

    const i3 = mod12(n3.pitch.pc - note.pitch.pc);
    const i5 = mod12(n5.pitch.pc - note.pitch.pc);
    const i7 = mod12(n7.pitch.pc - note.pitch.pc);

    const triadQualityId = identifyTriadQuality(i3, i5);
    const seventhQualityId = identifySeventhQuality(i3, i5, i7);

    const triadChord = buildChord(note.pitch, triadQualityId);
    const seventhChord = buildChord(note.pitch, seventhQualityId);

    return {
      degreeNumber: idx + 1,
      roman: formatRomanNumeral(idx, triadQualityId, seventhQualityId),
      chordRoot: note.pitch,
      triadQualityId,
      triadSymbol: triadChord.symbolDisplay,
      triadSlug: triadChord.slug,
      seventhQualityId,
      seventhSymbol: seventhChord.symbolDisplay,
      seventhSlug: seventhChord.slug,
      functionLabel: degreeFunctionLabel(scale.definition.id, idx),
    };
  });
}

const SCALE_SEARCH_PRIORITY: Record<string, number> = {
  major: 100,
  'natural-minor': 96,
  dorian: 94,
  mixolydian: 93,
  lydian: 92,
  phrygian: 88,
  locrian: 86,
  'melodic-minor': 85,
  'lydian-dominant': 84,
  altered: 83,
  'locrian-natural-2': 82,
  'harmonic-minor': 81,
  'phrygian-dominant': 80,
  'lydian-augmented': 76,
  'mixolydian-b6': 75,
  'dorian-b2': 74,
  'dorian-sharp-4': 73,
  'half-whole-diminished': 70,
  'whole-half-diminished': 69,
  'whole-tone': 68,
  'major-pentatonic': 65,
  'minor-pentatonic': 65,
  blues: 64,
};

const CANONICAL_ROOT_ASCIIS = new Set(CANONICAL_ROOTS.map((r) => r.ascii));

function scoreScaleSpellingForChord(scale: ScaleSpec, chord: ChordSpec): number {
  const chordAsciiSet = new Set(chord.notes.map((n) => n.pitch.ascii));
  let exactMatches = 0;
  let doubleAccCount = 0;
  for (const n of scale.notes) {
    if (chordAsciiSet.has(n.pitch.ascii)) exactMatches++;
    if (Math.abs(n.pitch.acc) >= 2) doubleAccCount++;
  }
  const sameDirection = scale.preferFlats === chord.preferFlats ? 2 : 0;
  const isCanon = CANONICAL_ROOT_ASCIIS.has(scale.root.ascii) ? 1 : 0;
  return exactMatches * 10 - doubleAccCount * 12 + sameDirection + isCanon;
}

export function findScalesContainingChord(chord: ChordSpec, limit = 12): ScaleMatchForChord[] {
  const chordSet = new Set(chord.pitchClasses);
  // Group practical roots by pitch class so we pick the single best enharmonic spelling per (pc, scaleDef)
  const rootsByPc = new Map<number, string[]>();
  for (const ascii of ALL_PRACTICAL_ROOTS) {
    const pc = parseSpelledPitch(ascii).pc;
    const list = rootsByPc.get(pc) ?? [];
    list.push(ascii);
    rootsByPc.set(pc, list);
  }

  const matches: ScaleMatchForChord[] = [];

  for (let pc = 0; pc < 12; pc++) {
    const candidates = rootsByPc.get(pc) ?? [getCanonicalRootByPc(pc).ascii];
    for (const def of SCALE_DEFINITIONS) {
      let bestScale: ScaleSpec | null = null;
      let bestScore = -Infinity;

      for (const rootAscii of candidates) {
        const scale = buildScale(rootAscii, def.id);
        const scaleSet = new Set(scale.pitchClasses);
        let allPresent = true;
        for (const cpc of chordSet) {
          if (!scaleSet.has(cpc)) {
            allPresent = false;
            break;
          }
        }
        if (!allPresent) continue;

        const spScore = scoreScaleSpellingForChord(scale, chord);
        if (spScore > bestScore) {
          bestScore = spScore;
          bestScale = scale;
        }
      }

      if (!bestScale) continue;

      const degreeIdx = bestScale.pitchClasses.indexOf(chord.root.pc);
      const isTonicMatch = degreeIdx === 0;
      const degreeNumber = degreeIdx >= 0 ? degreeIdx + 1 : 1;
      const basePrio = SCALE_SEARCH_PRIORITY[def.id] ?? 60;
      const priority =
        basePrio +
        (isTonicMatch ? 40 : 0) +
        bestScore * 0.25 -
        bestScale.notes.length * 0.1;

      matches.push({
        scale: bestScale,
        degreeNumber,
        roman: degreeIdx >= 0 ? `Degree ${degreeNumber}` : 'Symmetric',
        isTonicMatch,
        priority,
      });
    }
  }

  matches.sort((a, b) => b.priority - a.priority || a.scale.fullName.localeCompare(b.scale.fullName));
  return matches.slice(0, limit);
}

function buildSimplifiedScale(pitch: SpelledPitch, scaleId: string): ScaleSpec {
  const base = simplifyPitch(pitch);
  const candidate = buildScale(base, scaleId);
  const doubles = candidate.notes.filter((n) => Math.abs(n.pitch.acc) >= 2).length;
  if (doubles === 0 || base.acc === 0) return candidate;
  const alt = buildScale(getCanonicalRootByPc(base.pc).ascii, scaleId);
  const altDoubles = alt.notes.filter((n) => Math.abs(n.pitch.acc) >= 2).length;
  return altDoubles < doubles ? alt : candidate;
}

export function getRelativeAndParallelScales(scale: ScaleSpec): RelativeScaleLinks {
  const links: RelativeScaleLinks = {};
  const id = scale.definition.id;

  if (id === 'major') {
    links.relativeMinorOrMajor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('M6')),
      'natural-minor'
    );
    links.parallelScale = buildScale(scale.root, 'natural-minor');
    links.dominantNeighbor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('P5')),
      'major'
    );
    links.subdominantNeighbor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('P4')),
      'major'
    );
  } else if (id === 'natural-minor') {
    links.relativeMinorOrMajor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('m3')),
      'major'
    );
    links.parallelScale = buildScale(scale.root, 'major');
    links.dominantNeighbor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('P5')),
      'natural-minor'
    );
    links.subdominantNeighbor = buildSimplifiedScale(
      transposePitch(scale.root, getIntervalSpec('P4')),
      'natural-minor'
    );
  } else if (scale.definition.parentId && scale.definition.modeNumber) {
    const parentDef = SCALE_DEFINITIONS.find((s) => s.id === scale.definition.parentId);
    if (parentDef) {
      const modeIntervalId = parentDef.intervalIds[scale.definition.modeNumber - 1];
      if (modeIntervalId) {
        const downId = invertIntervalId(modeIntervalId);
        const parentPitch = transposePitch(scale.root, getIntervalSpec(downId));
        links.parentMajor = buildSimplifiedScale(parentPitch, parentDef.id);
      }
    }
    const parallelTarget =
      scale.notes.some((n) => n.interval.id === 'm3') ? 'major' : 'natural-minor';
    links.parallelScale = buildScale(scale.root, parallelTarget);
  } else {
    const parallelTarget =
      scale.notes.some((n) => n.interval.id === 'm3') ? 'major' : 'natural-minor';
    links.parallelScale = buildScale(scale.root, parallelTarget);
  }

  return links;
}

export function getChordSubstitutions(chord: ChordSpec): ChordSubstitution[] {
  const subs: ChordSubstitution[] = [];
  const q = chord.quality.id;
  const root = chord.root;

  // Dominant family: tritone sub & dim7 sub
  if (['7', '9', '13', '7b9', '7#9', '7#11', '7alt', '11'].includes(q)) {
    const ttQuality = q === '7alt' || q === '7b9' || q === '7#9' ? '7#11' : '7';
    const ttChord = getTritoneSubChord(root, ttQuality);
    subs.push({
      title: 'Tritone Substitution',
      chordSymbol: ttChord.symbolDisplay,
      chordSlug: ttChord.slug,
      explanation: `Shares the exact 3rd–7th tritone guide tones with ${chord.symbolDisplay} (swapping 3rd and ♭7th) while creating a chromatic half-step bass descent to the tonic.`,
    });

    const dimPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('M3')), 'dim7');
    const dimChord = buildChord(dimPitch, 'dim7');
    subs.push({
      title: 'Upper-Structure Dim7 (Rootless 7♭9)',
      chordSymbol: dimChord.symbolDisplay,
      chordSlug: dimChord.slug,
      explanation: `Stacking ${dimChord.symbolDisplay} from the major 3rd of ${chord.root.display} yields the 3rd, 5th, ♭7th, and ♭9th of ${chord.root.display}7♭9.`,
    });
  }

  // Major tonic family
  if (['major', 'maj7', 'maj9', '6', 'add9'].includes(q)) {
    const relQ = q === 'major' ? 'minor' : 'm7';
    const relMin = getRelativeMinorChord(root, relQ);
    subs.push({
      title: 'Relative Minor (vi)',
      chordSymbol: relMin.symbolDisplay,
      chordSlug: relMin.slug,
      explanation: `Shares the upper chord tones with ${chord.symbolDisplay} and provides a gentle deceptive or reharmonized tonic color.`,
    });

    const medQ = q === 'major' ? 'minor' : 'm7';
    const medPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('M3')), medQ);
    const medMin = buildChord(medPitch, medQ);
    subs.push({
      title: 'Mediant Substitute (iii)',
      chordSymbol: medMin.symbolDisplay,
      chordSlug: medMin.slug,
      explanation: `Built on the major 3rd of ${chord.root.display}, retaining the 3rd, 5th, and 7th for a rootless major-9th color.`,
    });
  }

  // Minor family
  if (['minor', 'm7', 'm9', 'm6', 'mMaj7'].includes(q)) {
    const relMajQ = q === 'minor' ? 'major' : 'maj7';
    const relMajPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('m3')), relMajQ);
    const relMaj = buildChord(relMajPitch, relMajQ);
    subs.push({
      title: 'Relative Major (♭III)',
      chordSymbol: relMaj.symbolDisplay,
      chordSlug: relMaj.slug,
      explanation: `Shares all triad tones of ${chord.root.display} minor plus its ♭7th, brightening the harmonic floor without changing the melody fit.`,
    });

    const sub6Pitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('M6')), 'm7b5');
    const sub6 = buildChord(sub6Pitch, 'm7b5');
    subs.push({
      title: 'Rootless 9th / Half-Diminished Link',
      chordSymbol: sub6.symbolDisplay,
      chordSlug: sub6.slug,
      explanation: `${sub6.symbolDisplay} voices the 6th, root, ♭3rd, and 5th—handy when reharmonizing minor-6th shapes.`,
    });
  }

  // Half-diminished & diminished
  if (q === 'm7b5' || q === 'dim' || q === 'dim7') {
    const relMin6Pitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('m3')), 'm6');
    const relMin6 = buildChord(relMin6Pitch, 'm6');
    subs.push({
      title: 'Relative Minor 6th (iv6)',
      chordSymbol: relMin6.symbolDisplay,
      chordSlug: relMin6.slug,
      explanation: `${relMin6.symbolDisplay} contains the exact same four pitch classes as ${chord.root.display}m7♭5, reframed as a minor subdominant.`,
    });
  }

  // Suspended
  if (q === 'sus4' || q === 'sus2') {
    const quartal = getDominantOfChord(root, 'm7');
    subs.push({
      title: 'Slash-Bass Dominant (Vmin7/I)',
      chordSymbol: quartal.symbolDisplay,
      chordSlug: quartal.slug,
      explanation: `Playing ${quartal.symbolDisplay} over ${withArticle(chord.root.display)} bass creates a lush 11th/sus sound common in modern jazz and R&B.`,
    });
  }

  if (subs.length === 0) {
    const fifthUp = getDominantOfChord(root, '7');
    subs.push({
      title: 'Dominant Turnaround',
      chordSymbol: fifthUp.symbolDisplay,
      chordSlug: fifthUp.slug,
      explanation: `Creates forward momentum back into ${chord.symbolDisplay} via dominant-to-tonic resolution.`,
    });
  }

  return subs;
}

export function getChordResolutions(chord: ChordSpec): ChordResolution[] {
  const q = chord.quality.id;
  const root = chord.root;
  const targetP4Up = transposePitch(root, getIntervalSpec('P4'));

  if (['7', '9', '11', '13', '7b9', '7#9', '7#11', '7alt', 'aug'].includes(q)) {
    const majRes = buildChord(simplifyRootForChord(targetP4Up, 'maj7'), 'maj7');
    const minRes = buildChord(simplifyRootForChord(targetP4Up, 'm7'), 'm7');
    const halfDownPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('M7')), 'maj7');
    const ttRes = buildChord(halfDownPitch, 'maj7');
    const third = chord.notes.find((n) => n.interval.id === 'M3')?.pitch.display ?? '';
    const seventh = chord.notes.find((n) => n.interval.id === 'm7')?.pitch.display ?? '';
    return [
      {
        targetSymbol: majRes.symbolDisplay,
        targetSlug: majRes.slug,
        cadenceLabel: 'Authentic V7 → Imaj7',
        voiceLeadingNote:
          third && seventh
            ? `Leading tone ${third} steps up a half step to ${majRes.root.display}, while ${seventh} resolves down to the 3rd of ${majRes.symbolDisplay}.`
            : `Resolves down a fifth to ${majRes.symbolDisplay}.`,
      },
      {
        targetSymbol: minRes.symbolDisplay,
        targetSlug: minRes.slug,
        cadenceLabel: 'Minor Resolution V7 → im7',
        voiceLeadingNote: `Resolves down a fifth into ${minRes.symbolDisplay}, especially strong when ${chord.symbolDisplay} carries ♭9 or ♭13 alterations.`,
      },
      {
        targetSymbol: ttRes.symbolDisplay,
        targetSlug: ttRes.slug,
        cadenceLabel: 'Tritone-Sub Stepwise Resolution',
        voiceLeadingNote: `Moves down a half step to ${ttRes.symbolDisplay}—the bass drops chromatically while guide tones stay smooth.`,
      },
    ];
  }

  if (['m7', 'm9', 'minor'].includes(q)) {
    const domTarget = buildChord(simplifyRootForChord(targetP4Up, '7'), '7');
    const wholeDownPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('m7')), 'maj7');
    const majTarget = buildChord(wholeDownPitch, 'maj7');
    return [
      {
        targetSymbol: domTarget.symbolDisplay,
        targetSlug: domTarget.slug,
        cadenceLabel: 'ii → V Dominant Setup',
        voiceLeadingNote: `Commonly moves down a fifth to ${domTarget.symbolDisplay}, keeping the 3rd of ${chord.symbolDisplay} as the 7th of ${domTarget.symbolDisplay}.`,
      },
      {
        targetSymbol: majTarget.symbolDisplay,
        targetSlug: majTarget.slug,
        cadenceLabel: 'ii → I Direct Resolution (via V)',
        voiceLeadingNote: `Acts as the predominant gateway toward ${majTarget.symbolDisplay}.`,
      },
    ];
  }

  if (['m7b5', 'dim', 'dim7'].includes(q)) {
    const domTarget = buildChord(simplifyRootForChord(targetP4Up, '7b9'), '7b9');
    const halfUpPitch = simplifyRootForChord(transposePitch(root, getIntervalSpec('m2')), 'maj7');
    const halfStepUp = buildChord(halfUpPitch, 'maj7');
    return [
      {
        targetSymbol: domTarget.symbolDisplay,
        targetSlug: domTarget.slug,
        cadenceLabel: 'Minor iiø7 → V7♭9',
        voiceLeadingNote: `Classic minor predominant moving to ${domTarget.symbolDisplay} with minimal voice motion.`,
      },
      {
        targetSymbol: halfStepUp.symbolDisplay,
        targetSlug: halfStepUp.slug,
        cadenceLabel: 'Leading-Tone vii° → I',
        voiceLeadingNote: `Resolves up a half step into ${halfStepUp.symbolDisplay}.`,
      },
    ];
  }

  const subdom = getSubdominantOfChord(root, q === 'mMaj7' ? 'm7' : 'maj7');
  const dom = getDominantOfChord(root, '7');
  return [
    {
      targetSymbol: subdom.symbolDisplay,
      targetSlug: subdom.slug,
      cadenceLabel: 'I → IV Subdominant Departure',
      voiceLeadingNote: `Moves smoothly to the IV chord (${subdom.symbolDisplay}) to open up a phrase.`,
    },
    {
      targetSymbol: dom.symbolDisplay,
      targetSlug: dom.slug,
      cadenceLabel: 'I → V Half Cadence',
      voiceLeadingNote: `Lifts to the dominant ${dom.symbolDisplay} to build harmonic tension before returning home.`,
    },
  ];
}

export function getRelatedChords(chord: ChordSpec): ChordSpec[] {
  const sameRootQualities = ['major', 'minor', 'maj7', '7', 'm7', 'm7b5', 'maj9', '9', 'm9', '7alt', 'sus4']
    .filter((q) => q !== chord.quality.id)
    .slice(0, 4);

  const related: ChordSpec[] = sameRootQualities.map((q) => buildChord(chord.root, q));
  related.push(getDominantOfChord(chord.root, '7'));
  related.push(getSubdominantOfChord(chord.root, 'maj7'));
  related.push(getRelativeMinorChord(chord.root, 'm7'));
  return related;
}

const CIRCLE_ORDER_ROOTS: readonly string[] = [
  'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F',
];

export const CIRCLE_OF_FIFTHS: readonly CircleOfFifthsEntry[] = CIRCLE_ORDER_ROOTS.map((ascii, idx) => {
  const majorPitch = parseSpelledPitch(ascii);
  const majorCanon = getCanonicalRootByPc(majorPitch.pc);
  const relMinorPitch = transposePitch(majorPitch, getIntervalSpec('M6'));
  const relMinorCanon = getCanonicalRootByPc(relMinorPitch.pc);
  const ks = keySignatureForRoot(ascii, 'major');
  const diatonic = getDiatonicChords(ascii, 'major');

  return {
    index: idx,
    majorRootAscii: majorPitch.ascii,
    majorRootDisplay: majorPitch.display,
    majorSlug: `${majorCanon.slug}-major`,
    minorRootAscii: relMinorPitch.ascii,
    minorRootDisplay: relMinorPitch.display,
    minorSlug: `${relMinorCanon.slug}-natural-minor`,
    accidentalsLabel: ks.label,
    sharpsOrFlats: ks.count,
    diatonicMajorChordSlugs: diatonic.map((d) => d.seventhSlug),
    diatonicMajorChords: diatonic.map((d) => ({
      roman: d.roman,
      symbol: d.seventhSymbol,
      slug: d.seventhSlug,
    })),
  };
});
