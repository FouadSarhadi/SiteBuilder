"""Read the official MCP trace independently; report diagnostic, not field metrics."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
import math

OUT=Path(__file__).resolve().parents[1]/"test-results"/"devtools-mcp"

def main():
    smoke=json.loads((OUT/"smoke.json").read_text(encoding="utf-8"))
    if not smoke.get("passed"): raise SystemExit("MCP smoke did not pass")
    path=OUT/"editor-interaction.json.gz"
    with gzip.open(path,"rt",encoding="utf-8") as stream: raw=json.load(stream)
    events=raw.get("traceEvents",[]) if isinstance(raw,dict) else raw
    if not isinstance(events,list) or not events: raise SystemExit("No trace events")
    threads={(e.get("pid"),e.get("tid")) for e in events if e.get("ph")=="M" and e.get("name")=="thread_name" and e.get("args",{}).get("name")=="CrRendererMain"}
    timings=defaultdict(list)
    for e in events:
        if (e.get("pid"),e.get("tid")) not in threads or e.get("ph")!="X":continue
        name=e.get("name")
        if name not in {"RunTask","Layout","UpdateLayoutTree","Paint","FunctionCall","EventDispatch"}:continue
        duration=e.get("dur")
        if isinstance(duration,(int,float)) and math.isfinite(duration) and duration>=0:timings[name].append(duration/1000)
    metrics={name:{"count":len(vals),"maxMs":round(max(vals),2),"totalMs":round(sum(vals),2),"over50Ms":sum(v>=50 for v in vals)} for name,vals in sorted(timings.items())}
    report={"traceEvents":len(events),"rendererMainThreads":len(threads),"timings":metrics,"notes":["Counts across all identified renderer main threads; nested durations overlap and must not be summed.","Diagnostic interaction trace, not field INP/LCP or an aesthetic verdict.","Missing event types can reflect trace categories or browser version; do not interpret as zero work."]}
    (OUT/"trace-review.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))
if __name__=="__main__":main()
