"""Smoke test for the separate, provisional master composition.

No production code, storage, artwork or styling assertions are implied.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os,json
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"wireframes"
IDS=["home","services","work","studio","approach","pricing","insights","contact"]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    report=[]
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                for width in (320,390,768,1024,1440,1920):
                    for language in ("en","fa"):
                        page=browser.new_page(viewport={"width":width,"height":900},reduced_motion="reduce")
                        errors=[]
                        page.on("pageerror",lambda e:errors.append(str(e)))
                        try:
                            page.goto(f"http://127.0.0.1:{server.server_port}/wireframes/master/?lang={language}")
                            expect(page.locator("html")).to_have_attribute("lang",language)
                            expect(page.locator("html")).to_have_attribute("dir","rtl" if language=="fa" else "ltr")
                            expect(page.locator("main section")).to_have_count(8)
                            assert page.locator("main section").evaluate_all("els=>els.map(e=>e.id)")==IDS
                            assert page.locator("[data-copy]").evaluate_all("els=>els.every(e=>e.textContent.trim())")
                            page.locator("#notes").uncheck()
                            expect(page.locator(".annotation").first).to_be_hidden()
                            page.locator("#notes").check()
                            expect(page.locator(".annotation").first).to_be_visible()
                            page.locator("#step-0").focus()
                            page.keyboard.press("ArrowLeft" if language=="fa" else "ArrowRight")
                            expect(page.locator("#step-1")).to_be_focused()
                            expect(page.locator("#step-1")).to_have_attribute("aria-selected","true")
                            expect(page.locator("#stage-panel")).to_have_attribute("aria-labelledby","step-1")
                            page.keyboard.press("End")
                            expect(page.locator("#step-3")).to_be_focused()
                            expect(page.locator("#step-3")).to_have_attribute("aria-selected","true")
                            summary=page.locator("#work details summary").first
                            summary.focus()
                            page.keyboard.press("Enter")
                            expect(page.locator("#work details").first).to_have_attribute("open","")
                            page.keyboard.press("Enter")
                            expect(page.locator("#work details").first).not_to_have_attribute("open","")
                            if width<=700:
                                page.locator("#menu").click()
                                expect(page.locator("#navigation")).to_be_visible()
                                page.locator("#navigation a").first.focus()
                                page.keyboard.press("Escape")
                                expect(page.locator("#menu")).to_be_focused()
                                expect(page.locator("#navigation")).to_be_hidden()
                            page.locator("#language").select_option("fa" if language=="en" else "en")
                            expect(page.locator("html")).to_have_attribute("lang","fa" if language=="en" else "en")
                            page.locator("#language").select_option(language)
                            page.locator("#step-0").click()
                            page.evaluate("window.scrollTo(0,0)")
                            metrics=page.evaluate("""()=>({overflow:document.documentElement.scrollWidth-innerWidth,
                                height:document.documentElement.scrollHeight,
                                sections:[...document.querySelectorAll('main section')].map(e=>({id:e.id,height:Math.round(e.getBoundingClientRect().height)}))})""")
                            name=f"{width}-{language}"
                            report.append({"name":name,**metrics,"errors":errors})
                            if width in (390,1440):
                                page.screenshot(path=str(OUT/(name+".png")),full_page=True,animations="disabled")
                            assert metrics["overflow"]<=1,(name,metrics["overflow"])
                            assert not errors,errors
                            print("WIREFRAME:",name,"height",metrics["height"],"overflow",metrics["overflow"],flush=True)
                        except Exception:
                            page.screenshot(path=str(OUT/f"failure-{width}-{language}.png"),full_page=True)
                            raise
                        finally:
                            page.close()
            finally:
                browser.close()
        assert len(report)==12,len(report)
        print("PASS: draft master wireframe 12 responsive/RTL states, reading order, rationale toggle, stage keyboard flow, disclosure and mobile navigation.")
    finally:
        server.shutdown();server.server_close()
        (OUT/"metrics.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__":
    main()
