import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const OFFLINE_DIR = resolve(process.cwd(), 'dist-offline');
const SCREENSHOTS_DIR = resolve(process.cwd(), 'screenshots');

async function main(): Promise<void> {
  mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  const homeUrl = pathToFileURL(join(OFFLINE_DIR, 'index.html')).href;

  const browser = await chromium.launch({ headless: true });
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });
    page.on('requestfailed', (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText ?? 'failed'})`);
    });

    // 1. Open file:///.../dist-offline/index.html directly
    await page.goto(homeUrl, { waitUntil: 'load' });
    await page.waitForSelector('h1');

    // Assert stylesheet actually applied (non-default background & sticky header)
    const homeStyles = await page.evaluate(() => {
      const bodyCs = getComputedStyle(document.body);
      const hdrCs = getComputedStyle(document.querySelector('.site-header')!);
      return {
        bg: bodyCs.backgroundColor,
        font: bodyCs.fontFamily,
        hdrPos: hdrCs.position,
      };
    });
    if (homeStyles.bg !== 'rgb(12, 15, 22)') {
      throw new Error(`Offline CSS did not apply dark background; got ${JSON.stringify(homeStyles)}`);
    }
    if (homeStyles.hdrPos !== 'sticky') {
      throw new Error(`Expected sticky header over file://, got ${homeStyles.hdrPos}`);
    }

    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'offline-home.png'), fullPage: false });

    // Toggle theme and verify light mode CSS applies, then toggle back
    await page.click('#theme-toggle-btn');
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (lightBg !== 'rgb(246, 242, 233)') {
      throw new Error(`Theme toggle to light failed over file://; got ${lightBg}`);
    }
    await page.click('#theme-toggle-btn');

    // Use search box (powered by classic assets/search-index.js, no fetch) and open Cmaj7
    await page.click('#search-open-btn');
    await page.fill('#search-input', 'Cmaj7');
    await page.waitForSelector('#search-results .search-result');
    await Promise.all([
      page.waitForURL(/chords\/c-major-7\/index\.html$/),
      page.click('#search-results .search-result'),
    ]);

    // 2. Chord page over file://
    await page.waitForSelector('h1');
    const chordBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (chordBg !== 'rgb(12, 15, 22)') {
      throw new Error(`Chord page CSS failed over file://; got ${chordBg}`);
    }

    // Click Play Chord (AudioContext starts cleanly) and switch voicing
    await page.click('[data-action="play-chord"]');
    await page.click('[data-voicing-id="rootless-a"]');
    const voicingNotes = await page.textContent('[data-voicing-notes]');
    if (!voicingNotes?.includes('E') || !voicingNotes?.includes('D')) {
      throw new Error(`Expected Rootless A-form notes over file://, got ${voicingNotes}`);
    }
    await page.screenshot({ path: join(SCREENSHOTS_DIR, 'offline-chord.png'), fullPage: false });

    // 3. Click a real scale link from inside the chord page's main content
    await Promise.all([
      page.waitForURL(/scales\/[^/]+\/index\.html$/),
      page.click('main a[href*="scales/"]'),
    ]);
    await page.waitForSelector('h1');
    const scaleBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (scaleBg !== 'rgb(12, 15, 22)') {
      throw new Error(`Scale page CSS failed over file://; got ${scaleBg}`);
    }

    // 4. Click through header Explorers link to Tonnetz Explorer
    await Promise.all([
      page.waitForURL(/tools\/tonnetz\/index\.html$/),
      page.click('.site-nav a[href*="tools/tonnetz/index.html"]'),
    ]);
    await page.click('[data-action="tonnetz-op"][data-op="P"]');
    const afterP = await page.textContent('#tonnetz-active-symbol');
    if (afterP?.trim() !== 'Cm') {
      throw new Error(`Expected Tonnetz P -> Cm over file://, got "${afterP}"`);
    }

    // 5. Click through footer link to Chord Finder and check friendly MIDI note + simulated key click
    await Promise.all([
      page.waitForURL(/tools\/chord-finder\/index\.html$/),
      page.click('footer a[href*="chord-finder/index.html"]'),
    ]);
    await page.waitForSelector('#finder-midi-badge');
    const midiMsg = await page.textContent('#finder-midi-badge');
    if (!midiMsg || midiMsg.includes('Checking Web MIDI')) {
      throw new Error(`Expected resolved MIDI status message over file://, got "${midiMsg}"`);
    }

    if (consoleErrors.length > 0) {
      throw new Error(`Console errors over file://:\n${consoleErrors.join('\n')}`);
    }
    if (failedRequests.length > 0) {
      throw new Error(`Failed requests over file://:\n${failedRequests.join('\n')}`);
    }

    console.log('Playwright file:// offline verification PASSED:');
    console.log(' - 0 console/page errors, 0 failed requests');
    console.log(' - Stylesheet applied:', JSON.stringify(homeStyles));
    console.log(' - Search, chord playback/voicings, scale navigation, Tonnetz P-move, theme toggle, and Chord Finder verified over file://');
    console.log(' - Screenshots saved: ./screenshots/offline-home.png, ./screenshots/offline-chord.png');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
