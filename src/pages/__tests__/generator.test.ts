import { describe, expect, it } from 'vitest';
import { buildSitePages } from '../registry';

// Building all 669 pages takes a second or more, so every test here reads the same build.
const site = buildSitePages();

describe('Static page generator', () => {
  it('generates exactly 669 indexable pages with unique routes, titles, and descriptions', () => {
    const built = site;
    expect(built.pages.length).toBe(669);

    const routes = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const p of built.pages) {
      expect(routes.has(p.route)).toBe(false);
      expect(titles.has(p.title)).toBe(false);
      expect(descriptions.has(p.description)).toBe(false);
      routes.add(p.route);
      titles.add(p.title);
      descriptions.add(p.description);
      expect(p.html).toContain('<h1>');
      expect(p.html).toContain('rel="canonical"');
      expect(p.html).toContain('application/ld+json');
    }

    expect(built.countsByType).toEqual({
      home: 1,
      'chord-index': 1,
      chord: 288,
      'scale-index': 1,
      scale: 336,
      'progression-index': 1,
      progression: 16,
      'interval-index': 1,
      interval: 13,
      'guide-index': 1,
      guide: 6,
      tool: 3,
      about: 1,
    });

    expect(built.searchIndex.length).toBe(669);
  });

  it('keeps every title short enough for search results', () => {
    const tooLong = site.pages.map((p) => p.title).filter((t) => [...t].length > 65);
    expect(tooLong).toEqual([]);
  });

  it('only advertises rootless A/B voicings on chord pages that have them', () => {
    const chordPages = site.pages.filter((p) => p.type === 'chord');
    for (const p of chordPages) {
      const hasRootless = p.html.includes('data-voicing-id="rootless-a"');
      expect(p.description.includes('rootless'), p.route).toBe(hasRootless);
    }
    expect(chordPages.some((p) => !p.description.includes('rootless'))).toBe(true);
  });

  it('only promises chords on scale pages that have a chord table', () => {
    const scalePages = site.pages.filter((p) => p.type === 'scale');
    for (const p of scalePages) {
      const hasTable = p.html.includes('<th scope="col">7th Chord</th>');
      expect(p.description.includes('diatonic chords'), p.route).toBe(hasTable);
      if (!hasTable) expect(p.title, p.route).not.toContain('Chords');
    }
    expect(scalePages.some((p) => !p.description.includes('diatonic chords'))).toBe(true);
  });

  it('offers a voicing choice only on progressions that have rootless forms', () => {
    const progressions = site.pages.filter((p) => p.type === 'progression');
    const triadOnly = progressions.filter((p) => !p.html.includes('id="prog-voicing-select"'));
    expect(triadOnly).toHaveLength(2);
    for (const p of triadOnly) expect(p.html, p.route).not.toMatch(/rootless a\/b|smooth voice-led setting/i);
  });

  it('sends every "Reharm Lab" practice card to Reharm Lab, not to a daily game', () => {
    const LAB = 'https://itailiors.github.io/reharm-lab/';
    for (const p of site.pages) {
      const cards = p.html.match(/<aside class="practice-card"[\s\S]*?<\/aside>/g) ?? [];
      for (const card of cards) {
        expect(card.includes('Reharm Lab'), p.route).toBe(card.includes(`href="${LAB}"`));
      }
      const needsLab =
        ['chord', 'chord-index', 'progression', 'progression-index'].includes(p.type) ||
        ['/guides/tritone-substitution/', '/intervals/tritone/'].includes(p.route);
      expect(cards.some((c) => c.includes(LAB)), p.route).toBe(needsLab);
    }
  });

  it('links the favicon, Reharm Lab and the product hub from every page', () => {
    for (const p of [...site.pages, site.notFoundPage]) {
      expect(p.html).toContain('rel="icon"');
      const footer = p.html.slice(p.html.indexOf('<footer'));
      expect(footer).toContain('href="https://itailiors.github.io/reharm-lab/"');
      expect(footer).toContain('href="https://itailiors.github.io/portfolio-hub/"');
    }
  });
});
