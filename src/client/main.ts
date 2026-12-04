import './styles.css';
import { renderPianoSvg } from '../content/svgRender';
import { detectChord } from '../engine/detector';
import { atlasSynth, verifyOfflineAudioRender } from './audio';
import {
  initChordFinder,
  initCircleOfFifthsExplorer,
  initProgressionStage,
  initTonnetzExplorer,
} from './explorers';
import { atlasMidi } from './midi';
import { initSearchModal } from './search';

declare global {
  interface Window {
    __harmonyAtlasTestAudio?: typeof verifyOfflineAudioRender;
  }
}

interface VoicingPayload {
  id: string;
  name: string;
  subtitle: string;
  midis: number[];
  tip: string;
  noteLabels: string[];
  labelsByMidi: Record<string, string>;
}

function initThemeAndNav(): void {
  const themeBtn = document.getElementById('theme-toggle-btn');
  themeBtn?.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = curr === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('harmony-atlas-theme', next);
    } catch {
      // ignore storage restrictions
    }
  });

  const menuBtn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('site-nav');
  menuBtn?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open') ?? false;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

function bindClickablePianoKeys(): void {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    // Chord finder manages its own click-to-latch behavior
    if (target.closest('[data-widget="chord-finder"]')) return;

    const key = target.closest<SVGGElement>('[data-midi]');
    if (!key) return;
    const midi = Number(key.dataset.midi);
    if (!Number.isFinite(midi)) return;

    void atlasSynth.playSingle(midi, 0.8);
    key.classList.add('is-flash');
    window.setTimeout(() => key.classList.remove('is-flash'), 260);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const key = (e.target as HTMLElement | null)?.closest<SVGGElement>('[data-midi]');
    if (!key || key.closest('[data-widget="chord-finder"]')) return;
    e.preventDefault();
    const midi = Number(key.dataset.midi);
    void atlasSynth.playSingle(midi, 0.8);
  });
}

function initChordAndScaleStages(): void {
  document.querySelectorAll<HTMLElement>('[data-widget="chord-stage"], [data-widget="scale-stage"], [data-widget="interval-stage"]').forEach((stage) => {
    let activeMidis: number[] = JSON.parse(stage.dataset.midis ?? '[]');
    const rootPc = Number(stage.dataset.rootPc ?? 0);
    const preferFlats = stage.dataset.preferFlats !== 'false';
    const guidePcs: number[] = JSON.parse(stage.dataset.guidePcs ?? '[]');
    const pianoContainer = stage.querySelector('[data-piano-container]');
    const badgeEl = stage.querySelector('[data-voicing-badge]');
    const notesEl = stage.querySelector('[data-voicing-notes]');
    const tipEl = stage.querySelector('[data-voicing-tip]');
    const midiBtn = stage.querySelector<HTMLButtonElement>('[data-action="toggle-midi"]');
    const midiReadout = stage.querySelector<HTMLElement>('[data-midi-readout]');
    const midiDetected = stage.querySelector<HTMLElement>('[data-midi-detected]');

    // Voicing tabs on chord pages
    const rawVoicings = stage.dataset.voicings;
    if (rawVoicings) {
      const voicings = JSON.parse(rawVoicings) as VoicingPayload[];
      stage.querySelectorAll<HTMLButtonElement>('[data-voicing-id]').forEach((tab) => {
        tab.addEventListener('click', () => {
          const found = voicings.find((v) => v.id === tab.dataset.voicingId);
          if (!found) return;
          activeMidis = found.midis;
          stage.dataset.midis = JSON.stringify(found.midis);

          stage.querySelectorAll<HTMLButtonElement>('[data-voicing-id]').forEach((t) => {
            const sel = t === tab;
            t.classList.toggle('is-active', sel);
            t.setAttribute('aria-selected', sel ? 'true' : 'false');
          });

          if (pianoContainer) {
            const labelMap = new Map<number, string>(
              Object.entries(found.labelsByMidi).map(([k, v]) => [Number(k), v])
            );
            pianoContainer.innerHTML = renderPianoSvg({
              startMidi: 46,
              endMidi: 76,
              activeMidis: found.midis,
              rootPc,
              guidePcs,
              preferFlats,
              labelByMidi: labelMap,
              ariaLabel: `Piano showing ${found.name}`,
            });
          }
          if (badgeEl) badgeEl.textContent = found.name;
          if (notesEl) notesEl.textContent = found.noteLabels.join(' · ');
          if (tipEl) tipEl.textContent = found.tip;
          void atlasSynth.playChord(found.midis, 1.3);
        });
      });
    }

    // Interval root selector
    const rootSel = stage.querySelector<HTMLSelectElement>('#interval-root-select');
    if (rootSel && stage.dataset.roots) {
      const rootExamples = JSON.parse(stage.dataset.roots) as Array<{
        rootAscii: string;
        midis: number[];
      }>;
      rootSel.addEventListener('change', () => {
        const match = rootExamples.find((r) => r.rootAscii === rootSel.value);
        if (!match) return;
        activeMidis = match.midis;
        if (pianoContainer) {
          pianoContainer.innerHTML = renderPianoSvg({
            startMidi: 55,
            endMidi: 79,
            activeMidis: match.midis,
            ariaLabel: `Piano showing interval from ${match.rootAscii}`,
          });
        }
        void atlasSynth.playChord(activeMidis, 1.0);
      });
    }

    stage.querySelector('[data-action="play-chord"]')?.addEventListener('click', () => {
      void atlasSynth.playChord(activeMidis, 1.4);
    });

    stage.querySelector('[data-action="play-arp"]')?.addEventListener('click', () => {
      void atlasSynth.playSequence(activeMidis, 190, 0.75, (midi) => flashPianoKey(stage, midi));
    });

    stage.querySelector('[data-action="play-scale-up"]')?.addEventListener('click', () => {
      void atlasSynth.playSequence(activeMidis, 165, 0.48, (midi) => flashPianoKey(stage, midi));
    });

    stage.querySelector('[data-action="play-scale-down"]')?.addEventListener('click', () => {
      void atlasSynth.playSequence([...activeMidis].reverse(), 165, 0.48, (midi) => flashPianoKey(stage, midi));
    });

    stage.querySelector('[data-action="play-scale-both"]')?.addEventListener('click', () => {
      const upDown = [...activeMidis, ...[...activeMidis].slice(0, -1).reverse()];
      void atlasSynth.playSequence(upDown, 150, 0.42, (midi) => flashPianoKey(stage, midi));
    });

    // Optional MIDI play-along overlay
    let midiOn = false;
    let unsub: (() => void) | null = null;
    midiBtn?.addEventListener('click', () => {
      midiOn = !midiOn;
      midiBtn.setAttribute('aria-pressed', midiOn ? 'true' : 'false');
      midiBtn.classList.toggle('is-active', midiOn);
      if (midiReadout) midiReadout.hidden = !midiOn;
      if (midiOn) {
        void atlasMidi.init();
        unsub = atlasMidi.onNotesChange((notes) => {
          stage.querySelectorAll<SVGGElement>('.piano-key').forEach((k) => {
            k.classList.toggle('is-midi', notes.has(Number(k.dataset.midi)));
          });
          if (midiDetected) {
            const det = detectChord([...notes]);
            midiDetected.textContent = det ? `${det.primary.symbol} (${det.primary.qualityLabel})` : 'Press notes on your MIDI keyboard…';
          }
        });
      } else {
        unsub?.();
        unsub = null;
        stage.querySelectorAll<SVGGElement>('.piano-key.is-midi').forEach((k) => k.classList.remove('is-midi'));
      }
    });
  });
}

