import { posix } from 'node:path';
import { REHARM_LAB, STUDIO_HUB_URL } from '../content/reharmGames';
import { escapeXml } from '../content/svgRender';
import { SITE_CONFIG } from '../site.config';

export interface BreadcrumbItem {
  label: string;
  route: string;
}

export interface SearchRecord {
  t: string; // display title
  s: string; // subtitle / notes
  u: string; // route starting with /
  k: 'Chord' | 'Scale' | 'Progression' | 'Interval' | 'Guide' | 'Tool' | 'Page';
  a?: string; // space-separated enharmonic or alternate search terms
}

export interface BuiltPage {
  route: string; // e.g. "/" or "/chords/c-major-7/" or "/404.html"
  filePath: string; // relative to dist/, e.g. "index.html" or "chords/c-major-7/index.html"
  type: 'home' | 'chord-index' | 'chord' | 'scale-index' | 'scale' | 'progression-index' | 'progression' | 'interval-index' | 'interval' | 'guide-index' | 'guide' | 'tool' | 'about' | 'not-found';
  title: string;
  description: string;
  searchRecord?: SearchRecord;
  html: string;
  indexable: boolean;
}

export function routeToHref(route: string): string {
  const bp = SITE_CONFIG.basePath;
  if (route === '/') return bp;
  const clean = route.startsWith('/') ? route.slice(1) : route;
  return `${bp}${clean}`;
}

export function routeToCanonical(route: string): string {
  const clean = route === '/' ? '' : route.startsWith('/') ? route.slice(1) : route;
  return `${SITE_CONFIG.baseUrl}${clean}`;
}

/** Longest <title> we aim for. A guide, not a Google limit: longer titles get cut off in results. */
export const TITLE_MAX_CHARS = 65;

/** Returns the first (most descriptive) candidate that fits TITLE_MAX_CHARS, else the last one. */
export function fitTitle(...candidates: [string, ...string[]]): string {
  return candidates.find((c) => [...c].length <= TITLE_MAX_CHARS) ?? candidates[candidates.length - 1]!;
}

export function routeToFilePath(route: string): string {
  if (route === '/') return 'index.html';
  if (route.endsWith('.html')) return route.slice(1);
  const clean = route.startsWith('/') ? route.slice(1) : route;
  return `${clean}index.html`;
}

export function rootPrefixForFilePath(filePath: string): string {
  const dir = posix.dirname(filePath);
  if (dir === '.' || dir === '') return '';
  const depth = dir.split('/').length;
  return '../'.repeat(depth);
}

export function toOfflineRelativeHref(fromFilePath: string, targetRouteWithHash: string): string {
  const hashIdx = targetRouteWithHash.indexOf('#');
  const routePart = hashIdx >= 0 ? targetRouteWithHash.slice(0, hashIdx) : targetRouteWithHash;
  const hash = hashIdx >= 0 ? targetRouteWithHash.slice(hashIdx) : '';
  const normalizedRoute = routePart === '' ? '/' : routePart.startsWith('/') ? routePart : `/${routePart}`;
  const targetFile = routeToFilePath(normalizedRoute);
  const fromDir = posix.dirname(fromFilePath);
  const rel = posix.relative(fromDir === '' ? '.' : fromDir, targetFile);
  return `${rel || 'index.html'}${hash}`;
}

/**
 * Rewrites a generated online BuiltPage so every asset, script, data-base-path,
 * and internal link works over file:// with explicit index.html targets and
 * classic non-module scripts, while preserving absolute canonical/OG/JSON-LD URLs.
 */
export function applyOfflineTransform(page: BuiltPage): BuiltPage {
  const bp = SITE_CONFIG.basePath;
  const rootPrefix = rootPrefixForFilePath(page.filePath);
  const escapedBp = escapeXml(bp);

  let html = page.html;

  html = html.replace(
    `<link rel="stylesheet" href="${bp}assets/atlas.css">`,
    `<link rel="stylesheet" href="${rootPrefix}assets/atlas.css">`
  );

  html = html.replace(
    `<link rel="icon" type="image/svg+xml" href="${bp}favicon.svg">`,
    `<link rel="icon" type="image/svg+xml" href="${rootPrefix}favicon.svg">`
  );

  html = html.replace(
    `<script type="module" src="${bp}assets/atlas.js"></script>`,
    `<script src="${rootPrefix}assets/search-index.js"></script>\n  <script src="${rootPrefix}assets/atlas.js"></script>`
  );

  html = html.replace(
    `data-base-path="${escapedBp}"`,
    `data-base-path="${rootPrefix}" data-offline="1"`
  );

  // Rewrite all internal <a ... href="..."> links starting with basePath (never touching https:// canonical/OG/external links)
  html = html.replace(/(<a\b[^>]*\bhref=")([^"]+)(")/gi, (full, pre: string, href: string, post: string) => {
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('#') ||
      href.startsWith('//')
    ) {
      return full;
    }
    if (!href.startsWith(bp)) return full;
    const relRoute = '/' + href.slice(bp.length);
    return `${pre}${toOfflineRelativeHref(page.filePath, relRoute)}${post}`;
  });

  return {
    ...page,
    html,
  };
}

