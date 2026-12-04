import { describe, expect, it } from 'vitest';
import { runSpellingAudit } from '../spellingAudit';

describe('Full-site spelling and grammar scan', () => {
  it('passes key-context spelling, note-list purity, article grammar, and H1 checks across all 669 pages', () => {
    const issues = runSpellingAudit();
    expect(issues).toEqual([]);
  });
});
