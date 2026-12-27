// Usage: npm run linkedin:pull
// Downloads your own profile sections through LinkedIn's Member Data Portability API
// (Member Snapshot API) into linkedin/snapshot.json. Read-only: LinkedIn has no public
// API for editing a profile. Setup: README.md, "LinkedIn sync".
import { existsSync } from 'node:fs';
import { saveSnapshot, SNAPSHOT_PATH } from './snapshot.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const token = process.env.LINKEDIN_ACCESS_TOKEN;
if (!token) {
  console.error('LINKEDIN_ACCESS_TOKEN is not set. Put it in .env (see README.md, "LinkedIn sync"),');
  console.error('or use the data-export route instead: npm run linkedin:import -- <export.zip>');
  process.exit(1);
}

const domains = (process.env.LINKEDIN_DOMAINS ?? 'PROFILE,POSITIONS,EDUCATION,SKILLS,LANGUAGES,PROJECTS,VOLUNTEERING_EXPERIENCES')
  .split(',').map((name) => name.trim()).filter(Boolean);
const version = process.env.LINKEDIN_API_VERSION ?? '202312';
const MAX_PAGES = 50;

async function fetchDomain(domain) {
  const rows = [];
  for (let start = 0; start < MAX_PAGES; start += 1) {
    const url = `https://api.linkedin.com/rest/memberSnapshotData?q=criteria&domain=${encodeURIComponent(domain)}&start=${start}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, 'Linkedin-Version': version } });
    if (response.status === 404) break; // LinkedIn answers 404 when a domain holds no (more) data.
    if (!response.ok) {
      const body = (await response.text()).slice(0, 300);
      throw new Error(`HTTP ${response.status} ${body}`);
    }
    const page = await response.json();
    const elements = page.elements ?? [];
    for (const element of elements) rows.push(...(element.snapshotData ?? []));
    const hasNext = (page.paging?.links ?? []).some((link) => link.rel === 'next');
    if (elements.length === 0 || !hasNext) break;
  }
  return rows;
}

const result = {};
let failed = 0;
for (const domain of domains) {
  try {
    result[domain] = await fetchDomain(domain);
    console.log(`${domain}: ${result[domain].length} row(s)`);
  } catch (error) {
    failed += 1;
    console.error(`${domain}: failed: ${error.message}`);
    if (/HTTP 401/.test(error.message)) {
      console.error('The token was rejected. Tokens expire; generate a new one (README.md, "LinkedIn sync").');
      process.exit(1);
    }
  }
}
if (failed === domains.length) {
  console.error('Nothing could be downloaded; the previous snapshot was left untouched.');
  process.exit(1);
}
saveSnapshot('api', result);
console.log(`Wrote ${SNAPSHOT_PATH}${failed ? ` (${failed} domain(s) failed, see above)` : ''}`);
if (failed) process.exitCode = 1;
