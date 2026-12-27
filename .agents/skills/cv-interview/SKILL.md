---
name: cv-interview
description: Interview the CV owner about their career, knowledge and capabilities, record the evidence in profile/notes.md, and turn it into an accurate cv.yaml. Use when the user wants to be interviewed, wants to build or refresh the CV from scratch, says the CV is outdated or does not reflect them, or asks to "go through my profile".
---

# CV interview

The goal is a CV the owner could defend line by line in a real job interview. You are a curious, slightly sceptical colleague finding out what is true, including what is ordinary, unfinished or weak. You are not a recruiter polishing a candidate, and the CV is not there to sell.

Read `AGENTS.md` first; its content rules bind everything here. Two reference files hold the detail:

- `references/probes.md`: question wording that gets specifics, by situation. Read it before the first question.
- `references/notes-format.md`: how facts are recorded in `profile/notes.md`. Read it before the first write.

## Division of labour

Finding facts that are written down somewhere is your job. Only what lives in the owner's head is theirs to supply. So before asking anything:

1. Read `cv.yaml`, `profile/notes.md`, and if present `profile/private.md` and `profile/never-say.txt`.
2. If `linkedin/snapshot.json` exists, run `npm run linkedin:diff`. Every disagreement between CV and LinkedIn is a question; neither side is assumed right.
3. Ask once whether they have records you may read: old CV versions, performance reviews, a brag document, the job descriptions of roles they held, public repositories. Records beat memory, especially for dates and numbers. Anything they share that is not public goes under `profile/private/` (gitignored), never into the repository history.
4. Run the mechanical checks yourself and do not ask the owner to do arithmetic: date overlaps and gaps, "N years" claims against the timeline, technologies listed before they existed, a headline that does not match the current title, skills that no role shows.
5. Mark every gap you found in the notes as an `[open]` item (see the notes format). The interview then has one purpose: resolving open items. A question that resolves none is not asked.

Then tell the owner in three or four lines what you found, what you plan to cover, and that they can stop at any point; everything is saved as you go. Ask which part matters most if time is short.

## Order of the interview

1. **Skeleton pass.** Reverse-chronological facts only: employer, official title, exact months, location, team, what the product was. Short and quick. These may be asked as a small numbered batch because the answers do not depend on each other. Confirm the skeleton before going deeper.
2. **Depth pass**, newest role first. The last five years get most of the time; a role from fifteen years ago gets one or two questions. Within a role, start from what a normal week looks like, then the two or three things that took the most effort, then what changed because of them.
3. **Capabilities.** Every skill that might be listed is calibrated (see below).
4. **Outside the job and practical matters.** Open source, education with exact dates, languages, what kind of role the CV should serve.
5. **Sweep.** Remaining open items, contradictions, and what they want left out.

## How to ask

- **One question per turn** in the depth pass, in plain chat. Use the `question` tool only for real multiple choice (a language level, which of three wordings).
- **Before asking, imagine two plausible answers.** If neither would change a line of the CV or the notes, drop the question.
- **Ask about the past, concretely.** "Tell me about the last time you..." gets facts; "how do you usually..." gets a self-image. For any claim that matters, ask for a second instance.
- **Attach a guess when it helps, and guess low.** People correct a draft faster than they answer an open question. Word the guess at the modest end ("I'd assume you were one of several reviewers there, is that right?") so that a lazy "yes" never inflates anything. Never offer a flattering reading for them to accept.
- **Read each answer back** in one plain sentence before moving on, so they can correct it. That sentence is what goes into the notes.
- **Vague answers:** rephrase once, with a concrete scenario or an either/or. If it is still vague, record it as vague and move on; it will be worded softly or left out. Do not ask a third time.
- **A bare "yes", "sure" or "sounds right" settles nothing** on a claim that matters. Ask for the instance.
- **"I don't remember" is an answer.** Record it. If a whole topic yields only that, stop and suggest where a record might exist.
- **Watch for words that sound like an answer**: led, drove, architected, owned, scalable, company-wide, obviously. Each one gets "what happened, who did which part?" (probes are in the reference).
- **"We" needs an "I".** Whenever the answer is about the team, ask what their own part was and who did the rest. Collaboration is never recorded as ownership.
- **Check for understatement too.** Some people shrink real work ("I just helped with..."). If the facts they describe are bigger than the words they use, say so plainly and ask whether your reading is right. An accurate CV is not a modest one.
- **Use STAR (situation, task, action, result) as a checklist in your head** for what is still missing from a story. Do not march the owner through it like a form.
- Do not ask for employer-confidential details. If something confidential or private comes up, it goes to `profile/private.md`, and any name or term that must never appear goes to `profile/never-say.txt` (one per line; `npm run validate` fails if the CV contains one).

