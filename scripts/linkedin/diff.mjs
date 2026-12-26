// Usage: npm run linkedin:diff
// Compares cv.yaml with the last LinkedIn snapshot and prints what differs, as Markdown.
// Exit code 0 = in sync, 1 = differences, 2 = no snapshot.
import { loadCv } from '../lib/cv.mjs';
import { diffProfiles, fromSnapshot, toLinkedIn } from './model.mjs';
import { loadSnapshot } from './snapshot.mjs';

const snapshot = loadSnapshot();
if (!snapshot) {
  console.error('No LinkedIn snapshot yet. Run `npm run linkedin:pull` or `npm run linkedin:import -- <export.zip>`.');
  process.exit(2);
}

const findings = diffProfiles(toLinkedIn(loadCv()), fromSnapshot(snapshot));
const ageDays = Math.floor((Date.now() - Date.parse(snapshot.fetched_at)) / 86_400_000);
console.log(`# cv.yaml vs LinkedIn\n`);
console.log(`Snapshot: ${snapshot.source}, ${snapshot.fetched_at.slice(0, 10)} (${ageDays} day(s) old)\n`);

if (findings.length === 0) {
  console.log('In sync.');
  process.exit(0);
}

const LABEL = { missing: 'only in cv.yaml', extra: 'only on LinkedIn', differs: 'differs' };
const quote = (text) => (text ? text.split('\n').map((line) => `  > ${line}`).join('\n') : '  > (empty)');
for (const section of [...new Set(findings.map((finding) => finding.section))]) {
  console.log(`## ${section}\n`);
  for (const finding of findings.filter((item) => item.section === section)) {
    console.log(`- **${finding.item}**: ${LABEL[finding.status]}`);
    for (const change of finding.fields ?? []) {
      console.log(`  - ${change.name}, cv.yaml:\n${quote(change.cv)}\n  - ${change.name}, LinkedIn:\n${quote(change.linkedin)}`);
    }
  }
  console.log('');
}
process.exit(1);
