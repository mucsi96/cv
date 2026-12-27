# CV repository

One data file, two outputs: `cv.yaml` renders to the PDF CV (Typst) and maps to the LinkedIn profile.

## Layout

- `cv.yaml`: the only place CV content lives. Never put content in `.typ` files.
- `profile/notes.md`: the evidence base from interviews. Everything in `cv.yaml` should be traceable to it or to the owner saying so. `profile/private.md`, `profile/private/` and `profile/never-say.txt` are gitignored: private context, shared documents, and terms that must never appear in the CV (`npm run validate` enforces the last).
- `template.typ`, `cv.typ`: layout only.
- `variants/<name>.yaml`: tailored copies of `cv.yaml` for one application.
- `scripts/`: build, validation and LinkedIn tooling (Node, one dependency: `yaml`).
- `.agents/skills/`: `cv-interview`, `cv-update`, `cv-review`, `cv-tailor`, `linkedin-sync`.

## Commands

- `npm run setup`: install pinned Typst and fonts (needed once per machine or cloud session).
- `npm run build` (`-- --variant <name>`): validate, then write `dist/<First>-<Last>-CV.pdf`.
- `npm run validate`, `npm test`.
- `npm run linkedin:pull | linkedin:import -- <zip> | linkedin:diff | linkedin:sheet`.

After changing content or layout: build, render the PDF to PNG (`pdftoppm -r 70 -png`) and look at every page before saying it is done.

## cv.yaml schema

Dates are quoted strings: `"YYYY"`, `"YYYY-MM"` or `"YYYY-MM-DD"`. No `end` means present.

- `basics`: `first_name`, `last_name`, `headline`, `location`, `nationality`, `permit`, `phone`, `email`, `photo`, `links[] {label, text, url}`
- `summary`: one short paragraph
- `linkedin` (optional overrides): `headline`, `about`
- `experience[]`: `company`, `title`, `location`, `start`, `end`, `summary`, `highlights[]`, `stack[]`, `linkedin_description` (override), `compact` (PDF: company and title on one line)
- `education[]`: `school`, `degree`, `location`, `start`, `end`, `notes`
- `certifications[]`: `name`, `issuer`, `date` (PDF only; not part of the LinkedIn sync)
- `skills[]`: `group`, `items[]`, `note`
- `languages[]`: `name`, `level`
- `projects[]`: `name`, `role`, `url`, `start`, `end`, `description`
- `volunteering[]`: `organization`, `role`, `location`, `date` or `start`/`end`, `description`
- `volunteering_summary` (optional): short text shown in the PDF instead of the `volunteering` list

## Content rules: a realistic CV, not a sales pitch

These apply to every skill and every edit.

1. **Nothing invented.** No fact, number, technology, title, date or link goes into `cv.yaml` unless the owner stated it or it is in `profile/notes.md`. If something would make the CV better but is unknown, ask; do not fill the gap.
2. **Numbers need a source.** A metric is used only if the owner can say how it was measured. Otherwise describe the outcome in words, or leave it out.
3. **Own contribution, stated at its real size.** Say what the owner did, with the verb that fits: built, co-built, maintained, reviewed, proposed, led (led means people or decisions actually depended on them). Team results are written as team results.
4. **Skills are things the owner could be interviewed on tomorrow.** Technologies last used long ago or only touched are dropped or clearly placed in older roles. No skill bars or percentages. Language levels use CEFR or plain words the owner agrees with.
5. **Plain words.** No "passionate", "results-driven", "proven track record", "world-class", "cutting-edge", "synergy", "ninja". Past roles in past tense, the current one in present. Short sentences that a tired reader gets on the first pass.
6. **Gaps, short stints and weaknesses are left visible.** Do not stretch dates or hide a short job. Explaining context briefly is fine.
7. **The owner approves wording.** Show proposed changes as a diff or before/after and get agreement before committing content changes.
