# Devpost — About the project (시급지기 · WageKeeper)

## Project name

> 시급지기 WageKeeper

## Elevator pitch (≤ 200 characters)

> Paste a Korean part-time contract and payslip. WageKeeper finds the minimum-wage, holiday-pay and premium shortfall, flags unlawful clauses and drafts your complaint.

## Inspiration

In Korea, a university student's part-time job — a convenience store night shift, a weekend café, a three-month warehouse contract — runs on a handful of statutory minimums: the minimum wage (₩10,320/h in 2026, ₩10,700/h in 2027), weekly-holiday pay (even in shops with fewer than five staff), overtime/night/holiday premiums (with five or more staff), limits on deductions, a written contract and a pay statement on every payday.

Almost nobody checks them for the worker. A 19-year-old on their first shift is handed a payslip with "기본급" and "야간근로수당 0원", a "지각 1회당 10,000원 공제" clause, or "시급 10,320원 (주휴수당 포함)" — and has no practical way to know that the "holiday included" rate is really ₩8,600/h, or that a 3-month contract labelled "수습 90%" can never use the probation discount. Existing pay calculators multiply a rate by hours; they do not read the payslip, check the contract, or tell you what to say to your boss.

I am a 23-year-old public administration student in Jinju who has watched friends work exactly these jobs. I wanted to build the tool a student would actually open on their phone at 11 p.m. after opening an envelope: paste, see the number, send the message.

## What it does

**WageKeeper (시급지기)** is a free, offline web app with four steps:

