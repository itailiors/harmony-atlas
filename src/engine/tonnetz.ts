import { formatPcDisplay, getCanonicalRootByPc, mod12 } from './pitch';

export interface TonnetzNode {
  id: string;
  q: number; // +q = +7 semitones (Perfect 5th)
  r: number; // +r = +4 semitones (Major 3rd)
  pc: number;
  x: number;
  y: number;
  label: string;
}

export interface TonnetzEdge {
  aId: string;
  bId: string;
  interval: 'P5' | 'M3' | 'm3';
}

export interface TonnetzTriangle {
  id: string;
  q: number;
  r: number;
  quality: 'major' | 'minor';
  rootPc: number;
  symbol: string;
  chordSlug: string;
  nodeIds: readonly [string, string, string];
  pcs: readonly [number, number, number];
  cx: number;
  cy: number;
}

export interface TonnetzGrid {
  width: number;
  height: number;
  nodes: readonly TonnetzNode[];
  nodeById: ReadonlyMap<string, TonnetzNode>;
  edges: readonly TonnetzEdge[];
  triangles: readonly TonnetzTriangle[];
  triangleById: ReadonlyMap<string, TonnetzTriangle>;
}

export type NeoRiemannianOp = 'P' | 'R' | 'L';

export function tonnetzPc(q: number, r: number): number {
  return mod12(q * 7 + r * 4);
}

export function buildTonnetzGrid(opts?: {
  qMin?: number;
  qMax?: number;
  rMin?: number;
  rMax?: number;
  dx?: number;
  dy?: number;
  width?: number;
  height?: number;
  preferFlats?: boolean;
}): TonnetzGrid {
  const qMin = opts?.qMin ?? -4;
  const qMax = opts?.qMax ?? 4;
  const rMin = opts?.rMin ?? -2;
  const rMax = opts?.rMax ?? 2;
  const dx = opts?.dx ?? 68;
  const dy = opts?.dy ?? 58;
  const width = opts?.width ?? 640;
  const height = opts?.height ?? 320;
  const ox = width / 2;
  const oy = height / 2;
  const preferFlats = opts?.preferFlats ?? true;

  const nodes: TonnetzNode[] = [];
  const nodeById = new Map<string, TonnetzNode>();

  for (let r = rMin; r <= rMax; r++) {
    for (let q = qMin; q <= qMax; q++) {
      const id = `${q},${r}`;
      const pc = tonnetzPc(q, r);
      const x = Math.round((ox + (q + r * 0.5) * dx) * 10) / 10;
      const y = Math.round((oy - r * dy) * 10) / 10;
      if (x < 24 || x > width - 24 || y < 22 || y > height - 22) continue;

      const node: TonnetzNode = {
        id,
        q,
        r,
        pc,
        x,
        y,
        label: formatPcDisplay(pc, preferFlats),
      };
      nodes.push(node);
      nodeById.set(id, node);
    }
  }

  const edges: TonnetzEdge[] = [];
  const triangles: TonnetzTriangle[] = [];
  const triangleById = new Map<string, TonnetzTriangle>();

  for (const n of nodes) {
    const right = nodeById.get(`${n.q + 1},${n.r}`);
    const upLeft = nodeById.get(`${n.q},${n.r + 1}`);
    const downRight = nodeById.get(`${n.q + 1},${n.r - 1}`);
    const upRight = nodeById.get(`${n.q + 1},${n.r + 1}`);

    if (right) edges.push({ aId: n.id, bId: right.id, interval: 'P5' });
    if (upLeft) edges.push({ aId: n.id, bId: upLeft.id, interval: 'M3' });
    if (downRight) edges.push({ aId: n.id, bId: downRight.id, interval: 'm3' });

    // Upward Major triad: (q,r) root, (q+1,r) 5th, (q,r+1) M3
    if (right && upLeft) {
      const canon = getCanonicalRootByPc(n.pc);
      const tri: TonnetzTriangle = {
        id: `U:${n.q},${n.r}`,
        q: n.q,
        r: n.r,
        quality: 'major',
        rootPc: n.pc,
        symbol: formatPcDisplay(n.pc, preferFlats),
        chordSlug: `${canon.slug}-major`,
        nodeIds: [n.id, right.id, upLeft.id],
        pcs: [n.pc, right.pc, upLeft.pc],
        cx: (n.x + right.x + upLeft.x) / 3,
        cy: (n.y + right.y + upLeft.y) / 3,
      };
      triangles.push(tri);
      triangleById.set(tri.id, tri);
    }

    // Downward Minor triad: upLeft (q,r+1) = root, right (q+1,r) = m3, upRight (q+1,r+1) = 5th
    // Check pcs: upLeft = 7q+4r+4; right = 7q+7+4r (+3 from upLeft = m3!); upRight = 7q+7+4r+4 (+7 from upLeft = P5!)
    if (right && upLeft && upRight) {
      const canon = getCanonicalRootByPc(upLeft.pc);
      const tri: TonnetzTriangle = {
        id: `D:${n.q},${n.r}`,
        q: n.q,
        r: n.r,
        quality: 'minor',
        rootPc: upLeft.pc,
        symbol: `${formatPcDisplay(upLeft.pc, preferFlats)}m`,
        chordSlug: `${canon.slug}-minor`,
        nodeIds: [upLeft.id, right.id, upRight.id],
        pcs: [upLeft.pc, right.pc, upRight.pc],
        cx: (upLeft.x + right.x + upRight.x) / 3,
        cy: (upLeft.y + right.y + upRight.y) / 3,
      };
      triangles.push(tri);
      triangleById.set(tri.id, tri);
    }
  }

  return { width, height, nodes, nodeById, edges, triangles, triangleById };
}

