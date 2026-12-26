// Reading and writing the local copy of the LinkedIn profile (linkedin/snapshot.json, gitignored).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export const SNAPSHOT_PATH = 'linkedin/snapshot.json';

export function saveSnapshot(source, domains) {
  mkdirSync('linkedin', { recursive: true });
  writeFileSync(SNAPSHOT_PATH, JSON.stringify({ source, fetched_at: new Date().toISOString(), domains }, null, 2) + '\n');
}

export function loadSnapshot() {
  return existsSync(SNAPSHOT_PATH) ? JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8')) : null;
}

/** RFC 4180 CSV with quoted, multi-line fields. Returns objects keyed by the header row. */
export function parseCsv(text) {
  const records = [];
  let record = [];
  let value = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else value += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      record.push(value);
      value = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      record.push(value);
      value = '';
      if (record.some((cell) => cell !== '')) records.push(record);
      record = [];
    } else value += char;
  }
  record.push(value);
  if (record.some((cell) => cell !== '')) records.push(record);

  // Some export files start with free-text notes; the header is the first row with several columns.
  const headerIndex = records.findIndex((row) => row.length > 1 || records.length === 1);
  const header = records[Math.max(headerIndex, 0)] ?? [];
  return records.slice(Math.max(headerIndex, 0) + 1).map((row) => Object.fromEntries(header.map((name, i) => [name.trim(), row[i] ?? ''])));
}
