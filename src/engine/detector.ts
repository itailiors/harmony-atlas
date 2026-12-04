import { buildChord, CHORD_QUALITIES } from './chords';
import { describeSpelledInterval } from './intervals';
import { formatPcDisplay, getCanonicalRootByPc, midiToPitchClass, mod12 } from './pitch';

export interface DetectedChordCandidate {
  symbol: string;
  rootName: string;
  rootPc: number;
  bassName: string;
  bassPc: number;
  qualityId: string | null;
  qualityLabel: string;
  voicingHint?: string;
  chordSlug?: string;
  pitchClasses: readonly number[];
  score: number;
}

export interface ChordDetectionResult {
  primary: DetectedChordCandidate;
  alternates: readonly DetectedChordCandidate[];
  bassMidi: number;
  pitchClasses: readonly number[];
}

interface DetectorTemplate {
  qualityId: string | null;
  suffix: string;
  label: string;
  required: readonly number[];
  optional: readonly number[];
  priority: number;
}

const TEMPLATES: readonly DetectorTemplate[] = [
  { qualityId: '13', suffix: '13', label: 'Dominant 13th', required: [4, 10, 9], optional: [7, 2], priority: 95 },
  { qualityId: 'maj9', suffix: 'maj9', label: 'Major 9th', required: [4, 11, 2], optional: [7], priority: 93 },
  { qualityId: 'm9', suffix: 'm9', label: 'Minor 9th', required: [3, 10, 2], optional: [7], priority: 93 },
  { qualityId: '9', suffix: '9', label: 'Dominant 9th', required: [4, 10, 2], optional: [7], priority: 91 },
  { qualityId: '11', suffix: '11', label: 'Dominant 11th', required: [5, 10, 2], optional: [7, 4], priority: 90 },
  { qualityId: '7#11', suffix: '7♯11', label: 'Lydian Dominant 7♯11', required: [4, 10, 6], optional: [7, 2, 9], priority: 92 },
  { qualityId: '7b9', suffix: '7♭9', label: 'Dominant 7♭9', required: [4, 10, 1], optional: [7], priority: 91 },
  { qualityId: '7#9', suffix: '7♯9', label: 'Dominant 7♯9', required: [4, 10, 3], optional: [7], priority: 91 },
  { qualityId: '7alt', suffix: '7alt', label: 'Altered Dominant', required: [4, 10], optional: [1, 3, 6, 8], priority: 84 },
  { qualityId: 'add9', suffix: 'add9', label: 'Major add9', required: [4, 7, 2], optional: [], priority: 82 },
  { qualityId: 'maj7', suffix: 'maj7', label: 'Major 7th', required: [4, 11], optional: [7], priority: 88 },
  { qualityId: 'mMaj7', suffix: 'm(maj7)', label: 'Minor Major 7th', required: [3, 11], optional: [7, 2], priority: 87 },
  { qualityId: 'm7', suffix: 'm7', label: 'Minor 7th', required: [3, 10], optional: [7], priority: 88 },
  { qualityId: '7', suffix: '7', label: 'Dominant 7th', required: [4, 10], optional: [7], priority: 87 },
  { qualityId: 'm7b5', suffix: 'm7♭5', label: 'Half-Diminished 7th', required: [3, 6, 10], optional: [], priority: 89 },
  { qualityId: 'dim7', suffix: 'dim7', label: 'Diminished 7th', required: [3, 6, 9], optional: [], priority: 88 },
  { qualityId: '6', suffix: '6', label: 'Major 6th', required: [4, 9], optional: [7], priority: 81 },
  { qualityId: 'm6', suffix: 'm6', label: 'Minor 6th', required: [3, 9], optional: [7], priority: 81 },
  { qualityId: 'major', suffix: '', label: 'Major Triad', required: [4, 7], optional: [], priority: 78 },
  { qualityId: 'minor', suffix: 'm', label: 'Minor Triad', required: [3, 7], optional: [], priority: 78 },
  { qualityId: 'dim', suffix: 'dim', label: 'Diminished Triad', required: [3, 6], optional: [], priority: 76 },
  { qualityId: 'aug', suffix: 'aug', label: 'Augmented Triad', required: [4, 8], optional: [], priority: 76 },
  { qualityId: 'sus4', suffix: 'sus4', label: 'Suspended 4th', required: [5, 7], optional: [], priority: 74 },
  { qualityId: 'sus2', suffix: 'sus2', label: 'Suspended 2nd', required: [2, 7], optional: [], priority: 74 },
];

