# Harmony Atlas

An interactive, zero-runtime-dependency music-theory reference website for pianists and producers. Every chord, scale, mode, interval, and progression is computed from a pure TypeScript theory engine, prerendered to static HTML for search engines, and hydrated with Web Audio synthesis and Web MIDI play-along.

## Features

- **Deterministic Theory Engine (`src/engine/`, no DOM):** Strict key-aware enharmonic spelling (including `E#`, `Fb`, `Cb`, `Bbb`, and `F##`), intervals, 24 chord qualities, 28 scales and modes, diatonic chord generation, guide tones, 4 playable voicings per chord (inversions and an open spread for triads, sus, 6th and add9 chords; shell and Bill Evans Rootless A/B forms for 7ths and beyond), Neo-Riemannian Tonnetz geometry (`P`/`R`/`L`), 12-key progression transposition, and a real-time MIDI chord detector.
- **669 Prerendered HTML Pages + `404.html`:** Full content, SVG diagrams, structured JSON-LD (`WebSite`/`WebPage`/`Article`, `BreadcrumbList`, `FAQPage`), canonical URLs, Open Graph/Twitter metadata, `sitemap.xml`, `robots.txt`, and a local `search-index.json`.
- **Interactive Visuals & Sound:** Clickable SVG piano keyboards, pitch-class polygons, Neo-Riemannian Tonnetz lattice, Circle of Fifths wheel, Web Audio electric-piano synthesizer (no external samples), and Web MIDI play-along.
- **Zero Runtime Network Calls:** No runtime npm dependencies, no external fonts, no CDNs, no analytics, and no API keys.

## Page Types & Counts

| Section | Count | URL Pattern |
| --- | ---: | --- |
| Home | 1 | `/` |
| Chord Index + 12 roots × 24 qualities | 289 | `/chords/`, `/chords/<root>-<quality>/` |
| Scale/Mode Index + 12 roots × 28 scales | 337 | `/scales/`, `/scales/<root>-<scale>/` |
| Progression Index + 16 progressions (in C + 12-key transposer) | 17 | `/progressions/`, `/progressions/<slug>/` |
| Interval Index + 13 chromatic intervals | 14 | `/intervals/`, `/intervals/<slug>/` |
| Guides Index + 6 long-form articles | 7 | `/guides/`, `/guides/<slug>/` |
| Interactive Explorers (Tonnetz, Circle of Fifths, Chord Finder) | 3 | `/tools/tonnetz/`, `/tools/circle-of-fifths/`, `/tools/chord-finder/` |
| About | 1 | `/about/` |
| **Total Indexable Pages** | **669** | Plus `/404.html` |

## Commands

```bash
npm install          # Install devDependencies (Vite, TypeScript, Vitest, tsx, Playwright)
npm run dev          # Start Vite dev server with on-the-fly prerendered routes & HMR
npm run build        # Bundle client assets (Vite) and prerender online dist/ (GitHub Pages)
npm run build:offline # Build self-contained file:// output into dist-offline/
npm run preview      # Preview the built dist/ locally
npm run typecheck    # Strict TypeScript check (tsc --noEmit)
npm run test         # Run Vitest unit & generator tests
npm run seo:audit    # Audit dist/ (titles, descriptions, canonicals, links, H1, >=250 words, sitemap)
npm run spelling:audit # Audit all 669 pages for key-context enharmonic spelling & grammar
npm run offline:audit # Audit dist-offline/ (relative paths, explicit index.html links, classic scripts)
npm run check        # Run typecheck + test + build + seo:audit + spelling:audit + build:offline + offline:audit
npm run verify:e2e   # Run headless Playwright checks on online dist/ + capture screenshots
npm run verify:offline # Run headless Playwright checks directly on file:///.../dist-offline/index.html
```

## Open Without a Server (`file://`)

To browse the entire 669-page site straight from disk with no web server:

```bash
npm run build:offline
```

Then double-click `dist-offline/index.html` in Explorer. Every stylesheet, script, search index (`assets/search-index.js`), and internal `index.html` link in `dist-offline/` uses relative paths and classic non-module scripts so Chromium/Edge/Firefox load pages, audio, and instant search over `file://`. Note that browsers may restrict Web MIDI over `file://`; use the live site or `Launch.cmd 7` (`http://localhost:5206/harmony-atlas/`) for hardware MIDI controllers.

## Base URL & GitHub Pages Deployment

The canonical domain and base path are controlled by a single line in [`src/site.config.ts`](src/site.config.ts):

```ts
export const BASE_URL_RAW =
  (typeof process !== 'undefined' && process.env?.HARMONY_BASE_URL) ||
  'https://itailiors.github.io/harmony-atlas/';
```

To deploy under a different GitHub Pages repository or custom domain, either edit that default string or set `HARMONY_BASE_URL` before building:

```bash
HARMONY_BASE_URL=https://example.com/ npm run build
```

Then publish the generated `dist/` folder (for example via GitHub Actions `actions/upload-pages-artifact` + `actions/deploy-pages` or pushing `dist/` to `gh-pages`).

## How Content Is Generated

1. `npm run build` first runs `vite build` to compile `src/client/main.ts` and `src/client/styles.css` into `dist/assets/atlas.js` (~18.5 KB gzip) and `dist/assets/atlas.css` (~4.6 KB gzip).
2. `tsx scripts/generate.ts` then invokes `buildSitePages()` from `src/pages/registry.ts`, combining pure computations from `src/engine/`, SVG builders from `src/content/svgRender.ts`, editorial copy from `src/content/*Prose.ts` and `src/content/articles.ts`, and Reharm Lab and daily game links from `src/content/reharmGames.ts`.
3. Every route is written to `dist/<route>/index.html` alongside `dist/404.html`, `dist/search-index.json`, `dist/sitemap.xml`, `dist/robots.txt`, and `dist/assets/og-card.png`.
