"""Phase 3: deterministic reference matrix, presence and targeted interaction audit.

No external fonts in this test; font_probe.py separately inspects actual web fonts.
Report diagnostic issues rather than treating every aesthetic observation as a blocker.
"""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from itertools import product
import json
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "audit"
OUT.mkdir(parents=True, exist_ok=True)
WIDTHS = (320, 390, 768, 1024, 1440, 1920)
PALETTES = ("product-ember", "product-citron", "product-iris", "product-mono")
HEROES = ("signal", "diffraction", "open", "index", "manifesto")
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

SNAPSHOT = """()=>({
    width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,
    height:document.documentElement.scrollHeight,lang,theme,mode,tone:v14Tone,palette:active.id,
    lowContrast:pairs(applied).filter(p=>p.r<4.5).map(p=>({name:p.name,ratio:+p.r.toFixed(3)})),
    minimumContrast:+Math.min(...pairs(applied).map(p=>p.r)).toFixed(3),
    emptyTranslations:[...document.querySelectorAll('[data-t]')].filter(e=>e.getClientRects().length&&!e.textContent.trim()).map(e=>e.dataset.t),
    sections:['home','services','work','studio','approach','pricing','insights','contact'].map(id=>{
        const e=document.getElementById(id),r=e.getBoundingClientRect(),s=getComputedStyle(e);
        return {id,top:Math.round(r.top+scrollY),height:Math.round(r.height),background:s.backgroundColor,
            heading:e.querySelector('h1,h2')?.textContent.trim(),
            controls:e.querySelectorAll('button,a,input,select,textarea,summary').length};
    })
})"""

def page_for(browser,url,width=1440,touch=False):
    ctx=browser.new_context(viewport={"width":width,"height":900},device_scale_factor=1,
                            reduced_motion="reduce",has_touch=touch,is_mobile=touch)
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
    page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
    page.goto(url,wait_until="domcontentloaded",timeout=30000)
    page.locator("#v22Hero").wait_for(state="attached")
    return ctx,page,errors

def matrix(browser,url,report):
    for width in WIDTHS:
        ctx,page,errors=page_for(browser,url,width)
        try:
            for language,theme,palette in product(("fa","en"),("light","dark"),PALETTES):
                page.evaluate("""([l,t,id])=>{setLanguage(l);setTheme(t);select(PRESETS.find(p=>p.id===id));}""",
                              [language,theme,palette])
                row=page.evaluate(SNAPSHOT)
                report["matrix"].append(row)
            assert not errors,errors
            print(f"Matrix {width}px: 16 states",flush=True)
        finally:
            ctx.close()

def presence(browser,url,report):
    ctx,page,errors=page_for(browser,url)
    try:
        # Measure the engine's role pairs for every reference palette/theme/mode/tone.
        report["tokenMatrix"]=page.evaluate("""(ids)=>{
            const results=[], previous=v14Tone;
            try{for(const id of ids)for(const t of ['light','dark'])for(const m of ['full','mono'])for(const tone of ['quiet','balanced','bold']){
                v14Tone=tone;const p=PRESETS.find(p=>p.id===id),computed=tokens(p,t,m),ps=pairs(computed);
                results.push({palette:id,theme:t,mode:m,tone,minimum:+Math.min(...ps.map(p=>p.r)).toFixed(3),
                  failures:ps.filter(p=>p.r<4.5).map(p=>({name:p.name,ratio:+p.r.toFixed(3)}))});
            }}finally{v14Tone=previous}
            return results;
        }""",list(PALETTES))
        # Test actual surfaces, not just source color values.
        for hero,theme,tone in product(HEROES,("light","dark"),("quiet","balanced","bold")):
            page.evaluate("""([h,t,p])=>{
                setTheme(t);v14SetTone(p);const picker=document.getElementById('v22Hero');
                if(picker.value!==h){picker.value=h;picker.dispatchEvent(new Event('change',{bubbles:true}))}
            }""",[hero,theme,tone])
            report["presence"].append(page.evaluate("""()=>({
                hero:document.getElementById('home').dataset.hero,theme,tone:v14Tone,
                backgrounds:Object.fromEntries(['#home','#studio','#services .sectionhead','#pricing .sectionhead','#insights .sectionhead','.studio-strip'].map(s=>[s,getComputedStyle(document.querySelector(s)).backgroundColor])),
                token:applied['--presence-surface']
            })"""))
        assert not errors,errors
    finally:
        ctx.close()