/**
 * Exact Neo-Riemannian P / R / L involution on a Tonnetz triangle.
 * - Major U:(q,r) has vertices (q,r)[1], (q+1,r)[5], (q,r+1)[3].
 *   - P keeps root+5th edge [(q,r),(q+1,r)] -> flips down to D:(q,r-1) = root minor
 *   - R keeps 3rd+5th edge? No: relative minor shares root+3rd [(q,r),(q,r+1)] -> flips left to D:(q-1,r) = vi minor
 *   - L keeps 3rd+5th edge [(q+1,r),(q,r+1)] -> flips up-right to D:(q,r) = iii minor
 * - Minor D:(q,r) has vertices (q,r+1)[1], (q+1,r)[b3], (q+1,r+1)[5].
 *   - P keeps root+5th edge [(q,r+1),(q+1,r+1)] -> flips up to U:(q,r+1) = root major
 *   - R keeps b3+5th edge [(q+1,r),(q+1,r+1)] -> flips right to U:(q+1,r) = bIII major
 *   - L keeps root+b3 edge [(q,r+1),(q+1,r)] -> flips down-left to U:(q,r) = bVI major
 */
export function applyNeoRiemannianOp(
  grid: TonnetzGrid,
  tri: TonnetzTriangle,
  op: NeoRiemannianOp
): TonnetzTriangle | null {
  let targetId: string;
  if (tri.quality === 'major') {
    if (op === 'P') targetId = `D:${tri.q},${tri.r - 1}`;
    else if (op === 'R') targetId = `D:${tri.q - 1},${tri.r}`;
    else targetId = `D:${tri.q},${tri.r}`;
  } else {
    if (op === 'P') targetId = `U:${tri.q},${tri.r + 1}`;
    else if (op === 'R') targetId = `U:${tri.q + 1},${tri.r}`;
    else targetId = `U:${tri.q},${tri.r}`;
  }
  return grid.triangleById.get(targetId) ?? null;
}

export function placeChordOnTonnetz(
  grid: TonnetzGrid,
  pcs: readonly number[],
  rootPc: number,
  triadMatch: 'major' | 'minor' | 'dim' | 'aug' | 'sus'
): {
  triangle: TonnetzTriangle | null;
  activeNodeIds: string[];
  extraNodeIds: string[];
} {
  const cx = grid.width / 2;
  const cy = grid.height / 2;

  let chosenTri: TonnetzTriangle | null = null;
  if (triadMatch === 'major' || triadMatch === 'minor') {
    const matches = grid.triangles.filter(
      (t) => t.quality === triadMatch && t.rootPc === mod12(rootPc)
    );
    if (matches.length > 0) {
      matches.sort((a, b) => Math.hypot(a.cx - cx, a.cy - cy) - Math.hypot(b.cx - cx, b.cy - cy));
      chosenTri = matches[0]!;
    }
  }

  const refX = chosenTri ? chosenTri.cx : cx;
  const refY = chosenTri ? chosenTri.cy : cy;
  const activeNodeIds: string[] = [];
  const extraNodeIds: string[] = [];
  const coveredPcs = new Set<number>();

  if (chosenTri) {
    for (let i = 0; i < chosenTri.nodeIds.length; i++) {
      const nid = chosenTri.nodeIds[i]!;
      const npc = chosenTri.pcs[i]!;
      if (pcs.includes(npc)) {
        activeNodeIds.push(nid);
        coveredPcs.add(npc);
      }
    }
  }

  for (const pc of pcs) {
    if (coveredPcs.has(mod12(pc))) continue;
    const candidates = grid.nodes.filter((n) => n.pc === mod12(pc));
    if (candidates.length === 0) continue;
    candidates.sort(
      (a, b) => Math.hypot(a.x - refX, a.y - refY) - Math.hypot(b.x - refX, b.y - refY)
    );
    const best = candidates[0]!;
    activeNodeIds.push(best.id);
    extraNodeIds.push(best.id);
    coveredPcs.add(mod12(pc));
  }

  return { triangle: chosenTri, activeNodeIds, extraNodeIds };
}
