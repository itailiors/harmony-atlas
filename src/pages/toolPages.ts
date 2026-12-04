import { pickGameForPage, renderPracticeCardHtml } from '../content/reharmGames';
import {
  escapeXml,
  renderCircleOfFifthsSvg,
  renderPianoSvg,
  renderPitchClassCircleSvg,
  renderTonnetzSvg,
} from '../content/svgRender';
import { buildTonnetzGrid, CIRCLE_OF_FIFTHS } from '../engine';
import { type BuiltPage, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildTonnetzExplorerPage(): BuiltPage {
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

  const tonnetzSvg = renderTonnetzSvg({
    grid,
    activePcs: [0, 4, 7],
    rootPc: 0,
    triadMatch: 'major',
    activeTriangleId: 'U:0,0',
    interactive: true,
    ariaLabel: 'Interactive Neo-Riemannian Tonnetz lattice centered on C major',
  });

  const pianoSvg = renderPianoSvg({
    startMidi: 48,
    endMidi: 72,
    activeMidis: [60, 64, 67],
    rootPc: 0,
    ariaLabel: 'Synchronized piano keyboard showing C major',
  });

  const game = pickGameForPage('tool-tonnetz');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Want to turn single-voice chord morphs into a daily par puzzle? Try Stepwise in Reharm Lab.'
  );

  const route = '/tools/tonnetz/';
  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Interactive Explorer · Neo-Riemannian Geometry</p>
  <h1>Tonnetz Lattice Explorer</h1>
  <p class="lead">
    Click any triangle on the lattice to hear that triad, or trigger <strong>P</strong> (Parallel), <strong>R</strong> (Relative), and <strong>L</strong> (Leading-Tone Exchange) moves to watch single-finger voice leading happen in real time.
  </p>
</section>

<section class="card explorer-stage" data-widget="tonnetz-explorer">
  <div class="stage-bar">
    <div class="tonnetz-readout">
      <span class="badge badge--accent">Active Triad</span>
      <strong id="tonnetz-active-symbol">C</strong>
      <span class="muted mono" id="tonnetz-active-notes">C4 – E4 – G4</span>
      <a class="text-link" id="tonnetz-chord-link" href="${routeToHref('/chords/c-major/')}">Open chord page →</a>
    </div>
    <div class="stage-controls">
      <button class="btn btn--primary btn--sm" type="button" data-action="tonnetz-op" data-op="P" title="Parallel: swap Major and Minor (moves 3rd by 1 semitone)">P (Parallel)</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="tonnetz-op" data-op="R" title="Relative: swap Major and relative Minor (moves 1 note by whole step)">R (Relative)</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="tonnetz-op" data-op="L" title="Leading-Tone Exchange: swap root/5th by 1 semitone">L (Leading-Tone)</button>
      <button class="btn btn--ghost btn--sm" type="button" data-action="tonnetz-play">▶ Hear Triad</button>
    </div>
  </div>

  <div class="tonnetz-wrap" id="tonnetz-canvas">${tonnetzSvg}</div>
  <div class="piano-wrap" id="tonnetz-piano">${pianoSvg}</div>

  <div class="stage-footer">
    <div class="chip-grid">
      <button class="chip" type="button" data-action="tonnetz-preset" data-tri="U:0,0">Reset to C Major</button>
      <button class="chip" type="button" data-action="tonnetz-preset" data-tri="D:-1,0">A Minor</button>
      <button class="chip" type="button" data-action="tonnetz-preset" data-tri="U:0,1">E Major</button>
      <button class="chip" type="button" data-action="tonnetz-preset" data-tri="U:-1,1">A♭ Major</button>
    </div>
    <span class="muted" id="tonnetz-move-note">Click a triangle or press P / R / L.</span>
  </div>
</section>

<section class="grid-2 section">
  <div class="card prose-card">
    <h2>Reading the Tonnetz Grid</h2>
    <p>
      The Tonnetz maps pitch classes by pure harmonic intervals instead of keyboard height. Moving left-to-right traces Perfect 5ths (C → G → D → A), moving diagonally up-right traces Major 3rds (C → E → G♯), and the third axis traces Minor 3rds. Every upward triangle forms a major triad; every downward triangle forms a minor triad.
    </p>
    <p>
      Two triangles sharing a boundary edge share two of their three notes. That makes the Tonnetz a direct map of parsimonious voice leading: crossing any edge changes just one pitch by one or two semitones.
    </p>
  </div>
  <div class="card prose-card">
    <h2>What P, R, and L Do</h2>
    <p>
      <strong>P (Parallel)</strong> keeps the root and 5th stationary and nudges the 3rd by one semitone (C major ↔ C minor). <strong>R (Relative)</strong> shifts one note by a whole step to toggle between relative major and minor (C major ↔ A minor). <strong>L (Leading-Tone Exchange)</strong> steps the root down—or the minor 5th up—by a single half step (C major ↔ E minor).
    </p>
    <p>
      Read the companion essay <a href="${routeToHref('/guides/the-tonnetz-in-plain-language/')}">The Tonnetz in Plain Language</a> for progression chains and film-scoring applications.
    </p>
  </div>
</section>

${practiceCard}
`;

  const title = 'Interactive Tonnetz Lattice Explorer (P, R, L Moves) | Harmony Atlas';
  const description =
    'Explore the musical Tonnetz online: click major and minor triangles, apply Neo-Riemannian P, R, and L transformations, and hear smooth voice leading on a synced piano.';

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'tool',
    title,
    description,
    searchRecord: {
      t: 'Tonnetz Explorer',
      s: 'Interactive Neo-Riemannian lattice with P, R, L moves & piano sync',
      u: route,
      k: 'Tool',
      a: 'neo-riemannian hex grid voice leading',
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Tools', route },
        { label: 'Tonnetz Explorer', route },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="tool-tonnetz"',
    }),
    indexable: true,
  };
}

export function buildCircleOfFifthsExplorerPage(): BuiltPage {
  const cofSvg = renderCircleOfFifthsSvg({
    activeMajorPc: 0,
    interactive: true,
    ariaLabel: 'Interactive Circle of Fifths wheel',
  });

  const game = pickGameForPage('tool-cof');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Put key signatures and harmonic spice into practice by reharmonizing a 4-bar tune in Reharm.'
  );

  const cEntry = CIRCLE_OF_FIFTHS[0]!;
  const route = '/tools/circle-of-fifths/';

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Interactive Explorer · All 12 Major &amp; Relative Minor Keys</p>
  <h1>Circle of Fifths Explorer</h1>
  <p class="lead">
    Click any key wedge around the wheel to inspect its key signature, relative minor, seven diatonic seventh chords, and audition its I–IV–V–I or ii–V–I cadence immediately.
  </p>
</section>

<section class="card explorer-stage" data-widget="cof-explorer">
  <div class="grid-2 cof-layout">
    <div class="visual-center" id="cof-wheel">${cofSvg}</div>
    <div class="cof-inspector">
      <div class="stage-bar">
        <div>
          <span class="badge badge--accent">Selected Key</span>
          <h2 id="cof-key-heading">${escapeXml(cEntry.majorRootDisplay)} Major / ${escapeXml(cEntry.minorRootDisplay)} Minor</h2>
          <p class="muted" id="cof-sig-label">${escapeXml(cEntry.accidentalsLabel)}</p>
        </div>
        <div class="stage-controls">
          <button class="btn btn--primary btn--sm" type="button" data-action="cof-play-iivi">▶ Hear ii–V–I</button>
          <button class="btn btn--secondary btn--sm" type="button" data-action="cof-play-scale">Play Scale</button>
        </div>
      </div>
      <div id="cof-diatonic-list" class="chip-grid">
        <a class="chip" href="${routeToHref('/chords/c-major-7/')}">I: Cmaj7</a>
        <a class="chip" href="${routeToHref('/chords/d-minor-7/')}">ii: Dm7</a>
        <a class="chip" href="${routeToHref('/chords/e-minor-7/')}">iii: Em7</a>
        <a class="chip" href="${routeToHref('/chords/f-major-7/')}">IV: Fmaj7</a>
        <a class="chip" href="${routeToHref('/chords/g-dominant-7/')}">V: G7</a>
        <a class="chip" href="${routeToHref('/chords/a-minor-7/')}">vi: Am7</a>
        <a class="chip" href="${routeToHref('/chords/b-half-diminished-7/')}">viiø: Bm7♭5</a>
      </div>
      <div class="cof-links">
        <a class="text-link" id="cof-major-link" href="${routeToHref(`/scales/${cEntry.majorSlug}/`)}">Open C Major Scale →</a>
        <a class="text-link" id="cof-minor-link" href="${routeToHref(`/scales/${cEntry.minorSlug}/`)}">Open A Minor Scale →</a>
      </div>
    </div>
  </div>
</section>

<section class="grid-2 section">
  <div class="card prose-card">
    <h2>Why Keys Sit a Fifth Apart</h2>
    <p>
      Step clockwise around the Circle of Fifths (C → G → D → A → E → B → F♯) and each new key shares six of seven notes with the previous one, raising only the fourth degree by a half step to create a new sharp leading tone. Step counter-clockwise (C → F → B♭ → E♭ → A♭ → D♭ → G♭) and each key lowers its seventh degree by a half step to add one flat.
    </p>
    <p>
      Adjacent wedges are therefore the smoothest possible destinations for modulations and secondary dominants, while keys on opposite sides of the wheel sit a tritone apart.
    </p>
  </div>
  <div class="card prose-card">
    <h2>Using the Circle for Reharmonization &amp; Practice</h2>
    <p>
      Reading counter-clockwise gives the exact root motion of standard jazz and pop turnarounds: iii → vi → ii → V → I. When practicing voicings or scales in all twelve keys, moving around the circle in fourths (counter-clockwise) ensures your ears hear every change as a natural dominant-to-tonic resolution rather than an arbitrary jump.
    </p>
  </div>
</section>

${practiceCard}
`;

  const title = 'Interactive Circle of Fifths Explorer | Harmony Atlas';
  const description =
    'Click any wedge on the interactive Circle of Fifths to explore all 12 major and relative minor keys, key signatures, diatonic chords, and playable ii–V–I cadences.';

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'tool',
    title,
    description,
    searchRecord: {
      t: 'Circle of Fifths Explorer',
      s: '12 major & relative minor keys, key signatures, playable cadences',
      u: route,
      k: 'Tool',
      a: 'key signature wheel fourths',
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Tools', route },
        { label: 'Circle of Fifths', route },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="tool-cof"',
    }),
    indexable: true,
  };
}