interface RootlessTemplate {
  qualityId: string;
  suffix: string;
  label: string;
  intervals: readonly number[];
  priority: number;
}

const ROOTLESS_TEMPLATES: readonly RootlessTemplate[] = [
  // G13 rootless: [B, E, F, A] -> 4, 9, 10, 2 (or without 13: G9 [B, D, F, A] -> 4, 7, 10, 2)
  { qualityId: '13', suffix: '13', label: 'Dominant 13th', intervals: [4, 9, 10, 2], priority: 112 },
  { qualityId: 'm9', suffix: 'm9', label: 'Minor 9th', intervals: [3, 7, 10, 2], priority: 105 },
  { qualityId: 'maj9', suffix: 'maj9', label: 'Major 9th', intervals: [4, 7, 11, 2], priority: 104 },
  { qualityId: '9', suffix: '9', label: 'Dominant 9th', intervals: [4, 7, 10, 2], priority: 103 },
  { qualityId: '7alt', suffix: '7alt', label: 'Altered Dominant', intervals: [4, 8, 10, 1], priority: 106 },
  { qualityId: '7alt', suffix: '7alt', label: 'Altered Dominant', intervals: [4, 8, 10, 3], priority: 106 },
  { qualityId: '7b9', suffix: '7♭9', label: 'Dominant 7♭9', intervals: [4, 7, 10, 1], priority: 102 },
];

function slugForQuality(rootPc: number, qualityId: string | null): string | undefined {
  if (!qualityId) return undefined;
  const spec = CHORD_QUALITIES.find((q) => q.id === qualityId);
  if (!spec) return undefined;
  return `${getCanonicalRootByPc(rootPc).slug}-${spec.slug}`;
}

