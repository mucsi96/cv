// Usage: npm run linkedin:import -- <LinkedIn data export .zip or extracted folder>
// Fallback for linkedin:pull that needs no API token: request "Download your data"
// in LinkedIn settings, then point this at the archive.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCsv, saveSnapshot, SNAPSHOT_PATH } from './snapshot.mjs';

const FILES = {
  'profile.csv': 'PROFILE',
  'positions.csv': 'POSITIONS',
  'education.csv': 'EDUCATION',
  'skills.csv': 'SKILLS',
  'languages.csv': 'LANGUAGES',
  'projects.csv': 'PROJECTS',
  'volunteering.csv': 'VOLUNTEERING_EXPERIENCES',
};

const source = process.argv[2];
if (!source) {
  console.error('Usage: npm run linkedin:import -- <export.zip | folder>');
  process.exit(1);
}

let folder = source;
let temporary = null;
if (statSync(source).isFile()) {
  temporary = mkdtempSync(join(tmpdir(), 'linkedin-export-'));
  execFileSync('unzip', ['-q', '-o', source, '*.csv', '-d', temporary]);
  folder = temporary;
}

const domains = {};
for (const name of readdirSync(folder, { recursive: true })) {
  const domain = FILES[String(name).split(/[\\/]/).pop().toLowerCase()];
  if (!domain) continue;
  domains[domain] = parseCsv(readFileSync(join(folder, String(name)), 'utf8'));
  console.log(`${domain}: ${domains[domain].length} row(s)`);
}
if (temporary) rmSync(temporary, { recursive: true, force: true });

if (Object.keys(domains).length === 0) {
  console.error(`No profile CSV files (${Object.keys(FILES).join(', ')}) found in ${source}.`);
  process.exit(1);
}
saveSnapshot('export', domains);
console.log(`Wrote ${SNAPSHOT_PATH}`);
