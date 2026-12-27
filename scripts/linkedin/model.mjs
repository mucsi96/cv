// Two views of the same profile in one shape, so they can be compared:
//   toLinkedIn(cv)         what cv.yaml says LinkedIn should contain
//   fromSnapshot(snapshot) what LinkedIn actually contains (API pull or data export)
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Limits LinkedIn enforces in its edit forms. They change occasionally; treat as warnings.
export const LIMITS = { headline: 220, about: 2600, title: 100, description: 2000, skills: 100 };

const clean = (value) => (value == null ? '' : String(value).replace(/\s+/g, ' ').trim());
const multiline = (value) =>
  value == null ? '' : String(value).replace(/\r\n/g, '\n').split('\n').map((line) => line.trim()).join('\n').trim();

/** LinkedIn only stores month precision. */
const month = (date) => (date ? String(date).slice(0, 7) : '');

function positionDescription(job) {
  if (job.linkedin_description) return multiline(job.linkedin_description);
  const parts = [];
  if (job.summary) parts.push(clean(job.summary));
  if (job.highlights?.length) parts.push(job.highlights.map((item) => `• ${clean(item)}`).join('\n'));
  if (job.stack?.length) parts.push(`Stack: ${job.stack.join(', ')}`);
  return parts.join('\n\n');
}

export function toLinkedIn(cv) {
  const period = (item) => ({ start: month(item.start ?? item.date), end: month(item.end ?? item.date) });
  return {
    headline: clean(cv.linkedin?.headline ?? cv.basics?.headline),
    about: multiline(cv.linkedin?.about ?? clean(cv.summary)),
    positions: (cv.experience ?? []).map((job) => ({
      company: clean(job.company),
      title: clean(job.title),
      location: clean(job.location),
      ...period(job),
      description: positionDescription(job),
    })),
    education: (cv.education ?? []).map((item) => ({
      school: clean(item.school),
      degree: clean(item.degree),
      ...period(item),
      notes: clean(item.notes),
    })),
    skills: [...new Set((cv.skills ?? []).flatMap((group) => group.items ?? []).map(clean))],
    languages: (cv.languages ?? []).map((item) => ({ name: clean(item.name), level: clean(item.level) })),
    projects: (cv.projects ?? []).map((item) => ({
      name: clean(item.name),
      url: clean(item.url),
      ...period(item),
      description: clean(item.description),
    })),
    volunteering: (cv.volunteering ?? []).map((item) => ({
      organization: clean(item.organization),
      role: clean(item.role),
      ...period(item),
      description: clean(item.description),
    })),
  };
}

export function linkedInLimitWarnings(profile) {
  const warnings = [];
  const check = (label, text, limit) => {
    if (text.length > limit) warnings.push(`${label} is ${text.length} characters; LinkedIn allows ${limit}`);
  };
  check('LinkedIn headline', profile.headline, LIMITS.headline);
  check('LinkedIn about', profile.about, LIMITS.about);
  for (const position of profile.positions) {
    check(`${position.company} title`, position.title, LIMITS.title);
    check(`${position.company} (${position.start}) description`, position.description, LIMITS.description);
  }
  if (profile.skills.length > LIMITS.skills) {
    warnings.push(`${profile.skills.length} skills; LinkedIn allows ${LIMITS.skills}`);
  }
  return warnings;
}

/** "Jan 2020", "January 2020", "2020", "2020-01", "01/2020" -> "2020-01" (or "2020"). */
export function parseLinkedInDate(value) {
  const text = clean(value);
  if (!text) return '';
  let match = text.match(/^(\d{4})(?:-(\d{1,2}))?/);
  if (match) return match[2] ? `${match[1]}-${match[2].padStart(2, '0')}` : match[1];
  match = text.match(/^(\d{1,2})\/(\d{4})$/);
  if (match) return `${match[2]}-${match[1].padStart(2, '0')}`;
  match = text.match(/([A-Za-z]{3})[A-Za-z]*\.?\s+(?:\d{1,2},?\s+)?(\d{4})/);
  if (match && MONTHS.includes(match[1].toLowerCase())) {
    return `${match[2]}-${String(MONTHS.indexOf(match[1].toLowerCase()) + 1).padStart(2, '0')}`;
  }
  return text;
}

/** Reads a column by any of its known names, ignoring case and punctuation. */
function field(row, ...names) {
  const wanted = names.map((name) => name.toLowerCase().replace(/[^a-z]/g, ''));
  for (const [key, value] of Object.entries(row ?? {})) {
    if (wanted.includes(key.toLowerCase().replace(/[^a-z]/g, ''))) return value;
  }
  return '';
}

