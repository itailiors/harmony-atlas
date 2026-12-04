import { GUIDE_ARTICLES } from '../content/articles';
import {
  CANONICAL_INTERVAL_PAGES,
  CANONICAL_ROOTS,
  CHORD_QUALITIES,
  PROGRESSIONS,
  SCALE_DEFINITIONS,
} from '../engine';
import { buildAboutPage, buildNotFoundPage } from './aboutPage';
import { buildChordIndexPage, buildSingleChordPage } from './chordPages';
import { buildGuideIndexPage, buildSingleGuidePage } from './guidePages';
import { buildHomePage } from './home';
import { buildIntervalIndexPage, buildSingleIntervalPage } from './intervalPages';
import { applyOfflineTransform, type BuiltPage, type SearchRecord } from './layout';
import { buildProgressionIndexPage, buildSingleProgressionPage } from './progressionPages';
import { buildScaleIndexPage, buildSingleScalePage } from './scalePages';
import {
  buildChordFinderPage,
  buildCircleOfFifthsExplorerPage,
  buildTonnetzExplorerPage,
} from './toolPages';

export interface SiteBuildOutput {
  pages: BuiltPage[];
  notFoundPage: BuiltPage;
  searchIndex: SearchRecord[];
  countsByType: Record<string, number>;
}

export function buildSitePages(opts?: { offline?: boolean }): SiteBuildOutput {
  const pages: BuiltPage[] = [];

  pages.push(buildHomePage());

  // Chords: 1 index + 12 * 24 = 289
  pages.push(buildChordIndexPage());
  for (const root of CANONICAL_ROOTS) {
    for (const quality of CHORD_QUALITIES) {
      pages.push(buildSingleChordPage(root.ascii, quality.id));
    }
  }

  // Scales: 1 index + 12 * 28 = 337
  pages.push(buildScaleIndexPage());
  for (const root of CANONICAL_ROOTS) {
    for (const scaleDef of SCALE_DEFINITIONS) {
      pages.push(buildSingleScalePage(root.ascii, scaleDef.id));
    }
  }

  // Progressions: 1 index + 16 = 17
  pages.push(buildProgressionIndexPage());
  for (const prog of PROGRESSIONS) {
    pages.push(buildSingleProgressionPage(prog.id));
  }

  // Intervals: 1 index + 13 = 14
  pages.push(buildIntervalIndexPage());
  for (const iv of CANONICAL_INTERVAL_PAGES) {
    pages.push(buildSingleIntervalPage(iv));
  }

  // Guides: 1 index + 6 = 7
  pages.push(buildGuideIndexPage());
  for (const article of GUIDE_ARTICLES) {
    pages.push(buildSingleGuidePage(article));
  }

  // Interactive Explorers: 3
  pages.push(buildTonnetzExplorerPage());
  pages.push(buildCircleOfFifthsExplorerPage());
  pages.push(buildChordFinderPage());

  // About: 1
  pages.push(buildAboutPage());

  const rawNotFound = buildNotFoundPage();

  const finalPages = opts?.offline ? pages.map(applyOfflineTransform) : pages;
  const notFoundPage = opts?.offline ? applyOfflineTransform(rawNotFound) : rawNotFound;

  const countsByType: Record<string, number> = {};
  const searchIndex: SearchRecord[] = [];
  for (const p of finalPages) {
    countsByType[p.type] = (countsByType[p.type] ?? 0) + 1;
    if (p.searchRecord) searchIndex.push(p.searchRecord);
  }

  return { pages: finalPages, notFoundPage, searchIndex, countsByType };
}
