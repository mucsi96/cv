// Usage: npm run validate [-- --variant <name>]
import { parseArgs } from 'node:util';
import { dataPath, loadCv, validate } from './lib/cv.mjs';
import { toLinkedIn, linkedInLimitWarnings } from './linkedin/model.mjs';

const { values } = parseArgs({ options: { variant: { type: 'string' } } });
const path = dataPath(values.variant);
const cv = loadCv(path);
const { errors, warnings } = validate(cv);
if (errors.length === 0) warnings.push(...linkedInLimitWarnings(toLinkedIn(cv)));

for (const warning of warnings) console.warn(`warning: ${warning}`);
for (const error of errors) console.error(`error: ${error}`);
if (errors.length > 0) process.exit(1);
console.log(`${path} is valid${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}.`);
