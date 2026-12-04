import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { deflateSync, gzipSync } from 'node:zlib';
import { buildSitePages } from '../src/pages/registry';
import { routeToCanonical } from '../src/pages/layout';
import { SITE_CONFIG } from '../src/site.config';

const IS_OFFLINE = process.env.HARMONY_OFFLINE === '1' || process.argv.includes('--offline');
const OUT_DIR = resolve(process.cwd(), IS_OFFLINE ? 'dist-offline' : 'dist');

function ensureWrite(relPath: string, content: string | Buffer): void {
  const full = join(OUT_DIR, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

/**
 * Generates a deterministic 1200x630 PNG social card using Node's built-in zlib (zero external deps).
 */
function buildOgCardPng(): Buffer {
  const width = 1200;
  const height = 630;
  const raw = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 4;
      // Subtle radial glow palette matching Midnight Atelier
      const dx = (x - 860) / 520;
      const dy = (y - 260) / 360;
      const glow = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
      const band = y >= 560 && y <= 574 && x >= 90 && x <= 1110;
      const cardBorder =
        ((x === 70 || x === 1130) && y >= 70 && y <= 560) ||
        ((y === 70 || y === 560) && x >= 70 && x <= 1130);

      let r = Math.round(12 + glow * 48);
      let g = Math.round(15 + glow * 34);
      let b = Math.round(22 + glow * 26);

      if (band) {
        r = 229;
        g = 169;
        b = 76;
      } else if (cardBorder) {
        r = 65;
        g = 76;
        b = 98;
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf: Buffer): number {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function chunk(type: string, data: Buffer): Buffer {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function main(): void {
  const t0 = Date.now();
  const built = buildSitePages({ offline: IS_OFFLINE });

  for (const page of built.pages) {
    ensureWrite(page.filePath, page.html);
  }
  ensureWrite(built.notFoundPage.filePath, built.notFoundPage.html);

  const searchJson = JSON.stringify(built.searchIndex);

  if (IS_OFFLINE) {
    // Emit classic JS global script for file:// search without fetch()
    const safeJs = `window.__HARMONY_SEARCH_INDEX__=${searchJson.replace(/</g, '\\u003c')};\n`;
    ensureWrite('assets/search-index.js', safeJs);
  } else {
    ensureWrite('search-index.json', searchJson);

    const sitemapUrls = built.pages
      .filter((p) => p.indexable)
      .map((p) => `  <url><loc>${routeToCanonical(p.route)}</loc></url>`)
      .join('\n');

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls}
</urlset>
`;
    ensureWrite('sitemap.xml', sitemapXml);

    const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_CONFIG.baseUrl}sitemap.xml
`;
    ensureWrite('robots.txt', robotsTxt);
  }

  ensureWrite('assets/og-card.png', buildOgCardPng());

  const reportAsset = (rel: string) => {
    const full = join(OUT_DIR, rel);
    try {
      const buf = readFileSync(full);
      const rawKb = (statSync(full).size / 1024).toFixed(2);
      const gzKb = (gzipSync(buf).length / 1024).toFixed(2);
      return `${rel}: ${rawKb} KB raw / ${gzKb} KB gzip`;
    } catch {
      return `${rel}: missing`;
    }
  };

  console.log(
    `Generated ${built.pages.length} indexable ${IS_OFFLINE ? 'offline' : 'online'} pages + 404.html in ${Date.now() - t0}ms`
  );
  console.log('Counts by type:', JSON.stringify(built.countsByType));
  console.log(
    'Bundles:',
    reportAsset('assets/atlas.js'),
    '|',
    reportAsset('assets/atlas.css'),
    '|',
    reportAsset(IS_OFFLINE ? 'assets/search-index.js' : 'search-index.json')
  );
}

main();
