"""Validate draft wireflow graph, navigation and review-state isolation."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlencode, urlsplit, parse_qs
import json, os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"wireframes"/"flows"
CAT=json.loads((ROOT/"wireframes"/"flows"/"flows.json").read_text(encoding="utf-8"))
FIXTURES=json.loads((ROOT/"workspace"/"fixtures.json").read_text(encoding="utf-8"))

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def validate():
    flows=CAT["flows"]
    assert len(flows)==10 and len({f["id"] for f in flows})==10
    assert sum(len(f["states"]) for f in flows)==37
    assert sum(len(s["actions"]) for f in flows for s in f["states"])==66
    valid_views={v[0] for v in FIXTURES["views"]}
    for f in flows:
        assert f["view"] in valid_views
        states={s["id"]:s for s in f["states"]}
        assert len(states)==len(f["states"]) and f["start"] in states
        seen=set();pending=[f["start"]]
        while pending:
            id=pending.pop()
            if id in seen:continue
            seen.add(id);s=states[id]
            assert all(s[k].strip() for k in ("en","fa","body","bodyFa"))
            assert s["slots"] and s["actions"]
            assert all(a["to"] in states and a["to"]!=id for a in s["actions"])
            assert len({a["to"] for a in s["actions"]})==len(s["actions"])
            pending.extend(a["to"] for a in s["actions"])
        assert seen==set(states), (f["id"],seen)

def main():
    validate();OUT.mkdir(parents=True,exist_ok=True)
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
            def open_state(f,s,lang,w):
                page.set_viewport_size({"width":w,"height":900})
                page.goto(base+"wireframes/flows/?"+urlencode({"flow":f["id"],"state":s["id"],"lang":lang}))
                expect(page.locator("html")).to_have_attribute("data-ready","true")
                expect(page.locator("#state-title")).to_have_text(s[lang])
                expect(page.locator("#preview")).to_have_attribute("dir","rtl" if lang=="fa" else "ltr")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(f["id"],s["id"],w,lang)
            try:
                page.goto(base+"wireframes/flows/")
                expect(page.locator("html")).to_have_attribute("data-ready","true")
                page.evaluate("localStorage.setItem('wireflow-test-sentinel','unchanged')")
                before=page.evaluate("JSON.stringify(localStorage)")
                for f in CAT["flows"]:
                    states={s["id"]:s for s in f["states"]}
                    for s in f["states"]:
                        for lang,w in (("en",1440),("fa",320)):
                            open_state(f,s,lang,w)
                            expect(page.locator("#states button[aria-current=step]")).to_have_attribute("data-state",s["id"])
                            expect(page.locator("#slots .slot")).to_have_count(len(s["slots"]))
                            expect(page.locator("#actions button")).to_have_count(len(s["actions"]))
                            href=page.locator("#real-view").get_attribute("href")
                            assert parse_qs(urlsplit(href).query)=={"view":[f["view"]],"language":[lang]}
                            for a in s["actions"]:
                                page.locator(f'#actions button[data-to="{a["to"]}"]').click()
                                expect(page.locator("#state-title")).to_have_text(states[a["to"]][lang])
                                expect(page.locator("#state-title")).to_be_focused()
                                assert parse_qs(urlsplit(page.url).query)["state"]==[a["to"]]
                                page.locator("#back").click()
                                expect(page.locator("#state-title")).to_have_text(s[lang])
                            report.append({"flow":f["id"],"state":s["id"],"lang":lang,"width":w,"actions":len(s["actions"])})
                    print("WIREFLOW:",f["id"],len(f["states"])*2,"states",flush=True)
                page.locator("#flow").select_option("studio")
                expect(page.locator("#state-title")).to_have_text("ارائه")
                page.locator("#language").select_option("en")
                page.locator('#actions button[data-to="compare"]').click()
                page.reload()
                expect(page.locator("#state-title")).to_have_text("Compare")
                page.locator("#reset").click()
                expect(page.locator("#state-title")).to_have_text("Present")
                page.set_viewport_size({"width":1440,"height":900})
                page.screenshot(path=str(OUT/"studio-present.png"))
                page.locator('#actions button[data-to="compare"]').click()
                page.screenshot(path=str(OUT/"studio-compare.png"))
                assert page.evaluate("JSON.stringify(localStorage)")==before
                assert not errors,errors
                assert len(report)==74,len(report)
                print("PASS: 10 flows, 37 states, 66 transitions in both languages, focus, back/reset, route reload and storage isolation.",flush=True)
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
