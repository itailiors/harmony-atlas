import { buildSitePages } from './registry';
import {
  buildChord,
  buildScale,
  CANONICAL_ROOTS,
  CHORD_QUALITIES,
  getChordResolutions,
  getChordSubstitutions,
  getRelatedChords,
  SCALE_DEFINITIONS,
} from '../engine';

export interface SpellingAuditIssue {
  page: string;
  issue: string;
}

const NON_CROSS_ALTERED_CHORDS = new Set([
  'major', 'minor', 'dim', 'sus2', 'sus4',
  '6', 'm6', 'maj7', '7', 'm7', 'm7b5',
  'maj9', '9', 'm9', '11', '13', 'add9',
]);

const DIATONIC_7_SCALES = new Set([
  'major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'natural-minor', 'locrian',
]);

const SHARP_MAJOR_ROOTS = new Set(['G', 'D', 'A', 'E', 'B', 'F#']);
const FLAT_MAJOR_ROOTS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db']);

function stripTagsAndSvgs(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');
}

export function runSpellingAudit(built = buildSitePages()): SpellingAuditIssue[] {
  const issues: SpellingAuditIssue[] = [];

  // 1. Engine-level consistency across all 12 canonical roots x 24 chord qualities
  for (const r of CANONICAL_ROOTS) {
    for (const q of CHORD_QUALITIES) {
      const chord = buildChord(r.ascii, q.id);
      const noteDisplays = chord.notes.map((n) => n.pitch.display);
      const hasSharp = noteDisplays.some((n) => n.includes('♯'));
      const hasFlat = noteDisplays.some((n) => n.includes('♭'));

      if (NON_CROSS_ALTERED_CHORDS.has(q.id) && hasSharp && hasFlat) {
        issues.push({
          page: `/chords/${chord.slug}/`,
          issue: `Chord ${chord.symbolDisplay} mixes sharps and flats in notes: ${noteDisplays.join(' ')}`,
        });
      }

      // Check sharp-key major-family chords never get flat relative minor / mediant / dominant / subdominant
      if (SHARP_MAJOR_ROOTS.has(r.ascii) && ['major', 'maj7', 'maj9', '6', 'add9'].includes(q.id)) {
        for (const sub of getChordSubstitutions(chord)) {
          if (sub.chordSymbol.includes('♭')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Sharp-key substitution "${sub.title}" used flat spelling ${sub.chordSymbol}`,
            });
          }
        }
        for (const res of getChordResolutions(chord)) {
          if (res.targetSymbol.includes('♭')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Sharp-key resolution "${res.cadenceLabel}" used flat spelling ${res.targetSymbol}`,
            });
          }
        }
        for (const rel of getRelatedChords(chord)) {
          if (rel.symbolDisplay.includes('♭')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Sharp-key related chord used flat spelling ${rel.symbolDisplay}`,
            });
          }
        }
      }

      // Check flat-key major-family chords never get sharp relative minor / mediant / dominant / subdominant
      if (FLAT_MAJOR_ROOTS.has(r.ascii) && ['major', 'maj7', 'maj9', '6', 'add9'].includes(q.id)) {
        for (const sub of getChordSubstitutions(chord)) {
          if (sub.chordSymbol.includes('♯')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Flat-key substitution "${sub.title}" used sharp spelling ${sub.chordSymbol}`,
            });
          }
        }
        for (const res of getChordResolutions(chord)) {
          if (res.targetSymbol.includes('♯')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Flat-key resolution "${res.cadenceLabel}" used sharp spelling ${res.targetSymbol}`,
            });
          }
        }
        for (const rel of getRelatedChords(chord)) {
          if (rel.symbolDisplay.includes('♯')) {
            issues.push({
              page: `/chords/${chord.slug}/`,
              issue: `Flat-key related chord used sharp spelling ${rel.symbolDisplay}`,
            });
          }
        }
      }
    }

    // 2. Diatonic 7-note scale purity across all 12 canonical roots
    for (const def of SCALE_DEFINITIONS) {
      const scale = buildScale(r.ascii, def.id);
      if (DIATONIC_7_SCALES.has(def.id)) {
        const letters = new Set(scale.notes.map((n) => n.pitch.letter));
        if (letters.size !== 7) {
          issues.push({
            page: `/scales/${scale.slug}/`,
            issue: `Diatonic scale ${scale.fullName} repeated a letter: ${scale.notes.map((n) => n.pitch.display).join(' ')}`,
          });
        }
        const hasSharp = scale.notes.some((n) => n.pitch.acc > 0);
        const hasFlat = scale.notes.some((n) => n.pitch.acc < 0);
        if (hasSharp && hasFlat) {
          issues.push({
            page: `/scales/${scale.slug}/`,
            issue: `Diatonic scale ${scale.fullName} mixes sharps and flats: ${scale.notes.map((n) => n.pitch.display).join(' ')}`,
          });
        }
      }
    }
  }

  // 3. Rendered HTML scan across every generated page
  for (const page of built.pages) {
    const mainMatch = page.html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainText = mainMatch ? stripTagsAndSvgs(mainMatch[1]!) : '';

    // No "a F♯" / "a E♭" / "a A..." article grammar bugs (lowercase "a", or sentence-start "A" followed by English word/chord)
    const badArticle = /(?:(?:\ba)|(?:(?:^|[.?!]\s+)A)) ([AEF](?:[♯♭#b]|m\b|maj|dim|aug|sus|add|\d|\s+chord|\s+bass|\s+Major|\s+Minor|\s+Octave|\s+Augmented))/.exec(
      mainText
    );
    if (badArticle) {
      issues.push({
        page: page.route,
        issue: `Article grammar mismatch: "${badArticle[0]}" (should use "an")`,
      });
    }

    // No repeated root in chord H1 (e.g. "F♯ — F♯ Major Triad")
    if (page.type === 'chord') {
      const h1 = /<h1>([\s\S]*?)<\/h1>/i.exec(page.html)?.[1] ?? '';
      if (/^([A-G][♯♭]?)\s+—\s+\1\b/.test(h1)) {
        issues.push({
          page: page.route,
          issue: `Repeated root in chord H1: "${h1}"`,
        });
      }
    }
  }

  return issues;
}