export function detectChord(
  midiNotes: readonly number[],
  preferFlats = true
): ChordDetectionResult | null {
  if (midiNotes.length === 0) return null;

  const sorted = [...midiNotes].sort((a, b) => a - b);
  const bassMidi = sorted[0]!;
  const bassPc = midiToPitchClass(bassMidi);
  const bassName = formatPcDisplay(bassPc, preferFlats);
  const uniquePcs = [...new Set(sorted.map(midiToPitchClass))];

  if (uniquePcs.length === 1) {
    const canon = getCanonicalRootByPc(bassPc);
    return {
      primary: {
        symbol: bassName,
        rootName: bassName,
        rootPc: bassPc,
        bassName,
        bassPc,
        qualityId: null,
        qualityLabel: 'Single Note / Unison',
        chordSlug: `${canon.slug}-major`,
        pitchClasses: uniquePcs,
        score: 100,
      },
      alternates: [],
      bassMidi,
      pitchClasses: uniquePcs,
    };
  }

  if (uniquePcs.length === 2) {
    const lowChord = buildChord(getCanonicalRootByPc(bassPc).ascii, 'major');
    const highPc = uniquePcs[1]!;
    const highName = formatPcDisplay(highPc, preferFlats);
    const iv = describeSpelledInterval(
      lowChord.root,
      buildChord(getCanonicalRootByPc(highPc).ascii, 'major').root
    );
    return {
      primary: {
        symbol: `${bassName} + ${highName}`,
        rootName: bassName,
        rootPc: bassPc,
        bassName,
        bassPc,
        qualityId: null,
        qualityLabel: iv.name,
        voicingHint: `${iv.symbol} (${mod12(highPc - bassPc)} st)`,
        pitchClasses: uniquePcs,
        score: 90,
      },
      alternates: [],
      bassMidi,
      pitchClasses: uniquePcs,
    };
  }

  const candidates: DetectedChordCandidate[] = [];

  // 1. Rooted + slash inversion evaluation
  for (const rootPc of uniquePcs) {
    const intervals = new Set<number>();
    for (const pc of uniquePcs) {
      const iv = mod12(pc - rootPc);
      if (iv !== 0) intervals.add(iv);
    }

    for (const tmpl of TEMPLATES) {
      if (!tmpl.required.every((r) => intervals.has(r))) continue;
      const allowed = new Set([...tmpl.required, ...tmpl.optional]);
      let valid = true;
      for (const iv of intervals) {
        if (!allowed.has(iv)) {
          valid = false;
          break;
        }
      }
      if (!valid) continue;

      if (tmpl.qualityId === '7alt') {
        const hasAlt = [1, 3, 6, 8].some((a) => intervals.has(a));
        if (!hasAlt) continue;
      }

      const isRootInBass = rootPc === bassPc;
      const bassInterval = mod12(bassPc - rootPc);
      const isThirdInBass = bassInterval === 3 || bassInterval === 4;
      const score =
        tmpl.priority +
        tmpl.required.length * 2 +
        (isRootInBass ? 24 : isThirdInBass ? 20 : 8);

      const rootName = formatPcDisplay(rootPc, preferFlats);
      const symbol = isRootInBass
        ? `${rootName}${tmpl.suffix}`
        : `${rootName}${tmpl.suffix}/${bassName}`;

      candidates.push({
        symbol,
        rootName,
        rootPc,
        bassName,
        bassPc,
        qualityId: tmpl.qualityId,
        qualityLabel: tmpl.label,
        voicingHint: isRootInBass ? undefined : 'Inversion / Slash',
        chordSlug: slugForQuality(rootPc, tmpl.qualityId),
        pitchClasses: [...uniquePcs].sort((a, b) => mod12(a - rootPc) - mod12(b - rootPc)),
        score,
      });
    }
  }

  // 2. Rootless jazz A/B-form evaluation
  for (let rootPc = 0; rootPc < 12; rootPc++) {
    if (uniquePcs.includes(rootPc)) continue;
    const intervals = new Set(uniquePcs.map((pc) => mod12(pc - rootPc)));
    for (const rt of ROOTLESS_TEMPLATES) {
      if (intervals.size !== rt.intervals.length) continue;
      if (!rt.intervals.every((iv) => intervals.has(iv))) continue;

      const bassIv = mod12(bassPc - rootPc);
      const formHint =
        bassIv === 3 || bassIv === 4
          ? 'Rootless A-Form'
          : bassIv === 10 || bassIv === 11
            ? 'Rootless B-Form'
            : 'Rootless Voicing';

      const rootName = formatPcDisplay(rootPc, preferFlats);
      const formBonus = bassIv === 3 || bassIv === 4 || bassIv === 10 || bassIv === 11 ? 8 : 0;

      candidates.push({
        symbol: `${rootName}${rt.suffix}`,
        rootName,
        rootPc,
        bassName,
        bassPc,
        qualityId: rt.qualityId,
        qualityLabel: rt.label,
        voicingHint: formHint,
        chordSlug: slugForQuality(rootPc, rt.qualityId),
        pitchClasses: [...uniquePcs].sort((a, b) => mod12(a - rootPc) - mod12(b - rootPc)),
        score: rt.priority + formBonus,
      });
    }
  }

  if (candidates.length === 0) {
    return {
      primary: {
        symbol: uniquePcs.map((pc) => formatPcDisplay(pc, preferFlats)).slice(0, 4).join(' · '),
        rootName: bassName,
        rootPc: bassPc,
        bassName,
        bassPc,
        qualityId: null,
        qualityLabel: `${uniquePcs.length}-Note Voicing`,
        pitchClasses: uniquePcs,
        score: 10,
      },
      alternates: [],
      bassMidi,
      pitchClasses: uniquePcs,
    };
  }

  candidates.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const uniqueCandidates: DetectedChordCandidate[] = [];
  for (const c of candidates) {
    const key = `${c.symbol}|${c.voicingHint ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueCandidates.push(c);
  }

  return {
    primary: uniqueCandidates[0]!,
    alternates: uniqueCandidates.slice(1, 4),
    bassMidi,
    pitchClasses: uniquePcs,
  };
}
