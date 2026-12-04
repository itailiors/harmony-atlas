import { describe, expect, it } from 'vitest';
import { detectChord } from '../index';

describe('Chord detector (MIDI play-along)', () => {
  it('detects root-position triads, 7ths, and altered chords', () => {
    expect(detectChord([60, 64, 67])?.primary.symbol).toBe('C');
    expect(detectChord([62, 65, 69, 72])?.primary.symbol).toBe('Dm7');
    expect(detectChord([60, 64, 67, 71])?.primary.symbol).toBe('Cmaj7');
    expect(detectChord([55, 59, 62, 65])?.primary.symbol).toBe('G7');
    expect(detectChord([55, 59, 65, 68, 75])?.primary.symbol).toBe('G7alt');
  });

  it('detects slash inversions accurately', () => {
    const firstInv = detectChord([64, 67, 71, 72]); // E G B C -> Cmaj7/E
    expect(firstInv?.primary.symbol).toBe('Cmaj7/E');
    expect(firstInv?.primary.voicingHint).toBe('Inversion / Slash');

    const secondInv = detectChord([67, 72, 76]); // G C E -> C/G
    expect(secondInv?.primary.symbol).toBe('C/G');
  });

  it('detects jazz rootless A-form and B-form voicings', () => {
    // G13 rootless A-form: [B3, E4, F4, A4] -> MIDI [59, 64, 65, 69]
    const g13A = detectChord([59, 64, 65, 69]);
    expect(g13A?.primary.symbol).toBe('G13');
    expect(g13A?.primary.voicingHint).toBe('Rootless A-Form');

    // G13 rootless B-form: [F3, A3, B3, E4] -> MIDI [53, 57, 59, 64]
    const g13B = detectChord([53, 57, 59, 64]);
    expect(g13B?.primary.symbol).toBe('G13');
    expect(g13B?.primary.voicingHint).toBe('Rootless B-Form');

    // Dm9 rootless A-form [F3, A3, C4, E4] -> [53, 57, 60, 64]: Fmaj7 primary OR Dm9 Rootless
    const fOrDm9 = detectChord([53, 57, 60, 64]);
    const symbols = [fOrDm9?.primary.symbol, ...(fOrDm9?.alternates.map((a) => a.symbol) ?? [])];
    expect(symbols).toContain('Dm9');

    // Cmaj9 rootless A-form [E3, G3, B3, D4] -> [52, 55, 59, 62]: Em7 primary OR Cmaj9 Rootless
    const eOrCmaj9 = detectChord([52, 55, 59, 62]);
    const eSymbols = [eOrCmaj9?.primary.symbol, ...(eOrCmaj9?.alternates.map((a) => a.symbol) ?? [])];
    expect(eSymbols).toContain('Cmaj9');
  });

  it('handles single notes and two-note intervals', () => {
    expect(detectChord([60])?.primary.symbol).toBe('C');
    const p5 = detectChord([60, 67]);
    expect(p5?.primary.qualityLabel).toBe('Perfect 5th');
  });
});
