"""Guided inspector, section colors, layer operations and Play navigation."""
from builder_review import Handler, ROOT, OUT, ThreadingHTTPServer, partial, Thread, sync_playwright, expect, os


def exercise(page):
    page.set_default_timeout(9000)
    q=page.locator
    frame=page.frame_locator("#preview")
    snap=lambda:page.evaluate("webPaletteScene.snapshot()")
    stage=lambda name:q(f'[data-stage="{name}"]').click()
    layer=lambda node:q(f'#layers [data-id="{node}"]')
    q("#workflow-new-name").fill("Controls")
    q("#workflow-create").click()
    q("#workflow-template").click()
    page.once("dialog",lambda d:d.accept())
    q("#gallery-apply").click()
    expect(q("#template-gallery")).to_be_hidden()
    before=snap()
    hero=before["root"]["children"][1]["id"]
    end=before["root"]["children"][-1]["id"]
    stage("content")
    layer(hero).click()
    q("#change-section").click()
    expect(q("#live-target")).to_have_value(hero)
    q("#live-cancel").click()
    stage("design")
    q('[data-design-choice="colors"]').click()
    q("#library-theme").select_option("dark")
    q("#apply-branch").click()
    after=snap()
    assert after["root"]["children"][0]==before["root"]["children"][0]
    assert after["root"]["children"][1]["children"][0]["style"]["color"]!=before["root"]["children"][1]["children"][0]["style"]["color"]
    page.screenshot(path=OUT/"selection-colors.png")
    q("#undo").click()
    assert snap()==before
    layer(end).dblclick()
    expect(frame.locator("#"+end)).to_be_in_viewport()
    layer(end).press("F2")
    edit=q('[aria-label="Rename layer"]')
    edit.fill("New footer")
    edit.press("Enter")
    expect(layer(end)).to_contain_text("New footer")
    expect(frame.locator("#"+end)).to_be_in_viewport()
    layer(end).click(button="right")
    q(".layer-options").get_by_text("Move earlier").click()
    expect(q("#preview")).to_have_attribute("data-preview-ready","true")
    assert snap()["root"]["children"][-2]["id"]==end
    assert frame.locator("html").evaluate("e=>e.ownerDocument.defaultView.scrollY")>0
    layer(hero).click(button="right")
    q(".layer-options").get_by_text("Copy",exact=True).click()
    layer("page").click(button="right")
    q(".layer-options").get_by_text("Paste inside").click()
    assert len(snap()["root"]["children"])==11
    q("#undo").click()
    stage("interactions")
    q("#workflow-test-behavior").click()
    expect(q("#editor-view-label")).to_have_text("Preview mode")
    for link in frame.locator('a[href^="#"]').all():
        if not link.is_visible():continue
        link.click()
        assert q("#preview").evaluate("f=>f.contentWindow.location.href.startsWith('about:srcdoc')")
        expect(frame.locator("#workflow-start")).to_have_count(0)
    print("PASS inspector, branch colors, rename, move, paste, template Play")


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            page.on("pageerror",lambda e:print(e.stack[:300],flush=True))
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            exercise(page)
            b.close()
    finally:
        server.shutdown()
