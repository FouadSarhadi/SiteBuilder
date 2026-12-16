"""P11a isolated scene model, live preview and exact HTML export smoke."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"builder"
OUT.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            page=browser.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            snap=lambda:page.evaluate("webPaletteScene.snapshot()")
            assert snap()["root"]["children"]==[]
            page.locator("#add-section").click()
            page.locator("#add-box").click()
            page.locator("#type").select_option("heading")
            expect(page.locator("#tag")).to_have_value("h1")
            page.locator("#content").fill("<script>not executable</script>")
            page.locator("#content").press("Tab")
            expect(page.frame_locator("#preview").locator("h1")).to_have_text("<script>not executable</script>")
            before=snap()
            page.locator("#undo").click()
            page.locator("#redo").click()
            assert snap()==before
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            output=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert output==page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            assert "&lt;script&gt;" in output and "<script>" not in output
            result=page.evaluate("""() => {let d=WPScene.template();const reject=f=>{try{f();return false}catch{return true}};return [reject(()=>WPScene.command(d,{op:'move',id:'n1',parent:'n1'})),reject(()=>WPScene.command(d,{op:'convert',id:'n1',kind:'heading'})),reject(()=>WPScene.command(d,{op:'update',id:'n2',patch:{tag:'script'}})),reject(()=>WPScene.command(d,{op:'update',id:'n2',patch:{style:{fill:'red;position:fixed'}}})),WPScene.render(d)===WPScene.render(WPScene.template())]}""")
            assert all(result),result
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template").click()
            page.locator('[data-id="n2"]').click()
            page.locator("#content").fill("Editable template heading")
            page.locator("#content").press("Tab")
            expect(page.frame_locator("#preview").locator("h1")).to_have_text("Editable template heading")
            page.screenshot(path=str(OUT/"desktop.png"))
            page.set_viewport_size({"width":390,"height":844})
            page.locator("#viewport").select_option("390")
            expect(page.frame_locator("#preview").locator("h1")).to_have_text("Editable template heading")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            page.screenshot(path=str(OUT/"mobile.png"),full_page=True)
            assert not errors,errors
            browser.close()
        print("PASS: blank scene, nested insertion, type conversion, validation, undo, editable template, exact export and mobile smoke")
    finally:server.shutdown();server.server_close()
if __name__=="__main__":main()
