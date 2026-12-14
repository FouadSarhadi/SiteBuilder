"""Exercise the developer preview on the real export; no duplicated product DOM."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "workspace"
OUT.mkdir(parents=True, exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/workspace/"
    try:
        with sync_playwright() as p:
            opts = {"headless": True, "args": ["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):
                opts["executable_path"] = os.environ["CHROMIUM_PATH"]
            browser = p.chromium.launch(**opts)
            page = browser.new_page(viewport={"width": 1500, "height": 1000}, reduced_motion="reduce")
            page.set_default_timeout(12000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("https://fonts.googleapis.com/**", lambda r:r.abort())
            page.route("https://fonts.gstatic.com/**", lambda r:r.abort())
            # Existing normal-site storage must survive every fixture operation.
            page.add_init_script("""if (window.top===window) localStorage.setItem('sudo-palette-studio-v2','workspace-sentinel')""")
            try:
                page.goto(url + "?view=home&width=390&language=en&palette=product-iris&hero=diffraction")
                status=page.locator("#status")
                expect(status).to_contain_text("Ready")
                expect(page.locator("#palette option")).to_have_count(96)
                f=page.frame_locator("#preview")
                expect(f.locator("html")).to_have_attribute("lang","en")
                expect(f.locator("#home")).to_have_attribute("data-hero","diffraction")
                expect(f.locator("#home")).to_be_visible()
                expect(f.locator("#services")).to_be_hidden()
                expect(page.locator("#preview")).to_have_css("width","390px")
                def choose(id,value):
                    page.locator("#"+id).select_option(value)
                    expect(status).to_contain_text("Ready")
                choose("theme","dark")
                choose("tone","bold")
                choose("mode","mono")
                choose("enType","grotesk")
                choose("faType","editorial")
                choose("language","fa")
                expect(f.locator("html")).to_have_attribute("dir","rtl")
                expect(f.locator("html")).to_have_attribute("data-type","grotesk")
                expect(f.locator("html")).to_have_attribute("data-fa-type","editorial")
                expect(f.locator("html")).to_have_attribute("data-presence","bold")
                choose("view","approach")
                expect(f.locator("#home")).to_be_hidden()
                expect(f.locator("#approach")).to_be_visible()
                f.locator("#approach .process-step").nth(2).click()
                expect(f.locator("#v19StageIndex")).to_have_text("STAGE / 03")
                choose("view","services")
                expect(f.locator("#v12-tab-0")).to_be_visible()
                f.locator("#v12-tab-1").click()
                expect(f.locator("#v12-tab-1")).to_have_attribute("aria-selected","true")
                choose("view","work")
                f.locator("#work .v13-case-link").first.click()
                expect(f.locator("#v13Case")).to_be_visible()
                page.keyboard.press("Escape")
                expect(f.locator("#v13Case")).to_be_hidden()
                expect(f.locator("#work .project-art")).to_have_count(3)
                choose("view","header")
                expect(f.locator("body > header")).to_be_visible()
                expect(f.locator("#services")).to_be_hidden()
                choose("view","footer")
                expect(f.locator("body > footer")).to_be_visible()
                choose("view","panel")
                expect(f.locator("#panel")).to_be_visible()
                choose("view","library")
                expect(f.locator("#library")).to_be_visible()
                choose("palette","product-ember")
                expect(f.locator("#library")).to_be_visible()
                choose("view","report")
                expect(f.locator("#report")).to_be_visible()
                choose("width","1024")
                choose("view","compare")
                expect(f.locator("#v13Compare")).to_be_visible()
                expect(f.locator(".v13-mini").first).to_have_attribute("data-hero","diffraction")
                choose("view","identity")
                expect(f.locator("#v14Identity")).to_be_visible()
                choose("view","board")
                expect(f.locator("#v14Board")).to_be_visible()
                choose("view","page")
                expect(f.locator("#home")).to_be_visible()
                expect(f.locator("#services")).to_be_visible()
                expect(f.locator("#v14Board")).to_be_hidden()
                assert page.evaluate("localStorage.getItem('sudo-palette-studio-v2')")=="workspace-sentinel"
                assert "language=" not in page.url and "hero=diffraction" in page.url
                page.locator("#reload").click()
                expect(status).to_contain_text("Ready")
                expect(f.locator("#home")).to_have_attribute("data-hero","diffraction")
                expect(f.locator("html")).to_have_attribute("data-presence","bold")
                page.locator("#reset").click()
                expect(status).to_contain_text("Ready")
                expect(f.locator("#home")).to_have_attribute("data-hero","signal")
                expect(f.locator("html")).to_have_attribute("data-presence","balanced")
                assert not errors, errors
                page.screenshot(path=str(OUT/"workspace.png"))
                print("PASS: real 96-palette preview, fixture URLs, section isolation and interaction, six component views, width/locale/type/presence, reload/reset and website storage isolation.")
            except Exception:
                page.screenshot(path=str(OUT/"failure.png"))
                raise
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