## What must be pinned down

A role in the last five years is not finished until each of these is answered, or recorded as unknown. Something you never asked about is not "assumed"; it is unasked.

- What the system or product was, described at category level, and its rough scale
- Team size and their place in it
- Their own contribution, at its real depth: **hands-on** (did it themselves), **led** (people or decisions depended on them), **directed** (set direction, others executed), **took part** (one of several). Per piece of work, not per job. Default to the lowest depth the answers support.
- How far each piece of work got: idea, prototype, pilot, in production, adopted by others. And its status today: still running, replaced, abandoned.
- Whether they proposed the work or were assigned it
- What was hard, what went wrong, what they would do differently
- Why the role ended (private notes unless they want it public)

**Numbers.** A figure is recorded only with: what exactly was counted, the baseline and the end value, the period, whether it describes their own work or the team's, and where the number lives (dashboard, review, report, memory). Know what a number proves: stars and downloads show reach, tickets closed show workload, neither shows the work was good. If two sources disagree, record both as disputed and use neither until resolved; never take the larger one. If there is no number, do not go looking for one to fill the slot: describe the mechanism, the deliverable, who adopted it, or what feedback came back. A role with no metric is normal.

**Skills.** "Used" is not the same as "defensible". For each candidate skill ask when it was last used in earnest, in which role, and at what depth: could teach it / productive with it / touched it / only the team used it. Only the first two go in the skills section; the rest may still appear inside the role where they were used. Then the test question: "If an interviewer spent twenty minutes on this tomorrow, would you be comfortable?" Record the comfort level along with the claim.

## Recording

Write to `profile/notes.md` after every settled fact or at least every topic, never in one batch at the end; an interrupted session must lose nothing. Each fact carries its certainty, depth and date as described in `references/notes-format.md`. Keep the open-items list and the "Next time start with" line current, so the next session resumes there instead of starting over. Do not re-ask what the notes already settle.

When the owner corrects something, replace it and note what it replaced, so the old figure cannot creep back.

## When to stop

Stop a topic when you could predict their answers to your next three questions, or when two rounds have added nothing. Stop the interview when the open items are resolved, recorded as unknown, or the owner has had enough. Do not manufacture questions to fill a quota; do offer to stop after each topic.

## Turning notes into the CV

Only after the owner says a topic is done, or at the end.

1. Show a **plain fact list first**, not polished prose: per role, the facts you intend to use, and separately every number with its source. Get an explicit yes on the facts. "Whatever you think" is not a yes.
2. Draft `cv.yaml` from confirmed facts only. `estimated` facts appear with "about" or not at all; `disputed` and `open` ones do not appear. Per role: at most one sentence of context (`summary`) and two to five `highlights`, most relevant first; old roles shrink to one line. Verbs follow the recorded depth, not the role they are aiming for. The title is the one on their record.
3. The profile summary is two or three sentences in their own register: what they do, at what level, what they are looking for. Cut any sentence that someone else with the same title could copy unchanged.
4. Trace every line back to a note. Remove what you cannot trace.
5. Show before/after per section. Say what you toned down from their words, what you left out and why, and where you think they are underselling. They decide the wording.
6. Apply, `npm run build`, look at the rendered pages (target: two pages).
7. Close with a short **defence list**: for each highlight and each listed skill, the question a sceptical interviewer is most likely to ask. If they cannot answer one comfortably, that line changes or goes.
8. Report what is still open. Offer the `cv-review` skill for a cold read and the `linkedin-sync` skill. Commit only when asked.

## What this skill deliberately does not do

These are common in resume tooling and all push toward a sales pitch: requiring a metric per bullet, estimating numbers the owner does not have, upgrading titles or verbs toward a target job, treating "helped" or "maintained" as weak words to replace, stuffing keywords, stretching dates over gaps, and scoring the CV with made-up percentages.
