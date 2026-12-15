"""Install and exercise the pinned official Chrome DevTools MCP via stdio.
Optional development diagnostic; no application dependency or personal profile.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from queue import Queue, Empty
from threading import Thread
from time import monotonic
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import traceback

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"test-results"/"devtools-mcp"
DEPS=ROOT/"test-results"/"devtools-mcp-deps"
VERSION="1.16.0"
REQUIRED={"new_page","list_pages","evaluate_script","take_snapshot","take_screenshot",
          "list_console_messages","performance_start_trace","performance_stop_trace"}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

class Client:
    def __init__(self,command,env,stderr):
        self.proc=subprocess.Popen(command,cwd=ROOT,env=env,stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,stderr=stderr,text=True,encoding="utf-8",bufsize=1)
        self.messages=Queue()
        self.serial=0
        def read():
            try:
                for line in self.proc.stdout:
                    try: self.messages.put(json.loads(line))
                    except json.JSONDecodeError: self.messages.put({"invalid":line[:500]})
            finally: self.messages.put(None)
        Thread(target=read,daemon=True).start()
    def send(self,message):
        self.proc.stdin.write(json.dumps({"jsonrpc":"2.0",**message})+"\n")
        self.proc.stdin.flush()
    def request(self,method,params=None,timeout=75):
        self.serial+=1
        rid=self.serial
        self.send({"id":rid,"method":method,"params":params or {}})
        deadline=monotonic()+timeout
        while monotonic()<deadline:
            try: msg=self.messages.get(timeout=max(.01,deadline-monotonic()))
            except Empty: break
            if msg is None: raise RuntimeError("MCP process exited before "+method)
            if "invalid" in msg: raise RuntimeError("Non-JSON MCP stdout: "+msg["invalid"])
            if "method" in msg and "id" in msg:
                if msg["method"]=="roots/list":
                    self.send({"id":msg["id"],"result":{"roots":[{"uri":ROOT.as_uri(),"name":"Web Palette"}]}})
                elif msg["method"]=="ping":
                    self.send({"id":msg["id"],"result":{}})
                else:
                    self.send({"id":msg["id"],"error":{"code":-32601,"message":"Unsupported client request"}})
                continue
            if msg.get("id")!=rid: continue
            if "error" in msg: raise RuntimeError(f"{method}: {msg['error']}")
            return msg["result"]
        raise TimeoutError("MCP request timed out: "+method)
    def call(self,name,args=None,timeout=75):
        result=self.request("tools/call",{"name":name,"arguments":args or {}},timeout)
        (OUT/(name+".json")).write_text(json.dumps(result,indent=2),encoding="utf-8")
        if result.get("isError"): raise RuntimeError(name+": "+str(result.get("content"))[:1800])
        return result
    def close(self):
        try: self.proc.stdin.close()
        except OSError: pass
        try: self.proc.wait(timeout=12)
        except subprocess.TimeoutExpired:
            self.proc.terminate()
            try: self.proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                self.proc.kill();self.proc.wait()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--install",action="store_true",help="Install pinned npm package under ignored test-results/")
    args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    report={"package":VERSION,"passed":False,"steps":[]}
    def note(s):
        report["steps"].append(s)
        print(s,flush=True)
    client=None;server=None
    try:
        if args.install:
            npm=shutil.which("npm.cmd") if os.name=="nt" else shutil.which("npm")
            if not npm: raise RuntimeError("Node.js LTS and npm required")
            DEPS.mkdir(parents=True,exist_ok=True)
            with (OUT/"install.log").open("w",encoding="utf-8") as log:
                subprocess.run([npm,"install","--prefix",str(DEPS),"--no-save","--package-lock=false",
                    "--ignore-scripts","--no-audit","--no-fund","--fetch-retries=1",
                    "chrome-devtools-mcp@"+VERSION],check=True,timeout=180,stdout=log,stderr=subprocess.STDOUT)
            note("Pinned npm package installed")
        pkg=DEPS/"node_modules"/"chrome-devtools-mcp"
        manifest=json.loads((pkg/"package.json").read_text(encoding="utf-8"))
        if manifest["version"]!=VERSION: raise RuntimeError("Unexpected package version")
        executable=pkg/manifest["bin"]["chrome-devtools-mcp"]
        node=shutil.which("node")
        if not node: raise RuntimeError("Node missing")
        chrome=os.environ.get("CHROME_PATH") or shutil.which("google-chrome") or shutil.which("google-chrome-stable")
        # On local Windows/macOS let the official server discover installed Chrome.
        cmd=[node,str(executable),"--headless","--isolated","--no-usage-statistics","--no-performance-crux",
             "--filesystemRoot="+str(ROOT),"--viewport=1440x960"]
        if chrome: cmd.append("--executablePath="+chrome)
        env={**os.environ,"CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS":"1","CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS":"1"}
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
        Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/editor/"
        with (OUT/"server.log").open("w",encoding="utf-8") as stderr:
            client=Client(cmd,env,stderr)
            info=client.request("initialize",{"protocolVersion":"2025-11-25","capabilities":{"roots":{"listChanged":False}},
                "clientInfo":{"name":"web-palette-devtools-smoke","version":"1.0"}})
            report["serverInfo"]=info.get("serverInfo")
            client.send({"method":"notifications/initialized"})
            note("MCP protocol handshake successful")
            result=client.request("tools/list")
            (OUT/"tools.json").write_text(json.dumps(result,indent=2),encoding="utf-8")
            names={t["name"] for t in result["tools"]}
            if not REQUIRED<=names: raise RuntimeError("Missing tools: "+str(REQUIRED-names))
            note("Required browser, accessibility, console and performance tools exposed")
            client.call("new_page",{"url":url,"timeout":45000})
            pages=client.call("list_pages")
            entries=pages.get("structuredContent",{}).get("pages",[])
            target=next((x["id"] for x in entries if x.get("url")==url),None)
            if target is None:
                # Official v1.16 text format: number: title (URL) [selected].
                text="\n".join(x.get("text","") for x in pages.get("content",[]) if x.get("type")=="text")
                for line in text.splitlines():
                    if url in line and (m:=re.match(r"^\s*(\d+):",line)):
                        target=int(m.group(1));break
            if target is None: raise RuntimeError("Could not identify exact local editor tab")
            ready=client.call("evaluate_script",{"pageId":target,"function":"""async () => {
                const end=Date.now()+45000;
                while(document.documentElement.dataset.editorReady!=='true'){
                    if(Date.now()>end)throw new Error('Editor readiness timeout');
                    await new Promise(r=>setTimeout(r,150));
                }
                return {title:document.title,ready:document.documentElement.dataset.editorReady,href:location.href};
            }"""})
            if "Web Palette" not in json.dumps(ready): raise RuntimeError("Unexpected editor response")
            note("Official MCP opened and inspected actual local editor")
            client.call("take_snapshot",{"pageId":target,"filePath":str(OUT/"editor-accessibility.txt")})
            client.call("take_screenshot",{"pageId":target,"filePath":str(OUT/"editor.png")})
            client.call("list_console_messages",{"pageId":target,"pageSize":50})
            note("Captured accessibility tree, screenshot and console evidence")
            if "start-button" in (ROOT/"editor"/"index.html").read_text(encoding="utf-8"):
                client.call("evaluate_script",{"pageId":target,"function":"() => {document.querySelector(\'#start-button\').click();return document.querySelector(\'#start-dialog\').open}"})
                client.call("take_snapshot",{"pageId":target,"filePath":str(OUT/"start-accessibility.txt")})
                client.call("take_screenshot",{"pageId":target,"filePath":str(OUT/"start-dialog.png")})
                client.call("evaluate_script",{"pageId":target,"function":"() => document.querySelector(\'#start-close\').click()"})
                for name in ("start-accessibility.txt","start-dialog.png"):
                    if not (OUT/name).is_file() or not (OUT/name).stat().st_size: raise RuntimeError("Missing onboarding evidence: "+name)
                note("Captured first-run project chooser through official MCP")
            if "quick-find" in (ROOT/"editor"/"index.html").read_text(encoding="utf-8"):
                client.call("evaluate_script",{"pageId":target,"function":"() => {document.querySelector(\'#quick-find\').click();const i=document.querySelector(\'#quick-find-input\');i.value=\'hero\';i.dispatchEvent(new Event(\'input\'));return document.querySelector(\'#quick-find-dialog\').open}"})
                client.call("take_snapshot",{"pageId":target,"filePath":str(OUT/"find-accessibility.txt")})
                client.call("take_screenshot",{"pageId":target,"filePath":str(OUT/"find-dialog.png")})
                client.call("evaluate_script",{"pageId":target,"function":"() => document.querySelector(\'#quick-find-close\').click()"})
                for name in ("find-accessibility.txt","find-dialog.png"):
                    if not (OUT/name).is_file() or not (OUT/name).stat().st_size: raise RuntimeError("Missing search evidence: "+name)
                note("Captured fast navigation evidence through official MCP")
            client.call("performance_start_trace",{"pageId":target,"reload":False,"autoStop":False})
            client.call("evaluate_script",{"pageId":target,"function":"""async () => {
                document.querySelector('#guide').click();
                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                document.querySelector('#tour-skip').click();
                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                return 'Guide open and dismiss';
            }"""})
            client.call("performance_stop_trace",{"pageId":target,"filePath":str(OUT/"editor-interaction.json.gz")},timeout=100)
            for name in ("editor-accessibility.txt","editor.png","editor-interaction.json.gz"):
                file=OUT/name
                if not file.is_file() or file.stat().st_size==0: raise RuntimeError("Missing MCP evidence: "+name)
            note("Recorded real editor interaction trace")
            report["passed"]=True
    except Exception:
        report["error"]=traceback.format_exc()
        print(report["error"],file=sys.stderr)
    finally:
        if client: client.close()
        if server: server.shutdown();server.server_close()
        (OUT/"smoke.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    return 0 if report["passed"] else 1

if __name__=="__main__": sys.exit(main())
