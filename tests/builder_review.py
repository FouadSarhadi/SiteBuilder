"""Operator P12 review regression. Run in an isolated Chromium context."""
import os
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from builder import Handler, ROOT, OUT


def review(page):
    page.set_default_timeout(5000)
    ui = page.locator
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    ui("#workflow-new-name").fill("Review")
    create = ui("#workflow-create")
    create.hover()
    expect(create).to_have_css("background-color", "rgb(146, 29, 41)")
    expect(create).to_have_css("color", "rgb(255, 255, 255)")
    page.screenshot(path=OUT/"review-start.png")
    create.click()
    ui("#workflow-blank").click()
    expect(ui("#guide")).to_be_hidden()
    expect(ui("#workflow-stage-guide")).to_be_visible()
    ui("#add-section").click()

    def stage(name):
        ui(f'#workflow-ribbon [data-stage="{name}"]').click()

    def select(node):
        ui(f'#layers [data-id="{node}"]').click()

    def add(kind):
        select("n1")
        ui("#component-kind").select_option(kind)
        ui("#add-component").click()

    stage("content")
    add("text")
    ui("#element-tag").select_option("span")
    ui("#content-direction").select_option("rtl")
    ui("#content").fill("سلام دنیا ۱۲۳")
    ui("#content").press("Tab")
    frame = page.frame_locator("#preview")
    frame.locator("#n2").dblclick()
    direction = frame.get_by_role("combobox",name="Writing direction")
    direction.select_option("ltr")
    expect(frame.locator(".builder-inline-text")).to_have_attribute("dir","ltr")
    frame.get_by_role("button",name="Apply text").click()
    expect(frame.locator("#n2")).to_have_attribute("dir","ltr")
    ui("#undo").click()
    expect(frame.locator("#n2")).to_have_attribute("dir","rtl")
    ui("#layer-search").fill("text")
    expect(ui("#layers .layer")).to_have_count(1)
    ui("#layer-search-clear").click()
    stage("design")
    ui('[data-design-choice="fonts"]').click()
    ui("#font-family").select_option("farsi")
    ui("#fontStyle").select_option("italic")
    ui("#decoration").select_option("underline")
    ui("#spacing").fill("1")
    ui("#spacing").press("Tab")
    page.screenshot(path=OUT/"review-type.png")
    stage("content")
    add("button")
    stage("interactions")
    ui("#workflow-link-target").select_option("#n2")
    ui("#workflow-test-behavior").click()
    frame.locator("#n3").click()
    expect(frame.locator("span#n2")).to_be_focused()
    expect(frame.locator("#workflow-start")).to_have_count(0)
    ui("#workflow-test-behavior").click()
    stage("design")
    select("page")
    ui('[data-design-choice="colors"]').click()
    ui("#project-theme").select_option("dark")
    ui(".role-map summary").click()
    page.screenshot(path=OUT/"review-map.png")
    snap = lambda: page.evaluate("webPaletteScene.snapshot()")
    before = snap()
    ui("#apply-project-palette").click()
    themed = snap()
    text, button = themed["root"]["children"][0]["children"]
    assert button["style"]["fillToken"] == "accent"
    assert text["style"]["colorToken"] and text["style"]["fill"] is None
    ui("#undo").click()
    assert snap() == before
    ui("#redo").click()
    assert snap() == themed
    ui('[data-design-choice="materials"]').click()
    ui("#apply-library-recipe").click()
    assert snap()["root"]["children"][0]["children"][1]["style"]["material"]
    assert page.evaluate("""()=>{
        const d=webPaletteScene.snapshot(), added=WPScene.command(d,{op:"add",parent:"n1",kind:"text"});
        const text=added.root.children[0].children.at(-1);
        return text.style.colorToken && text.style.color===d.design.roles[text.style.colorToken].color
    }""")
    html = page.evaluate("WPScene.render(webPaletteScene.snapshot())")
    output = page.context.new_page()
    for width in (320, 390, 768):
        output.set_viewport_size({"width":width,"height":700})
        output.set_content(html)
        paragraph = output.locator("span#n2")
        expect(paragraph).to_have_css("direction","rtl")
        expect(paragraph).to_have_css("letter-spacing","1px")
        expect(paragraph).to_have_css("font-style","italic")
        expect(paragraph).to_have_css("text-decoration-line","underline")
        assert "Tahoma" in paragraph.evaluate("el=>getComputedStyle(el).fontFamily")
        assert output.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert output.evaluate("getComputedStyle(document.body).backgroundColor===getComputedStyle(document.getElementById('page')).backgroundColor")
        if width==390:
            output.screenshot(path=OUT/"review-mobile.png")
    # Real full templates, including Persian artwork and all five hero layouts.
    output.set_viewport_size({"width":360,"height":780})
    for locale in ("en","fa"):
        for index,hero in enumerate(page.evaluate("WPTemplates.supported.home")):
            html=page.evaluate("""([locale,hero])=>{
                const d=WPTemplates.build({home:hero},locale);
                const design=WPBuilderDesign.project("product-iris","dark");
                const themed=WPScene.command(d,{op:"design",design,wholePage:true});
                WPScene.themeMap(themed.root,n=>{
                    if(!n.style.colorToken)throw Error("Missing color binding: "+n.id)
                });
                return WPScene.render(themed)
            }""",[locale,hero])
            output.set_content(html)
            expect(output.locator("html")).to_have_attribute("dir","rtl" if locale=="fa" else "ltr")
            assert output.evaluate("document.documentElement.scrollWidth<=innerWidth"),(locale,hero)
            if index==0:
                output.screenshot(path=OUT/f"review-{locale}.png")
    assert not errors, errors


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce").new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            review(page)
            browser.close()
            print("P12 review regression passed")
    finally:
        server.shutdown()