export interface PageLayoutOptions {
  route: string;
  title: string;
  description: string;
  breadcrumbs: readonly BreadcrumbItem[];
  mainHtml: string;
  faqs?: readonly { q: string; a: string }[];
  ogType?: 'website' | 'article';
  pageDataAttr?: string;
  indexable?: boolean;
}

export function renderPageDocument(opts: PageLayoutOptions): string {
  const bp = SITE_CONFIG.basePath;
  const canonical = routeToCanonical(opts.route);
  const ogImage = `${SITE_CONFIG.baseUrl}assets/og-card.png`;
  const indexable = opts.indexable !== false;

  const jsonLdBlocks: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': opts.ogType === 'article' ? 'Article' : opts.route === '/' ? 'WebSite' : 'WebPage',
      name: opts.title,
      headline: opts.title,
      description: opts.description,
      url: canonical,
      publisher: {
        '@type': 'Organization',
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.baseUrl,
      },
    },
  ];

  if (opts.breadcrumbs.length > 0) {
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: opts.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.label,
        item: routeToCanonical(b.route),
      })),
    });
  }

  if (opts.faqs && opts.faqs.length > 0) {
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    });
  }

  const jsonLdScript = jsonLdBlocks
    .map((block) => `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`)
    .join('\n  ');

  const navItems: Array<{ label: string; route: string; match: string }> = [
    { label: 'Chords', route: '/chords/', match: '/chords' },
    { label: 'Scales', route: '/scales/', match: '/scales' },
    { label: 'Progressions', route: '/progressions/', match: '/progressions' },
    { label: 'Intervals', route: '/intervals/', match: '/intervals' },
    { label: 'Guides', route: '/guides/', match: '/guides' },
    { label: 'Explorers', route: '/tools/tonnetz/', match: '/tools' },
  ];

  const navHtml = navItems
    .map((item) => {
      const active = opts.route.startsWith(item.match);
      return `<a class="site-nav__link${active ? ' is-active' : ''}" href="${routeToHref(item.route)}">${item.label}</a>`;
    })
    .join('');

  const breadcrumbHtml =
    opts.breadcrumbs.length > 1
      ? `<nav class="breadcrumbs" aria-label="Breadcrumb">
      <ol class="breadcrumbs__list">
        ${opts.breadcrumbs
          .map((b, idx) => {
            const isLast = idx === opts.breadcrumbs.length - 1;
            return isLast
              ? `<li aria-current="page"><span>${escapeXml(b.label)}</span></li>`
              : `<li><a href="${routeToHref(b.route)}">${escapeXml(b.label)}</a></li>`;
          })
          .join('')}
      </ol>
    </nav>`
      : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeXml(opts.title)}</title>
  <meta name="description" content="${escapeXml(opts.description)}">
  ${indexable ? `<link rel="canonical" href="${escapeXml(canonical)}">` : '<meta name="robots" content="noindex">'}
  <meta property="og:site_name" content="${escapeXml(SITE_CONFIG.name)}">
  <meta property="og:type" content="${opts.ogType ?? 'website'}">
  <meta property="og:title" content="${escapeXml(opts.title)}">
  <meta property="og:description" content="${escapeXml(opts.description)}">
  <meta property="og:url" content="${escapeXml(canonical)}">
  <meta property="og:image" content="${escapeXml(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeXml(opts.title)}">
  <meta name="twitter:description" content="${escapeXml(opts.description)}">
  <meta name="twitter:image" content="${escapeXml(ogImage)}">
  <meta name="theme-color" content="#0e1017">
  <link rel="icon" type="image/svg+xml" href="${bp}favicon.svg">
  <script>
    (function () {
      try {
        var t = localStorage.getItem('harmony-atlas-theme');
        if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="${bp}assets/atlas.css">
  ${jsonLdScript}
</head>
<body data-base-path="${escapeXml(bp)}"${opts.pageDataAttr ? ` ${opts.pageDataAttr}` : ''}>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header">
    <div class="site-header__inner container">
      <a class="brand" href="${bp}">
        <svg class="brand__mark" viewBox="0 0 28 28" width="26" height="26" role="img" aria-label="Harmony Atlas logo">
          <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45" />
          <polygon points="14,3 23.5,19.5 4.5,19.5" fill="none" stroke="#e5a94c" stroke-width="1.8" stroke-linejoin="round" />
          <circle cx="14" cy="3" r="2.2" fill="#e5a94c" />
          <circle cx="23.5" cy="19.5" r="2.2" fill="#67c2b0" />
          <circle cx="4.5" cy="19.5" r="2.2" fill="#67c2b0" />
        </svg>
        <span class="brand__text">Harmony Atlas</span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary navigation">
        ${navHtml}
      </nav>
      <div class="site-header__actions">
        <button class="icon-btn search-trigger" id="search-open-btn" type="button" aria-label="Search chords, scales, and guides (Ctrl+K)">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13 13l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <span class="search-trigger__label">Search</span>
          <kbd class="search-trigger__kbd">/</kbd>
        </button>
        <button class="icon-btn theme-toggle" id="theme-toggle-btn" type="button" aria-label="Toggle dark and light theme" title="Toggle theme">
          <span class="theme-toggle__icon" aria-hidden="true">◐</span>
        </button>
        <button class="icon-btn mobile-menu-btn" id="mobile-menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation menu">
          <span aria-hidden="true">☰</span>
        </button>
      </div>
    </div>
  </header>

  <div class="container">
    ${breadcrumbHtml}
  </div>

  <main id="main-content" class="container main-shell">
    ${opts.mainHtml}
  </main>

  <footer class="site-footer">
    <div class="container site-footer__inner">
      <div class="site-footer__brand">
        <strong>Harmony Atlas</strong>
        <p>Playable, deterministic music-theory reference for pianists and producers. Pure Web Audio &amp; Web MIDI—zero accounts or tracking.</p>
      </div>
      <div class="site-footer__cols">
        <div>
          <h3>Reference</h3>
          <ul>
            <li><a href="${routeToHref('/chords/')}">Chords (288)</a></li>
            <li><a href="${routeToHref('/scales/')}">Scales &amp; Modes (336)</a></li>
            <li><a href="${routeToHref('/progressions/')}">Progressions (16)</a></li>
            <li><a href="${routeToHref('/intervals/')}">Intervals (13)</a></li>
          </ul>
        </div>
        <div>
          <h3>Explorers &amp; Guides</h3>
          <ul>
            <li><a href="${routeToHref('/tools/tonnetz/')}">Tonnetz Explorer</a></li>
            <li><a href="${routeToHref('/tools/circle-of-fifths/')}">Circle of Fifths</a></li>
            <li><a href="${routeToHref('/tools/chord-finder/')}">What Am I Playing?</a></li>
            <li><a href="${routeToHref('/guides/')}">Theory Guides (6)</a></li>
          </ul>
        </div>
        <div>
          <h3>Project &amp; Practice</h3>
          <ul>
            <li><a href="${routeToHref('/about/')}">About Harmony Atlas</a></li>
            <li><a href="${REHARM_LAB.liveUrl}" target="_blank" rel="noopener">Reharm Lab ↗</a></li>
            <li><a href="https://itailiors.github.io/reharm-daily/" target="_blank" rel="noopener">Reharm Daily Hub ↗</a></li>
            <li><a href="https://itailiors.github.io/chord-trench/" target="_blank" rel="noopener">Chord Trench ↗</a></li>
            <li><a href="https://itailiors.github.io/stepwise/" target="_blank" rel="noopener">Stepwise ↗</a></li>
            <li><a href="${STUDIO_HUB_URL}" target="_blank" rel="noopener">More apps by Itai Lior ↗</a></li>
          </ul>
        </div>
      </div>
    </div>
  </footer>

  <div class="search-modal" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-title" hidden>
    <div class="search-modal__backdrop" data-search-close></div>
    <div class="search-modal__panel">
      <div class="search-modal__header">
        <label for="search-input" id="search-modal-title" class="sr-only">Search Harmony Atlas</label>
        <input id="search-input" class="search-modal__input" type="search" placeholder="Search chords (F#maj7, Dm9), scales (D Dorian), progressions..." autocomplete="off" spellcheck="false">
        <button class="icon-btn" type="button" data-search-close aria-label="Close search">Esc</button>
      </div>
      <ul class="search-modal__results" id="search-results" role="listbox" aria-label="Search results"></ul>
      <div class="search-modal__hint">Use ↑ ↓ to navigate, Enter to open, Esc to close.</div>
    </div>
  </div>

  <script type="module" src="${bp}assets/atlas.js"></script>
</body>
</html>`;
}
