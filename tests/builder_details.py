"""P15 custom export isolation and layer effects."""
from builder_review import Handler, ROOT, OUT, ThreadingHTTPServer, partial, Thread, sync_playwright, expect, os


def exercise(page):
    page.set_default_timeout(6000)
    q=page.locator
    frame=page.frame_locator("#preview")
    q("#workflow-new-name").fill("Effects")
    q("#workflow-create").click()
    q("#workflow-blank").click()
    q("#add-section").click()
    q('[data-stage="design"]').click()
    q('[data-design-choice="effects"]').click()
    def change(key,value):
        control=q("#fx-"+key)
        control.fill(str(value))
        control.press("Tab")
    track=q("#fx-opacity-range")
    track.evaluate("e=>{e.value=84;e.dispatchEvent(new Event('input'))}")
    expect(frame.locator("#n1")).to_have_css("opacity","0.84")
    assert page.evaluate("!webPaletteScene.snapshot().root.children[0].style.effects")
    track.dispatch_event("change")
    expect(frame.locator("#n1")).to_have_css("opacity","0.84")
    q("#undo").click()
    expect(frame.locator("#n1")).to_have_css("opacity","1")
    q(".layer-effects summary").nth(0).click()
    change("border",4)
    q("#fx-sides1").uncheck()
    change("corners0",18)
    section=frame.locator("#n1")
    expect(section).to_have_css("border-right-width","0px")
    expect(section).to_have_css("border-top-width","4px")
    expect(section).to_have_css("border-top-left-radius","18px")
    q(".layer-effects summary").nth(1).click()
    change("shadow",40)
    q("#fx-inset").check()
    q(".layer-effects summary").nth(2).click()
    q('[aria-label="Light from top right"]').click()
    change("glow",50)
    q(".layer-effects summary").nth(3).click()
    change("glass",24)
    expect(frame.locator("#wp-lens-24")).to_have_count(1)
    page.screenshot(path=OUT/"layer-effects.png")
    frame.get_by_role("button",name="Selection actions",exact=True).click()
    frame.locator('[data-quick-action="element-code"]').click()
    q(".layer-code").get_by_text("Cancel",exact=True).click()
    q('[data-stage="interactions"]').click()
    q("#inspect-html").click()
    q("#element-code").click()
    dialog=q("dialog.layer-code")
    def click(text):
        dialog.get_by_role("button",name=text,exact=True).click()
    q("#custom-css").fill("color:red;}body{display:none")
    click("Save code")
    expect(dialog.locator("[role=status]")).to_contain_text("CSS")
    q("#custom-css").fill("letter-spacing: 3px;")
    click("Preview CSS")
    expect(dialog.frame_locator("iframe").locator("#n1")).to_have_css("letter-spacing","3px")
    click("Attributes")
    q("#custom-attributes").fill('data-custom-title=hello "world"')
    click("HTML")
    q("#custom-html").fill('<b id="result">idle</b><script>document.body.remove()</script>')
    click("JavaScript")
    q("#custom-js").fill('try{parent.document.title="unsafe"}catch(e){document.querySelector("#result").textContent="isolated"}')
    page.once("dialog",lambda d:d.accept())
    click("Test widget")
    expect(dialog.frame_locator("iframe").locator("#result")).to_have_text("isolated")
    click("Save code")
    expect(frame.locator("#n1 iframe")).to_have_count(0)
    expect(q("#workspace-status")).to_have_attribute("data-state","saved")
    page.reload()
    q("#workflow-start-close").click()
    assert page.evaluate("""()=>{
        const d=webPaletteScene.snapshot(),n=d.root.children[0];
        if(!n.code||!n.style.effects.glass||WPScene.render(d).includes('isolated'))return false;
        for(const effects of [{opacity:120},{edge:'red;'},{sides:[]},{glass:-1},{fake:1}]){
            try{WPScene.command(d,{op:'update',id:n.id,patch:{style:{effects}}});return false}catch{}
        }
        return true
    }""")
    q("#download").click()
    dialog.locator("input").check()
    with page.expect_download() as download:
        click("Export HTML")
    file=OUT/"details.html"
    download.value.save_as(file)
    page.goto(file.resolve().as_uri())
    expect(page.frame_locator("iframe").locator("#result")).to_have_text("isolated")
    expect(q("#n1")).to_have_attribute("data-custom-title",'hello "world"')
    expect(q("#n1")).to_have_css("letter-spacing","3px")
    assert q("#n1").evaluate("e=>getComputedStyle(e).boxShadow.includes('inset')")
    # Move the exported surface across a stripe pattern. Compare with a neutral
    # displacement at each position, keeping tint, blur and geometry identical.
    page.evaluate("""()=>{
      const el=document.querySelector('#n1');
      el.replaceChildren();
      el.style.cssText='width:260px;height:160px;min-height:0;position:absolute;top:40px;box-shadow:none;border:0;padding:0';
      document.body.style.cssText='height:560px;background:repeating-linear-gradient(90deg,black 0 4px,white 4px 10px)'
    }""")
    for pos in [50,123]:
        q("#n1").evaluate('(e,x)=>e.style.left=x+"px"',pos)
        shots=[]
        for strength in [0,24]:
            q('feDisplacementMap').evaluate('(e,s)=>e.setAttribute("scale",s)',strength)
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            shots.append(q("#n1").screenshot())
        assert shots[0]!=shots[1], "Displacement did not change backdrop pixels"
    page.emulate_media(forced_colors="active")
    expect(q("#n1")).to_have_css("backdrop-filter","none")
    print("PASS moving lens and forced color fallback")
    print("PASS effects, undo, save, default exclusion, sandbox, exported widget and CSS")


if __name__=="__main__":
    OUT.mkdir(exist_ok=True,parents=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            page.on("pageerror",lambda e:print(e.stack[:250],flush=True))
            page.on("console",lambda m:print(m.text[:200],flush=True) if m.type=="error" else None)
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            exercise(page)
            b.close()
    finally:
        server.shutdown()
