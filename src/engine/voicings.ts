import { buildChord, type ChordSpec } from './chords';
import { getIntervalSpec, transposePitch } from './intervals';
import { formatMidiNoteDisplay, midiToPitchClass, mod12, octaveForSpelledMidi, type SpelledPitch } from './pitch';
import type { ScaleSpec } from './scales';

export interface VoicingNote {
  midi: number;
  pc: number;
  label: string;
  degree: string;
  role: string;
}

export interface ChordVoicing {
  id: string;
  name: string;
  subtitle: string;
  midis: readonly number[];
  notes: readonly VoicingNote[];
  tip: string;
}

/**
 * Places a sequence of pitch classes monotonically ascending starting near `startMidi`.
 */
function stackAscending(pcs: readonly number[], startMidi: number): number[] {
  const out: number[] = [];
  let cursor = startMidi - 1;
  for (const pc of pcs) {
    let candidate = Math.floor(cursor / 12) * 12 + mod12(pc);
    while (candidate <= cursor) {
      candidate += 12;
    }
    out.push(candidate);
    cursor = candidate;
  }
  return out;
}

function makeVoicingNotes(
  chord: ChordSpec,
  midis: readonly number[],
  overrideDegrees?: readonly string[],
  extraPitchByPc?: ReadonlyMap<number, SpelledPitch>
): VoicingNote[] {
  return midis.map((midi, idx) => {
    const pc = midiToPitchClass(midi);
    const match = chord.notes.find((n) => n.pitch.pc === pc);
    const pitch = match?.pitch ?? extraPitchByPc?.get(pc);
    const oct = pitch ? octaveForSpelledMidi(midi, pitch) : Math.floor(midi / 12) - 1;
    const label = pitch ? `${pitch.display}${oct}` : formatMidiNoteDisplay(midi, chord.preferFlats);
    return {
      midi,
      pc,
      label,
      degree: overrideDegrees?.[idx] ?? match?.degree ?? '',
      role: match?.role ?? 'tension',
    };
  });
}

function buildRootPositionMidis(chord: ChordSpec): number[] {
  const rootPc = chord.root.pc;
  const startMidi = rootPc >= 7 ? 48 + rootPc - 12 : 48 + rootPc; // keep bass around C3..F#3
  const base = Math.max(46, Math.min(58, startMidi));
  const pcs = chord.notes.map((n) => n.pitch.pc);
  return stackAscending(pcs, base);
}

function buildSpreadMidis(rootMidis: readonly number[]): number[] {
  if (rootMidis.length === 3) {
    // Open triad: root, 5th, 3rd+12
    return [rootMidis[0]!, rootMidis[2]!, rootMidis[1]! + 12];
  }
  // Drop-2 on 4+ voices: drop second-highest voice an octave
  const copy = [...rootMidis];
  const dropIdx = copy.length - 2;
  if (dropIdx >= 0) {
    copy[dropIdx] = copy[dropIdx]! - 12;
  }
  return copy.sort((a, b) => a - b);
}

function pickRootlessAAndB(chord: ChordSpec): {
  aPcs: number[];
  aDeg: string[];
  bPcs: number[];
  bDeg: string[];
  extraPitchByPc: Map<number, SpelledPitch>;
} | null {
  const byIv = new Map<string, { pc: number; deg: string }>();
  for (const n of chord.notes) {
    byIv.set(n.interval.id, { pc: n.pitch.pc, deg: n.degree });
  }
  const third = byIv.get('M3') ?? byIv.get('m3');
  const seventh = byIv.get('M7') ?? byIv.get('m7') ?? byIv.get('d7');
  if (!third || !seventh) return null;

  const fifthOr13 =
    byIv.get('13') ??
    byIv.get('b13') ??
    byIv.get('P5') ??
    byIv.get('d5') ??
    byIv.get('A5');

  const extraPitchByPc = new Map<number, SpelledPitch>();

  // Pick 9th or add natural 9th as color tone for 7th chords via exact letter transposition
  let ninth = byIv.get('9') ?? byIv.get('b9') ?? byIv.get('#9');
  if (!ninth) {
    const nat9Pitch = transposePitch(chord.root, getIntervalSpec('9'));
    extraPitchByPc.set(nat9Pitch.pc, nat9Pitch);
    ninth = {
      pc: nat9Pitch.pc,
      deg: '9',
    };
  }

  // Handle chord-specific classic Bill Evans shapes
  if (!fifthOr13) return null;

  // A-Form: 3 - 5/13 - 7 - 9
  const aList = [third, fifthOr13, seventh, ninth];
  // B-Form: 7 - 9 - 3 - 5/13
  const bList = [seventh, ninth, third, fifthOr13];

  // Deduplicate if any pitch class repeats (e.g. dim7 where d7 == M6)
  const dedupe = (list: Array<{ pc: number; deg: string }>) => {
    const seen = new Set<number>();
    const pcs: number[] = [];
    const deg: string[] = [];
    for (const item of list) {
      if (!seen.has(item.pc)) {
        seen.add(item.pc);
        pcs.push(item.pc);
        deg.push(item.deg);
      }
    }
    return { pcs, deg };
  };

  const a = dedupe(aList);
  const b = dedupe(bList);
  return { aPcs: a.pcs, aDeg: a.deg, bPcs: b.pcs, bDeg: b.deg, extraPitchByPc };
}

