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
PROPERTY_TABS={"type":"type","name":"type","content":"type","image-file":"type","clear-image":"type","duplicate-single":"type","duplicate-many":"type","group-selection":"type","ungroup":"type","clear-selection":"type","layout-scope":"layout","width":"layout","width-mode":"layout","max-width":"layout","height":"layout","gap":"layout","padding":"layout","layout":"layout","columns":"layout","align":"layout","justify":"layout","placement":"layout","anchor":"layout","position-x":"layout","position-y":"layout","move-parent":"layout","mobile-inherit":"layout","order-earlier":"layout","order-later":"layout","arrange-left":"layout","arrange-center":"layout","arrange-right":"layout","arrange-top":"layout","arrange-middle":"layout","arrange-bottom":"layout","arrange-distribute-x":"layout","arrange-distribute-y":"layout","nudge-right":"layout","nudge-left":"layout","nudge-up":"layout","nudge-down":"layout","recipe":"appearance","fill":"appearance","text-color":"appearance","radius":"appearance","clear-fill":"appearance","href":"behavior","tag":"html","image-alt":"html","locale":"html","page-title":"html","page-description":"html"}
def prop(page,id):
    tab=page.locator("#inspect-"+PROPERTY_TABS[id])
    if tab.get_attribute("aria-selected")!="true": tab.click()
    return page.locator("#"+id)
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
            page.evaluate("localStorage.setItem('legacy-sentinel','unchanged')")
            page.locator("#add-section").click()
            page.locator("#add-box").click()
            prop(page,"type").select_option("heading")
            expect(prop(page,"tag")).to_have_value("h1")
            prop(page,"content").fill("<script>not executable</script>")
            prop(page,"content").press("Tab")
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
            prop(page,"content").fill("Editable template heading")
            prop(page,"content").press("Tab")
            expect(page.frame_locator("#preview").locator("h1")).to_have_text("Editable template heading")
            page.screenshot(path=str(OUT/"desktop.png"))
            # A different new project, drawn by real pointer input.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#tool-section").click()
            root=page.frame_locator("#preview").locator("#page")
            bounds=root.bounding_box();assert bounds
            x=bounds["x"]+35;y=bounds["y"]+35
            before_draw=snap()
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+230,y+200,steps=10)
            assert snap()==before_draw
            page.mouse.up()
            expect(page.frame_locator("#preview").locator("#n1")).to_be_visible()
            assert snap()["root"]["children"][0]["kind"]=="section"
            page.locator("#tool-box").click()
            section=page.frame_locator("#preview").locator("#n1")
            bounds=section.bounding_box();assert bounds
            x=bounds["x"]+24;y=bounds["y"]+24
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+100,y+65,steps=8);page.mouse.up()
            box=page.frame_locator("#preview").locator("#n2")
            expect(box).to_have_css("position","absolute")
            assert snap()["root"]["children"][0]["children"][0]["layout"]["position"] is not None
            before_move=snap()
            bounds=box.bounding_box();assert bounds
            x=bounds["x"]+30;y=bounds["y"]+20
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+40,y+20,steps=8)
            assert snap()==before_move
            page.mouse.up()
            assert snap()!=before_move
            page.locator("#undo").click()
            assert snap()==before_move
            page.locator('[data-id="n2"]').click()
            resize=page.frame_locator("#preview").locator(".builder-resize")
            expect(resize).to_be_visible()
            bounds=resize.bounding_box();assert bounds
            x=bounds["x"]+12;y=bounds["y"]+12
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+30,y+20,steps=8);page.mouse.up()
            assert snap()["root"]["children"][0]["children"][0]["layout"]["width"]>100
            prop(page,"type").select_option("heading")
            expect(page.frame_locator("#preview").locator("h1")).to_be_visible()
            prop(page,"content").fill("Drawn heading")
            prop(page,"content").press("Tab")
            persisted=snap()
            page.locator("#mode").click()
            expect(page.frame_locator("#preview").locator(".builder-selection")).not_to_be_visible()
            page.locator("#mode").click()
            assert snap()==persisted
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            assert snap()==persisted
            assert page.evaluate("localStorage.getItem('legacy-sentinel')")=="unchanged"
            with page.expect_download() as downloaded:
                page.locator("#backup").click()
            import json
            assert json.loads(Path(downloaded.value.path()).read_text(encoding="utf-8"))==persisted
            page.screenshot(path=str(OUT/"drawn-scene.png"))
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            output=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert "data-builder-chrome" not in output and "Drawn heading" in output
            assert output==page.evaluate("WPScene.render(webPaletteScene.snapshot())")

            # Transfer an existing object between actual section frames; undo once restores its full geometry and parent.
            page.locator('[data-id="page"]').click()
            page.locator("#add-section").click()
            frame=page.frame_locator("#preview")
            second=frame.locator("#n3")
            expect(second).to_be_visible()
            page.locator('[data-id="n2"]').click()
            before_transfer=snap()
            heading=frame.locator("#n2")
            src=heading.bounding_box();dst=second.bounding_box();assert src and dst
            x=src["x"]+20;y=src["y"]+20;tx=dst["x"]+60;ty=dst["y"]+45
            page.keyboard.down("Shift")
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(tx,ty,steps=12)
            expect(frame.locator(".builder-drop")).to_be_visible()
            assert snap()==before_transfer
            page.mouse.up();page.keyboard.up("Shift")
            expect(frame.locator("#n3 > #n2")).to_be_visible()
            page.locator("#undo").click()
            assert snap()==before_transfer
            page.locator('[data-id="n2"]').click()
            prop(page,"move-parent").select_option("n3")
            expect(frame.locator("#n3 > #n2")).to_be_visible()
            expect(heading).to_have_css("position","relative")
            page.locator("#undo").click()
            assert snap()==before_transfer
            # Explicit responsive scope overrides only mobile; exported CSS uses the same breakpoint.
            page.locator('[data-id="n2"]').click()
            desktop_width=heading.evaluate("(el)=>el.offsetWidth")
            page.locator("#viewport").select_option("390")
            prop(page,"layout-scope").select_option("mobile")
            prop(page,"width").fill("260")
            prop(page,"width").press("Tab")
            expect(heading).to_have_css("width","260px")
            assert heading.evaluate("(el)=>el.ownerDocument.defaultView.innerWidth")==390
            assert snap()["root"]["children"][0]["children"][0]["layout"]["mobile"]["width"]==260
            page.locator("#viewport").select_option("fit")
            expect(heading).to_have_css("width",str(desktop_width)+"px")
            prop(page,"mobile-inherit").click()
            assert snap()==before_transfer
            page.locator("#undo").click()
            assert snap()["root"]["children"][0]["children"][0]["layout"]["mobile"]["width"]==260
            page.locator("#viewport").select_option("390")
            expect(heading).to_have_css("width","260px")
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            responsive=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert "@media(max-width:700px)" in responsive
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(responsive)
            expect(offline.locator("#n2")).to_have_css("width","260px")
            offline.close()
            page.screenshot(path=str(OUT/"mobile-overrides.png"))
            page.set_viewport_size({"width":390,"height":844})
            page.locator("#viewport").select_option("390")
            expect(page.frame_locator("#preview").locator("h1")).to_have_text("Drawn heading")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            assert page.frame_locator("#preview").locator("html").evaluate("(el)=>el.ownerDocument.defaultView.innerWidth")==390
            page.screenshot(path=str(OUT/"mobile.png"),full_page=True)
            # P11b3: real raster asset, navigation button and local materials use the shared compiler.
            page.set_viewport_size({"width":1440,"height":900})
            page.locator("#viewport").select_option("fit")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#add-section").click()
            page.locator("#add-box").click()
            prop(page,"type").select_option("image")
            expect(frame.locator("#n2")).to_have_attribute("alt","")
            import base64
            raster=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAABAAAAAJCAIAAAC0SDtlAAAAF0lEQVR4nGO0yQtgIAUwkaR6VAOtNAAAvesBDA4XbzUAAAAASUVORK5CYII=")
            prop(page,"image-file").set_input_files({"name":"pixel.png","mimeType":"image/png","buffer":raster})
            expect(frame.locator("#n2")).to_have_attribute("src","data:image/png;base64,"+base64.b64encode(raster).decode())
            prop(page,"image-alt").fill("Test raster")
            prop(page,"image-alt").press("Tab")
            expect(frame.locator("#n2")).to_have_attribute("alt","Test raster")
            page.locator('[data-id="n1"]').click()
            page.locator("#add-box").click()
            prop(page,"type").select_option("button")
            expect(frame.locator("#n3")).to_have_attribute("href","#page")
            prop(page,"recipe").select_option("glass")
            expect(frame.locator("#n3")).to_have_css("backdrop-filter","blur(12px)")
            assert snap()["root"]["children"][0]["children"][1]["style"]["recipe"]=="glass"
            page.locator("#undo").click()
            expect(frame.locator("#n3")).to_have_css("backdrop-filter","none")
            page.locator("#redo").click()
            expect(frame.locator("#n3")).to_have_css("backdrop-filter","blur(12px)")
            page.locator("#mode").click()
            frame.locator("#n3").click()
            page.locator("#mode").click()
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            exported=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert "img-src data:" in exported and "prefers-reduced-transparency" in exported
            assert exported==page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            offline=browser.new_page()
            offline.set_content(exported)
            expect(offline.locator("#n2")).to_have_attribute("alt","Test raster")
            assert offline.locator("#n2").evaluate("(el)=>el.complete&&el.naturalWidth>0")
            expect(offline.locator("#n3")).to_have_css("backdrop-filter","blur(12px)")
            offline.close()
            assert page.evaluate("""() => {let d=webPaletteScene.snapshot();for(const patch of [{src:'https://example.com/image.png'},{src:'data:image/svg+xml;base64,AAAA'},{style:{recipe:'bad'}}]){try{WPScene.command(d,{op:'update',id:'n2',patch});return false}catch{}}return true}""")
            page.screenshot(path=str(OUT/"image-material.png"))
            # P11c1: fit/fill/fixed, frame anchors, grid and responsive inheritance.
            prop(page,"layout-scope").select_option("base")
            page.locator("#viewport").select_option("768")
            prop(page,"width-mode").select_option("fit")
            expect(frame.locator("#n3")).to_have_css("position","relative")
            assert frame.locator("#n3").evaluate("(el)=>el.offsetWidth<el.parentElement.clientWidth")
            prop(page,"width-mode").select_option("fill")
            prop(page,"max-width").fill("200")
            prop(page,"max-width").press("Tab")
            expect(frame.locator("#n3")).to_have_css("width","200px")
            prop(page,"placement").select_option("Free")
            prop(page,"anchor").select_option("right")
            prop(page,"position-x").fill("24")
            prop(page,"position-x").press("Tab")
            expect(frame.locator("#n3")).to_have_css("right","24px")
            assert abs(frame.locator("#n3").evaluate("(el)=>el.parentElement.getBoundingClientRect().right-el.getBoundingClientRect().right")-24)<1
            page.locator("#viewport").select_option("390")
            expect(frame.locator("#n3")).to_have_css("right","24px")
            prop(page,"layout-scope").select_option("mobile")
            prop(page,"anchor").select_option("center")
            expect(frame.locator("#n3")).to_have_css("position","absolute")
            assert frame.locator("#n3").evaluate("(el)=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)<1}")
            page.locator("#viewport").select_option("768")
            expect(frame.locator("#n3")).to_have_css("right","24px")
            prop(page,"layout-scope").select_option("base")
            prop(page,"placement").select_option("Flow")
            page.locator('[data-id="n1"]').click()
            prop(page,"layout").select_option("grid")
            prop(page,"columns").select_option("2")
            prop(page,"align").select_option("center")
            expect(frame.locator("#n1")).to_have_css("display","grid")
            expect(frame.locator("#n1")).to_have_css("justify-items","center")
            assert len(frame.locator("#n1").evaluate("(el)=>getComputedStyle(el).gridTemplateColumns").split())==2
            # Export and preview use identical grid and inherited flow.
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            layout_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert layout_html==page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(layout_html)
            expect(offline.locator("#n1")).to_have_css("justify-items","center")
            # Base flow inherits into mobile unless the position itself was overridden.
            expect(offline.locator("#n3")).to_have_css("position","relative")
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            offline.close()
            assert page.evaluate("""() => {let d=webPaletteScene.snapshot();for(const layout of [{anchor:'bottom'},{width:'100%'},{maxWidth:-1},{columns:7},{align:'bad'}]){try{WPScene.command(d,{op:'update',id:'n1',patch:{layout}});return false}catch{}}return true}""")
            page.screenshot(path=str(OUT/"layout-constraints.png"))
            # P11c2: actual layer multi-selection and one-command duplicate/group/ungroup.
            prop(page,"layout-scope").select_option("base")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template").click()
            page.locator('[data-id="n2"]').click()
            page.locator('[data-id="n3"]').click(modifiers=["Control"])
            assert page.evaluate("webPaletteScene.selection()")==["n2","n3"]
            expect(frame.locator(".builder-multi-selection")).to_have_count(2)
            # Canvas modifier selection follows the same contract as the layer list.
            page.locator('[data-id="n2"]').click()
            frame.locator("#n3").click(modifiers=["Control"])
            assert page.evaluate("webPaletteScene.selection()")==["n2","n3"]
            before_group=snap()
            prop(page,"group-selection").click()
            expect(frame.locator("#n5 > #n2")).to_be_visible()
            expect(frame.locator("#n5 > #n3")).to_be_visible()
            assert snap()["root"]["children"][0]["children"][0]["kind"]=="group"
            page.locator("#undo").click()
            assert snap()==before_group
            page.locator("#redo").click()
            page.locator('[data-id="n5"]').click()
            prop(page,"ungroup").click()
            expect(frame.locator("#n1 > #n2")).to_be_visible()
            expect(frame.locator("#n1 > #n3")).to_be_visible()
            assert page.evaluate("webPaletteScene.selection()")==["n2","n3"]
            before_copy=snap()
            prop(page,"duplicate-many").click()
            expect(frame.locator("#n6")).to_be_visible()
            expect(frame.locator("#n7")).to_be_visible()
            assert page.evaluate("webPaletteScene.selection()")==["n6","n7"]
            page.locator("#undo").click()
            assert snap()==before_copy
            # Explicit toggle for touch/keyboard users; group deletion is atomic.
            page.locator('[data-id="n2"]').click()
            page.locator("#multi-select").click()
            page.locator('[data-id="n3"]').click()
            assert page.evaluate("webPaletteScene.selection()")==["n2","n3"]
            page.locator("#remove").click()
            expect(frame.locator("#n2")).to_have_count(0)
            expect(frame.locator("#n3")).to_have_count(0)
            page.locator("#undo").click()
            assert snap()==before_copy
            page.locator("#multi-select").click()
            # Alignment from real rendered geometry, with one undo.
            page.locator('[data-id="n2"]').click()
            prop(page,"width").fill("100")
            prop(page,"width").press("Tab")
            prop(page,"placement").select_option("Free")
            prop(page,"position-x").fill("30")
            prop(page,"position-x").press("Tab")
            page.locator('[data-id="n3"]').click()
            prop(page,"width").fill("120")
            prop(page,"width").press("Tab")
            prop(page,"placement").select_option("Free")
            prop(page,"position-x").fill("90")
            prop(page,"position-x").press("Tab")
            prop(page,"position-y").fill("100")
            prop(page,"position-y").press("Tab")
            page.locator('[data-id="n2"]').click(modifiers=["Control"])
            before_align=snap()
            prop(page,"arrange-left").click()
            expect(frame.locator("#n3")).to_have_css("left","30px")
            assert frame.locator("#n2").evaluate("(el)=>Math.abs(el.getBoundingClientRect().left-el.ownerDocument.getElementById('n3').getBoundingClientRect().left)<1")
            page.locator("#undo").click()
            assert snap()==before_align
            assert page.evaluate("""() => {let d=WPScene.template();d=WPScene.command(d,{op:'update',id:'n4',patch:{href:'#n2'}});let c=WPScene.command(d,{op:'duplicateMany',ids:['n2','n4']});return WPScene.find(c.root,'n6').href==='#n5'&&WPScene.find(d.root,'n4').href==='#n2'}""")
            page.locator('[data-id="n4"]').click()
            prop(page,"width").fill("100")
            prop(page,"width").press("Tab")
            prop(page,"placement").select_option("Free")
            prop(page,"position-x").fill("450")
            prop(page,"position-x").press("Tab")
            prop(page,"position-y").fill("180")
            prop(page,"position-y").press("Tab")
            page.locator('[data-id="n2"]').click(modifiers=["Control"])
            page.locator('[data-id="n3"]').click(modifiers=["Control"])
            before_distribute=snap()
            prop(page,"arrange-distribute-x").click()
            # At 768px the three items have room for equal nonnegative gaps.
            assert snap()!=before_distribute
            expect(frame.locator("#n3")).to_have_css("left","230px")
            assert frame.locator("#n3").evaluate("""el=>{const d=el.ownerDocument,a=d.getElementById('n2').getBoundingClientRect(),b=el.getBoundingClientRect(),c=d.getElementById('n4').getBoundingClientRect();return Math.abs((b.left-a.right)-(c.left-b.right))<=1}""")
            page.locator("#undo").click()
            assert snap()==before_distribute
            page.screenshot(path=str(OUT/"multi-selection.png"))
            # P11c3: a selected pair moves together, guides are transient, one undo.
            page.locator('[data-id="n2"]').click()
            page.locator('[data-id="n3"]').click(modifiers=["Control"])
            page.locator("#snap-toggle").click()  # deterministic raw delta
            expect(page.locator("#snap-toggle")).to_have_attribute("aria-pressed","false")
            before_pair=snap()
            ra=frame.locator("#n2").bounding_box()
            rb=frame.locator("#n3").bounding_box()
            assert ra and rb
            x=ra["x"]+20;y=ra["y"]+20
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+18,y+28,steps=8)
            expect(frame.locator(".builder-moving")).to_have_count(2)
            assert snap()==before_pair
            page.mouse.up()
            expect(frame.locator("#n2")).to_have_css("left","48px")
            expect(frame.locator("#n3")).to_have_css("left","108px")
            after_a=frame.locator("#n2").bounding_box()
            after_b=frame.locator("#n3").bounding_box()
            assert abs((after_a["x"]-ra["x"])-18)<1 and abs((after_b["y"]-rb["y"])-28)<1
            assert page.evaluate("webPaletteScene.selection()")==["n2","n3"]
            page.locator("#undo").click()
            assert snap()==before_pair
            # Single-object edge snap to the sibling's x=90; Alt preserves a near miss.
            page.locator('[data-id="n2"]').click()
            page.locator("#snap-toggle").click()
            ra=frame.locator("#n2").bounding_box()
            x=ra["x"]+20;y=ra["y"]+20
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+57,y+35,steps=8)
            expect(frame.locator(".builder-guide:not([hidden])").first).to_be_visible()
            assert snap()==before_pair
            page.mouse.up()
            expect(frame.locator("#n2")).to_have_css("left","90px")
            page.locator("#undo").click()
            assert snap()==before_pair
            page.keyboard.down("Alt")
            ra=frame.locator("#n2").bounding_box()
            x=ra["x"]+20;y=ra["y"]+20
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+57,y+35,steps=8)
            expect(frame.locator(".builder-draw")).to_be_visible()
            expect(frame.locator(".builder-guide:not([hidden])")).to_have_count(0)
            page.mouse.up();page.keyboard.up("Alt")
            expect(frame.locator("#n2")).to_have_css("left","87px")
            page.locator("#undo").click()
            assert snap()==before_pair
            # Escape cancels a real drag without altering the project.
            ra=frame.locator("#n2").bounding_box();x=ra["x"]+20;y=ra["y"]+20
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+35,y+40,steps=8)
            expect(frame.locator(".builder-draw")).to_be_visible()
            page.keyboard.press("Escape");page.mouse.up()
            assert snap()==before_pair
            expect(frame.locator(".builder-guide:not([hidden])")).to_have_count(0)
            assert "builder-guide" not in page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            page.screenshot(path=str(OUT/"snap-and-group.png"))
            # P11c4: keyboard nudge and intrinsic reserve for wrapping free content.
            page.locator('[data-id="n2"]').click()
            page.locator('[data-id="n3"]').click(modifiers=["Control"])
            before_nudge=snap()
            prop(page,"nudge-right").click()
            expect(frame.locator("#n2")).to_have_css("left","38px")
            expect(frame.locator("#n3")).to_have_css("left","98px")
            expect(prop(page,"nudge-right")).to_be_focused()
            page.locator("#undo").click()
            assert snap()==before_nudge
            page.locator('[data-id="n3"]').focus()
            page.keyboard.press("ArrowDown")
            expect(frame.locator("#n3")).to_have_css("top","108px")
            expect(frame.locator("#n2")).to_have_css("top","8px")
            expect(page.locator('[data-id="n3"]')).to_be_focused()
            page.locator("#undo").click()
            assert snap()==before_nudge
            expect(page.locator("#preview")).to_have_attribute("data-preview-ready","true")
            # Deliberately issue a keyboard command in the same JS task as Undo, before srcdoc reload.
            prop(page,"nudge-right").click()
            expect(frame.locator("#n3")).to_have_css("left","98px")
            page.evaluate("""() => {document.getElementById('undo').click();const b=document.querySelector('[data-id="n3"]');b.focus();b.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}))}""")
            expect(frame.locator("#n3")).to_have_css("left","90px")
            expect(frame.locator("#n3")).to_have_css("top","108px")
            expect(frame.locator("#n2")).to_have_css("top","8px")
            page.locator("#undo").click()
            assert snap()==before_nudge
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#add-section").click()
            prop(page,"height").fill("100")
            prop(page,"height").press("Tab")
            page.locator("#add-box").click()
            prop(page,"type").select_option("text")
            prop(page,"height").fill("0")
            prop(page,"height").press("Tab")
            prop(page,"width").fill("140")
            prop(page,"width").press("Tab")
            prop(page,"content").fill("Responsive text wraps to multiple lines. "*24)
            prop(page,"content").press("Tab")
            prop(page,"placement").select_option("Free")
            prop(page,"position-y").fill("80")
            prop(page,"position-y").press("Tab")
            page.locator('[data-id="page"]').click()
            page.locator("#add-section").click()
            page.locator("#viewport").select_option("390")
            expect(frame.locator("#n1")).to_have_attribute("data-wp-reserve","")
            expect(frame.locator("#n2")).to_be_visible()
            import re
            # Actual child height, not just model minHeight, reserves room for the following section.
            expect(frame.locator("#n1")).to_have_attribute("style",re.compile(r"--wp-intrinsic: [1-9][0-9]*px"))
            assert frame.locator("#n1").evaluate("""el=>{const d=el.ownerDocument;return el.getBoundingClientRect().bottom>=d.getElementById('n2').getBoundingClientRect().bottom&&d.getElementById('n3').getBoundingClientRect().top>=d.getElementById('n2').getBoundingClientRect().bottom}""")
            page.locator("#mode").click()
            preview_height=frame.locator("#n1").evaluate("el=>el.offsetHeight")
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            intrinsic=Path(downloaded.value.path()).read_text(encoding="utf-8")
            import hashlib,re
            script=re.search(r"<script>(.*?)</script>",intrinsic,re.S).group(1)
            assert "sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() in intrinsic
            assert "<script>" not in page.evaluate("WPScene.render(webPaletteScene.snapshot(),{preview:true})")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(intrinsic)
            expect(offline.locator("#n1")).to_have_css("height",str(preview_height)+"px")
            assert offline.locator("#n1").evaluate("el=>el.getBoundingClientRect().bottom>=document.getElementById('n2').getBoundingClientRect().bottom")
            offline.close()
            page.locator("#mode").click()
            page.screenshot(path=str(OUT/"intrinsic-reserve.png"))
            # Export resize must recalculate intrinsic reserve rather than freeze the first height.
            responsive=browser.new_page(viewport={"width":768,"height":844})
            responsive.set_content(intrinsic)
            expect(responsive.locator("#n1")).to_have_css("height",str(preview_height)+"px")
            responsive.set_viewport_size({"width":320,"height":844})
            expect(responsive.locator("#n1")).to_have_attribute("style",re.compile(r"--wp-intrinsic: [1-9][0-9]*px"))
            assert responsive.locator("#n3").evaluate("el=>el.getBoundingClientRect().top>=document.getElementById('n2').getBoundingClientRect().bottom")
            responsive.close()
            # Touch emulation: tap selection and use the explicit grip rather than stealing ordinary scroll.
            touch=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
            touch_errors=[]
            touch.on("pageerror",lambda e:touch_errors.append(str(e)))
            touch.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            expect(touch.locator("#preview")).to_have_attribute("data-preview-ready","true")
            touch.locator("#add-section").tap()
            touch.locator("#add-box").tap()
            prop(touch,"placement").select_option("Free")
            prop(touch,"width").fill("100")
            prop(touch,"width").press("Tab")
            prop(touch,"position-x").fill("40")
            prop(touch,"position-x").press("Tab")
            prop(touch,"position-y").fill("70")
            prop(touch,"position-y").press("Tab")
            touch.locator("#viewport").select_option("390")
            prop(touch,"layout-scope").select_option("mobile")
            touch.locator("#snap-toggle").tap()
            touch.locator('[data-id="n1"]').tap()
            tf=touch.frame_locator("#preview")
            tf.locator("#n2").tap()
            assert touch.evaluate("webPaletteScene.selection()")==["n2"]
            expect(tf.locator(".builder-move-grip")).to_be_visible()
            grip=tf.locator(".builder-move-grip")
            grip.scroll_into_view_if_needed()
            b=grip.bounding_box();assert b
            cx=b["x"]+18;cy=b["y"]+18
            cdp=touch.context.new_cdp_session(touch)
            cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":cx,"y":cy}]})
            for k in range(1,7):
                cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":cx+3*k,"y":cy+4*k}]})
            cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            expect(tf.locator("#n2")).to_have_css("left","58px")
            expect(tf.locator("#n2")).to_have_css("top","94px")
            touch.screenshot(path=str(OUT/"touch-grip.png"),full_page=True)
            assert not touch_errors,touch_errors
            touch.close()
            # P11d1: contextual inspector tabs and metadata are actual visible controls.
            page.set_viewport_size({"width":1440,"height":900})
            page.locator('[data-id="page"]').click()
            page.locator("#inspect-type").click()
            expect(page.locator("#panel-type")).to_be_visible()
            expect(page.locator("#panel-layout")).not_to_be_visible()
            page.locator("#inspect-type").focus()
            page.keyboard.press("ArrowRight")
            expect(page.locator("#inspect-layout")).to_have_attribute("aria-selected","true")
            expect(page.locator("#inspect-layout")).to_be_focused()
            expect(page.locator("#panel-layout")).to_be_visible()
            expect(page.locator("#panel-type")).not_to_be_visible()
            page.keyboard.press("End")
            expect(page.locator("#inspect-html")).to_have_attribute("aria-selected","true")
            prop(page,"page-description").fill('A page with "quotes" & useful context.')
            prop(page,"page-description").press("Tab")
            expect(page.locator("#inspect-html")).to_have_attribute("aria-selected","true")
            assert snap()["description"]=='A page with "quotes" & useful context.'
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            metadata=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert '<meta name="description" content="A page with &quot;quotes&quot; &amp; useful context.">' in metadata
            page.locator("#undo").click()
            assert "description" not in snap()
            page.locator("#redo").click()
            assert snap()["description"].startswith("A page")
            page.screenshot(path=str(OUT/"inspector-html.png"))
            page.locator('[data-id="n2"]').click()
            page.locator("#inspect-appearance").click()
            expect(page.locator("#recipe")).to_be_visible()
            expect(page.locator("#content")).not_to_be_visible()
            page.screenshot(path=str(OUT/"inspector-appearance.png"))
            # P11d2: canonical library, independent per-object style, exact Code view.
            expect(page.locator("#library-palette option")).to_have_count(96)
            expect(page.locator("#library-recipe option")).to_have_count(14)
            page.locator("#library-palette").select_option("product-cobalt")
            page.locator("#library-theme").select_option("dark")
            page.locator("#library-role").select_option("accent")
            before_library=snap()
            page.locator("#apply-palette").click()
            assert snap()!=before_library
            assert snap()["root"]["children"][0]["children"][0]["layout"]==before_library["root"]["children"][0]["children"][0]["layout"]
            page.locator("#library-recipe").select_option("liquid-glass")
            page.locator("#library-transparency").select_option("auto")
            page.locator("#apply-library-recipe").click()
            material=snap()["root"]["children"][0]["children"][0]["style"]["material"]
            assert material["id"]=="liquid-glass" and material["palette"]=="product-cobalt"
            expect(frame.locator("#n2")).to_have_css("backdrop-filter","blur(8px)")
            page.locator("#font-size").fill("20")
            page.locator("#font-size").press("Tab")
            expect(frame.locator("#n2")).to_have_css("font-size","20px")
            page.locator("#font-weight").fill("600")
            page.locator("#font-weight").press("Tab")
            expect(frame.locator("#n2")).to_have_css("font-weight","600")
            page.locator("#text-align").select_option("center")
            expect(frame.locator("#n2")).to_have_css("text-align","center")
            page.screenshot(path=str(OUT/"shared-library.png"))
            before_code=snap()
            page.locator("#code-view").click()
            expect(page.locator("#code-panel")).to_be_visible()
            expect(page.locator("#preview")).not_to_be_visible()
            assert page.locator("#code-source").input_value()==page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            expect(page.locator("#code-source")).to_have_attribute("readonly","")
            assert snap()==before_code
            page.locator("#select-code").click()
            assert page.locator("#code-source").evaluate("el=>el.selectionEnd-el.selectionStart===el.value.length")
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            shared=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert shared==page.locator("#code-source").input_value()
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(shared)
            expect(offline.locator("#n2")).to_have_css("font-size","20px")
            expect(offline.locator("#n2")).to_have_css("backdrop-filter","blur(8px)")
            offline.emulate_media(reduced_motion="reduce")
            offline.close()
            page.screenshot(path=str(OUT/"code-view.png"))
            page.locator("#code-view").click()
            expect(page.locator("#preview")).to_be_visible()
            assert snap()==before_code
            assert page.evaluate("""() => {let d=webPaletteScene.snapshot();for(const style of [{fontSize:999},{fontFamily:'url(https://example.com)'},{material:{id:'glass',edge:'red;position:fixed'}}]){try{WPScene.command(d,{op:'update',id:'n2',patch:{style}});return false}catch{}}return true}""")
            # P11d3: insert native editable composites; disclosure state is visitor-only.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#viewport").select_option("768")
            page.locator("#component-kind").select_option("navbar")
            page.locator("#add-component").click()
            expect(frame.locator("nav#n1")).to_be_visible()
            assert [x["kind"] for x in snap()["root"]["children"][0]["children"]]==["heading","link","link","link"]
            page.locator('[data-id="page"]').click()
            page.locator("#component-kind").select_option("card")
            page.locator("#add-component").click()
            expect(frame.locator("article#n6")).to_be_visible()
            assert [x["kind"] for x in snap()["root"]["children"][1]["children"]]==["image","heading","text","link"]
            page.locator('[data-id="n8"]').click()
            prop(page,"content").fill("Editable card heading")
            prop(page,"content").press("Tab")
            expect(frame.locator("#n8")).to_have_text("Editable card heading")
            page.locator('[data-id="page"]').click()
            page.locator("#component-kind").select_option("accordion")
            page.locator("#add-component").click()
            expect(frame.locator("details#n11")).to_have_attribute("open","")
            expect(frame.locator("#n12")).to_be_visible()
            page.locator("#inspect-behavior").click()
            page.locator("#disclosure-label").fill("Frequently asked question")
            page.locator("#disclosure-label").press("Tab")
            expect(frame.locator("#n11 summary")).to_have_text("Frequently asked question")
            assert snap()["root"]["children"][2]["disclosure"]["open"] is False
            page.locator('[data-id="n12"]').click()
            prop(page,"content").fill("An editable response.")
            prop(page,"content").press("Tab")
            expect(frame.locator("#n12")).to_have_text("An editable response.")
            stable=snap()
            page.locator("#mode").click()
            expect(frame.locator("#n12")).not_to_be_visible()
            frame.locator("#n11 summary").click()
            expect(frame.locator("#n12")).to_be_visible()
            frame.locator("#n11 summary").press("Enter")
            expect(frame.locator("#n12")).not_to_be_visible()
            assert snap()==stable
            page.locator("#mode").click()
            expect(frame.locator("#n12")).to_be_visible()
            page.locator('[data-id="n11"]').click()
            page.locator("#inspect-behavior").click()
            page.locator("#disclosure-open").select_option("open")
            page.locator("#mode").click()
            expect(frame.locator("#n12")).to_be_visible()
            page.locator("#mode").click()
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            components=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert "<script>" not in components
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(components)
            expect(offline.locator("nav#n1")).to_be_visible()
            expect(offline.locator("#n12")).to_be_visible()
            offline.locator("#n11 summary").press("Space")
            expect(offline.locator("#n12")).not_to_be_visible()
            offline.locator("#n11 summary").click()
            expect(offline.locator("#n12")).to_have_text("An editable response.")
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth")
            offline.close()
            # Conversion from generic box seeds editable children, retains geometry and undo.
            page.locator('[data-id="page"]').click()
            page.locator("#add-box").click()
            before_convert=snap()
            prop(page,"type").select_option("card")
            expect(frame.locator("article#n13")).to_be_visible()
            assert len(snap()["root"]["children"][-1]["children"])==4
            assert snap()["root"]["children"][-1]["layout"]==before_convert["root"]["children"][-1]["layout"]
            page.locator("#undo").click()
            assert snap()==before_convert
            assert page.evaluate("""() => {let d=webPaletteScene.snapshot();try{WPScene.command(d,{op:'update',id:'n12',patch:{layout:{position:{x:1,y:1}}}});return false}catch{};try{WPScene.command(d,{op:'update',id:'n11',patch:{disclosure:{label:'',open:true}}});return false}catch{};return true}""")
            page.screenshot(path=str(OUT/"editable-components.png"))
            # P11d4: real tab panels, editing in Build, keyboard and standalone behavior.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#component-kind").select_option("tabs")
            page.locator("#add-component").click()
            expect(frame.locator("#n1 [data-wp-tab]")).to_have_count(3)
            expect(frame.locator("#n2")).to_be_visible()
            expect(frame.locator("#n4")).to_be_visible()
            expect(frame.locator("#n6")).to_be_visible()
            page.locator('[data-id="n4"]').click()
            prop(page,"name").fill("Specifications")
            prop(page,"name").press("Tab")
            expect(frame.locator("#tab-n4")).to_have_text("Specifications")
            page.locator('[data-id="n1"]').click()
            page.locator("#inspect-type").click()
            page.locator("#add-tab-panel").click()
            expect(frame.locator("#n8")).to_be_visible()
            page.locator('[data-id="n1"]').click()
            page.locator("#inspect-behavior").click()
            page.locator("#initial-tab").select_option("1")
            stable=snap()
            page.locator("#mode").click()
            expect(frame.locator("#n4")).to_be_visible()
            expect(frame.locator("#n2")).not_to_be_visible()
            expect(frame.locator("#tab-n4")).to_have_attribute("aria-selected","true")
            frame.locator("#tab-n4").press("ArrowRight")
            expect(frame.locator("#tab-n6")).to_be_focused()
            expect(frame.locator("#n6")).to_be_visible()
            expect(frame.locator("#n4")).not_to_be_visible()
            frame.locator("#tab-n6").press("Home")
            expect(frame.locator("#n2")).to_be_visible()
            frame.locator("#tab-n2").press("End")
            expect(frame.locator("#n8")).to_be_visible()
            assert snap()==stable
            page.locator("#mode").click()
            expect(frame.locator("#n2")).to_be_visible()
            expect(frame.locator("#n8")).to_be_visible()
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            tabs_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            for script in re.findall(r"<script>(.*?)</script>",tabs_html,re.S):
                assert "sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() in tabs_html
            assert "<script>" not in page.evaluate("WPScene.render(webPaletteScene.snapshot(),{preview:true})")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(tabs_html)
            expect(offline.locator("#n4")).to_be_visible()
            expect(offline.locator("#n2")).not_to_be_visible()
            offline.locator("#tab-n2").click()
            expect(offline.locator("#n2")).to_be_visible()
            offline.locator("#tab-n2").press("ArrowRight")
            expect(offline.locator("#n4")).to_be_visible()
            offline.locator("#tab-n4").press("End")
            expect(offline.locator("#n8")).to_be_visible()
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth")
            offline.close()
            page.locator('[data-id="n4"]').click()
            before_remove=snap()
            page.locator("#remove").click()
            expect(frame.locator("#tab-n4")).to_have_count(0)
            assert len(snap()["root"]["children"][0]["children"])==3
            page.locator("#undo").click()
            assert snap()==before_remove
            page.screenshot(path=str(OUT/"editable-tabs.png"))
            # P11d5: real editable slides, manual visitor navigation, responsive gallery.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#component-kind").select_option("carousel")
            page.locator("#add-component").click()
            expect(frame.locator("#n1 [data-wp-slide]")).to_have_count(3)
            expect(frame.locator("#n2")).to_be_visible()
            expect(frame.locator("#n5")).to_be_visible()
            expect(frame.locator("#n8")).to_be_visible()
            page.locator('[data-id="n1"]').click()
            page.locator("#inspect-behavior").click()
            page.locator("#initial-tab").select_option("1")
            stable=snap()
            page.locator("#mode").click()
            expect(frame.locator("#n5")).to_be_visible()
            expect(frame.locator("#n2")).not_to_be_visible()
            frame.locator("#n1 [data-wp-next]").click()
            expect(frame.locator("#n8")).to_be_visible()
            expect(frame.locator("#n1 [data-wp-next]")).to_be_disabled()
            expect(frame.locator("#n1 [data-wp-count]")).to_have_text("3 / 3")
            frame.locator("#n1 [data-wp-prev]").press("ArrowLeft")
            expect(frame.locator("#n5")).to_be_visible()
            assert snap()==stable
            page.locator("#mode").click()
            expect(frame.locator("#n2")).to_be_visible()
            page.locator('[data-id="page"]').click()
            page.locator("#component-kind").select_option("gallery")
            page.locator("#add-component").click()
            expect(frame.locator("#n11 > img")).to_have_count(6)
            page.locator("#viewport").select_option("390")
            expect(frame.locator("#n11")).to_have_css("display","grid")
            assert frame.locator("#n11").evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length===2")
            page.locator("#mode").click()
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            gallery_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            for script in re.findall(r"<script>(.*?)</script>",gallery_html,re.S):
                assert "sha256-"+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() in gallery_html
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(gallery_html)
            expect(offline.locator("#n5")).to_be_visible()
            offline.locator("#n1 [data-wp-prev]").click()
            expect(offline.locator("#n2")).to_be_visible()
            expect(offline.locator("#n1 [data-wp-prev]")).to_be_disabled()
            expect(offline.locator("#n11 > img")).to_have_count(6)
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth")
            offline.close()
            page.locator("#mode").click()
            page.screenshot(path=str(OUT/"carousel-gallery.png"))
            # P11d6: portable reusable components are independent editable copies.
            page.locator('[data-id="n1"]').click()
            page.locator("#component-library summary").click()
            page.locator("#component-library-name").fill("Featured carousel")
            stable=snap()
            page.locator("#save-component").click()
            expect(page.locator("#library-count")).to_have_text("1 / 30")
            assert snap()==stable
            page.locator('[data-id="page"]').click()
            first_copy="n"+str(snap()["nextId"])
            page.locator("#insert-saved-component").click()
            expect(frame.locator("#"+first_copy+" [data-wp-slide]")).to_have_count(3)
            assert snap()["root"]["children"][-1]["tabSettings"]["initial"]==1
            original_ids=page.evaluate("""() => {const a=webPaletteScene.snapshot().root.children[0];const ids=n=>[n.id,...n.children.flatMap(ids)];return ids(a)}""")
            copy_ids=page.evaluate("""() => {const a=webPaletteScene.snapshot().root.children.at(-1);const ids=n=>[n.id,...n.children.flatMap(ids)];return ids(a)}""")
            assert not set(original_ids)&set(copy_ids)
            page.locator("#undo").click()
            assert snap()==stable
            expect(page.locator("#library-count")).to_have_text("1 / 30")
            # Library export is separate, and blank projects do not delete it.
            with page.expect_download() as downloaded:
                page.locator("#component-library-export").click()
            component_backup=Path(downloaded.value.path()).read_text(encoding="utf-8")
            import json
            assert json.loads(component_backup)["items"][0]["name"]=="Featured carousel"
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#insert-saved-component").click()
            expect(frame.locator("#n1 [data-wp-slide]")).to_have_count(3)
            page.locator("#mode").click()
            expect(frame.locator("#n5")).to_be_visible()
            frame.locator("#n1 [data-wp-next]").click()
            expect(frame.locator("#n8")).to_be_visible()
            page.locator("#mode").click()
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            page.locator("#component-library summary").click()
            expect(page.locator("#library-count")).to_have_text("1 / 30")
            page.locator("#component-library-name").fill("Renamed carousel")
            page.locator("#rename-component").click()
            expect(page.locator("#saved-component option")).to_have_text("Renamed carousel · carousel")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#delete-component").click()
            expect(page.locator("#library-count")).to_have_text("0 / 30")
            expect(frame.locator("#n1 [data-wp-slide]")).to_have_count(3)
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#component-library-import").set_input_files({"name":"components.json","mimeType":"application/json","buffer":component_backup.encode()})
            expect(page.locator("#saved-component option")).to_have_text("Featured carousel · carousel")
            assert page.evaluate("""() => {let d=WPScene.blank();d=WPScene.command(d,{op:'add',parent:'page',kind:'card'});d=WPScene.command(d,{op:'update',id:'n5',patch:{href:'#n3'}});let c=WPScene.find(d.root,'n1');let dest=WPScene.command(d,{op:'insertComponent',parent:'page',component:c});return WPScene.find(dest.root,'n10').href==='#n8'&&dest.root.children[1].layout.position===null}""")
            page.screenshot(path=str(OUT/"saved-components.png"))
            # P11d7: shared palette roles, local override, atomic theme changes, offline parity.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#inspect-appearance").click()
            page.locator("#project-palette").select_option("product-ember")
            page.locator("#apply-project-palette").click()
            assert snap()["design"]["palette"]=="product-ember"
            page.locator("#token-pair").select_option("background")
            page.locator("#add-box").click()
            page.locator("#inspect-appearance").click()
            page.locator("#token-pair").select_option("surface")
            page.locator('[data-id="page"]').click()
            page.locator("#add-box").click()
            page.locator("#inspect-appearance").click()
            page.locator("#token-pair").select_option("accent")
            page.locator("#fill").evaluate("el=>{el.value='#123456';el.dispatchEvent(new Event('change',{bubbles:true}))}")
            assert snap()["root"]["children"][1]["style"]["fillToken"] is None
            assert snap()["root"]["children"][1]["style"]["colorToken"]=="accent"
            page.locator('[data-id="page"]').click()
            before_theme=snap()
            page.locator("#project-theme").select_option("dark")
            page.locator("#apply-project-palette").click()
            after=snap()
            assert after["design"]["theme"]=="dark"
            assert after["root"]["children"][1]["style"]["fill"]=="#123456"
            assert after["root"]["children"][0]["style"]["fill"]!=before_theme["root"]["children"][0]["style"]["fill"]
            assert after["root"]["children"][0]["layout"]==before_theme["root"]["children"][0]["layout"]
            assert frame.locator("#n1").evaluate("el=>getComputedStyle(el).backgroundColor")!=frame.locator("#n2").evaluate("el=>getComputedStyle(el).backgroundColor")
            page.locator("#undo").click()
            assert snap()==before_theme
            page.locator("#redo").click()
            assert snap()==after
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            token_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(token_html)
            for node_id in ["page","n1","n2"]:
                assert offline.locator("#"+node_id).evaluate("el=>getComputedStyle(el).backgroundColor")==frame.locator("#"+node_id).evaluate("el=>getComputedStyle(el).backgroundColor")
            offline.close()
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            assert snap()==after
            page.locator("#inspect-appearance").click()
            expect(page.locator("#project-theme")).to_have_value("dark")
            page.screenshot(path=str(OUT/"project-tokens.png"))
            # P11d8: project-local linked master, atomic publish and per-field overrides.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#component-kind").select_option("card")
            page.locator("#add-component").click()
            page.locator("#linked-components summary").click()
            page.locator("#make-linked-master").click()
            expect(page.locator("#linked-count")).to_have_text("1 / 20")
            page.locator('[data-id="page"]').click()
            copy_id="n"+str(snap()["nextId"])
            page.locator("#insert-linked-instance").click()
            expect(frame.locator("#"+copy_id)).to_be_visible()
            copy_node=snap()["root"]["children"][1]
            copy_heading=copy_node["children"][1]["id"]
            copy_text=copy_node["children"][2]["id"]
            page.locator('[data-id="'+copy_heading+'"]').click()
            prop(page,"content").fill("Local heading")
            prop(page,"content").press("Tab")
            page.locator('[data-id="n3"]').click()
            prop(page,"content").fill("Published heading")
            prop(page,"content").press("Tab")
            page.locator('[data-id="n4"]').click()
            prop(page,"content").fill("Published description")
            prop(page,"content").press("Tab")
            page.locator('[data-id="n1"]').click()
            page.locator("#inspect-type").click()
            before_publish=snap()
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#publish-master").click()
            expect(frame.locator("#"+copy_heading)).to_have_text("Local heading")
            expect(frame.locator("#"+copy_text)).to_have_text("Published description")
            after_publish=snap()
            assert after_publish["root"]["children"][1]["id"]==copy_id
            page.locator("#undo").click()
            assert snap()==before_publish
            page.locator("#redo").click()
            assert snap()==after_publish
            assert page.evaluate("""() => {let d=webPaletteScene.snapshot();try{WPScene.command(d,{op:'add',parent:d.root.children[1].id,kind:'box'});return false}catch{return true}}""")
            page.locator('[data-id="'+copy_id+'"]').click()
            page.locator("#inspect-type").click()
            page.locator("#detach-instance").click()
            assert "instance" not in snap()["root"]["children"][1]
            page.locator("#add-box").click()
            assert len(snap()["root"]["children"][1]["children"])==5
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            expect(frame.locator("#"+copy_heading)).to_have_text("Local heading")
            assert len(snap()["masters"])==1
            assert "instance" not in snap()["root"]["children"][1]
            page.screenshot(path=str(OUT/"linked-components.png"))
            # P11e1: native baseline and first migrated variants, bilingual content and export.
            page.locator("#template-picker summary").click()
            page.locator("#template-home").select_option("centered")
            page.locator("#template-services").select_option("showcase")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template-load").click()
            expect(frame.locator("h1")).to_have_text("Websites built to be found.")
            assert len(snap()["root"]["children"])==10
            assert len(snap()["root"]["children"][2]["children"])>=3
            assert frame.locator("img").count()>0
            assert frame.locator("img").first.evaluate("el=>el.complete&&el.naturalWidth>0")
            page.locator("#mode").click()
            expect(frame.locator("[data-wp-tabs]").first).to_be_visible()
            frame.locator("[data-wp-tabs]").first.locator("[data-wp-tab]").nth(1).click()
            expect(frame.locator("[data-wp-tabs]").first.locator("[data-wp-tab]").nth(1)).to_have_attribute("aria-selected","true")
            page.locator("#mode").click()
            page.locator("#template-language").select_option("fa")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template-load").click()
            expect(frame.locator("html")).to_have_attribute("dir","rtl")
            expect(frame.locator("h1")).to_have_text("وب‌سایت‌هایی برای دیده‌شدن.")
            page.locator("#viewport").select_option("390")
            assert frame.locator("html").evaluate("el=>el.scrollWidth<=el.clientWidth")
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            migrated=Path(downloaded.value.path()).read_text(encoding="utf-8")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(migrated)
            expect(offline.locator("h1")).to_have_text("وب‌سایت‌هایی برای دیده‌شدن.")
            assert offline.locator("img").first.evaluate("el=>el.complete&&el.naturalWidth>0")
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth")
            offline.close()
            page.screenshot(path=str(OUT/"composition-migration-fa.png"))
            # P11e2: every catalog variant and full preset produces a native validated scene.
            inventory=page.evaluate("""() => {let total=0,presets=0;for(const lang of ['en','fa']){for(const section of WPTemplateData.sections)for(const variant of section.variants){const d=WPTemplates.build({[section.id]:variant.id},lang);WPScene.validate(d);total++}for(const preset of WPTemplateData.presets){WPScene.validate(WPTemplates.build(preset.choices,lang));presets++}}return {total,presets,count:WPTemplates.count}}""")
            assert inventory=={"total":82,"presets":10,"count":41}
            page.locator("#template-preset").select_option("cinematic")
            expect(page.locator("#template-home")).to_have_value("immersive")
            expect(page.locator("#template-services")).to_have_value("showcase")
            page.locator("#template-language").select_option("en")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template-load").click()
            expect(frame.locator("h1")).to_have_text("Websites built to be found.")
            assert frame.locator("details summary").first.inner_text()=="Menu"
            page.locator("#mode").click()
            menu=frame.locator("details").first
            expect(menu).not_to_have_attribute("open","")
            menu.locator("summary").click()
            expect(menu.locator("nav")).to_be_visible()
            page.locator("#mode").click()
            page.locator("#template-preset").select_option("editorial")
            expect(page.locator("#template-pricing")).to_have_value("matrix")
            page.locator("#template-footer").select_option("minimal")
            expect(page.locator("#template-preset")).to_have_value("")
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#template-load").click()
            expect(frame.locator("h1")).to_have_text("Websites built to be found.")
            expect(frame.get_by_text("Example engagement focus — scope agreed individually",exact=True)).to_be_visible()
            page.locator("#viewport").select_option("320")
            assert frame.locator("html").evaluate("el=>el.scrollWidth<=el.clientWidth")
            page.screenshot(path=str(OUT/"composition-editorial.png"))
            # P11e3: non-destructive legacy project migration with review report.
            before_migration=snap()
            legacy={"schema":1,"variants":{"home":"centered","services":"showcase"},"order":["services","home","work","studio","approach","pricing","insights","contact"],"removed":["insights"],"design":{"palette":"product-cobalt","theme":"dark","mode":"full","tone":"balanced","style":"glass"},"text":{"en":{"home:heroTitle":"Migrated headline","home:missing":"Unmapped text"},"fa":{"home:heroTitle":"عنوان مهاجرت"}}, "components":{"home:art":{"asset":"materialStudy","alt":{"en":"Migrated artwork"},"width":75}},"groupLayouts":{"home:copy":{"all":{"gap":"24"},"mobile":{"gap":"8"}}},"instances":{"home:item123":{"group":"home:copy","kind":"p"}},"groupOrder":{"home:copy":["home:heroTitle","home:item123","home:heroBody"]}}
            legacy["text"]["en"]["home:item123"]="Inserted legacy paragraph"
            backup={"format":"web-palette-project","version":1,"project":{"name":"Migration example","draft":legacy,"concepts":[{"name":"Alternate","draft":legacy}]}}
            page.locator("#legacy-migration summary").click()
            page.locator("#legacy-file").set_input_files({"name":"legacy.json","mimeType":"application/json","buffer":json.dumps(backup).encode()})
            expect(page.locator("#legacy-source option")).to_have_count(2)
            page.locator("#legacy-preview").click()
            expect(page.locator("#legacy-report")).to_contain_text("home:missing")
            expect(page.locator("#legacy-report")).to_contain_text("review items")
            assert snap()==before_migration
            with page.expect_download() as downloaded:
                page.locator("#legacy-scene-download").click()
            converted=json.loads(Path(downloaded.value.path()).read_text(encoding="utf-8"))
            assert converted["design"]["theme"]=="dark" and len(converted["root"]["children"])==9
            with page.expect_download() as downloaded:
                page.locator("#legacy-report-download").click()
            report=json.loads(Path(downloaded.value.path()).read_text(encoding="utf-8"))
            assert any(x["key"]=="design.style" for x in report["unmapped"])
            assert snap()==before_migration
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#legacy-apply").click()
            expect(frame.locator("h1")).to_have_text("Migrated headline")
            expect(frame.get_by_text("Inserted legacy paragraph",exact=True)).to_be_visible()
            expect(frame.locator('img[alt="Migrated artwork"]')).to_have_count(1)
            assert snap()==converted
            page.locator("#legacy-source").select_option("1")
            page.locator("#legacy-language").select_option("fa")
            page.locator("#legacy-preview").click()
            expect(page.locator("#legacy-report")).to_contain_text("FA")
            assert snap()==converted
            page.locator("#legacy-file").set_input_files({"name":"invalid.json","mimeType":"application/json","buffer":b'{"schema":999}'})
            expect(page.locator("#legacy-report")).to_contain_text("Expected")
            expect(page.locator("#legacy-apply")).to_be_disabled()
            assert snap()==converted
            page.screenshot(path=str(OUT/"legacy-migration.png"))
            # P11e4: multi-project workspace, concepts, comparison and portable project backup.
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            original=snap()
            page.locator("#project-workspace summary").click()
            initial_project=page.locator("#project-select").input_value()
            page.locator("#project-name").fill("Second project")
            page.locator("#project-new").click()
            expect(page.locator("#project-current")).to_have_text("Second project")
            assert snap()["root"]["children"]==[]
            page.locator("#add-box").click()
            prop(page,"type").select_option("heading")
            prop(page,"content").fill("First direction")
            prop(page,"content").press("Tab")
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            first=snap()
            page.locator("#concept-name").fill("Direction A")
            page.locator("#concept-save").click()
            expect(page.locator("#concept-count")).to_have_text("1 / 10")
            prop(page,"content").fill("Second direction")
            prop(page,"content").press("Tab")
            second=snap()
            page.locator("#concept-compare").click()
            expect(page.locator("#compare-dialog")).to_be_visible()
            expect(page.frame_locator("#compare-current").locator("h1")).to_have_text("Second direction")
            expect(page.frame_locator("#compare-concept").locator("h1")).to_have_text("First direction")
            page.locator("#compare-close").click()
            assert snap()==second
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#concept-restore").click()
            expect(frame.locator("h1")).to_have_text("First direction")
            assert snap()==first
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            with page.expect_download() as downloaded:
                page.locator("#project-export").click()
            project_json=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert json.loads(project_json)["project"]["concepts"][0]["scene"]==first
            page.locator("#project-select").select_option(initial_project)
            expect(page.locator("#project-current")).to_have_text("My first project")
            assert snap()==original
            page.locator("#project-import").set_input_files({"name":"native.json","mimeType":"application/json","buffer":project_json.encode()})
            expect(page.locator("#project-count")).to_have_text("3 / 12")
            expect(frame.locator("h1")).to_have_text("First direction")
            expect(page.locator("#concept-count")).to_have_text("1 / 10")
            imported=page.locator("#project-select").input_value()
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            page.locator("#project-workspace summary").click()
            expect(page.locator("#project-select")).to_have_value(imported)
            assert snap()==first
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#project-delete").click()
            expect(page.locator("#project-count")).to_have_text("2 / 12")
            expect(page.locator("#project-current")).to_have_text("My first project")
            assert snap()==original
            assert page.evaluate("localStorage.getItem('legacy-sentinel')")=="unchanged"
            page.screenshot(path=str(OUT/"project-workspace.png"))
            # P11e5: custom palette storage, recolored trusted artwork, independent overrides.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#inspect-appearance").click()
            page.locator("#custom-palette-name").fill("Copper brand")
            page.locator("#custom-palette-name").press("Tab")
            for i,c in enumerate(["#211811","#392a20","#ab6840","#dca57e","#f8efe2"]):
                page.locator("#custom-color-"+str(i)).evaluate("(el,c)=>{el.value=c;el.dispatchEvent(new Event('change',{bubbles:true}))}",c)
            page.locator("#custom-palette-save").click()
            custom=snap()["customPalettes"][0]
            assert custom["name"]=="Copper brand" and custom["colors"][2]=="#AB6840"
            assert snap()["design"]["palette"]==custom["id"]
            page.locator("#component-kind").select_option("image")
            page.locator("#add-component").click()
            page.locator("#inspect-type").click()
            page.locator("#image-art").select_option("brandSystem")
            expect(frame.locator("#n1")).to_be_visible()
            colored=frame.locator("#n1").get_attribute("src")
            assert colored!=page.evaluate("WPTemplateAssets.brandSystem.src")
            page.locator("#art-theme").select_option("original")
            expect(frame.locator("#n1")).to_have_attribute("src",page.evaluate("WPTemplateAssets.brandSystem.src"))
            page.locator("#art-theme").select_option("project")
            page.locator('[data-id="page"]').click()
            page.locator("#inspect-appearance").click()
            before_dark=snap()
            page.locator("#project-theme").select_option("dark")
            page.locator("#apply-project-palette").click()
            assert snap()["design"]["theme"]=="dark" and snap()["design"]["palette"]==custom["id"]
            expect(frame.locator("#n1")).not_to_have_attribute("src",colored)
            dark_src=frame.locator("#n1").get_attribute("src")
            page.locator("#undo").click()
            assert snap()==before_dark
            expect(frame.locator("#n1")).to_have_attribute("src",colored)
            page.locator("#redo").click()
            expect(frame.locator("#n1")).to_have_attribute("src",dark_src)
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            art_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(art_html)
            expect(offline.locator("#n1")).to_have_attribute("src",dark_src)
            assert offline.locator("#n1").evaluate("el=>el.complete&&el.naturalWidth>0")
            offline.close()
            expect(page.locator("#workspace-status")).to_have_attribute("data-state","saved")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-builder-ready","true")
            assert snap()["customPalettes"]==[custom]
            expect(frame.locator("#n1")).to_have_attribute("src",dark_src)
            page.locator("#inspect-appearance").click()
            expect(page.locator("#project-palette")).to_have_value(custom["id"])
            page.locator("#custom-palette-edit").select_option(custom["id"])
            expect(page.locator("#custom-palette-delete")).to_be_disabled()
            page.screenshot(path=str(OUT/"custom-palette-art.png"))
            # P11e5b: font import, role binding and brand identity insertion.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#inspect-appearance").click()
            # Use an actual locally installed open font; no network or bundled user font.
            candidates=[p for p in Path("/usr/share/fonts/truetype").rglob("*.ttf") if p.stat().st_size<=750000]
            assert candidates,"CI needs a local TTF font fixture"
            page.locator("#project-font-file").set_input_files(str(candidates[0]))
            expect(page.locator("#project-font-heading option")).to_have_count(5)
            face=snap()["fonts"][0]
            ref="font-"+face["id"]
            page.locator("#project-font-heading").select_option(ref)
            page.locator("#brand-first").fill("Studio")
            page.locator("#brand-first").press("Tab")
            page.locator("#brand-second").fill("North")
            page.locator("#brand-second").press("Tab")
            page.locator("#brand-mark").select_option("diamond")
            page.locator("#brand-save").click()
            page.locator("#inspect-type").click()
            page.locator("#insert-brand").click()
            expect(frame.get_by_text("StudioNorth",exact=True)).to_be_visible()
            page.locator('[data-id="page"]').click()
            page.locator("#component-kind").select_option("heading")
            page.locator("#add-component").click()
            heading="n"+str(snap()["nextId"]-1)
            expect(frame.locator("#"+heading)).to_have_css("font-family",f'WPFont_{face["id"]}, system-ui, sans-serif')
            assert frame.locator("#"+heading).evaluate("""async(el)=>{await el.ownerDocument.fonts.ready;return [...el.ownerDocument.fonts].some(f=>f.status==='loaded')}""")
            with page.expect_download() as downloaded:
                page.locator("#download").click()
            font_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert "font-src data:" in font_html and "@font-face" in font_html
            offline=browser.new_page(viewport={"width":390,"height":844})
            offline.set_content(font_html)
            expect(offline.get_by_text("StudioNorth",exact=True)).to_be_visible()
            assert offline.locator("#"+heading).evaluate("""async(el)=>{await el.ownerDocument.fonts.ready;return [...el.ownerDocument.fonts].some(f=>f.status==='loaded')}""")
            offline.close()
            page.locator('[data-id="page"]').click()
            page.locator("#inspect-appearance").click()
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#remove-font-"+face["id"]).click()
            assert "fonts" not in snap() and snap()["typography"]["heading"] is None
            page.locator("#undo").click()
            assert snap()["fonts"][0]["id"]==face["id"]
            # P11e5c: selected-language legacy fonts and weight mapping, embedded bytes.
            migrated_font=page.evaluate("""(face)=>WPLegacyMigration.convert({schema:1,fonts:[face],typography:{en:{headingFamily:face.family.toLowerCase(),headingWeight:650,bodyWeight:350}}},'en')""",face)
            assert migrated_font["doc"]["fonts"][0]["id"]==face["id"]
            assert migrated_font["doc"]["typography"]["headingWeight"]==650
            assert migrated_font["doc"]["typography"]["bodyWeight"]==350
            if face["style"]=="normal":
                assert migrated_font["doc"]["typography"]["heading"]==ref
            page.locator("#project-weight-heading").fill("650")
            page.locator("#project-weight-heading").press("Tab")
            expect(frame.locator("#"+heading)).to_have_css("font-weight","650")
            page.screenshot(path=str(OUT/"typography-brand.png"))
            # P11f1: non-mutating guide, context help and cross-tab property search.
            before_help=snap()
            page.locator("#guide").click()
            expect(page.locator("#guide-dialog")).to_be_visible()
            expect(page.locator("#guide-progress")).to_have_text("Step 1 of 7")
            page.locator("#guide-next").click()
            expect(page.locator("#guide-step-title")).to_have_text("Draw and select")
            page.locator("#guide-next").click()
            page.locator("#guide-open-target").click()
            expect(page.locator("#guide-dialog")).not_to_be_visible()
            expect(page.locator("#inspect-layout")).to_have_attribute("aria-selected","true")
            page.locator("#property-search").fill("corner radius")
            expect(page.locator("#property-results")).to_be_visible()
            page.locator("#property-results button").filter(has_text="Corner radius").click()
            expect(page.locator("#inspect-appearance")).to_have_attribute("aria-selected","true")
            expect(page.locator("#radius")).to_be_focused()
            page.get_by_role("button",name="Help: Corner radius (px; 9999 = pill)",exact=True).click()
            expect(page.locator("#control-help-dialog")).to_be_visible()
            expect(page.locator("#control-help-body")).to_contain_text("9999")
            page.locator("#control-help-close").click()
            expect(page.locator("#control-help-dialog")).not_to_be_visible()
            page.locator("#property-search").fill("no-such-property-xyz")
            expect(page.locator("#property-results")).to_contain_text("No matching controls")
            page.locator("#property-search-clear").click()
            expect(page.locator("#property-results")).not_to_be_visible()
            assert snap()==before_help
            page.screenshot(path=str(OUT/"guide-property-search.png"))
            # P11f2: floating selection menu, shared inspector actions and clean exports.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#viewport").select_option("390")
            page.locator("#add-box").click()
            expect(frame.locator("#n1")).to_be_visible()
            quick=frame.locator(".builder-quick-toggle")
            expect(quick).to_be_visible()
            before_quick=snap()
            quick.click()
            expect(quick).to_have_attribute("aria-expanded","true")
            frame.locator('[data-quick-action="appearance"]').click()
            expect(page.locator("#inspect-appearance")).to_have_attribute("aria-selected","true")
            expect(quick).to_have_attribute("aria-expanded","false")
            assert snap()==before_quick
            quick.click()
            frame.locator('[data-quick-action="duplicate"]').click()
            expect(frame.locator("#n2")).to_be_visible()
            assert len(snap()["root"]["children"])==2
            page.locator("#undo").click()
            assert snap()==before_quick
            page.locator('[data-id="n1"]').click()
            quick.click()
            frame.locator('[data-quick-action="type"]').press("Escape")
            expect(quick).to_have_attribute("aria-expanded","false")
            expect(quick).to_be_focused()
            quick.click()
            frame.locator('[data-quick-action="remove"]').click()
            expect(frame.locator("#n1")).to_have_count(0)
            page.locator("#undo").click()
            assert snap()==before_quick
            page.locator('[data-id="n1"]').click()
            page.locator("#mode").click()
            expect(quick).not_to_be_visible()
            page.locator("#mode").click()
            expect(quick).to_be_visible()
            page.locator("#tool-box").click()
            expect(quick).not_to_be_visible()
            page.locator("#tool-select").click()
            expect(quick).to_be_visible()
            assert page.evaluate("""() => !WPScene.render(webPaletteScene.snapshot()).includes('builder-quick')""")
            quick.click()
            page.screenshot(path=str(OUT/"floating-selection-actions.png"))
            quick.click()
            # P11f3: independent panels, tree search/branches and selection breadcrumb.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#add-section").click()
            page.locator("#add-box").click()
            page.locator("#add-box").click()
            expect(page.locator('[data-id="n3"]')).to_be_visible()
            before_navigation=snap()
            page.locator('[data-branch="n1"]').click()
            expect(page.locator('[data-id="n3"]')).to_have_count(0)
            page.locator("#layer-reveal").click()
            expect(page.locator('[data-id="n3"]')).to_be_visible()
            page.locator("#layer-search").fill("n3")
            expect(page.locator("#layer-count")).to_have_text("1 match")
            expect(page.locator('[data-id="n1"]')).to_be_visible()
            page.locator("#layer-search").fill("no-such-layer")
            expect(page.locator("#layers")).to_contain_text("No matching layers")
            page.locator("#layer-search-clear").click()
            expect(page.locator('[data-id="n3"]')).to_be_visible()
            page.locator("#selection-path button").nth(1).click()
            assert page.evaluate("webPaletteScene.selection()")==["n1"]
            page.locator('[data-id="n3"]').click()
            width_before=page.locator("#preview").evaluate("el=>el.clientWidth")
            page.locator("#toggle-left").click()
            expect(page.locator("#workspace-left")).not_to_be_visible()
            page.locator("#toggle-right").click()
            expect(page.locator("#workspace-right")).not_to_be_visible()
            assert page.locator("#preview").evaluate("el=>el.clientWidth")==width_before
            page.locator("#toggle-left").click()
            expect(page.locator("#workspace-left")).to_be_visible()
            # Selection menu automatically reopens a collapsed inspector.
            page.locator("#viewport").select_option("390")
            expect(quick).to_be_visible()
            quick.click()
            frame.locator('[data-quick-action="layout"]').click()
            expect(page.locator("#workspace-right")).to_be_visible()
            expect(page.locator("#inspect-layout")).to_have_attribute("aria-selected","true")
            assert snap()==before_navigation
            page.set_viewport_size({"width":390,"height":844})
            page.locator("#toggle-left").click()
            page.locator("#toggle-right").click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            page.locator("#toggle-left").click()
            page.locator("#toggle-right").click()
            page.set_viewport_size({"width":1440,"height":900})
            page.screenshot(path=str(OUT/"workspace-navigation.png"))
            # P11f4: direct plain-text editing, undo, visual zoom and non-mutating pan.
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#blank").click()
            page.locator("#viewport").select_option("390")
            page.locator("#component-kind").select_option("heading")
            page.locator("#add-component").click()
            title=frame.locator("#n1")
            expect(title).to_be_visible()
            old_text=snap()
            title.dblclick()
            inline=frame.locator(".builder-inline-text")
            expect(inline).to_be_visible()
            inline.fill("New inline <heading>")
            inline.press("Control+Enter")
            expect(title).to_have_text("New inline <heading>")
            assert len(snap()["root"]["children"])==1
            assert "&lt;heading&gt;" in page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            page.locator("#undo").click()
            assert snap()==old_text
            page.locator('[data-id="n1"]').click()
            title.dblclick()
            inline.fill("Discard this")
            inline.press("Escape")
            expect(inline).to_have_count(0)
            assert snap()==old_text
            before_zoom=snap()
            page.locator("#canvas-zoom").select_option("50")
            assert frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            assert abs(page.locator("#preview").bounding_box()["width"]-195)<2
            page.locator("#canvas-zoom").select_option("150")
            assert frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            assert abs(page.locator("#preview").bounding_box()["width"]-585)<2
            page.locator("#mode").click()
            expect(page.locator("#canvas-zoom")).to_be_disabled()
            assert abs(page.locator("#preview").bounding_box()["width"]-390)<2
            page.locator("#mode").click()
            page.locator("#canvas-zoom").select_option("100")
            assert snap()==before_zoom
            page.locator('[data-id="page"]').click()
            page.locator("#add-section").click()
            prop(page,"height").fill("1200")
            prop(page,"height").press("Tab")
            expect(frame.locator("#n2")).to_be_visible()
            before_pan=snap()
            page.locator("#tool-pan").click()
            bounds=page.locator("#preview").bounding_box()
            x=bounds["x"]+100
            y=bounds["y"]+220
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-120,steps=8);page.mouse.up()
            assert frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.scrollY")>0
            assert snap()==before_pan
            page.locator("#tool-select").click()
            assert "builder-inline" not in page.evaluate("WPScene.render(webPaletteScene.snapshot())")
            page.screenshot(path=str(OUT/"inline-edit-navigation.png"))
            assert not errors,errors
            browser.close()
        print("PASS: blank scene, nested insertion, type conversion, validation, undo, editable template, exact export and mobile smoke")
    finally:server.shutdown();server.server_close()
if __name__=="__main__":main()
