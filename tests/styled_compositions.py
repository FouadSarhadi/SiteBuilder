"""Opt-in S5 integration regression. Neutral layout and production remain independent."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlencode, urlsplit, parse_qs
import argparse,json,os
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"styled-compositions"
CAT=json.loads((ROOT/"wireframes"/"catalog.json").read_text(encoding="utf-8"))
RECIPES=json.loads((ROOT/"foundations"/"styles"/"recipes.json").read_text(encoding="utf-8"))["recipes"]
PILOTS={"baseline":"material3","centered":"luxury","editorial":"neobrutal","cinematic":"liquid-glass","graphic":"clay"}
WIDTHS=(320,390,768,1024,1440,1920)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def main():
    parser=argparse.ArgumentParser();parser.add_argument("--axe",action="store_true");args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    if args.axe:
        from axe_audit import AXE,scan
        if not AXE.is_file():raise SystemExit("Missing pinned axe-core; see tests/README.md")
    report=[];audits=[]
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/";url=base+"wireframes/compose/"
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            errors=[];requests=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("request",lambda r:requests.append(r.url))
            page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
            page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
            def open_preview(params,width):
                page.set_viewport_size({"width":width,"height":900})
                page.goto(url+"?"+urlencode(params),wait_until="domcontentloaded")
                expect(page.locator("html")).to_have_attribute("data-composition-ready","true")
                expect(page.locator("html")).to_have_attribute("data-style-ready","true")
                expect(page.locator("html")).to_have_attribute("dir","rtl" if params.get("lang")=="fa" else "ltr")
                assert page.locator("[data-region]:visible").count()==10
                ev=page.evaluate("window.styledCompositionEvidence")
                assert ev["state"]["style"]==params["style"]
                assert ev["language"]==params.get("lang","en")
                assert all(x["r"]>=x.get("target",4.5) for x in ev["resolved"]["pairs"]),(params,ev["resolved"]["pairs"])
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(params,width,page.evaluate("""()=>({actual:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).slice(0,10).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right)}))})"""))
                assert page.evaluate("""()=>[...document.querySelectorAll('main.shell *')].filter(e=>getComputedStyle(e).backdropFilter!=='none').length<=1""")
                assert not errors,errors
                return ev
            try:
                if args.axe:
                    for preset,style in PILOTS.items():
                        for width,lang,theme in ((1440,"en","light"),(390,"fa","dark")):
                            params={"preset":preset,"style":style,"lang":lang,"theme":theme,"notes":"0","palette":"product-iris"}
                            open_preview(params,width);page.add_script_tag(path=str(AXE))
                            scan(page,f"{preset}-{style}-{width}-{lang}",audits)
                    print("STYLED AXE SUMMARY:",json.dumps({"cases":len(audits),"violationRules":sorted({v["id"] for a in audits for v in a["violations"]}),"violationOccurrences":sum(len(v["nodes"]) for a in audits for v in a["violations"]),"incompleteRules":sorted({v["id"] for a in audits for v in a["incomplete"]})}),flush=True)
                else:
                    page.goto(url+"?preset=centered")
                    expect(page.locator("html")).to_have_attribute("data-composition-ready","true")
                    assert not page.locator(".styled-preview").count()
                    assert not any("/src/presets/" in r or "style-bridge.js" in r or "fonts.googleapis.com" in r for r in requests)
                    assert not page.locator("svg[data-study]").count()
                    assert not any("art-direction.js" in r for r in requests)
                    assert not any("sample-content.js" in r for r in requests)
                    expect(page.locator("#home h1")).to_have_text("Design for clarity. Search for growth.")
                    page.evaluate("localStorage.setItem('styled-review-sentinel','unchanged')")
                    storage=page.evaluate("JSON.stringify(localStorage)")
                    for recipe in RECIPES:
                        for width,lang,preset,theme,palette in ((1440,"en","centered","light","product-ember"),(390,"fa","editorial","dark","product-iris")):
                            params={"style":recipe["id"],"preset":preset,"lang":lang,"theme":theme,"palette":palette,"notes":"0"}
                            ev=open_preview(params,width)
                            expected=next(p["choices"] for p in CAT["presets"] if p["id"]==preset)
                            assert ev["selection"]==expected
                            report.append({**params,"width":width,"kind":"recipe"})
                    for preset,style in PILOTS.items():
                        for w in WIDTHS:
                            for lang in ("en","fa"):
                                params={"preset":preset,"style":style,"lang":lang,"theme":"dark" if lang=="fa" else "light","notes":"0","palette":"product-citron" if preset=="graphic" else "product-iris"}
                                open_preview(params,w)
                                report.append({**params,"width":w,"kind":"pilot","height":page.evaluate("document.documentElement.scrollHeight")})
                                if (w,lang) in ((1440,"en"),(390,"fa")):
                                    page.locator("main.shell").screenshot(path=str(OUT/f"{preset}-{style}-{w}-{lang}.png"),animations="disabled")
                        print("STYLED PRESET:",preset,style,"12 states",flush=True)
                    # Distinct default studies, and a deliberately image-free manifesto.
                    variants={"split":"brandSystem","centered":"responsiveStudy","immersive":"materialStudy","asymmetric":"searchConsole","manifesto":None}
                    for variant,study in variants.items():
                        for width,lang in ((1440,"en"),(390,"fa")):
                            open_preview({"style":"minimal","home":variant,"lang":lang,"notes":"0","theme":"light" if lang=="en" else "dark"},width)
                            hero=page.locator("#home .hero-art")
                            expect(page.locator("#home h1")).to_have_text("Websites built to be found." if lang=="en" else "وب‌سایت‌هایی برای دیده‌شدن.")
                            expect(page.locator("#contact .sample-only")).to_contain_text("no message is sent" if lang=="en" else "پیامی ارسال نمی‌شود")
                            for region,keys in (("work",("formaDetail","orbitDetail","apertureDetail")),("insights",("searchNote","designNote","growthNote"))):
                                bodies=[page.locator(f'#{region} p[data-copy="{key}"]').text_content() for key in keys]
                                assert len(set(bodies))==3 and all(bodies)
                            expect(page.locator("#stage-text")).to_contain_text("Deliverable:" if lang=="en" else "خروجی:")
                            if study:
                                expect(hero.locator('svg[data-study="'+study+'"]')).to_be_visible()
                                assert hero.get_attribute("aria-label")
                                assert page.locator("#home h1").evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")<=61
                            else:
                                expect(hero).not_to_be_visible()
                                assert page.locator("#home h1").evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")<=84
                            expect(page.locator('#work svg[data-study="brandSystem"]')).to_be_visible()
                            expect(page.locator('#approach svg[data-study="processMap"]')).to_be_visible()
                            page.locator("#home").screenshot(path=str(OUT/f"hero-{variant}-{width}-{lang}.png"),animations="disabled")
                    print("CREATIVE ART: five hero treatments at desktop EN and mobile FA; shared semantic studies and bounded headings",flush=True)
                    params={"preset":"cinematic","style":"liquid-glass","lang":"fa","theme":"dark","home":"centered","work":"index","enType":"graphic","faType":"literary","shape":"square","r-control":"9999","transparency":"opaque"}
                    ev=open_preview(params,390)
                    assert ev["selection"]["home"]=="centered" and ev["selection"]["work"]=="index"
                    assert ev["resolved"]["rad"]["control"]==9999 and ev["resolved"]["rad"]["card"]==0
                    assert not ev["resolved"]["transparent"]
                    page.locator("#sp-style").select_option("neobrutal")
                    ev=page.evaluate("window.styledCompositionEvidence")
                    assert ev["selection"]["home"]=="centered" and ev["state"]["faType"]=="literary" and ev["state"]["enType"]=="graphic"
                    assert ev["state"]["radii"]=={}
                    page.locator("#sp-palette").select_option("product-mono")
                    page.locator("#sp-shape").select_option("soft")
                    page.reload();expect(page.locator("html")).to_have_attribute("data-style-ready","true")
                    ev=page.evaluate("window.styledCompositionEvidence")
                    assert ev["state"]["palette"]=="product-mono" and ev["state"]["shape"]=="soft"
                    page.locator("#language").select_option("en")
                    assert page.evaluate("window.styledCompositionEvidence.language")=="en"
                    assert "Space Grotesk" in page.locator("h1").evaluate("e=>getComputedStyle(e).fontFamily")
                    page.locator("#language").select_option("fa")
                    page.locator(".showcase-button").nth(1).click()
                    expect(page.locator(".service:visible")).to_have_count(1)
                    page.locator(".case-choice").nth(2).click()
                    expect(page.locator(".case-choice").nth(2)).to_have_attribute("aria-pressed","true")
                    expect(page.locator(".case-preview strong")).to_have_text("اپرچر — فرم و متریال")
                    page.locator("#language").select_option("en")
                    expect(page.locator(".case-preview strong")).to_have_text("Aperture — form and material")
                    page.locator("#language").select_option("fa")
                    expect(page.locator(".case-preview strong")).to_have_text("اپرچر — فرم و متریال")
                    page.locator("#step-0").focus();page.keyboard.press("ArrowLeft")
                    expect(page.locator("#step-1")).to_have_attribute("aria-selected","true")
                    page.locator(".style-detail summary").nth(1).click()
                    page.locator("#sp-region-home").select_option("manifesto")
                    expect(page.locator("html")).to_have_attribute("data-style-ready","true")
                    expect(page.locator("#home")).to_have_attribute("data-variant","manifesto")
                    assert page.evaluate("window.styledCompositionEvidence.state.style")=="neobrutal"
                    page.locator("#sp-neutral").click()
                    expect(page.locator("html")).to_have_attribute("data-composition-ready","true")
                    assert not page.locator(".styled-preview").count()
                    expect(page.locator("#home")).to_have_attribute("data-variant","manifesto")
                    assert page.evaluate("JSON.stringify(localStorage)")==storage
                    page.goto(base+"foundations/styles/?style=glass&language=fa&type=editorial")
                    expect(page.locator("html")).to_have_attribute("data-ready","true")
                    href=page.locator("#full-composition").get_attribute("href")
                    q=parse_qs(urlsplit(href).query)
                    assert q["style"]==["glass"] and q["faType"]==["editorial"] and q["lang"]==["fa"]
                    assert len(report)==88,len(report)
                    print("PASS: 88 styled composition states, independent style/shape/type/layout/URL choices, neutral return, shared interactions and storage isolation.",flush=True)
            except Exception:
                page.screenshot(path=str(OUT/("axe-failure.png" if args.axe else "failure.png")),full_page=True)
                raise
            finally:
                browser.close()
    finally:
        server.shutdown();server.server_close()
        (OUT/("axe.json" if args.axe else "metrics.json")).write_text(json.dumps(audits if args.axe else report,ensure_ascii=False,indent=2),encoding="utf-8")
if __name__=="__main__":main()
