"""Independent visual foundation review lab smoke and font diagnostics."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlencode
from itertools import product
import os,json
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"foundations"
CAT=json.loads((ROOT/"foundations"/"catalog.json").read_text(encoding="utf-8"))
PALETTES=("product-ember","product-citron","product-iris","product-mono")
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/foundations/"
    report={"colors":[],"types":[],"geometry":[],"fontEvidence":[]}
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
                page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(url)
                expect(page.locator("html")).to_have_attribute("data-ready","true")
                page.evaluate("localStorage.setItem('foundations-sentinel','unchanged')")
                before=page.evaluate("JSON.stringify(localStorage)")
                expect(page.locator("#palette option")).to_have_count(96)
                def choose(id,val):
                    page.locator("#"+id).select_option(val)
                def fits():
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),page.evaluate("({w:innerWidth,actual:document.documentElement.scrollWidth})")
                for palette,theme,mode,tone in product(PALETTES,("light","dark"),("full","mono"),("quiet","balanced","bold")):
                    for id,val in (("palette",palette),("theme",theme),("mode",mode),("tone",tone)):choose(id,val)
                    evidence=page.evaluate("window.foundationEvidence")
                    assert len(evidence["pairs"])==19
                    assert all(p["r"]>=4.5 for p in evidence["pairs"][:18]),evidence
                    assert page.evaluate("""()=>Object.entries(foundationEvidence.tokens).every(([k,v])=>document.getElementById('specimens').style.getPropertyValue(k)===v)""")
                    fits();report["colors"].append(evidence)
                page.locator("#reset").click()
                for width in (320,1440):
                    page.set_viewport_size({"width":width,"height":900})
                    for en,fa in product(CAT["typography"]["en"],CAT["typography"]["fa"]):
                        choose("en",en["id"]);choose("fa",fa["id"])
                        expect(page.locator("#en-name")).to_have_text(en["display"]+" / "+en["body"])
                        expect(page.locator("#fa-name")).to_have_text(fa["display"]+" / "+fa["body"])
                        assert page.locator("#en-sample .display").evaluate("el=>getComputedStyle(el).fontFamily").startswith('"'+en["display"]+'"') or page.locator("#en-sample .display").evaluate("el=>getComputedStyle(el).fontFamily").startswith(en["display"])
                        assert page.locator("#fa-sample .display").evaluate("el=>getComputedStyle(el).letterSpacing")=="normal"
                        fits();report["types"].append({"width":width,"en":en["id"],"fa":fa["id"]})
                for width in (320,390,768,1024,1440,1920):
                    page.set_viewport_size({"width":width,"height":900})
                    for key,choice in (("rhythm","exhibition"),("scale","expressive"),("material","soft")):choose(key,choice)
                    expect(page.locator(".grid-ruler span:visible")).to_have_count(4 if width<=700 else 8 if width<=1000 else 12)
                    fits();report["geometry"].append({"width":width,"height":page.evaluate("document.documentElement.scrollHeight")})
                choose("theme","dark");choose("palette","product-iris");choose("material","editorial")
                page.reload();expect(page.locator("html")).to_have_attribute("data-ready","true")
                expect(page.locator("#palette")).to_have_value("product-iris");expect(page.locator("#material")).to_have_value("editorial")
                page.locator("#motion").click();expect(page.locator("#motion-status")).to_have_text("Reduced motion: no animation.")
                expect(page.locator("#fonts-status")).to_have_attribute("data-checked","true")
                expect(page.locator("#fonts-status")).to_have_attribute("data-loaded","false")
                assert page.evaluate("JSON.stringify(localStorage)")==before
                assert not errors,errors
                page.screenshot(path=str(OUT/"desktop-fallback.png"),full_page=True)
                page.set_viewport_size({"width":390,"height":900});fits();page.screenshot(path=str(OUT/"mobile-fallback.png"),full_page=True)
                page.close()
                assert len(report["colors"])==48 and len(report["types"])==32 and len(report["geometry"])==6
                print("PASS: foundations 48 real-token states, 32 independent type combinations, six responsive grids, URL state, reduced motion and storage isolation.",flush=True)
                # Separate network-dependent evidence: no false pass if fonts fail.
                actual=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                failures=[]
                actual.on("requestfailed",lambda r:failures.append({"url":r.url,"failure":r.failure}))
                try:
                    actual.goto(url,wait_until="domcontentloaded",timeout=30000)
                    expect(actual.locator("html")).to_have_attribute("data-ready","true")
                    cdp=actual.context.new_cdp_session(actual);cdp.send("DOM.enable");cdp.send("CSS.enable")
                    for lang,types in CAT["typography"].items():
                        for t in types:
                            actual.locator("#"+lang).select_option(t["id"])
                            expect(actual.locator("#fonts-status")).to_have_attribute("data-checked","true",timeout=12000)
                            node=cdp.send("DOM.getDocument")["root"]["nodeId"]
                            glyphs=[]
                            for selector in (f"#{lang}-sample .display",f"#{lang}-sample .body-copy"):
                                id=cdp.send("DOM.querySelector",{"nodeId":node,"selector":selector})["nodeId"]
                                glyphs.append({"selector":selector,"fonts":cdp.send("CSS.getPlatformFontsForNode",{"nodeId":id})["fonts"]})
                            faces=[x for x in actual.evaluate("window.foundationFontEvidence") if x["lang"]==lang]
                            row={"language":lang,"system":t["id"],"faces":faces,"glyphs":glyphs,
                                 "loaded":len(faces)==2 and all(x["loaded"] for x in faces)}
                            report["fontEvidence"].append(row)
                            print("FOUNDATION FONT:",json.dumps({"language":lang,"system":t["id"],"loaded":row["loaded"],"glyphFamilies":[[f["familyName"] for f in g["fonts"]] for g in glyphs]}),flush=True)
                            actual.screenshot(path=str(OUT/f"font-{lang}-{t['id']}.png"))
                    cdp.detach()
                    report["fontStatus"]="loaded" if len(report["fontEvidence"])==8 and all(x["loaded"] for x in report["fontEvidence"]) else "fallback-or-unverified"
                except Exception as exc:
                    report["fontStatus"]="probe-error";report["fontError"]=str(exc)
                finally:
                    report["fontRequestFailures"]=failures
                    print("FOUNDATION FONTS:",report.get("fontStatus"),"systems",len(report["fontEvidence"]),flush=True)
                    actual.close()
            finally:
                browser.close()
    finally:
        server.shutdown();server.server_close()
        (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":
    main()
