"""Print a compact, repository-local dependency brief or validate source connections."""
from __future__ import annotations
import argparse
from fnmatch import fnmatchcase
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
MAP = ROOT / "docs/module-map.json"
INCLUDE = re.compile(r"<!-- @include ([a-z0-9_./-]+) -->|/\* @include ([a-z0-9_./-]+) \*/")

def matches(path, patterns):
    return any(fnmatchcase(path, pattern) for pattern in patterns)

def check(data):
    groups = {g["id"]: g for g in data["systems"]}
    if len(groups) != len(data["systems"]):
        raise ValueError("duplicate system ID")
    for g in groups.values():
        for dep in g["depends"]:
            if dep not in groups:
                raise ValueError(f"{g['id']}: unknown dependency {dep}")
        for pattern in g["paths"]:
            if not any(p.is_file() for p in ROOT.glob(pattern)):
                raise ValueError(f"{g['id']}: missing source pattern {pattern}")
        for test in g["tests"]:
            if not (ROOT / test).is_file():
                raise ValueError(f"{g['id']}: missing test {test}")
    ordered = []
    def walk(path):
        name = path.relative_to(ROOT).as_posix()
        if name in ordered:
            raise ValueError(f"duplicate or cyclic include: {name}")
        ordered.append(name)
        # Encoded maps are data leaves, never parsed as source.
        if path.suffix == ".uri":
            return
        for match in INCLUDE.finditer(path.read_text(encoding="utf-8")):
            child = (SRC / (match.group(1) or match.group(2))).resolve()
            if not child.is_relative_to(SRC.resolve()):
                raise ValueError(f"include escapes src: {child}")
            walk(child)
    walk(SRC / "index.template.html")
    source = {p.relative_to(ROOT).as_posix() for p in SRC.rglob("*")
              if p.is_file() and p.suffix in {".js", ".css", ".html", ".uri"}}
    if source != set(ordered):
        raise ValueError(f"unwired source: {sorted(source-set(ordered))}; unknown: {sorted(set(ordered)-source)}")
    for path in sorted(source):
        owners = [g["id"] for g in groups.values() if matches(path, g["paths"])]
        if len(owners) != 1:
            raise ValueError(f"{path}: expected one owner, found {owners}")
    for hook in data["hooks"]:
        symbol = hook["symbol"]
        declaration = re.compile(r"\bfunction\s+" + re.escape(symbol) + r"\s*\(")
        assignment = re.compile(r"\b" + re.escape(symbol) + r"\s*=\s*function\b")
        base = ROOT / hook["base"]
        if not declaration.search(base.read_text(encoding="utf-8")):
            raise ValueError(f"{symbol}: missing base declaration")
        actual = [name for name in ordered if name.endswith(".js")
                  and assignment.search((ROOT / name).read_text(encoding="utf-8"))]
        if "registrations" in hook:
            if actual:
                raise ValueError(f"{symbol}: implicit reassignment after migration: {actual}")
            register = re.compile(r"registerAfter\(\s*['\"]" + re.escape(symbol)
                                  + r"['\"]\s*,\s*['\"]([a-z0-9-]+)['\"]")
            found = [{"path": name, "id": m.group(1)} for name in ordered
                     if name.endswith(".js") for m in register.finditer(
                         (ROOT / name).read_text(encoding="utf-8"))]
            if found != hook["registrations"]:
                raise ValueError(f"{symbol}: registration order mismatch: {found}")
            dispatch = re.compile(r"runAfter\(\s*['\"]" + re.escape(symbol) + r"['\"]")
            if not dispatch.search(base.read_text(encoding="utf-8")):
                raise ValueError(f"{symbol}: missing dispatch")
            expected = [x["path"] for x in found]
            if len({x["id"] for x in found}) != len(found):
                raise ValueError(f"{symbol}: duplicate registration")
        else:
            expected = hook["wrappers"]
            if actual != expected:
                raise ValueError(f"{symbol}: wrapper order mismatch: {actual} != {expected}")
        if ordered.index(hook["base"]) >= min(
                (ordered.index(p) for p in expected), default=len(ordered)):
            raise ValueError(f"{symbol}: consumer precedes base")
    print(f"PASS: {len(source)} wired source files, {len(groups)} systems, {len(data['hooks'])} ordered hook chains")

def brief(data, target):
    target = target.replace("\\", "/").removeprefix("./")
    groups = {g["id"]: g for g in data["systems"]}
    owners = [g for g in groups.values() if target == g["id"] or matches(target, g["paths"])]
    if not owners:
        raise ValueError(f"Unknown source/system: {target}. Systems: {', '.join(groups)}")
    for owner in owners:
        deps = set(owner["depends"])
        consumers = {g["id"] for g in groups.values() if owner["id"] in g["depends"]}
        print(f"OWNER: {owner['id']} — {owner['contracts']}")
        print("Files: " + ", ".join(owner["paths"]))
        for name in sorted(deps | consumers):
            group = groups[name]
            relation = "dependency" if name in deps else "consumer"
            if name in deps and name in consumers:
                relation = "both"
            print(f"  {relation}: {name} — {group['contracts']}")
        print("Relevant tests: " + ", ".join(sorted({t for name in deps|consumers|{owner["id"]}
                                                    for t in groups[name]["tests"]})))
        for h in data["hooks"]:
            members = [h["base"], *h.get("wrappers", [x["path"] for x in h.get("registrations", [])])]
            if any(matches(p, owner["paths"]) for p in members):
                print(f"HOOK {h['symbol']}: {h['contract']}; " + " -> ".join(members))
    print("Read AGENTS.md and current roadmap phase; inspect linked consumers before edits. "
          "Build, run mapped tests, and update contracts if intentional changes alter connections.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", nargs="?", help="system ID or repository-relative source file")
    parser.add_argument("--check", action="store_true", help="validate source map and actual hook order")
    args = parser.parse_args()
    try:
        data = json.loads(MAP.read_text(encoding="utf-8"))
        if args.check:
            check(data)
        if args.target:
            brief(data, args.target)
        if not args.check and not args.target:
            parser.print_help()
        return 0
    except (OSError, ValueError, KeyError) as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