export function buildChordFinderPage(): BuiltPage {
  const pianoSvg = renderPianoSvg({
    startMidi: 48,
    endMidi: 83,
    activeMidis: [],
    ariaLabel: '3-octave interactive MIDI chord finder keyboard',
  });

  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: [],
    rootPc: 0,
    centerLabel: '—',
    subLabel: 'Play 3+ notes',
    ariaLabel: 'Live pitch-class circle for detected chord',
  });

  const tonnetzSvg = renderTonnetzSvg({
    activePcs: [],
    rootPc: 0,
    ariaLabel: 'Live Tonnetz highlight for detected chord',
  });

  const game = pickGameForPage('tool-finder');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Ready to test chord recognition speed? Play sinking chord bulkheads on MIDI or keyboard in Chord Trench.'
  );

  const route = '/tools/chord-finder/';

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">MIDI Play-Along &amp; Reverse Chord Detector</p>
  <h1>What Am I Playing? — Live Chord Finder</h1>
  <p class="lead">
    Connect a USB MIDI keyboard, click keys below, or use your computer keyboard (A–K row) to detect triads, seventh chords, slash inversions, altered dominants, and rootless Bill Evans voicings in real time.
  </p>
</section>

<section class="card explorer-stage" data-widget="chord-finder">
  <div class="finder-readout">
    <div>
      <span class="badge badge--accent" id="finder-midi-badge">Checking Web MIDI…</span>
      <div class="finder-symbol" id="finder-symbol">Play notes to detect</div>
      <div class="muted" id="finder-quality">Supports triads, 7ths, extensions, slash chords, and rootless A/B voicings.</div>
      <div class="finder-alts" id="finder-alternates"></div>
    </div>
    <div class="finder-actions">
      <label class="toggle-chip">
        <input type="checkbox" id="finder-hold-toggle" checked>
        <span>Hold / Latch Clicked Keys</span>
      </label>
      <button class="btn btn--secondary btn--sm" type="button" data-action="finder-play">▶ Play Held</button>
      <button class="btn btn--ghost btn--sm" type="button" data-action="finder-clear">Clear Notes</button>
      <a class="btn btn--primary btn--sm" id="finder-page-link" href="${routeToHref('/chords/c-major-7/')}" hidden>Open Chord Page →</a>
    </div>
  </div>

  <div class="piano-wrap" id="finder-piano">${pianoSvg}</div>

  <div class="stage-footer">
    <span class="muted">Active MIDI notes: <strong class="mono" id="finder-active-notes">None</strong></span>
    <span class="muted">QWERTY shortcuts: Z–M (C3–B3), Q–U (C4–B4)</span>
  </div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Live Pitch-Class Circle</h2>
    <div class="visual-center" id="finder-circle">${circleSvg}</div>
  </div>
  <div class="card">
    <h2>Live Tonnetz Highlight</h2>
    <div class="visual-center" id="finder-tonnetz">${tonnetzSvg}</div>
  </div>
