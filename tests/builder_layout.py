"""P15 layout controls, scrolling and canvas menu."""
from builder_review import Handler, ROOT, OUT, ThreadingHTTPServer, partial, Thread, sync_playwright, expect, os


def check(page):
    page.set_default_timeout(5000)
    q=page.locator
    frame=page.frame_locator("#preview")
    q("#workflow-new-name").fill("Layout")
    q("#workflow-create").click()
    q("#workflow-blank").click()
    q("#add-section").click()
    q("#inspect-layout").click()
    def layout():
        return page.evaluate("webPaletteScene.snapshot().root.children[0].layout")
    def put(key,v):
        field=q("#"+key)
        field.fill(v)
        field.press("Enter")
    width=q("#width")
    width.press_sequentially("1234")
    width.press("Enter")
    assert layout()["width"]==1234
    q("#width-unit").select_option("%")
    put("width","۷۵٫۵")
    assert layout()["width"]=="75.5%"
    width.fill("50")
    width.press("Escape")
    assert layout()["width"]=="75.5%"
    put("padding","104")
    q("#padding-details summary").click()
    put("padding-left","9")
    assert layout()["paddingSides"]==[104,104,104,9]
    q("#gap-details summary").click()
    put("gap-columns","22")
    assert layout()["gapAxes"][1]==22
    q("#margin-details summary").click()
    put("margin-right","12")
    expect(frame.locator("#n1")).to_have_css("padding-left","9px")
    expect(frame.locator("#n1")).to_have_css("margin-right","12px")
    expect(frame.locator("#n1")).to_have_css("column-gap","22px")
    q("#padding-left").scroll_into_view_if_needed()
    page.screenshot(path=OUT/"layout-spacing.png")
    for dock in (True,False):
        if not dock:q("#toggle-inspector-dock").click()
        q("#workspace-right").evaluate("e=>e.scrollTop=e.scrollHeight")
        last=q("#panel-layout :is(button,input,select):visible").last
        expect(last).to_be_in_viewport()
    q("#toggle-inspector-dock").click()
    frame.locator("#n1").click(button="right",position={"x":15,"y":15})
    expect(q(".layer-options")).to_be_visible()
    q(".layer-options").get_by_text("Duplicate",exact=True).click()
    assert page.evaluate("webPaletteScene.snapshot().root.children.length")==2
    q("#undo").click()
    assert page.evaluate("webPaletteScene.snapshot().root.children.length")==1
    html=page.evaluate("WPScene.render(webPaletteScene.snapshot())")
    assert "75.5%" in html and "104px 104px 104px 9px" in html
    html=page.evaluate("""() => {
        const d=webPaletteScene.snapshot(), l=d.root.children[0].layout;
        Object.assign(l,{height:'20rem',maxHeight:'40vh',mobile:{
            height:null,maxHeight:null,paddingSides:null,padding:8,gapAxes:null,gap:5,width:'100%'
        }});
        return WPScene.render(JSON.parse(JSON.stringify(d)))
    }""")
    exported=page.context.browser.new_page()
    exported.set_viewport_size({"width":390,"height":700})
    exported.set_content(html)
    section=exported.locator("#n1")
    for prop,val in [("max-height","none"),("overflow","visible"),("padding-left","8px"),("column-gap","5px")]:
        expect(section).to_have_css(prop,val)
    assert exported.evaluate("document.documentElement.scrollWidth<=innerWidth")
    exported.set_viewport_size({"width":1100,"height":700})
    expect(section).to_have_css("max-height","280px")
    expect(section).to_have_css("padding-left","9px")
    exported.close()
    print("PASS dimensions, sides, keyboard, scrolling, canvas context")


def check_assets(page):
    import base64, random, struct, zlib
    def chunk(tag,data):
        return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data))
    rng=random.Random(15)
    pixels=b"".join(bytes(1)+rng.randbytes(3072) for _ in range(800))
    raster=(bytes.fromhex("89504e470d0a1a0a")+chunk(b"IHDR",struct.pack(">IIBBBBB",1024,800,8,2,0,0,0))
            +chunk(b"IDAT",zlib.compress(pixels))+chunk(b"IEND",b""))
    assert len(raster)>2*1024*1024
    page.set_default_timeout(15000)
    q=page.locator
    q('#layers [data-id="n1"]').click()
    q("#add-box").click()
    q('[data-stage="content"]').click()
    q("#workflow-convert").click()
    q('#component-results [data-kind="image"]').click()
    q("#component-browser-insert").click()
    q("#image-file").set_input_files({"name":"large.png","mimeType":"image/png","buffer":raster})
    expect(q("#clear-image")).to_be_attached()
    expect(q("#workspace-status")).to_have_attribute("data-state","saved")
    page.reload()
    q("#workflow-start-close").click()
    expect(q('#layers [data-id="n2"]')).to_be_attached()
    assert page.evaluate("""expected=>{
      const d=webPaletteScene.snapshot(),n=WPScene.find(d.root,"n2"),p=WPBuilderProjects,l=WPComponentLibrary;
      const project=p.decode(p.encode(p.active(p.fresh(d))));
      const library=l.edit(l.blank(),{op:"add",name:"Photo",component:WPScene.snapshotComponent(d,n)});
      return n.src===expected&&WPScene.render(d).includes(expected)&&
        WPScene.find(project.scene.root,n.id).src===expected&&
        l.decode(JSON.stringify(library)).items[0].component.src===expected&&
        WPScene.find(WPSceneStorage.decode(JSON.stringify(d)).root,n.id).src===expected
    }""","data:image/png;base64,"+base64.b64encode(raster).decode())
    q('[data-stage="content"]').click()
    q('#layers [data-id="n2"]').click()
    q("#clear-image").click()
    assert page.evaluate('WPScene.find(webPaletteScene.snapshot().root,"n2").src')==""
    print("PASS large PNG, persistence, scene and project backups, component, HTML and removal")


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            page=b.new_page(viewport={"width":1280,"height":700},reduced_motion="reduce")
            page.on("pageerror",lambda e:print(e.stack[:300],flush=True))
            page.goto(f"http://127.0.0.1:{server.server_port}/builder/")
            check(page)
            check_assets(page)
            b.close()
    finally:
        server.shutdown()
