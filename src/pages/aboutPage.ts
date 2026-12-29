import { pickGameForPage, renderPracticeCardHtml } from '../content/reharmGames';
import { type BuiltPage, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildAboutPage(): BuiltPage {
  const game = pickGameForPage('home');
  const practiceCard = renderPracticeCardHtml(
    game,
    'When you finish exploring voicings and scales, visit Reharm Daily for a fresh five-minute theory puzzle.'
  );

  const route = '/about/';
  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">About Harmony Atlas</p>
  <h1>A Fast, Playable Reference Built for Working Musicians</h1>
  <p class="lead">
    Harmony Atlas is a static, zero-tracking music-theory reference where every chord, scale, mode, interval, and progression is computed from a deterministic theory engine and rendered directly to playable visuals.
  </p>
</section>

<section class="grid-2 section">
  <div class="card prose-card">
    <h2>Design Principles</h2>
    <p>
      Most online chord and scale charts suffer from three problems: silent static diagrams, sloppy enharmonic spellings (mixing F♯ and G♭ inside the same chord), and bloated pages packed with ads or trackers. Harmony Atlas takes the opposite approach.
    </p>
    <ul class="bullet-list">
      <li><strong>Exact Enharmonic Spelling:</strong> Every pitch is computed by diatonic letter steps and accidental arithmetic—so F♯maj7 spells E♯ and G♯ major spells F♯♯.</li>
      <li><strong>Zero Runtime Network Requests:</strong> Audio comes from a pure Web Audio electric-piano synthesizer, visuals are crisp inline SVGs, and instant search loads one compact local index.</li>
      <li><strong>Real-Time MIDI Support:</strong> Any page's keyboard and the dedicated Chord Finder respond to USB MIDI controllers right in the browser.</li>
    </ul>
  </div>

  <div class="card prose-card">
    <h2>What Is Inside Phase 1</h2>
    <p>
      The current release pre-renders 669 reference pages covering 288 chords (12 roots × 24 qualities), 336 scales and modes (12 roots × 28 collections), 16 transposable progressions, 13 chromatic intervals, 6 practical essays, and 3 interactive harmony explorers.
    </p>
    <p>
      Start anywhere: browse the <a href="${routeToHref('/chords/')}">Chord Dictionary</a>, test your fingers on <a href="${routeToHref('/tools/chord-finder/')}">What Am I Playing?</a>, or trace single-finger voice leading in the <a href="${routeToHref('/tools/tonnetz/')}">Tonnetz Explorer</a>.
    </p>
  </div>
</section>

${practiceCard}
`;

  const title = 'About Harmony Atlas | Playable Music Theory Reference';
  const description =
    'Learn how Harmony Atlas computes exact enharmonic chord and scale spellings, synthesizes sound with Web Audio, and links to Reharm Lab and the daily theory games.';

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'about',
    title,
    description,
    searchRecord: {
      t: 'About Harmony Atlas',
      s: 'Zero-tracking, offline-capable music theory engine & reference',
      u: route,
      k: 'Page',
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'About', route },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="about"',
    }),
    indexable: true,
  };
}

export function buildNotFoundPage(): BuiltPage {
  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">404 · Page Not Found</p>
  <h1>That chord or scale isn’t at this address.</h1>
  <p class="lead">
    Try pressing <kbd>/</kbd> (or clicking Search in the top bar) to jump straight to any chord, mode, progression, or explorer—or head back to one of the main sections below.
  </p>
  <div class="hero__actions">
    <a class="btn btn--primary" href="${routeToHref('/')}">Back to Home</a>
    <a class="btn btn--secondary" href="${routeToHref('/chords/')}">Browse Chords</a>
    <a class="btn btn--ghost" href="${routeToHref('/scales/')}">Browse Scales</a>
    <a class="btn btn--ghost" href="${routeToHref('/tools/chord-finder/')}">Open Chord Finder</a>
  </div>
</section>

<section class="card prose-card section">
  <h2>Looking for a Specific Enharmonic Spelling?</h2>
  <p>
    Harmony Atlas uses canonical root slugs for black keys (for example <code>db</code>, <code>eb</code>, <code>f-sharp</code>, <code>ab</code>, and <code>bb</code>), while the search bar matches both sharp and flat names such as C♯m7 or G♭maj7 automatically.
  </p>
</section>
`;

  const title = 'Page Not Found (404) | Harmony Atlas';
  const description = 'The requested Harmony Atlas page could not be found. Search chords, scales, modes, progressions, and interactive harmony tools.';

  return {
    route: '/404.html',
    filePath: '404.html',
    type: 'not-found',
    title,
    description,
    html: renderPageDocument({
      route: '/404.html',
      title,
      description,
      breadcrumbs: [{ label: 'Home', route: '/' }],
      mainHtml,
      indexable: false,
      pageDataAttr: 'data-page-type="404"',
    }),
    indexable: false,
  };
}
