import { describe, expect, it } from 'vitest';
import { buildSitePages } from '../registry';

describe('Static page generator', () => {
  it('generates exactly 669 indexable pages with unique routes, titles, and descriptions', () => {
    const built = buildSitePages();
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
});
