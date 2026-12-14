"""Assemble the standalone prototype without normalizing any source bytes."""
from __future__ import annotations

import argparse
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
TEMPLATE = SRC / "index.template.html"
OUTPUT = ROOT / "index.html"
BASELINE = ROOT / "archive" / "versions" / "v23.html"
INCLUDE = re.compile(rb"<!-- @include ([a-z0-9_./-]+) -->")


def assemble() -> bytes:
    template = TEMPLATE.read_bytes()
    seen: set[Path] = set()

    def include(match: re.Match[bytes]) -> bytes:
        relative = match.group(1).decode("ascii")
        path = (SRC / relative).resolve()
        if not path.is_relative_to(SRC.resolve()) or path == TEMPLATE.resolve():
            raise ValueError(f"Invalid source include: {relative}")
        if path in seen:
            raise ValueError(f"Duplicate source include: {relative}")
        seen.add(path)
        content = path.read_bytes()
        if b"<!-- @include" in content:
            raise ValueError(f"Nested include not supported: {relative}")
        return content

    result = INCLUDE.sub(include, template)
    if not seen or b"<!-- @include" in result:
        raise ValueError("No includes or unresolved include marker")
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with index.html without writing")
    parser.add_argument("--baseline", action="store_true", help="Also require exact immutable v23 bytes (M1 verification)")
    args = parser.parse_args()
    try:
        result = assemble()
        if args.baseline and result != BASELINE.read_bytes():
            raise ValueError("Generated source differs from immutable v23 baseline")
        if args.check:
            if not OUTPUT.is_file() or result != OUTPUT.read_bytes():
                raise ValueError("Generated index.html is stale; run python scripts/build.py")
        else:
            OUTPUT.write_bytes(result)
        print(f"PASS: standalone export ({len(result)} bytes, SHA-256 {hashlib.sha256(result).hexdigest()})")
        if args.baseline:
            print("PASS: exact v23 baseline parity")
        return 0
    except (OSError, ValueError) as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
