import { GUIDE_ARTICLES, type GuideArticle } from '../content/articles';
import { pickGameForPage, renderPracticeCardHtml, renderReharmLabCardHtml } from '../content/reharmGames';
import { escapeXml } from '../content/svgRender';
import { type BuiltPage, renderPageDocument, routeToFilePath, routeToHref } from './layout';

export function buildGuideIndexPage(): BuiltPage {
  const game = pickGameForPage('home');
  const practiceCard = renderPracticeCardHtml(
    game,
    'Apply these concepts in a quick daily workout across voice leading, chords, and progressions.'
  );

  const mainHtml = `
<section class="page-hero">
  <p class="eyebrow">Practical Guides · 6 In-Depth Field Notes</p>
  <h1>Music Theory Guides for Working Pianists &amp; Producers</h1>
  <p class="lead">
    Clear, plain-English essays covering voice leading, Bill Evans rootless voicings, tritone substitution, modal brightness, chord symbol decoding, and the Tonnetz—with playable examples embedded throughout.
  </p>
</section>

<section class="prose-card card">
  <h2>Why These Six Topics First?</h2>
  <p>
    Most harmony problems at the keyboard or in a DAW trace back to a small handful of core ideas: reading chord symbols accurately, moving inner voices smoothly instead of jumping parallel triads, dropping roots cleanly when a bass instrument is present, understanding why ♭II7 replaces V7, hearing modes by their bright-to-dark color tone, and visualizing triad relationships on the Tonnetz.
  </p>
</section>

<section class="grid-2 section">
  ${GUIDE_ARTICLES.map(
    (a) => `<article class="card guide-card">
    <span class="badge">${escapeXml(a.category)} · ${escapeXml(a.readingTime)}</span>
    <h2><a href="${routeToHref(`/guides/${a.slug}/`)}">${escapeXml(a.title)}</a></h2>
    <p>${escapeXml(a.subtitle)}</p>
    <p class="muted">${escapeXml(a.description)}</p>
    <a class="text-link" href="${routeToHref(`/guides/${a.slug}/`)}">Read guide →</a>
  </article>`
  ).join('\n')}
</section>

${practiceCard}
`;

  const title = 'Music Theory Guides for Pianists & Producers | Harmony Atlas';
  const description =
    'Six plain-English guides with playable audio demos: voice leading, rootless voicings, tritone substitution, modes practically, reading chord symbols, and the Tonnetz.';

  return {
    route: '/guides/',
    filePath: routeToFilePath('/guides/'),
    type: 'guide-index',
    title,
    description,
    searchRecord: {
      t: 'Theory Guides (6)',
      s: 'Voice leading, rootless voicings, tritone sub, modes, chord symbols, Tonnetz',
      u: '/guides/',
      k: 'Page',
    },
    html: renderPageDocument({
      route: '/guides/',
      title,
      description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Guides', route: '/guides/' },
      ],
      mainHtml,
      pageDataAttr: 'data-page-type="guide-index"',
    }),
    indexable: true,
  };
}

export function buildSingleGuidePage(article: GuideArticle): BuiltPage {
  const route = `/guides/${article.slug}/`;
  const game = pickGameForPage('guide', article.slug);
  const practiceCard = renderPracticeCardHtml(
    game,
    'Put these harmonic ideas directly into your hands with a short daily puzzle.'
  );

  const mainHtml = `
<article class="article-shell">
  <header class="page-hero">
    <p class="eyebrow">${escapeXml(article.category)} · ${escapeXml(article.readingTime)}</p>
    <h1>${escapeXml(article.title)}</h1>
    <p class="lead">${escapeXml(article.subtitle)}</p>
  </header>

  <nav class="card card--compact toc-card" aria-label="Table of contents">
    <strong>In this guide</strong>
    <ol>
      ${article.sections
        .map((s, idx) => `<li><a href="#sec-${idx + 1}">${escapeXml(s.heading)}</a></li>`)
        .join('')}
    </ol>
  </nav>

  ${article.demos
    .map(
      (demo) => `<section class="card mini-demo" data-widget="mini-demo" data-chords='${escapeXml(JSON.stringify(demo.chords))}'>
    <div class="mini-demo__head">
      <div>
        <span class="badge badge--accent">Playable Example</span>
        <h2>${escapeXml(demo.label)}</h2>
        <p class="muted">${escapeXml(demo.caption)}</p>
      </div>
      <button class="btn btn--primary btn--sm" type="button" data-action="demo-play-seq">▶ Play Sequence</button>
    </div>
    <div class="mini-demo__buttons">
      ${demo.chords
        .map(
          (ch, idx) => `<button class="chip chip--playable" type="button" data-action="demo-play-one" data-demo-idx="${idx}">▶ ${escapeXml(ch.label)}</button>`
        )
        .join('')}
    </div>
  </section>`
    )
    .join('')}

  <div class="article-body prose-card card">
    ${article.sections
      .map(
        (sec, idx) => `<section id="sec-${idx + 1}">
      <h2>${escapeXml(sec.heading)}</h2>
      ${sec.paragraphs.map((p) => `<p>${escapeXml(p)}</p>`).join('')}
    </section>`
      )
      .join('')}
  </div>

  <section class="card section">
    <h2>Keep Exploring in the Atlas</h2>
    <div class="chip-grid">
      ${article.relatedLinks
        .map((l) => `<a class="chip" href="${routeToHref(l.route)}">${escapeXml(l.label)} →</a>`)
        .join('')}
    </div>
  </section>

  ${article.slug === 'tritone-substitution' ? renderReharmLabCardHtml('Hear tritone substitutions at work in a full tune.') : ''}
  ${practiceCard}
</article>
`;

  const title = `${article.title} — Guide | Harmony Atlas`;

  return {
    route,
    filePath: routeToFilePath(route),
    type: 'guide',
    title,
    description: article.description,
    searchRecord: {
      t: article.title,
      s: article.subtitle,
      u: route,
      k: 'Guide',
      a: article.category,
    },
    html: renderPageDocument({
      route,
      title,
      description: article.description,
      breadcrumbs: [
        { label: 'Home', route: '/' },
        { label: 'Guides', route: '/guides/' },
        { label: article.title, route },
      ],
      mainHtml,
      ogType: 'article',
      pageDataAttr: 'data-page-type="guide"',
    }),
    indexable: true,
  };
}
