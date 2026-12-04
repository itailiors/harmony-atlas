import {
  renderCircleOfFifthsSvg,
  renderPianoSvg,
  renderPitchClassCircleSvg,
  renderTonnetzSvg,
} from '../content/svgRender';
import { detectChord } from '../engine/detector';
import { formatPcDisplay, midiToOctave, midiToPitchClass, mod12 } from '../engine/pitch';
import { CIRCLE_OF_FIFTHS } from '../engine/relationships';
import { applyNeoRiemannianOp, buildTonnetzGrid, type NeoRiemannianOp } from '../engine/tonnetz';
import { atlasSynth } from './audio';
import { atlasMidi } from './midi';
import { isOfflineRuntime, resolveAppRoute } from './navUrl';

export function initTonnetzExplorer(root: HTMLElement, basePath: string): void {
  const grid = buildTonnetzGrid({
    qMin: -4,
    qMax: 4,
    rMin: -2,
    rMax: 2,
    dx: 68,
    dy: 58,
    width: 640,
    height: 310,
  });

  const canvasEl = root.querySelector('#tonnetz-canvas');
  const pianoEl = root.querySelector('#tonnetz-piano');
  const symbolEl = root.querySelector('#tonnetz-active-symbol');
  const notesEl = root.querySelector('#tonnetz-active-notes');
  const linkEl = root.querySelector<HTMLAnchorElement>('#tonnetz-chord-link');
  const moveNoteEl = root.querySelector('#tonnetz-move-note');

  let currentTri = grid.triangleById.get('U:0,0') ?? grid.triangles[0]!;

  function triMidis(pcs: readonly [number, number, number]): number[] {
    const rootMidi = 60 + (pcs[0] >= 8 ? pcs[0] - 12 : pcs[0]);
    const third = rootMidi + mod12(pcs[1] - pcs[0]);
    const fifth = rootMidi + mod12(pcs[2] - pcs[0]);
    return [rootMidi, third, fifth].sort((a, b) => a - b);
  }

  function renderState(noteMsg?: string, play = true): void {
    const midis = triMidis(currentTri.pcs);
    if (canvasEl) {
      canvasEl.innerHTML = renderTonnetzSvg({
        grid,
        activePcs: currentTri.pcs,
        rootPc: currentTri.rootPc,
        triadMatch: currentTri.quality,
        activeTriangleId: currentTri.id,
        interactive: true,
        ariaLabel: `Tonnetz highlighting ${currentTri.symbol}`,
      });
      bindGridEvents();
    }
    if (pianoEl) {
      pianoEl.innerHTML = renderPianoSvg({
        startMidi: 48,
        endMidi: 72,
        activeMidis: midis,
        rootPc: currentTri.rootPc,
        ariaLabel: `Piano showing ${currentTri.symbol}`,
      });
    }
    if (symbolEl) symbolEl.textContent = currentTri.symbol;
    if (notesEl) {
      notesEl.textContent = midis
        .map((m) => `${formatPcDisplay(midiToPitchClass(m), true)}${midiToOctave(m)}`)
        .join(' – ');
    }
    if (linkEl) {
      linkEl.href = resolveAppRoute(basePath, isOfflineRuntime(), `/chords/${currentTri.chordSlug}/`);
    }
    if (moveNoteEl && noteMsg) {
      moveNoteEl.textContent = noteMsg;
    }
    if (play) {
      void atlasSynth.playChord(midis, 1.15);
    }
  }

  function bindGridEvents(): void {
    canvasEl?.querySelectorAll<SVGGElement>('[data-tri-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const tri = grid.triangleById.get(el.dataset.triId ?? '');
        if (tri) {
          currentTri = tri;
          renderState(`Selected ${tri.symbol} on the Tonnetz.`);
        }
      });
    });
    canvasEl?.querySelectorAll<SVGGElement>('[data-pc]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const pc = Number(el.dataset.pc);
        void atlasSynth.playSingle(60 + pc, 0.7);
      });
    });
  }

  bindGridEvents();

  root.querySelectorAll<HTMLButtonElement>('[data-action="tonnetz-op"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const op = btn.dataset.op as NeoRiemannianOp;
      const next = applyNeoRiemannianOp(grid, currentTri, op);
      if (next) {
        const prevSym = currentTri.symbol;
        currentTri = next;
        renderState(`Applied ${op}: ${prevSym} → ${next.symbol}`);
      } else {
        if (moveNoteEl) moveNoteEl.textContent = `Edge reached on ${op}; try another move or reset to C Major.`;
      }
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-action="tonnetz-preset"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tri = grid.triangleById.get(btn.dataset.tri ?? '');
      if (tri) {
        currentTri = tri;
        renderState(`Jumped to ${tri.symbol}.`);
      }
    });
  });

  root.querySelector('[data-action="tonnetz-play"]')?.addEventListener('click', () => {
    void atlasSynth.playChord(triMidis(currentTri.pcs), 1.25);
  });
}

