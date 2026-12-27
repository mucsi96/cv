// Usage: npm run linkedin:sheet
// Writes dist/linkedin-sync.html: every LinkedIn field as cv.yaml wants it, with a copy
// button, a link to the matching LinkedIn edit page, and (when a snapshot exists) a
// marker on the fields that currently differ. You paste; nothing is posted for you.
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadCv } from '../lib/cv.mjs';
import { diffProfiles, fromSnapshot, toLinkedIn } from './model.mjs';
import { loadSnapshot } from './snapshot.mjs';

const cv = loadCv();
const wanted = toLinkedIn(cv);
const snapshot = loadSnapshot();
const findings = snapshot ? diffProfiles(wanted, fromSnapshot(snapshot)) : null;

const profileUrl = (cv.basics.links ?? []).map((link) => link.url).find((url) => /linkedin\.com\/in\//.test(url));
const base = (profileUrl ?? 'https://www.linkedin.com/in/me').replace(/\/+$/, '');

const escape = (text) => String(text).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const readable = (date) => {
  if (!date) return 'Present';
  const [year, month] = date.split('-');
  return month ? `${MONTH_NAMES[Number(month) - 1]} ${year}` : year;
};

/** null = no snapshot to compare with; otherwise the finding for this item, if any. */
const findingFor = (section, label) => findings?.find((finding) => finding.section === section && finding.item === label) ?? null;

function field(name, value, changed) {
  if (!value) return '';
  return `<div class="field${changed ? ' changed' : ''}">
    <div class="field-head"><span class="name">${escape(name)}</span>${changed ? '<span class="mark">differs</span>' : ''}
      <button type="button" data-copy="${escape(value)}">Copy</button></div>
    <pre>${escape(value)}</pre></div>`;
}

function card(section, label, heading, fields) {
  const finding = findingFor(section, label);
  const status = findings === null ? 'unknown' : finding ? finding.status : 'same';
  const badge = { unknown: '', same: '<span class="badge same">in sync</span>', missing: '<span class="badge todo">add to LinkedIn</span>', differs: '<span class="badge todo">update</span>' }[status];
  const changedNames = new Set((finding?.fields ?? []).map((change) => change.name));
  const body = fields.map(([name, value, id]) => field(name, value, changedNames.has(id ?? name.toLowerCase()))).join('');
  return `<article class="card" data-status="${status}"><h3>${escape(heading)} ${badge}</h3>${body}</article>`;
}

const sections = [];
const addSection = (title, editUrl, cards) => {
  if (cards.length > 0) sections.push(`<section><h2>${escape(title)} <a href="${escape(editUrl)}" target="_blank" rel="noopener">open on LinkedIn ↗</a></h2>${cards.join('')}</section>`);
};

addSection('Intro', `${base}/edit/intro/`, [
  card('intro', 'headline', 'Headline', [['Headline', wanted.headline, 'headline']]),
  card('intro', 'about', 'About', [['About', wanted.about, 'about']]),
]);
addSection('Experience', `${base}/details/experience/`, wanted.positions.map((item) =>
  card('positions', `${item.title} at ${item.company} (${item.start})`, `${item.title}, ${item.company}`, [
    ['Title', item.title], ['Company', item.company], ['Location', item.location],
    ['Start', readable(item.start), 'start'], ['End', readable(item.end), 'end'], ['Description', item.description],
  ])));
addSection('Education', `${base}/details/education/`, wanted.education.map((item) =>
  card('education', item.school, item.school, [
    ['School', item.school], ['Degree', item.degree], ['Start', readable(item.start), 'start'], ['End', readable(item.end), 'end'], ['Notes', item.notes],
  ])));
addSection('Skills', `${base}/details/skills/`, wanted.skills.map((skill) => card('skills', skill, skill, [['Skill', skill]])));
addSection('Languages', `${base}/details/languages/`, wanted.languages.map((item) =>
  card('languages', item.name, item.name, [['Language', item.name], ['Level', item.level]])));
addSection('Projects', `${base}/details/projects/`, wanted.projects.map((item) =>
  card('projects', item.name, item.name, [
    ['Name', item.name], ['URL', item.url], ['Start', readable(item.start), 'start'], ['End', readable(item.end), 'end'], ['Description', item.description],
  ])));
addSection('Volunteering', `${base}/details/volunteering-experiences/`, wanted.volunteering.map((item) =>
  card('volunteering', `${item.role} at ${item.organization}`, item.organization, [
    ['Organization', item.organization], ['Role', item.role], ['Start', readable(item.start), 'start'], ['End', readable(item.end), 'end'], ['Description', item.description],
  ])));

const extras = (findings ?? []).filter((finding) => finding.status === 'extra');
const extraHtml = extras.length === 0 ? '' : `<section><h2>Only on LinkedIn</h2>
  <p class="note">These are on your profile but not in cv.yaml. Add them to cv.yaml or remove them from LinkedIn.</p>
  <ul>${extras.map((finding) => `<li><b>${escape(finding.section)}</b>: ${escape(finding.item)}</li>`).join('')}</ul></section>`;

const todo = (findings ?? []).filter((finding) => finding.status !== 'extra').length;
const status = findings === null
  ? 'No LinkedIn snapshot found, so every field is listed. Run <code>npm run linkedin:pull</code> (or <code>linkedin:import</code>) to see only what differs.'
  : `Compared with the ${escape(snapshot.source)} snapshot from ${escape(snapshot.fetched_at.slice(0, 10))}: ${todo} item(s) to change on LinkedIn, ${extras.length} only on LinkedIn.`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LinkedIn sync sheet</title>
<style>
  :root { color-scheme: light dark; --fg: #15191e; --muted: #5a6572; --bg: #f6f7f9; --card: #fff; --line: #d5dae0; --accent: #0b5d6b; --warn: #9a5b00; }
  @media (prefers-color-scheme: dark) { :root { --fg: #e8ebee; --muted: #9aa5b1; --bg: #14171a; --card: #1d2125; --line: #343b43; --accent: #5cc2d3; --warn: #e5a94a; } }
  body { font: 15px/1.5 system-ui, sans-serif; color: var(--fg); background: var(--bg); margin: 0; }
  main { max-width: 820px; margin: 0 auto; padding: 24px 16px 80px; }
  h1 { font-size: 22px; margin: 0 0 4px; } h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: var(--accent); margin: 32px 0 8px; }
  h2 a { font-size: 12px; text-transform: none; letter-spacing: 0; margin-left: 8px; color: var(--muted); }
  h3 { font-size: 15px; margin: 0 0 8px; }
  .note, .status { color: var(--muted); } .status code { font-size: 13px; }
  .toolbar { margin: 12px 0; } .toolbar label { cursor: pointer; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; margin: 8px 0; }
  .badge { font-size: 11px; font-weight: 600; border-radius: 99px; padding: 1px 8px; margin-left: 6px; vertical-align: 1px; border: 1px solid currentColor; }
  .badge.same { color: var(--muted); } .badge.todo, .mark { color: var(--warn); }
  .field { border-top: 1px solid var(--line); padding: 6px 0; } .field-head { display: flex; align-items: center; gap: 8px; }
  .name { font-size: 12px; color: var(--muted); min-width: 90px; } .mark { font-size: 11px; font-weight: 600; }
  pre { margin: 2px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
  button { margin-left: auto; font: inherit; font-size: 12px; padding: 2px 10px; border-radius: 6px; border: 1px solid var(--line); background: transparent; color: inherit; cursor: pointer; }
  button:hover, button:focus-visible { border-color: var(--accent); color: var(--accent); }
  body.changes-only .card[data-status="same"] { display: none; }
</style></head>
<body${findings ? ' class="changes-only"' : ''}><main>
<h1>LinkedIn sync sheet</h1>
<p class="status">${status}</p>
${findings ? '<p class="toolbar"><label><input type="checkbox" id="changes" checked> Show only what needs changing</label></p>' : ''}
${sections.join('\n')}
${extraHtml}
</main>
<script>
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-copy]');
    if (!button) return;
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = 'Copy'; }, 1200);
  });
  document.getElementById('changes')?.addEventListener('change', (event) => {
    document.body.classList.toggle('changes-only', event.target.checked);
  });
</script>
</body></html>
`;

mkdirSync('dist', { recursive: true });
writeFileSync('dist/linkedin-sync.html', html);
console.log(`Wrote dist/linkedin-sync.html${findings ? ` (${todo} to change, ${extras.length} only on LinkedIn)` : ' (no snapshot: all fields listed)'}`);
