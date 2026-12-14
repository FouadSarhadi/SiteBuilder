"""Optional browser smoke: pip install playwright; playwright install chromium.
CHROMIUM_PATH=/usr/bin/chromium python tests/smoke.py for system Chromium.
Uses local HTTP server, not file://; does not modify baseline source.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        opts={'headless':True,'args':['--no-sandbox']}
        if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=p.chromium.launch(**opts)
        page=browser.new_page(viewport={'width':1440,'height':900}, reduced_motion='reduce')
        errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('https://fonts.googleapis.com/**',lambda route:route.abort())
        page.route('https://fonts.gstatic.com/**',lambda route:route.abort())
        if os.environ.get('INJECT_HTML')=='1':
            page.set_content((root/'index.html').read_text(),wait_until='domcontentloaded',timeout=15000)
        else:
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=15000)
        page.locator('#v22Hero').wait_for(state='attached',timeout=10000)
        assert page.evaluate('PRESETS.length')==96
        assert page.locator('#home').get_attribute('data-hero')=='signal'
        page.locator('#studioBtn').click()
        variants=page.locator('#v22Hero option').evaluate_all('(els)=>els.map(e=>e.value)')
        assert len(variants)==5 and 'signal' in variants and 'diffraction' in variants,variants
        for variant in variants:
            page.locator('#v22Hero').select_option(variant)
            assert page.locator('#home').get_attribute('data-hero')==variant,variant
        page.locator('#v22Hero').select_option('signal'); page.locator('#v23EnType').select_option('grotesk'); assert page.locator('html').get_attribute('data-type')=='grotesk'
        page.locator('#v23FaType').select_option('compact'); assert page.locator('html').get_attribute('data-fa-type')=='compact'
        page.locator('#dark').click(); page.locator('#next').click(); page.locator('#closePanel').click()
        for width in (320,390,768,1024,1440,1920):
            page.set_viewport_size({'width':width,'height':900})
            for language in ('en','fa'):
                page.evaluate('(l)=>setLanguage(l)',language)
                assert page.locator('html').get_attribute('dir')==('rtl' if language=='fa' else 'ltr')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(width,language)
        if os.environ.get('INJECT_HTML')!='1':
            page.evaluate("()=>{setLanguage('en');setTheme('dark');setMode('mono');select(palettes.find(p=>p.id==='product-iris'))}")
            page.reload(wait_until='domcontentloaded'); page.locator('#v22Hero').wait_for(state='attached')
            assert page.evaluate('()=>[lang,theme,mode,active.id]')==['en','dark','mono','product-iris']
            assert page.locator('html').get_attribute('data-type')=='grotesk'
            assert page.locator('html').get_attribute('data-fa-type')=='compact'
        assert not errors,errors
        print('PASS: document load, palette count, five hero variants, both typography settings, theme/palette navigation, 12 viewport/language reflow checks; no JS errors.')
        print('Reload persistence: '+('SKIPPED (offline injection)' if os.environ.get('INJECT_HTML')=='1' else 'PASS'))
        browser.close()
finally: server.shutdown()
