"""Install pinned Playwright Chromium; use existing runner libraries if adequate."""
import subprocess
import sys
import time

def run(*args):
    return subprocess.run([sys.executable, *args], check=False).returncode

def main():
    # Avoid unrelated apt repositories if hosted runner dependencies already suffice.
    for attempt in range(2):
        if run("-m", "playwright", "install", "chromium") == 0:
            break
        if attempt == 0:
            time.sleep(3)
    else:
        raise SystemExit("Chromium download failed")
    check = "from playwright.sync_api import sync_playwright\nwith sync_playwright() as p:\n b=p.chromium.launch(headless=True,args=['--no-sandbox']); page=b.new_page(); page.set_content('<h1>Browser ready</h1>'); assert page.locator('h1').inner_text()=='Browser ready'; print(b.version); b.close()"
    if run("-c", check) == 0:
        print("Pinned Chromium works with runner libraries; no apt update needed.")
        return
    print("Chromium launch failed; installing required system dependencies.", flush=True)
    if run("-m", "playwright", "install-deps", "chromium") != 0:
        raise SystemExit("Required Chromium system dependency installation failed")
    if run("-c", check) != 0:
        raise SystemExit("Chromium launch still failed after dependency installation")

if __name__ == "__main__":
    main()
