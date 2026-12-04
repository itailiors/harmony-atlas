import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { SITE_CONFIG } from '../src/site.config';

const DIST_DIR = resolve(process.cwd(), 'dist');
const SCREENSHOTS_DIR = resolve(process.cwd(), 'screenshots');

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startStaticServer(): Promise<{ urlBase: string; close: () => Promise<void> }> {
  return new Promise((resolvePromise) => {
    const bp = SITE_CONFIG.basePath;
    const server = createServer((req, res) => {
      const reqUrl = (req.url ?? '/').split('?')[0]!;
      if (!reqUrl.startsWith(bp)) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const rel = reqUrl.slice(bp.length);
      let filePath = join(DIST_DIR, rel === '' ? 'index.html' : rel.endsWith('/') ? `${rel}index.html` : rel);
      if (!existsSync(filePath)) {
        res.statusCode = 404;
        res.end(readFileSync(join(DIST_DIR, '404.html')));
        return;
      }
      const mime = MIME_MAP[extname(filePath)] ?? 'application/octet-stream';
      res.statusCode = 200;
      res.setHeader('Content-Type', mime);
      res.end(readFileSync(filePath));
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') throw new Error('Failed to bind server');
      resolvePromise({
        urlBase: `http://127.0.0.1:${addr.port}${bp}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

async function main(): Promise<void> {
  mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  const srv = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  const consoleErrors: string[] = [];
  const externalRequests: string[] = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.push(u);
      }
    });

    // 1. Home page + instant search
    await page.goto(srv.urlBase, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1');
    await page.click('#search-open-btn');
    await page.fill('#search-input', 'F#maj7');
    await page.waitForSelector('#search-results .search-result');
    const searchText = await page.textContent('#search-results');
    if (!searchText?.includes('F♯maj7')) {
      throw new Error(`Expected F♯maj7 in search results, got: ${searchText}`);
    }
    await page.keyboard.press('Escape');
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'home.png'), fullPage: false });

    // 2. Chord page (/chords/c-major-7/) + Play + Voicing switch + Offline Web Audio test
    await page.goto(`${srv.urlBase}chords/c-major-7/`, { waitUntil: 'networkidle' });
    await page.click('[data-action="play-chord"]');
    await page.click('[data-voicing-id="rootless-a"]');
    const voicingNotes = await page.textContent('[data-voicing-notes]');
    if (!voicingNotes?.includes('E') || !voicingNotes?.includes('D')) {
      throw new Error(`Expected Rootless A-form notes on Cmaj7, got: ${voicingNotes}`);
    }
    const audioStats = await page.evaluate(async () => {
      return await window.__harmonyAtlasTestAudio!([60, 64, 67, 71]);
    });
    if (audioStats.rms <= 0.01 || audioStats.peak > 1.0) {
      throw new Error(`Web Audio offline render sanity failed: ${JSON.stringify(audioStats)}`);
    }
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'chord-c-major-7.png'), fullPage: false });

    // 3. Scale page (/scales/d-dorian/)
    await page.goto(`${srv.urlBase}scales/d-dorian/`, { waitUntil: 'networkidle' });
    await page.click('[data-action="play-scale-up"]');
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'scale-d-dorian.png'), fullPage: false });

    // 4. Tonnetz explorer (/tools/tonnetz/)
    await page.goto(`${srv.urlBase}tools/tonnetz/`, { waitUntil: 'networkidle' });
    await page.click('[data-action="tonnetz-op"][data-op="P"]');
    const afterP = await page.textContent('#tonnetz-active-symbol');
    if (afterP?.trim() !== 'Cm') {
      throw new Error(`Expected Tonnetz P from C to yield Cm, got "${afterP}"`);
    }
    await page.click('[data-action="tonnetz-op"][data-op="P"]');
    await page.click('[data-action="tonnetz-op"][data-op="R"]');
    const afterR = await page.textContent('#tonnetz-active-symbol');
    if (afterR?.trim() !== 'Am') {
      throw new Error(`Expected Tonnetz R from C to yield Am, got "${afterR}"`);
    }
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'tonnetz-explorer.png'), fullPage: false });

    // 5. Chord Finder (/tools/chord-finder/) + simulated MIDI messages
    await page.goto(`${srv.urlBase}tools/chord-finder/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.__harmonyAtlasMidi!.inject(0x90, 60, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 64, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 67, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 71, 100);
    });
    const detCmaj7 = await page.textContent('#finder-symbol');
    if (detCmaj7?.trim() !== 'Cmaj7') {
      throw new Error(`Expected MIDI detection of Cmaj7, got "${detCmaj7}"`);
    }
    await page.evaluate(() => {
      window.__harmonyAtlasMidi!.clear();
      // Rootless A-form G13: B3, E4, F4, A4
      window.__harmonyAtlasMidi!.inject(0x90, 59, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 64, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 65, 100);
      window.__harmonyAtlasMidi!.inject(0x90, 69, 100);
    });
    const detG13 = await page.textContent('#finder-symbol');
    if (detG13?.trim() !== 'G13') {
      throw new Error(`Expected MIDI detection of rootless G13, got "${detG13}"`);
    }
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'chord-finder.png'), fullPage: false });

    // 6. Mobile 390x844 chord page overflow check + screenshot
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${srv.urlBase}chords/c-major-7/`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    if (overflow.scrollW > overflow.clientW) {
      throw new Error(`Mobile horizontal overflow detected: ${JSON.stringify(overflow)}`);
    }
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'chord-mobile.png'), fullPage: false });

    if (consoleErrors.length > 0) {
      throw new Error(`Console errors detected:\n${consoleErrors.join('\n')}`);
    }
    if (externalRequests.length > 0) {
      throw new Error(`External runtime requests detected:\n${externalRequests.join('\n')}`);
    }

    console.log('Playwright E2E verification PASSED:');
    console.log(' - 0 console/page errors, 0 external requests');
    console.log(' - Web Audio offline render:', JSON.stringify(audioStats));
    console.log(' - MIDI detection verified: Cmaj7 and rootless G13');
    console.log(' - Mobile 390x844 horizontal overflow: none', JSON.stringify(overflow));
    console.log(' - Screenshots saved in ./screenshots/');
  } finally {
    await browser.close();
    await srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
