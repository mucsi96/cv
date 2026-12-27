---
name: cv-review
description: Critically review the CV for accuracy, inflated or empty wording, internal contradictions, stale content and layout problems, from the viewpoint of a sceptical hiring engineer. Use when the user asks for feedback on the CV, a sanity check before sending it, or whether it is honest, realistic or good enough.
---

# CV review

Read `AGENTS.md`, `cv.yaml` and `profile/notes.md`. Run `npm run build`, render the PDF to PNG and read the pages as images, the way a reader meets them.

Review as an experienced engineer who interviews candidates and has twenty CVs to get through. Report findings; do not rewrite the CV unasked.

## What to check

**Truth and traceability**
- Every claim, number and skill has a matching note in `profile/notes.md`. List the ones that do not.
- Claims that outrun their evidence: "led", "architected", "designed from scratch", percentages with no baseline, "company-wide".
- Estimates presented as measurements.

**Consistency**
- Dates: overlaps, gaps, study against work, future dates, "N years" claims against the timeline.
- Headline against current title; skills against the roles that should show them; languages with missing levels.
- Tense: current role present, past roles past.
- If `linkedin/snapshot.json` exists, run `npm run linkedin:diff` and report disagreements.

**Substance**
- Lines that say nothing checkable ("worked on the platform", "participated in meetings"). For each, name the question an interviewer would ask.
- Sales language and filler (the list in `AGENTS.md` rule 5, plus anything in that spirit).
- Recent roles thinner than old ones. Skills the reader cannot place in any role. Technologies that date the CV.
- What a reader would expect and not find: scale, team size, the owner's own part, what the current role actually involves.

**Reading and layout**
- First third of page one: can a reader tell what this person does and at what level in ten seconds?
- Length (two pages is the target), stranded headings, an entry split across pages, wrapped dates, a nearly empty last page.
- Spelling and grammar, including in organisation names.

## Report

Lead with a three-line verdict: how honest and how useful the CV is as it stands. Then findings ordered by importance, each with the exact line quoted, what is wrong, and either a fix that uses only known facts or the question that must be answered first. Separate "can fix now from the notes" from "needs the owner's answer". Do not pad with praise; one line on what already works is enough.

Then offer: apply the fixes that need no new facts, or run the `cv-interview` skill on the open questions.
