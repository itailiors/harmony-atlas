import { runSpellingAudit } from '../src/pages/spellingAudit';

function main(): void {
  const issues = runSpellingAudit();
  if (issues.length > 0) {
    console.error(`Spelling Audit FAILED with ${issues.length} issue(s):`);
    for (const iss of issues.slice(0, 30)) {
      console.error(` - ${iss.page}: ${iss.issue}`);
    }
    process.exit(1);
  }
  console.log('Spelling Audit PASSED: 0 mixed-accidental chords/diatonic scales, 0 key-context mismatches, 0 grammar/H1 defects across all 669 pages.');
}

main();
