# Devpost submission — 시급지기 WageKeeper

**Hackathon:** Cosmo Hacks 2026 — https://cosmohacks.devpost.com/
**Theme:** Tech for Student & Community Life
**Division:** College/University
**Deadline:** 2027-01-18 16:00 CST = 2027-01-19 07:00 KST
**Team:** solo — Wonjun Hwang (황원준), Gyeongsang National University

**Status:** ✅ **SUBMITTED** — 2026-12-20 12:11 KST · https://devpost.com/software/wagekeeper (Submitted · 5/5 steps done; editable until the deadline 2027-01-19 07:00 KST).

## Links

- Live app: https://hwj030917-dev.github.io/wagekeeper/
- Source: https://github.com/hwj030917-dev/wagekeeper
- Thumbnail: `docs/thumbnail.png` (1200×800)
- Screenshots: `docs/01-hero.png` … `docs/12-form.png`
- Architecture: `docs/architecture.png`
- Demo video: **required by the rules (2–3 minutes, state the College/University division at the start)** — see the note at the bottom.

## Fields

- **Project name:** 시급지기 WageKeeper
- **Elevator pitch:** Paste a Korean part-time contract and payslip. WageKeeper finds the minimum-wage, holiday-pay and premium shortfall, flags unlawful clauses and drafts your complaint.
- **Built with:** html, css, javascript, korean, korean-law, labor-rights, minimum-wage, payslip, privacy, static-site, github-pages, i18n, playwright, python
- **Try it out:** Live app + GitHub repo
- **Contribution note:** Solo entry — research, rule engine, parser, design, Korean/English copy, letters, tests and docs.

### About the project

See [`about-project.md`](about-project.md) for the full text of Inspiration / What it does / How we built it / Challenges / Accomplishments / What we learned / What's next / Team / AI use.

### Custom-form answers (if asked separately)

