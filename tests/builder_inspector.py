"""Guided inspector, visual library and palette inheritance."""
from builder_review import Handler, ROOT, OUT, ThreadingHTTPServer, partial, Thread, sync_playwright, expect, os


def exercise(page,lang):
    page.set_default_timeout(7000)
    q=page.locator
    frame=page.frame_locator("#preview")
    def stage(name):
        q(f'[data-stage="{name}"]').click()
    def snap():
        return page.evaluate("webPaletteScene.snapshot()")
    def capture(name):
        page.screenshot(path=OUT/f"inspect-{lang}-{name}.png")
    q("#workflow-new-name").fill("Inspector "+lang)
    q("#workflow-create").click()
    q("#workflow-template").click()
    q("#gallery-language").select_option(lang)
    page.once("dialog",lambda d:d.accept())
    q("#gallery-apply").click()
    expect(q("#template-gallery")).to_be_hidden()
    stage("content")
    hero=snap()["root"]["children"][1]["id"]
    q(f'#layers [data-id="{hero}"]').click()
    q("#browse-components").click()
    expect(q("#component-results .component-sketch")).to_have_count(16)
    capture("library")
    q("#library-switch button").click()
    expect(q("#live-target")).to_have_value(hero)
    q("#live-cancel").click()
    q("#inspect-layout").click()
    q("#gap").scroll_into_view_if_needed()
    capture("layout")
    toggle=frame.get_by_role("button",name="Selection actions",exact=True)
    for width in ("390","fit"):
        q("#viewport").select_option(width)
        expect(toggle).to_be_in_viewport()
        expect(toggle).to_have_css("height","44px")
        expect(toggle).to_have_css("width","44px")
        toggle.screenshot(path=OUT/f"quick-{lang}-{width}.png")
    toggle.click()
    capture("menu")
    frame.locator('[data-quick-action="quick-edit"]').click()
    expect(q("#quick-inspector")).to_be_visible()
    q("#inspect-layout").click()
    q("#gap").fill("34")
    q("#gap").press("Tab")
    assert snap()["root"]["children"][1]["layout"]["gap"]==34
    q("#inspect-appearance").click()
    q('[data-design-choice="materials"]').click()
    expect(q("#surface-samples")).to_be_visible()
    q('[data-surface="glass"]').click()
    expect(q("#library-recipe")).to_have_value("glass")
    capture("floating")
    q(".quick-header button").click()
    expect(q("#quick-inspector")).to_have_count(0)
    expect(q("body")).to_have_attribute("data-workflow-stage","content")
    q("#undo").click()
    stage("design")
    q('[data-design-choice="colors"]').click()
    q("#library-theme").select_option("dark")
    q("#apply-branch").click()
    expect(q("#apply-branch")).to_be_visible()
    assert page.evaluate("""()=>{
      const d=webPaletteScene.snapshot(),hero=d.root.children[1];
      const added=WPScene.command(d,{op:'add',parent:hero.id,kind:'button'});
      const style=added.root.children[1].children.at(-1).style;
      return style.fill===hero.style.branchPalette.roles.accent.fill
        &&style.color===hero.style.branchPalette.roles.accent.color
    }""")
    theme=snap()["root"]["children"][1]["style"]["branchPalette"]
    q("#live-launch").click()
    q("#live-sections").click()
    expect(q("#live-match")).to_have_value("page")
    q('#live-layouts [data-variant="centered"]').click()
    if q("#live-confirm").is_visible():
        q("#live-ack").check()
    q("#live-apply").click()
    assert snap()["root"]["children"][1]["style"]["branchPalette"]==theme
    q("#live-launch").click()
    q("#live-scope").select_option("linked")
    q("#live-apply").click()
    q('[data-design-choice="colors"]').click()
    q("#inherit-page").click()
    updated=snap()["root"]["children"][1]["style"]
    assert not updated.get("branchPalette") and updated["fillToken"]=="background"
    print("PASS guided inspector",lang,flush=True)


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            for locale in ("en","fa"):
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
                exercise(page,locale)
                assert not errors,errors
                page.close()
            browser.close()
    finally:
        server.shutdown()
