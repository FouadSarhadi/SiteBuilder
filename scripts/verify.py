"""Run existing independent checks through one development command."""
from __future__ import annotations
import argparse
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
QUICK = [
    ["scripts/impact.py", "--check"],
    ["scripts/build.py", "--check"],
    ["tests/active.py"],
]
BROWSER = [
    ["tests/smoke.py"],
    ["tests/studio.py"],
    ["tests/connections.py"],
    ["tests/workspace.py"],
    ["tests/wireframes.py"],
    ["tests/compositions.py"],
    ["tests/flows.py"],
    ["tests/foundations.py"],
    ["tests/styles.py"],
    ["tests/styled_compositions.py"],
    ["tests/editor.py"],
]
SUITES = {
    "quick": QUICK,
    "browser": BROWSER,
    "browser-core": [step for step in BROWSER if step != ["tests/editor.py"]],
    "full": [["tests/baseline.py"], *QUICK, *BROWSER, ["tests/baseline_audit.py"], ["tests/p0_reference.py"]],
    "migration": [["tests/parity.py"]],
    "audit": [["tests/baseline_audit.py"]],
    "fonts": [["tests/font_probe.py"]],
    "axe": [["tests/axe_audit.py"]],
    "editor": [["tests/editor.py"]],
    "builder": [["tests/builder.py"], ["tests/builder_review.py"], ["tests/builder_live.py"], ["tests/builder_controls.py"], ["tests/builder_inspector.py"], ["tests/builder_layout.py"], ["tests/builder_details.py"]],
    "builder-qa": [["tests/builder_qa.py"]],
    "editor-ux": [["tests/editor_ux_probe.py"], ["tests/editor_ux_review.py"]],
    "wireframes": [["tests/wireframes.py"]],
    "compositions": [["tests/compositions.py"]],
    "flows": [["tests/flows.py"]],
    "foundations": [["tests/foundations.py"]],
    "styles": [["tests/styles.py"]],
    "style-rendered": [["tests/style_rendered.py"]],
    "styled-compositions": [["tests/styled_compositions.py"]],
    "styled-rendered": [["tests/styled_compositions.py", "--axe"]],
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("suite", choices=SUITES, nargs="?", default="quick")
    args = parser.parse_args()
    started = time.monotonic()
    steps = SUITES[args.suite]
    for i, command in enumerate(steps, 1):
        print(f"\n[{i}/{len(steps)}] {' '.join(command)}", flush=True)
        result = subprocess.run([sys.executable, *command], cwd=ROOT)
        if result.returncode:
            print(f"FAIL: {command[0]} ({result.returncode})", file=sys.stderr)
            return result.returncode
    print(f"PASS: {args.suite} ({len(steps)} checks, {time.monotonic()-started:.1f}s)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
