import { GUIDE_ARTICLES } from '../content/articles';
import { pickGameForPage, renderPracticeCardHtml } from '../content/reharmGames';
import {
  renderCircleOfFifthsSvg,
  renderPianoSvg,
  renderPitchClassCircleSvg,
  renderTonnetzSvg,
} from '../content/svgRender';
import { buildChord, buildChordVoicings } from '../engine';
import { SITE_CONFIG } from '../site.config';
import { type BuiltPage, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildHomePage(): BuiltPage {
  const featured = buildChord('C', 'maj9');
  const voicings = buildChordVoicings(featured);
  const rootlessA = voicings.find((v) => v.id === 'rootless-a') ?? voicings[0]!;
  const noteByMidi = new Map(rootlessA.notes.map((n) => [n.midi, n.label.replace(/\d+$/, '')]));

  const pianoSvg = renderPianoSvg({
    startMidi: 48,
    endMidi: 72,
    activeMidis: rootlessA.midis,
    rootPc: featured.root.pc,
    guidePcs: featured.guideTones.map((g) => g.pitch.pc),
    preferFlats: featured.preferFlats,
    labelByMidi: noteByMidi,
    ariaLabel: 'Interactive Cmaj9 rootless A-form piano diagram',
  });

  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: featured.pitchClasses,
    rootPc: featured.root.pc,
    guidePcs: featured.guideTones.map((g) => g.pitch.pc),
    preferFlats: featured.preferFlats,
    centerLabel: featured.symbolDisplay,
    subLabel: 'Rootless A: E–G–B–D',
    ariaLabel: 'Cmaj9 pitch-class polygon',
  });

  const miniTonnetz = renderTonnetzSvg({
    activePcs: [0, 4, 7],
    rootPc: 0,
    triadMatch: 'major',
    ariaLabel: 'Tonnetz lattice preview highlighting C major',
  });

  const miniCof = renderCircleOfFifthsSvg({
    activeMajorPc: 0,
    ariaLabel: 'Circle of fifths centered on C major',
  });

  const popularChords = [
    { label: 'Cmaj7', route: '/chords/c-major-7/' },
    { label: 'Dm9', route: '/chords/d-minor-9/' },
    { label: 'G7alt', route: '/chords/g-altered-dominant/' },
    { label: 'F♯maj7', route: '/chords/f-sharp-major-7/' },
    { label: 'B♭13', route: '/chords/bb-dominant-13/' },
    { label: 'Am7♭5', route: '/chords/a-half-diminished-7/' },
    { label: 'E♭maj9', route: '/chords/eb-major-9/' },
    { label: 'G7♯11', route: '/chords/g-dominant-7-sharp-11/' },
  ];

  const popularScales = [
    { label: 'D Dorian', route: '/scales/d-dorian/' },
    { label: 'C Lydian', route: '/scales/c-lydian/' },
    { label: 'G Mixolydian', route: '/scales/g-mixolydian/' },
    { label: 'G Altered', route: '/scales/g-altered/' },
    { label: 'A Harmonic Minor', route: '/scales/a-harmonic-minor/' },
    { label: 'D♭ Lydian Dominant', route: '/scales/db-lydian-dominant/' },
    { label: 'C Minor Blues', route: '/scales/c-blues/' },
    { label: 'E Phrygian Dominant', route: '/scales/e-phrygian-dominant/' },
  ];

  const popularProgressions = [
    { label: 'Major ii–V–I in C', route: '/progressions/ii-v-i-in-c/' },
    { label: 'Minor iiø–V7alt–i', route: '/progressions/minor-ii-v-i-in-c/' },
    { label: 'Autumn-Leaves Cycle', route: '/progressions/autumn-leaves-cycle-in-c/' },
    { label: '12-Bar Jazz Blues', route: '/progressions/12-bar-jazz-blues-in-c/' },
    { label: 'Tritone-Sub ii–♭II7–I', route: '/progressions/tritone-sub-ii-v-i-in-c/' },
    { label: 'Coltrane Changes', route: '/progressions/coltrane-changes-in-c/' },
  ];

  const game = pickGameForPage('home');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Once you hear how voicings and progressions move here, test your ears and speed on today’s daily sheet.'
  );

  const mainHtml = `
<section class="hero">
  <div class="hero__copy">
    <p class="eyebrow">Interactive Harmony Reference · 669 Pages · Playable Web Audio &amp; MIDI</p>
    <h1>Hear every chord, scale, mode, and progression on sight.</h1>
    <p class="hero__lead">
      Harmony Atlas pairs exact enharmonic spelling with playable keyboard diagrams, pitch-class polygons, and a live Neo-Riemannian Tonnetz—built for working pianists, arrangers, and producers.
    </p>
    <div class="hero__actions">
      <a class="btn btn--primary" href="${routeToHref('/chords/')}">Browse 288 Chords</a>
      <a class="btn btn--secondary" href="${routeToHref('/tools/chord-finder/')}">What Am I Playing? (MIDI)</a>
      <a class="btn btn--ghost" href="${routeToHref('/tools/tonnetz/')}">Open Tonnetz</a>
    </div>
    <dl class="hero__stats">
      <div><dt>288</dt><dd>Chord pages (12 × 24)</dd></div>
      <div><dt>336</dt><dd>Scale &amp; mode pages</dd></div>
      <div><dt>16</dt><dd>Transposable progressions</dd></div>
      <div><dt>0</dt><dd>External requests</dd></div>
    </dl>
  </div>

  <div class="hero__stage card" data-widget="chord-stage" data-midis='${JSON.stringify(rootlessA.midis)}'>
    <div class="stage-bar">
      <div>
        <span class="badge">Featured Voicing</span>
        <strong class="stage-title">Cmaj9 · Rootless A-Form</strong>
      </div>
      <div class="stage-controls">
        <button class="btn btn--primary btn--sm" type="button" data-action="play-chord">▶ Play Chord</button>
        <button class="btn btn--secondary btn--sm" type="button" data-action="play-arp">Arpeggio</button>
        <a class="btn btn--ghost btn--sm" href="${routeToHref('/chords/c-major-9/')}">Inspect Cmaj9 →</a>
      </div>
    </div>
    <div class="piano-wrap">${pianoSvg}</div>
    <div class="hero__stage-meta">
      <span>Notes: <strong>E3 – G3 – B3 – D4</strong> (omits root C)</span>
      <span>Click any key to audition</span>
    </div>
  </div>
</section>

<section class="section">
  <div class="section__head">
    <h2>Three Interactive Harmony Explorers</h2>
    <p>Move beyond static chord charts with live voice-leading geometry, key relationships, and real-time MIDI chord detection.</p>
  </div>
  <div class="grid-3">
    <article class="card explorer-card">
      <div class="explorer-card__visual">${miniTonnetz}</div>
      <h3><a href="${routeToHref('/tools/tonnetz/')}">Tonnetz Lattice Explorer</a></h3>
      <p>Click major and minor triangles on the Neo-Riemannian grid and trigger single-finger P, R, and L moves while watching the piano track every voice.</p>
      <a class="text-link" href="${routeToHref('/tools/tonnetz/')}">Launch Tonnetz →</a>
    </article>
    <article class="card explorer-card">
      <div class="explorer-card__visual explorer-card__visual--square">${miniCof}</div>
      <h3><a href="${routeToHref('/tools/circle-of-fifths/')}">Circle of Fifths Explorer</a></h3>
      <p>Spin through all twelve major and relative minor keys, compare key signatures, hear diatonic ii–V–I cadences, and jump straight to any scale.</p>
      <a class="text-link" href="${routeToHref('/tools/circle-of-fifths/')}">Launch Circle of Fifths →</a>
    </article>
    <article class="card explorer-card">
      <div class="explorer-card__visual explorer-card__visual--square">${circleSvg}</div>
      <h3><a href="${routeToHref('/tools/chord-finder/')}">What Am I Playing? (MIDI)</a></h3>
      <p>Plug in a USB MIDI keyboard—or click notes on screen or QWERTY—to identify triads, slash inversions, altered dominants, and rootless Bill Evans voicings.</p>
      <a class="text-link" href="${routeToHref('/tools/chord-finder/')}">Launch Chord Finder →</a>
    </article>
  </div>
</section>

<section class="section">
  <div class="section__head">
    <h2>Jump Straight Into the Atlas</h2>
    <p>Every chord, scale, mode, and progression page is pre-computed with exact sharp/flat spelling, playable voicings, and compatible harmonies.</p>
  </div>
  <div class="grid-3">
    <div class="card">
      <h3>Essential Chords</h3>
      <p class="muted">All 12 roots across 24 triad, suspended, 6th, 7th, extended, and altered qualities.</p>
      <div class="chip-grid">
        ${popularChords.map((c) => `<a class="chip" href="${routeToHref(c.route)}">${c.label}</a>`).join('')}
      </div>
      <a class="text-link" href="${routeToHref('/chords/')}">View full chord matrix →</a>
    </div>
    <div class="card">
      <h3>Scales &amp; Modes</h3>
      <p class="muted">Major, harmonic minor, melodic minor, pentatonic, blues, whole-tone, and diminished.</p>
      <div class="chip-grid">
        ${popularScales.map((s) => `<a class="chip" href="${routeToHref(s.route)}">${s.label}</a>`).join('')}
      </div>
      <a class="text-link" href="${routeToHref('/scales/')}">View all 336 scales →</a>
    </div>
    <div class="card">
      <h3>Transposable Progressions</h3>
      <p class="muted">Audition cadences with smooth voice leading, rootless grips, and live 12-key transposition.</p>
      <div class="chip-grid">
        ${popularProgressions.map((p) => `<a class="chip" href="${routeToHref(p.route)}">${p.label}</a>`).join('')}
      </div>
      <a class="text-link" href="${routeToHref('/progressions/')}">Browse all 16 progressions →</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="section__head">
    <h2>Practical Theory Guides</h2>
    <p>Plain-English field notes for pianists and producers, with playable audio examples embedded right in the text.</p>
  </div>
  <div class="grid-3">
    ${GUIDE_ARTICLES.map(
      (a) => `<article class="card guide-card">
      <span class="badge">${a.category} · ${a.readingTime}</span>
      <h3><a href="${routeToHref(`/guides/${a.slug}/`)}">${a.title}</a></h3>
      <p>${a.subtitle}</p>
      <a class="text-link" href="${routeToHref(`/guides/${a.slug}/`)}">Read guide →</a>
    </article>`
    ).join('')}
  </div>
</section>

${practiceCard}
`;

  const title = 'Harmony Atlas — Playable Music Theory Reference for Pianists & Producers';
  const description =
    'Interactive music theory atlas with 669 playable pages: chords, scales, modes, progressions, intervals, Tonnetz explorer, Circle of Fifths, and MIDI chord finder.';

  return {
    route: '/',
    filePath: routeToFilePath('/'),
    type: 'home',
    title,
    description,
    searchRecord: {
      t: 'Harmony Atlas Home',
      s: 'Interactive chords, scales, progressions, Tonnetz, and MIDI chord finder',
      u: '/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/',
      title,
      description,
      breadcrumbs: [{ label: 'Home', route: '/' }],
      mainHtml,
      pageDataAttr: 'data-page-type="home"',
    }),
    indexable: true,
  };
}
