"""Live preview, replacement safety, mobile and all native section choices."""
import os
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from builder import Handler, ROOT, OUT


def exercise(page,locale):
    ui=page.locator
    page.set_default_timeout(7000)
    snap=lambda:page.evaluate("webPaletteScene.snapshot()")
    ui("#workflow-new-name").fill("Preview "+locale)
    ui("#workflow-create").click()
    ui("#workflow-template").click()
    ui("#gallery-language").select_option(locale)
    ui("[data-preset=baseline]").click()
    page.once("dialog",lambda d:d.accept())
    ui("#gallery-apply").click()
    expect(ui("#template-gallery")).to_be_hidden()
    before=snap()
    ui("#live-launch").click()
    preview=page.frame_locator("#live-frame")
    ui("#live-palette").select_option("product-iris")
    ui("#live-dark").click()
    ui("#live-material").select_option("glass")
    expect(ui("#live-apply")).to_be_enabled()
    expect(ui("#live-confirm")).to_be_hidden()
    expect(preview.locator("html")).to_have_attribute("dir","rtl" if locale=="fa" else "ltr")
    assert snap()==before
    page.screenshot(path=OUT/f"live-style-{locale}.png")
    ui("#live-cancel").click()
    assert snap()==before
    expect(ui("#live-launch")).to_be_focused()
    ui("#live-launch").click()
    ui("#live-palette").select_option("product-iris")
    ui("#live-dark").click()
    ui("#live-material").select_option("glass")
    ui("#live-apply").click()
    themed=snap()
    expect(ui("body")).to_have_attribute("data-workflow-stage","design")
    assert themed["design"]["theme"]=="dark"
    assert themed["root"]["style"]["material"]["id"]=="glass"
    ui("#undo").click()
    assert snap()==before
    ui("#redo").click()
    assert snap()==themed
    hero=themed["root"]["children"][1]
    ui("#live-launch").click()
    ui("#live-actions").click()
    button=ui("#live-button").input_value()
    ui("#live-link").select_option("")
    ui("#live-url").fill("javascript:alert(1)")
    ui("#live-url").press("Tab")
    expect(ui("#live-apply")).to_be_disabled()
    url="https://example.com/shop?a=1&b=2"
    ui("#live-url").fill(url)
    ui("#live-tab").select_option("new")
    expect(ui("#live-apply")).to_be_enabled()
    ui("#live-apply").click()
    assert page.evaluate("""id=>{
      const d=webPaletteScene.snapshot(), a=new DOMParser().parseFromString(WPScene.render(d),'text/html').getElementById(id);
      return a.target==='_blank'&&a.rel.includes('noopener')&&a.href===WPScene.find(d.root,id).href&&
        ['mailto:hi@example.com','tel:+123456','http://example.com'].every(WPScene.validDestination)&&
        ['javascript:alert(1)','//evil','data:text/html,x','https://user:pass@example.com'].every(v=>!WPScene.validDestination(v))
    }""",button)
    ui("#mode").click()
    frame=page.frame_locator("#preview")
    expect(frame.locator("#"+button)).to_have_attribute("data-destination",url)
    frame.locator("#"+button).click()
    expect(ui("#status")).to_contain_text(url)
    ui("#mode").click()
    ui("#undo").click()
    assert snap()==themed
    ui("#live-launch").click()
    ui("#live-actions").click()
    ui("#live-shape").select_option("9999")
    ui("#live-role").select_option("tint")
    ui("#live-width").select_option("fill")
    expect(preview.locator("#"+button)).to_have_css("border-radius","9999px")
    page.screenshot(path=OUT/f"live-buttons-{locale}.png")
    ui("#live-apply").click()
    changed=page.evaluate("id=>WPScene.find(webPaletteScene.snapshot().root,id)",button)
    original=next(n for n in themed["root"]["children"][0]["children"] if n["id"]==button)
    assert changed["href"]==original["href"] and changed["text"]==original["text"]
    assert changed["style"]["fillToken"]=="tint" and changed["layout"]["width"] is None
    ui("#undo").click()
    assert snap()==themed
    ui("#live-launch").click()
    ui("#live-sections").click()
    ui("#live-target").select_option(hero["id"])
    ui('#live-layouts [data-variant="manifesto"]').click()
    expect(ui("#live-layout")).to_have_value("manifesto")
    ui("#live-phone").click()
    expect(ui("#live-confirm")).to_be_visible()
    expect(ui("#live-apply")).to_be_disabled()
    expect(ui("#live-changes")).to_contain_text("Remove")
    ui("#live-ack").check()
    expect(preview.locator("h1")).to_have_css("font-size","48px")
    assert preview.locator("html").evaluate("el=>el.scrollWidth<=390")
    page.screenshot(path=OUT/f"live-swap-{locale}.png")
    ui("#live-apply").click()
    result=snap()
    updated=result["root"]["children"][1]
    assert updated["id"]==hero["id"] and updated!=hero
    assert updated["children"][1]["style"]["fill"] is None
    assert not updated["children"][1]["style"].get("fillToken")
    assert updated["style"]["material"]["id"]=="glass"
    assert result["root"]["children"][2:]==themed["root"]["children"][2:]
    assert result["root"]["children"][0]==themed["root"]["children"][0]
    ui("#undo").click()
    assert snap()==themed
    ui("#redo").click()
    assert snap()==result
    exported=page.evaluate("WPScene.render(webPaletteScene.snapshot())")
    assert "<script>" in exported and "\r" not in exported
    expect(ui("#workspace-status")).to_have_attribute("data-state","saved")
    page.reload()
    expect(ui("html")).to_have_attribute("data-builder-ready","true")
    assert snap()==result
    print("PASS live style, swap and undo",locale,flush=True)
    checks=page.evaluate("""locale=>{
      const d=WPTemplates.build({},locale),home=d.root.children[1],list=[];
      let title,link;
      WPScene.themeMap(home,n=>{if(n.tag==="h1")title=n});
      WPScene.themeMap(d.root.children[0],n=>{if(n.href)link=n});
      title.name="Renamed heading";title.text="Operator copy";home.layout.maxWidth=950;
      for(const [region,variants] of Object.entries(WPTemplates.supported)){
       const target=d.root.children.find(n=>n.regionKey===region);
       for(const variant of variants){
        const cap={},source=WPTemplates.build({[region]:variant},locale,null,cap);
        const opts={region,id:target.id,match:false,fit:true,content:true};
        const {cmd}=WPLiveDesign.sectionChoice(d,opts,{doc:source,targets:cap.targets});
        const next=WPScene.command(d,cmd);
        if(region==="home"){
         if(WPScene.find(next.root,title.id)?.text!==title.text||cmd.section.layout.maxWidth!==950)throw Error("Copy or size lost");
         const reset=WPLiveDesign.sectionChoice(d,{...opts,content:false,fit:false},{doc:source,targets:cap.targets});
         if(reset.cmd.section.layout.maxWidth!==1280)throw Error("Default size lost");
         link.href="#"+title.id;
         let blocked=false;
         try{WPScene.command(d,reset.cmd)}catch(e){blocked=e.message.includes("removed layer")}
         link.href="#page";
         if(!blocked)throw Error("Dangling link allowed")
        }
        WPScene.themeMap(next.root,n=>{if(n.href&&!WPScene.find(next.root,n.href.slice(1)))throw Error("Invalid link "+n.href)});
        list.push(variant)
       }
      }
      return list.length
    }""",locale)
    assert checks==41
    print("PASS",checks,"section replacements",locale,flush=True)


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
                if locale=="fa":
                    # Simulate a Windows checkout without changing local files.
                    script=(ROOT/"builder/scene.js").read_text(encoding="utf-8").replace("\n","\r\n")
                    page.route("**/builder/scene.js",lambda r:r.fulfill(body=script,content_type="application/javascript"))
                page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
                exercise(page,locale)
                assert not errors,errors
                page.close()
            page=browser.new_page(viewport={"width":1440,"height":900})
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            ui=page.locator
            ui("#workflow-new-name").fill("Start from a section")
            ui("#workflow-create").click()
            ui("#workflow-blank").click()
            ui("#live-launch").click()
            expect(ui("#live-sections")).to_have_attribute("aria-pressed","true")
            expect(ui("#live-match")).to_have_value("original")
            expect(ui("#live-confirm")).to_be_visible()
            ui("#live-ack").check()
            ui("#live-apply").click()
            assert page.evaluate("webPaletteScene.snapshot().root.children[0].regionKey")=="home"
            ui("#undo").click()
            assert not page.evaluate("webPaletteScene.snapshot().root.children.length")
            print("PASS insert on blank page and undo")
            browser.close()
    finally:
        server.shutdown()