</section>

<section class="grid-2 section">
  <div class="card prose-card">
    <h2>How the Chord Detector Evaluates Your Voicing</h2>
    <p>
      Standard chord finders break the moment you leave out the root or invert a seventh chord. Harmony Atlas evaluates both rooted/slash candidates (putting the lowest sounding note after a slash, such as Cmaj7/E) and jazz rootless A-form and B-form templates (such as B–E–F–A detecting as G13 Rootless A-Form, or F–A–C–E flagging Dm9 Rootless alongside Fmaj7).
    </p>
    <p>
      Everything runs deterministically in your browser with zero audio recording or network traffic—your MIDI stream never leaves your device.
    </p>
  </div>
  <div class="card prose-card">
    <h2>Try These Test Shapes</h2>
    <ul class="bullet-list">
      <li><strong>C4–E4–G4–B4:</strong> Detects Cmaj7 (Major 7th) with link straight to the Cmaj7 reference page.</li>
      <li><strong>E4–G4–B4–C5:</strong> Detects Cmaj7/E (first inversion slash chord) plus Am9 rootless alternate.</li>
      <li><strong>B3–E4–F4–A4:</strong> Detects G13 (Rootless A-Form) even though G is omitted.</li>
      <li><strong>F3–A3–B3–E4:</strong> Detects G13 (Rootless B-Form) ready for Bill Evans ii–V–I comping.</li>
    </ul>
  </div>
</section>

${practiceCard}
`;

  const title = 'What Am I Playing? Live MIDI Chord Finder | Harmony Atlas';
  const description =
    'Plug in a MIDI keyboard or click keys on screen to detect chords in real time: triads, 7ths, inversions, altered dominants, and rootless jazz A/B voicings.';

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'tool',
    title,
    description,
    searchRecord: {
      t: 'What Am I Playing? (MIDI Chord Finder)',
      s: 'Real-time MIDI & keyboard chord detector including rootless voicings',
      u: route,
      k: 'Tool',
      a: 'reverse chord finder midi detector play along',
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Tools', route },
        { label: 'What Am I Playing?', route },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="tool-finder"',
    }),
    indexable: true,
  };
}