function flashPianoKey(scope: Element, midi: number): void {
  const key = scope.querySelector<SVGGElement>(`[data-midi="${midi}"]`);
  if (!key) return;
  key.classList.add('is-flash');
  window.setTimeout(() => key.classList.remove('is-flash'), 240);
}

function initArticleDemos(): void {
  document.querySelectorAll<HTMLElement>('[data-widget="mini-demo"]').forEach((demo) => {
    const chords = JSON.parse(demo.dataset.chords ?? '[]') as Array<{ label: string; midis: number[] }>;
    demo.querySelectorAll<HTMLButtonElement>('[data-action="demo-play-one"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.demoIdx);
        const ch = chords[idx];
        if (ch) void atlasSynth.playChord(ch.midis, 1.3);
      });
    });
    demo.querySelector('[data-action="demo-play-seq"]')?.addEventListener('click', () => {
      chords.forEach((ch, idx) => {
        window.setTimeout(() => void atlasSynth.playChord(ch.midis, 1.05), idx * 950);
      });
    });
  });
}

function bootstrap(): void {
  const basePath = document.body.dataset.basePath || '/';
  window.__harmonyAtlasTestAudio = verifyOfflineAudioRender;

  initThemeAndNav();
  initSearchModal(basePath);
  bindClickablePianoKeys();
  initChordAndScaleStages();
  initArticleDemos();

  const tonnetzRoot = document.querySelector<HTMLElement>('[data-widget="tonnetz-explorer"]');
  if (tonnetzRoot) initTonnetzExplorer(tonnetzRoot, basePath);

  const cofRoot = document.querySelector<HTMLElement>('[data-widget="cof-explorer"]');
  if (cofRoot) initCircleOfFifthsExplorer(cofRoot, basePath);

  const finderRoot = document.querySelector<HTMLElement>('[data-widget="chord-finder"]');
  if (finderRoot) initChordFinder(finderRoot, basePath);

  const progRoot = document.querySelector<HTMLElement>('[data-widget="progression-stage"]');
  if (progRoot) initProgressionStage(progRoot, basePath);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
