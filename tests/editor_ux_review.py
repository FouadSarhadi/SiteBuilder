"""Separate evidence checker. Flag measurable symptoms; never certify aesthetics."""
from pathlib import Path
from statistics import median
import base64
import hashlib
import json
from playwright.sync_api import sync_playwright

OUT=Path(__file__).resolve().parents[1]/"test-results"/"editor-ux"
EXPECTED={"desktop","desktop-repeat","laptop-slow","phone"}
STATES={"first-run","guide","design","selected-heading","projects","compare","delivery","quick-find","absolute-position","absolute-resized","layout-library","inspector-expanded"}
# Initial diagnostic thresholds, not release gates until baseline calibration.
BUDGETS={"normalActionMs":300,"slowActionMs":1000,"openEditorMs":5000,"smallTargetPx":24}
PIXELS="""async source=>{
  const image=new Image();image.src=source;await image.decode();
  const c=document.createElement('canvas');c.width=64;c.height=64;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,64,64);
  const d=ctx.getImageData(0,0,64,64).data;let sum=0,sq=0;const colors=new Set();
  for(let i=0;i<d.length;i+=4){const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];sum+=l;sq+=l*l;colors.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4))}
  const n=d.length/4,m=sum/n;return {width:image.naturalWidth,height:image.naturalHeight,luminanceStdDev:Math.sqrt(Math.max(0,sq/n-m*m)),sampleColorBins:colors.size}
}"""

def main():
    raw=json.loads((OUT/"observations.json").read_text(encoding="utf-8"))
    issues=[];missing=[];images=[];seen={};actions={}
    def flag(profile,state,kind,detail): issues.append(dict(profile=profile,state=state,kind=kind,detail=detail))
    if {r["profile"] for r in raw["runs"]}!=EXPECTED: missing.append("Incomplete profiles")
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page()
        for r in raw["runs"]:
            label=r["profile"]
            if r.get("failure") or r["errors"]: missing.append(label+": failed journey or browser errors")
            absent=STATES-{s["name"] for s in r["states"]}
            if absent: missing.append(label+": missing "+str(sorted(absent)))
            if not (OUT/f"{label}-trace.zip").is_file(): missing.append(label+": missing trace")
            for s in r["states"]:
                name=s["name"];g=s["editor"];path=OUT/s["screenshot"]
                if not path.is_file(): missing.append(str(path));continue
                data=path.read_bytes();sha=hashlib.sha256(data).hexdigest()
                pixel=page.evaluate(PIXELS,"data:image/png;base64,"+base64.b64encode(data).decode())
                images.append({"profile":label,"state":name,"file":path.name,"sha256":sha,**pixel})
                if [pixel["width"],pixel["height"]]!=r["viewport"]: missing.append(path.name+": unexpected screenshot dimensions")
                if pixel["luminanceStdDev"]<2 or pixel["sampleColorBins"]<3: flag(label,name,"near-blank-screenshot",pixel)
                if sha in seen and seen[sha][0]==label: flag(label,name,"identical-screenshot",seen[sha])
                seen[sha]=(label,name)
                if g["scrollWidth"]>g["viewport"]["w"]+2: flag(label,name,"editor-horizontal-overflow",g["scrollWidth"]-g["viewport"]["w"])
                c=s.get("canvas")
                if c and c["scrollWidth"]>c["width"]+2: flag(label,name,"canvas-horizontal-overflow",c["scrollWidth"]-c["width"])
                if g["smallTargets"]: flag(label,name,"small-target-candidates",g["smallTargets"])
                if g["clippedCandidates"]: flag(label,name,"clipped-control-candidates",g["clippedCandidates"])
            for step in r["steps"]:
                n=step["name"];ms=step["wallMs"];actions.setdefault((label,n),[]).append(ms)
                limit=BUDGETS["openEditorMs"] if n=="open-editor" else BUDGETS["slowActionMs"] if r["cpuRate"]>1 else BUDGETS["normalActionMs"]
                if ms>limit: flag(label,n,"slow-scripted-action",{"wallMs":ms,"diagnosticBudgetMs":limit})
            for scope in ("observations","canvasObservations"):
                obs=r.get(scope) or {}
                long=[e for e in obs.get("longTasks",[]) if e["duration"]>=50]
                if long: flag(label,scope,"long-task-candidates",{"count":len(long),"maxMs":max(e["duration"] for e in long)})
        browser.close()
    result={"schema":1,"evidenceComplete":not missing,"missing":missing,"diagnosticBudgets":BUDGETS,"observations":issues,"images":images,
            "actions":[{"profile":k[0],"action":k[1],"medianWallMs":median(v)} for k,v in actions.items()],
            "limitations":["Script timings include Playwright and frame settling, not field INP.","DOM and pixel heuristics flag candidates, not proven defects or aesthetic scores.","Fresh scripted journey does not establish novice discoverability.","Visual review and real-device tests remain necessary."]}
    (OUT/"review.json").write_text(json.dumps(result,indent=2),encoding="utf-8")
    from collections import Counter
    counts=Counter(x["kind"] for x in issues)
    summary={"evidenceComplete":not missing,"missing":missing,"flags":len(issues),"flagsByKind":dict(counts),"screenshots":len(images),"actionTimes":result["actions"],"geometry":[{"profile":r["profile"],"states":[{"name":s["name"],"aboveFold":s["editor"]["aboveFold"],"controls":s["editor"]["controls"],"smallTargets":len(s["editor"]["smallTargets"]),"overflowPx":max(0,s["editor"]["scrollWidth"]-s["editor"]["viewport"]["w"])} for s in r["states"]]} for r in raw["runs"]]}
    candidates=Counter((x["kind"],item.get("selector",""),item["name"]) for x in issues if x["kind"] in ("small-target-candidates","clipped-control-candidates") for item in x["detail"])
    pointer=[]
    for r in raw["runs"]:
        samples=r.get("pointerSamples",[])
        if r["viewport"][0]>850 and len(samples)!=3: missing.append(r["profile"]+": missing sustained pointer samples")
        if samples:
            gaps=sorted(g for sample in samples for g in sample["gaps"] if g>=0)
            if not gaps: missing.append(r["profile"]+": no frame callback gaps");continue
            pointer.append({"profile":r["profile"],"cpuRate":r["cpuRate"],"gestures":len(samples),"pointerMoves":sum(s["moves"] for s in samples),"medianFrameGapMs":round(median(gaps),2),"p95FrameGapMs":round(gaps[min(len(gaps)-1,int(.95*(len(gaps)-1)))],2),"maxFrameGapMs":round(max(gaps),2),"over50Ms":sum(g>50 for g in gaps),"cdpDeltaPerGesture":[s.get("cdpDelta",{}) for s in samples]})
    summary["pointerBenchmark"]=pointer
    summary["pointerLimitations"]="Trusted pointer input and iframe requestAnimationFrame callback gaps; includes runner overhead, not measured presentation frames, field INP, or a real touch device. CDP deltas are page-target observations."
    summary["evidenceComplete"]=not missing
    summary["missing"]=missing
    summary["frequentCandidates"]=[{"kind":k[0],"selector":k[1],"label":k[2],"observations":n} for k,n in candidates.most_common(24)]
    (OUT/"summary.json").write_text(json.dumps(summary,indent=2),encoding="utf-8")
    print(json.dumps(summary,indent=2))
    if missing: raise SystemExit(1)

if __name__=="__main__":main()
