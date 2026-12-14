"""Independent rendered accessibility diagnostic and specimen evidence.

The existing production axe gate is unchanged. This scans the review-only
style lab with the same pinned axe-core; violations and incomplete checks
are recorded for triage, not described as compliance.
"""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlencode
import json, os
from playwright.sync_api import sync_playwright, expect
from axe_audit import AXE, VERSION, scan

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"styles"/"rendered"
RECIPES=json.loads((ROOT/"foundations"/"styles"/"recipes.json").read_text(encoding="utf-8"))["recipes"]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def main():
    if not AXE.is_file():
        raise SystemExit("Missing pinned axe-core. See tests/README.md.")
    OUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/foundations/styles/"
    report=[]; evidence=[]
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                for width,language,theme,palette in ((1440,"en","light","product-ember"),(390,"fa","dark","product-iris")):
                    page=browser.new_page(viewport={"width":width,"height":900},reduced_motion="reduce")
                    errors=[]
                    page.on("pageerror",lambda e:errors.append(str(e)))
                    page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
                    page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
                    page.goto(url+"?"+urlencode({"language":language,"theme":theme,"palette":palette}))
                    expect(page.locator("html")).to_have_attribute("data-ready","true")
                    page.add_script_tag(path=str(AXE))
                    for recipe in RECIPES:
                        style=recipe["id"]
                        page.locator("#style").select_option(style)
                        case=f"{style}-{width}-{language}-{theme}"
                        scan(page,case,report)
                        specimen=page.locator('[data-slot=active] .specimen')
                        specimen.screenshot(path=str(OUT/(case+".png")),animations="disabled")
                        data=specimen.evaluate("""el=>({width:Math.round(el.getBoundingClientRect().width),
                            panelCount:el.querySelectorAll('.panel').length,
                            blurCount:[...el.querySelectorAll('.panel')].filter(p=>getComputedStyle(p).backdropFilter!=='none').length,
                            panelBackground:getComputedStyle(el.querySelector('.panel')).background,
                            panelShadow:getComputedStyle(el.querySelector('.panel')).boxShadow,
                            horizontalOverflow:document.documentElement.scrollWidth-innerWidth})""")
                        assert data["horizontalOverflow"]<=1,(case,data)
                        evidence.append({"case":case,**data})
                    # Modal and validation feedback, including opaque optical fallback.
                    page.locator("#style").select_option("liquid-glass")
                    page.locator("#transparency").select_option("opaque")
                    active=page.locator('[data-slot=active]')
                    active.locator(".form-panel button").click()
                    expect(active.locator("input")).to_have_attribute("aria-invalid","true")
                    scan(page,f"invalid-opaque-{language}",report)
                    active.locator(".open-dialog").click()
                    expect(active.locator("dialog")).to_be_visible()
                    scan(page,f"dialog-opaque-{language}",report)
                    page.keyboard.press("Escape")
                    expect(active.locator(".open-dialog")).to_be_focused()
                    assert not errors,errors
                    page.close()
            finally:
                browser.close()
        assert len(report)==len(RECIPES)*2+4 and len(evidence)==len(RECIPES)*2
        summary={"cases":len(report),"violationRules":sorted({v["id"] for c in report for v in c["violations"]}),
                 "violationOccurrences":sum(len(v["nodes"]) for c in report for v in c["violations"]),
                 "incompleteRules":sorted({v["id"] for c in report for v in c["incomplete"]}),
                 "maximumBlurPanels":max(e["blurCount"] for e in evidence)}
        print("STYLE RENDERED SUMMARY:",json.dumps(summary),flush=True)
    finally:
        server.shutdown();server.server_close()
        (OUT/"report.json").write_text(json.dumps({"version":VERSION,"externalFontsBlocked":True,"cases":report,"specimens":evidence},ensure_ascii=False,indent=2),encoding="utf-8")
if __name__=="__main__":main()
