"""Headless verification + screenshot capture for WageKeeper (시급지기).

Runs the real page in headless Chromium, walks all four samples in Korean and
English, checks every amount the rule book should produce, exercises the form
recalculation, evidence persistence, copy, download and print styles, and
fails on any console error, page error, external request, horizontal overflow,
or NaN / undefined text.

    python3 tools/check.py            # tests only
    python3 tools/check.py --stills   # tests + write docs/*.png screenshots
"""
import json
import os
import re
import subprocess
import sys
import time

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8775
BASE = f"http://127.0.0.1:{PORT}/"
STILLS = "--stills" in sys.argv
DOCS = os.path.join(ROOT, "docs")
FAILS = []
PASSES = 0


def check(cond, msg):
    global PASSES
    if cond:
        PASSES += 1
        print("  ok   -", msg)
    else:
        FAILS.append(msg)
        print("  FAIL -", msg)


def serve():
    p = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    return p


def scroll_to(pg, selector, offset=70):
    pg.evaluate(
        "(sel) => { const el = document.querySelector(sel); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - "
        + str(offset) + "); }", selector)
    pg.wait_for_timeout(250)


def shot(pg, name, full=False):
    if STILLS:
        pg.screenshot(path=os.path.join(DOCS, name), full_page=full)


def text(pg, sel):
    return pg.eval_on_selector(sel, "el => el.textContent.trim()")


def body(pg):
    return pg.eval_on_selector("body", "el => el.innerText")


def open_sample(pg, sid):
    pg.click(f'[data-sample="{sid}"]')
    pg.wait_for_timeout(350)


