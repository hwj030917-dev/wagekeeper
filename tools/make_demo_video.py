"""Record the 2+ minute demo video for WageKeeper (screen recording + narration).

Produces docs/demo/wagekeeper-demo.mp4 (1280x720, H.264/AAC) and keeps the raw
webm under docs/demo/_raw (gitignored). Narration audio is docs/demo/narration.mp3
(generated separately with the `speech` command from docs/demo/narration.txt).

    python3 tools/make_demo_video.py
"""
import os
import subprocess
import sys
import time

os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.sysroot/usr/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEMO = os.path.join(ROOT, "docs", "demo")
RAW = os.path.join(DEMO, "_raw")
PORT = 8776
BASE = f"http://127.0.0.1:{PORT}/"
NARRATION = os.path.join(DEMO, "narration.mp3")
OUT = os.path.join(DEMO, "wagekeeper-demo.mp4")
TOTAL = 142.0  # seconds of video (narration 126 s + intro/outro hold)

CURSOR_JS = r"""
(() => {
  const make = () => {
    if (document.getElementById('__demo_cursor')) return;
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.style.cssText = 'position:fixed;z-index:2147483647;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(15,61,46,.9);border:3px solid #f4c542;box-shadow:0 0 0 5px rgba(244,197,66,.35);pointer-events:none;transition:transform .08s ease;';
    document.documentElement.appendChild(c);
    document.addEventListener('mousemove', (e) => {
      c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    }, true);
    document.addEventListener('mousedown', () => { c.style.background = 'rgba(179,38,30,.95)'; }, true);
    document.addEventListener('mouseup', () => { c.style.background = 'rgba(15,61,46,.9)'; }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', make); else make();
})();
"""


def main():
    os.makedirs(RAW, exist_ok=True)
    if not os.path.exists(NARRATION):
        sys.exit("missing narration: " + NARRATION)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    t0 = time.time()

    def at(t):
        d = t - (time.time() - t0)
        if d > 0:
            time.sleep(d)

    def smooth_scroll(pg, selector, offset=64):
        pg.evaluate(
            "(args) => { const el = document.querySelector(args.sel); if (el) window.scrollTo({top: el.getBoundingClientRect().top + window.pageYOffset - args.off, behavior: 'smooth'}); }",
            {"sel": selector, "off": offset})

    def wheel_down(pg, total, steps=6, pause=0.12):
        for _ in range(steps):
            pg.mouse.wheel(0, total / steps)
            time.sleep(pause)

    def click_center(pg, selector, move_first=True):
        box = pg.eval_on_selector(selector, "el => { const r = el.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; }")
        # make sure it is in the viewport first
        pg.eval_on_selector(selector, "el => el.scrollIntoView({block: 'center'})")
        time.sleep(0.35)
        box = pg.eval_on_selector(selector, "el => { const r = el.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; }")
        if move_first:
            pg.mouse.move(box["x"], box["y"], steps=18)
            time.sleep(0.45)
        pg.mouse.click(box["x"], box["y"])

    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(viewport={"width": 1280, "height": 720},
                                      record_video_dir=RAW,
                                      record_video_size={"width": 1280, "height": 720})
            ctx.add_init_script(CURSOR_JS)
            pg = ctx.new_page()
            pg.goto(BASE + "tools/demo-slides.html#intro")
            pg.mouse.move(640, 520)
            time.sleep(0.6)
            # 0-12s: intro slide
            at(11.5)

            # 12-36s: app hero
            pg.goto(BASE)
            pg.mouse.move(640, 360, steps=10)
            at(15.0)
            for i, sid in enumerate(["s1", "s2", "s3", "s4"]):
                b = pg.eval_on_selector(f'[data-sample="{sid}"]', "el => { const r = el.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; }")
                pg.mouse.move(b["x"], b["y"], steps=14)
                time.sleep(1.6)
            at(24.0)
            smooth_scroll(pg, "#step-input", 40)
            at(27.5)
            wheel_down(pg, 420, steps=5, pause=0.35)
            at(35.0)
            pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
            time.sleep(0.6)

            # 36-86s: sample 1 (night shift)
            click_center(pg, '[data-sample="s1"]')
            at(38.8)
            smooth_scroll(pg, "#step-result", 30)
            at(48.0)
            smooth_scroll(pg, "#breakdown", 70)
            at(52.0)
            wheel_down(pg, 300, steps=4, pause=0.5)
            at(58.5)
            smooth_scroll(pg, "#findings", 70)
            at(62.5)
            wheel_down(pg, 520, steps=6, pause=0.5)
            at(68.5)
            smooth_scroll(pg, "#step-act", 40)
            at(71.5)
            wheel_down(pg, 260, steps=4, pause=0.5)
            at(77.0)
            smooth_scroll(pg, "#act-evidence", 80)
            at(80.0)
            wheel_down(pg, 420, steps=5, pause=0.5)
            at(84.0)

            # 84-96s: sample 2 (café, holiday included)
            pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
            time.sleep(1.1)
            click_center(pg, '[data-sample="s2"]')
            at(87.2)
            smooth_scroll(pg, "#step-result", 30)
            at(90.8)
            smooth_scroll(pg, "#findings", 70)
            at(94.5)

            # 94.5-105s: sample 4 (clean case)
            pg.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
            time.sleep(1.1)
            click_center(pg, '[data-sample="s4"]')
            at(97.5)
            smooth_scroll(pg, "#step-result", 30)
            at(105.0)

            # 105-142s: build slide
            pg.goto(BASE + "tools/demo-slides.html#how")
            pg.mouse.move(640, 600)
            at(TOTAL - 0.6)

            ctx.close()  # closes video
            paths = []
            for f in os.listdir(RAW):
                if f.endswith(".webm"):
                    paths.append(os.path.join(RAW, f))
            video = max(paths, key=os.path.getmtime)
            browser.close()
    finally:
        srv.terminate()

    # mux narration (start at 1.2 s) with the recorded webm, pad to TOTAL
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", video,
        "-i", NARRATION,
        "-filter_complex",
        f"[0:v]fps=30,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#f8f5ec,tpad=stop_mode=clone:stop_duration=16,trim=duration={TOTAL},setpts=PTS-STARTPTS[v];"
        f"[1:a]adelay=1200|1200,apad=pad_dur=8,atrim=duration={TOTAL}[a]",
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest",
        OUT,
    ]
    subprocess.run(cmd, check=True)
    print("wrote", OUT, round(os.path.getsize(OUT) / 1024 / 1024, 1), "MB")


if __name__ == "__main__":
    main()
