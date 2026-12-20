# Devpost submission — 시급지기 WageKeeper

**Hackathon:** Cosmo Hacks 2026 — https://cosmohacks.devpost.com/
**Theme:** Tech for Student & Community Life
**Division:** College/University
**Deadline:** 2027-01-18 16:00 CST = 2027-01-19 07:00 KST
**Team:** solo — Wonjun Hwang (황원준), Gyeongsang National University

**Status:** draft prepared (see the end of this file for the final submission record).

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

_(to be completed after the Devpost project is submitted)_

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
