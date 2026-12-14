"""M5: compare immutable v23 and modular export in the same Chromium environment.

No external fonts, fresh isolated contexts, reduced motion. Keep this migration
test independently runnable; it is not a permanent pixel lock on future designs.
"""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import hashlib
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "parity"
OUT.mkdir(parents=True, exist_ok=True)
CASES = [
    (1440, "fa", "light", "product-ember", "signal", True),
    (1440, "en", "dark", "product-iris", "diffraction", False),
    (768, "fa", "dark", "product-citron", "open", False),
    (390, "en", "light", "product-mono", "index", True),
]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def capture(browser, url, case):
    width, language, theme, palette, hero, full = case
    ctx = browser.new_context(viewport={"width": width, "height": 900},
                              reduced_motion="reduce", device_scale_factor=1)
    try:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.route("https://fonts.googleapis.com/**", lambda r: r.abort())
        page.route("https://fonts.gstatic.com/**", lambda r: r.abort())
        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.locator("#v22Hero").wait_for(state="attached")
        page.evaluate("""([l,t,id,h])=>{
            setLanguage(l);setTheme(t);select(palettes.find(p=>p.id===id));
            const picker=document.querySelector('#v22Hero');
            picker.value=h;picker.dispatchEvent(new Event('change',{bubbles:true}));
        }""", [language, theme, palette, hero])
        # Wait for asynchronous decoded maps and font fallback to settle.
        page.wait_for_function("()=>signalMap!==null && signalImage.complete && v13Maps.every(Boolean)")
        page.evaluate("()=>document.fonts.ready")
        page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
        page.wait_for_timeout(300)
        snapshot = page.evaluate("""()=>({
            title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,
            width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
            hero:document.querySelector('#home').dataset.hero,
            tokens:{...applied},
            sections:['home','services','work','studio','approach','pricing','insights','contact'].map(id=>{
                const e=document.getElementById(id),r=e.getBoundingClientRect();
                return {id,y:Math.round(r.top+scrollY),height:Math.round(r.height),
                    heading:e.querySelector('h1,h2')?.textContent.trim(),
                    controls:e.querySelectorAll('button,a,input,select,textarea').length};
            })
        })""")
        shots = {"hero": page.screenshot(animations="disabled")}
        if full:
            shots["full"] = page.screenshot(full_page=True, animations="disabled")
        assert not errors, (url, errors)
        return snapshot, shots
    finally:
        ctx.close()

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    report = []
    try:
        with sync_playwright() as p:
            opts = {"headless": True, "args": ["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):
                opts["executable_path"] = os.environ["CHROMIUM_PATH"]
            browser = p.chromium.launch(**opts)
            try:
                for case in CASES:
                    name = "-".join(map(str, case[:-1]))
                    baseline, before = capture(browser, origin + "/archive/versions/v23.html", case)
                    active, after = capture(browser, origin + "/index.html", case)
                    equal = baseline == active
                    shots = {key: {"equal": before[key] == after[key],
                                   "baseline_sha256": digest(before[key]),
                                   "active_sha256": digest(after[key])} for key in before}
                    if not equal or not all(x["equal"] for x in shots.values()):
                        for key in before:
                            (OUT / f"{name}-{key}-baseline.png").write_bytes(before[key])
                            (OUT / f"{name}-{key}-active.png").write_bytes(after[key])
                    report.append({"case": name, "snapshot_equal": equal, "screenshots": shots,
                                   "baseline": baseline, "active": active})
                    print(name, "DOM/tokens", equal, "screenshots", {k:v["equal"] for k,v in shots.items()}, flush=True)
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
        (OUT / "report.json").write_text(json.dumps({"external_fonts_blocked": True,
            "reduced_motion": True, "cases": report}, ensure_ascii=False, indent=2), encoding="utf-8")
    assert len(report) == len(CASES) and all(r["snapshot_equal"] and all(x["equal"] for x in r["screenshots"].values()) for r in report), "Parity differs; inspect test-results/parity"
    print("PASS: v23 and modular export match in four configurations (six screenshot comparisons).")

if __name__ == "__main__":
    main()
