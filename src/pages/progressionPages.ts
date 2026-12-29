import { pickGameForPage, renderPracticeCardHtml, renderReharmLabCardHtml } from '../content/reharmGames';
import {
  escapeXml,
  renderPianoSvg,
  renderPitchClassCircleSvg,
  renderTonnetzSvg,
} from '../content/svgRender';
import { buildChordVoicings, CANONICAL_ROOTS, PROGRESSIONS, transposeProgression } from '../engine';
import { type BuiltPage, fitTitle, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildProgressionIndexPage(): BuiltPage {
  const game = pickGameForPage('progression', 'ii-v-i');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Once you hear how cadences and cycles flow, challenge yourself to reharmonize a 4-bar melody.'
  );

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Chord Progressions · 16 Essential Templates × Live 12-Key Transposer</p>
  <h1>Harmonic Progressions &amp; Voice-Leading Cycles</h1>
  <p class="lead">
    Audition the sixteen core cadences, blues forms, turnarounds, and modal vamps in the key of C—then transpose any progression live across all 12 keys with smooth voice leading, plus rootless piano voicings where 7th chords allow them.
  </p>
</section>

<section class="prose-card card">
  <h2>How to Study Progressions Effectively</h2>
  <p>
    Reading Roman numerals (such as ii7–V7–Imaj7 or iv7–♭VII7–Imaj7) teaches your ear to recognize harmonic motion independently of a single key signature. On each progression page below, hear smooth voice-led shapes (progressions with 7th chords also offer Bill Evans rootless voicings), adjust the tempo, and watch the piano and Tonnetz highlight how guide tones resolve from bar to bar.
  </p>
</section>

<section class="grid-2 section">
  ${PROGRESSIONS.map((prog) => {
    const inC = transposeProgression(prog.id, 'C');
    return `<article class="card prog-card">
      <div class="prog-card__head">
        <span class="badge">${escapeXml(prog.genre)}</span>
        <span class="muted mono">${prog.meter} · ${prog.bars.length} chords</span>
      </div>
      <h2><a href="${routeToHref(`/progressions/${prog.slug}/`)}">${escapeXml(prog.name)}</a></h2>
      <p>${escapeXml(prog.summary)}</p>
      <div class="prog-strip">
        ${inC.bars
          .map(
            (b) => `<span class="prog-pill"><strong>${escapeXml(b.chord.symbolDisplay)}</strong> <small class="muted">${escapeXml(b.roman)}</small></span>`
          )
          .join('')}
      </div>
      <a class="text-link" href="${routeToHref(`/progressions/${prog.slug}/`)}">Play &amp; transpose in 12 keys →</a>
    </article>`;
  }).join('\n')}
</section>

${renderReharmLabCardHtml('Take these progressions into a full tune.')}
${practiceCard}
`;

  const title = '16 Essential Chord Progressions in All 12 Keys | Harmony Atlas';
  const description =
    'Play and transpose 16 classic chord progressions in all 12 keys: major & minor ii–V–I, 12-bar blues, Rhythm Changes, Autumn-Leaves cycle, Coltrane changes, and backdoor cadences.';

  return {
    route: '/progressions/',
    filePath: routeToFilePath('/progressions/'),
    type: 'progression-index',
    title,
    description,
    searchRecord: {
      t: 'All Progressions (16)',
      s: 'ii-V-I, 12-Bar Blues, Rhythm Changes, Coltrane Changes, Backdoor, Andalusian',
      u: '/progressions/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/progressions/',
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Progressions', route: '/progressions/' },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="progression-index"',
    }),
    indexable: true,
  };
}

export function buildSingleProgressionPage(progId: string): BuiltPage {
  const inC = transposeProgression(progId, 'C');
  const def = inC.definition;
  const firstBar = inC.bars[0]!;

  // Precompute compact 12-key transposition map so client transposer preserves exact enharmonic spelling
  const keysPayload = Object.fromEntries(
    CANONICAL_ROOTS.map((r) => {
      const tr = transposeProgression(def.id, r.ascii);
      return [
        r.ascii,
        {
          keyDisplay: r.display,
          keyLabel: tr.keyLabel,
          bars: tr.bars.map((b) => ({
            roman: b.roman,
            symbol: b.chord.symbolDisplay,
            slug: b.chord.slug,
            beats: b.beats,
            rootPc: b.chord.root.pc,
            pcs: b.chord.pitchClasses,
            triadMatch: b.chord.quality.triadMatch,
            smoothMidis: b.voiceLedMidis,
            rootlessMidis: b.rootlessMidis,
            scaleName: b.recommendedScaleName,
            scaleSlug: b.recommendedScaleSlug,
          })),
        },
      ];
    })
  );

  const pianoSvg = renderPianoSvg({
    startMidi: 44,
    endMidi: 76,
    activeMidis: firstBar.voiceLedMidis,
    rootPc: firstBar.chord.root.pc,
    guidePcs: firstBar.chord.guideTones.map((g) => g.pitch.pc),
    preferFlats: firstBar.chord.preferFlats,
    ariaLabel: `Piano keyboard preview for ${def.name} in C`,
  });

  const circleSvg = renderPitchClassCircleSvg({
    pitchClasses: firstBar.chord.pitchClasses,
    rootPc: firstBar.chord.root.pc,
    guidePcs: firstBar.chord.guideTones.map((g) => g.pitch.pc),
    centerLabel: firstBar.chord.symbolDisplay,
    subLabel: firstBar.roman,
    ariaLabel: `Pitch-class circle for ${firstBar.chord.symbolDisplay}`,
  });

  const tonnetzSvg = renderTonnetzSvg({
    activePcs: firstBar.chord.pitchClasses,
    rootPc: firstBar.chord.root.pc,
    triadMatch: firstBar.chord.quality.triadMatch,
    ariaLabel: `Tonnetz lattice highlighting ${firstBar.chord.symbolDisplay}`,
  });

  const game = pickGameForPage('progression', def.id);
  const practiceCard = renderPracticeCardHtml(
    game,
    `Put ${def.name} into practice by crafting bass lines, voice-leading paths, or fresh reharmonizations.`
  );

  const route = `/progressions/${def.slug}/`;
  const chordLine = inC.bars.map((b) => b.chord.symbolDisplay).join(' – ');
  // Triads have no rootless forms, so triad-only progressions must not offer or advertise them.
  const rootlessBars = inC.bars.filter((b) => buildChordVoicings(b.chord).some((v) => v.id === 'rootless-a')).length;
  const voicingAdvice =
    rootlessBars === 0
      ? `As you audition ${escapeXml(def.name)}, pay attention to how the notes each pair of chords shares stay put while the others move by step, instead of jumping in parallel blocks.`
      : `As you audition ${escapeXml(def.name)} with the Smooth Voice-Led setting, pay attention to how inner guide tones (3rds and 7ths) step cleanly or hold across barlines instead of jumping in parallel blocks. Switching to Rootless A/B demonstrates how jazz pianists drop the root for a bass player while preserving 9ths and 13ths${rootlessBars < inC.bars.length ? '; only the 7th chords change, because plain triads have no rootless form' : ''}.`;

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Progression Study · ${escapeXml(def.genre)} · ${def.meter}</p>
  <h1>${escapeXml(def.name)} in C (with 12-Key Transposer)</h1>
  <p class="lead">${escapeXml(def.summary)} In C: <strong class="mono">${escapeXml(chordLine)}</strong>.</p>
</section>

<section class="card interactive-stage" data-widget="progression-stage" data-default-tempo="${def.defaultTempoBpm}" data-keys='${escapeXml(JSON.stringify(keysPayload))}'>
  <div class="stage-bar">
    <div class="prog-controls-left">
      <label class="inline-field">
        <span class="muted">Key</span>
        <select id="prog-key-select" aria-label="Transpose progression key">
          ${CANONICAL_ROOTS.map((r) => `<option value="${r.ascii}"${r.ascii === 'C' ? ' selected' : ''}>${escapeXml(r.display)} ${def.isMinorKey ? 'Minor' : 'Major'}</option>`).join('')}
        </select>
      </label>
      ${
        rootlessBars > 0
          ? `<label class="inline-field">
        <span class="muted">Voicing</span>
        <select id="prog-voicing-select" aria-label="Select voicing style">
          <option value="smooth" selected>Smooth Voice-Led</option>
          <option value="rootless">Rootless A/B</option>
        </select>
      </label>`
          : ''
      }
      <label class="inline-field">
        <span class="muted">BPM</span>
        <input id="prog-tempo-input" type="range" min="60" max="200" value="${def.defaultTempoBpm}" aria-label="Tempo in beats per minute">
        <span class="mono" id="prog-tempo-val">${def.defaultTempoBpm}</span>
      </label>
    </div>
    <div class="stage-controls">
      <button class="btn btn--primary btn--sm" type="button" data-action="prog-play">▶ Play Progression</button>
      <button class="btn btn--secondary btn--sm" type="button" data-action="prog-stop">Stop</button>
      <label class="toggle-chip">
        <input type="checkbox" id="prog-loop-toggle">
        <span>Loop</span>
      </label>
    </div>
  </div>

  <div class="prog-timeline" id="prog-timeline">
    ${inC.bars
      .map(
        (b, idx) => `<button class="prog-step${idx === 0 ? ' is-active' : ''}" type="button" data-bar-index="${idx}">
        <span class="prog-step__roman mono">${escapeXml(b.roman)}</span>
        <strong class="prog-step__symbol">${escapeXml(b.chord.symbolDisplay)}</strong>
        <span class="prog-step__beats muted">${b.beats} beats</span>
      </button>`
      )
      .join('')}
  </div>

  <div class="piano-wrap" data-piano-container>${pianoSvg}</div>
</section>

<section class="grid-2 section">
  <div class="card">
    <h2>Active Chord Pitch Circle</h2>
    <div class="visual-center" data-circle-container>${circleSvg}</div>
  </div>
  <div class="card">
    <h2>Active Chord on the Tonnetz</h2>
    <div class="visual-center" data-tonnetz-container>${tonnetzSvg}</div>
  </div>
</section>

<section class="card section">
  <h2>Bar-by-Bar Harmonic Breakdown (<span id="prog-breakdown-key">C ${def.isMinorKey ? 'Minor' : 'Major'}</span>)</h2>
  <div class="matrix-wrap">
    <table class="data-table" id="prog-breakdown-table">
      <thead>
        <tr>
          <th scope="col">Step</th>
          <th scope="col">Roman</th>
          <th scope="col">Chord</th>
          <th scope="col">Suggested Scale</th>
          <th scope="col">Harmonic Role</th>
        </tr>
      </thead>
      <tbody>
        ${inC.bars
          .map(
            (b, idx) => `<tr data-row-index="${idx}">
          <td class="mono">${idx + 1}</td>
          <td class="mono">${escapeXml(b.roman)}</td>
          <td><a href="${routeToHref(`/chords/${b.chord.slug}/`)}"><strong>${escapeXml(b.chord.symbolDisplay)}</strong></a></td>
          <td><a href="${routeToHref(`/scales/${b.recommendedScaleSlug}/`)}">${escapeXml(b.recommendedScaleName)}</a></td>
          <td class="muted">${escapeXml(b.roleNote)}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</section>

<section class="grid-2 section">
  <div class="card prose-card">
    <h2>Voice-Leading &amp; Reharmonization Ideas</h2>
    <p>
      ${voicingAdvice}
    </p>
    <ul class="bullet-list">
      ${def.reharmIdeas.map((idea) => `<li>${escapeXml(idea)}</li>`).join('')}
    </ul>
  </div>

  <div class="card">
    <h2>Frequently Asked Questions</h2>
    <dl class="faq-list">
      ${def.faqs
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

${renderReharmLabCardHtml(`Take the ${escapeXml(def.name)} into a full tune.`)}
${practiceCard}
`;

  const title = fitTitle(
    `${def.name} in C (Playable + 12-Key Transposer) | Harmony Atlas`,
    `${def.name} in C + All 12 Keys | Harmony Atlas`,
    `${def.name} in C | Harmony Atlas`,
    `${def.name} in C`
  );
  const description = `Listen to ${def.name} (${chordLine}) with smooth voice leading, ${rootlessBars === inC.bars.length ? 'rootless piano voicings, ' : ''}bar-by-bar scale suggestions, and live 12-key transposition.`;

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'progression',
    title,
    description,
    searchRecord: {
      t: `${def.name} in C`,
      s: `${chordLine} · ${def.genre}`,
      u: route,
      k: 'Progression',
      a: def.bars.map((b) => b.roman).join(' '),
    },
    html: renderPageDocument({
      route,
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Progressions', route: '/progressions/' },
        { label: def.name, route },
      ],
      mainHtml,
      faqs: def.faqs,
      pageDataAttr: 'data-page-type="progression"',
    }),
    indexable: true,
  };
}
