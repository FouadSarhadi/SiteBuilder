"""First visual-editor slice: real composer, state, reversible operations and help."""
import re
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import base64
import os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"editor"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            page=browser.new_page(viewport={"width":1440,"height":960},reduced_motion="reduce")
            page.route("https://**/*",lambda route:route.abort())
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(origin+"/routes/")
            page.evaluate("localStorage.setItem('sudo-palette-studio-v2','{\\\"active\\\":\\\"product-iris\\\"}')")
            original=page.evaluate("localStorage.getItem('sudo-palette-studio-v2')")
            page.evaluate("""localStorage.setItem("web-palette-editor-v1", JSON.stringify({schema:1,text:{en:{"home:heroTitle":"Migrated legacy heading"}}}))""")
            legacy=page.evaluate("localStorage.getItem('web-palette-editor-v1')")
            page.goto(origin+"/editor/")
            expect(page.locator("html")).to_have_attribute("data-editor-ready","true",timeout=30000)
            frame=page.frame_locator("#preview")
            expect(frame.locator("[data-region]")).to_have_count(10)
            def snapshot():
                return page.evaluate("webPaletteEditor.snapshot()")
            def expand_inspector(name):
                panel=page.locator(f'#inspector details[data-disclosure="{name}"]')
                if panel.count() and panel.get_attribute("open") is None: panel.locator("summary").click()
            def select_region(id):
                page.locator('#section-tree [data-region="'+id+'"] .region-select').click()
            def select_art():
                select_region("home")
                expand_inspector("Editable components")
                page.locator('[data-component="home:art"]').click()
            def wait_variant(id,value):
                expect(frame.locator('[data-region="'+id+'"]')).to_have_attribute("data-variant",value,timeout=30000)
            def wait_ready():
                expect(page.locator("html")).to_have_attribute("data-editor-ready","true",timeout=30000)
            def undo():
                page.locator("#undo").click()
            # Start remains accessible without disrupting migrated drafts.
            expect(page.locator('#start-welcome')).to_be_hidden()
            page.locator('#start-button').click()
            expect(page.locator('#start-dialog')).to_be_visible()
            expect(page.locator('#start-layout-options input[type=radio]')).to_have_count(5)
            before_start=snapshot()
            page.locator('#start-close').click()
            assert snapshot()==before_start
            # Quick Find: actual action/layer navigation, keyboard and cancellation.
            before_find=snapshot()
            page.locator('#quick-find').click()
            page.locator('#quick-find-input').fill('no matching layer xyz')
            expect(page.locator('#quick-find-count')).to_have_text('0 results')
            page.locator('#quick-find-input').fill('home:heroTitle')
            expect(page.locator('#quick-find-results button')).to_have_count(1)
            page.locator('#quick-find-input').press('Enter')
            expect(page.locator('#component-text')).to_be_visible()
            expect(page.locator('#selection-path')).to_contain_text('Heading')
            page.locator('#selection-path .path-crumb').first.click()
            expect(page.locator('#browse-alternatives')).to_be_visible()
            page.keyboard.press('Control+k')
            expect(page.locator('#quick-find-dialog')).to_be_visible()
            page.locator('#quick-find-input').fill('Global design')
            page.locator('#quick-find-input').press('Enter')
            expect(page.locator('#design-panel')).to_be_visible()
            page.locator('#page-tab').click()
            page.locator('#find-layer').click()
            page.locator('#quick-find-input').fill('pricing')
            expect(page.locator('#quick-find-results button').first).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('#quick-find-dialog')).not_to_be_visible()
            assert snapshot()==before_find
            # Spatial pilot: actual two-axis movement, undo, breakpoint and export parity.
            page.locator('#viewport').select_option('1440')
            page.locator('#quick-find').click()
            page.locator('#quick-find-input').fill('home:heroTitle')
            page.locator('#quick-find-input').press('Enter')
            heading=frame.locator('#home h1[data-copy="heroTitle"]')
            before_offset=snapshot()
            native=heading.evaluate('(el)=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y})')
            page.locator('#position-mode').select_option('free')
            page.locator('#position-x').fill('16');page.locator('#position-x').press('Tab')
            page.locator('#position-y').fill('24');page.locator('#position-y').press('Tab')
            assert snapshot()['components']['home:heroTitle']['offsets']['desktop']=={'x':16,'y':24}
            expect(heading).to_have_attribute('data-wp-offset','free')
            moved=heading.evaluate('(el)=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y})')
            assert moved['x']>native['x'] and moved['y']>native['y'],(native,moved)
            grip=frame.locator('.wp-spatial-grip')
            expect(grip).to_be_visible()
            rect=grip.bounding_box();assert rect
            page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
            page.mouse.down();page.mouse.move(rect['x']+rect['width']/2+12,rect['y']+rect['height']/2+10,steps=5);page.mouse.up()
            after_drag=snapshot()['components']['home:heroTitle']['offsets']['desktop']
            assert after_drag['x']!=16 and after_drag['y']!=24,after_drag
            undo();assert snapshot()['components']['home:heroTitle']['offsets']['desktop']=={'x':16,'y':24}
            page.locator('#viewport').select_option('390')
            expect(heading).not_to_have_attribute('data-wp-offset','free')
            expect(page.locator('#position-mode')).to_have_value('flow')
            page.locator('#viewport').select_option('1440')
            expect(heading).to_have_attribute('data-wp-offset','free')
            page.locator('#delivery-button').click()
            expect(page.locator('#delivery-download')).to_be_enabled(timeout=45000)
            page.locator('#delivery-width').select_option('1440')
            delivered=page.frame_locator('#delivery-preview').locator('#home h1[data-wp-component="home:heroTitle"]')
            expect(delivered).to_have_attribute('data-wp-offset','free')
            expect(delivered).to_have_css('translate',heading.evaluate('(el)=>getComputedStyle(el).translate'))
            page.locator('#delivery-width').select_option('390')
            expect(delivered).not_to_have_attribute('data-wp-offset','free')
            page.locator('#delivery-close').click()
            undo();undo();undo()
            assert snapshot()==before_offset
            # Absolute placement leaves flow and preserves independent breakpoint modes.
            page.locator('#position-mode').select_option('absolute')
            expect(heading).to_have_css('position','absolute')
            expect(heading).to_have_attribute('data-wp-offset','absolute')
            expect(heading.locator('xpath=..')).to_have_attribute('data-wp-position-frame','true')
            for axis,value in [('width','200'),('x','24'),('y','16'),('z','3')]:
                page.locator('#position-'+axis).fill(value)
                page.locator('#position-'+axis).press('Tab')
            expect(heading).to_have_css('width','200px')
            expect(heading).to_have_css('z-index','3')
            expect(page.locator('#position-rendered')).to_contain_text('Rendered') if page.locator('#position-rendered').get_attribute('data-constrained')=='false' else expect(page.locator('#position-rendered')).to_contain_text('Constrained')
            before_align=snapshot()
            page.locator('#position-align-x').select_option('2')
            aligned=heading.evaluate('(el)=>({x:el.offsetLeft,max:Math.max(0,el.parentElement.clientWidth-el.offsetWidth)})')
            assert abs(aligned['x']-min(2000,aligned['max']))<=1,aligned
            undo();assert snapshot()==before_align
            # Live two-axis resize changes the stored dimensions only on release.
            before_resize=snapshot()
            handle=frame.locator('.wp-resize')
            expect(handle).to_be_visible()
            expect(handle).to_have_attribute('data-absolute','true')
            old_size=heading.evaluate('(el)=>({w:el.offsetWidth,h:el.offsetHeight})')
            rect=handle.bounding_box();assert rect
            page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
            page.mouse.down();page.mouse.move(rect['x']+rect['width']/2+12,rect['y']+rect['height']/2+10,steps=5)
            assert snapshot()==before_resize
            page.mouse.up()
            new_size=snapshot()['components']['home:heroTitle']['offsets']['desktop']
            assert new_size['width']>old_size['w'] and new_size['height']>0,new_size
            undo();assert snapshot()==before_resize
            handle.press('ArrowRight')
            assert snapshot()['components']['home:heroTitle']['offsets']['desktop']['width']>200
            undo();assert snapshot()==before_resize
            # Direct element dragging is distinct from the toolbar handle.
            before_direct=snapshot()
            heading.scroll_into_view_if_needed()
            hit=heading.bounding_box();assert hit
            # Near the middle of the text box, away from toolbar and corner handle.
            x=hit['x']+hit['width']*.5;y=hit['y']+hit['height']*.5
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+15,y+10,steps=6)
            assert snapshot()==before_direct
            page.mouse.up()
            after_direct=snapshot()
            assert after_direct!=before_direct,after_direct['components']['home:heroTitle']
            undo();assert snapshot()==before_direct
            expect(frame.locator('.wp-align-guide:visible')).to_have_count(0)
            # Escape during direct gesture must leave the stored draft unchanged.
            hit=heading.bounding_box();assert hit
            x=hit['x']+hit['width']*.5;y=hit['y']+hit['height']*.5
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+15,y+10,steps=5)
            page.keyboard.press('Escape');page.mouse.up()
            assert snapshot()==before_direct
            expect(frame.locator('.wp-align-guide:visible')).to_have_count(0)
            placed=heading.evaluate('(el)=>({x:el.offsetLeft,y:el.offsetTop,limitX:el.parentElement.clientWidth-el.offsetWidth,limitY:el.parentElement.clientHeight-el.offsetHeight})')
            assert placed['x']==min(24,max(0,placed['limitX'])) and placed['y']==min(16,max(0,placed['limitY'])),placed
            page.locator('#viewport').select_option('390')
            expect(heading).not_to_have_attribute('data-wp-offset','absolute')
            expect(heading.locator('xpath=..')).not_to_have_attribute('data-wp-position-frame','true')
            page.locator('#viewport').select_option('1440')
            expect(heading).to_have_css('position','absolute')
            page.locator('#delivery-button').click()
            expect(page.locator('#delivery-download')).to_be_enabled(timeout=45000)
            page.locator('#delivery-width').select_option('1440')
            expect(delivered).to_have_css('position','absolute')
            expect(page.frame_locator('#delivery-preview').locator('.wp-align-guide,.wp-frame-drop')).to_have_count(0)
            expect(delivered).to_have_css('width','200px')
            expect(delivered).to_have_css('z-index','3')
            page.locator('#delivery-width').select_option('390')
            expect(delivered).not_to_have_attribute('data-wp-offset','absolute')
            page.locator('#delivery-close').click()
            for _ in range(8):
                if snapshot()==before_offset: break
                undo()
            assert snapshot()==before_offset
            # Compatible containing-frame change: same node and identity, responsive restoration.
            page.locator('#position-mode').select_option('absolute')
            before_frame=snapshot()
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-copy(\s|$)'))
            # Shift-drag a heading beyond its native copy container into the whole hero.
            heading.scroll_into_view_if_needed()
            grip=frame.locator('.wp-spatial-grip')
            hit=grip.bounding_box();art=frame.locator('#home .hero-art').bounding_box()
            assert hit and art
            x=hit['x']+hit['width']*.5;y=hit['y']+hit['height']*.5
            tx=art['x']+art['width']*.5;ty=art['y']+art['height']*.5
            page.keyboard.down('Shift')
            try:
                page.mouse.move(x,y);page.mouse.down();page.mouse.move(tx,ty,steps=12)
                expect(frame.locator('.wp-frame-drop')).to_be_visible()
                assert snapshot()==before_frame
                page.mouse.up()
            finally:
                page.keyboard.up('Shift')
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-layout(\s|$)'))
            expect(frame.locator('.wp-frame-drop')).not_to_be_visible()
            assert snapshot()['components']['home:heroTitle']['offsets']['desktop']['frame']=='hero-layout'
            undo();assert snapshot()==before_frame
            page.locator('#position-frame').select_option('hero-layout')
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-layout(\s|$)'))
            assert snapshot()['components']['home:heroTitle']['offsets']['desktop']['frame']=='hero-layout'
            expect(frame.locator('[data-wp-origin="home:heroTitle"]')).to_have_count(1)
            page.locator('#viewport').select_option('390')
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-copy(\s|$)'))
            expect(frame.locator('[data-wp-origin="home:heroTitle"]')).to_have_count(0)
            page.locator('#viewport').select_option('1440')
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-layout(\s|$)'))
            page.locator('#delivery-button').click()
            expect(page.locator('#delivery-download')).to_be_enabled(timeout=45000)
            page.locator('#delivery-width').select_option('1440')
            expect(delivered.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-layout(\s|$)'))
            page.locator('#delivery-width').select_option('390')
            expect(delivered.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-copy(\s|$)'))
            expect(page.frame_locator('#delivery-preview').locator('[data-wp-origin]')).to_have_count(0)
            page.locator('#delivery-close').click()
            undo();assert snapshot()==before_frame
            expect(heading.locator('xpath=..')).to_have_class(re.compile(r'(^|\s)hero-copy(\s|$)'))
            undo();assert snapshot()==before_offset
            # Registered non-hero section intro uses its own parent frame.
            page.locator('#quick-find').click()
            page.locator('#quick-find-input').fill('work:workTitle')
            page.locator('#quick-find-input').press('Enter')
            work_heading=frame.locator('#work h2[data-copy="workTitle"]')
            page.locator('#position-mode').select_option('absolute')
            expect(work_heading).to_have_css('position','absolute')
            expect(work_heading.locator('xpath=..')).to_have_attribute('data-wp-position-frame','true')
            undo();assert snapshot()==before_offset
            expect(work_heading).not_to_have_attribute('data-wp-offset','absolute')
            page.locator('#viewport').select_option('fit')
            select_region('home')
            print('PASS: two-axis spatial movement and resizing, expanded sections, responsive isolation and delivery',flush=True)
            # Inspector disclosure is non-destructive, keyboard accessible, and persists across redraws.
            before_disclosure=snapshot()
            secondary=page.locator('#inspector details[data-disclosure="Editable components"]')
            expect(secondary).to_have_count(1)
            if secondary.get_attribute('open') is not None: secondary.locator('summary').click()
            expect(secondary.locator('.component-list')).to_be_hidden()
            secondary.locator('summary').press('Enter')
            expect(secondary.locator('.component-list')).to_be_visible()
            page.locator('#viewport').select_option('390')
            page.locator('#viewport').select_option('fit')
            assert snapshot()==before_disclosure
            # Contextual help and replayable tour: no changes to project.
            before=snapshot()
            assert before["text"]["en"]["home:heroTitle"]=="Migrated legacy heading"
            expect(frame.locator('#home h1[data-copy="heroTitle"]')).to_have_text("Migrated legacy heading")
            expect(frame.locator('#home p[data-copy="heroBody"]')).to_contain_text("SudoMedia brings web design")
            expect(frame.locator('#work p[data-copy="formaDetail"]')).to_have_count(1)
            expect(frame.locator('#insights p[data-copy="searchNote"]')).to_have_count(1)
            expect(page.locator("#active-project-name")).to_have_text("SudoMedia / Homepage")
            page.get_by_role("button",name="Help: page structure",exact=True).click()
            expect(page.locator("#help-dialog")).to_be_visible()
            expect(page.locator("#help-content")).to_contain_text("Drag")
            page.locator("#help-done").click()
            page.locator("#guide").click()
            expect(page.locator("#tour-progress")).to_have_text("Step 1 of 7")
            page.locator("#tour-next").click()
            expect(page.locator("#tour-progress")).to_have_text("Step 2 of 7")
            page.locator("#tour-back").click()
            expect(page.locator("#tour-progress")).to_have_text("Step 1 of 7")
            for _ in range(7):
                page.locator("#tour-next").click()
            expect(page.locator("#tour-dialog")).not_to_be_visible()
            assert snapshot()==before
            expect(page.locator("#guide")).to_be_focused()
            page.locator("#guide").click()
            page.keyboard.press("Escape")
            expect(page.locator("#tour-dialog")).not_to_be_visible()
            expect(page.locator("#guide")).to_be_focused()
            # Guide can be opened from clean presentation; restore previous mode on exit.
            page.locator("#edit-mode").click()
            expect(page.locator("#structure-panel")).not_to_be_visible()
            page.locator("#guide").click()
            expect(page.locator("#structure-panel")).to_be_visible()
            page.locator("#tour-next").click()
            expect(page.locator("#structure-panel")).to_have_class(__import__("re").compile("tour-target"))
            page.screenshot(path=str(OUT/"guide.png"))
            page.locator("#tour-skip").click()
            expect(page.locator("#structure-panel")).not_to_be_visible()
            expect(page.locator("#guide")).to_be_focused()
            page.locator("#edit-mode").click()
            # Help → full guide returns focus to the original question-mark control.
            help_button=page.get_by_role("button",name="Help: page structure",exact=True)
            help_button.click()
            page.locator("#help-tour").click()
            expect(page.locator("#tour-progress")).to_have_text("Step 1 of 7")
            page.keyboard.press("Escape")
            expect(help_button).to_be_focused()
            assert snapshot()==before
            print("PASS: guide, replay, focus, presentation mode and contextual help",flush=True)
            # Keyboard selection survives tree rebuilds and renderer reloads.
            home_tree=page.locator('#section-tree [data-region="home"] .region-select')
            home_tree.focus()
            home_tree.press("Enter")
            expect(home_tree).to_be_focused()
            group_tree=page.locator('#section-tree [data-group="home:copy"]')
            group_tree.focus()
            group_tree.press("Enter")
            expect(group_tree).to_be_focused()
            expect(group_tree).to_have_attribute("aria-pressed","true")
            # Independent variants and library draft/cancel.
            select_region("home")
            page.locator("#variant-next").focus()
            page.locator("#variant-next").press("Enter")
            wait_variant("home","centered");wait_ready()
            expect(page.locator("#variant-next")).to_be_focused()
            assert snapshot()["variants"]["home"]=="centered"
            undo();wait_variant("home","split");wait_ready()
            page.locator("#redo").click();wait_variant("home","centered");wait_ready()
            select_region("header")
            page.locator("#browse-alternatives").click()
            expect(page.locator("#library-dialog")).to_be_visible()
            expect(page.locator("#library-list .library-option")).to_have_count(4)
            expect(page.locator("#library-list iframe")).to_have_count(1)
            expect(page.locator("#library-apply")).to_be_disabled()
            before_library=snapshot()
            page.locator('[data-choose="minimal"]').click()
            expect(page.locator("#library-list iframe")).to_have_count(1)
            expect(page.locator('[data-choice="minimal"] iframe')).to_be_visible()
            expect(page.locator("#library-apply")).to_be_enabled()
            assert snapshot()==before_library
            page.locator("#alternative-search").fill("no matching xyz")
            expect(page.locator("#library-apply")).to_be_disabled()
            expect(page.locator("#library-list iframe")).to_have_count(0)
            page.locator("#alternative-search").fill("")
            expect(page.locator("#library-apply")).to_be_enabled()
            expect(page.locator("#library-list iframe")).to_have_count(1)
            page.locator("#library-cancel").click()
            assert snapshot()["variants"]["header"]=="inline"
            page.locator("#browse-alternatives").click()
            page.locator('[data-choose="minimal"]').click()
            page.locator("#library-apply").click()
            wait_variant("header","minimal");wait_ready()
            print("PASS: variants and replacement library",flush=True)
            # Keyboard-accessible movement and reversible deletion.
            select_region("work")
            page.locator("#move-up").focus()
            page.locator("#move-up").press("Enter")
            expect(page.locator("#move-up")).to_be_focused()
            assert snapshot()["order"][:3]==["home","work","services"]
            assert frame.locator("main > section").evaluate_all("els=>els.map(e=>e.id)")[:3]==["home","work","services"]
            undo()
            assert snapshot()["order"][:3]==["home","services","work"]
            select_region("work")
            page.locator("#remove-section").click()
            expect(frame.locator("#work")).not_to_be_visible()
            undo();expect(frame.locator("#work")).to_be_visible()
            # Drag a row using the genuine native grip/drop path.
            page.locator('#section-tree [data-region="work"] .grip').drag_to(
                page.locator('#section-tree [data-region="home"]'),target_position={"x":45,"y":3})
            assert snapshot()["order"][0]=="work",snapshot()["order"]
            undo();assert snapshot()["order"][0]=="home"
            print("PASS: section movement, drag and removal",flush=True)
            # Canvas selection and direct inline content editing.
            heading=frame.locator('#home h1[data-copy="heroTitle"]')
            heading.click()
            expect(page.locator("#component-text")).to_be_visible()
            page.locator("#component-text").fill("A clearer offer.")
            page.locator("#apply-text").click()
            expect(heading).to_have_text("A clearer offer.")
            heading.dblclick()
            expect(heading).to_have_attribute("contenteditable","plaintext-only")
            heading.fill("A new heading.")
            heading.press("Enter")
            expect(heading).to_have_text("A new heading.")
            assert snapshot()["text"]["en"]["home:heroTitle"]=="A new heading."
            print("PASS: direct text editing",flush=True)
            # Registered nested groups: genuine canvas drag, keyboard-friendly
            # movement, insertion, duplication, locale and persistence.
            select_region("home")
            expand_inspector("Editable components")
            page.locator('[data-component="home:heroBody"]').click()
            expand_inspector("Component order")
            expect(page.locator("#item-earlier")).to_be_enabled()
            expand_inspector("Component order")
            page.locator("#item-earlier").click()
            assert snapshot()["groupOrder"]["home:copy"][:2]==["home:heroBody","home:heroTitle"]
            def hero_copy_order():
                return frame.locator(".hero-copy > [data-wp-component]").evaluate_all("els=>els.map(e=>e.dataset.wpComponent)")
            assert hero_copy_order()[:2]==["home:heroBody","home:heroTitle"]
            undo()
            assert hero_copy_order()[:2]==["home:heroTitle","home:heroBody"]
            # The selected paragraph's grip supports native drag within the copy group.
            expand_inspector("Editable components")
            page.locator('[data-component="home:heroBody"]').click()
            grip=frame.get_by_role("button",name="Drag component within its group",exact=True)
            grip.drag_to(heading,target_position={"x":6,"y":5})
            assert hero_copy_order()[:2]==["home:heroBody","home:heroTitle"],hero_copy_order()
            undo()
            assert hero_copy_order()[:2]==["home:heroTitle","home:heroBody"]
            # Duplicate a real paragraph and verify independently editable instance.
            expand_inspector("Editable components")
            page.locator('[data-component="home:heroBody"]').click()
            expand_inspector("Component order")
            page.locator("#duplicate-component").click()
            added=snapshot()["instances"]
            assert len(added)==1
            copy_key=next(iter(added))
            assert added[copy_key]["group"]=="home:copy"
            duplicate=frame.locator('[data-wp-component="'+copy_key+'"]')
            expect(duplicate).to_have_text(frame.locator('[data-wp-component="home:heroBody"]').inner_text())
            page.locator("#component-text").fill("Independent supporting copy.")
            page.locator("#apply-text").click()
            expect(duplicate).to_have_text("Independent supporting copy.")
            assert frame.locator('[data-wp-component="home:heroBody"]').inner_text()!="Independent supporting copy."
            # Insert an action in its own compatible container, undo/redo,
            # and leave it saved for the later reload/RTL checks.
            expand_inspector("Insert component")
            page.locator("#insert-group").select_option("home:actions")
            expect(page.locator("#insert-kind")).to_have_value("a")
            expand_inspector("Insert component")
            page.locator("#add-component").click()
            items=snapshot()["instances"]
            action_key=next(k for k in items if k!=copy_key)
            action=frame.locator('[data-wp-component="'+action_key+'"]')
            expect(action).to_have_attribute("href","#contact")
            expect(action).to_have_text("Learn more")
            assert frame.locator(".hero-copy .actions").locator('[data-wp-component="'+action_key+'"]').count()==1
            undo();expect(action).to_have_count(0)
            page.locator("#redo").click();expect(action).to_have_count(1)
            select_region("home")
            page.locator("#variant-next").click()
            wait_variant("home","immersive");wait_ready()
            expect(duplicate).to_have_text("Independent supporting copy.")
            expect(action).to_have_text("Learn more")
            undo();wait_variant("home","centered");wait_ready()
            expect(page.locator('[data-layer="'+copy_key+'"]')).to_be_visible()
            print("PASS: nested group move, drag, independent duplicate, insertion and layout persistence",flush=True)
            # Artwork variants, live size control, local photo, removal + undo.
            select_art()
            page.locator("#art-next").click()
            art=frame.locator('[data-wp-component="home:art"]')
            expect(art).to_have_attribute("data-wp-asset","geometry")
            width=page.locator("#art-width")
            width.focus()
            width.press("Home")
            assert snapshot()["components"]["home:art"]["width"]==35
            expect(art).to_have_css("max-width","100%")
            # Keyboard handle path is the non-pointer equivalent to live resizing.
            frame.locator(".wp-resize").press("ArrowRight")
            assert snapshot()["components"]["home:art"]["width"]==40
            handle=frame.locator(".wp-resize")
            expect(handle).to_be_visible()
            rect=handle.bounding_box()
            assert rect
            page.mouse.move(rect["x"]+rect["width"]/2,rect["y"]+rect["height"]/2)
            page.mouse.down()
            page.mouse.move(rect["x"]+rect["width"]/2+40,rect["y"]+rect["height"]/2,steps=6)
            page.mouse.up()
            assert snapshot()["components"]["home:art"]["width"]>40
            undo();assert snapshot()["components"]["home:art"]["width"]==40
            png=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAIAAADkharWAAAAF0lEQVR4nGPc4qbFQApgIkn1qIYRpAEAuuwBPA+6k74AAAAASUVORK5CYII=")
            page.locator("#art-upload").set_input_files({"name":"pixel.png","mimeType":"image/png","buffer":png})
            expect(art).to_have_attribute("data-wp-asset","photo",timeout=10000)
            expect(art.locator("img")).to_have_count(1)
            expand_inspector("Component actions")
            page.locator("#remove-component").click()
            expect(art).not_to_be_visible()
            expect(page.locator("#restore-component")).to_be_visible()
            expect(frame.locator(".wp-selection")).to_have_count(0)
            expect(frame.locator(".wp-editor-toolbar")).to_be_hidden()
            expect(frame.locator(".wp-resize")).to_be_hidden()
            removed_photo=snapshot()
            page.locator("#restore-component").click()
            expect(art).to_be_visible()
            expect(frame.locator(".wp-selection")).to_have_attribute("data-wp-component","home:art")
            undo()
            assert snapshot()==removed_photo
            expect(page.locator("#restore-component")).to_be_visible()
            undo();expect(art).to_be_visible()
            print("PASS: artwork, resize, photo, removal, selection and restore",flush=True)
            # Registered media slots retain independent variants, photos, localized
            # descriptions and responsive overrides across composition reloads.
            select_region("work")
            expand_inspector("Editable components")
            page.locator('[data-component="work:formaArt"]').click()
            expect(page.locator("#art-next")).to_be_visible()
            forma=frame.locator('[data-wp-component="work:formaArt"]')
            orbit=frame.locator('[data-wp-component="work:orbitArt"]')
            expect(forma).to_have_attribute("data-wp-asset","original")
            page.locator("#art-next").click()
            expect(forma).to_have_attribute("data-wp-asset","geometry")
            expect(orbit).to_have_attribute("data-wp-asset","original")
            expect(art).to_have_attribute("data-wp-asset","photo")
            page.locator("#replace-art").click()
            expect(page.locator('[data-choose="chair"]')).to_be_visible()
            page.locator('[data-choose="chair"]').click()
            page.locator("#library-cancel").click()
            expect(forma).to_have_attribute("data-wp-asset","geometry")
            page.locator("#replace-art").click()
            page.locator('[data-choose="chair"]').click()
            page.locator("#library-apply").click()
            expect(forma).to_have_attribute("data-wp-asset","chair")
            # A second valid PNG, generated independently of the hero fixture.
            import struct, zlib
            def chunk(kind,data):
                return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
            second_png=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",2,2,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x20\x80\xd0"*2)*2))+chunk(b"IEND",b"")
            page.locator("#art-upload").set_input_files({"name":"cover.png","mimeType":"image/png","buffer":second_png})
            expect(forma).to_have_attribute("data-wp-asset","photo")
            assert snapshot()["photos"]["work:formaArt"]!=snapshot()["photo"]
            page.locator("#art-alt").fill("Blue portfolio artwork")
            page.locator("#art-alt").press("Tab")
            expect(forma.locator("img")).to_have_attribute("alt","Blue portfolio artwork")
            page.locator("#viewport").select_option("1440")
            expect(page.locator("#size-override")).to_have_text("Override desktop width")
            page.locator("#art-width").press("Home")
            assert snapshot()["components"]["work:formaArt"]["width"]==35
            page.locator("#viewport").select_option("390")
            expect(page.locator("#size-override")).to_have_text("Override mobile width")
            page.locator("#size-override").click()
            page.locator("#art-width").press("End")
            assert snapshot()["components"]["work:formaArt"]["widths"]["mobile"]==100
            assert snapshot()["components"]["work:formaArt"]["width"]==35
            assert forma.evaluate("el=>el.style.width")=="100%"
            page.locator("#viewport").select_option("1440")
            expect(page.locator("#size-override")).to_have_text("Override desktop width")
            assert forma.evaluate("el=>el.style.width")=="35%"
            page.locator("#viewport").select_option("390")
            expect(page.locator("#size-inherit")).to_be_visible()
            page.locator("#size-inherit").click()
            assert forma.evaluate("el=>el.style.width")=="35%"
            undo()
            assert forma.evaluate("el=>el.style.width")=="100%"
            page.locator("#clear-photo").click()
            expect(forma).to_have_attribute("data-wp-asset","original")
            assert "work:formaArt" not in snapshot()["photos"]
            expect(art).to_have_attribute("data-wp-asset","photo")
            undo()
            expect(forma).to_have_attribute("data-wp-asset","photo")
            select_region("work")
            page.locator("#variant-next").click()
            wait_variant("work","grid");wait_ready()
            expect(forma).to_have_attribute("data-wp-asset","photo")
            expect(forma.locator("img")).to_have_attribute("alt","Blue portfolio artwork")
            expect(orbit).to_have_attribute("data-wp-asset","original")
            select_region("insights")
            expect(page.locator('[data-layer="insights:searchArt"]')).to_be_visible()
            print("PASS: independent media, descriptions, library apply/cancel, responsive sizing and variant persistence",flush=True)
            # Shared real style bridge and independent palette/shape inputs.
            page.locator("#design-tab").click()
            page.locator("#design-theme").select_option("dark")
            wait_ready();expect(frame.locator("body")).to_have_attribute("data-sp-theme","dark")
            page.locator('[data-design-category="material"]').click()
            page.locator("#design-style").select_option("glass")
            wait_ready();expect(frame.locator("body")).to_have_attribute("data-sp-style","glass")
            page.locator("#design-shape").select_option("square")
            wait_ready();assert snapshot()["design"]["style"]=="glass"
            assert snapshot()["design"]["theme"]=="dark"
            page.locator("#page-tab").click()
            # Preview mode, actual responsive width, locale and persistence.
            page.locator("#viewport").select_option("390")
            assert frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            page.locator("#language").select_option("fa")
            wait_ready();expect(frame.locator("html")).to_have_attribute("dir","rtl")
            expect(action).to_have_text("اطلاعات بیشتر")
            expect(frame.locator('#home h1[data-copy="heroTitle"]')).to_have_text("وب‌سایت‌هایی برای دیده‌شدن.")
            expect(frame.locator('#home p[data-copy="heroBody"]')).to_contain_text("سودومدیا")
            page.locator("#edit-mode").click()
            expect(page.locator("#structure-panel")).not_to_be_visible()
            expect(frame.locator(".wp-editor-toolbar")).not_to_be_visible()
            page.locator("#edit-mode").click()
            expect(page.locator("#structure-panel")).to_be_visible()
            page.locator("#language").select_option("en")
            wait_ready();expect(heading).to_have_text("A new heading.")
            saved=snapshot()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==saved
            expect(duplicate).to_have_text("Independent supporting copy.")
            expect(action).to_have_text("Learn more")
            expect(forma).to_have_attribute("data-wp-asset","photo")
            expect(forma.locator("img")).to_have_attribute("alt","Blue portfolio artwork")
            assert snapshot()["components"]["work:formaArt"]["widths"]["mobile"]==100
            assert page.evaluate("localStorage.getItem('sudo-palette-studio-v2')")==original
            # Persistent integrated library: search, explicit targets, drag
            # from the real parent sidebar into the same-origin editor frame.
            select_region("home")
            page.locator("#library-tab").click()
            expect(page.locator("#asset-panel")).to_be_visible()
            expect(page.locator("#page-tools")).not_to_be_visible()
            search=page.locator("#asset-search")
            search.fill("nonexistent")
            expect(page.locator("#asset-count")).to_have_text("0 items")
            expect(page.locator(".empty-library")).to_be_visible()
            search.fill("PARAGRAPH")
            expect(page.locator("#asset-count")).to_have_text("1 items")
            para=page.locator('[data-asset="p"]')
            para.locator(".asset-target").select_option("services:head")
            para.get_by_role("button",name="Add",exact=True).click()
            new_key=next(k for k in snapshot()["instances"] if k not in saved["instances"])
            expect(frame.locator('#services .section-head > [data-wp-component="'+new_key+'"]')).to_have_count(1)
            undo()
            assert snapshot()==saved
            page.locator("#page-tab").click()
            select_region("home")
            page.locator("#library-tab").click()
            # Native pointer drag across iframe boundary; incompatible drop
            # must leave the entire project state unchanged.
            def native_library_drag(source,target,relative_x=.5,relative_y=.5):
                source.scroll_into_view_if_needed()
                target.scroll_into_view_if_needed()
                a=source.bounding_box();b=target.bounding_box()
                assert a and b
                x=a["x"]+a["width"]/2;y=a["y"]+a["height"]/2
                tx=b["x"]+b["width"]*relative_x;ty=b["y"]+b["height"]*relative_y
                page.mouse.move(x,y)
                page.mouse.down()
                page.mouse.move(x+8,y,steps=4)
                page.mouse.move(tx,ty,steps=18)
                page.mouse.move(tx+1,ty)
                page.mouse.move(tx,ty)
                page.mouse.up()
            native_library_drag(para.locator(".asset-grip"),heading,relative_y=.75)
            new_key=next(k for k in snapshot()["instances"] if k not in saved["instances"])
            expect(frame.locator('.hero-copy > [data-wp-component="'+new_key+'"]')).to_have_count(1)
            assert snapshot()["instances"][new_key]["group"]=="home:copy"
            undo()
            assert snapshot()==saved
            native_library_drag(para.locator(".asset-grip"),art)
            assert snapshot()==saved
            expect(frame.locator(".wp-library-target")).to_have_count(0)
            # Artwork catalog search and drag onto a selected media slot.
            page.locator('#asset-categories [data-category="artwork"]').click()
            search.fill("dashboard")
            expect(page.locator("#asset-count")).to_have_text("1 items")
            dashboard=page.locator('[data-asset="dashboard"]')
            dashboard.locator(".asset-target").select_option("home:art")
            dashboard.get_by_role("button",name="Replace",exact=True).click()
            expect(art).to_have_attribute("data-wp-asset","dashboard")
            undo()
            expect(art).to_have_attribute("data-wp-asset","photo")
            native_library_drag(dashboard.locator(".asset-grip"),art)
            expect(art).to_have_attribute("data-wp-asset","dashboard")
            undo()
            assert snapshot()==saved
            # Curated artwork is a real registered asset, not a screenshot.
            search.fill("responsive website")
            expect(page.locator("#asset-count")).to_have_text("1 items")
            study=page.locator('[data-asset="responsiveStudy"]')
            expect(study.locator('svg[data-study="responsiveStudy"]')).to_be_visible()
            study.locator(".asset-target").select_option("home:art")
            study.get_by_role("button",name="Replace",exact=True).click()
            expect(art).to_have_attribute("data-wp-asset","responsiveStudy")
            expect(art.locator('svg[data-study="responsiveStudy"]')).to_be_visible()
            assert snapshot()["components"]["home:art"]["asset"]=="responsiveStudy"
            page.screenshot(path=str(OUT/"creative-artwork.png"))
            undo()
            expect(art).to_have_attribute("data-wp-asset","photo")
            assert snapshot()==saved
            search.fill("dashboard")
            page.screenshot(path=str(OUT/"integrated-library.png"))
            # Browse specific region variants; real header strips retain
            # desktop aspect ratio and independent viewport selection.
            page.locator('#asset-categories [data-category="sections"]').click()
            search.fill("header")
            page.locator('[data-layout="header:minimal"]').click()
            expect(page.locator("#library-dialog")).to_be_visible()
            expect(page.locator('[data-choose="minimal"]')).to_have_attribute("aria-pressed","true")
            page.locator("#alternative-search").fill("minimal")
            expect(page.locator('[data-choice="minimal"]')).to_be_visible()
            expect(page.locator('[data-choice="inline"]')).not_to_be_visible()
            header_preview=page.locator('[data-choice="minimal"] iframe')
            expect(header_preview).to_be_visible()
            header_frame=page.frame_locator('[data-choice="minimal"] iframe')
            expect(header_frame.locator("html")).to_have_attribute("data-composition-ready","true",timeout=30000)
            expect(header_frame.locator("html")).to_have_attribute("data-style-ready","true")
            assert header_frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==1440
            preview_box=header_preview.bounding_box()
            assert preview_box and preview_box["height"]<preview_box["width"],preview_box
            page.locator("#alternative-width").select_option("390")
            expect(header_frame.locator("html")).to_have_attribute("data-composition-ready","true",timeout=30000)
            assert header_frame.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            page.locator("#library-cancel").click()
            assert snapshot()==saved
            page.locator("#guide").click()
            expect(page.locator("#page-tools")).to_be_visible()
            page.locator("#tour-skip").click()
            expect(page.locator("#asset-panel")).to_be_visible()
            page.locator("#page-tab").click()
            print("PASS: integrated library, compatible cross-frame drag and drop, target buttons, search, preview widths and guide",flush=True)
            # Registered container layouts: native defaults, shared settings,
            # independent field-level responsive overrides and complete reset.
            select_region("home")
            page.locator("#viewport").select_option("1440")
            copy_group=frame.locator('[data-wp-group="home:copy"]')
            actions_group=frame.locator('[data-wp-group="home:actions"]')
            original_display=copy_group.evaluate("el=>getComputedStyle(el).display")
            page.locator('[data-group="home:copy"]').click()
            expect(page.locator("#layout-mode")).to_be_visible()
            expect(page.locator("#layout-mode")).to_have_value("")
            expect(frame.locator(".wp-selection")).to_have_attribute("data-wp-group","home:copy")
            page.get_by_role("button",name="Help: Container layout",exact=True).click()
            expect(page.locator("#help-content")).to_contain_text("Mobile")
            page.locator("#help-done").click()
            page.locator("#layout-mode").select_option("stack")
            expect(copy_group).to_have_css("display","flex")
            expect(copy_group).to_have_css("flex-direction","column")
            page.locator("#layout-gap").select_option("24")
            expect(copy_group).to_have_css("gap","24px")
            page.locator("#layout-padding").select_option("8")
            expect(copy_group).to_have_css("padding","8px")
            page.locator("#layout-align").select_option("center")
            expect(copy_group).to_have_css("align-items","center")
            page.locator("#layout-textAlign").select_option("center")
            expect(copy_group).to_have_css("text-align","center")
            page.locator("#layout-maxWidth").select_option("85")
            assert copy_group.evaluate("el=>el.style.getPropertyValue('--wp-max-width')")=="85%"
            assert actions_group.get_attribute("data-wp-layout") is None
            page.locator("#layout-scope").select_option("desktop")
            page.locator("#layout-mode").select_option("row")
            expect(copy_group).to_have_css("flex-direction","row")
            expect(copy_group).to_have_css("flex-wrap","wrap")
            expect(copy_group).to_have_css("gap","24px")
            page.locator("#layout-justify").select_option("space-between")
            expect(copy_group).to_have_css("justify-content","space-between")
            page.locator("#viewport").select_option("390")
            expect(copy_group).to_have_css("flex-direction","column")
            page.locator("#layout-scope").select_option("mobile")
            page.locator("#layout-mode").select_option("grid")
            page.locator("#layout-columns").select_option("1")
            expect(copy_group).to_have_css("display","grid")
            page.locator("#layout-gap").select_option("8")
            expect(copy_group).to_have_css("gap","8px")
            assert snapshot()["groupLayouts"]["home:copy"]["all"]["gap"]=="24"
            assert snapshot()["groupLayouts"]["home:copy"]["desktop"]["mode"]=="row"
            page.locator("#layout-gap").select_option("")
            expect(copy_group).to_have_css("gap","24px")
            undo()
            expect(copy_group).to_have_css("gap","8px")
            page.locator("#redo").click()
            expect(copy_group).to_have_css("gap","24px")
            page.locator("#layout-gap").select_option("8")
            page.locator("#language").select_option("fa")
            wait_ready()
            expect(copy_group).to_have_css("display","grid")
            expect(copy_group).to_have_css("gap","8px")
            expect(frame.locator("html")).to_have_attribute("dir","rtl")
            assert frame.locator("html").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
            page.screenshot(path=str(OUT/"responsive-container.png"))
            page.locator("#language").select_option("en")
            wait_ready()
            with_layout=snapshot()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==with_layout
            select_region("home")
            page.locator('[data-group="home:copy"]').click()
            page.locator("#viewport").select_option("390")
            expect(copy_group).to_have_css("display","grid")
            page.locator("#layout-scope").select_option("mobile")
            page.locator("#layout-reset-scope").click()
            expect(copy_group).to_have_css("flex-direction","column")
            expect(copy_group).to_have_css("gap","24px")
            page.locator("#viewport").select_option("1440")
            expect(copy_group).to_have_css("flex-direction","row")
            page.locator("#layout-reset-all").click()
            assert copy_group.get_attribute("data-wp-layout") is None
            expect(copy_group).to_have_css("display",original_display)
            assert snapshot()==saved
            # Parent selection from a component is an alternative to the layer tree.
            heading.click()
            expand_inspector("Component order")
            page.locator("#edit-parent-container").click()
            expect(page.locator("#layout-mode")).to_be_visible()
            expect(frame.locator(".wp-selection")).to_have_attribute("data-wp-group","home:copy")
            print("PASS: responsive container layout, field inheritance, group selection, reset, RTL and reload",flush=True)
            # Integrated design system uses the same resolved colors and corner
            # overrides as the actual composition, independent of layout.
            page.locator("#design-tab").click()
            expect(page.locator("#design-panel")).to_be_visible()
            expect(page.locator("#page-tools")).not_to_be_visible()
            expect(page.locator("#design-palette-count")).to_contain_text("96 palettes")
            query=page.locator("#design-palette-search")
            query.fill("not-a-palette")
            expect(page.locator("#design-palette-count")).to_have_text("0 palettes")
            query.fill("7856d6")
            expect(page.locator('[data-palette="product-iris"]')).to_be_visible()
            page.locator("#design-family").select_option("Violet")
            page.locator("#design-collection").select_option("Product")
            page.locator('[data-palette="product-iris"]').click()
            wait_ready()
            assert snapshot()["design"]["palette"]=="product-iris"
            assert frame.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.state.palette")=="product-iris"
            query.fill("#7856D6")
            expect(page.locator('[data-palette="product-iris"]')).to_have_attribute("aria-pressed","true")
            expect(page.locator("#design-evidence .role-row")).to_have_count(8)
            assert page.locator("#design-contrast .contrast-row").count()>6
            assert snapshot()["variants"]==saved["variants"]
            page.locator('[data-design-category="type"]').click()
            page.locator("#design-enType").select_option("technical")
            wait_ready()
            page.locator("#design-faType").select_option("literary")
            wait_ready()
            expect(page.locator('.type-card[lang="en"]')).to_contain_text("IBM Plex Sans")
            expect(page.locator('.type-card[lang="fa"]')).to_have_attribute("dir","rtl")
            expect(page.locator('.type-card[lang="fa"]')).to_contain_text("Noto Naskh Arabic")
            page.locator("#language").select_option("fa")
            wait_ready()
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-display')").startswith('"Noto Naskh Arabic"')
            page.locator("#language").select_option("en")
            wait_ready()
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-display')").startswith('"IBM Plex Sans"')
            page.locator('[data-design-category="material"]').click()
            page.locator("#design-radius-card").fill("24")
            page.locator("#design-radius-card").press("Tab")
            wait_ready()
            assert snapshot()["radii"]["card"]=="24"
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--radius-card')")=="24px"
            assert page.locator("#design-material-specimen").evaluate("el=>el.style.getPropertyValue('--radius-card')")=="24px"
            page.locator("#design-style").select_option("liquid-glass")
            wait_ready()
            assert snapshot()["radii"]["card"]=="24"
            assert snapshot()["design"]["palette"]=="product-iris"
            page.locator("#design-surface").select_option("flat")
            wait_ready()
            expect(frame.locator("body")).to_have_attribute("data-sp-surface","flat")
            assert snapshot()["design"]["style"]=="liquid-glass"
            page.locator("#design-reset-radii").click()
            wait_ready()
            assert snapshot()["radii"]=={}
            undo();wait_ready()
            assert snapshot()["radii"]["card"]=="24"
            page.screenshot(path=str(OUT/"design-system.png"))
            page.locator("#guide").click()
            expect(page.locator("#page-tools")).to_be_visible()
            for _ in range(4):
                page.locator("#tour-next").click()
            expect(page.locator("#design-panel")).to_be_visible()
            page.locator("#tour-skip").click()
            expect(page.locator("#design-panel")).to_be_visible()
            design_saved=snapshot()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==design_saved
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--radius-card')")=="24px"
            assert page.evaluate("localStorage.getItem('sudo-palette-studio-v2')")==original
            print("PASS: integrated design tabs, HEX/family search, semantic roles, independent typography, shared corner overrides, guide and reload",flush=True)
            # Named local projects migrate the previous draft without touching
            # its backup or the original site's storage. Snapshots are complete.
            base_project=page.evaluate("webPaletteEditor.projects()[0].id")
            page.get_by_role("button",name="Help: local projects",exact=True).click()
            expect(page.locator("#help-content")).to_contain_text("snapshot")
            page.locator("#help-done").click()
            page.locator("#projects-button").click()
            expect(page.locator("#projects-dialog")).to_be_visible()
            expect(page.locator("#project-form")).to_be_hidden()
            page.locator("#project-search").fill("does-not-exist-xyz")
            expect(page.locator("#project-search-empty")).to_be_visible()
            expect(page.locator('[data-project="'+base_project+'"]')).not_to_be_visible()
            page.locator("#project-search").fill("")
            page.locator("#project-create").click()
            expect(page.locator("#project-form")).to_be_visible()
            before_cancel=snapshot()
            page.locator("#project-label").fill("Canceled project")
            page.locator("#project-form-cancel").click()
            expect(page.locator("#project-form")).to_be_hidden()
            assert snapshot()==before_cancel and len(page.evaluate("webPaletteEditor.projects()"))==1
            page.locator("#project-save-concept").click()
            page.locator("#project-label").fill("Approved concept")
            page.locator("#project-submit").click()
            expect(page.locator("#concept-count")).to_have_text("1 / 10 concepts")
            expect(page.locator("#project-form")).to_be_hidden()
            page.locator("#project-search").fill("Approved")
            expect(page.locator("#concept-list [data-concept]")).to_be_visible()
            page.locator("#project-search").fill("")
            concept_id=page.evaluate("webPaletteEditor.concepts()[0].id")
            base_row=page.locator('[data-project="'+base_project+'"]')
            base_row.get_by_role("button",name="Rename",exact=True).click()
            page.locator("#project-label").fill("Studio original")
            page.locator("#project-submit").click()
            expect(page.locator("#project-current")).to_have_text("Studio original")
            base_row.get_by_role("button",name="Duplicate",exact=True).click()
            page.locator("#project-label").fill("Client variation")
            page.locator("#project-submit").click()
            expect(page.locator("#project-current")).to_have_text("Client variation")
            wait_ready()
            assert snapshot()==design_saved
            expect(page.locator("#undo")).to_be_disabled()
            expect(page.locator("#concept-count")).to_have_text("0 / 10 concepts")
            copy_id=page.evaluate("webPaletteEditor.projects().find(p=>p.active).id")
            page.locator("#projects-close").click()
            # Hold a real photo read until after switching away and back.
            # The old asynchronous result must not edit either draft.
            page.locator("#page-tab").click()
            select_art()
            page.evaluate("""() => {
                const original=FileReader.prototype.readAsDataURL;
                window.releasePhotoRead=null;
                FileReader.prototype.readAsDataURL=function(file){
                    FileReader.prototype.readAsDataURL=original;
                    window.releasePhotoRead=()=>original.call(this,file);
                };
            }""")
            page.locator("#art-upload").set_input_files({"name":"stale.png","mimeType":"image/png","buffer":png})
            page.wait_for_function("typeof window.releasePhotoRead==='function'")
            page.locator("#projects-button").click()
            base_row.get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            assert snapshot()==design_saved
            page.locator("#projects-button").click()
            page.locator('[data-project="'+copy_id+'"]').get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            page.evaluate("window.releasePhotoRead()")
            expect(page.locator("#notice")).to_contain_text("Artwork import canceled",timeout=10000)
            assert snapshot()==design_saved
            expect(page.locator("#undo")).to_be_disabled()
            page.locator("#design-tab").click()
            page.locator('[data-design-category="colors"]').click()
            page.locator("#design-theme").select_option("light")
            wait_ready()
            copy_saved=snapshot()
            assert copy_saved["design"]["theme"]=="light"
            page.locator("#projects-button").click()
            base_row.get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            assert snapshot()==design_saved
            expect(page.locator("#undo")).to_be_disabled()
            # Restore is one reversible edit, not a destructive overwrite.
            page.locator("#design-theme").select_option("light")
            wait_ready()
            altered=snapshot()
            page.locator("#projects-button").click()
            page.locator('[data-concept="'+concept_id+'"]').get_by_role("button",name="Restore",exact=True).click()
            wait_ready()
            assert snapshot()==design_saved
            undo();wait_ready()
            assert snapshot()==altered
            page.locator("#redo").click();wait_ready()
            assert snapshot()==design_saved
            page.locator("#projects-button").click()
            page.locator("#project-create").click()
            page.locator("#project-label").fill("Fresh project")
            page.locator("#project-submit").click()
            wait_ready()
            assert not snapshot()["text"]["en"]
            assert snapshot()["design"]["palette"]=="product-ember"
            assert snapshot()["photo"] is None
            fresh_id=page.evaluate("webPaletteEditor.projects().find(p=>p.active).id")
            page.locator("#projects-close").click()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            expect(page.locator("#active-project-name")).to_have_text("Fresh project / Homepage")
            assert len(page.evaluate("webPaletteEditor.projects()"))==3
            page.locator("#projects-button").click()
            page.locator('[data-project="'+copy_id+'"]').get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            assert snapshot()==copy_saved
            page.locator("#projects-button").click()
            base_row.get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            assert snapshot()==design_saved
            page.locator("#projects-button").click()
            expect(page.locator('[data-concept="'+concept_id+'"]')).to_be_visible()
            page.screenshot(path=str(OUT/"projects.png"))
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator('[data-project="'+fresh_id+'"]').get_by_role("button",name="Delete",exact=True).click()
            expect(page.locator("#project-count")).to_have_text("2 / 12 projects")
            page.locator("#projects-close").click()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            assert page.evaluate("localStorage.getItem('web-palette-editor-v1')")==legacy
            assert page.evaluate("localStorage.getItem('sudo-palette-studio-v2')")==original
            print("PASS: named projects, legacy migration, independent duplication, concepts, reversible restore, deletion and reload",flush=True)
            # Independent comparison candidates, bounded live frames and actual
            # renderer fidelity. Opening/closing the session never edits the draft.
            compare_before=snapshot()
            page.locator("#compare-button").click()
            expect(page.locator("#compare-dialog")).to_be_visible()
            expect(page.locator("#compare-count")).to_have_text("2 / 10 candidates")
            expect(page.locator("#compare-cards iframe")).to_have_count(0)
            expect(page.locator("[data-compare-frame]")).to_have_count(0)
            page.get_by_role("button",name="Help: comparison",exact=True).click()
            expect(page.locator("#help-content")).to_contain_text("detached")
            page.locator("#help-done").click()
            first=page.locator('[data-candidate="candidate-1"]')
            second=page.locator('[data-candidate="candidate-2"]')
            expect(second).to_have_attribute("data-selected","true")
            page.locator('[data-compare-field="theme"]').select_option("light")
            page.locator('[data-compare-field="mode"]').select_option("mono")
            page.locator('[data-compare-field="tone"]').select_option("bold")
            page.locator('[data-compare-field="palette"]').select_option("product-iris")
            expect(second.locator(".compare-specimen")).to_have_attribute("data-theme","light")
            expect(first.locator(".compare-specimen")).to_have_attribute("data-theme",compare_before["design"]["theme"])
            first.get_by_role("button",name="Edit",exact=True).click()
            expect(page.locator('[data-compare-field="mode"]')).to_have_value(compare_before["design"]["mode"])
            second.get_by_role("button",name="Edit",exact=True).click()
            expect(page.locator('[data-compare-field="mode"]')).to_have_value("mono")
            page.locator('[data-compare-region="home"]').select_option("split")
            page.locator("#compare-name").fill("Light accent concept")
            page.locator("#compare-name").press("Tab")
            expect(second.locator(".compare-card-name")).to_have_text("Light accent concept")
            assert snapshot()==compare_before
            page.locator("#compare-add-concept").click()
            expect(page.locator("#compare-count")).to_have_text("3 / 10 candidates")
            expect(page.locator('[data-candidate="candidate-3"] .compare-card-name')).to_have_text("Approved concept")
            second.get_by_role("button",name="Duplicate",exact=True).click()
            expect(page.locator("#compare-count")).to_have_text("4 / 10 candidates")
            page.locator('[data-candidate="candidate-4"]').get_by_role("button",name="Remove",exact=True).click()
            expect(page.locator("#compare-count")).to_have_text("3 / 10 candidates")
            # Resource/latency smoke at 2, 5 and 10; these are CI observations,
            # not a general device performance guarantee.
            page.locator('[data-candidate="candidate-3"]').get_by_role("button",name="Remove",exact=True).click()
            timings={}
            for count in (2,5,10):
                ms=page.evaluate("""count=>{const t=performance.now();while(document.querySelectorAll('#compare-cards .compare-card').length<count)document.getElementById('compare-add').click();return performance.now()-t}""",count)
                timings[count]=round(ms,2)
                expect(page.locator("#compare-cards .compare-card")).to_have_count(count)
                expect(page.locator("#compare-cards iframe")).to_have_count(0)
                expect(page.locator("[data-compare-frame]")).to_have_count(0)
                assert ms<5000,(count,ms)
            print("COMPARE overview synchronous construction ms:",timings,flush=True)
            expect(page.locator("#compare-add")).to_be_disabled()
            expect(page.locator("#compare-add-concept")).to_be_disabled()
            page.locator("#compare-live").check()
            expect(page.locator("[data-compare-frame]")).to_have_count(2)
            live0=page.frame_locator('[data-compare-frame="0"]')
            live1=page.frame_locator('[data-compare-frame="1"]')
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            expect(live0.locator("body")).to_have_attribute("data-sp-theme",compare_before["design"]["theme"])
            expect(live1.locator("body")).to_have_attribute("data-sp-theme","light")
            assert live1.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.state.mode")=="mono"
            assert live1.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.state.tone")=="bold"
            expect(live1.locator('[data-region="home"]')).to_have_attribute("data-variant","split")
            expect(live1.locator('[data-wp-component="home:heroTitle"]')).to_have_text(compare_before["text"]["en"]["home:heroTitle"])
            expect(live1.locator('[data-wp-component="home:art"] img')).to_have_count(1)
            expect(live1.locator(".wp-editor-toolbar")).not_to_be_visible()
            page.locator("#compare-width").select_option("390")
            assert live0.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            assert live1.locator("html").evaluate("el=>el.ownerDocument.defaultView.innerWidth")==390
            page.locator("#compare-swap").click()
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            expect(live0.locator("body")).to_have_attribute("data-sp-theme","light")
            expect(live1.locator("body")).to_have_attribute("data-sp-theme",compare_before["design"]["theme"])
            page.locator("#compare-language").select_option("fa")
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            expect(live0.locator("html")).to_have_attribute("dir","rtl")
            expect(live1.locator("html")).to_have_attribute("dir","rtl")
            page.screenshot(path=str(OUT/"comparison-live.png"))
            page.locator("#compare-live").uncheck()
            expect(page.locator("[data-compare-frame]")).to_have_count(0)
            second.get_by_role("button",name="Edit",exact=True).click()
            page.locator("#compare-save-concept").click()
            expect(page.locator("#compare-message")).to_contain_text("Saved candidate")
            assert snapshot()==compare_before
            assert len(page.evaluate("webPaletteEditor.concepts()"))==2
            page.screenshot(path=str(OUT/"comparison-overview.png"))
            page.locator("#compare-cancel").click()
            assert snapshot()==compare_before
            expect(page.locator("[data-compare-frame]")).to_have_count(0)
            # Restore the saved independent candidate through a fresh session.
            page.locator("#compare-button").click()
            expect(page.locator("#compare-count")).to_have_text("2 / 10 candidates")
            page.locator("#compare-concept-source").select_option(label="Light accent concept")
            page.locator("#compare-add-concept").click()
            page.locator("#compare-apply").click()
            wait_ready()
            assert snapshot()["design"]["theme"]=="light"
            assert snapshot()["design"]["mode"]=="mono"
            assert snapshot()["design"]["tone"]=="bold"
            assert snapshot()["variants"]["home"]=="split"
            assert snapshot()["photo"]==compare_before["photo"]
            undo();wait_ready()
            assert snapshot()==compare_before
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            print("PASS: independent comparison, 2/5/10 bounded overview, two real previews, save/cancel/apply/undo",flush=True)
            # Project-local custom palettes: immutable built-in source, draft
            # reset/cancel, atomic import, export and complete snapshot fidelity.
            import json
            page.locator("#design-tab").click()
            page.locator('[data-design-category="colors"]').click()
            palette_before=snapshot()
            page.locator("#design-palette").select_option("product-iris")
            wait_ready()
            builtin=snapshot()
            page.locator("#design-palette-edit").click()
            expect(page.locator("#palette-dialog")).to_be_visible()
            original_hex=page.locator("#palette-hex-2").input_value()
            page.locator("#palette-hex-2").fill("#F06435")
            page.locator("#palette-default").click()
            expect(page.locator("#palette-hex-2")).to_have_value(original_hex)
            page.locator("#palette-hex-2").fill("#F06435")
            page.locator("#palette-cancel").click()
            assert snapshot()==builtin
            page.locator("#design-palette-edit").click()
            page.locator("#palette-name").fill("Custom Iris")
            page.locator("#palette-hex-2").fill("#F06435")
            page.locator("#palette-save").click()
            wait_ready()
            custom=snapshot()
            custom_id=custom["design"]["palette"]
            assert custom_id.startswith("custom-")
            assert custom["customPalettes"][0]["colors"][2]=="#F06435"
            assert custom["customPalettes"][0]["baseline"]["colors"][2]==original_hex
            assert frame.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.resolved.vars['--brand']")=="#F06435"
            page.locator("#design-palette-search").fill("f06435")
            expect(page.locator('[data-palette="'+custom_id+'"]')).to_be_visible()
            page.locator("#design-palette-edit").click()
            page.locator("#palette-default").click()
            expect(page.locator("#palette-hex-2")).to_have_value(original_hex)
            page.locator("#palette-cancel").click()
            assert snapshot()==custom
            # Save a complete custom concept, then edit its project palette.
            page.locator("#compare-button").click()
            page.locator("#compare-name").fill("Custom original")
            page.locator("#compare-name").press("Tab")
            page.locator("#compare-save-concept").click()
            expect(page.locator("#compare-message")).to_contain_text("Saved candidate")
            page.locator("#compare-cancel").click()
            page.locator("#design-palette-edit").click()
            page.locator("#palette-hex-2").fill("abc")
            page.locator("#palette-save").click()
            wait_ready()
            assert snapshot()["customPalettes"][0]["colors"][2]=="#AABBCC"
            page.locator("#compare-button").click()
            page.locator("#compare-concept-source").select_option(label="Custom original")
            page.locator("#compare-add-concept").click()
            page.locator("#compare-live").check()
            page.locator("#compare-slot-1").select_option("candidate-3")
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            live0=page.frame_locator('[data-compare-frame="0"]')
            live1=page.frame_locator('[data-compare-frame="1"]')
            assert live0.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.resolved.vars['--brand']")=="#AABBCC"
            assert live1.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.resolved.vars['--brand']")=="#F06435"
            page.locator("#compare-cancel").click()
            assert snapshot()["customPalettes"][0]["colors"][2]=="#AABBCC"
            page.locator("#design-palette-edit").click()
            page.locator("#palette-default").click()
            page.locator("#palette-save").click()
            wait_ready()
            assert snapshot()["customPalettes"][0]["colors"][2]==original_hex
            undo();wait_ready()
            assert snapshot()["customPalettes"][0]["colors"][2]=="#AABBCC"
            # Malformed and partly invalid files must not partially import.
            before_import=snapshot()
            valid={"name":"Imported moss","family":"Test family","colors":["#112233","#223344","#0A8967","#AABBCC","#FFFFFF"]}
            for payload in ("{",json.dumps({"palettes":[valid,{"name":"Invalid","colors":["red"]}]})):
                page.locator("#design-palette-file").set_input_files({"name":"bad.json","mimeType":"application/json","buffer":payload.encode()})
                expect(page.locator("#design-palette-feedback")).to_contain_text("Wrong JSON format")
                assert snapshot()==before_import
            payload=json.dumps({"palettes":[valid,valid]}).encode()
            page.locator("#design-palette-file").set_input_files({"name":"valid.json","mimeType":"application/json","buffer":payload})
            expect(page.locator("#design-palette-feedback")).to_have_text("1 new palette imported.")
            wait_ready()
            assert len(snapshot()["customPalettes"])==2
            assert snapshot()["design"]["palette"]==custom_id
            page.locator("#design-palette-file").set_input_files({"name":"valid.json","mimeType":"application/json","buffer":payload})
            expect(page.locator("#design-palette-feedback")).to_have_text("0 new palettes imported.")
            with page.expect_download() as downloaded:
                page.locator("#design-palette-export").click()
            exported=json.loads(Path(downloaded.value.path()).read_text())
            assert len(exported["palettes"])==2
            assert exported["palettes"][0]["colors"][2]=="#AABBCC"
            assert exported["palettes"][0]["baseline"]["colors"][2]==original_hex
            page.locator("#design-palette-search").fill("")
            page.locator("#design-collection").select_option("Custom")
            expect(page.locator("#design-palette-count")).to_contain_text("2 palettes")
            page.locator("#design-family").select_option("Test family")
            expect(page.locator("#design-palette-count")).to_contain_text("1 palettes")
            page.locator("#design-palette-new").click()
            page.locator("#palette-name").fill("New source")
            page.locator("#palette-hex-2").fill("#33AABB")
            page.locator("#palette-save").click()
            wait_ready()
            assert snapshot()["customPalettes"][-1]["baseline"]["colors"][2]=="#33AABB"
            page.locator("#design-palette-edit").click()
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator("#palette-delete").click()
            wait_ready()
            assert len(snapshot()["customPalettes"])==2
            assert snapshot()["design"]["palette"]=="product-ember"
            undo();wait_ready()
            assert len(snapshot()["customPalettes"])==3
            custom_saved=snapshot()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==custom_saved
            assert frame.locator("body").evaluate("el=>el.ownerDocument.defaultView.styledCompositionEvidence.resolved.vars['--brand']")=="#33AABB"
            page.locator("#design-tab").click()
            page.screenshot(path=str(OUT/"custom-palettes.png"))
            print("PASS: custom palette editing/reset/cancel, validated JSON import/export, snapshot isolation and renderer persistence",flush=True)
            # Import actual installed system fonts, not bundled fixture binaries.
            # Playwright's Linux dependency set includes Liberation Sans.
            page.locator("#design-tab").click()
            page.locator('[data-design-category="type"]').click()
            font_before=snapshot()
            candidates=list(Path("/usr/share/fonts").rglob("LiberationSans-Regular.ttf"))
            assert candidates,"CI needs the Liberation Sans system font fixture"
            regular=candidates[0]
            bold=regular.with_name("LiberationSans-Bold.ttf")
            assert bold.is_file()
            # Invalid mixed batch must not commit even its valid first face.
            page.locator("#design-font-files").set_input_files([
                {"name":"arbitrary-name.ttf","mimeType":"font/ttf","buffer":regular.read_bytes()},
                {"name":"invalid.ttf","mimeType":"font/ttf","buffer":b"invalid-font"}
            ])
            expect(page.locator("#design-font-feedback")).to_contain_text(__import__("re").compile("invalid font",__import__("re").I))
            assert snapshot()==font_before
            page.locator("#design-font-files").set_input_files({"name":"unsupported.woff2","mimeType":"font/woff2","buffer":b"wOF2"})
            expect(page.locator("#design-font-feedback")).to_contain_text("WOFF2 metadata")
            page.locator("#design-font-files").set_input_files({"name":"not-a-family-name.ttf","mimeType":"font/ttf","buffer":regular.read_bytes()})
            expect(page.locator("#design-font-feedback")).to_have_text("1 new font face imported.",timeout=15000)
            key=page.locator(".font-family-row").get_attribute("data-font-family")
            assert key=="liberation sans",key
            expect(page.locator(".font-family-row")).to_have_count(1)
            assert snapshot()["fonts"][0]["min"]==400
            page.locator("#font-en-heading-family").select_option(key)
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            expect(page.locator("#font-en-heading-weight option")).to_have_count(2)
            page.locator("#design-font-files").set_input_files({"name":"another-arbitrary-name.ttf","mimeType":"font/ttf","buffer":bold.read_bytes()})
            expect(page.locator("#design-font-feedback")).to_have_text("1 new font face imported.",timeout=15000)
            expect(page.locator(".font-family-row")).to_have_count(1)
            expect(page.locator("#font-en-heading-weight option")).to_have_count(3)
            assert sorted(f["min"] for f in snapshot()["fonts"])==[400,700]
            page.locator("#font-en-heading-weight").select_option("700")
            page.locator("#font-en-body-family").select_option(key)
            page.locator("#font-en-body-weight").select_option("400")
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-display')").startswith('"WPFont_')
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-weight')")=="700"
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--wp-body-weight')")=="400"
            assert frame.locator("body").evaluate("el=>[...el.ownerDocument.fonts].filter(f=>f.family.startsWith('WPFont_')).every(f=>f.status==='loaded')")
            expect(page.locator("#font-fa-heading-family")).to_have_value("")
            page.locator("#language").select_option("fa")
            wait_ready()
            assert not frame.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-display')").startswith('"WPFont_')
            page.locator("#font-fa-body-family").select_option(key)
            page.locator("#font-fa-body-weight").select_option("700")
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--wp-body-weight')")=="700"
            page.locator("#language").select_option("en")
            wait_ready()
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            assert frame.locator("body").evaluate("el=>el.style.getPropertyValue('--wp-body-weight')")=="400"
            page.locator("#design-font-files").set_input_files(str(regular))
            expect(page.locator("#design-font-feedback")).to_have_text("0 new font faces imported.")
            font_saved=snapshot()
            page.locator("#compare-button").click()
            page.locator('[data-compare-font="en-heading-weight"]').select_option("400")
            page.locator("#compare-live").check()
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            for i,w in [(0,"700"),(1,"400")]:
                preview=page.frame_locator('[data-compare-frame="'+str(i)+'"]')
                expect(preview.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
                assert preview.locator("body").evaluate("el=>el.style.getPropertyValue('--sp-weight')")==w
            page.locator("#compare-cancel").click()
            assert snapshot()==font_saved
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==font_saved
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            page.locator("#design-tab").click()
            page.locator('[data-design-category="type"]').click()
            page.screenshot(path=str(OUT/"font-management.png"))
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator(".font-family-row").get_by_role("button",name="Remove",exact=True).click()
            assert not snapshot()["fonts"]
            assert snapshot()["typography"]=={"en":{},"fa":{}}
            undo()
            assert snapshot()==font_saved
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            print("PASS: real local font import, metadata grouping, duplicate/error handling, independent EN/FA weights, live comparison, reload and undo",flush=True)
            # Palette-only link carries no private project assets and is
            # explicit/cancellable. Clipboard status must remain above modals.
            import json
            from urllib.parse import urlparse, unquote, quote
            share_before=snapshot()
            page.context.grant_permissions(["clipboard-read","clipboard-write"],origin=origin)
            page.locator("#share-button").click()
            expect(page.locator("#share-dialog")).to_be_visible()
            url=page.locator("#share-url").input_value()
            parsed=json.loads(unquote(urlparse(url).fragment[len("palette="):]))
            assert set(parsed)=={"name","family","colors","theme","mode","tone"}
            assert parsed["colors"]==next(p["colors"] for p in share_before["customPalettes"] if p["id"]==share_before["design"]["palette"])
            page.locator("#share-copy").click()
            expect(page.locator("#share-message")).to_have_text("Palette link copied.")
            assert page.evaluate("navigator.clipboard.readText()")==url
            expect(page.locator("#notice")).to_be_visible()
            assert page.locator("#notice").evaluate("el=>el.parentElement.id")=="share-dialog"
            assert page.locator("#notice").evaluate("el=>el.matches(':popover-open')")
            page.get_by_role("button",name="Help: palette sharing",exact=True).click()
            expect(page.locator("#help-dialog")).to_be_visible()
            expect(page.locator("#notice")).to_be_visible()
            assert page.locator("#notice").evaluate("el=>el.parentElement.id")=="help-dialog"
            assert page.locator("#notice").evaluate("el=>el.matches(':popover-open')")
            expect(page.locator("#help-tour")).not_to_be_visible()
            page.locator("#help-done").click()
            expect(page.locator("#share-dialog")).to_be_visible()
            assert page.locator("#notice").evaluate("el=>el.parentElement.id")=="share-dialog"
            page.locator("#share-cancel").click()
            assert snapshot()==share_before
            page.evaluate("hash=>location.hash=hash",urlparse(url).fragment)
            expect(page.locator("#share-title")).to_have_text("Open shared palette")
            assert snapshot()==share_before
            page.locator("#share-cancel").click()
            expect(page.locator("#share-dialog")).not_to_be_visible()
            assert page.evaluate("location.hash")=="" and snapshot()==share_before
            changed={**parsed,"name":"Incoming palette","colors":["#101820","#263645","#DE8133","#DDBB99","#FFFFFF"],"theme":"light","mode":"mono","tone":"quiet"}
            fragment="palette="+quote(json.dumps(changed))
            page.evaluate("hash=>location.hash=hash",fragment)
            expect(page.locator("#share-title")).to_have_text("Open shared palette")
            page.locator("#share-apply").click()
            wait_ready()
            after=snapshot()
            assert after["design"]["theme"]=="light" and after["design"]["mode"]=="mono" and after["design"]["tone"]=="quiet"
            assert after["customPalettes"][-1]["colors"]==changed["colors"]
            for key in ("text","components","photos","photo","fonts","typography","variants","groupLayouts","radii"):
                assert after[key]==share_before[key],key
            undo();wait_ready()
            assert snapshot()==share_before
            page.evaluate("location.hash='palette=%7B'")
            expect(page.locator("#notice")).to_contain_text("Invalid palette link")
            assert page.evaluate("location.hash")=="" and snapshot()==share_before
            page.locator("#share-button").click()
            page.screenshot(path=str(OUT/"palette-sharing.png"))
            page.locator("#share-cancel").click()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            print("PASS: palette-only sharing, explicit apply/cancel, clipboard, nested top-layer notices, validation and undo",flush=True)
            # Brand identity is a project snapshot; dialog drafts never change
            # the real header/footer until applied. PNG is an actual canvas export.
            identity_before=snapshot()
            assert identity_before["identity"] is None
            page.locator("#design-tab").click()
            page.locator("#identity-button").click()
            expect(page.locator("#identity-dialog")).to_be_visible()
            page.locator("#identity-first").fill("Studio")
            page.locator("#identity-second").fill("North")
            page.locator("#identity-mark").select_option("diamond")
            expect(page.locator("#identity-light")).to_contain_text("StudioNorth.")
            expect(page.locator("#identity-dark")).to_contain_text("StudioNorth.")
            page.locator("#identity-cancel").click()
            assert snapshot()==identity_before
            page.locator("#identity-button").click()
            page.locator("#identity-first").fill("Studio")
            page.locator("#identity-second").fill("North")
            page.locator("#identity-mark").select_option("diamond")
            page.locator("#identity-apply").click()
            expect(frame.locator(".site-header .wordmark")).to_contain_text("StudioNorth.")
            expect(frame.locator(".site-footer .wordmark")).to_contain_text("StudioNorth.")
            expect(frame.locator(".site-header .wordmark")).to_have_attribute("aria-label","StudioNorth, home")
            assert snapshot()["identity"]["mark"]=="diamond"
            undo()
            assert snapshot()==identity_before
            expect(frame.locator(".site-header .wordmark")).to_have_text("SDM.")
            page.locator("#redo").click()
            expect(frame.locator(".site-header .wordmark")).to_contain_text("StudioNorth.")
            page.locator("#identity-button").click()
            page.locator("#identity-reset").click()
            expect(page.locator("#identity-first")).to_have_value("SD")
            page.locator("#identity-cancel").click()
            assert snapshot()["identity"]["first"]=="Studio"
            page.locator("#identity-button").click()
            page.locator("#identity-upload").set_input_files({"name":"bad.png","mimeType":"image/png","buffer":b"not an image"})
            expect(page.locator("#identity-error")).to_be_visible()
            logo=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAIAAADkharWAAAAF0lEQVR4nGPc4qbFQApgIkn1qIYRpAEAuuwBPA+6k74AAAAASUVORK5CYII=")
            page.locator("#identity-upload").set_input_files({"name":"mark.png","mimeType":"image/png","buffer":logo})
            expect(page.locator("#identity-mark")).to_have_value("upload")
            page.locator("#identity-apply").click()
            expect(frame.locator(".site-header .wp-brand-mark img")).to_have_count(1)
            expect(frame.locator(".site-footer .wp-brand-mark img")).to_have_count(1)
            identity_saved=snapshot()
            assert identity_saved["identity"]["logo"].startswith("data:image/png;base64,")
            page.locator("#board-button").click()
            expect(page.locator("#board-dialog")).to_be_visible()
            expect(page.locator("#board-download")).to_be_enabled(timeout=30000)
            expect(page.locator("#board-status")).to_contain_text("PNG ready")
            canvas=page.locator("#brand-board-canvas")
            assert canvas.evaluate("el=>[el.width,el.height]")==[1600,1000]
            colors=next(p["colors"] for p in identity_saved["customPalettes"] if p["id"]==identity_saved["design"]["palette"])
            expected=[[int(code[i:i+2],16) for i in (1,3,5)]+[255] for code in colors]
            pixels=canvas.evaluate("el=>Array.from({length:5},(_,i)=>Array.from(el.getContext('2d').getImageData(80+i*296,340,1,1).data))")
            assert pixels==expected,(pixels,expected)
            page.locator("#board-theme").select_option("dark")
            page.locator("#board-language").select_option("fa")
            expect(page.locator("#board-meta")).to_contain_text("dark · FA")
            expect(page.locator("#board-download")).to_be_enabled(timeout=30000)
            with page.expect_download() as downloaded:
                page.locator("#board-download").click()
            data=Path(downloaded.value.path()).read_bytes()
            assert data[:8]==b"\x89PNG\r\n\x1a\n"
            import struct
            assert struct.unpack(">II",data[16:24])==(1600,1000)
            assert len(data)>10000
            (OUT/"brand-board.png").write_bytes(data)
            page.locator("#board-close").click()
            assert snapshot()==identity_saved
            page.locator("#compare-button").click()
            expect(page.locator('[data-candidate="candidate-1"] .compare-mini-header')).to_contain_text("StudioNorth.")
            page.locator("#compare-live").check()
            expect(page.locator(".compare-live-card[data-ready='true']")).to_have_count(2,timeout=30000)
            expect(page.frame_locator('[data-compare-frame="0"]').locator(".site-header .wordmark")).to_contain_text("StudioNorth.")
            page.locator("#compare-cancel").click()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            page.reload();wait_ready()
            assert snapshot()==identity_saved
            expect(frame.locator(".site-header .wp-brand-mark img")).to_have_count(1)
            page.locator("#design-tab").click()
            page.locator("#identity-button").click()
            page.locator("#identity-native").click()
            expect(frame.locator(".site-header .wordmark")).to_have_text("SDM.")
            assert snapshot()["identity"] is None
            undo()
            assert snapshot()==identity_saved
            print("PASS: identity draft/apply/cancel, logo, wordmark, real 1600x1000 PNG, custom swatches, comparison and reload",flush=True)
            # Complete project interchange: real download with binary assets,
            # strict rejection and confirmed separate-copy persistence.
            import json
            backup_before=snapshot()
            old_projects=page.evaluate("window.webPaletteEditor.projects()")
            old_active=next(p for p in old_projects if p["active"])
            old_concepts=page.evaluate("window.webPaletteEditor.concepts()")
            page.locator("#projects-button").click()
            with page.expect_download() as downloaded:
                page.locator('.project-row[data-active="true"]').get_by_role("button",name="Export",exact=True).click()
            backup_bytes=Path(downloaded.value.path()).read_bytes()
            backup=json.loads(backup_bytes)
            assert backup["format"]=="web-palette-project" and backup["version"]==1
            assert backup["project"]["draft"]==backup_before
            assert backup["project"]["draft"]["fonts"] and backup["project"]["draft"]["identity"]["logo"]
            assert len(backup["project"]["concepts"])==len(old_concepts)
            assert set(backup["project"])=={"name","updated","draft","concepts"}
            def load_backup(data):
                page.locator("#transfer-file").set_input_files({"name":"project.webpalette.json","mimeType":"application/json","buffer":data})
            load_backup(b'{"format":"web-palette-project","version":2}')
            expect(page.locator("#transfer-status")).to_contain_text("Unsupported project backup")
            expect(page.locator("#transfer-confirm")).to_be_disabled()
            assert snapshot()==backup_before
            invalid=json.loads(backup_bytes)
            invalid["project"]["draft"]["identity"]["logo"]="data:image/png;base64,AAAA"
            load_backup(json.dumps(invalid).encode())
            expect(page.locator("#transfer-status")).to_contain_text("Invalid or oversized image",timeout=30000)
            expect(page.locator("#transfer-confirm")).to_be_disabled()
            assert page.evaluate("window.webPaletteEditor.projects()")==old_projects
            load_backup(backup_bytes)
            expect(page.locator("#transfer-confirm")).to_be_enabled(timeout=30000)
            expect(page.locator("#transfer-name")).to_have_text(old_active["name"])
            page.locator("#transfer-cancel").click()
            assert snapshot()==backup_before
            assert page.evaluate("window.webPaletteEditor.projects()")==old_projects
            load_backup(backup_bytes)
            expect(page.locator("#transfer-confirm")).to_be_enabled(timeout=30000)
            page.locator("#transfer-confirm").click()
            expect(page.locator("#transfer-status")).to_contain_text("saved locally",timeout=30000)
            imported=next(p for p in page.evaluate("window.webPaletteEditor.projects()") if p["active"])
            assert imported["id"]!=old_active["id"]
            assert imported["name"]!=old_active["name"]
            assert imported["conceptCount"]==len(old_concepts)
            assert snapshot()==backup_before
            copied=page.evaluate("window.webPaletteEditor.concepts()")
            assert [c["name"] for c in copied]==[c["name"] for c in old_concepts]
            assert not ({c["id"] for c in copied}&{c["id"] for c in old_concepts})
            page.locator("#projects-close").click()
            page.reload();wait_ready()
            assert snapshot()==backup_before
            assert next(p for p in page.evaluate("window.webPaletteEditor.projects()") if p["active"])["id"]==imported["id"]
            expect(frame.locator(".site-header .wp-brand-mark img")).to_have_count(1)
            expect(frame.locator("html")).to_have_attribute("data-wp-fonts-ready","true")
            page.locator("#projects-button").click()
            page.locator('[data-project="'+old_active["id"]+'"]').get_by_role("button",name="Open",exact=True).click()
            wait_ready()
            assert snapshot()==backup_before
            page.locator("#projects-button").click()
            page.once("dialog",lambda dialog:dialog.accept())
            page.locator('[data-project="'+imported["id"]+'"]').get_by_role("button",name="Delete",exact=True).click()
            expect(page.locator('[data-project="'+imported["id"]+'"]')).to_have_count(0)
            page.locator("#projects-close").click()
            expect(page.locator("#save-status")).to_have_attribute("data-saved","true",timeout=15000)
            assert snapshot()==backup_before
            print("PASS: real project backup download, invalid asset/version rejection, cancel, separate IDs and concept copies, transactional import, reload",flush=True)
            # Presentation is the actual single-language delivered HTML, not
            # another approximate preview. Exercise real download and file://.
            import tempfile
            delivery_before=snapshot()
            page.locator("#page-tab").click()
            select_region("home")
            page.locator('[data-group="home:copy"]').click()
            page.locator("#layout-scope").select_option("all")
            page.locator("#layout-gap").select_option("24")
            page.locator("#layout-scope").select_option("mobile")
            page.locator("#layout-gap").select_option("8")
            select_region("insights")
            page.locator("#remove-section").click()
            delivery_state=snapshot()
            assert "insights" in delivery_state["removed"]
            assert delivery_state["groupLayouts"]["home:copy"]["mobile"]["gap"]=="8"
            original_projects=page.evaluate("window.webPaletteEditor.projects()")
            # An invalid delivery stylesheet must leave download disabled and offer retry.
            blocked_css="**/wireframes/compose/styled.css"
            def corrupt_delivery_css(route):
                if route.request.resource_type=="fetch":
                    route.fulfill(status=200,content_type="text/css",body="@import url(https://invalid.example/style.css);")
                else:
                    route.continue_()
            page.route(blocked_css,corrupt_delivery_css)
            page.locator("#delivery-button").click()
            expect(page.locator("#delivery-dialog")).to_be_visible()
            expect(page.locator("#delivery-retry")).to_be_visible(timeout=45000)
            expect(page.locator("#delivery-download")).to_be_disabled()
            expect(page.locator("#delivery-status")).to_contain_text("unresolved external dependency")
            page.unroute(blocked_css,corrupt_delivery_css)
            page.locator("#delivery-retry").click()
            delivered=page.frame_locator("#delivery-preview")
            expect(delivered.locator("html")).to_have_attribute("data-delivery-ready","true",timeout=45000)
            expect(page.locator("#delivery-download")).to_be_enabled(timeout=45000)
            expect(delivered.locator(".review,.style-tools,.wp-editor-toolbar,.annotation")).to_have_count(0)
            expect(delivered.locator("#insights")).to_have_count(0)
            expect(delivered.locator(".site-header .wp-brand-mark img")).to_have_count(1)
            expect(delivered.locator("#home h1")).to_have_text(delivery_state["text"]["en"]["home:heroTitle"])
            assert page.locator("#delivery-preview").get_attribute("sandbox")=="allow-scripts"
            with tempfile.TemporaryDirectory() as directory:
                for locale in ("en","fa"):
                    if locale=="fa":
                        page.locator("#delivery-language").select_option(locale)
                        expect(delivered.locator("html")).to_have_attribute("lang","fa",timeout=45000)
                        expect(delivered.locator("html")).to_have_attribute("data-delivery-ready","true",timeout=45000)
                    expect(page.locator("#delivery-download")).to_be_enabled(timeout=45000)
                    page.locator("#delivery-width").select_option("390")
                    expect(delivered.locator('[data-wp-group="home:copy"]')).to_have_css("gap","8px")
                    page.locator("#delivery-width").select_option("1440")
                    expect(delivered.locator('[data-wp-group="home:copy"]')).to_have_css("gap","24px")
                    with page.expect_download() as downloaded:
                        page.locator("#delivery-download").click()
                    html=Path(downloaded.value.path()).read_text(encoding="utf-8")
                    assert html.startswith("<!doctype html>")
                    assert "web-palette-workspace-v1" not in html and "saved concept" not in html.lower()
                    assert "data:font/ttf;base64," in html
                    assert "data:image/png;base64," in html
                    target=Path(directory)/("delivery-"+locale+".html")
                    target.write_text(html,encoding="utf-8")
                    offline=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                    requests=[]; failures=[]
                    offline.on("request",lambda req:requests.append(req.url) if req.url.startswith(("http://","https://")) else None)
                    offline.on("pageerror",lambda e:failures.append(str(e)))
                    offline.route("http://**/*",lambda route:route.abort())
                    offline.route("https://**/*",lambda route:route.abort())
                    offline.goto(target.as_uri())
                    expect(offline.locator("html")).to_have_attribute("data-delivery-ready","true")
                    expect(offline.locator("html")).to_have_attribute("lang",locale)
                    expect(offline.locator("html")).to_have_attribute("dir","rtl" if locale=="fa" else "ltr")
                    expect(offline.locator("#insights")).to_have_count(0)
                    expect(offline.locator('[data-copy="studioAccess"],.composition-language,.wp-editor-toolbar')).to_have_count(0)
                    expect(offline.locator('[data-wp-group="home:copy"]')).to_have_css("gap","24px")
                    assert offline.evaluate("()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0)")
                    offline.evaluate("document.fonts.ready")
                    assert offline.evaluate("()=>[...document.fonts].some(f=>f.family.startsWith('WPFont_')&&f.status==='loaded')")
                    expect(offline.locator("#stage-0, #step-0")).to_have_count(1)
                    offline.locator("#step-0").click()
                    offline.locator("#step-0").press("ArrowLeft" if locale=="fa" else "ArrowRight")
                    expect(offline.locator("#step-1")).to_have_attribute("aria-selected","true")
                    expect(offline.locator("#stage-name")).to_have_text("تعریف" if locale=="fa" else "Define")
                    offline.set_viewport_size({"width":390,"height":844})
                    expect(offline.locator('[data-wp-group="home:copy"]')).to_have_css("gap","8px")
                    assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                    if offline.locator("#menu").is_visible():
                        offline.locator("#menu").click()
                        expect(offline.locator("#menu")).to_have_attribute("aria-expanded","true")
                        offline.keyboard.press("Escape")
                        expect(offline.locator("#menu")).to_have_attribute("aria-expanded","false")
                    assert not requests,requests
                    assert not failures,failures
                    offline.screenshot(path=str(OUT/("delivery-"+locale+"-mobile.png")),full_page=True)
                    offline.close()
            page.locator("#delivery-close").click()
            expect(page.locator(".delivery-source")).to_have_count(0)
            assert snapshot()==delivery_state
            assert page.evaluate("window.webPaletteEditor.projects()")==original_projects
            for _ in range(3): undo()
            assert snapshot()==delivery_before
            # A removed process section must not be silently retained in the runtime payload.
            select_region("approach")
            page.locator("#remove-section").click()
            page.locator("#delivery-button").click()
            expect(page.locator("#delivery-download")).to_be_enabled(timeout=45000)
            expect(delivered.locator("#approach")).to_have_count(0)
            with page.expect_download() as downloaded:
                page.locator("#delivery-download").click()
            removed_html=Path(downloaded.value.path()).read_text(encoding="utf-8")
            assert '"stages":[]' in removed_html
            page.locator("#delivery-close").click()
            undo()
            assert snapshot()==delivery_before
            print("PASS: clean offline HTML delivery, English and Persian, responsive overrides, embedded assets, retry, removed-stage privacy, no network requests and project isolation",flush=True)
            # Workspace layout changes are view preferences, not project edits.
            workspace_before=snapshot()
            page.locator("#workspace-reset").click()
            left=page.locator("#structure-panel")
            right=page.locator("#inspector-panel")
            expect(left).to_be_visible()
            expect(right).to_be_visible()
            width=left.bounding_box()["width"]
            grip=page.locator("#resize-left")
            grip.focus()
            grip.press("Shift+ArrowRight")
            assert left.bounding_box()["width"]>=width+39
            grip.press("Home")
            assert abs(left.bounding_box()["width"]-width)<=1
            expect(grip).to_have_attribute("aria-valuetext",str(round(width))+" pixels")
            grip.press("End")
            assert left.bounding_box()["width"]>=width
            grip.press("Home")
            assert abs(left.bounding_box()["width"]-width)<=1
            g=grip.bounding_box()
            page.mouse.move(g["x"]+g["width"]/2,g["y"]+g["height"]/2)
            page.mouse.down()
            page.mouse.move(g["x"]+g["width"]/2+48,g["y"]+g["height"]/2,steps=8)
            page.mouse.up()
            assert left.bounding_box()["width"]>=width+45
            page.locator("#toggle-right").click()
            expect(right).not_to_be_visible()
            expect(left).to_be_visible()
            page.locator("#workspace-canvas").click()
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            expect(page.locator("#preview")).to_be_visible()
            page.locator("#guide").click()
            expect(left).to_be_visible()
            expect(right).to_be_visible()
            page.locator("#tour-next").click()
            expect(left).to_be_visible()
            page.locator("#tour-skip").click()
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            assert snapshot()==workspace_before
            page.reload();wait_ready()
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            page.locator("#workspace-canvas").click()
            expect(left).to_be_visible()
            expect(right).to_be_visible()
            assert left.bounding_box()["width"]>=width+45
            page.locator("#workspace-reset").click()
            assert abs(left.bounding_box()["width"]-width)<=1
            assert snapshot()==workspace_before
            page.locator("#page-tab").click()
            page.screenshot(path=str(OUT/"desktop.png"),full_page=True)
            page.set_viewport_size({"width":390,"height":844})
            page.locator("#viewport").select_option("320")
            expect(page.locator("#mobile-more")).to_be_visible()
            expect(page.locator("#compare-button")).to_be_hidden()
            page.locator("#mobile-more").click()
            expect(page.locator("#compare-button")).to_be_visible()
            expect(page.locator("#mobile-more")).to_have_attribute("aria-expanded","true")
            page.keyboard.press("Escape")
            expect(page.locator("#compare-button")).to_be_hidden()
            expect(page.locator("#mobile-more")).to_be_focused()
            # No first-run welcome in this migrated project. Reserve more of the viewport for actual editing.
            chrome_top=page.locator("#canvas").evaluate("(el)=>el.getBoundingClientRect().top+window.scrollY")
            print(f'Mobile canvas top at 390px viewport: {chrome_top:.2f}px (limit 440px)',flush=True)
            assert chrome_top<=440,chrome_top
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            expect(page.locator("#preview")).to_be_visible()
            page.locator("#toggle-left").click()
            expect(left).to_be_visible()
            expect(right).not_to_be_visible()
            page.locator("#library-tab").click()
            expect(page.locator("#asset-panel")).to_be_visible()
            page.locator("#toggle-right").click()
            expect(left).not_to_be_visible()
            expect(right).to_be_visible()
            page.locator("#workspace-canvas").click()
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            # Mobile direct selection -> inspector -> canvas, without reaching
            # the top-level toolbar or changing the draft.
            frame.locator('#home h1[data-copy="heroTitle"]').click()
            expect(page.locator("#mobile-selection-label")).to_contain_text("Text")
            page.locator("#mobile-inspect").click()
            expect(right).to_be_visible()
            expect(page.locator("#component-text")).to_be_visible()
            expect(page.locator("#inspector-return")).to_be_focused()
            page.locator("#inspector-return").click()
            expect(right).not_to_be_visible()
            expect(page.locator("#mobile-inspect")).to_be_focused()
            page.locator("#toggle-left").click()
            expect(left).to_be_visible()
            page.locator("#navigation-return").click()
            expect(left).not_to_be_visible()
            expect(page.locator("#mobile-inspect")).to_be_focused()
            assert snapshot()==workspace_before
            page.locator("#guide").click()
            page.locator("#tour-next").click()
            expect(left).to_be_visible()
            page.locator("#tour-next").click()
            expect(left).not_to_be_visible()
            page.locator("#tour-next").click()
            expect(right).to_be_visible()
            page.locator("#tour-skip").click()
            expect(left).not_to_be_visible()
            expect(right).not_to_be_visible()
            assert snapshot()==workspace_before
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            print("PASS: resizable/collapsible workspace, persistent chrome, guide restoration and mobile canvas navigation",flush=True)
            page.screenshot(path=str(OUT/"mobile.png"),full_page=True)
            assert not errors,errors
            browser.close()
        print("PASS: real editor canvas, guide, contextual help, history, variants, library cancel/apply, region move/remove, text, artwork, style, viewport, local persistence and isolation")
    finally:
        server.shutdown();server.server_close()

if __name__=="__main__":
    main()
