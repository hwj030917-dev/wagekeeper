"""Generate docs/architecture.svg and docs/architecture.png (system diagram)."""
import os

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 800

SANS = "'Noto Sans CJK KR', sans-serif"
MONO = "'Noto Sans Mono CJK KR', monospace"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def box(x, y, w, h, fill="#fffdf7", stroke="#ddd6c4", rx=14, dash=None, sw=1.5):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'


def txt(x, y, s, size=13, fill="#17211c", weight=400, font=SANS, anchor="start", ls=0):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}">{esc(s)}</text>')


def arrow(x1, y1, x2, y2, col="#1f7356", marker="ar", sw=2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{sw}" marker-end="url(#{marker})"/>'


parts = []
parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">')
parts.append('<defs>'
             '<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             '<path d="M0 0 L10 5 L0 10 z" fill="#1f7356"/></marker>'
             '<marker id="arg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
             '<path d="M0 0 L10 5 L0 10 z" fill="#c99a2e"/></marker>'
             '</defs>')
parts.append(f'<rect width="{W}" height="{H}" fill="#f8f5ec"/>')
parts.append(f'<rect x="14" y="14" width="{W-28}" height="{H-28}" fill="none" stroke="#ddd6c4" stroke-width="1.5" rx="8"/>')

# header
parts.append(txt(40, 50, "시급지기 WageKeeper — system architecture", 27, "#0f3d2e", 900))
parts.append(txt(40, 72, "One static page inside one browser tab: no server, no API key, no network request after load. What you paste never leaves the tab.", 13, "#5c6b63"))
parts.append(box(858, 26, 308, 38, "#0f3d2e", "#0f3d2e", 999))
parts.append(txt(1012, 50, "● 100% client-side · 0 network calls", 12.5, "#fbf1d3", 700, SANS, "middle"))

# browser container
parts.append(box(30, 92, 1140, 592, "#fffdf7", "#cfc7b4", 18, sw=2))
parts.append(txt(50, 116, "BROWSER TAB — GitHub Pages static site (index.html + style.css + src/*.js)", 11.5, "#5c6b63", 800, SANS, "start", 1.2))

# ---- Row A: inputs
parts.append(box(50, 130, 548, 70, "#eef7f1", "#b9d8c5", 12))
parts.append(txt(66, 155, "① Paste documents", 15, "#0f3d2e", 800))
parts.append(txt(66, 176, "employment contract (optional) + payslip (required) — Korean text, any layout", 12, "#4a5a52"))
parts.append(box(610, 130, 300, 70, "#eef7f1", "#b9d8c5", 12))
parts.append(txt(626, 155, "② Parser  src/parser.js", 15, "#0f3d2e", 800))
parts.append(txt(626, 176, "tolerant regex → hourly, hours, 5+, probation,", 11.5, "#4a5a52"))
parts.append(txt(626, 191, "pay items, deductions, holiday status", 11.5, "#4a5a52"))
parts.append(box(922, 130, 228, 70, "#eef7f1", "#b9d8c5", 12))
parts.append(txt(938, 155, "③ 4 synthetic samples", 15, "#0f3d2e", 800))
parts.append(txt(938, 176, "src/samples.js — fictional", 11.5, "#4a5a52"))
parts.append(txt(938, 191, "night · café · logistics · clean", 11.5, "#4a5a52"))

parts.append(arrow(324, 200, 324, 222))
parts.append(arrow(760, 200, 760, 222))
parts.append(arrow(1036, 200, 1036, 222))

# ---- Row B: rule book
parts.append(box(50, 224, 1100, 274, "#f3fbf6", "#b9d8c5", 14))
parts.append(txt(66, 247, "④ RULE BOOK — src/rules.js  (pure functions, no dependencies, no clock, no network)", 13, "#0f3d2e", 800, SANS, "start", .6))

# box 1 minimum wage
parts.append(box(64, 260, 250, 108, "#fffdf7", "#d6e7dc", 10, sw=1.2))
parts.append(txt(78, 282, "Minimum wage (고용노동부 고시)", 12.5, "#0f3d2e", 800))
parts.append(txt(78, 302, "2024  ₩9,860   ·   2025  ₩10,030", 12, "#33423a", 500, MONO))
parts.append(txt(78, 320, "2026  ₩10,320  ·   2027  ₩10,700", 12, "#33423a", 500, MONO))
parts.append(txt(78, 342, "Probation 90% gate: 12-month contract,", 11, "#5c6b63"))
parts.append(txt(78, 357, "≤3 months, not simple labour (art. 5②)"))

# box 2 pay engine
parts.append(box(326, 260, 300, 108, "#fffdf7", "#d6e7dc", 10, sw=1.2))
parts.append(txt(340, 282, "computeChecks()", 12.5, "#0f3d2e", 800))
parts.append(txt(340, 302, "base = rate × (month + OT + holiday)", 11.5, "#33423a"))
parts.append(txt(340, 320, "holiday = (W÷40)×8 × weeks  (W ≥ 15, 개근)", 11.5, "#33423a"))
parts.append(txt(340, 338, "OT · night · holiday premiums (5+ staff only)", 11.5, "#33423a"))
parts.append(txt(340, 356, "‘holiday included’ rate → ÷ 1.2 check", 11.5, "#33423a"))

# box 3 clause scanner
parts.append(box(638, 260, 252, 108, "#fffdf7", "#d6e7dc", 10, sw=1.2))
parts.append(txt(652, 282, "Clause scanner — 16 rules", 12.5, "#0f3d2e", 800))
parts.append(txt(652, 302, "holiday-included · late fines · forfeit", 11.5, "#33423a"))
parts.append(txt(652, 320, "inclusive wage · no premiums · no annual", 11.5, "#33423a"))
parts.append(txt(652, 338, "4 insurances · uniform fees · deposits", 11.5, "#33423a"))
parts.append(txt(652, 356, "each with quote + article + ask", 11.5, "#33423a"))

# box 4 deductions / extras
parts.append(box(902, 260, 234, 108, "#fffdf7", "#d6e7dc", 10, sw=1.2))
parts.append(txt(916, 282, "Deductions & duties", 12.5, "#0f3d2e", 800))
parts.append(txt(916, 302, "statutory vs review (art. 43①, 95)", 11.5, "#33423a"))
parts.append(txt(916, 320, "written contract art. 17", 11.5, "#33423a"))
parts.append(txt(916, 338, "pay statement art. 48②", 11.5, "#33423a"))
parts.append(txt(916, 356, "annual art. 60 · severance act art. 4", 11.5, "#33423a"))

# statute strip
parts.append(box(64, 378, 1072, 48, "#fffaf0", "#ecd49b", 10, sw=1.2))
parts.append(txt(78, 398, "STATUTE RECEIPTS (as of Dec 2026)", 10.5, "#9a6100", 800, SANS, "start", .8))
parts.append(txt(78, 416, "Minimum Wage Act art. 5②·6③·28 · Labour Standards Act art. 11①·17·20·43①·48②·54·55①·56·60·95 · Retirement Benefits Act art. 4 · Enforcement Decree art. 3·30", 11.3, "#5c6b63"))

parts.append(arrow(600, 495, 600, 520))
parts.append(arrow(240, 495, 240, 520))
parts.append(arrow(960, 495, 960, 520))

# ---- Row C: rendered outputs & actions
parts.append(box(50, 522, 360, 140, "#fdf6e3", "#e6d19a", 12))
parts.append(txt(66, 546, "⑤ Result — src/app.js", 15, "#0f3d2e", 800))
parts.append(txt(66, 568, "Verdict card + 6 KPI cards", 12, "#33423a"))
parts.append(txt(66, 586, "Breakdown table with arithmetic trace", 12, "#33423a"))
parts.append(txt(66, 604, "Findings with highlighted clause quote", 12, "#33423a"))
parts.append(txt(66, 622, "Deduction review · missing duties", 12, "#33423a"))
parts.append(txt(66, 644, "instantly recalculates on any edit", 11.5, "#9a6100", 700))

parts.append(box(424, 522, 360, 140, "#fdf6e3", "#e6d19a", 12))
parts.append(txt(440, 546, "⑥ Act — letters & steps", 15, "#0f3d2e", 800))
parts.append(txt(440, 568, "Polite message to the employer", 12, "#33423a"))
parts.append(txt(440, 586, "Labour-office complaint draft (.txt)", 12, "#33423a"))
parts.append(txt(440, 604, "Evidence checklist · 5 steps", 12, "#33423a"))
parts.append(txt(440, 622, "1350 · labor.moel.go.kr · minwon", 12, "#33423a"))
parts.append(txt(440, 644, "copy · print / PDF · download", 11.5, "#9a6100", 700))

parts.append(box(798, 522, 352, 140, "#fdf6e3", "#e6d19a", 12))
parts.append(txt(814, 546, "⑦ Bilingual & private", 15, "#0f3d2e", 800))
parts.append(txt(814, 568, "한국어 / English toggle (i18n.js)", 12, "#33423a"))
parts.append(txt(814, 586, "evidence ticks in localStorage only", 12, "#33423a"))
parts.append(txt(814, 604, "no cookies, no analytics, no fonts CDN", 12, "#33423a"))
parts.append(txt(814, 622, "offline after first load", 12, "#33423a"))
parts.append(txt(814, 644, "print stylesheet hides inputs", 11.5, "#9a6100", 700))

# verification strip
parts.append(box(30, 702, 1140, 66, "#eef7f1", "#b9d8c5", 12, sw=1.2))
parts.append(txt(48, 726, "VERIFICATION — tools/check.py (headless Chromium via Playwright)", 12.5, "#0f3d2e", 800))
parts.append(txt(48, 748, "85 checks · 4 samples exact amounts · year / 5-staff / attendance / rate edits · EN mode · payslip-only · copy / download / print · 390 px mobile · 0 console errors · 0 external requests", 11.3, "#5c6b63"))

parts.append('</svg>')

svg = "\n".join(parts)
os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
svg_path = os.path.join(ROOT, "docs", "architecture.svg")
with open(svg_path, "w", encoding="utf-8") as f:
    f.write(svg)

from playwright.sync_api import sync_playwright  # noqa: E402
with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    pg.set_content(f'<html><body style="margin:0;background:#f8f5ec">{svg}</body></html>')
    pg.wait_for_timeout(400)
    png_path = os.path.join(ROOT, "docs", "architecture.png")
    pg.screenshot(path=png_path)
    b.close()

print("wrote", svg_path, os.path.getsize(svg_path) // 1024, "KB and", png_path, os.path.getsize(png_path) // 1024, "KB")
