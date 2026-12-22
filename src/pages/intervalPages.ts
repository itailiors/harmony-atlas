import { buildIntervalEditorial } from '../content/intervalProse';
import { pickGameForPage, renderPracticeCardHtml, renderReharmLabCardHtml } from '../content/reharmGames';
import { escapeXml, renderPianoSvg, renderPitchClassCircleSvg } from '../content/svgRender';
import { CANONICAL_INTERVAL_PAGES, CANONICAL_ROOTS, type IntervalSpec, mod12, parseSpelledPitch, simplifyPitch, transposePitch } from '../engine';
import { type BuiltPage, fitTitle, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildIntervalIndexPage(): BuiltPage {
  const game = pickGameForPage('interval');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Sharpen your interval ears by spotting wrong thirds, wrong sevenths, and out-of-key tones inside real loops.'
  );

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Interval Reference · 13 Chromatic Intervals from Unison to Octave</p>
  <h1>Musical Intervals &amp; Acoustic Ratios</h1>
  <p class="lead">
    Every chord and scale is built from intervals. Explore all thirteen chromatic intervals with playable harmonic and melodic examples, exact semitone counts, inversions, and acoustic ratios.
  </p>
</section>

<section class="prose-card card">
  <h2>Understanding Interval Names and Quality</h2>
  <p>
    An interval measures the pitch distance between two notes in two ways at once: its letter span (2nd, 3rd, 4th, 5th, 6th, 7th) and its exact semitone count. Perfect intervals (Unison, 4th, 5th, Octave) form the open structural frame of harmony, while Major, Minor, Augmented, and Diminished intervals determine chord color and forward pull. Notice that inverting any interval inside an octave flips its quality—Major becomes Minor, Augmented becomes Diminished, Perfect stays Perfect—and the semitones always add up to 12.
  </p>
</section>

<section class="card section">
  <h2>All 13 Chromatic Intervals</h2>
  <div class="matrix-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Interval</th>
          <th scope="col">Symbol</th>
          <th scope="col">Semitones</th>
          <th scope="col">Cents</th>
          <th scope="col">Just Ratio</th>
          <th scope="col">Character</th>
        </tr>
      </thead>
      <tbody>
        ${CANONICAL_INTERVAL_PAGES.map(
          (iv) => `<tr>
          <td><a href="${routeToHref(`/intervals/${iv.slug}/`)}"><strong>${escapeXml(iv.name)}</strong></a></td>
          <td class="mono">${escapeXml(iv.symbol)}</td>
          <td class="mono">${iv.semitones}</td>
          <td class="mono">${iv.cents}</td>
          <td class="mono">${escapeXml(iv.justRatio)}</td>
          <td class="muted">${escapeXml(iv.consonance)}</td>
        </tr>`
        ).join('')}
      </tbody>
    </table>
  </div>
</section>

${practiceCard}
`;

  const title = 'Musical Intervals Reference (Unison to Octave) | Harmony Atlas';
  const description =
    'Interactive guide to all 13 musical intervals: semitones, cents, just ratios, inversions, piano diagrams, and playable harmonic/melodic audio.';

  return {
    route: '/intervals/',
    filePath: routeToFilePath('/intervals/'),
    type: 'interval-index',
    title,
    description,
    searchRecord: {
      t: 'All Intervals (13)',
      s: 'Unison, 2nds, 3rds, 4ths, Tritone, 5ths, 6ths, 7ths, Octave',
      u: '/intervals/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/intervals/',
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Intervals', route: '/intervals/' },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="interval-index"',
    }),
    indexable: true,
  };
}

export function buildSingleIntervalPage(spec: IntervalSpec): BuiltPage {
  const editorial = buildIntervalEditorial(spec);
  const baseMidi = 60; // C4
  const topMidi = baseMidi + spec.semitones;
  const activeMidis = spec.semitones === 0 ? [baseMidi] : [baseMidi, topMidi];

  const rootExamples = CANONICAL_ROOTS.map((r) => {
    const start = parseSpelledPitch(r.ascii);
    const target = simplifyPitch(transposePitch(start, spec));
    const startMidi = 60 + (r.pc >= 8 ? r.pc - 12 : r.pc);
    return {
      rootAscii: r.ascii,
      rootDisplay: r.display,
      targetDisplay: target.display,
      midis: spec.semitones === 0 ? [startMidi] : [startMidi, startMidi + spec.semitones],
    };
  });

  const pianoSvg = renderPianoSvg({
    startMidi: 55,
    endMidi: 79,
    activeMidis,
    rootPc: 0,
    guidePcs: [mod12(spec.semitones)],
    ariaLabel: `Piano showing ${spec.name} from C4`,
  });

  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: spec.semitones === 0 ? [0] : [0, mod12(spec.semitones)],
    rootPc: 0,
    guidePcs: [mod12(spec.semitones)],
    centerLabel: spec.symbol,
    subLabel: `${spec.semitones} semitones`,
    ariaLabel: `Pitch-class circle for ${spec.name}`,
  });

  const game = pickGameForPage('interval');
  const practiceCard = renderPracticeCardHtml(
    game,
    `Practice catching ${spec.name.toLowerCase()} errors inside live melodies and bass lines.`
  );

  const route = `/intervals/${spec.slug}/`;

  const mainHtml = `
<section class="page-hero">
  <div class="page-hero__top">
    <div>
      <p class="eyebrow">Interval Reference · ${escapeXml(spec.quality.toUpperCase())}</p>
      <h1>${escapeXml(spec.name)} (${escapeXml(spec.symbol)})</h1>
      <p class="lead">
        Span: <strong>${spec.semitones} semitone${spec.semitones === 1 ? '' : 's'}</strong> · Cents: <strong class="mono">${spec.cents}</strong> · Just Ratio: <strong class="mono">${escapeXml(spec.justRatio)}</strong> · Classification: <strong>${escapeXml(spec.consonance)}</strong>
      </p>
    </div>
    <div class="hero-quick-facts card card--compact">
      <div><span class="muted">Inversion</span><strong><a href="${routeToHref(`/intervals/${editorial.inversionSpec.slug}/`)}">${escapeXml(editorial.inversionSpec.name)}</a></strong></div>
      <div><span class="muted">Formula</span><strong class="mono">${escapeXml(spec.shortFormula)}</strong></div>
      <div><span class="muted">C example</span><strong>C → ${escapeXml(editorial.examplePairs[0]!.to)}</strong></div>
    </div>
  </div>
</section>

<section class="card interactive-stage" data-widget="interval-stage" data-midis='${JSON.stringify(activeMidis)}' data-roots='${escapeXml(JSON.stringify(rootExamples))}'>
  <div class="stage-bar">
    <label class="inline-field">
      <span class="muted">Start Note</span>
      <select id="interval-root-select" aria-label="Choose starting note for interval">
        ${rootExamples.map((ex) => `<option value="${ex.rootAscii}"${ex.rootAscii === 'C' ? ' selected' : ''}>${escapeXml(ex.rootDisplay)} → ${escapeXml(ex.targetDisplay)}</option>`).join('')}
      </select>
    </label>
    <div class="stage-controls">
      <button class="btn btn--primary btn--sm" type="button" data-action="play-chord">▶ Play Harmonic</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="play-scale-up">Ascending</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="play-scale-down">Descending</button>
    </div>
  </div>
  <div class="piano-wrap" data-piano-container>${pianoSvg}</div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>All 12 Keys from Root to Target</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Root</th>
          <th scope="col">Target (${escapeXml(spec.symbol)})</th>
          <th scope="col">Chord on Root</th>
        </tr>
      </thead>
      <tbody>
        ${CANONICAL_ROOTS.map((r) => {
          const target = simplifyPitch(transposePitch(parseSpelledPitch(r.ascii), spec));
          const chordSlug = `${r.slug}-${spec.semitones === 3 ? 'minor' : 'major'}`;
          return `<tr>
            <td><strong>${escapeXml(r.display)}</strong></td>
            <td><strong>${escapeXml(target.display)}</strong></td>
            <td><a href="${routeToHref(`/chords/${chordSlug}/`)}">${escapeXml(r.display)}${spec.semitones === 3 ? 'm' : ''}</a></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <div class="card">
    <h2>Pitch-Class Span</h2>
    <div class="visual-center">${circleSvg}</div>
  </div>
</section>

<section class="card prose-card section">
  <h2>How the ${escapeXml(spec.name)} Sounds &amp; Functions</h2>
  ${editorial.overviewParagraphs.map((p) => `<p>${escapeXml(p)}</p>`).join('')}
</section>

<section class="card section">
  <h2>Frequently Asked Questions</h2>
  <dl class="faq-list">
    ${editorial.faqs
      .map(
        (f) => `<div class="faq-item">
      <dt>${escapeXml(f.q)}</dt>
      <dd>${escapeXml(f.a)}</dd>
    </div>`
      )
      .join('')}
  </dl>
</section>

${spec.slug === 'tritone' ? renderReharmLabCardHtml('Hear tritone substitutions at work in a full tune.') : ''}
${practiceCard}
`;

  const plural = spec.semitones === 1 ? '' : 's';
  const title = fitTitle(
    `${spec.name} (${spec.semitones} Semitone${plural}) — Interval Guide & Audio | Harmony Atlas`,
    `${spec.name} (${spec.semitones} Semitone${plural}) — Interval | Harmony Atlas`,
    `${spec.name} — Interval | Harmony Atlas`,
    `${spec.name} — Interval`
  );
  const description = `Hear and play the ${spec.name} (${spec.symbol}, ${spec.semitones} semitone${plural}, ${spec.justRatio} ratio): piano diagram, 12-root table, inversion, and musical uses.`;

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'interval',
    title,
    description,
    searchRecord: {
      t: `${spec.name} (${spec.symbol})`,
      s: `${spec.semitones} semitones · ${spec.consonance}`,
      u: route,
      k: 'Interval',
      a: `${spec.shortFormula} ${spec.justRatio}`,
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Intervals', route: '/intervals/' },
        { label: spec.name, route },
      ],
      mainHtml,
      faqs: editorial.faqs,
      pageDataAttr: 'data-page-type="interval"',
    }),
    indexable: true,
  };
}