def run_main(pw):
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1280, "height": 900},
                              permissions=["clipboard-read", "clipboard-write"])
    pg = ctx.new_page()
    errors = []
    external = []
    pg.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

    def on_request(req):
        u = req.url
        if not (u.startswith(BASE) or u.startswith("data:") or u.startswith("blob:")):
            external.append(u)
    pg.on("request", on_request)

    pg.goto(BASE)
    pg.wait_for_timeout(400)

    print("\n[1] Initial page")
    check("시급지기" in pg.title(), "title contains the Korean brand")
    check(pg.eval_on_selector_all(".sample-chip", "els => els.length") == 4, "4 sample chips rendered")
    check(pg.is_hidden("#step-verify") and pg.is_hidden("#step-result") and pg.is_hidden("#step-act"),
          "result sections start hidden")
    pg.click("#run-btn")
    pg.wait_for_timeout(150)
    check("붙여넣" in text(pg, "#parse-status") and pg.is_hidden("#step-result"),
          "empty run shows the 'paste a document' hint and stays on step 01")
    check(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0,
          "no horizontal overflow at 1280 px")
    shot(pg, "01-hero.png")

    # ---------------------------------------------------------------
    print("\n[2] Sample 1 — night-shift convenience store")
    open_sample(pg, "s1")
    check(text(pg, "#verdict-amount") == "₩577,920", "shortfall is ₩577,920 (got %s)" % text(pg, "#verdict-amount"))
    check(text(pg, "#kpi-owed") == "₩1,403,520", "owed total is ₩1,403,520")
    check(text(pg, "#kpi-paid") == "₩825,600", "payslip total is ₩825,600")
    fids = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    for fid in ["holiday_missing", "night_missing", "late_fine", "no_premiums"]:
        check(fid in fids, "finding %s present" % fid)
    check("₩412,800" in body(pg), "night premium ₩412,800 is shown")
    check("₩165,120" in body(pg), "weekly-holiday pay ₩165,120 is shown")
    check("지각 공제" in text(pg, "#deductions-out") and "근거 확인 필요" in text(pg, "#deductions-out"),
          "the late-fine deduction is flagged for review")
    check("₩20,000" in text(pg, "#deductions-out"), "review deduction total ₩20,000 shown")
    check(text(pg, "#f-probation") == "none" or pg.eval_on_selector("#f-probation", "el => el.value") == "none",
          "sample 1 probation = none (수습: 없음 is not a probation clause)")
    scroll_to(pg, "#step-result")
    shot(pg, "02-night-result.png")
    scroll_to(pg, "#breakdown")
    shot(pg, "03-breakdown.png")
    scroll_to(pg, "#findings")
    shot(pg, "04-findings-night.png")
    scroll_to(pg, "#step-act")
    shot(pg, "08-letter.png")
    scroll_to(pg, "#act-evidence")
    shot(pg, "11-checklist.png")
    check("₩577,920" in text(pg, "#message-out") and "별빛편의점" in text(pg, "#message-out"),
          "employer message includes the workplace and the amount")
    check("고용노동부 진정서" in text(pg, "#complaint-out") and "근로기준법" in text(pg, "#complaint-out"),
          "complaint draft includes findings and statute references")
    check(pg.eval_on_selector_all("#evidence-list li", "els => els.length") == 7,
          "7 evidence items rendered")
    check(pg.eval_on_selector_all("#steps-list li", "els => els.length") == 5,
          "5 response steps rendered")
    check("1350" in text(pg, "#contacts-list") and "labor.moel.go.kr" in text(pg, "#contacts-list"),
          "contacts include 1350 and the labour portal")

    # copy button
    pg.click('[data-copy="message-out"]')
    pg.wait_for_timeout(200)
    check(pg.eval_on_selector("#toast", "el => !el.hidden && el.textContent") == "복사됨",
          "copy button shows the copied toast")

    # evidence persistence
    pg.check("#ev-ev1")
    pg.wait_for_timeout(100)

    # download complaint
    with pg.expect_download() as dl_info:
        pg.click("#download-complaint")
    dl = dl_info.value
    check(dl.suggested_filename.endswith(".txt") and "진정서" in dl.suggested_filename,
          "complaint downloads as a .txt file (%s)" % dl.suggested_filename)

    # print media hides the input steps
    pg.emulate_media(media="print")
    check(pg.is_hidden("#step-input") and pg.is_hidden("#step-verify"), "print media hides the input steps")
    pg.emulate_media(media="screen")

    # ---------------------------------------------------------------
    print("\n[3] Form recalculation (sample 1)")
    pg.select_option("#f-year", "2027")
    pg.wait_for_timeout(200)
    check(text(pg, "#kpi-owed") == "₩1,455,200", "2027 minimum (₩10,700) → owed ₩1,455,200 (got %s)" % text(pg, "#kpi-owed"))
    check(text(pg, "#verdict-amount") == "₩629,600", "2027 shortfall ₩629,600")
    pg.select_option("#f-year", "2026")
    pg.wait_for_timeout(150)
    pg.uncheck("#f-five")
    pg.wait_for_timeout(200)
    check(text(pg, "#kpi-owed") == "₩990,720", "under 5 employees → no night premium, owed ₩990,720 (got %s)" % text(pg, "#kpi-owed"))
    check(text(pg, "#verdict-amount") == "₩165,120", "under 5 employees shortfall ₩165,120")
    five_ids = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    check("five_below_note" in five_ids and "night_missing" not in five_ids,
          "under 5 → five_below note appears and night_missing disappears")
    pg.check("#f-five")
    pg.wait_for_timeout(150)
    check(text(pg, "#verdict-amount") == "₩577,920", "re-checking 5+ restores ₩577,920")

    # ---------------------------------------------------------------
    print("\n[4] Sample 2 — weekend café, 'holiday included'")
    open_sample(pg, "s2")
    check(text(pg, "#verdict-amount") == "₩132,096", "shortfall is ₩132,096 (got %s)" % text(pg, "#verdict-amount"))
    check(text(pg, "#kpi-owed") == "₩792,576", "owed ₩792,576")
    check(text(pg, "#kpi-paid") == "₩660,480", "paid ₩660,480")
    fids = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    for fid in ["min_wage_below", "holiday_included_short", "holiday_included", "late_fine",
                "absence_penalty", "forfeit_on_quitting", "uniform_fee", "five_below_note"]:
        check(fid in fids, "finding %s present" % fid)
    check("₩8,600" in text(pg, "#verdict"), "effective hourly ₩8,600 is shown")
    check("시급에 포함" in text(pg, "#breakdown"), "holiday row is marked 'included in rate'")
    check("₩132,096" in text(pg, "#message-out") and "달콤커피" in text(pg, "#message-out"),
          "message quotes the shortfall and workplace")
    scroll_to(pg, "#step-result")
    shot(pg, "05-cafe-included.png")

    # ---------------------------------------------------------------
    print("\n[5] Sample 3 — logistics centre, unlawful probation discount")
    open_sample(pg, "s3")
    check(text(pg, "#verdict-amount") == "₩635,712", "shortfall is ₩635,712 (got %s)" % text(pg, "#verdict-amount"))
    check(text(pg, "#kpi-owed") == "₩2,270,400", "owed ₩2,270,400")
    check(text(pg, "#kpi-paid") == "₩1,634,688", "paid ₩1,634,688")
    fids = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    for fid in ["min_wage_below", "probation_unlawful", "holiday_missing", "night_missing", "inclusive_wage", "uniform_fee"]:
        check(fid in fids, "finding %s present" % fid)
    check("₩80,000" in text(pg, "#deductions-out"), "review deductions total ₩80,000")
    check("₩82,560" in body(pg) and "₩330,240" in body(pg), "overtime premium and holiday pay amounts shown")
    scroll_to(pg, "#step-result")
    shot(pg, "06-warehouse.png")
    pg.fill("#f-hourly", "10320")
    pg.dispatch_event("#f-hourly", "input")
    pg.wait_for_timeout(200)
    fids2 = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    check("min_wage_below" not in fids2 and "probation_unlawful" in fids2,
          "raising the rate to ₩10,320 clears min_wage_below but not probation_unlawful")
    check(text(pg, "#verdict-amount") == "₩635,712", "owed stays the same once the rate reaches the floor")

    # ---------------------------------------------------------------
    print("\n[6] Sample 4 — clean case (lawful probation, holiday paid)")
    open_sample(pg, "s4")
    check(text(pg, "#verdict-amount") == "₩0", "shortfall is ₩0 (got %s)" % text(pg, "#verdict-amount"))
    check(pg.eval_on_selector(".verdict-card", "el => el.classList.contains('is-ok')"), "verdict card uses the ok style")
    check("법대로" in text(pg, "#verdict"), "verdict reads 'paid as the law requires'")
    check(pg.eval_on_selector_all(".finding", "els => els.length") == 0, "no findings in the clean case")
    check("위험한 문구를 찾지 못했" in text(pg, "#findings"), "empty finding state explains itself")
    check("수습 90% 감액" in text(pg, "#extras-out") or "적법" in text(pg, "#extras-out"), "probation legality note shown")
    check("₩129,600" in text(pg, "#breakdown"), "holiday pay ₩129,600 appears in the breakdown")
    # 15h boundary: turn attendance off → no holiday pay
    pg.uncheck("#f-attended")
    pg.wait_for_timeout(200)
    check(text(pg, "#kpi-owed") == "₩648,000", "not full attendance → holiday pay drops, owed ₩648,000")
    check("주휴수당 대상이 아닙" in text(pg, "#breakdown"), "explains why holiday pay is excluded")
    pg.check("#f-attended")
    pg.wait_for_timeout(150)
    scroll_to(pg, "#step-result")
    shot(pg, "07-clean.png")

    # ---------------------------------------------------------------
    print("\n[7] English mode")
    pg.click("#lang-toggle")
    pg.wait_for_timeout(300)
    check(pg.title().startswith("WageKeeper"), "English title applied")
    check(text(pg, "#brand-name") == "WageKeeper", "brand switches to WageKeeper")
    check("matches the legal minimum" in text(pg, "#verdict"), "English verdict text")
    check("Annual leave" in text(pg, "#extras-out") or "annual leave" in text(pg, "#extras-out"),
          "English extras text")
    open_sample(pg, "s2")
    check("You were underpaid" in text(pg, "#verdict") and "₩132,096" in text(pg, "#verdict-amount"),
          "English result for sample 2")
    check("Hello, this is" in text(pg, "#message-out"), "English employer message")
    check("Complaint to the Ministry" in text(pg, "#complaint-out"), "English complaint draft (for reference)")
    scroll_to(pg, "#step-result")
    shot(pg, "09-english.png")
    pg.click("#lang-toggle")
    pg.wait_for_timeout(250)
    check(text(pg, "#brand-name") == "시급지기", "switching back restores Korean")

    # ---------------------------------------------------------------
    print("\n[8] Payslip-only input (no contract)")
    pg.reload()
    pg.wait_for_timeout(300)
    payslip = pg.evaluate("window.WKSamples.filter(s => s.id === 's1')[0].payslip")
    pg.fill("#payslip-text", payslip)
    pg.click("#run-btn")
    pg.wait_for_timeout(350)
    check(text(pg, "#verdict-amount") == "₩577,920", "payslip only still produces ₩577,920")
    fids = pg.eval_on_selector_all(".finding", "els => els.map(e => e.getAttribute('data-finding'))")
    check("night_missing" in fids and "late_fine" not in fids,
          "computed findings remain; clause-only findings need the contract")
    check(pg.is_checked("#ev-ev1"), "evidence tick persisted across reload (localStorage)")

    # ---------------------------------------------------------------
    print("\n[9] Text hygiene & requests")
    pg.reload()
    pg.wait_for_timeout(200)
    open_sample(pg, "s3")
    b = body(pg)
    check("NaN" not in b and "undefined" not in b and "Infinity" not in b,
          "no NaN / undefined / Infinity in the rendered page")
    check(not [e for e in errors if "favicon" not in e.lower()], "no console or page errors (%s)" % (errors or "none"))
    check(not external, "no external network requests (%s)" % (external[:3] or "none"))
    scroll_to(pg, "#step-verify")
    shot(pg, "12-form.png")

    ctx.close()
    browser.close()

    # ---------------------------------------------------------------
    print("\n[10] Mobile 390 px")
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    m = ctx.new_page()
    m.on("pageerror", lambda e: errors.append("mobile pageerror: " + str(e)))
    m.goto(BASE)
    m.wait_for_timeout(300)
    check(m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0,
          "no horizontal overflow at 390 px (hero)")
    open_sample(m, "s1")
    check(m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") == 0,
          "no horizontal overflow at 390 px (result)")
    scroll_to(m, "#step-result", 60)
    shot(m, "10-mobile.png")
    # 390px sample chip tap target >= 44px
    h = m.eval_on_selector(".sample-chip", "el => el.getBoundingClientRect().height")
    check(h >= 44, "sample chips are at least 44 px tall on mobile (%.0f)" % h)
    ctx.close()
    browser.close()

    print("\n[11] Small extra checks")
    check(len([e for e in errors if "favicon" not in e.lower()]) == 0, "mobile raised no page errors")


def main():
    srv = serve()
    try:
        with sync_playwright() as pw:
            run_main(pw)
    finally:
        srv.terminate()
    print("\n%d passed, %d failed" % (PASSES, len(FAILS)))
    if FAILS:
        print("FAILURES:")
        for f in FAILS:
            print(" -", f)
        sys.exit(1)


if __name__ == "__main__":
    main()
