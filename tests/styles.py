"""Review-only style specimen: shared tokens, independent controls, fallbacks and behavior."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from itertools import product
import json, os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"styles"
CAT=json.loads((ROOT/"foundations"/"style-research.json").read_text(encoding="utf-8"))
RECIPES=json.loads((ROOT/"foundations"/"styles"/"recipes.json").read_text(encoding="utf-8"))
PALETTES=("product-ember","product-citron","product-iris","product-mono")
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    assert len(CAT["shapeProfiles"])==8
    assert {r["id"] for r in RECIPES["recipes"]}=={r["id"] for r in CAT["styles"] if r["batch"]<=2}
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/foundations/styles/"
    report={"recipes":[],"shapes":[],"extra":[]}
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
            page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
            try:
                page.goto(url)
                expect(page.locator("html")).to_have_attribute("data-ready","true")
                expect(page.locator("#palette option")).to_have_count(96)
                expect(page.locator("#style option")).to_have_count(14)
                page.evaluate("localStorage.setItem('style-sentinel','unchanged')")
                storage=page.evaluate("JSON.stringify(localStorage)")
                def choose(key,value):page.locator("#"+key).select_option(value)
                def fits():
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),page.evaluate("""()=>({width:innerWidth,actual:document.documentElement.scrollWidth,
                    offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).slice(0,8).map(e=>({tag:e.tagName,cls:String(e.className),right:e.getBoundingClientRect().right}))})""")
                def evidence():
                    ev=page.evaluate("window.styleEvidence")
                    for k in ("active","reference"):
                        if ev[k]:
                            assert all(v["r"]>=v.get("target",4.5) for v in ev[k]["pairs"]),(ev["state"],k,ev[k]["pairs"])
                    assert page.evaluate("""()=>Object.entries(styleEvidence.active.vars).every(([k,v])=>document.querySelector('[data-slot=active] .specimen').style.getPropertyValue(k)===v)""")
                    fits();return ev
                for r in RECIPES["recipes"]:
                    choose("style",r["id"])
                    for pal,theme in product(PALETTES,("light","dark")):
                        choose("palette",pal);choose("theme",theme)
                        ev=evidence()
                        assert ev["state"]["shape"]==r["shape"]
                        report["recipes"].append({"style":r["id"],"palette":pal,"theme":theme,"minimum":min(x["r"] for x in ev["active"]["pairs"])})
                    print("STYLE:",r["id"],"8 reference states",flush=True)
                page.locator("#reset-all").click()
                choose("style","editorial");choose("border","bold");choose("elevation","hard")
                panel=page.locator('[data-slot=active] .panel').first
                assert panel.evaluate("el=>getComputedStyle(el).borderLeftWidth")=="3px"
                assert panel.evaluate("el=>getComputedStyle(el).boxShadow")!="none"
                choose("style","glass")
                for w in (320,390,768,1024,1440,1920):
                    page.set_viewport_size({"width":w,"height":900})
                    choose("language","fa" if w<=768 else "en")
                    for s in CAT["shapeProfiles"]:
                        choose("shape",s["id"])
                        ev=evidence()
                        for k,v in s["radiiPx"].items():assert ev["active"]["rad"][k]==v
                        report["shapes"].append({"width":w,"shape":s["id"],"language":ev["state"]["language"]})
                page.set_viewport_size({"width":320,"height":900})
                choose("compare","neobrutal");choose("layout","centered");choose("language","fa");choose("type","editorial")
                page.locator(".radius-controls summary").click()
                page.locator("#radius-card").fill("0");page.locator("#radius-card").press("Tab")
                page.locator("#radius-control").fill("9999");page.locator("#radius-control").press("Tab")
                choose("transparency","opaque")
                ev=evidence()
                assert not ev["active"]["transparent"] and ev["active"]["glass"]
                assert ev["active"]["rad"]["card"]==0 and ev["active"]["rad"]["control"]==9999
                assert ev["reference"]["rad"]["card"]==0
                expect(page.locator(".specimen")).to_have_count(2)
                expect(page.locator('[data-slot=active] .specimen')).to_have_attribute("dir","rtl")
                assert ev["state"]["layout"]=="centered"
                page.reload();expect(page.locator("html")).to_have_attribute("data-ready","true")
                assert evidence()["active"]["rad"]["control"]==9999
                # Changing recipe preserves palette, type and composition; resets only its own style dimensions.
                choose("palette","product-iris");choose("style","material3")
                ev=evidence()
                assert ev["state"]["palette"]=="product-iris" and ev["state"]["type"]=="editorial" and ev["state"]["layout"]=="centered"
                assert ev["state"]["radii"]=={}
                choose("style","glass");choose("transparency","auto")
                # Browser capability and explicit fallback (also simulate forced colors).
                ev=evidence()
                expected=page.evaluate("CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)')")
                assert ev["active"]["transparent"]==expected
                page.emulate_media(forced_colors="active")
                expect(page.locator('[data-slot=active] .specimen')).to_have_attribute("data-transparent","false")
                page.emulate_media(forced_colors="none")
                choose("compare","none");choose("layout","list")
                active=page.locator('[data-slot=active]')
                active.locator('[data-tab=scope]').click()
                expect(active.locator('[data-tab=scope]')).to_have_attribute("aria-pressed","true")
                active.locator(".selection-toggle").click()
                expect(active.locator(".selection-toggle")).to_have_attribute("aria-pressed","false")
                active.locator(".form-panel button").click()
                expect(active.locator("input")).to_have_attribute("aria-invalid","true")
                expect(active.locator("input")).to_be_focused()
                active.locator("input").fill("Sample")
                active.locator(".form-panel button").click()
                expect(active.locator("input")).to_have_attribute("aria-invalid","false")
                active.locator(".open-dialog").click()
                expect(active.locator("dialog")).to_be_visible()
                page.keyboard.press("Escape")
                expect(active.locator("dialog")).to_be_hidden()
                expect(active.locator(".open-dialog")).to_be_focused()
                for mode,tone in product(("full","mono"),("quiet","balanced","bold")):
                    choose("mode",mode);choose("tone",tone)
                    report["extra"].append(evidence()["state"])
                page.locator("#reset-style").click()
                assert evidence()["state"]["layout"]=="list"
                # Advanced treatments: material geometry remains independently overrideable,
                # and optical effects must disappear in opaque/unsupported mode.
                page.set_viewport_size({"width":390,"height":900})
                for style in ("liquid-glass","neumorph","clay","skeuomorphic","luxury","carbon"):
                    choose("style",style);choose("shape","square");ev=evidence()
                    assert ev["active"]["rad"]["card"]==0
                    panel=page.locator('[data-slot=active] .panel').first
                    if style=="liquid-glass":
                        choose("transparency","opaque");ev=evidence()
                        assert not ev["active"]["transparent"]
                        assert panel.evaluate("el=>getComputedStyle(el).backdropFilter")=="none"
                        choose("transparency","auto")
                        # Explicitly exercise unsupported capability path in resolver.
                        assert page.evaluate("""()=>!StyleEngine.resolve(styleEvidence.state,profile(styleEvidence.state.shape),
                            {backdrop:false,squircle:false,bevel:false,reducedTransparency:false,forcedColors:false}).transparent""")
                    if style=="neumorph":
                        assert panel.evaluate("el=>getComputedStyle(el).boxShadow")!="none"
                        choose("elevation","none")
                        assert panel.evaluate("el=>getComputedStyle(el).boxShadow")=="none"
                    if style in ("clay","skeuomorphic"):
                        assert "gradient" in panel.evaluate("el=>getComputedStyle(el).backgroundImage")
                    choose("surface","flat")
                    assert panel.evaluate("el=>getComputedStyle(el).backgroundImage")=="none"
                    evidence()
                assert page.evaluate("JSON.stringify(localStorage)")==storage
                assert not errors,errors
                page.locator("#reset-all").click()
                page.set_viewport_size({"width":1440,"height":900})
                choose("compare","neobrutal");choose("style","glass")
                page.screenshot(path=str(OUT/"glass-vs-brutal.png"),full_page=True)
                for style in ("minimal","editorial","material3","fluent2","apple-hig","liquid-glass","neumorph","clay","skeuomorphic","luxury","carbon"):
                    choose("style",style);page.screenshot(path=str(OUT/(style+".png")),full_page=True)
                assert len(report["recipes"])==112 and len(report["shapes"])==48 and len(report["extra"])==6
                print("PASS: style lab 112 recipe/palette/theme states, 48 shape/width states, six distribution/presence combinations, independent overrides, comparison, fallback, RTL, interactions and storage isolation.")
            except Exception:
                page.screenshot(path=str(OUT/"failure.png"),full_page=True)
                raise
            finally:
                browser.close()
    finally:
        server.shutdown();server.server_close()
        (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":main()
