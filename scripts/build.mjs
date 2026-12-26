// Usage: npm run build [-- --variant <name>] [-- --watch]
// Validates the data file, then compiles the PDF with Typst.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { dataPath, loadCv, validate } from './lib/cv.mjs';

const { values } = parseArgs({ options: { variant: { type: 'string' }, watch: { type: 'boolean' } } });
const data = dataPath(values.variant);
const cv = loadCv(data);
const { errors } = validate(cv);
if (errors.length > 0) {
  for (const error of errors) console.error(`error: ${error}`);
  process.exit(1);
}
if (!existsSync('fonts/Inter-Regular.ttf')) {
  console.error('Fonts are missing. Run: npm run setup');
  process.exit(1);
}

const name = `${cv.basics.first_name}-${cv.basics.last_name}-CV${values.variant ? `-${values.variant}` : ''}`;
const output = `dist/${name}.pdf`;
mkdirSync('dist', { recursive: true });

const result = spawnSync(
  'typst',
  [
    values.watch ? 'watch' : 'compile',
    '--font-path', 'fonts',
    '--ignore-system-fonts',
    '--pdf-standard', 'ua-1',
    '--input', `data=${data}`,
    'cv.typ',
    output,
  ],
  { stdio: 'inherit' },
);
if (result.error) {
  console.error(`Could not run typst (${result.error.code}). Run: npm run setup`);
  process.exit(1);
}
if (result.status === 0) console.log(`Wrote ${output}`);
process.exit(result.status ?? 1);