1. **Paste documents (or press a 10-second sample).** A tolerant Korean parser reads a payslip and an optional employment contract: year and month, hourly rate, weekly scheduled hours, hours this month, overtime / night / holiday hours, 5+ employees, probation terms and contract length, holiday-pay status, pay items, deductions and the paid total. Four fictional samples cover a night-shift convenience store (₩577,920 missing), a weekend café using the "holiday included" trick (₩132,096), a 3-month logistics contract with an unlawful probation discount (₩635,712), and a clean case that correctly owes ₩0.
2. **Confirm and adjust.** Every parsed value appears in an editable form. Change the year, the 5-employee switch, the holiday status, probation eligibility, attendance or the rate — and the verdict, breakdown, findings and letters recalculate instantly.
3. **See where the money went.**
   - Verdict card with the underpayment in large type, plus six KPI cards (contract rate vs minimum, the year's minimum, owed total, payslip total, effective hourly rate, red-flag count).
   - A breakdown table with a visible arithmetic trace for each row (base pay, weekly-holiday pay hours/week × weeks × rate, overtime, night and holiday premiums), the matching payslip line and the signed gap.
   - **Red flags** from two layers: computed checks (rate below minimum, probation conditions not met, "holiday included" below ₩8,600/h, missing holiday/night/overtime/holiday premiums, under-5-employer note) and a 16-rule clause scanner (late fines, forfeiture on quitting, liquidated damages, inclusive wage, no annual leave, no severance, 3.3% freelancer wording, uniform/training/deposit deductions, forced shift cover, no rest breaks, contract "later", no pay statement, damage liability…). Each finding shows the highlighted clause, why it matters, the article, and what to ask for.
   - Deduction review (statutory vs needs a legal basis with a total) and missing paperwork/duty checks (written contract art. 17, pay statement art. 48②, four social insurances, annual leave, severance with a rough estimate).
4. **Act on it.** A polite message to the employer with the exact shortfall, a complete 고용노동부 진정서 (labour-office complaint) draft with grounds, calculations and evidence list — copy, download as `.txt` or print as PDF — plus an evidence checklist (kept in `localStorage`) and a five-step path from a written request through 1350 and labor.moel.go.kr to inspection, with the 3-year claim limit.

The whole interface switches between Korean and English. Nothing you paste leaves the browser tab.

## How we built it

- **Stack:** one static page — `index.html`, `style.css`, and five plain JavaScript files with no framework and no build step: `i18n.js` (ko/en), `rules.js` (minimum-wage table, pay engine, deduction classifier, 16 clause rules, computed findings, duty checks, letters), `parser.js`, `samples.js`, `app.js`. Hosted on GitHub Pages.
- **Pay engine (`computeChecks`):** pure function. Rate becomes `max(contract rate, floor)` where the floor is the year's minimum wage × 90% only when probation is eligible, and "holiday included" rates are divided by 1.2 before comparison. Weekly-holiday pay is `(min(weekly,40) ÷ 40) × 8 × rate` for 15+ hours with full attendance and applies regardless of workplace size; overtime, night and holiday premiums apply only with 5+ employees; weeks are derived from the month's hours so a 4-week month gives exactly four holiday weeks. Shortfall = max(0, owed − payslip total).
- **Parser:** labelled Korean regexes normalise full-width digits, read amounts like `기본급(80시간): 825,600원`, classify items by section headings and labels, and track a found/not-found flag per field so the calculator never guesses.
- **Clause scanner:** 16 regex rules with severity, Korean and English copy, statute receipts and asks. Two rules interact with the numbers (probation eligibility from contract length + job description; holiday-included rate from `hourly ÷ 1.2`), so the same sentence can be lawful in one contract and not in another.
- **Letters:** employer message and complaint draft are generated from the calculated figures and findings in the selected language; personal details stay as clearly marked placeholders and are never stored.
- **Verification:** `tools/check.py` drives the real page in headless Chromium with Playwright — 85 checks covering all four samples' exact amounts and findings, edits (2027 minimum, under-5 switch, attendance, raised rate), English mode, payslip-only input, evidence persistence, copy/download/print, 390 px mobile overflow, zero console errors and zero external requests — and captures the documentation screenshots. The thumbnail and architecture diagram are generated by scripts too.
- **Sources:** minimum-wage notices 2025-47 (2026) and 2026-60 (2027), the current Labour Standards Act / Minimum Wage Act / Enforcement Decree articles and MOEL 1350 answers, all listed with links in the README (verified December 2026).

## Challenges we ran into

- **Probation is conditional, not a percentage.** Many workplaces write "수습 90%" — but the discount only exists for a 12-month+ contract, within the first three months, and not for simple labour. Making the rule data-driven (contract dates → months, job description → simple-labour keywords) was the difference between a calculator and a checker.
- **"Holiday included" cuts both ways.** Writing "₩10,320 (주휴수당 포함)" is underpaid; writing "₩12,384 (주휴수당 포함)" is lawful. Dividing the inclusive rate by 1.2 and comparing it to the floor handles both without hard-coding a verdict on the phrase.
- **5 employees changes the answer, not the person.** With under five staff the premiums vanish but holiday pay and minimum wage remain. The app doesn't hide the rows; it shows them muted with the rule (art. 11①) so the user understands *why* the number changed.
- **Documents are messy.** Real payslips mix totals, items and deductions in one block; the parser had to avoid treating `지급계` as an item, `수습: 없음` as probation, or `(80시간)` in a label as a deduction. The editable confirm form is the safety net when parsing is uncertain.
- **Explaining law without becoming advice.** Every finding carries its article and a concrete request, and the footer says plainly that this is general information, not legal advice, with 1350 as the next step.

## Accomplishments that we're proud of

- The four samples demonstrate the four different legal mechanics exactly: ₩577,920 (night + holiday pay), ₩132,096 ("holiday included" + under-5 employer), ₩635,712 (unlawful probation + overtime/night + deductions), ₩0 (lawful probation at ₩10,800, 15 h/week, holiday pay paid).
- A full complaint draft — grounds with articles, the arithmetic, evidence list, signature block — generated from the same numbers the user is looking at, available as a `.txt` or a print/PDF layout.
- 85 automated checks, zero network requests, Korean and English, and a 390 px layout that holds up on a phone.
- Everything is plain JavaScript; a judge (or the author) can read every rule and every calculation in the repository.

## What we learned

- The most useful unit of "AI for student life" here is not a model — it is **document literacy plus arithmetic plus a letter**. A student who can see ₩577,920 broken into four rows and holding a draft message is far more able to act than one told "your pay seems low".
- Statutory rules are full of conditional branches (15-hour threshold, attendance, probation length, workplace size, holiday inclusion). Encoding them as small pure functions and testing each branch is what makes the tool trustworthy.
- Privacy is a feature: a payslip is private, so a static page that never sends it anywhere is not a limitation but the reason a student can use it at all.
- Edge cases are the product. The clean sample (₩0) and the muted under-5 rows did more for credibility than any extra feature.

## What's next

- Add more clause patterns and a paste-from-image option on-device (no upload) for the most common payslip photos.
- Cover monthly-salary contracts (209-hour conversion), comprehensive-wage agreements and averaged-hours schemes explicitly.
- Add a short "what changed from last month" comparison and a saved history in `localStorage`.
- Keep the minimum-wage table updated every August when the next year's notice is published (2027's ₩10,700 is already in), and add an English glossary of Korean labor terms.

## Built with

`html` `css` `javascript` `korean` `korean-law` `labor-rights` `minimum-wage` `payslip` `privacy` `static-site` `github-pages` `i18n` `playwright` `python`

## Team

Solo entry — **Wonjun Hwang (황원준)**, Gyeongsang National University (경상국립대학교), College/University division.

## AI use

AI tools are allowed and disclosed: built during the official Cosmo Hacks build window with **Pickle** (the author's AI assistant) assisting with code structure, Korean/English copy, documentation and the Playwright test suite. All calculations, findings and letters run in the page's own JavaScript; there is no model, API or server at runtime, and the author can explain each part of the code.
