// Loading and validating cv.yaml. No schema library: the rules are few and the messages matter.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export const DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

export function loadCv(path = 'cv.yaml') {
  return parse(readFileSync(path, 'utf8'));
}

/** The data file for a variant name, e.g. "acme" -> variants/acme.yaml. */
export function dataPath(variant) {
  return variant ? `variants/${variant}.yaml` : 'cv.yaml';
}

const SECTIONS = {
  experience: { required: ['company', 'title', 'start'], dates: ['start', 'end'] },
  education: { required: ['school'], dates: ['start', 'end'] },
  certifications: { required: ['name'], dates: ['date'] },
  skills: { required: ['group', 'items'], dates: [] },
  languages: { required: ['name'], dates: [] },
  projects: { required: ['name'], dates: ['start', 'end'] },
  volunteering: { required: ['organization', 'role'], dates: ['start', 'end', 'date'] },
};

/** Returns { errors, warnings }: errors break the build, warnings are for a human to weigh. */
export function validate(cv, today = new Date().toISOString().slice(0, 10)) {
  const errors = [];
  const warnings = [];

  for (const key of ['first_name', 'last_name', 'headline']) {
    if (!cv?.basics?.[key]) errors.push(`basics.${key} is required`);
  }
  for (const [index, link] of (cv?.basics?.links ?? []).entries()) {
    if (!link.label || !link.url) errors.push(`basics.links[${index}] needs label and url`);
  }

  for (const [section, rule] of Object.entries(SECTIONS)) {
    const items = cv?.[section] ?? [];
    if (!Array.isArray(items)) {
      errors.push(`${section} must be a list`);
      continue;
    }
    items.forEach((item, index) => {
      const where = `${section}[${index}]`;
      for (const key of rule.required) {
        if (item[key] == null || item[key] === '') errors.push(`${where}.${key} is required`);
      }
      for (const key of rule.dates) {
        const value = item[key];
        if (value == null) continue;
        if (typeof value !== 'string' || !DATE.test(value)) {
          errors.push(`${where}.${key} must be a quoted "YYYY", "YYYY-MM" or "YYYY-MM-DD" (got ${JSON.stringify(value)})`);
        } else if (value.slice(0, today.length) > today.slice(0, value.length)) {
          warnings.push(`${where}.${key} (${value}) is in the future`);
        }
      }
      if (item.start && item.end && DATE.test(item.start) && DATE.test(item.end) && item.end < item.start) {
        errors.push(`${where} ends (${item.end}) before it starts (${item.start})`);
      }
      for (const key of ['highlights', 'items', 'stack']) {
        if (item[key] != null && !Array.isArray(item[key])) errors.push(`${where}.${key} must be a list`);
      }
    });
  }

  const starts = (cv?.experience ?? []).map((job) => job.start).filter(Boolean);
  if (starts.some((start, index) => index > 0 && start > starts[index - 1])) {
    warnings.push('experience is not in reverse chronological order');
  }

  return { errors, warnings };
}
