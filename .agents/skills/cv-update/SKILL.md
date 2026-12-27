---
name: cv-update
description: "Add or change one thing in the CV quickly: a new job or title, a finished project, a new skill, a course, a volunteering day, a changed phone number. Use when the user states a concrete fact to add, fix or remove, rather than asking for a full interview or review."
---

# CV update

For small, factual changes. Read `AGENTS.md` first; its content rules apply.

1. Restate the change in one line. If a needed fact is missing (exact month, official title, location), ask for exactly that and nothing else. Do not guess dates or titles.
2. If the fact carries a claim (a result, a number, a "led"), ask the one follow-up that pins it down: what was their part, how is the number known.
3. Add the fact to `profile/notes.md` with today's date and a confidence marker, then edit `cv.yaml`. Keep the existing voice and tense. When adding a new current role, give the previous one an `end` and move it to past tense.
4. Check side effects: headline still right? skills list still matches the roles? any "N years" note now wrong? Does the summary still hold?
5. `npm run build`, render and look at the pages. If the change pushed content onto a third page or left a stranded heading, propose what to shorten (oldest roles first) rather than shrinking fonts.
6. Show the diff of `cv.yaml`. Mention that LinkedIn now differs and offer the `linkedin-sync` skill. Commit only when asked.
