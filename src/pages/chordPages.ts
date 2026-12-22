import { buildChordEditorial } from '../content/chordProse';
import { pickGameForPage, renderPracticeCardHtml, renderReharmLabCardHtml } from '../content/reharmGames';
import {
  escapeXml,
  renderPianoSvg,
  renderPitchClassCircleSvg,
  renderTonnetzSvg,
} from '../content/svgRender';
import {
  buildChord,
  buildChordVoicings,
  CANONICAL_ROOTS,
  CHORD_QUALITIES,
  findScalesContainingChord,
  getChordResolutions,
  getChordSubstitutions,
  getRelatedChords,
  PROGRESSIONS,
} from '../engine';
import { type BuiltPage, fitTitle, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildChordIndexPage(): BuiltPage {
  const familyOrder = ['triad', 'suspended', 'sixth', 'seventh', 'extended', 'altered'] as const;
  const familyLabels: Record<string, string> = {
    triad: 'Triads',
    suspended: 'Suspended Chords',
    sixth: 'Sixth Chords',
    seventh: 'Seventh Chords',
    extended: 'Extended Chords (9th, 11th, 13th)',
    altered: 'Altered Dominants',
  };

  const tablesHtml = familyOrder
    .map((fam) => {
      const qualities = CHORD_QUALITIES.filter((q) => q.family === fam);
      return `
<section class="section">
  <h2>${familyLabels[fam]}</h2>
  <p class="muted">Select any root × quality cell to inspect spelled notes, 4 playable voicings, guide tones, compatible scales, and resolutions.</p>
  <div class="matrix-wrap">
    <table class="matrix-table">
      <thead>
        <tr>
          <th scope="col">Quality</th>
          ${CANONICAL_ROOTS.map((r) => `<th scope="col">${r.display}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${qualities
          .map((q) => {
            return `<tr>
              <th scope="row">${escapeXml(q.name)} <span class="muted mono">${escapeXml(q.formula.join(' '))}</span></th>
              ${CANONICAL_ROOTS.map((r) => {
                const chord = buildChord(r.ascii, q.id);
                return `<td><a class="matrix-cell" href="${routeToHref(`/chords/${chord.slug}/`)}">${escapeXml(chord.symbolDisplay)}</a></td>`;
              }).join('')}
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
  </div>
</section>`;
    })
    .join('\n');

  const game = pickGameForPage('chord', 'maj7');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Want to test your chord reading under pressure? Play ascending and descending seventh and altered voicings on touch piano or MIDI.'
  );

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Chord Reference · 12 Roots × 24 Qualities = 288 Pages</p>
  <h1>Chord Dictionary &amp; Voicing Matrix</h1>
  <p class="lead">
    Every chord page in Harmony Atlas computes exact sharp and flat spelling, highlights guide tones (3rds and 7ths), provides four playable piano voicings (inversions and an open spread for triads, suspended, 6th and add9 chords; shell and Rootless A and B shapes for 7ths and beyond), and maps compatible scales and substitutions.
  </p>
</section>

<section class="prose-card card">
  <h2>How Chords Are Organized Here</h2>
  <p>
    Harmony Atlas groups 24 essential chord qualities into six functional families: foundational triads, open suspended chords, warm 6th chords, core 7th chords, extended 9/11/13 sonorities, and altered dominants. Each root follows conventional key-center spelling (for example, F♯maj7 uses F♯–A♯–C♯–E♯ rather than mixing flats and sharps, while D♭m7 uses D♭–F♭–A♭–C♭), with enharmonic equivalents clearly noted on every page.
  </p>
  <p>
    If you already know the notes under your fingers and want the chord name instead, open the <a href="${routeToHref('/tools/chord-finder/')}">What Am I Playing? MIDI Chord Finder</a> or read our plain-English guide to <a href="${routeToHref('/guides/reading-chord-symbols/')}">Reading Chord Symbols</a>.
  </p>
</section>

${tablesHtml}
${renderReharmLabCardHtml('Take these chords into a full tune.')}
${practiceCard}
`;

  const title = 'Chord Dictionary: 288 Playable Piano Chords | Harmony Atlas';
  const description =
    'Browse all 288 chords across 12 roots and 24 qualities with exact enharmonic spelling, playable piano voicings, guide tones, scales, and MIDI support.';

  return {
    route: '/chords/',
    filePath: routeToFilePath('/chords/'),
    type: 'chord-index',
    title,
    description,
    searchRecord: {
      t: 'All Chords (288)',
      s: 'Triads, 7ths, 9ths, 13ths, altered dominants across all 12 roots',
      u: '/chords/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/chords/',
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Chords', route: '/chords/' },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="chord-index"',
    }),
    indexable: true,
  };
}

export function buildSingleChordPage(rootAscii: string, qualityId: string): BuiltPage {
  const chord = buildChord(rootAscii, qualityId);
  const voicings = buildChordVoicings(chord);
  const defaultVoicing = voicings[0]!;
  const scalesContaining = findScalesContainingChord(chord, 10);
  const substitutions = getChordSubstitutions(chord);
  const resolutions = getChordResolutions(chord);
  const related = getRelatedChords(chord);
  const editorial = buildChordEditorial({
    chord,
    scalesContaining,
    substitutions,
    resolutions,
  });

  const guidePcs = chord.guideTones.map((g) => g.pitch.pc);
  const labelByMidi = new Map(defaultVoicing.notes.map((n) => [n.midi, n.label.replace(/\d+$/, '')]));
  const labelByPc = new Map(chord.notes.map((n) => [n.pitch.pc, n.pitch.display]));

  const pianoSvg = renderPianoSvg({
    startMidi: 46,
    endMidi: 76,
    activeMidis: defaultVoicing.midis,
    rootPc: chord.root.pc,
    guidePcs,
    preferFlats: chord.preferFlats,
    labelByMidi,
    ariaLabel: `Piano keyboard showing ${chord.symbolDisplay} (${defaultVoicing.name})`,
  });

  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: chord.pitchClasses,
    rootPc: chord.root.pc,
    guidePcs,
    preferFlats: chord.preferFlats,
    labelByPc,
    centerLabel: chord.symbolDisplay,
    subLabel: chord.quality.formula.join(' '),
    ariaLabel: `Pitch-class circle for ${chord.symbolDisplay}`,
  });

  const tonnetzSvg = renderTonnetzSvg({
    activePcs: chord.pitchClasses,
    rootPc: chord.root.pc,
    triadMatch: chord.quality.triadMatch,
    preferFlats: chord.preferFlats,
    ariaLabel: `Tonnetz lattice highlighting ${chord.symbolDisplay}`,
  });

  const voicingPayload = voicings.map((v) => ({
    id: v.id,
    name: v.name,
    subtitle: v.subtitle,
    midis: v.midis,
    tip: v.tip,
    noteLabels: v.notes.map((n) => n.label),
    labelsByMidi: Object.fromEntries(v.notes.map((n) => [String(n.midi), n.label.replace(/\d+$/, '')])),
  }));

  const relatedProgs = PROGRESSIONS.filter((p) =>
    p.bars.some((b) => b.qualityId === chord.quality.id)
  ).slice(0, 4);

  const game = pickGameForPage('chord', chord.quality.id);
  const practiceCard = renderPracticeCardHtml(
    game,
    `Lock ${chord.symbolDisplay} into your fingers by sight-reading and voicing it under pressure.`
  );

  const route = `/chords/${chord.slug}/`;

  const mainHtml = `
<section class="page-hero">
  <div class="page-hero__top">
    <div>
      <p class="eyebrow">Chord Reference · ${escapeXml(chord.quality.family.toUpperCase())}</p>
      <h1>${escapeXml(chord.fullName)}</h1>
      <p class="lead">
        Symbol: <strong class="mono">${escapeXml(chord.symbolDisplay)}</strong>
        · Notes: <strong class="mono">${escapeXml(chord.notes.map((n) => n.pitch.display).join(' · '))}</strong>
        · Formula: <strong class="mono">${escapeXml(chord.quality.formula.join(' – '))}</strong>
        ${chord.enharmonicSymbol ? `· Enharmonic: <strong>${escapeXml(chord.enharmonicSymbol)}</strong>` : ''}
      </p>
    </div>
    <div class="hero-quick-facts card card--compact">
      <div><span class="muted">Guide tones</span><strong>${escapeXml(chord.guideTones.map((g) => g.pitch.display).join(' & ') || '—')}</strong></div>
      <div><span class="muted">Tensions</span><strong>${escapeXml(chord.tensions.map((t) => t.shortFormula).join(', ') || '—')}</strong></div>
      <div><span class="muted">Symmetry</span><strong>${chord.symmetryOrder > 1 ? `${chord.symmetryOrder}-fold` : 'Asymmetric'}</strong></div>
    </div>
  </div>
</section>

<section class="card interactive-stage" data-widget="chord-stage" data-root-pc="${chord.root.pc}" data-prefer-flats="${chord.preferFlats ? 'true' : 'false'}" data-guide-pcs='${JSON.stringify(guidePcs)}' data-midis='${JSON.stringify(defaultVoicing.midis)}' data-voicings='${escapeXml(JSON.stringify(voicingPayload))}'>
  <div class="stage-bar">
    <div class="voicing-tabs" role="tablist" aria-label="Chord voicings">
      ${voicings
        .map(
          (v, idx) =>
            `<button class="tab-btn${idx === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-voicing-id="${v.id}">${escapeXml(v.name)}</button>`
        )
        .join('')}
    </div>
    <div class="stage-controls">
      <button class="btn btn--primary btn--sm" type="button" data-action="play-chord">▶ Play Chord</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="play-arp">Arpeggio</button>
      <button class="btn btn--ghost btn--sm" type="button" data-action="toggle-midi" aria-pressed="false">🎹 Play with MIDI</button>
    </div>
  </div>

  <div class="piano-wrap" data-piano-container>${pianoSvg}</div>

  <div class="stage-footer">
    <div class="stage-voicing-info">
      <span class="badge" data-voicing-badge>${escapeXml(defaultVoicing.name)}</span>
      <span data-voicing-notes class="mono">${escapeXml(defaultVoicing.notes.map((n) => n.label).join(' · '))}</span>
      <p class="muted stage-tip" data-voicing-tip>${escapeXml(defaultVoicing.tip)}</p>
    </div>
    <div class="midi-status" data-midi-readout hidden>
      <span class="badge badge--accent">MIDI Live</span>
      <strong data-midi-detected>Press notes on your MIDI keyboard…</strong>
    </div>
  </div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Pitch-Class Geometry</h2>
    <p class="muted">Clock-face polygon showing symmetry, root (gold), and guide tones (teal dashed line).</p>
    <div class="visual-center">${circleSvg}</div>
  </div>
  <div class="card">
    <h2>Tonnetz Lattice Position</h2>
    <p class="muted">Perfect 5ths run horizontally; major and minor 3rds run diagonally across the grid.</p>
    <div class="visual-center">${tonnetzSvg}</div>
  </div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Notes, Intervals &amp; Roles</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Degree</th>
          <th scope="col">Note</th>
          <th scope="col">Interval</th>
          <th scope="col">Semitones</th>
          <th scope="col">Role</th>
        </tr>
      </thead>
      <tbody>
        ${chord.notes
          .map(
            (n) => `<tr>
          <td class="mono"><strong>${escapeXml(n.degree)}</strong></td>
          <td><strong>${escapeXml(n.pitch.display)}</strong></td>
          <td><a href="${routeToHref(`/intervals/${n.interval.slug}/`)}">${escapeXml(n.interval.name)}</a></td>
          <td class="mono">${n.interval.semitones}</td>
          <td><span class="role-tag role-tag--${n.role}">${n.role}</span></td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>

  <div class="card">
    <h2>Four Playable Piano Voicings</h2>
    <div class="voicing-cards">
      ${voicings
        .map(
          (v) => `<div class="voicing-row">
        <div>
          <strong>${escapeXml(v.name)}</strong>
          <div class="muted">${escapeXml(v.subtitle)}</div>
        </div>
        <div class="mono">${escapeXml(v.notes.map((n) => n.label).join(' – '))}</div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="card prose-card section">
  <h2>How ${escapeXml(chord.symbolDisplay)} Sounds &amp; When to Use It</h2>
  ${editorial.overviewParagraphs.map((p) => `<p>${escapeXml(p)}</p>`).join('')}
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Scales &amp; Keys Containing ${escapeXml(chord.symbolDisplay)}</h2>
    ${
      scalesContaining.length > 0
        ? `<ul class="link-list">
        ${scalesContaining
          .map(
            (m) => `<li>
          <a href="${routeToHref(`/scales/${m.scale.slug}/`)}"><strong>${escapeXml(m.scale.fullName)}</strong></a>
          <span class="muted">${m.isTonicMatch ? 'Tonic chord' : escapeXml(m.roman)} · ${escapeXml(m.scale.notes.map((n) => n.pitch.display).join(' '))}</span>
        </li>`
          )
          .join('')}
      </ul>`
        : `<p class="muted">This chord spans chromatic alterations outside a single seven-note diatonic parent; combine chord tones with target dominant or diminished lines.</p>`
    }
  </div>

  <div class="card">
    <h2>Substitutions &amp; Common Resolutions</h2>
    <div class="stack-sm">
      ${substitutions
        .map(
          (sub) => `<div class="sub-item">
        <div class="sub-item__head">
          <span class="badge">${escapeXml(sub.title)}</span>
          <a href="${routeToHref(`/chords/${sub.chordSlug}/`)}"><strong>${escapeXml(sub.chordSymbol)}</strong></a>
        </div>
        <p>${escapeXml(sub.explanation)}</p>
      </div>`
        )
        .join('')}
      ${resolutions
        .map(
          (res) => `<div class="sub-item">
        <div class="sub-item__head">
          <span class="badge badge--accent">${escapeXml(res.cadenceLabel)}</span>
          <a href="${routeToHref(`/chords/${res.targetSlug}/`)}"><strong>→ ${escapeXml(res.targetSymbol)}</strong></a>
        </div>
        <p>${escapeXml(res.voiceLeadingNote)}</p>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="grid-2 section">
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
  <div class="card">
    <h2>Related Chords &amp; Progressions</h2>
    <p class="muted">Explore neighboring qualities on ${escapeXml(chord.root.display)} or jump into progressions using ${escapeXml(chord.quality.name.toLowerCase())} harmony.</p>
    <div class="chip-grid">
      ${related.map((rc) => `<a class="chip" href="${routeToHref(`/chords/${rc.slug}/`)}">${escapeXml(rc.symbolDisplay)}</a>`).join('')}
    </div>
    ${
      relatedProgs.length > 0
        ? `<h3>Progressions Featuring This Quality</h3>
        <ul class="link-list">
          ${relatedProgs.map((pr) => `<li><a href="${routeToHref(`/progressions/${pr.slug}/`)}">${escapeXml(pr.name)}</a></li>`).join('')}
        </ul>`
        : ''
    }
  </div>
</section>

${renderReharmLabCardHtml(`Take ${escapeXml(chord.symbolDisplay)} from a single chord into a full tune.`)}
${practiceCard}
`;

  const headingTitle =
    chord.quality.id === 'major' ? chord.fullName : `${chord.symbolDisplay} (${chord.fullName})`;
  const title = fitTitle(
    `${headingTitle} — Piano Voicings, Notes & Scales | Harmony Atlas`,
    `${headingTitle} — Piano Voicings & Notes | Harmony Atlas`,
    `${headingTitle} — Piano Voicings | Harmony Atlas`,
    `${headingTitle} — Piano Voicings, Notes & Scales`,
    headingTitle
  );
  // Only name the shapes this page really has: triads, sus, 6th and add9 chords get no rootless forms.
  const voicingClaim = voicings.some((v) => v.id === 'rootless-a')
    ? 'root position and rootless A/B voicings'
    : 'root position, inversions, and an open spread voicing';
  const description = `Learn ${chord.symbolDisplay} (${chord.notes.map((n) => n.pitch.ascii).join('-')}) on piano: playable ${voicingClaim}, guide tones, scales, and substitutions.`;

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'chord',
    title,
    description,
    searchRecord: {
      t: headingTitle,
      s: chord.notes.map((n) => n.pitch.display).join(' '),
      u: route,
      k: 'Chord',
      a: [chord.symbolAscii, chord.enharmonicSymbol ?? '', ...chord.quality.aliases.map((al) => `${chord.root.ascii}${al}`)].filter(Boolean).join(' '),
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Chords', route: '/chords/' },
        { label: chord.symbolDisplay, route },
      ],
      mainHtml,
      faqs: editorial.faqs,
      pageDataAttr: 'data-page-type="chord"',
    }),
    indexable: true,
  };
}
