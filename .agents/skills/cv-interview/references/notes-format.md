# Format of profile/notes.md

The notes are an evidence ledger: one fact per line, each carrying how sure it is and when it was confirmed. `cv.yaml` is derived from it and nothing else.

## A fact

```
- <fact in plain words, in the owner's framing> [certainty] (depth; confirmed YYYY-MM-DD)
```

**Certainty** (exactly one):

| Marker | Meaning | May appear in the CV |
| --- | --- | --- |
| `[measured: <where the number lives>]` | a figure with a known source | yes |
| `[record: <document>]` | taken from a document the owner provided | yes |
| `[stated]` | the owner said it; nothing else backs it | yes |
| `[estimate]` | the owner's guess | only with "about", or not at all |
| `[vague]` | asked twice, no specifics | no, or only as a soft, general line |
| `[disputed]` | sources disagree; both versions listed | no, until resolved |
| `[open]` | not yet answered | no |

**Depth**, for anything the owner did: `hands-on`, `led`, `directed`, `took part`. For skills: `could teach`, `productive`, `touched`, `team only`.

Examples:

```
- Rebuilt the checkout form validation; a teammate built the payment integration. [stated] (hands-on; confirmed 2027-01-10)
- Page load fell from 4.1 s to 2.3 s (p75, Mar to Jun 2023) after the bundle split. Team result; own part was the split. [measured: team dashboard] (hands-on; confirmed 2027-01-10)
- "About 30 engineers used the component library." [estimate] (confirmed 2027-01-10)
- Kubernetes: last used 2021, deployed with existing charts only. [stated] (touched; confirmed 2027-01-10)
- Team size: CV says 5, LinkedIn says 8. [disputed]
- [open] Why did the role end?
```

## A number

A figure is complete only with: what was counted, baseline and end value, period, own work or team's, and where it lives. A figure missing any of these is `[estimate]` at best. Rounding for the CV is fine; changing what the number means is not.

## A piece of work

Under each role, group facts by piece of work and record, where known:

- what it was and why it mattered
- own part and who did the rest
- how far it got: idea / prototype / pilot / production / adopted by others
- status today: running / replaced / abandoned / unknown
- comfort defending it: fully / mostly / not really
- do not write: anything about it that must stay out of the CV

## Corrections

When a fact changes, replace the line and append `replaces: <old value>`. Never keep two live versions of the same fact unless marked `[disputed]`.

## File layout

```
# Profile notes
## Open items           every [open] and [disputed] line, most important first
Next time start with: ...
## Now                  current role in practice, what they want next, what they do not
## Roles                one ### per role, newest first; pieces of work beneath
## Knowledge and capabilities   one line per skill with depth and last use
## Working with people
## Outside the job      open source, education, talks, volunteering
## Practical            languages with levels, location, permit, notice, preferences
## Approved wording     phrases the owner has agreed to, used verbatim
## Leave out            what the owner does not want in the CV, and why
```

`[open]` and `[disputed]` are grep-able; a new session starts with `grep -n "\[open\]\|\[disputed\]" profile/notes.md`.

## Where private things go

- `profile/private.md`: reasons for leaving, salary, conflicts, health, anything not for publication
- `profile/private/`: documents the owner shared (reviews, old CVs)
- `profile/never-say.txt`: one term per line (client names, codenames, internal tool names). `npm run validate` fails if `cv.yaml` contains one.

All three are gitignored.