export function initCircleOfFifthsExplorer(root: HTMLElement, basePath: string): void {
  const wheelEl = root.querySelector('#cof-wheel');
  const headingEl = root.querySelector('#cof-key-heading');
  const sigEl = root.querySelector('#cof-sig-label');
  const listEl = root.querySelector('#cof-diatonic-list');
  const majLink = root.querySelector<HTMLAnchorElement>('#cof-major-link');
  const minLink = root.querySelector<HTMLAnchorElement>('#cof-minor-link');

  const majorPcsByIndex = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  let activeIdx = 0;

  function renderKey(idx: number): void {
    activeIdx = idx;
    const entry = CIRCLE_OF_FIFTHS[idx]!;
    const pc = majorPcsByIndex[idx]!;
    if (wheelEl) {
      wheelEl.innerHTML = renderCircleOfFifthsSvg({
        activeMajorPc: pc,
        interactive: true,
        ariaLabel: `Circle of fifths centered on ${entry.majorRootDisplay}`,
      });
      bindWheel();
    }
    if (headingEl) {
      headingEl.textContent = `${entry.majorRootDisplay} Major / ${entry.minorRootDisplay} Minor`;
    }
    if (sigEl) sigEl.textContent = entry.accidentalsLabel;
    const offline = isOfflineRuntime();
    if (majLink) {
      majLink.href = resolveAppRoute(basePath, offline, `/scales/${entry.majorSlug}/`);
      majLink.textContent = `Open ${entry.majorRootDisplay} Major Scale →`;
    }
    if (minLink) {
      minLink.href = resolveAppRoute(basePath, offline, `/scales/${entry.minorSlug}/`);
      minLink.textContent = `Open ${entry.minorRootDisplay} Minor Scale →`;
    }
    if (listEl) {
      listEl.innerHTML = entry.diatonicMajorChords
        .map(
          (ch) =>
            `<a class="chip" href="${resolveAppRoute(basePath, offline, `/chords/${ch.slug}/`)}">${ch.roman}: ${ch.symbol}</a>`
        )
        .join('');
    }
  }

  function bindWheel(): void {
    wheelEl?.querySelectorAll<SVGGElement>('[data-cof-index]').forEach((el) => {
      el.addEventListener('click', () => {
        renderKey(Number(el.dataset.cofIndex));
      });
    });
  }
  bindWheel();

  root.querySelector('[data-action="cof-play-iivi"]')?.addEventListener('click', () => {
    const pc = majorPcsByIndex[activeIdx]!;
    const base = 48 + pc;
    const ii = [base + 2, base + 5, base + 9, base + 12];
    const v = [base + 7, base + 11, base + 14, base + 17];
    const i = [base, base + 4, base + 7, base + 11];
    [ii, v, i].forEach((chord, idx) => {
      window.setTimeout(() => void atlasSynth.playChord(chord, 0.9), idx * 750);
    });
  });

  root.querySelector('[data-action="cof-play-scale"]')?.addEventListener('click', () => {
    const pc = majorPcsByIndex[activeIdx]!;
    const base = 60 + (pc >= 8 ? pc - 12 : pc);
    const steps = [0, 2, 4, 5, 7, 9, 11, 12].map((s) => base + s);
    void atlasSynth.playSequence(steps, 160, 0.45);
  });
}

