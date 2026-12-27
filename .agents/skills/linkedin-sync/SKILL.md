---
name: linkedin-sync
description: Keep the LinkedIn profile and cv.yaml in sync. Pulls the current LinkedIn profile (Member Data Portability API or data export), diffs it against cv.yaml, reconciles differences in either direction, and produces a paste sheet for the LinkedIn changes. Use when the user mentions LinkedIn, wants to sync, compare or update their profile, or has just changed the CV.
---

# LinkedIn sync

## What is and is not possible

- **Reading** the profile is automated: `npm run linkedin:pull` uses LinkedIn's Member Data Portability API (available to members in the EEA and Switzerland), or `npm run linkedin:import -- <export.zip>` reads a "Download your data" archive.
- **Writing** is not: LinkedIn offers no public API for editing profile sections, and driving the website with a bot breaks its User Agreement and risks the account. So the last step is the owner pasting from a generated sheet. Do not script the LinkedIn website, and do not use browser tools to edit the profile, even if they are available.

Say this once, briefly, if the owner expects a push button.

## Steps

1. **Get a fresh snapshot.** Run `npm run linkedin:pull`.
   - No token or an expired one: walk the owner through README.md "LinkedIn sync" (create the app, add the Member Data Portability product, generate a token, put it in `.env`). Never ask them to paste the token into the chat.
   - The API host may be blocked in a cloud session, or the API may reject a domain name. Report the exact error. The fallback is the data export: LinkedIn → Settings → Data privacy → Get a copy of your data → pick Profile, Positions, Education, Skills (ready within minutes for these), then `npm run linkedin:import -- <zip>`.
   - If no snapshot can be had right now, skip to step 4; the sheet then lists every field.
2. **Diff.** `npm run linkedin:diff`. A snapshot older than a few days gets a warning from you.
3. **Reconcile each difference with the owner.** `cv.yaml` is the source of truth, but LinkedIn is sometimes the fresher one (a new title added there first). For each finding decide together:
   - cv.yaml is right → goes on the paste sheet
   - LinkedIn is right → update `cv.yaml` (content rules in `AGENTS.md` apply; a fact from LinkedIn the notes do not know is recorded in `profile/notes.md` after the owner confirms it)
   - both are fine but meant to differ (LinkedIn's About is often longer and first-person; the headline may carry keywords) → store the LinkedIn wording under `linkedin.headline`, `linkedin.about` or a role's `linkedin_description`, so the diff goes quiet
   - only on LinkedIn and unwanted → the owner removes it there
   Group trivial findings (punctuation, a location spelling) into one question. Skills: LinkedIn usually holds many more; ask whether to prune LinkedIn or accept the extras, do not add them all to the CV.
4. **Build both outputs.** `npm run validate` (reports LinkedIn length limits), `npm run build`, `npm run linkedin:sheet`. Send the owner `dist/linkedin-sync.html`: it shows only what needs changing, each field with a Copy button and a link to the right LinkedIn edit page.
5. **Confirm.** After they have pasted, pull again and run the diff. Done means the diff prints "In sync." or only differences the owner accepted.

`linkedin/` is gitignored; never commit snapshots or `.env`.
