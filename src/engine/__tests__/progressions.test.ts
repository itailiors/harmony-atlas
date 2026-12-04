import { describe, expect, it } from 'vitest';
import {
  applyNeoRiemannianOp,
  buildTonnetzGrid,
  PROGRESSIONS,
  transposeProgression,
} from '../index';

describe('Progressions transposition & Tonnetz operations', () => {
  it('defines 16 progressions and transposes ii-V-I across sharp and flat keys', () => {
    expect(PROGRESSIONS.length).toBe(16);

    const inC = transposeProgression('ii-v-i', 'C');
    expect(inC.bars.map((b) => b.chord.symbolAscii)).toEqual(['Dm7', 'G7', 'Cmaj7']);

    const inFSharp = transposeProgression('ii-v-i', 'F#');
    expect(inFSharp.bars.map((b) => b.chord.symbolAscii)).toEqual(['G#m7', 'C#7', 'F#maj7']);

    const inDb = transposeProgression('ii-v-i', 'Db');
    expect(inDb.bars.map((b) => b.chord.symbolAscii)).toEqual(['Ebm7', 'Ab7', 'Dbmaj7']);
  });

  it('executes exact Neo-Riemannian P, R, L involutions on the Tonnetz', () => {
    const grid = buildTonnetzGrid();
    const cMajor = grid.triangleById.get('U:0,0');
    expect(cMajor).toBeDefined();
    expect(cMajor?.symbol).toBe('C');
    expect(cMajor?.quality).toBe('major');

    const cMinor = applyNeoRiemannianOp(grid, cMajor!, 'P');
    expect(cMinor?.symbol).toBe('Cm');
    expect(applyNeoRiemannianOp(grid, cMinor!, 'P')?.id).toBe(cMajor!.id);

    const aMinor = applyNeoRiemannianOp(grid, cMajor!, 'R');
    expect(aMinor?.symbol).toBe('Am');
    expect(applyNeoRiemannianOp(grid, aMinor!, 'R')?.id).toBe(cMajor!.id);

    const eMinor = applyNeoRiemannianOp(grid, cMajor!, 'L');
    expect(eMinor?.symbol).toBe('Em');
    expect(applyNeoRiemannianOp(grid, eMinor!, 'L')?.id).toBe(cMajor!.id);
  });
});
