"""Validate the route directory and provisional structural composition library."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlencode, urljoin, urlsplit
import json, os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"wireframes"/"compositions"
CAT=json.loads((ROOT/"wireframes"/"catalog.json").read_text(encoding="utf-8"))
IDS=["header","home","services","work","studio","approach","pricing","insights","contact","footer"]
WIDTHS=(320,390,768,1024,1440,1920)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def validate_catalog():
    assert [s["id"] for s in CAT["sections"]]==IDS
    options={s["id"]:{v["id"] for v in s["variants"]} for s in CAT["sections"]}
    assert all(len(options[s["id"]])==len(s["variants"])>=4 for s in CAT["sections"])
    assert sum(map(len,options.values()))==41
    assert len(CAT["presets"])==5
    for p in CAT["presets"]:
        assert set(p["choices"])==set(IDS)
        assert all(v in options[k] for k,v in p["choices"].items())
    assert len({tuple(p["choices"][k] for k in IDS) for p in CAT["presets"]})==5

def main():
    validate_catalog();OUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/"
    report=[]
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            def preview(params,w):
                page.set_viewport_size({"width":w,"height":900})
                page.goto(base+"wireframes/compose/?"+urlencode(params),wait_until="domcontentloaded")
                expect(page.locator("html")).to_have_attribute("data-composition-ready","true")
                expect(page.locator("html")).to_have_attribute("dir","rtl" if params.get("lang")=="fa" else "ltr")
                assert page.locator("[data-region]").count()==10
                assert page.locator("main > section").count()==8
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(params,w,page.evaluate("""()=>({width:document.documentElement.scrollWidth,
                    offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).slice(0,15).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right),left:Math.round(e.getBoundingClientRect().left)}))})"""))
                assert not errors,errors
            try:
                page.goto(base+"routes/")
                paths=page.locator("a").evaluate_all("els=>els.map(e=>e.href)")
                assert len(paths)>=20
                # Route links must resolve to actual local files, not unknown paths.
                for url in paths:
                    loc=urlsplit(url)
                    assert loc.netloc==urlsplit(base).netloc
                    path=ROOT/loc.path.lstrip("/")
                    assert path.is_file() or (path/"index.html").is_file(),url
                page.goto(base+"wireframes/?section=home&width=390")
                expect(page.locator("#status")).to_contain_text("41 alternatives")
                expect(page.locator("#cards .card")).to_have_count(5)
                page.locator("#cards .card button").nth(1).click()
                expect(page.locator("#choice-home")).to_have_value("centered")
                assert "home=centered" in page.locator("#open-selection").get_attribute("href")
                page.reload()
                expect(page.locator("#choice-home")).to_have_value("centered")
                page.locator("#preset").select_option("cinematic")
                expect(page.locator("#choice-home")).to_have_value("immersive")
                expect(page.locator("#choice-work")).to_have_value("exhibition")
                page.locator("#section").select_option("pricing")
                expect(page.locator("#cards .card")).to_have_count(4)
                page.locator("#language").select_option("fa")
                expect(page.locator("#section-title")).to_have_text("تعرفه و دامنه")
                for s in CAT["sections"]:
                    for v in s["variants"]:
                        for w,lang in ((1440,"en"),(390,"fa")):
                            params={"only":s["id"],s["id"]:v["id"],"lang":lang,"notes":"0"}
                            preview(params,w)
                            target=page.locator(f'[data-region="{s["id"]}"]')
                            expect(target).to_be_visible()
                            expect(target).to_have_attribute("data-variant",v["id"])
                            assert page.locator("[data-region]:visible").count()==1
                            report.append({"kind":"isolated","section":s["id"],"variant":v["id"],"width":w,"lang":lang})
                    print("VARIANTS:",s["id"],len(s["variants"])*2,"states",flush=True)
                for pset in CAT["presets"]:
                    for w in WIDTHS:
                        for lang in ("en","fa"):
                            preview({"preset":pset["id"],"lang":lang,"notes":"0"},w)
                            for id,v in pset["choices"].items():
                                expect(page.locator(f'[data-region="{id}"]')).to_have_attribute("data-variant",v)
                            assert page.locator("[data-region]:visible").count()==10
                            report.append({"kind":"preset","preset":pset["id"],"width":w,"lang":lang,"height":page.evaluate("document.documentElement.scrollHeight")})
                            if w in (390,1440) and lang=="en":
                                page.screenshot(path=str(OUT/f'{pset["id"]}-{w}.png'),full_page=True,animations="disabled")
                    print("PRESET:",pset["id"],"12 states",flush=True)
                preview({"preset":"cinematic","lang":"fa","work":"index","home":"centered"},390)
                expect(page.locator("#home")).to_have_attribute("data-variant","centered")
                expect(page.locator("#work")).to_have_attribute("data-variant","index")
                page.locator(".showcase-button").nth(1).click()
                expect(page.locator(".showcase-button").nth(1)).to_have_attribute("aria-pressed","true")
                expect(page.locator(".service:visible")).to_have_count(1)
                page.locator(".case-choice").nth(2).click()
                expect(page.locator(".case-choice").nth(2)).to_have_attribute("aria-pressed","true")
                page.locator("#step-0").focus()
                page.keyboard.press("ArrowLeft")
                expect(page.locator("#step-1")).to_have_attribute("aria-selected","true")
                page.locator("#menu").click()
                expect(page.locator("#navigation")).to_be_visible()
                page.keyboard.press("Escape")
                expect(page.locator("#navigation")).to_be_hidden()
                assert len(report)==142,len(report)
                print("PASS: 41 alternatives (82 isolated states), five presets (60 states), route directory and mixed RTL interactions.",flush=True)
            except Exception:
                page.screenshot(path=str(OUT/"failure.png"),full_page=True)
                raise
            finally:
                browser.close()
    finally:
        server.shutdown();server.server_close()
        (OUT/"metrics.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":
    main()
