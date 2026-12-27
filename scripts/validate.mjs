// Usage: npm run validate [-- --variant <name>]
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { dataPath, loadCv, validate } from './lib/cv.mjs';
import { toLinkedIn, linkedInLimitWarnings } from './linkedin/model.mjs';

const { values } = parseArgs({ options: { variant: { type: 'string' } } });
const path = dataPath(values.variant);
const cv = loadCv(path);
const { errors, warnings } = validate(cv);

// Terms the owner never wants published (client names, codenames). Local file, gitignored.
const NEVER_SAY = 'profile/never-say.txt';
if (existsSync(NEVER_SAY)) {
  const text = readFileSync(path, 'utf8').toLowerCase();
  const terms = readFileSync(NEVER_SAY, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  const hits = terms.filter((term) => text.includes(term.toLowerCase())).length;
  if (hits > 0) errors.push(`${path} contains ${hits} term(s) listed in ${NEVER_SAY}`);
}

if (errors.length === 0) warnings.push(...linkedInLimitWarnings(toLinkedIn(cv)));

for (const warning of warnings) console.warn(`warning: ${warning}`);
for (const error of errors) console.error(`error: ${error}`);
if (errors.length > 0) process.exit(1);
console.log(`${path} is valid${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}.`);