- **Division:** College/University
- **Country of residence:** South Korea
- **Team size:** 1 (solo)
- **AI tools used and how:** Yes — Pickle (the author's AI assistant) assisted with code structure, copy, documentation and the Playwright test suite during the build window. Runtime: no AI model, no API, no server; all calculations and letters are plain JavaScript on the page. Disclosed in the README and on the page footer.
- **Prior work:** None. New project built during the Cosmo Hacks build window (after 2026-12-20 01:00 KST). No earlier hackathon code is reused.
- **Public GitHub repository:** https://github.com/hwj030917-dev/wagekeeper

## Submission record

- **Submitted:** 2026-12-20 12:11 KST — Devpost banner “Project submitted! Continue to edit your project until the hackathon deadline: January 18, 2027 at 05:00pm EST.” (Jan 19 07:00 KST). Manage page shows **Submitted · 5/5 steps done** (Manage team ✓ · Project overview ✓ · Project details ✓ · Additional info ✓ · Submit ✓).
- **Public Devpost project URL:** https://devpost.com/software/wagekeeper
- **Manage page (submission 1356270):** https://devpost.com/submit-to/30455-cosmo-hacks-2026/manage/submissions/1356270-wagekeeper/finalization
- **Division:** College/University · solo — Wonjun Hwang (@hwj030917)
- **Video demo link:** https://youtu.be/EIkNuo5WCAI (YouTube, 2:15 — states the College/University division at the start; embedded on the project page)
- **Try it out links:** Live app https://hwj030917-dev.github.io/wagekeeper/ (HTTP 200) · GitHub repo https://github.com/hwj030917-dev/wagekeeper (HTTP 200)
- **About the project (Markdown):** `about-project.md` from `## Inspiration` through `## AI use` (10,459 chars) — rendered on the project page with headings, lists, code spans and bold; Built with / Team / AI use sections all visible.
- **Built with tags (14):** html, css, javascript, korean, korean-law, labor-rights, minimum-wage, payslip, privacy, static-site, github-pages, i18n, playwright, python (Devpost also shows an auto-linked `github` tag from the repository URL)
- **Image gallery (13 images, each captioned):** `01-hero`, `02-night-result`, `03-breakdown`, `04-findings-night`, `05-cafe-included`, `06-warehouse`, `07-clean`, `08-letter`, `09-english`, `10-mobile`, `11-checklist`, `12-form`, `architecture` — in that order after the video slide (14 slides incl. the video).
- **Thumbnail:** `docs/thumbnail.png` (1200×800, 3:2) — set on Project overview (“Edit thumbnail” → present as `Remove thumbnail`, shown in the Submit page card).
- **Terms & conditions:** checkbox ticked; **Submit project** clicked → redirected to the public project page with the confirmation banner.
- **Awards / results announcement:** Closing ceremony and results **January 23, 2027 10:00 AM CST / 4:00 PM UTC = 2027-01-24 01:00 KST** (hosted live or slides on the website, Devpost and Discord; eligibility checks and remote judging January 18–22). Workshop attendance forms and recording takeaways due at the submission deadline (2027-01-19 07:00 KST).
- **Confirmation screenshots:** `browser/cosmo-submitted-2026-12-20.png` (public project page + “Project submitted!” banner) · `browser/cosmo-submitted-5of5-manage-2026-12-20-121222.png` (manage page: SUBMITTED · 5/5 steps done · thumbnail).
- **Board sync:** `work/archive/hackathons.json` → `hack-cosmo` (`status: 제출 완료`, `submitted_at`, `submitted_url`, `demo_url`, `repo_url`, `video_url`) and `mini-apps/hackathon-board/hackathons_data.py` rebuilt via `work/archive/build_hackathons_snapshot.py`.

## State on 2026-12-20 09:45 KST — built, not yet submitted

**Done**

- App, docs, thumbnail, architecture, 12 screenshots and the 2:15 demo video
  (`docs/demo/wagekeeper-demo.mp4`, 1280×720, narration in English, starts with the
  **College/University division** statement) are complete and committed locally
  (`work/hackathons/wagekeeper`, commits `7e78cd8`, `0719b08`).
- `python3 tools/check.py` → **85 passed, 0 failed**.
- Cosmo Hacks rules re-checked on 2026-12-20: theme *Tech for Student & Community Life*;
  College/University vs Middle/High School judged separately; solo allowed; build window
  2026-12-20 01:00 KST – 2027-01-19 07:00 KST; requirements: public GitHub repo, 2–3 min
  demo video with the division stated at the start, Devpost story (problem, what it does,
  tools, team), AI disclosure; workshop bonus 3 pts per workshop (8 workshops, max 24)
  verified via attendance form, live or recording + short takeaway, due 2027-01-19 07:00 KST.
- Devpost registration form filled in the browser (Working solo · source Devpost ·
  **College/University** · **Korea Republic of** · city blank) but **not submitted**.

**Blocked on user-side steps**

1. **GitHub repository** — `gh repo create hwj030917-dev/wagekeeper` and the REST API both
   return 403 `Resource not accessible by integration (createRepository)`. Create an empty
   **public** repo (no README/license/.gitignore):
   https://github.com/new?owner=hwj030917-dev&name=wagekeeper
   Then push `main` and enable Pages (Deploy from a branch · `main` · `/`):
   https://github.com/hwj030917-dev/wagekeeper/settings/pages → live app
   https://hwj030917-dev.github.io/wagekeeper/
2. **Devpost registration** — the register form has a required checkbox *“I have joined the
   Cosmo Hacks Discord server”* (https://discord.gg/Xu6UKtPYjB). The user must join or
   confirm before the box is ticked; then press **Register** → “My projects” opens.
3. **Demo video link** — Devpost only accepts a video hosted on YouTube, Vimeo or Youku
   (no file upload: help.devpost.com/article/85-uploading-a-demo-video). Upload
   `docs/demo/wagekeeper-demo.mp4` (unlisted is enough for judges to open it) and paste
   the link into **Video demo link**.

**Then**: “My projects” → Create project → name, pitch, story (from `about-project.md`),
built-with tags, Try it out links (live app + repo), gallery (screenshots + thumbnail),
video link, custom answers (division College/University, country South Korea, solo, AI
disclosure) → Submit → record the `devpost.com/software/...` URL here and in
`work/archive/hackathons.json` (`status: 제출 완료`, `devpost_url`, `demo_url`, `github_url`).

## State on 2026-12-20 12:01 KST — registered, Discord box checked, Devpost draft 3/5

**Done (browser session, account `hwj030917` / Wonjun Hwang)**

- **Devpost registration for Cosmo Hacks 2026 — COMPLETED** at ~11:58 KST.
  Answers: Working solo · Who told you: Devpost (Via left blank) · division
  **College/University** · country **Korea Republic of** · city blank. All four required
  boxes ticked, including *“I have joined the Cosmo Hacks Discord server
  (https://discord.gg/Xu6UKtPYjB)”* (user confirmed he joined the server).
  Confirmed by: “Thanks for registering!” banner on
  https://devpost.com/submit-to/30455-cosmo-hacks-2026/manage/submissions, participant
  counter 3,566 → 3,567, and https://cosmohacks.devpost.com/register/edit showing the
  saved answers. Deadline shown on the page: 2027-01-19 07:00 GMT+9.
- **Discord linkage**: there is **no Discord OAuth / account-linking step and no Discord
  username field** anywhere — not on the registration form or its edit page, not in
  Resources/Updates on Devpost, not in the project submission steps, and not on
  https://cosmohacks.com. The only Discord requirement is joining the server (the
  registration checkbox, and the Devpost To-do “Join the Discord” which links straight to
  the invite https://discord.gg/Xu6UKtPYjB). cosmohacks.com: “Join our Discord and update
  your division and country on Devpost to be eligible for prizes” — both done.
- **Devpost project draft created** — “시급지기 WageKeeper”, submission id **1356270**,
  https://devpost.com/submit-to/30455-cosmo-hacks-2026/manage/submissions/1356270-wagekeeper/project-overview
  (Draft, **3/5 steps done**; not submitted).
  - ✓ Manage team (Wonjun Hwang @hwj030917, solo)
  - ✓ Project overview — name `시급지기 WageKeeper`, pitch (166 chars, same as above) saved
  - ✓ Additional info — “Which division is your team competing in?” = **College+**
  - ✗ Project details — still empty: *About the project (Markdown, from `about-project.md`),
    *Built with tags, “Try it out” links, Image gallery (up to 15; `docs/01`–`12`, thumbnail
    1200×800), and the required ***Video demo link** (YouTube/Vimeo/Youku only).
  - ✗ Submit — terms checkbox + “Submit project” not touched.

**Still needed before final submission**

1. **YouTube link for `docs/demo/wagekeeper-demo.mp4`** (unlisted is fine) → paste into
   *Video demo link*; it is a required field on the Project details step.
2. **GitHub Pages live app** — the repo now exists
   (https://github.com/hwj030917-dev/wagekeeper, created 2026-12-20 02:53 UTC, main pushed)
   but https://hwj030917-dev.github.io/wagekeeper/ still returns 404 (Pages not live yet).
   Enable Pages (Deploy from a branch · `main` · `/`) before adding the live-app link.
3. Fill Project details (story, built-with, links, gallery) → tick terms → Submit, then
   record the `devpost.com/software/...` URL here and in `work/archive/hackathons.json`.

## State on 2026-12-20 12:11 KST — SUBMITTED ✅

The note above (“Still needed”) is historical and is superseded by this record. Everything is done.

**What was filled in on Project details (step 4) and Submit (step 5)** — Devpost layout, account `hwj030917`:

1. **Project overview** (already saved earlier): name `시급지기 WageKeeper`, pitch unchanged; **Edit thumbnail** → uploaded `docs/thumbnail.png` (1200×800) — confirmed set (image served from Devpost cloudfront, `data-thumbnail-presence=true`).
2. **Project details → *About the project (Markdown)**: the full text of `about-project.md` from `## Inspiration` to the end of `## AI use` (10,459 chars), typed in 9 chunks; the field count matched exactly. Devpost rendered: Inspiration / What it does / How we built it / Challenges we ran into / Accomplishments that we're proud of / What we learned / What's next / Built with / Team / AI use.
3. ***Built with** (select2 tag box): 14 tags typed and committed — `html`, `css`, `javascript`, `korean`, `korean-law`, `labor-rights`, `minimum-wage`, `payslip`, `privacy`, `static-site`, `github-pages`, `i18n`, `playwright`, `python` (Devpost additionally auto-links `github` from the repo URL).
4. **“Try it out” links**: `https://hwj030917-dev.github.io/wagekeeper/` and `https://github.com/hwj030917-dev/wagekeeper` (both HTTP 200 verified before submitting).
5. **Project Media → Image gallery**: 13 PNGs uploaded one by one, each with an English caption:
   | # | File | Caption |
   |---|---|---|
   | 1 | `01-hero.png` | Step 1: paste a Korean payslip and contract - or load a sample |
   | 2 | `02-night-result.png` | Night-shift convenience store sample: ₩577,920 unpaid |
   | 3 | `03-breakdown.png` | Where the money went: a visible arithmetic trace for every row |
   | 4 | `04-findings-night.png` | Red flags: 16-rule clause scanner and computed checks |
   | 5 | `05-cafe-included.png` | Weekend cafe 'holiday included' rate: ₩132,096 shortfall |
   | 6 | `06-warehouse.png` | 3-month logistics contract: unlawful probation discount (₩635,712) |
   | 7 | `07-clean.png` | Clean case: lawful, correctly owes ₩0 |
   | 8 | `08-letter.png` | Employer message and 고용노동부 complaint draft with copy / .txt / PDF |
   | 9 | `09-english.png` | English mode |
   | 10 | `10-mobile.png` | Phone layout at 390 px |
   | 11 | `11-checklist.png` | Evidence checklist and 5-step path: 1350, labor.moel.go.kr |
   | 12 | `12-form.png` | Editable confirm form - every parsed value can be adjusted |
   | 13 | `architecture.png` | Architecture: one static page, no server, no network calls |
6. ***Video demo link**: `https://youtu.be/EIkNuo5WCAI` — YouTube oEmbed returns the title “WageKeeper (시급지기) — Cosmo Hacks 2026 Demo” by 황원준; embedded as slide 1 of the project page carousel (14 slides = video + 13 images).
7. **Save & continue** on Project details → 4/5 steps done; **Additional info** (College+) → Save & continue → **Submit project** page (5th step).
8. **Terms & conditions**: ticked “I, and all of my team members, have read and agree to be bound by the Official Rules and the Devpost Terms of Service.” → clicked **Submit project** → redirected to `https://devpost.com/software/wagekeeper` with the banner **“Project submitted! Continue to edit your project until the hackathon deadline: January 18, 2027 at 05:00pm EST.”**
9. **Manage page re-check**: https://devpost.com/submit-to/30455-cosmo-hacks-2026/manage/submissions/1356270-wagekeeper/finalization → status **SUBMITTED · 5/5 steps done**, all five steps ticked, button replaced by a disabled “Project submitted!”, “My hackathon projects” list shows **Submitted**. The project remains editable until the deadline (2027-01-19 07:00 KST).

**Deadlines & results (from the Submit page, 2026-12-20)**

- Submissions close **January 18, 2027 4:00 PM CST (UTC−6) = 2027-01-19 07:00 KST**
- Eligibility checks and remote judging: January 18–22, 2027
- **Closing ceremony and results: January 23, 2027 10:00 AM CST / 4:00 PM UTC = 2027-01-24 01:00 KST** (live or slides on the website, Devpost and Discord)
- Workshop attendance forms and recording takeaways: due at the same submission deadline