export function buildChordVoicings(chord: ChordSpec): readonly ChordVoicing[] {
  const rootMidis = buildRootPositionMidis(chord);
  const rootVoicing: ChordVoicing = {
    id: 'root',
    name: 'Root Position',
    subtitle: 'Stacked from the root',
    midis: rootMidis,
    notes: makeVoicingNotes(chord, rootMidis),
    tip: 'Play the root cleanly on the bottom so every upper interval is easy to hear.',
  };

  // First inversion (move bottom voice up an octave or rotate pcs)
  const pcs = chord.notes.map((n) => n.pitch.pc);
  const inv1Pcs = [...pcs.slice(1), pcs[0]!];
  const inv1Midis = stackAscending(inv1Pcs, 52);

  const hasSeventh = chord.notes.some((n) => ['M7', 'm7', 'd7'].includes(n.interval.id));
  const rootless = hasSeventh ? pickRootlessAAndB(chord) : null;

  if (rootless) {
    // Shell + Tension or 1st Inversion
    const shellIds = ['P1', 'M3', 'm3', 'M7', 'm7', 'd7', '9', 'b9', '#9', '#11', '13', 'b13'];
    const shellNotes = chord.notes.filter((n) => shellIds.includes(n.interval.id)).slice(0, 4);
    const shellMidis = stackAscending(
      shellNotes.map((n) => n.pitch.pc),
      48 + (chord.root.pc >= 7 ? chord.root.pc - 12 : chord.root.pc)
    );

    const aStart = 52 + ((rootless.aPcs[0]! - 4 + 12) % 12) % 12;
    const aMidis = stackAscending(rootless.aPcs, Math.min(60, Math.max(50, aStart)));

    const bStart = 51 + ((rootless.bPcs[0]! - 3 + 12) % 12) % 12;
    const bMidis = stackAscending(rootless.bPcs, Math.min(60, Math.max(49, bStart)));

    return [
      rootVoicing,
      {
        id: 'shell',
        name: 'Shell / Open Voicing',
        subtitle: 'Root + 3rd & 7th guide tones',
        midis: shellMidis.length >= 3 ? shellMidis : inv1Midis,
        notes: makeVoicingNotes(chord, shellMidis.length >= 3 ? shellMidis : inv1Midis),
        tip: 'Omits the 5th to leave space for bass movement and clear upper extensions.',
      },
      {
        id: 'rootless-a',
        name: 'Rootless A-Form',
        subtitle: '3rd on bottom (3–5/13–7–9)',
        midis: aMidis,
        notes: makeVoicingNotes(chord, aMidis, rootless.aDeg, rootless.extraPitchByPc),
        tip: 'Left-hand comping shape assuming a bassist plays the root; puts the 3rd at the bottom.',
      },
      {
        id: 'rootless-b',
        name: 'Rootless B-Form',
        subtitle: '7th on bottom (7–9–3–5/13)',
        midis: bMidis,
        notes: makeVoicingNotes(chord, bMidis, rootless.bDeg, rootless.extraPitchByPc),
        tip: 'Pairs with A-Form across ii–V–I progressions so your left hand moves mostly by step.',
      },
    ];
  }

  // Triads, sus, add9, 6ths
  const inv2Pcs = pcs.length >= 3 ? [...pcs.slice(2), ...pcs.slice(0, 2)] : inv1Pcs;
  const inv2Midis = stackAscending(inv2Pcs, 52);
  const spreadMidis = buildSpreadMidis(rootMidis);

  return [
    rootVoicing,
    {
      id: 'inv-1',
      name: '1st Inversion',
      subtitle: '3rd or 2nd/4th in the bass',
      midis: inv1Midis,
      notes: makeVoicingNotes(chord, inv1Midis),
      tip: 'Smooths bass lines and softens the attack compared with root position.',
    },
    {
      id: 'inv-2',
      name: '2nd Inversion',
      subtitle: '5th on the bottom',
      midis: inv2Midis,
      notes: makeVoicingNotes(chord, inv2Midis),
      tip: 'Places the 5th on the bottom—useful for pedal points and stepwise upper melodies.',
    },
    {
      id: 'open',
      name: 'Open / Drop-2 Spread',
      subtitle: 'Wide studio & pad spacing',
      midis: spreadMidis,
      notes: makeVoicingNotes(chord, spreadMidis),
      tip: 'Separates the inner voices across an octave-plus span for rich acoustic piano or pad warmth.',
    },
  ];
}

export function buildScaleMidiNotes(scale: ScaleSpec, startOctave = 4): number[] {
  const startPc = scale.notes[0]!.pitch.pc;
  const startMidi = (startOctave + 1) * 12 + (startPc >= 8 ? startPc - 12 : startPc);
  const midis = stackAscending(
    scale.notes.map((n) => n.pitch.pc),
    startMidi
  );
  // Add top octave tonic
  midis.push(midis[0]! + 12);
  return midis;
}

export function buildChordPreviewMidis(root: SpelledPitch, qualityId: string): number[] {
  const chord = buildChord(root, qualityId);
  return buildChordVoicings(chord)[0]!.midis.slice();
}
