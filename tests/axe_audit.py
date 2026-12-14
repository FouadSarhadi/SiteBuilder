"""Independent automated accessibility scan of real product views.

Install the pinned test-only axe-core package as documented in tests/README.md.
Findings are diagnostic baseline evidence, including violations and incomplete
checks. Missing tooling or a broken scan fails; findings are not a WCAG verdict.
"""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "audit"
AXE = Path(os.environ.get("AXE_JS", str(ROOT / "test-results" / "axe-deps" / "node_modules" / "axe-core" / "axe.min.js")))
VERSION = "4.11.1"
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
CASES = [(1440,"fa","light","product-ember"), (1440,"en","dark","product-iris"),
         (390,"fa","dark","product-mono"), (390,"en","light","product-citron")]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def scan(page,name,report):
    data = page.evaluate("""async tags=>{
        const result=await axe.run(document,{runOnly:{type:'tag',values:tags},
            resultTypes:['violations','incomplete','passes']});
        return {version:axe.version,passes:result.passes.length,
            violations:result.violations.map(r=>({id:r.id,impact:r.impact,description:r.description,
                help:r.help,helpUrl:r.helpUrl,nodes:r.nodes.map(n=>({target:n.target,html:n.html,
                impact:n.impact,failureSummary:n.failureSummary}))})),
            incomplete:result.incomplete.map(r=>({id:r.id,impact:r.impact,help:r.help,
                nodes:r.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary}))}))};
    }""", TAGS)
    assert data["version"] == VERSION, ("Unexpected axe version",data["version"])
    assert data["passes"] > 0, ("No completed checks",name)
    report.append({"case":name,**data})
    print("AXE CASE:",json.dumps({"case":name,"passedRules":data["passes"],
        "violations":[{"id":r["id"],"impact":r["impact"],"nodes":len(r["nodes"]),
                       "firstTarget":r["nodes"][0]["target"] if r["nodes"] else []}
                      for r in data["violations"]],
        "incompleteRules":[r["id"] for r in data["incomplete"]]}),flush=True)

def main():
    if not AXE.is_file():
        raise SystemExit("axe-core not installed. Follow tests/README.md; scan was NOT run.")
    OUT.mkdir(parents=True,exist_ok=True)
    report=[]
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                for width,language,theme,palette in CASES:
                    ctx=browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce")
                    page=ctx.new_page()
                    errors=[]
                    page.on("pageerror",lambda e:errors.append(str(e)))
                    page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
                    page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
                    page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="domcontentloaded")
                    page.locator("#v22Hero").wait_for(state="attached")
                    page.evaluate("""([l,t,id])=>{setLanguage(l);setTheme(t);select(PRESETS.find(p=>p.id===id))}""",[language,theme,palette])
                    page.wait_for_function("()=>signalMap!==null && signalImage.complete")
                    page.add_script_tag(path=str(AXE))
                    scan(page,f"page-{width}-{language}-{theme}-{palette}",report)
                    if width==1440 and language=="en":
                        page.locator("#studioBtn").click()
                        scan(page,"studio-panel",report)
                        for button,dialog in [("all","library"),("contrast","report"),("v13CompareBtn","v13Compare"),("v14IdentityBtn","v14Identity")]:
                            page.locator("#"+button).click()
                            expect(page.locator("#"+dialog)).to_be_visible()
                            scan(page,dialog,report)
                            page.keyboard.press("Escape")
                            expect(page.locator("#"+dialog)).to_be_hidden()
                    assert not errors,errors
                    ctx.close()
            finally:
                browser.close()
        assert len(report)==9, len(report)
        print("AXE SUMMARY:",json.dumps({"cases":len(report),
            "violationRules":sorted({r["id"] for case in report for r in case["violations"]}),
            "violationNodes":sum(len(r["nodes"]) for case in report for r in case["violations"]),
            "incompleteRules":sorted({r["id"] for case in report for r in case["incomplete"]}),
            "status":"scan-completed-review-findings"}),flush=True)
        # Confirmed baseline violations are now fixed; reject recurrences in these views.
        assert not any(case["violations"] for case in report), "Rendered accessibility violations; inspect audit/axe.json"
    finally:
        server.shutdown();server.server_close()
        (OUT/"axe.json").write_text(json.dumps({"version":VERSION,"externalFontsBlocked":True,
            "cases":report},ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":
    main()