export function initChordFinder(root: HTMLElement, basePath: string): void {
  const symbolEl = root.querySelector('#finder-symbol');
  const qualityEl = root.querySelector('#finder-quality');
  const altsEl = root.querySelector('#finder-alternates');
  const notesEl = root.querySelector('#finder-active-notes');
  const pageLink = root.querySelector<HTMLAnchorElement>('#finder-page-link');
  const pianoWrap = root.querySelector('#finder-piano');
  const circleWrap = root.querySelector('#finder-circle');
  const tonnetzWrap = root.querySelector('#finder-tonnetz');
  const midiBadge = root.querySelector('#finder-midi-badge');
  const holdToggle = root.querySelector<HTMLInputElement>('#finder-hold-toggle');

  void atlasMidi.init();
  atlasMidi.onStatusChange((msg) => {
    if (midiBadge) midiBadge.textContent = msg;
  });

  function updateDisplay(activeNotes: ReadonlySet<number>): void {
    const midis = [...activeNotes].sort((a, b) => a - b);
    const det = detectChord(midis);

    if (pianoWrap) {
      pianoWrap.innerHTML = renderPianoSvg({
        startMidi: 48,
        endMidi: 83,
        activeMidis: midis,
        rootPc: det?.primary.rootPc,
        preferFlats: true,
        ariaLabel: det
          ? `3-octave piano showing ${det.primary.symbol}`
          : '3-octave interactive MIDI chord finder keyboard',
      });
    }

    if (notesEl) {
      notesEl.textContent =
        midis.length > 0
          ? midis.map((m) => `${formatPcDisplay(midiToPitchClass(m), true)}${midiToOctave(m)}`).join(' · ')
          : 'None';
    }

    if (!det) {
      if (symbolEl) symbolEl.textContent = 'Play notes to detect';
      if (qualityEl) qualityEl.textContent = 'Supports triads, 7ths, extensions, slash chords, and rootless A/B voicings.';
      if (altsEl) altsEl.innerHTML = '';
      if (pageLink) pageLink.hidden = true;
      if (circleWrap) {
        circleWrap.innerHTML = renderPitchClassCircleSvg({
          pitchClasses: [],
          rootPc: 0,
          centerLabel: '—',
          subLabel: 'Play 3+ notes',
          ariaLabel: 'Empty pitch-class circle',
        });
      }
      if (tonnetzWrap) {
        tonnetzWrap.innerHTML = renderTonnetzSvg({
          activePcs: [],
          rootPc: 0,
          ariaLabel: 'Empty Tonnetz',
        });
      }
      return;
    }

    if (symbolEl) symbolEl.textContent = det.primary.symbol;
    if (qualityEl) {
      qualityEl.textContent = det.primary.voicingHint
        ? `${det.primary.qualityLabel} · ${det.primary.voicingHint}`
        : det.primary.qualityLabel;
    }
    if (altsEl) {
      altsEl.innerHTML =
        det.alternates.length > 0
          ? `<span class="muted">Also:</span> ${det.alternates
              .map(
                (a) =>
                  `<span class="badge">${a.symbol}${a.voicingHint ? ` (${a.voicingHint})` : ''}</span>`
              )
              .join(' ')}`
          : '';
    }
    if (pageLink) {
      if (det.primary.chordSlug) {
        pageLink.hidden = false;
        pageLink.href = resolveAppRoute(basePath, isOfflineRuntime(), `/chords/${det.primary.chordSlug}/`);
      } else {
        pageLink.hidden = true;
      }
    }
    if (circleWrap) {
      circleWrap.innerHTML = renderPitchClassCircleSvg({
        pitchClasses: det.pitchClasses,
        rootPc: det.primary.rootPc,
        centerLabel: det.primary.symbol,
        subLabel: det.primary.qualityLabel,
        ariaLabel: `Pitch-class circle for ${det.primary.symbol}`,
      });
    }
    if (tonnetzWrap) {
      tonnetzWrap.innerHTML = renderTonnetzSvg({
        activePcs: det.pitchClasses,
        rootPc: det.primary.rootPc,
        triadMatch: det.primary.qualityId?.startsWith('m') ? 'minor' : 'major',
        ariaLabel: `Tonnetz highlight for ${det.primary.symbol}`,
      });
    }
  }

  atlasMidi.onNotesChange(updateDisplay);

  pianoWrap?.addEventListener('click', (e) => {
    const key = (e.target as HTMLElement).closest<SVGGElement>('[data-midi]');
    if (!key) return;
    const midi = Number(key.dataset.midi);
    if (holdToggle?.checked) {
      atlasMidi.toggleSimulatedNote(midi);
    } else {
      void atlasSynth.playSingle(midi, 0.8);
    }
  });

  root.querySelector('[data-action="finder-play"]')?.addEventListener('click', () => {
    const notes = window.__harmonyAtlasMidi?.getActiveNotes() ?? [];
    if (notes.length > 0) void atlasSynth.playChord(notes, 1.3);
  });

  root.querySelector('[data-action="finder-clear"]')?.addEventListener('click', () => {
    atlasMidi.clearAll();
  });

  // QWERTY play-along (only when search modal is closed and no input focused)
  const qwertyMap: Record<string, number> = {
    z: 48, s: 49, x: 50, d: 51, c: 52, v: 53, g: 54, b: 55, h: 56, n: 57, j: 58, m: 59,
    q: 60, '2': 61, w: 62, '3': 63, e: 64, r: 65, '5': 66, t: 67, '6': 68, y: 69, '7': 70, u: 71, i: 72,
  };
  const downKeys = new Set<string>();
  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey) return;
    const midi = qwertyMap[e.key.toLowerCase()];
    if (midi !== undefined && !downKeys.has(e.key.toLowerCase())) {
      downKeys.add(e.key.toLowerCase());
      atlasMidi.processMidiMessage([0x90, midi, 100]);
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    const midi = qwertyMap[k];
    if (midi !== undefined && downKeys.has(k)) {
      downKeys.delete(k);
      if (!holdToggle?.checked) {
        atlasMidi.processMidiMessage([0x80, midi, 0]);
      }
    }
  });
}

