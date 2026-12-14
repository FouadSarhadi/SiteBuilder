"""Optional actual-font probe; network failures are reported, never called a pass."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"audit"
OUT.mkdir(parents=True,exist_ok=True)
def main():
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    report={"requestsFailed":[],"fontLoads":[],"rendered":[]}
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            try:
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                page.on("requestfailed",lambda r:report["requestsFailed"].append({"url":r.url,"reason":r.failure}))
                page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="domcontentloaded",timeout=30000)
                page.locator("#v22Hero").wait_for(state="attached",timeout=15000)
                report["fontLoads"]=page.evaluate("""async()=>{
                    const samples=[['Vazirmatn',[400,500,600,700,800,900]],['Amiri',[400,700]]];
                    return Promise.all(samples.flatMap(([family,weights])=>weights.map(async weight=>{
                      const spec=weight+' 24px "'+family+'"',sample='طراحی وب فارسی';
                      try{
                        const faces=await Promise.race([document.fonts.load(spec,sample),new Promise((_,reject)=>setTimeout(()=>reject(new Error('timeout')),10000))]);
                        return {family,weight,faces:faces.map(f=>({family:f.family,weight:f.weight,status:f.status})),loaded:faces.length>0&&faces.every(f=>f.status==='loaded')};
                      }catch(e){return {family,weight,loaded:false,error:String(e)}}
                    })));
                }""")
                cdp=page.context.new_cdp_session(page)
                cdp.send("DOM.enable");cdp.send("CSS.enable")
                for language,picker,types in [("fa","v23FaType",["modern","editorial","compact"]),("en","v23EnType",["editorial","grotesk","classic"])]:
                    for typography in types:
                        page.evaluate("""([l,id,t])=>{setLanguage(l);let el=document.getElementById(id);el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}))}""",[language,picker,typography])
                        page.evaluate("()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))])")
                        node=cdp.send("DOM.getDocument")["root"]["nodeId"]
                        for selector in ["#home h1","#services h2","#services .sectionhead p"]:
                            found=cdp.send("DOM.querySelector",{"nodeId":node,"selector":selector})["nodeId"]
                            if found:
                                report["rendered"].append({"language":language,"type":typography,"selector":selector,
                                    "computed":page.locator(selector).first.evaluate("el=>({family:getComputedStyle(el).fontFamily,weight:getComputedStyle(el).fontWeight})"),
                                    "platformFonts":cdp.send("CSS.getPlatformFontsForNode",{"nodeId":found})["fonts"]})
                # Capture all six typography choices at desktop and narrow mobile
                # with the actual loaded fonts (rather than the fallback-only parity run).
                report["referenceStates"]=[]
                for width in (390,1440):
                    page.set_viewport_size({"width":width,"height":900})
                    for language,picker,types in [("fa","v23FaType",["modern","editorial","compact"]),("en","v23EnType",["editorial","grotesk","classic"])]:
                        for typography in types:
                            page.evaluate("""([l,id,t])=>{setLanguage(l);const el=document.getElementById(id);el.value=t;el.dispatchEvent(new Event('change',{bubbles:true}));window.scrollTo(0,0)}""",[language,picker,typography])
                            page.evaluate("()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))])")
                            page.wait_for_timeout(100)
                            metrics=page.evaluate("""()=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,height:document.documentElement.scrollHeight,
                                sections:[...document.querySelectorAll('main section[id]')].map(e=>({id:e.id,height:Math.round(e.getBoundingClientRect().height)}))})""")
                            name=f"font-{width}-{language}-{typography}"
                            page.screenshot(path=str(OUT/(name+".png")),animations="disabled",timeout=15000)
                            report["referenceStates"].append({"name":name,**metrics})
                            print("FONT REFERENCE:",json.dumps({"name":name,"height":metrics["height"],"overflow":metrics["overflow"]}),flush=True)
                cdp.detach()
                report["status"]="loaded" if len(report["fontLoads"])==8 and all(f["loaded"] for f in report["fontLoads"]) else "unverified-or-fallback"
            finally:
                browser.close()
    except Exception as exc:
        report["status"]="probe-error"
        report["error"]=str(exc)
    finally:
        server.shutdown();server.server_close()
        (OUT/"fonts.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
        print("FONT PROBE:",json.dumps({"status":report.get("status"),"weightsLoaded":sum(bool(f["loaded"]) for f in report["fontLoads"]),"weightsRequested":8,"failedRequests":len(report["requestsFailed"]),"renderedSamples":len(report["rendered"]),"error":report.get("error")}),flush=True)

if __name__=="__main__":
    main()
