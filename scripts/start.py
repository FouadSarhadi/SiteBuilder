"""Build and serve the local Palette Studio. Standard library only."""
from __future__ import annotations
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
from threading import Timer
import webbrowser

ROOT = Path(__file__).resolve().parents[1]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--no-browser", action="store_true")
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--workspace", action="store_true", help="Open the development workspace instead of the website")
    target.add_argument("--builder", action="store_true", help="Open Unified Canvas instead of the website")
    parser.add_argument("--check", action="store_true", help="Build and check without starting a server")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("port must be between 1 and 65535")
    for command in (["scripts/impact.py", "--check"], ["scripts/build.py"], ["scripts/build.py", "--check"]):
        result = subprocess.run([sys.executable, *command], cwd=ROOT)
        if result.returncode:
            return result.returncode
    if args.check:
        return 0
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError as exc:
        print(f"Cannot start local server on port {args.port}: {exc}\nClose the existing server or use start.bat --port 8001.", file=sys.stderr)
        return 1
    url = f"http://127.0.0.1:{args.port}/"
    print(f"Palette Studio: {url}\nUnified Canvas: {url}builder/\nDevelopment workspace: {url}workspace/\nWireframe library: {url}wireframes/\nRoute directory: {url}routes/\nPress Ctrl+C to stop. Re-run the build after editing source.", flush=True)
    if args.workspace:
        url += "workspace/"
    elif args.builder:
        url += "builder/"
    if not args.no_browser:
        timer = Timer(0.3, webbrowser.open, args=(url,))
        timer.daemon = True
        timer.start()
    try:
        with server:
            server.serve_forever()
    except KeyboardInterrupt:
        print("\nLocal server stopped.")
    return 0

if __name__ == "__main__":
    if sys.version_info < (3, 10):
        print("Python 3.10 or later is required.", file=sys.stderr)
        sys.exit(1)
    sys.exit(main())
