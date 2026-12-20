# 시급지기 · WageKeeper

**Are you actually paid what you are owed? Paste your part-time contract and payslip — WageKeeper finds the money that is missing.**

WageKeeper (시급지기) is a free, offline web tool for Korean part-time workers — students working evenings, weekends and short contracts. Paste the text of an employment contract and/or a payslip. In one screen it works out the legal minimum you should have been paid this month under Korea's minimum wage, weekly-holiday pay, overtime, night and holiday premiums, flags unlawful deductions and risky contract clauses with the statute beside each one, then **drafts the message to your employer and a labour-office complaint** you can actually send.

Built for **[Cosmo Hacks 2026](https://cosmohacks.devpost.com/)** — theme *Tech for Student & Community Life* — **College/University division**, solo entry: Wonjun Hwang (황원준), Gyeongsang National University.

- **Live app:** https://hwj030917-dev.github.io/wagekeeper/
- **Repository:** https://github.com/hwj030917-dev/wagekeeper
- **Thumbnail:** [`docs/thumbnail.png`](docs/thumbnail.png) · **Architecture:** [`docs/architecture.png`](docs/architecture.png)
- **Devpost:** see [`docs/devpost-submission.md`](docs/devpost-submission.md)

![WageKeeper](docs/thumbnail.png)

No install, no account, no server, no API key: one static page, vanilla JavaScript, and **zero network requests after load**. What you paste never leaves the browser tab.

---

## 한국어 요약

**시급지기(WageKeeper)** 는 알바 근로계약서와 급여명세서를 붙여넣으면 **못 받은 돈을 찾아 주고 보낼 문자·진정서까지 만들어 주는 무료 웹 도구**입니다.

- **최저임금**: 2026년 10,320원 / 2027년 10,700원 (고용노동부 고시)과 시급을 비교해 미달분을 계산합니다. 수습 90% 감액은 ① 1년 이상 계약 ② 수습 3개월 이내 ③ 단순노무 아님 세 요건을 모두 갖춘 경우에만 인정하고, 아니면 최저임금 전액을 기준으로 다시 계산합니다.
- **주휴수당**: 주 15시간 이상 + 소정근로일 개근이면 매주 (주 소정근로시간 ÷ 40) × 8시간 × 시급. **5인 미만 사업장에도 적용**됩니다.
- **가산수당**: 상시 5인 이상이면 연장 50%, 야간(22~06시) 50%, 휴일 8시간 이내 50%·초과 100%. 5인 미만이면 의무가 없다는 점을 함께 보여 줍니다.
- **“주휴수당 포함 시급” 함정**: 최저임금에 “포함”이라고만 적힌 시급은 실제 근로시간 기준으로 10,320 ÷ 1.2 = 8,600원밖에 안 됩니다. 포함 시급은 최저임금 × 1.2 = 12,384원 이상이어야 합니다.
- **위험 조항 16종**: 주휴 포함, 지각·결근 공제, 중도 퇴사 시 급여 삭감, 위약금, 포괄임금, 가산수당 미지급, 연차·퇴직금 배제, 4대보험 회피, 유니폼·교육비 공제, 대타 강요, 휴게시간 미부여, 계약서 나중 작성 등을 문장에서 찾아 **해당 문구를 강조**하고 근거 조문과 요청할 내용을 붙입니다.
- **공제 점검**: 국민연금·건강보험·고용보험·소득세 등 법정 공제와 “근거 확인 필요” 공제를 나눠 보여 줍니다.
- **대응 초안**: ① 사장님께 보내는 정중한 문자 ② 고용노동부 진정서 초안(.txt 저장·복사·인쇄) ③ 증거 체크리스트 ④ 1350 상담 → 노동포털 온라인 진정 순서.
- **한국어 / English**, 스마트폰 화면(390px) 대응, 인쇄용 스타일, 브라우저 밖으로 아무것도 보내지 않습니다.

> 이 도구는 일반 정보를 제공하며 법률 자문이 아닙니다. 최저임금은 고용노동부 고시(2026년 10,320원, 2027년 10,700원)를 반영했고, 법령은 2026년 12월 기준 현행 조문을 옮겼습니다. 개별 사안은 고용노동부 1350 상담이나 공인노무사와 상의하세요.

스크린샷: [`docs/01-hero.png`](docs/01-hero.png) · [`docs/02-night-result.png`](docs/02-night-result.png) · [`docs/03-breakdown.png`](docs/03-breakdown.png) · [`docs/04-findings-night.png`](docs/04-findings-night.png) · [`docs/05-cafe-included.png`](docs/05-cafe-included.png) · [`docs/06-warehouse.png`](docs/06-warehouse.png) · [`docs/07-clean.png`](docs/07-clean.png) · [`docs/08-letter.png`](docs/08-letter.png) · [`docs/09-english.png`](docs/09-english.png) · [`docs/10-mobile.png`](docs/10-mobile.png)

---

## The problem

A part-time job in Korea comes with a small set of statutory minimums that almost nobody checks for the worker — and that a 19-year-old on their first shift has no practical way to verify:

| Rule | What the law says | Where students lose money |
|---|---|---|
| **Minimum wage** | ₩10,320/h for 2026, ₩10,700/h for 2027 (MOEL notices 2025-47, 2026-60; same for every industry) | A rate below the minimum is **void** and the minimum is deemed agreed (Minimum Wage Act art. 6③); the employer can face up to 3 years' prison or a ₩20M fine (art. 28①) |
| **Probation discount** | 90% only for a **12-month+ contract**, within the **first 3 months**, and **not simple labour** (art. 5②, Enforcement Decree art. 3) | Cafés, stores and warehouses write "수습 90%" on 3-month contracts or simple-labour jobs where it is not allowed at all |
| **Weekly-holiday pay** | 15+ hours/week on a 4-week average **and** full attendance → (weekly hours ÷ 40) × 8 × hourly rate (art. 55①, 18③; Decree art. 30) | **Also applies under 5 employees** — the most common myth is "we're a small shop so no 주휴수당" |
| **"Holiday included" rate** | If holiday pay is folded into the hourly rate, the inclusive rate must be ≥ minimum × 1.2 (₩12,384 for 2026) | Writing "₩10,320 (주휴수당 포함)" makes the real worked-hour rate ₩8,600 |
| **Overtime / night / holiday premiums** | 5+ employees: +50% overtime, +50% night (22:00–06:00), +50% holiday (≤8 h) / +100% (>8 h) (art. 56) | Under 5 employees the premiums do not apply — but the base hours still must be paid at the minimum (art. 11①) |
| **Deductions** | Wages must be paid in full unless a statute or collective agreement allows a deduction (art. 43①); even in workplace rules a fine is capped at ½ a day's average wage per event and 1/10 of a month's wages (art. 95) | "Late 1 minute = ₩1,000", uniform fees, training fees, deposits, "quit within 3 months → 20% forfeited" |
| **Paperwork** | Written contract at hiring (art. 17) · pay statement on every payday, **any workplace size** (art. 48②) · fines up to ₩5M (art. 116②) | Payslips that are only a bank transfer; contracts "later" |
| **Time limit** | Wage claims expire after **3 years** (art. 49) | Students find out too late to claim |

An ordinary pay calculator takes a rate and hours and multiplies them. That does not answer the question a student actually has: *"Is this payslip right, what clause is wrong, how much am I owed, and what do I say to my boss?"* And a payslip is one of the most private documents a student has — it should not be uploaded to a random server.

## What WageKeeper does

One scrolling page, four steps, Korean and English, completely offline.

### 01 — Paste the documents (or try a sample in 10 seconds)

Paste a **payslip** (required) and optionally an **employment contract**. A tolerant Korean parser reads what it can: year and month, hourly rate, weekly scheduled hours, hours this month, overtime / night / holiday hours, 5+ employees, probation terms and contract length, holiday-pay status, pay items, deductions, paid total. Everything it could not find is left blank for the user to confirm in step 02 — nothing is invented.

Four **clearly labelled synthetic samples** are built in (fictional names, workplaces and numbers):

| Sample | What it shows | Legal minimum owed | Paid | Shortfall |
|---|---|---|---|---|
| 1 · Night-shift convenience store | 5+ staff, 80 night hours, holiday pay and night premium missing, late fines | ₩1,403,520 | ₩825,600 | **₩577,920** |
| 2 · Weekend café | Under 5 staff, "₩10,320 holiday included", late fine, forfeiture and uniform clauses | ₩792,576 | ₩660,480 | **₩132,096** |
| 3 · Logistics centre, 3-month contract | 3-month contract at 90% probation (not allowed · simple labour), overtime & night, bundle clause | ₩2,270,400 | ₩1,634,688 | **₩635,712** |
| 4 · Academy assistant (clean case) | 12-month contract, lawful 90% probation, paid at ₩10,800, holiday pay paid, exactly 15 h/week | ₩777,600 | ₩777,600 | **₩0** |

Sample 4 matters as much as the others: it shows the tool does not cry wolf. It applies the lawful probation discount (₩10,320 × 90% = ₩9,288), the 15-hour boundary and the correct holiday-pay hours (15 ÷ 40 × 8 = 3 h/week), and reports ₩0 owed.

### 02 — Confirm and adjust

Every parsed value appears in an editable form. Change the work year (2024–2027), hourly rate, weekly and monthly hours, overtime / night / holiday hours, the 5-employee switch, holiday-pay status, probation eligibility, gross pay, or the paperwork checkboxes — and the verdict, the breakdown, the findings and both letters recalculate immediately. That makes the tool useful even when a document is messy or partially pasted, and lets the user see exactly which assumption moves the number.

### 03 — The result

- **Verdict card**: the underpayment in large type (or ₩0 if the payslip matches the legal minimum) and how many things still need checking.
- **Six KPI cards**: contract hourly rate vs the year's minimum wage, the minimum for the year (with monthly 209-hour figure), what the month should have paid, the payslip total, the *effective* hourly rate (total ÷ worked + holiday hours) and the number of red flags.
- **Breakdown table** with a visible arithmetic trace for every row — base pay, weekly-holiday pay (hours/week × weeks × rate), overtime premium, night premium, holiday premium — compared against the payslip line for that item and the signed gap. Notes explain exactly which rate, probation status, 5-employee rule and holiday-inclusion rule were applied.
- **Red-flag findings** in two layers:
  - *Computed*: the contract rate is below the minimum; probation conditions are not met; "holiday included" leaves ₩8,600/h; holiday pay, night, overtime or holiday premium was not paid; under-5-employer note. Each includes the calculation and the statute.
  - *Clause scan* (16 rules over the contract text): holiday-included wording, late fines, absence penalties, forfeiture on quitting, liquidated damages, "all allowances included", no premiums, no annual leave, no severance, social-insurance avoidance or 3.3% freelancer wording, uniform / training / deposit deductions, forced shift cover, no rest breaks, contract "later", no pay statement, damage liability. The matched clause is shown with the triggering words highlighted (`<mark>`), followed by why it matters, the article, and what to ask for.
- **Deduction review**: statutory deductions (national pension, health, long-term care, employment, industrial accident, income tax, local income tax) are separated from items that need a legal basis (late fines, uniform fees, training fees, etc.), with the total that needs a basis highlighted.
- **Missing paperwork & duties**: no written contract, no pay statement, social insurance, annual-leave entitlement, severance-pay eligibility with a rough figure, the under-5-employer list of rights that still apply.

### 04 — Act on it

- **Message to your employer** — a polite, ready-to-send Korean text (English toggle included) with the workplace, your name, the legally owed amount, the missing items and the statute names. Two name fields fill it in; the copy button puts it on the clipboard.
- **Labour-office complaint draft** — a full 고용노동부 진정서 draft: complainant, respondent, relief sought, grounds with each finding and article, the calculation (base, holiday, premiums, total owed, paid, shortfall), evidence list and signature block. Copy it, download it as `.txt`, or print/save it as PDF (print CSS hides the input steps).
- **Evidence checklist** — seven items (contract photo, payslips, bank statement, attendance records, messages, co-worker contact, workplace sign photo); ticks are kept only in this browser's `localStorage`.
- **Step-by-step path** — written request → 1350 helpline (weekdays 09:00–18:00) → online complaint at `labor.moel.go.kr` → labour inspection and correction (minimum-wage breach: up to 3 years / ₩20M) → remember the 3-year limit — plus direct contact links.

## Screenshots

| | |
|---|---|
| ![Hero](docs/01-hero.png) | ![Night shift result](docs/02-night-result.png) |
| Paste a document or press one of four samples | The verdict, KPIs and the shortfall in large type |
| ![Breakdown](docs/03-breakdown.png) | ![Findings](docs/04-findings-night.png) |
| Every row with its arithmetic trace | Findings with highlighted clauses, articles and asks |
| ![Café](docs/05-cafe-included.png) | ![Warehouse](docs/06-warehouse.png) |
| "Holiday included" trap — ₩132,096 owed | Unlawful probation discount — ₩635,712 owed |
| ![Clean case](docs/07-clean.png) | ![Letter](docs/08-letter.png) |
| Clean sample: lawful probation, ₩0 owed | Employer message and complaint draft |
| ![English](docs/09-english.png) | ![Mobile](docs/10-mobile.png) |
| English mode | 390 px mobile |
| ![Checklist](docs/11-checklist.png) | ![Form](docs/12-form.png) |
| Evidence checklist and steps | Confirm & adjust form |

## How it works

![Architecture](docs/architecture.png)

One static page, five small plain scripts, no build step and no framework:

| File | Role |
|---|---|
| `index.html` | Semantic markup for the four steps and the action cards |
| `style.css` | Hand-written stylesheet: cream ledger paper + forest green + coin gold, responsive at 900 / 760 / 520 px, print stylesheet |
| `src/i18n.js` | Korean / English interface strings and `t(key, params)` |
| `src/rules.js` | The rule book: minimum-wage table (2024–2027), `computeChecks()`, deduction classifier, 16 clause rules, computed findings, extra duty checks, message and complaint generators, evidence / steps / contacts |
| `src/parser.js` | Tolerant Korean document reader (`WKParse.parse(contract, payslip)`) |
| `src/samples.js` | The four synthetic sample documents |
| `src/app.js` | Rendering, form binding, instant recalculation, copy / download / print, language toggle, `localStorage` evidence ticks |
| `tools/check.py` | Headless Chromium verification (85 checks) and screenshot capture |
| `tools/make_thumbnail.py`, `tools/make_architecture.py` | Reproducible thumbnail and diagram generation |

### 1. Tolerant parser instead of a rigid format

Korean payslips look different at every workplace, so the parser works with labelled patterns rather than columns:

- amounts: `10,320원`, `1,634,688원`, full-width digits and colons normalised;
- hourly rate: `시급:`, `시간급:`, `기본 시급:`;
- hours: `주 소정근로시간: 20시간`, `기본급(80시간)`, `연장근로수당(16시간)`, `야간근로수당(80시간)`, `휴일 8시간 초과 2시간`;
- pay items and deductions: section headings (`[지급 항목]` / `[공제 항목]`) plus label classification; `지급계`, `공제계`, `실지급액` are recognised as totals, not items;
- contract terms: `계약기간: 2026-11-01 ~ 2027-01-31 (3개월)`, `수습 3개월`, `업무:` for simple-labour detection, `상시 근로자: 24명 (5인 이상)`, `주휴수당 포함`, `5인 미만`;
- "수습: 없음" is correctly *not* treated as a probation clause.

Every field has a found/not-found flag. Missing fields stay empty and the user fills them in, so the calculator never silently guesses.

### 2. The pay engine

Given the confirmed inputs (year, hourly rate, weekly and monthly scheduled hours, overtime / night / holiday / holiday-over-8 hours, 5-employee switch, attendance, holiday-pay status, probation mode, gross pay):

```
floor           = minimum(year) × (0.9 if probation eligible else 1.0)
contract rate   = hourly ÷ 1.2  when "holiday included"      (else hourly)
rate            = max(contract rate, floor)
weeks           = monthly scheduled hours ÷ weekly hours     (capped at 6)

base            = rate × (monthly hours + overtime + holiday)
holiday/week    = (min(weekly, 40) ÷ 40) × 8   if weekly ≥ 15 and full attendance
holiday         = holiday/week × weeks × rate
overtime prem.  = overtime × rate × 0.5        if 5+ employees
night prem.     = night × rate × 0.5           if 5+ employees
holiday prem.   = (min(holiday,8) × 0.5 + over8 × 1.0) × rate   if 5+ employees
owed            = base + holiday + premiums
shortfall       = max(0, owed − payslip total)
effective rate  = payslip total ÷ (worked hours + holiday hours)
```

The test suite pins the numbers for all four samples and for edits (2027 minimum, under-5 employer, attendance off, rate raised to the floor), including the signed per-row gaps.

### 3. Clause scanner

Sixteen weighted regular expressions run sentence by sentence over the contract text. Each rule carries severity, a Korean and an English explanation, a statute receipt and a concrete request. Two rules interact with the numbers: a probation clause is judged by the parsed contract length, probation length and job description; a "holiday included" clause is judged by whether `hourly ÷ 1.2` is still at or above the minimum wage. That is why the same sentence can be fine in one contract and unlawful in another.

### 4. Letters

The employer message and the complaint draft are generated from the calculated figures and the findings list, in the selected language. Korean administrative terms and article citations stay in Korean in the complaint because that is what a Korean labour office reads. Names, phone number, address and signature date are left as clearly marked placeholders — WageKeeper never asks for or stores them.

## Sources (verified December 2026)

- 고용노동부 고시 제2025-47호 — **2026년 적용 최저임금 10,320원**, 월 환산 2,156,880원 (209시간): https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20250800121 · 최저임금위원회: http://www.minimumwage.go.kr/customer/notice/view.do?bultnId=4657
- 고용노동부 고시 제2026-60호 — **2027년 적용 최저임금 10,700원**, 월 환산 2,236,300원: https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19744
- 최저임금위원회 연도별 결정현황 (2011–2027): http://minimumwage.go.kr/minWage/policy/decisionMain.do
- 최저임금법 제5조② (수습 90% · 단순노무 제외), 제6조 (효력·미달 계약 무효), 제28조 (벌칙 3년/2천만원): https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=최저임금법
- 최저임금법 시행령 제3조 (수습 3개월 이내 10% 감액): https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=최저임금법+시행령
- 근로기준법 제11조 (5인 이상 적용), 제17조 (근로조건 명시), 제20조 (위약금 예정 금지), 제43조 (임금 전액 지급), 제48조 (임금명세서), 제54조 (휴게, 2026.12.10 개정), 제55조 (주휴일), 제56조 (연장·야간·휴일 가산), 제60조 (연차), 제95조 (감급 제한), 제116조 (과태료): https://www.law.go.kr/법령/근로기준법
- 근로기준법 시행령 제30조 (주휴일 개근): https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=근로기준법+시행령
- 고용노동부 1350 상담 — 5인 미만 사업장에도 주휴일(제55조①) 적용 / 5인 미만 미적용·적용 조항 정리: https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202408261129180740838 · https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202508260257324290801
- 고용노동부 1350 — 주휴수당 계산 방식(주 40시간 비례) 및 수습 감액 요건: https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202205161509553271000 · https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202410211052084630368
- 고용노동부 노동포털 — 최저임금제도 안내(권리구제, 1350, 3년/2천만원): https://labor.moel.go.kr/minwonSysInfo/minwagesys.do
- 고용노동부 — 임금명세서 500만원 이하 과태료(제116조②, 시행령 별표 7): https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202211111613098891000
- 고용노동부 — 최저임금 위반 신고(진정) 절차 및 임금채권 소멸시효 3년: https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202508220345280160421
- 2026.12.10 시행 근로기준법 제54조 개정(4시간 근로 시 근로자 요청 시 휴게 생략): https://www.law.go.kr/법령/근로기준법/(20261210,21784,20260609)

## Limits & honesty

- WageKeeper gives **general information, not legal advice**. Individual cases depend on facts a webpage cannot see (a comprehensive-wage agreement, a 4-week average that differs from the contract, an averaged-hours scheme, a workplace with exactly 5 staff counted differently).
- The month shown is the month the user enters. The calculation treats the payslip's gross total as wage and compares it before statutory deductions; meal or transport allowances inside the payslip are included in the total but minimum-wage in-kind rules are not separately modelled.
- Holiday pay is pro-rated by `monthly hours ÷ weekly hours` (capped at 6 weeks) so a 4-week month with 80 hours gives exactly 4 weeks.
- The clause scanner is a careful pattern matcher, not a lawyer: it finds the 16 patterns above and links each to its article, and it can miss unusual wording.
- Sample documents are fictional and labelled as such on the page and in `src/samples.js`.

## AI use disclosure (Cosmo Hacks requirement)

AI tools are allowed and must be disclosed. WageKeeper was built by **Wonjun Hwang (황원준)** during the official Cosmo Hacks build window (after 20 December 2026 01:00 KST) with his AI assistant **Pickle** assisting with code structure, Korean/English copy, documentation and the Playwright test suite. Every calculation, finding and letter is performed by the page's own plain JavaScript — there is no model, API call or server at runtime. The minimum-wage figures and statute texts were checked against the official notices and law.go.kr pages listed above, and the author can explain each part of the code.

## Tests

```bash
python3 tools/check.py            # 85 checks, headless Chromium
python3 tools/check.py --stills   # also regenerate docs/*.png
python3 tools/make_thumbnail.py   # docs/thumbnail.png
python3 tools/make_architecture.py
```

The suite opens the real page and checks: all four samples' exact amounts and finding sets; instant recalculation when the year (2027 minimum), 5-employee switch, attendance or hourly rate is changed; English mode; payslip-only input; evidence persistence across reload; copy toast, `.txt` download and print-media hiding; 390 px mobile with no horizontal overflow; no console or page errors; no external requests; and no `NaN` / `undefined` text.

## License

MIT — see [`LICENSE`](LICENSE).
