import {
  buildTonnetzGrid,
  CIRCLE_OF_FIFTHS,
  formatPcDisplay,
  mod12,
  placeChordOnTonnetz,
  type TonnetzGrid,
} from '../engine';

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

export interface PianoRenderOptions {
  startMidi?: number; // default 48 (C3)
  endMidi?: number; // default 76 (E5)
  activeMidis?: readonly number[];
  rootPc?: number;
  guidePcs?: readonly number[];
  preferFlats?: boolean;
  labelByMidi?: ReadonlyMap<number, string>;
  ariaLabel: string;
  id?: string;
}

export function renderPianoSvg(opts: PianoRenderOptions): string {
  const startMidi = opts.startMidi ?? 48;
  const endMidi = opts.endMidi ?? 76;
  const preferFlats = opts.preferFlats ?? true;
  const activeSet = new Set(opts.activeMidis ?? []);
  const guideSet = new Set(opts.guidePcs ?? []);

  const whiteMidis: number[] = [];
  const blackMidis: number[] = [];
  for (let m = startMidi; m <= endMidi; m++) {
    if (BLACK_PCS.has(mod12(m))) blackMidis.push(m);
    else whiteMidis.push(m);
  }

  const whiteW = 36;
  const whiteH = 148;
  const blackW = 22;
  const blackH = 92;
  const totalW = whiteMidis.length * whiteW;
  const whiteXByMidi = new Map<number, number>();

  const whiteKeysSvg = whiteMidis
    .map((midi, idx) => {
      const x = idx * whiteW;
      whiteXByMidi.set(midi, x);
      const pc = mod12(midi);
      const isActive = activeSet.has(midi);
      const isRoot = isActive && opts.rootPc !== undefined && pc === mod12(opts.rootPc);
      const isGuide = isActive && !isRoot && guideSet.has(pc);
      const cls = [
        'piano-key',
        'piano-key--white',
        isActive ? 'is-active' : '',
        isRoot ? 'is-root' : '',
        isGuide ? 'is-guide' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const noteText =
        opts.labelByMidi?.get(midi) ?? formatPcDisplay(pc, preferFlats);
      const oct = Math.floor(midi / 12) - 1;

      return `<g class="${cls}" data-midi="${midi}" data-pc="${pc}" role="button" tabindex="0" aria-label="Play ${noteText}${oct}">
        <rect x="${x + 1}" y="1" width="${whiteW - 2}" height="${whiteH - 2}" rx="5" />
        ${
          isActive
            ? `<circle class="piano-dot" cx="${x + whiteW / 2}" cy="${whiteH - 26}" r="11" />
               <text class="piano-label" x="${x + whiteW / 2}" y="${whiteH - 22}" text-anchor="middle">${noteText}</text>`
            : pc === 0
              ? `<text class="piano-c-mark" x="${x + whiteW / 2}" y="${whiteH - 12}" text-anchor="middle">C${oct}</text>`
              : ''
        }
      </g>`;
    })
    .join('\n');

  const blackKeysSvg = blackMidis
    .map((midi) => {
      const prevWhiteX = whiteXByMidi.get(midi - 1);
      if (prevWhiteX === undefined) return '';
      const x = prevWhiteX + whiteW - blackW / 2;
      const pc = mod12(midi);
      const isActive = activeSet.has(midi);
      const isRoot = isActive && opts.rootPc !== undefined && pc === mod12(opts.rootPc);
      const isGuide = isActive && !isRoot && guideSet.has(pc);
      const cls = [
        'piano-key',
        'piano-key--black',
        isActive ? 'is-active' : '',
        isRoot ? 'is-root' : '',
        isGuide ? 'is-guide' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const noteText =
        opts.labelByMidi?.get(midi) ?? formatPcDisplay(pc, preferFlats);
      const oct = Math.floor(midi / 12) - 1;

      return `<g class="${cls}" data-midi="${midi}" data-pc="${pc}" role="button" tabindex="0" aria-label="Play ${noteText}${oct}">
        <rect x="${x}" y="1" width="${blackW}" height="${blackH}" rx="4" />
        ${
          isActive
            ? `<circle class="piano-dot" cx="${x + blackW / 2}" cy="${blackH - 18}" r="9.5" />
               <text class="piano-label piano-label--black" x="${x + blackW / 2}" y="${blackH - 14.5}" text-anchor="middle">${noteText}</text>`
            : ''
        }
      </g>`;
    })
    .join('\n');

  const idAttr = opts.id ? ` id="${opts.id}"` : '';
  return `<svg${idAttr} class="piano-svg" viewBox="0 0 ${totalW} ${whiteH}" width="${totalW}" height="${whiteH}" role="img" aria-label="${escapeXml(opts.ariaLabel)}">
  <g class="piano-whites">${whiteKeysSvg}</g>
  <g class="piano-blacks">${blackKeysSvg}</g>
</svg>`;
}

export interface PitchCircleOptions {
  pitchClasses: readonly number[];
  rootPc: number;
  guidePcs?: readonly number[];
  preferFlats?: boolean;
  labelByPc?: ReadonlyMap<number, string>;
  centerLabel?: string;
  subLabel?: string;
  ariaLabel: string;
}

export function renderPitchClassCircleSvg(opts: PitchCircleOptions): string {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 92;
  const activeSet = new Set(opts.pitchClasses.map(mod12));
  const guideSet = new Set((opts.guidePcs ?? []).map(mod12));
  const preferFlats = opts.preferFlats ?? true;

  // Sort active pitch classes clockwise around the clock starting from rootPc
  const orderedActive = [...activeSet].sort((a, b) => a - b);
  const polyPoints = orderedActive
    .map((pc) => {
      const angle = (pc / 12) * Math.PI * 2 - Math.PI / 2;
      return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
    })
    .join(' ');

  // Guide-tone chord line if >= 2 guide tones
  let guideLine = '';
  const guides = [...guideSet].filter((pc) => activeSet.has(pc));
  if (guides.length >= 2) {
    const a0 = (guides[0]! / 12) * Math.PI * 2 - Math.PI / 2;
    const a1 = (guides[1]! / 12) * Math.PI * 2 - Math.PI / 2;
    guideLine = `<line class="pc-circle__guide-line" x1="${(cx + Math.cos(a0) * r).toFixed(1)}" y1="${(cy + Math.sin(a0) * r).toFixed(1)}" x2="${(cx + Math.cos(a1) * r).toFixed(1)}" y2="${(cy + Math.sin(a1) * r).toFixed(1)}" />`;
  }

  const nodes = Array.from({ length: 12 }, (_, pc) => {
    const angle = (pc / 12) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    const isActive = activeSet.has(pc);
    const isRoot = pc === mod12(opts.rootPc);
    const isGuide = !isRoot && guideSet.has(pc);
    const cls = [
      'pc-node',
      isActive ? 'is-active' : '',
      isRoot ? 'is-root' : '',
      isGuide ? 'is-guide' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const label = opts.labelByPc?.get(pc) ?? formatPcDisplay(pc, preferFlats);
    return `<g class="${cls}" data-pc="${pc}">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isActive ? 15 : 11}" />
      <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${label}</text>
    </g>`;
  }).join('\n');

  return `<svg class="pc-circle-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${escapeXml(opts.ariaLabel)}">
  <circle class="pc-circle__ring" cx="${cx}" cy="${cy}" r="${r}" />
  ${orderedActive.length >= 3 ? `<polygon class="pc-circle__poly" points="${polyPoints}" />` : ''}
  ${guideLine}
  ${opts.centerLabel ? `<text class="pc-circle__center" x="${cx}" y="${cy - 2}" text-anchor="middle">${escapeXml(opts.centerLabel)}</text>` : ''}
  ${opts.subLabel ? `<text class="pc-circle__sub" x="${cx}" y="${cy + 16}" text-anchor="middle">${escapeXml(opts.subLabel)}</text>` : ''}
  ${nodes}
</svg>`;
}

export interface TonnetzRenderOptions {
  grid?: TonnetzGrid;
  activePcs: readonly number[];
  rootPc: number;
  triadMatch?: 'major' | 'minor' | 'dim' | 'aug' | 'sus';
  activeTriangleId?: string | null;
  preferFlats?: boolean;
  interactive?: boolean;
  ariaLabel: string;
}

export function renderTonnetzSvg(opts: TonnetzRenderOptions): string {
  const grid =
    opts.grid ??
    buildTonnetzGrid({
      qMin: -3,
      qMax: 3,
      rMin: -2,
      rMax: 2,
      dx: 64,
      dy: 54,
      width: 480,
      height: 248,
      preferFlats: opts.preferFlats ?? true,
    });

  const placement = placeChordOnTonnetz(
    grid,
    opts.activePcs,
    opts.rootPc,
    opts.triadMatch ?? 'major'
  );
  const chosenTriId = opts.activeTriangleId !== undefined ? opts.activeTriangleId : placement.triangle?.id;
  const activeNodeSet = new Set(placement.activeNodeIds);
  const extraNodeSet = new Set(placement.extraNodeIds);

  const trianglesSvg = grid.triangles
    .map((tri) => {
      const pts = tri.nodeIds
        .map((id) => {
          const n = grid.nodeById.get(id)!;
          return `${n.x},${n.y}`;
        })
        .join(' ');
      const isSelected = tri.id === chosenTriId;
      const cls = [
        'tonnetz-tri',
        `tonnetz-tri--${tri.quality}`,
        isSelected ? 'is-active' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const interactiveAttrs = opts.interactive
        ? ` data-tri-id="${tri.id}" role="button" tabindex="0" aria-label="Select ${tri.symbol} triad"`
        : '';
      return `<g class="${cls}"${interactiveAttrs}>
        <polygon points="${pts}" />
        <text x="${tri.cx.toFixed(1)}" y="${(tri.cy + 4).toFixed(1)}" text-anchor="middle">${tri.symbol}</text>
      </g>`;
    })
    .join('\n');

  const edgesSvg = grid.edges
    .map((e) => {
      const a = grid.nodeById.get(e.aId)!;
      const b = grid.nodeById.get(e.bId)!;
      return `<line class="tonnetz-edge tonnetz-edge--${e.interval}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
    })
    .join('\n');

  const nodesSvg = grid.nodes
    .map((n) => {
      const isActive = activeNodeSet.has(n.id);
      const isRoot = isActive && n.pc === mod12(opts.rootPc);
      const isExtra = extraNodeSet.has(n.id);
      const cls = [
        'tonnetz-node',
        isActive ? 'is-active' : '',
        isRoot ? 'is-root' : '',
        isExtra ? 'is-extra' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const attrs = opts.interactive
        ? ` data-pc="${n.pc}" data-node-id="${n.id}" role="button" tabindex="0" aria-label="Play ${n.label}"`
        : '';
      return `<g class="${cls}"${attrs}>
        <circle cx="${n.x}" cy="${n.y}" r="${isActive ? 13 : 9.5}" />
        <text x="${n.x}" y="${n.y + 3.5}" text-anchor="middle">${n.label}</text>
      </g>`;
    })
    .join('\n');

  return `<svg class="tonnetz-svg" viewBox="0 0 ${grid.width} ${grid.height}" width="${grid.width}" height="${grid.height}" role="img" aria-label="${escapeXml(opts.ariaLabel)}">
  <g class="tonnetz-triangles">${trianglesSvg}</g>
  <g class="tonnetz-edges">${edgesSvg}</g>
  <g class="tonnetz-nodes">${nodesSvg}</g>
</svg>`;
}

export interface CircleOfFifthsRenderOptions {
  activeMajorPc: number;
  interactive?: boolean;
  ariaLabel: string;
}

export function renderCircleOfFifthsSvg(opts: CircleOfFifthsRenderOptions): string {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 148;
  const rMid = 104;
  const rInner = 64;

  const activeEntry =
    CIRCLE_OF_FIFTHS.find((e) => {
      const majSlicePc = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5][e.index];
      return majSlicePc === mod12(opts.activeMajorPc);
    }) ?? CIRCLE_OF_FIFTHS[0]!;

  const neighborIndices = new Set([
    (activeEntry.index + 11) % 12,
    activeEntry.index,
    (activeEntry.index + 1) % 12,
  ]);

  const wedges = CIRCLE_OF_FIFTHS.map((entry) => {
    const startDeg = entry.index * 30 - 105;
    const endDeg = startDeg + 30;
    const midDeg = startDeg + 15;
    const isActive = entry.index === activeEntry.index;
    const isNeighbor = neighborIndices.has(entry.index) && !isActive;

    const majArc = annularSectorPath(cx, cy, rMid, rOuter, startDeg, endDeg);
    const minArc = annularSectorPath(cx, cy, rInner, rMid, startDeg, endDeg);
    const majPos = polar(cx, cy, (rMid + rOuter) / 2, midDeg);
    const minPos = polar(cx, cy, (rInner + rMid) / 2, midDeg);

    const cls = ['cof-slice', isActive ? 'is-active' : '', isNeighbor ? 'is-neighbor' : '']
      .filter(Boolean)
      .join(' ');
    const interactiveAttr = opts.interactive
      ? ` data-cof-index="${entry.index}" role="button" tabindex="0" aria-label="Select key of ${entry.majorRootDisplay} major / ${entry.minorRootDisplay} minor"`
      : '';

    return `<g class="${cls}"${interactiveAttr}>
      <path class="cof-slice__major" d="${majArc}" />
      <path class="cof-slice__minor" d="${minArc}" />
      <text class="cof-label cof-label--major" x="${majPos.x.toFixed(1)}" y="${(majPos.y + 4).toFixed(1)}" text-anchor="middle">${entry.majorRootDisplay}</text>
      <text class="cof-label cof-label--minor" x="${minPos.x.toFixed(1)}" y="${(minPos.y + 3.5).toFixed(1)}" text-anchor="middle">${entry.minorRootDisplay}m</text>
    </g>`;
  }).join('\n');

  return `<svg class="cof-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${escapeXml(opts.ariaLabel)}">
  ${wedges}
  <circle class="cof-center" cx="${cx}" cy="${cy}" r="${rInner - 4}" />
  <text class="cof-center__key" x="${cx}" y="${cy - 4}" text-anchor="middle">${activeEntry.majorRootDisplay}</text>
  <text class="cof-center__sig" x="${cx}" y="${cy + 14}" text-anchor="middle">${activeEntry.accidentalsLabel}</text>
</svg>`;
}

function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
}

function annularSectorPath(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polar(cx, cy, rOut, startDeg);
  const p2 = polar(cx, cy, rOut, endDeg);
  const p3 = polar(cx, cy, rIn, endDeg);
  const p4 = polar(cx, cy, rIn, startDeg);
  return [
    `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
    `A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    `L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    `A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}`,
    'Z',
  ].join(' ');
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
