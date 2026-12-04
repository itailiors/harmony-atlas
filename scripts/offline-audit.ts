import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const OFFLINE_DIR = resolve(process.cwd(), 'dist-offline');
const HOME_FILE = join(OFFLINE_DIR, 'index.html');

function walkHtmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function isExternalOrHash(url: string): boolean {
  return (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('mailto:') ||
    url.startsWith('#') ||
    url.startsWith('data:')
  );
}

function main(): void {
  if (!existsSync(OFFLINE_DIR)) {
    console.error('dist-offline/ does not exist. Run npm run build:offline first.');
    process.exit(1);
  }

  const errors: string[] = [];

  // 1. Required shared offline assets
  const searchJsPath = join(OFFLINE_DIR, 'assets', 'search-index.js');
  const atlasJsPath = join(OFFLINE_DIR, 'assets', 'atlas.js');
  const atlasCssPath = join(OFFLINE_DIR, 'assets', 'atlas.css');

  for (const [label, path] of [
    ['assets/search-index.js', searchJsPath],
    ['assets/atlas.js', atlasJsPath],
    ['assets/atlas.css', atlasCssPath],
  ] as const) {
    if (!existsSync(path) || !statSync(path).isFile()) {
      errors.push(`Missing offline asset: ${label}`);
    }
  }

  if (existsSync(atlasJsPath)) {
    const js = readFileSync(atlasJsPath, 'utf8');
    if (/\bexport\s*\{|\bimport\s+[^"']+\s+from\b/.test(js)) {
      errors.push('assets/atlas.js contains ES module import/export syntax instead of classic IIFE');
    }
  }

  if (existsSync(searchJsPath)) {
    const sjs = readFileSync(searchJsPath, 'utf8');
    if (!sjs.startsWith('window.__HARMONY_SEARCH_INDEX__=')) {
      errors.push('assets/search-index.js does not assign window.__HARMONY_SEARCH_INDEX__');
    }
  }

  // 2. Scan all generated HTML files
  const allHtml = walkHtmlFiles(OFFLINE_DIR);
  const indexableHtml = allHtml.filter((p) => !p.endsWith('404.html'));

  for (const file of allHtml) {
    const html = readFileSync(file, 'utf8');
    const rel = file.slice(OFFLINE_DIR.length + 1).replace(/\\/g, '/');
    const dir = dirname(file);

    // No module scripts or crossorigin attributes
    if (/<script\b[^>]*\btype=["']module["']/i.test(html)) {
      errors.push(`${rel}: contains type="module" script (blocked on file://)`);
    }
    if (/\bcrossorigin\b/i.test(html)) {
      errors.push(`${rel}: contains crossorigin attribute`);
    }

    // No /harmony-atlas/ or root-absolute href/src/action/data-base-path
    for (const m of html.matchAll(/\b(?:href|src|action|data-base-path)="([^"]*)"/gi)) {
      const val = m[1]!;
      if (isExternalOrHash(val)) continue;
      if (val.startsWith('/') || val.includes('/harmony-atlas/')) {
        errors.push(`${rel}: non-relative attribute value "${val}"`);
      }
    }

    // No executable inline <script> URLs referencing /harmony-atlas/ (ignore JSON-LD metadata blocks)
    for (const sm of html.matchAll(/<script\b(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)) {
      const body = sm[1]!;
      if (body.includes('/harmony-atlas/')) {
        errors.push(`${rel}: executable inline script contains /harmony-atlas/`);
      }
    }

    // Every relative href/src resolves to a real FILE (not a directory!) inside dist-offline
    let linksHome = false;
    for (const m of html.matchAll(/<(?:a|link|script|img)\b[^>]*?\b(?:href|src)="([^"]+)"/gi)) {
      const val = m[1]!;
      if (isExternalOrHash(val)) continue;
      const clean = val.split('#')[0]!.split('?')[0]!;
      if (!clean) continue;
      const resolved = resolve(dir, clean);
      if (!resolved.startsWith(OFFLINE_DIR)) {
        errors.push(`${rel}: relative path escapes dist-offline: ${val}`);
        continue;
      }
      if (!existsSync(resolved) || !statSync(resolved).isFile()) {
        errors.push(`${rel}: relative target is missing or not a file: ${val} -> ${resolved}`);
        continue;
      }
      if (resolved === HOME_FILE && m[0].toLowerCase().startsWith('<a')) {
        linksHome = true;
      }
    }

    if (!linksHome) {
      errors.push(`${rel}: no <a href> linking back to home index.html`);
    }

    if (!html.includes('assets/search-index.js') || !html.includes('assets/atlas.js')) {
      errors.push(`${rel}: missing search-index.js or atlas.js script tag`);
    }
  }

  if (errors.length > 0) {
    console.error(`Offline Audit FAILED with ${errors.length} issue(s):`);
    for (const err of errors.slice(0, 30)) {
      console.error(' -', err);
    }
    process.exit(1);
  }

  console.log(
    `Offline Audit PASSED: ${indexableHtml.length} indexable pages + 404.html verified in dist-offline/, 0 root-absolute paths, 100% explicit file targets, search-index.js present.`
  );
}

main();
