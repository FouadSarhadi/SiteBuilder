"""Independent UX/performance observation, not an aesthetic or user-test pass."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from time import perf_counter
import json
import os
import traceback
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "editor-ux"
INIT = """() => {
  const d={longTasks:[],events:[],shifts:[]};
  window.__uxProbe=d;
  for(const [type,key] of [['longtask','longTasks'],['event','events'],['layout-shift','shifts']]){
    try{new PerformanceObserver(list=>{for(const e of list.getEntries()){
      if(d[key].length>=2000)continue;
      d[key].push({name:e.name,start:e.startTime,duration:e.duration,value:e.value??null,recentInput:e.hadRecentInput??null,interactionId:e.interactionId??null})
    }}).observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})})}catch{}
  }
}"""
GEOMETRY = """() => {
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
  const r=e=>{const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}};
  const controls=[...document.querySelectorAll('button,a[href],input,select,textarea,[role=button]')].filter(visible);
  const identifier=e=>e.id?'#'+e.id:e.dataset.help?'[data-help='+e.dataset.help+']':e.classList.length?e.tagName.toLowerCase()+'.'+e.classList[0]:e.tagName.toLowerCase();
  const name=e=>(e.getAttribute('aria-label')||e.innerText||e.getAttribute('title')||e.id||e.tagName).trim().slice(0,100);
  const modal=document.querySelector('dialog[open]');
  const above=controls.filter(e=>{const b=e.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth&&!e.closest('[inert]')&&(!modal||modal.contains(e))});
  return {viewport:{w:innerWidth,h:innerHeight},scrollWidth:document.documentElement.scrollWidth,
    controls:controls.length,aboveFold:above.length,
    smallTargets:above.filter(e=>{const b=e.getBoundingClientRect();if(e.matches('input[type=radio],input[type=checkbox]')&&getComputedStyle(e).opacity==='0'&&e.closest('label')){const l=e.closest('label').getBoundingClientRect();if(l.width>=24&&l.height>=24)return false}return b.width<24||b.height<24}).map(e=>({name:name(e),selector:identifier(e),...r(e)})),
    clippedCandidates:above.filter(e=>e.scrollWidth>e.clientWidth+2&&['hidden','clip'].includes(getComputedStyle(e).overflowX)).map(e=>({name:name(e),selector:identifier(e),...r(e)})),
    landmarkBounds:Object.fromEntries(['.appbar','.workbar','#canvas','#structure-panel','#inspector-panel'].map(s=>[s,document.querySelector(s)&&visible(document.querySelector(s))?r(document.querySelector(s)):null]))}
}"""

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    report={"schema":1,"purpose":"RC1 baseline and subsequent same-harness comparisons","runs":[]}
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}"
    failures=[]
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"): opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            report["browser"]=browser.version
            for label,width,height,cpu in [("desktop",1440,960,1),("desktop-repeat",1440,960,1),("laptop-slow",1280,800,4),("phone",390,844,1)]:
                run={"profile":label,"viewport":[width,height],"cpuRate":cpu,"states":[],"steps":[],"errors":[]}
                report["runs"].append(run)
                ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=1,reduced_motion="reduce")
                ctx.route("https://**/*",lambda route:route.abort())
                page=ctx.new_page()
                page.on("pageerror",lambda e:run["errors"].append(str(e)))
                cdp=ctx.new_cdp_session(page)
                cdp.send("Performance.enable")
                cdp.send("Emulation.setCPUThrottlingRate",{"rate":cpu})
                page.add_init_script("("+INIT+")()")
                ctx.tracing.start(screenshots=True,snapshots=True,sources=False)
                def capture(state):
                    page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                    file=f"{label}-{state}.png"
                    page.screenshot(path=str(OUT/file),animations="disabled")
                    frame=page.locator("#preview").content_frame
                    data={"name":state,"screenshot":file,"editor":page.evaluate(GEOMETRY),
                          "metrics":{m["name"]:m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}}
                    if page.locator("#preview").is_visible():
                        data["canvas"]=frame.locator("html").evaluate("(el)=>({width:innerWidth,scrollWidth:el.scrollWidth,dir:el.dir})")
                    run["states"].append(data)
                def step(name,action):
                    t=perf_counter()
                    action()
                    page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                    run["steps"].append({"name":name,"wallMs":round((perf_counter()-t)*1000,1)})
                def ready(): expect(page.locator("html")).to_have_attribute("data-editor-ready","true",timeout=45000)
                def click(selector): page.locator(selector).click(timeout=15000)
                try:
                    step("open-editor",lambda:(page.goto(origin+"/editor/"),ready()))
                    capture("first-run")
                    if page.locator("#start-welcome").is_visible():
                        step("open-start",lambda:click("#start-new"))
                        capture("start-project")
                        original=page.evaluate("webPaletteEditor.snapshot()")
                        original_id=page.evaluate("webPaletteEditor.projects().find(p=>p.active).id")
                        step("cancel-start",lambda:click("#start-close"))
                        assert page.evaluate("webPaletteEditor.snapshot()")==original
                        step("reopen-start",lambda:click("#start-new"))
                        expect(page.locator('#start-layout-options input[value="baseline"]')).to_be_checked()
                        page.locator("#start-name").fill("UX benchmark project")
                        page.locator('.start-layout').filter(has=page.locator('input[value="editorial"]')).click()
                        expect(page.locator('input[name="start-layout"][value="editorial"]')).to_be_checked()
                        step("create-template-project",lambda:click("#start-create"))
                        expect(page.locator("#start-dialog")).not_to_be_visible()
                        expect(page.frame_locator("#preview").locator('#home')).to_have_attribute("data-variant","manifesto",timeout=30000)
                        assert page.evaluate("webPaletteEditor.projects().length")==2
                        assert page.evaluate("webPaletteEditor.snapshot().variants.home")=="manifesto"
                        step("return-original-project",lambda:click("#projects-button"))
                        page.locator(f'[data-project="{original_id}"]').get_by_role("button",name="Open",exact=True).click()
                        expect(page.locator("#projects-dialog")).not_to_be_visible()
                        expect(page.frame_locator("#preview").locator('#home')).to_have_attribute("data-variant",original["variants"]["home"],timeout=30000)
                        assert page.evaluate("webPaletteEditor.snapshot()")==original
                        expect(page.locator("#start-welcome")).not_to_be_visible()
                    step("open-find",lambda:click("#quick-find"))
                    page.locator("#quick-find-input").fill("home:heroTitle")
                    capture("quick-find")
                    step("close-find",lambda:click("#quick-find-close"))
                    step("open-guide",lambda:click("#guide"))
                    capture("guide")
                    step("dismiss-guide",lambda:click("#tour-skip"))
                    if width<=850 and not page.locator("#structure-panel").is_visible(): step("open-navigation",lambda:click("#toggle-left"))
                    step("select-design",lambda:click("#design-tab"))
                    capture("design")
                    step("select-page",lambda:click("#page-tab"))
                    step("select-home",lambda:click('#section-tree [data-region="home"] .region-select'))
                    if width<=850: step("show-canvas",lambda:click("#navigation-return"))
                    step("select-heading",lambda:page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]').click())
                    if width<=850: step("inspect-heading",lambda:click("#mobile-inspect"))
                    capture("selected-heading")
                    details=page.locator('#inspector details[data-disclosure="Editable components"]')
                    if details.get_attribute("open") is None:step("expand-inspector",lambda:details.locator("summary").click())
                    capture("inspector-expanded")
                    step("edit-heading",lambda:(page.locator("#component-text").fill("Independent UX benchmark"),click("#apply-text")))
                    expect(page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]')).to_have_text("Independent UX benchmark")
                    step("undo",lambda:click("#undo"))
                    expect(page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]')).not_to_have_text("Independent UX benchmark")
                    step("enable-absolute",lambda:page.locator("#position-mode").select_option("absolute"))
                    expect(page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]')).to_have_css("position","absolute")
                    capture("absolute-position")
                    # Trusted pointer input, repeated at the three desktop/laptop profiles.
                    # Establish enough room in the parent frame, then restore every setup edit.
                    if width>850:
                        initial_geometry=page.evaluate("webPaletteEditor.snapshot()")
                        canvas_html=page.frame_locator("#preview").locator("html")
                        heading=page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]')
                        available=heading.evaluate("(el)=>el.parentElement.clientWidth")
                        setup_changes=0
                        for field,value in [("x",0),("y",0),("width",max(64,min(240,int(available*.5)))),("frameHeight",1000)]:
                            before=page.evaluate("webPaletteEditor.snapshot()")
                            control=page.locator("#position-"+field)
                            control.fill(str(value));control.press("Tab")
                            if page.evaluate("webPaletteEditor.snapshot()")!=before:setup_changes+=1
                        grip=page.frame_locator("#preview").locator(".wp-spatial-grip")
                        pointer_samples=[]
                        for cycle in range(3):
                            before_drag=page.evaluate("webPaletteEditor.snapshot()")
                            heading.scroll_into_view_if_needed()
                            expect(grip).to_be_visible()
                            box=grip.bounding_box()
                            assert box, "Missing move handle"
                            x=box["x"]+box["width"]/2;y=box["y"]+box["height"]/2
                            page.mouse.move(x,y)
                            canvas_html.evaluate("""() => {const m=window.__pointerBenchmark={gaps:[],moves:0,last:performance.now(),active:true};m.listener=()=>m.moves++;document.addEventListener('pointermove',m.listener,true);function tick(t){if(!m.active)return;m.gaps.push(t-m.last);m.last=t;requestAnimationFrame(tick)}requestAnimationFrame(tick)}""")
                            metrics_before={m["name"]:m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}
                            started=perf_counter()
                            page.keyboard.down("Alt")
                            try:
                                page.mouse.down()
                                for i in range(1,25):
                                    page.mouse.move(x+i*.8,y+i*.35)
                                    page.wait_for_timeout(12)
                                assert page.evaluate("webPaletteEditor.snapshot()")==before_drag
                                page.mouse.up()
                            finally:
                                page.keyboard.up("Alt")
                            sample=canvas_html.evaluate("""() => {const m=window.__pointerBenchmark;m.active=false;document.removeEventListener('pointermove',m.listener,true);return {moves:m.moves,gaps:m.gaps.slice(1)}}""")
                            sample["wallMs"]=round((perf_counter()-started)*1000,1)
                            after={m["name"]:m["value"] for m in cdp.send("Performance.getMetrics")["metrics"]}
                            sample["cdpDelta"]={k:round(after[k]-metrics_before[k],6) for k in ("TaskDuration","LayoutDuration","ScriptDuration","LayoutCount","RecalcStyleCount") if k in after and k in metrics_before}
                            assert sample["moves"]>=12 and sample["gaps"],sample
                            assert page.evaluate("webPaletteEditor.snapshot()")!=before_drag
                            click("#undo")
                            assert page.evaluate("webPaletteEditor.snapshot()")==before_drag
                            pointer_samples.append(sample)
                        run["pointerSamples"]=pointer_samples
                        for _ in range(setup_changes):click("#undo")
                        assert page.evaluate("webPaletteEditor.snapshot()")==initial_geometry
                    # Numeric edits exercise sustained dimension update without relying on canvas visibility on mobile.
                    before_dimensions=page.evaluate("webPaletteEditor.snapshot()")
                    original_width=int(page.locator("#position-width").input_value())
                    def dimension(value):
                        page.locator("#position-width").fill(str(value))
                        page.locator("#position-width").press("Tab")
                    for i in range(1,4):
                        step("resize-width-"+str(i),lambda v=max(24,original_width-i*8):dimension(v))
                    capture("absolute-resized")
                    for _ in range(3): step("undo-dimension",lambda:click("#undo"))
                    assert page.evaluate("webPaletteEditor.snapshot()")==before_dimensions
                    step("undo-absolute",lambda:click("#undo"))
                    expect(page.frame_locator("#preview").locator('#home h1[data-copy="heroTitle"]')).not_to_have_attribute("data-wp-offset","absolute")
                    step("open-projects",lambda:click("#projects-button"))
                    capture("projects")
                    step("close-projects",lambda:click("#projects-close"))
                    # Browse a real layout without changing the draft.
                    before_library=page.evaluate("webPaletteEditor.snapshot()")
                    if width<=850 and not page.locator("#structure-panel").is_visible():step("show-library-navigation",lambda:click("#toggle-left"))
                    step("library-tab",lambda:click("#library-tab"))
                    step("library-layouts",lambda:click('#asset-categories [data-category="sections"]'))
                    page.locator("#asset-search").fill("header")
                    step("browse-layout",lambda:click('[data-layout="header:minimal"]'))
                    expect(page.locator("#library-list iframe")).to_have_count(1)
                    expect(page.frame_locator('[data-choice="minimal"] iframe').locator("html")).to_have_attribute("data-composition-ready","true",timeout=30000)
                    capture("layout-library")
                    step("cancel-library",lambda:click("#library-cancel"))
                    assert page.evaluate("webPaletteEditor.snapshot()")==before_library
                    if width<=850 and not page.locator("#compare-button").is_visible():step("mobile-more",lambda:click("#mobile-more"))
                    step("open-compare",lambda:click("#compare-button"))
                    capture("compare")
                    step("close-compare",lambda:click("#compare-close"))
                    step("open-delivery",lambda:click("#delivery-button"))
                    expect(page.locator("#delivery-download")).to_be_enabled(timeout=45000)
                    capture("delivery")
                    step("close-delivery",lambda:click("#delivery-close"))
                    run["observations"]=page.evaluate("window.__uxProbe")
                    run["canvasObservations"]=page.frame_locator("#preview").locator("html").evaluate("el=>window.__uxProbe||null")
                except Exception:
                    run["failure"]=traceback.format_exc()
                    print("Journey failed: "+label+"\n"+run["failure"],flush=True)
                    failures.append(label)
                    try: page.screenshot(path=str(OUT/f"{label}-failure.png"))
                    except Exception: pass
                finally:
                    ctx.tracing.stop(path=str(OUT/f"{label}-trace.zip"))
                    ctx.close()
                if run["errors"]: failures.append(label+":pageerror")
            browser.close()
    finally:
        server.shutdown();server.server_close()
        report["failures"]=failures
        (OUT/"observations.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps({"profiles":[{"profile":r["profile"],"steps":len(r["steps"]),"states":len(r["states"]),"errors":r["errors"]} for r in report["runs"]],"failures":failures},indent=2))
    if failures: raise SystemExit(1)

if __name__=="__main__": main()