function rows(snapshot, pattern) {
  return Object.entries(snapshot.domains ?? {})
    .filter(([domain]) => pattern.test(domain))
    .flatMap(([, list]) => list);
}

/** snapshot: { domains: { PROFILE: [row], POSITIONS: [row], ... } } with LinkedIn's column names. */
export function fromSnapshot(snapshot) {
  const profile = rows(snapshot, /^PROFILE$/i)[0] ?? {};
  const period = (row) => ({
    start: parseLinkedInDate(field(row, 'Started On', 'Start Date')),
    end: parseLinkedInDate(field(row, 'Finished On', 'End Date')),
  });
  return {
    headline: clean(field(profile, 'Headline')),
    about: multiline(field(profile, 'Summary', 'About')),
    positions: rows(snapshot, /^POSITIONS?$/i).map((row) => ({
      company: clean(field(row, 'Company Name', 'Company')),
      title: clean(field(row, 'Title')),
      location: clean(field(row, 'Location')),
      ...period(row),
      description: multiline(field(row, 'Description')),
    })),
    education: rows(snapshot, /^EDUCATION$/i).map((row) => ({
      school: clean(field(row, 'School Name', 'School')),
      degree: clean(field(row, 'Degree Name', 'Degree')),
      ...period(row),
      notes: clean(field(row, 'Notes')),
    })),
    skills: rows(snapshot, /^SKILLS$/i).map((row) => clean(field(row, 'Name', 'Skill'))).filter(Boolean),
    languages: rows(snapshot, /^LANGUAGES$/i).map((row) => ({
      name: clean(field(row, 'Name')),
      level: clean(field(row, 'Proficiency')),
    })),
    projects: rows(snapshot, /^PROJECTS$/i).map((row) => ({
      name: clean(field(row, 'Title', 'Name')),
      url: clean(field(row, 'Url')),
      ...period(row),
      description: clean(field(row, 'Description')),
    })),
    volunteering: rows(snapshot, /^VOLUNTEER/i).map((row) => ({
      organization: clean(field(row, 'Company Name', 'Organization')),
      role: clean(field(row, 'Role')),
      ...period(row),
      description: clean(field(row, 'Description')),
    })),
  };
}

const key = (text) => clean(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const sameText = (a, b) => clean(a) === clean(b);

/**
 * Compares the two views. Returns a list of findings:
 *   { section, item, status: 'missing' | 'extra' | 'differs', fields?: [{ name, cv, linkedin }] }
 * 'missing' = in cv.yaml, not on LinkedIn. 'extra' = on LinkedIn, not in cv.yaml.
 */
export function diffProfiles(wanted, actual) {
  const findings = [];

  for (const name of ['headline', 'about']) {
    if (!sameText(wanted[name], actual[name])) {
      findings.push({ section: 'intro', item: name, status: 'differs', fields: [{ name, cv: wanted[name], linkedin: actual[name] }] });
    }
  }

  const lists = [
    ['positions', (item) => `${key(item.company)}|${item.start}`, (item) => `${item.title} at ${item.company} (${item.start})`, ['title', 'location', 'end', 'description']],
    ['education', (item) => key(item.school), (item) => item.school, ['degree', 'start', 'end', 'notes']],
    ['projects', (item) => key(item.name), (item) => item.name, ['url', 'start', 'end', 'description']],
    ['volunteering', (item) => `${key(item.organization)}|${item.start}`, (item) => `${item.role} at ${item.organization}`, ['role', 'end', 'description']],
    ['languages', (item) => key(item.name), (item) => item.name, []],
  ];
  for (const [section, id, label, fields] of lists) {
    const remaining = new Map(actual[section].map((item) => [id(item), item]));
    for (const item of wanted[section]) {
      const other = remaining.get(id(item));
      if (!other) {
        findings.push({ section, item: label(item), status: 'missing' });
        continue;
      }
      remaining.delete(id(item));
      const changed = fields
        .filter((name) => !sameText(item[name], other[name]))
        .map((name) => ({ name, cv: item[name], linkedin: other[name] }));
      if (changed.length > 0) findings.push({ section, item: label(item), status: 'differs', fields: changed });
    }
    for (const item of remaining.values()) findings.push({ section, item: label(item), status: 'extra' });
  }

  const onLinkedIn = new Set(actual.skills.map(key));
  const inCv = new Set(wanted.skills.map(key));
  for (const skill of wanted.skills) if (!onLinkedIn.has(key(skill))) findings.push({ section: 'skills', item: skill, status: 'missing' });
  for (const skill of actual.skills) if (!inCv.has(key(skill))) findings.push({ section: 'skills', item: skill, status: 'extra' });

  return findings;
}