interface TransposedBarClient {
  roman: string;
  symbol: string;
  slug: string;
  beats: number;
  rootPc: number;
  pcs: number[];
  triadMatch: 'major' | 'minor' | 'dim' | 'aug' | 'sus';
  smoothMidis: number[];
  rootlessMidis: number[];
  scaleName: string;
  scaleSlug: string;
}

interface TransposedKeyClient {
  keyDisplay: string;
  keyLabel: string;
  bars: TransposedBarClient[];
}

export function initProgressionStage(root: HTMLElement, basePath: string): void {
  const rawKeys = root.dataset.keys;
  if (!rawKeys) return;
  const keysMap = JSON.parse(rawKeys) as Record<string, TransposedKeyClient>;

  const keySelect = root.querySelector<HTMLSelectElement>('#prog-key-select');
  const voicingSelect = root.querySelector<HTMLSelectElement>('#prog-voicing-select');
  const tempoInput = root.querySelector<HTMLInputElement>('#prog-tempo-input');
  const tempoVal = root.querySelector('#prog-tempo-val');
  const loopToggle = root.querySelector<HTMLInputElement>('#prog-loop-toggle');
  const timeline = root.querySelector('#prog-timeline');
  const pianoWrap = root.querySelector('[data-piano-container]');
  const circleWrap = document.querySelector('[data-circle-container]');
  const tonnetzWrap = document.querySelector('[data-tonnetz-container]');
  const breakdownKey = document.getElementById('prog-breakdown-key');
  const breakdownTable = document.getElementById('prog-breakdown-table');

  let currentKey = keySelect?.value ?? 'C';
  let currentBar = 0;
  let playing = false;
  let timerId: number | null = null;

  function activeBarList(): TransposedBarClient[] {
    return (keysMap[currentKey] ?? keysMap.C)!.bars;
  }

  function barMidis(bar: TransposedBarClient): number[] {
    return voicingSelect?.value === 'rootless' ? bar.rootlessMidis : bar.smoothMidis;
  }

  function selectBar(idx: number, playAudio = false): void {
    const bars = activeBarList();
    currentBar = idx % bars.length;
    const bar = bars[currentBar]!;
    const midis = barMidis(bar);

    timeline?.querySelectorAll<HTMLButtonElement>('[data-bar-index]').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === currentBar);
    });
    breakdownTable?.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr, i) => {
      tr.classList.toggle('is-active-row', i === currentBar);
    });
    if (pianoWrap) {
      pianoWrap.innerHTML = renderPianoSvg({
        startMidi: 44,
        endMidi: 76,
        activeMidis: midis,
        rootPc: bar.rootPc,
        ariaLabel: `Piano showing ${bar.symbol}`,
      });
    }
    if (circleWrap) {
      circleWrap.innerHTML = renderPitchClassCircleSvg({
        pitchClasses: bar.pcs,
        rootPc: bar.rootPc,
        centerLabel: bar.symbol,
        subLabel: bar.roman,
        ariaLabel: `Pitch-class circle for ${bar.symbol}`,
      });
    }
    if (tonnetzWrap) {
      tonnetzWrap.innerHTML = renderTonnetzSvg({
        activePcs: bar.pcs,
        rootPc: bar.rootPc,
        triadMatch: bar.triadMatch,
        ariaLabel: `Tonnetz highlight for ${bar.symbol}`,
      });
    }
    if (playAudio) {
      const bpm = Number(tempoInput?.value ?? 112);
      const dur = Math.max(0.45, (60 / bpm) * bar.beats * 0.9);
      void atlasSynth.playChord(midis, dur);
    }
  }

  function transposeView(newKey: string): void {
    currentKey = newKey;
    const data = keysMap[newKey] ?? keysMap.C!;
    if (breakdownKey) breakdownKey.textContent = data.keyLabel;

    if (timeline) {
      timeline.innerHTML = data.bars
        .map(
          (b, idx) => `<button class="prog-step${idx === 0 ? ' is-active' : ''}" type="button" data-bar-index="${idx}">
          <span class="prog-step__roman mono">${b.roman}</span>
          <strong class="prog-step__symbol">${b.symbol}</strong>
          <span class="prog-step__beats muted">${b.beats} beats</span>
        </button>`
        )
        .join('');
      bindTimeline();
    }

    if (breakdownTable) {
      const offline = isOfflineRuntime();
      const rows = breakdownTable.querySelectorAll('tbody tr');
      data.bars.forEach((b, idx) => {
        const row = rows[idx];
        if (!row) return;
        const cells = row.querySelectorAll('td');
        if (cells[2]) cells[2].innerHTML = `<a href="${resolveAppRoute(basePath, offline, `/chords/${b.slug}/`)}"><strong>${b.symbol}</strong></a>`;
        if (cells[3]) cells[3].innerHTML = `<a href="${resolveAppRoute(basePath, offline, `/scales/${b.scaleSlug}/`)}">${b.scaleName}</a>`;
      });
    }

    selectBar(0, false);
  }

  function bindTimeline(): void {
    timeline?.querySelectorAll<HTMLButtonElement>('[data-bar-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPlayback();
        selectBar(Number(btn.dataset.barIndex), true);
      });
    });
  }
  bindTimeline();

  function stopPlayback(): void {
    playing = false;
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    atlasSynth.allNotesOff();
  }

  function stepPlayback(idx: number): void {
    if (!playing) return;
    const bars = activeBarList();
    if (idx >= bars.length) {
      if (loopToggle?.checked) {
        stepPlayback(0);
      } else {
        stopPlayback();
      }
      return;
    }
    selectBar(idx, true);
    const bpm = Number(tempoInput?.value ?? 112);
    const ms = (60 / bpm) * bars[idx]!.beats * 1000;
    timerId = window.setTimeout(() => stepPlayback(idx + 1), ms);
  }

  keySelect?.addEventListener('change', () => {
    stopPlayback();
    transposeView(keySelect.value);
  });
  voicingSelect?.addEventListener('change', () => selectBar(currentBar, true));
  tempoInput?.addEventListener('input', () => {
    if (tempoVal) tempoVal.textContent = tempoInput.value;
  });

  root.querySelector('[data-action="prog-play"]')?.addEventListener('click', () => {
    stopPlayback();
    playing = true;
    stepPlayback(0);
  });
  root.querySelector('[data-action="prog-stop"]')?.addEventListener('click', stopPlayback);
}
