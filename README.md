# Igor Bari — CV

One data file, [`cv.yaml`](cv.yaml), is the source for both the PDF CV and the LinkedIn profile.

```
profile/notes.md ──▶ cv.yaml ──▶ dist/Igor-Bari-CV.pdf      (Typst)
 (interview evidence)    │
                         └─────▶ dist/linkedin-sync.html    (diff against LinkedIn + paste sheet)
```

Download the latest PDF from the [Releases page](https://github.com/mucsi96/cv/releases/latest).

## Quick start

Needs Node 22+.

```sh
npm install
npm run setup     # pinned Typst 0.15.1 (if not installed) and Inter 4.1 into ./fonts
npm run build     # validates cv.yaml, writes dist/Igor-Bari-CV.pdf
npm run watch     # rebuild on change
npm test
```

## Working with OpenCode

The repository ships skills in `.agents/skills/`. Open it in OpenCode and mention one in your prompt:

| Skill | What it does |
| --- | --- |
| `@cv-interview` | Interviews you about your roles, knowledge and capabilities, records the evidence in `profile/notes.md`, then drafts `cv.yaml` from it. Resumable. |
| `@cv-update` | Adds or changes one fact (new role, project, skill, phone number) with the minimum of questions. |
| `@cv-review` | A sceptical read of the CV: unsupported claims, contradictions, filler, stale content, layout. |
| `@cv-tailor` | Builds `variants/<name>.yaml` for one job posting by selecting and reordering true content, with an honest fit assessment. |
| `@linkedin-sync` | Pulls your LinkedIn profile, diffs it against `cv.yaml`, reconciles, and produces the paste sheet. |

The rules all of them follow are in [`AGENTS.md`](AGENTS.md): nothing invented, numbers need a source, your own contribution at its real size, plain words.

## Editing by hand

- `cv.yaml`: all content. The schema is listed in `AGENTS.md`; `npm run validate` checks it.
- `template.typ`: layout, colours (`accent`, `ink`, `muted`) and typography. `cv.typ` is the entry point.
- `assets/profile.jpg`: photo. Remove `basics.photo` from `cv.yaml` for a CV without one.
- `variants/<name>.yaml`: tailored copies. Build with `npm run build -- --variant <name>`.

## LinkedIn sync

LinkedIn lets you **read** your own profile through an API, but offers no public API to **edit** it, and automating the website is against its User Agreement. So the sync is: pull automatically, diff automatically, paste the differences from a generated sheet.

```sh
npm run linkedin:pull      # or: npm run linkedin:import -- path/to/export.zip
npm run linkedin:diff      # what differs, in both directions
npm run linkedin:sheet     # dist/linkedin-sync.html: changed fields with Copy buttons and edit links
```

### One-time setup for `linkedin:pull`

This uses LinkedIn's Member Data Portability API, which LinkedIn offers to members in the EEA and Switzerland.

1. Create an app at <https://www.linkedin.com/developers/apps> (LinkedIn asks you to associate a company page; LinkedIn's documentation describes a default page for this purpose).
2. On the app's **Products** tab, request **Member Data Portability API (Member)**.
3. Open the [token generator](https://www.linkedin.com/developers/tools/oauth/token-generator), choose the app, tick the `r_dma_portability_self_serve` scope (LinkedIn's docs also call it `r_dma_portability_member`), and request a token.
4. Put it in `.env` (gitignored):

   ```
   LINKEDIN_ACCESS_TOKEN=...
   ```

Tokens expire after some weeks; repeat step 3 when `linkedin:pull` reports HTTP 401.

The pull script was written from LinkedIn's published description of the API and tested against fixtures, not against a live account. If a section name is rejected, override the list with `LINKEDIN_DOMAINS=PROFILE,POSITIONS,...` and the API version with `LINKEDIN_API_VERSION`.

### Without the API

LinkedIn → Settings → Data privacy → **Get a copy of your data**. Download the archive when LinkedIn emails you, then:

```sh
npm run linkedin:import -- ~/Downloads/Basic_LinkedInDataExport.zip
```

### LinkedIn-only wording

LinkedIn gets `basics.headline`, `summary` and each role's highlights as bullet text. Where LinkedIn should say something different, add an override in `cv.yaml` and the diff respects it:

```yaml
linkedin:
  headline: ...
  about: |
    ...
experience:
  - company: ...
    linkedin_description: |
      ...
```

Snapshots are stored in `linkedin/` and are gitignored.

## CI and releases

The **Build and release CV** workflow tests and builds on pull requests and on pushes to `master`, and uploads the PDF as the `cv-pdf` artifact. Pushes to `master` also create a GitHub release (`cv-<run>-<attempt>`) with the PDF attached.

The PDF is exported as PDF/UA-1 (tagged, with document metadata and image descriptions). The footer shows the build month; CI sets `SOURCE_DATE_EPOCH` to the commit time so builds are reproducible.

## Fonts

[Inter](https://rsms.me/inter/) (SIL Open Font License), downloaded by `scripts/setup.sh` from its pinned GitHub release into `./fonts`. No font binaries are committed, and system fonts are ignored during the build.
