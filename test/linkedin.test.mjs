import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { validate } from '../scripts/lib/cv.mjs';
import { diffProfiles, fromSnapshot, parseLinkedInDate, toLinkedIn } from '../scripts/linkedin/model.mjs';
import { parseCsv } from '../scripts/linkedin/snapshot.mjs';

const fixture = (name) => parseCsv(readFileSync(new URL(`./fixtures/export/${name}`, import.meta.url), 'utf8'));
const snapshot = { domains: { PROFILE: fixture('Profile.csv'), POSITIONS: fixture('Positions.csv'), SKILLS: fixture('Skills.csv') } };

const cv = {
  basics: { first_name: 'Ada', last_name: 'Example', headline: 'Engineer' },
  summary: 'Line one.\nLine two.\n',
  experience: [
    { company: 'Acme', title: 'Senior Engineer', location: 'Zürich, Switzerland', start: '2020-01', highlights: ['Built "things"', 'Fixed, other things'] },
    { company: 'New Co', title: 'Lead', start: '2024-05' },
  ],
  skills: [{ group: 'Front-end', items: ['React', 'TypeScript'] }],
};

test('parses quoted, multi-line CSV fields', () => {
  const rows = fixture('Positions.csv');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].Description, '• Built "things"\n• Fixed, other things');
  assert.equal(rows[0].Location, 'Zürich, Switzerland');
});

test('parses the date formats LinkedIn uses', () => {
  assert.equal(parseLinkedInDate('Jan 2020'), '2020-01');
  assert.equal(parseLinkedInDate('September 2018'), '2018-09');
  assert.equal(parseLinkedInDate('2017'), '2017');
  assert.equal(parseLinkedInDate('2016-6'), '2016-06');
  assert.equal(parseLinkedInDate(''), '');
});

test('normalises a snapshot', () => {
  const profile = fromSnapshot(snapshot);
  assert.equal(profile.headline, 'Engineer');
  assert.deepEqual(profile.positions[1], { company: 'Old Co', title: 'Developer', location: 'Budapest', start: '2015-03', end: '2019-12', description: '' });
  assert.deepEqual(profile.skills, ['React', 'COBOL']);
});

test('reports only real differences, in both directions', () => {
  const findings = diffProfiles(toLinkedIn(cv), fromSnapshot(snapshot));
  const summary = findings.map((finding) => `${finding.section}:${finding.status}:${finding.item}`);
  assert.deepEqual(summary, [
    'positions:differs:Senior Engineer at Acme (2020-01)',
    'positions:missing:Lead at New Co (2024-05)',
    'positions:extra:Developer at Old Co (2015-03)',
    'skills:missing:TypeScript',
    'skills:extra:COBOL',
  ]);
  // Headline, about and the bullet description match, so only the title is flagged.
  assert.deepEqual(findings[0].fields.map((change) => change.name), ['title']);
});

test('a profile is in sync with itself', () => {
  const wanted = toLinkedIn(cv);
  assert.deepEqual(diffProfiles(wanted, wanted), []);
});

test('validation catches bad dates and missing fields', () => {
  const { errors, warnings } = validate({
    basics: { first_name: 'Ada', last_name: 'Example' },
    experience: [{ company: 'Acme', start: '2020-13' }, { company: 'B', title: 'T', start: '2021-01', end: '2020-01' }],
  }, '2026-01-01');
  assert.deepEqual(errors, [
    'basics.headline is required',
    'experience[0].title is required',
    'experience[0].start must be a quoted "YYYY", "YYYY-MM" or "YYYY-MM-DD" (got "2020-13")',
    'experience[1] ends (2020-01) before it starts (2021-01)',
  ]);
  assert.deepEqual(warnings, ['experience is not in reverse chronological order']);
});

test('the real cv.yaml is valid', async () => {
  const { loadCv } = await import('../scripts/lib/cv.mjs');
  assert.deepEqual(validate(loadCv(new URL('../cv.yaml', import.meta.url))).errors, []);
});
