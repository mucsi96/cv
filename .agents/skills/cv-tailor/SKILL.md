---
name: cv-tailor
description: Create a tailored variant of the CV for one specific job posting or company by selecting, reordering and trimming existing true content, plus an honest fit assessment. Use when the user shares a job ad or role description and wants a CV version for it, or asks how well they fit a role.
---

# CV tailor

Tailoring means choosing and ordering what is already true. It never means adding. Read `AGENTS.md` first.

1. Get the posting (pasted text or a file). Extract what it actually asks for: must-haves, nice-to-haves, the work itself, seniority, language and location requirements.
2. Compare with `cv.yaml` and `profile/notes.md`. Give the owner a fit assessment before producing anything:
   - requirements clearly met, with the evidence line
   - partly met, saying honestly how far
   - not met; say so. Do not look for wording that hides it
   - things in the notes that are relevant but not in the base CV
   If the fit is poor, say that plainly; the owner may still want the variant.
3. Copy `cv.yaml` to `variants/<short-name>.yaml` and change only:
   - order of highlights within a role, and which highlights are kept
   - which skills groups and items are shown and in what order (never add a skill that the base CV or notes do not support)
   - the summary, rewritten toward the role using only known facts
   - how much space old or unrelated roles get (they may shrink to one line; they are not deleted, and dates never change)
   - facts from the notes that the base CV omits
   Using the posting's term for a technology the owner really has is fine. Echoing its keywords for things they lack is not.
4. `npm run build -- --variant <short-name>`, render and look at the pages.
5. Report: what changed compared with the base and why, the gaps that remain, and two or three interview questions the gaps will likely trigger so the owner can prepare a truthful answer.

Variants are for sending, not for LinkedIn; LinkedIn always follows `cv.yaml`. If tailoring surfaced a fact that belongs in the base CV, propose adding it there too.
