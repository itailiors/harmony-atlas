import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SITE_CONFIG } from '../src/site.config';

const DIST_DIR = resolve(process.cwd(), 'dist');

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

function stripTagsAndCountWords(htmlFragment: string): number {
  const cleaned = htmlFragment
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter((w) => w.length > 0).length;
}

function resolveInternalHref(href: string): string | null {
  const clean = href.split('#')[0]!.split('?')[0]!;
  if (!clean) return null;
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('mailto:')) {
    return null; // external link
  }
  const bp = SITE_CONFIG.basePath;
  if (!clean.startsWith(bp)) {
    return `INVALID_BASE:${clean}`;
  }
  const rel = clean.slice(bp.length);
  if (rel === '') return join(DIST_DIR, 'index.html');
  if (rel.endsWith('/')) return join(DIST_DIR, rel, 'index.html');
  return join(DIST_DIR, rel);
}

function main(): void {
  if (!existsSync(DIST_DIR)) {
    console.error('dist/ directory does not exist. Run npm run build first.');
    process.exit(1);
  }

  const errors: string[] = [];
  const allHtml = walkHtmlFiles(DIST_DIR);
  const indexableHtml = allHtml.filter((p) => !p.endsWith('404.html'));

  const seenTitles = new Map<string, string>();
  const seenDescs = new Map<string, string>();

  for (const file of allHtml) {
    const html = readFileSync(file, 'utf8');
    const rel = file.slice(DIST_DIR.length + 1).replace(/\\/g, '/');
    const is404 = rel === '404.html';

    // Title
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch?.[1]?.trim() ?? '';
    if (!title) {
      errors.push(`${rel}: missing <title>`);
    } else if (seenTitles.has(title)) {
      errors.push(`${rel}: duplicate <title> "${title}" (also in ${seenTitles.get(title)})`);
    } else {
      seenTitles.set(title, rel);
    }

    // Meta description
    const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
    const desc = descMatch?.[1]?.trim() ?? '';
    if (!desc) {
      errors.push(`${rel}: missing meta description`);
    } else if (seenDescs.has(desc)) {
      errors.push(`${rel}: duplicate meta description (also in ${seenDescs.get(desc)})`);
    } else {
      seenDescs.set(desc, rel);
    }

    // Canonical
    if (!is404) {
      const canonMatch = html.match(/<link rel="canonical" href="([^"]+)"/i);
      if (!canonMatch || !canonMatch[1]!.startsWith(SITE_CONFIG.baseUrl)) {
        errors.push(`${rel}: missing or invalid canonical URL`);
      }
    }

    // Exactly one H1
    const h1Count = (html.match(/<h1[\s>]/gi) ?? []).length;
    if (h1Count !== 1) {
      errors.push(`${rel}: expected 1 <h1>, found ${h1Count}`);
    }

    // Body word count in <main>
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainTextWords = mainMatch ? stripTagsAndCountWords(mainMatch[1]!) : 0;
    if (!is404 && mainTextWords < 250) {
      errors.push(`${rel}: thin content in <main> (${mainTextWords} words < 250)`);
    }

    // JSON-LD present and valid
    const jsonLdMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    if (jsonLdMatches.length === 0) {
      errors.push(`${rel}: missing JSON-LD`);
    } else {
      for (const m of jsonLdMatches) {
        try {
          JSON.parse(m[1]!);
        } catch {
          errors.push(`${rel}: invalid JSON-LD`);
        }
      }
    }

    // No external runtime CSS/JS
    const extAssets = [...html.matchAll(/<(?:script[^>]+src|link[^>]+href)="(https?:\/\/[^"]+)"/gi)];
    for (const m of extAssets) {
      if (!m[1]!.startsWith(SITE_CONFIG.baseUrl)) {
        errors.push(`${rel}: disallowed external asset reference ${m[1]}`);
      }
    }

    // SVG role="img" aria-label & img alt check
    const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
    for (const im of imgs) {
      if (!/\balt="[^"]+"/i.test(im[0])) {
        errors.push(`${rel}: <img> missing non-empty alt`);
      }
    }
    const svgs = [...html.matchAll(/<svg\b[^>]*role="img"[^>]*>/gi)];
    for (const sv of svgs) {
      if (!/\baria-label="[^"]+"/i.test(sv[0])) {
        errors.push(`${rel}: <svg role="img"> missing aria-label`);
      }
    }

    // Internal links resolve cleanly
    const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)];
    for (const hm of hrefs) {
      const target = resolveInternalHref(hm[1]!);
      if (!target) continue;
      if (target.startsWith('INVALID_BASE:')) {
        errors.push(`${rel}: internal link outside basePath: ${hm[1]}`);
      } else if (!existsSync(target)) {
        errors.push(`${rel}: broken internal link ${hm[1]} -> ${target}`);
      }
    }
  }

  // Sitemap & robots check
  const sitemapPath = join(DIST_DIR, 'sitemap.xml');
  const robotsPath = join(DIST_DIR, 'robots.txt');
  const notFoundPath = join(DIST_DIR, '404.html');
  if (!existsSync(notFoundPath)) errors.push('404.html missing');
  if (!existsSync(robotsPath)) {
    errors.push('robots.txt missing');
  } else {
    const robots = readFileSync(robotsPath, 'utf8');
    if (!robots.includes(`${SITE_CONFIG.baseUrl}sitemap.xml`)) {
      errors.push('robots.txt missing sitemap URL matching baseUrl');
    }
  }

  if (!existsSync(sitemapPath)) {
    errors.push('sitemap.xml missing');
  } else {
    const sm = readFileSync(sitemapPath, 'utf8');
    const locCount = (sm.match(/<loc>/g) ?? []).length;
    if (locCount !== indexableHtml.length) {
      errors.push(`sitemap.xml <loc> count (${locCount}) !== indexable HTML page count (${indexableHtml.length})`);
    }
  }

  if (errors.length > 0) {
    console.error(`SEO Audit FAILED with ${errors.length} issue(s):`);
    for (const err of errors.slice(0, 30)) {
      console.error(' -', err);
    }
    process.exit(1);
  }

  console.log(`SEO Audit PASSED: ${indexableHtml.length} indexable pages + 404.html verified, 0 broken links, 0 duplicate titles/descriptions, sitemap count exact.`);
}

main();