def accessible_names(page):
    # Chromium's actual accessibility tree; ignored nodes are excluded.
    session=page.context.new_cdp_session(page)
    try:
        nodes=session.send("Accessibility.getFullAXTree")["nodes"]
        return [{"role":n.get("role",{}).get("value"),"backendDOMNodeId":n.get("backendDOMNodeId")}
                for n in nodes if not n.get("ignored") and
                n.get("role",{}).get("value") in {"button","link","textbox","combobox","dialog","tab","checkbox","DisclosureTriangle"} and
                not n.get("name",{}).get("value","").strip()]
    finally:
        session.detach()

def interactions(browser,url,report):
    ctx,page,errors=page_for(browser,url,390,touch=True)
    try:
        el=page.locator
        # Touch navigation and Escape keyboard focus return.
        el("#mobileNav").tap()
        expect(el("#mobileLinks")).to_be_visible()
        el("#mobileLinks a").first.focus()
        page.keyboard.press("Escape")
        expect(el("#mobileNav")).to_be_focused()
        expect(el("#mobileLinks")).to_be_hidden()
        el("#studioBtn").tap()
        expect(el("#panel")).to_be_visible()
        el("#closePanel").focus()
        page.keyboard.press("Enter")
        expect(el("#panel")).to_be_hidden()
        expect(el("#studioBtn")).to_be_focused()
        report["unnamedControls"]["mobilePage"]=accessible_names(page)
        el("#studioBtn").tap()
        el("#all").tap()
        expect(page.get_by_role("dialog",name="All palettes",exact=True)).to_be_visible()
        report["unnamedControls"]["library"]=accessible_names(page)
        page.keyboard.press("Escape")
        expect(el("#library")).to_be_hidden()
        el("#edit").tap()
        expect(page.get_by_role("dialog",name="Duplicate palette",exact=True)).to_be_visible()
        report["unnamedControls"]["editor"]=accessible_names(page)
        page.keyboard.press("Escape")
        expect(el("#editor")).to_be_hidden()
        el("#contrast").tap()
        expect(page.get_by_role("dialog",name="Contrast report",exact=True)).to_be_visible()
        report["unnamedControls"]["contrast"]=accessible_names(page)
        page.keyboard.press("Escape")
        expect(el("#report")).to_be_hidden()
        el("#closePanel").tap()
        # Native article disclosures already exist; verify keyboard activation.
        summary=el("#insights details summary").first
        summary.focus()
        page.keyboard.press("Enter")
        expect(el("#insights details").first).to_have_attribute("open","")
        page.keyboard.press("Space")
        expect(el("#insights details").first).not_to_have_attribute("open","")
        # Touch service and stage interactions; reduced-motion preference is real.
        el("#v12-tab-1").tap()
        expect(el("#v12-tab-1")).to_have_attribute("aria-selected","true")
        el("#approach .process-step").nth(2).tap()
        expect(el("#v19StageIndex")).to_have_text("STAGE / 03")
        assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        assert not errors,errors
        report["interaction"]="PASS: touch menu/services/stages; keyboard focus return, named dialogs, native article disclosure; reduced-motion context"
    finally:
        ctx.close()

def main():
    report={"externalFontsBlocked":True,"matrix":[],"tokenMatrix":[],"presence":[],"unnamedControls":{}}
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                matrix(browser,url,report)
                presence(browser,url,report)
                interactions(browser,url,report)
            finally:
                browser.close()
        assert len(report["matrix"])==96 and len(report["tokenMatrix"])==48 and len(report["presence"])==30
        overflow=[r for r in report["matrix"] if r["overflow"]>1]
        print("AUDIT SUMMARY:",json.dumps({
            "matrixStates":len(report["matrix"]),"overflowStates":len(overflow),
            "tokenStates":len(report["tokenMatrix"]),
            "tokenStatesWithFailures":sum(bool(r["failures"]) for r in report["tokenMatrix"]),
            "lowestRoleContrast":min(r["minimum"] for r in report["tokenMatrix"]),
            "presenceStates":len(report["presence"]),
            "emptyTranslationStates":sum(bool(r["emptyTranslations"]) for r in report["matrix"]),
            "unnamedControls":{k:len(v) for k,v in report["unnamedControls"].items()},
            "pageHeightRange":[min(r["height"] for r in report["matrix"]),max(r["height"] for r in report["matrix"])],
            "interaction":report["interaction"]
        }),flush=True)
        assert not overflow,[(r["width"],r["lang"],r["theme"],r["palette"],r["overflow"]) for r in overflow]
        assert not any(r["emptyTranslations"] for r in report["matrix"]), "Visible translation key rendered empty"
        assert not any(r["failures"] for r in report["tokenMatrix"]), "Reference role contrast fell below 4.5:1"
        assert not any(report["unnamedControls"].values()), "Unnamed interactive nodes in audited views"
    finally:
        server.shutdown()
        server.server_close()
        (OUT/"baseline.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":
    main()
