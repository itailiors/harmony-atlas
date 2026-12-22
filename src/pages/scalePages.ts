import { buildScaleEditorial } from '../content/scaleProse';
import { pickGameForPage, renderPracticeCardHtml } from '../content/reharmGames';
import {
  escapeXml,
  renderCircleOfFifthsSvg,
  renderPianoSvg,
  renderPitchClassCircleSvg,
} from '../content/svgRender';
import {
  buildScale,
  buildScaleMidiNotes,
  CANONICAL_ROOTS,
  getDiatonicChords,
  getRelativeAndParallelScales,
  SCALE_DEFINITIONS,
  type ScaleFamily,
} from '../engine';
import { type BuiltPage, fitTitle, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildScaleIndexPage(): BuiltPage {
  const families: ScaleFamily[] = [
    'Major & Modes',
    'Harmonic Minor & Modes',
    'Melodic Minor & Modes',
    'Pentatonic, Blues & Symmetric',
  ];

  const blocks = families
    .map((fam) => {
      const defs = SCALE_DEFINITIONS.filter((d) => d.family === fam);
      return `
<section class="section">
  <h2>${escapeXml(fam)}</h2>
  <div class="matrix-wrap">
    <table class="matrix-table">
      <thead>
        <tr>
          <th scope="col">Scale / Mode</th>
          ${CANONICAL_ROOTS.map((r) => `<th scope="col">${r.display}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${defs
          .map(
            (def) => `<tr>
          <th scope="row">${escapeXml(def.name)} <span class="muted mono">${escapeXml(def.formula.join(' '))}</span></th>
          ${CANONICAL_ROOTS.map((r) => {
            const s = buildScale(r.ascii, def.id);
            return `<td><a class="matrix-cell" href="${routeToHref(`/scales/${s.slug}/`)}">${escapeXml(r.display)}</a></td>`;
          }).join('')}
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</section>`;
    })
    .join('\n');

  const game = pickGameForPage('scale');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Train your ear to spot out-of-key scale degrees and wrong-mode bugs inside live 4-bar grooves.'
  );

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Scale &amp; Mode Reference · 12 Roots × 28 Scales = 336 Pages</p>
  <h1>Scales &amp; Modes Directory</h1>
  <p class="lead">
    Inspect all seven modes of Major, Harmonic Minor, and Melodic Minor alongside Pentatonics, Blues, Whole-Tone, and both Diminished octatonic scales—in every key with strict enharmonic spelling.
  </p>
</section>

<section class="prose-card card">
  <h2>Practical Scale Families</h2>
  <p>
    Every scale page includes ascending/descending Web Audio playback, an interactive keyboard diagram, pitch-class circle geometry, diatonic triad and seventh chords built on each degree (for seven-note scales), and direct links to relative, parallel, and Circle-of-Fifths neighbors. For help hearing modes by brightness rather than rote parent-key math, read <a href="${routeToHref('/guides/the-modes-practically/')}">The Modes, Practically</a>.
  </p>
</section>

${blocks}
${practiceCard}
`;

  const title = 'Scales & Modes Directory: 336 Playable Scales | Harmony Atlas';
  const description =
    'Explore 336 playable scale and mode pages across all 12 roots: Major, Dorian, Phrygian, Lydian, Mixolydian, Harmonic & Melodic Minor modes, Blues, and Symmetric scales.';

  return {
    route: '/scales/',
    filePath: routeToFilePath('/scales/'),
    type: 'scale-index',
    title,
    description,
    searchRecord: {
      t: 'All Scales & Modes (336)',
      s: 'Major, Harmonic Minor, Melodic Minor modes, Pentatonics, Blues, Diminished',
      u: '/scales/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/scales/',
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Scales', route: '/scales/' },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="scale-index"',
    }),
    indexable: true,
  };
}

export function buildSingleScalePage(rootAscii: string, scaleId: string): BuiltPage {
  const scale = buildScale(rootAscii, scaleId);
  const scaleMidis = buildScaleMidiNotes(scale, 4);
  const diatonic = getDiatonicChords(rootAscii, scaleId);
  const relatives = getRelativeAndParallelScales(scale);
  const editorial = buildScaleEditorial({ scale, diatonicChords: diatonic, relatives });

  const noteLabelMap = new Map<number, string>();
  scale.notes.forEach((n, idx) => {
    const midi = scaleMidis[idx];
    if (midi !== undefined) noteLabelMap.set(midi, n.pitch.display);
  });
  const topMidi = scaleMidis[scaleMidis.length - 1];
  if (topMidi !== undefined) noteLabelMap.set(topMidi, scale.root.display);

  const pianoSvg = renderPianoSvg({
    startMidi: 48,
    endMidi: 76,
    activeMidis: scaleMidis,
    rootPc: scale.root.pc,
    preferFlats: scale.preferFlats,
    labelByMidi: noteLabelMap,
    ariaLabel: `Piano keyboard showing ${scale.fullName}`,
  });

  const labelByPc = new Map(scale.notes.map((n) => [n.pitch.pc, n.pitch.display]));
  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: scale.pitchClasses,
    rootPc: scale.root.pc,
    preferFlats: scale.preferFlats,
    labelByPc,
    centerLabel: scale.root.display,
    subLabel: `${scale.notes.length} notes`,
    ariaLabel: `Pitch-class ring for ${scale.fullName}`,
  });

  const parentMajorPc = relatives.parentMajor?.root.pc ?? scale.root.pc;
  const cofSvg = renderCircleOfFifthsSvg({
    activeMajorPc: parentMajorPc,
    ariaLabel: `Circle of fifths context for ${scale.fullName}`,
  });

  const game = pickGameForPage('scale');
  const practiceCard = renderPracticeCardHtml(
    game,
    `Practice hearing ${scale.fullName}'s signature intervals against real grooves.`
  );

  const route = `/scales/${scale.slug}/`;
  const noteNames = scale.notes.map((n) => n.pitch.display).join(' · ');

  const mainHtml = `
<section class="page-hero">
  <div class="page-hero__top">
    <div>
      <p class="eyebrow">${escapeXml(scale.definition.family)}</p>
      <h1>${escapeXml(scale.fullName)} Scale</h1>
      <p class="lead">
        Notes: <strong class="mono">${escapeXml(noteNames)}</strong>
        · Formula: <strong class="mono">${escapeXml(scale.definition.formula.join(' – '))}</strong>
        ${scale.enharmonicRootNote ? `· Enharmonic: <strong>${escapeXml(scale.enharmonicRootNote)}</strong>` : ''}
      </p>
    </div>
    <div class="hero-quick-facts card card--compact">
      <div><span class="muted">Steps</span><strong class="mono">${escapeXml(scale.definition.stepPattern.join(' '))}</strong></div>
      <div><span class="muted">Signature</span><strong>${escapeXml(scale.definition.characteristicDegree)}</strong></div>
      <div><span class="muted">Notes</span><strong>${scale.notes.length}</strong></div>
    </div>
  </div>
</section>

<section class="card interactive-stage" data-widget="scale-stage" data-root-pc="${scale.root.pc}" data-midis='${JSON.stringify(scaleMidis)}'>
  <div class="stage-bar">
    <div>
      <span class="badge">${escapeXml(scale.definition.summaryTag)}</span>
    </div>
    <div class="stage-controls">
      <button class="btn btn--primary btn--sm" type="button" data-action="play-scale-up">▶ Play Up</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="play-scale-down">Play Down</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="play-scale-both">Up &amp; Down</button>
      <button class="btn btn--ghost btn--sm" type="button" data-action="toggle-midi" aria-pressed="false">🎹 Play with MIDI</button>
    </div>
  </div>
  <div class="piano-wrap" data-piano-container>${pianoSvg}</div>
  <div class="stage-footer">
    <span class="muted">Click any key to audition individual scale tones.</span>
    <div class="midi-status" data-midi-readout hidden>
      <span class="badge badge--accent">MIDI Live</span>
      <strong data-midi-detected>Play notes on your MIDI controller…</strong>
    </div>
  </div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Scale Degrees &amp; Intervals</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Degree</th>
          <th scope="col">Note</th>
          <th scope="col">Formula</th>
          <th scope="col">Interval from Root</th>
        </tr>
      </thead>
      <tbody>
        ${scale.notes
          .map(
            (n) => `<tr>
          <td class="mono">${n.degreeNumber}</td>
          <td><strong>${escapeXml(n.pitch.display)}</strong></td>
          <td class="mono">${escapeXml(n.formula)}</td>
          <td><a href="${routeToHref(`/intervals/${n.interval.slug}/`)}">${escapeXml(n.interval.name)}</a></td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>

  <div class="card">
    <h2>Diatonic Chords in ${escapeXml(scale.fullName)}</h2>
    ${
      diatonic.length === 7
        ? `<table class="data-table">
        <thead>
          <tr>
            <th scope="col">Degree</th>
            <th scope="col">Triad</th>
            <th scope="col">7th Chord</th>
            <th scope="col">Function</th>
          </tr>
        </thead>
        <tbody>
          ${diatonic
            .map(
              (d) => `<tr>
            <td class="mono"><strong>${escapeXml(d.roman)}</strong></td>
            <td><a href="${routeToHref(`/chords/${d.triadSlug}/`)}">${escapeXml(d.triadSymbol)}</a></td>
            <td><a href="${routeToHref(`/chords/${d.seventhSlug}/`)}"><strong>${escapeXml(d.seventhSymbol)}</strong></a></td>
            <td class="muted">${escapeXml(d.functionLabel)}</td>
          </tr>`
            )
            .join('')}
        </tbody>
      </table>`
        : `<p class="muted">Pentatonic, blues, whole-tone, and octatonic scales are built for melodic phrasing and symmetric voice leading rather than seven-degree tertian harmony. Pair ${escapeXml(scale.fullName)} directly with chords matching its ${escapeXml(scale.definition.characteristicDegree)} color.</p>`
    }
  </div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Pitch-Class Ring</h2>
    <div class="visual-center">${circleSvg}</div>
  </div>
  <div class="card">
    <h2>Key Signature &amp; Circle of Fifths</h2>
    <div class="visual-center">${cofSvg}</div>
  </div>
</section>

<section class="card prose-card section">
  <h2>Sound, Character &amp; Practical Application</h2>
  ${editorial.overviewParagraphs.map((p) => `<p>${escapeXml(p)}</p>`).join('')}
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Related Scales &amp; Neighbors</h2>
    <ul class="link-list">
      ${relatives.parentMajor ? `<li><span class="badge">Parent Scale</span> <a href="${routeToHref(`/scales/${relatives.parentMajor.slug}/`)}"><strong>${escapeXml(relatives.parentMajor.fullName)}</strong></a></li>` : ''}
      ${relatives.relativeMinorOrMajor ? `<li><span class="badge">Relative Key</span> <a href="${routeToHref(`/scales/${relatives.relativeMinorOrMajor.slug}/`)}"><strong>${escapeXml(relatives.relativeMinorOrMajor.fullName)}</strong></a></li>` : ''}
      ${relatives.parallelScale ? `<li><span class="badge">Parallel Key</span> <a href="${routeToHref(`/scales/${relatives.parallelScale.slug}/`)}"><strong>${escapeXml(relatives.parallelScale.fullName)}</strong></a></li>` : ''}
      ${relatives.dominantNeighbor ? `<li><span class="badge">+1 Fifth</span> <a href="${routeToHref(`/scales/${relatives.dominantNeighbor.slug}/`)}"><strong>${escapeXml(relatives.dominantNeighbor.fullName)}</strong></a></li>` : ''}
      ${relatives.subdominantNeighbor ? `<li><span class="badge">-1 Fifth</span> <a href="${routeToHref(`/scales/${relatives.subdominantNeighbor.slug}/`)}"><strong>${escapeXml(relatives.subdominantNeighbor.fullName)}</strong></a></li>` : ''}
    </ul>
  </div>
  <div class="card">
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
  </div>
</section>

${practiceCard}
`;

  // Pentatonic, blues, whole-tone and diminished scales have no chord table, so they must not promise one.
  const hasChords = diatonic.length === 7;
  const title = fitTitle(
    `${scale.fullName} Scale — Notes, Piano Diagram${hasChords ? ' & Chords' : ' & Formula'} | Harmony Atlas`,
    `${scale.fullName} Scale — Notes & ${hasChords ? 'Chords' : 'Formula'} | Harmony Atlas`,
    `${scale.fullName} Scale — Notes | Harmony Atlas`,
    `${scale.fullName} Scale — Notes & ${hasChords ? 'Chords' : 'Formula'}`,
    `${scale.fullName} Scale — Notes`
  );
  const description = `Play ${scale.fullName} (${scale.notes.map((n) => n.pitch.ascii).join('-')}) on an interactive piano keyboard: formula, step pattern, ${hasChords ? 'diatonic chords, and related modes' : 'intervals, and related scales'}.`;

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'scale',
    title,
    description,
    searchRecord: {
      t: scale.fullName,
      s: scale.notes.map((n) => n.pitch.display).join(' '),
      u: route,
      k: 'Scale',
      a: [scale.enharmonicRootNote ?? '', scale.definition.family].filter(Boolean).join(' '),
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Scales', route: '/scales/' },
        { label: scale.fullName, route },
      ],
      mainHtml,
      faqs: editorial.faqs,
      pageDataAttr: 'data-page-type="scale"',
    }),
    indexable: true,
  };
}
