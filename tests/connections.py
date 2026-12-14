"""Cross-system regression: shared palette, locale, artwork, identity and studio contracts.
HTTP by default; INJECT_HTML=1 is an explicit offline fallback.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, os, struct
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        opts = {'headless': True, 'args': ['--no-sandbox']}
        if os.environ.get('CHROMIUM_PATH'): opts['executable_path'] = os.environ['CHROMIUM_PATH']
        browser = p.chromium.launch(**opts)
        page = browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce', accept_downloads=True)
        errors = []
        page.set_default_timeout(6000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://fonts.googleapis.com/**', lambda r:r.abort())
        page.route('https://fonts.gstatic.com/**', lambda r:r.abort())
        injected = os.environ.get('INJECT_HTML') == '1'
        if injected: page.set_content((root/'index.html').read_text(), wait_until='domcontentloaded')
        else: page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='domcontentloaded')
        el = page.locator
        el('#v22Hero').wait_for(state='attached')
        # Migrated chains must be registered exactly once and in the original order.
        assert page.evaluate("()=>Array.from(afterHooks.get('refresh').keys())")==['brand-contrast','process-and-comparison','gallery-cta-contrast','presence-panel']
        assert page.evaluate("()=>Array.from(afterHooks.get('renderStage').keys())")==['process-map','stage-evidence']
        assert page.evaluate("()=>Array.from(afterHooks.get('setLanguage').keys())")==["case-direction","identity-sync","chapter-label-cleanup","chapter-navigation","type-preview"]
        assert page.evaluate("()=>Array.from(afterHooks.get('v14ApplyIdentity').keys())")==["signature-title","diffraction-title","continuity-title","hero-title","type-and-title"]
        assert page.evaluate("()=>Array.from(afterHooks.get('v13RenderComparison').keys())")==["comparison-wordmarks"]
        # One combined configuration, deliberately spanning separate modules.
        el('#studioBtn').click()
        page.evaluate("()=>select(palettes.find(p=>p.id==='product-iris'))")
        el('#dark').click()
        el('#monoMode').click()
        el('[data-tone=quiet]').click()
        quiet = page.evaluate("applied['--presence-surface']")
        el('[data-tone=bold]').click()
        expect(el('html')).to_have_attribute('data-presence', 'bold')
        assert page.evaluate("applied['--presence-surface']") != quiet
        assert page.evaluate("""()=>Object.entries(applied).every(([k,v])=>
            document.documentElement.style.getPropertyValue(k)===v)""")
        assert page.evaluate("""()=>document.documentElement.style.getPropertyValue('--v12-on-brand')
            ===(ratio(applied['--brand'],'#FFFFFF')>=ratio(applied['--brand'],'#000000')?'#FFFFFF':'#000000')""")
        assert page.evaluate("""()=>document.documentElement.style.getPropertyValue('--v18-art-button')
            ===best(applied['--art-accent'])""")
        expect(el('#v23ToneNote')).to_contain_text('Strong tinted')
        el('#v23EnType').select_option('grotesk')
        el('#v23FaType').select_option('editorial')
        el('#v22Hero').select_option('diffraction')
        expect(el('#home')).to_have_attribute('data-hero','diffraction')
        page.wait_for_function("()=>signalMap!==null && signalImage.complete")
        el('#v14IdentityBtn').click()
        el('#v14First').fill('Link')
        el('#v14Second').fill('Studio')
        el('#v14IdApply').click()
        expect(el('header .logo')).to_have_attribute('aria-label','LinkStudio')
        expect(el('footer .logo')).to_have_attribute('aria-label','LinkStudio')
        assert 'LinkStudio' in page.title()
        page.evaluate("()=>setLanguage('fa')")
        expect(el('html')).to_have_attribute('dir','rtl')
        expect(el('html')).to_have_attribute('data-fa-type','editorial')
        expect(el('#v23TypeSample')).to_have_attribute('dir','rtl')
        expect(el('#home [data-t=hero1]')).to_have_text('دیده شوید.')
        expect(el('#services .v21-register-name')).to_have_text('تخصص‌ها')
        el('#closePanel').click()
        # The original site keeps explanatory artwork and removes the redundant
        # contact motif. Reduced motion shows the complete progress sequence.
        expect(el('#contact .v20-close-motif')).to_have_count(0)
        expect(el('.v21-transition .v21-sequence')).to_have_count(2)
        expect(el('.v21-sequence .v21-node')).to_have_count(8)
        expect(el('.v21-transition-b rect[fill="url(#v21dots)"]')).to_have_count(1)
        assert page.evaluate("()=>[...document.querySelectorAll('.v21-node-fill')].every(e=>getComputedStyle(e).opacity==='1')")
        assert el('#home h1').evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")<=64
        assert el('#contact h2').evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")<=60
        page.emulate_media(reduced_motion='no-preference')
        page.evaluate("()=>window.scrollTo({top:0,behavior:'instant'})")
        page.wait_for_function("()=>Number(document.querySelector('.v21-transition-a').style.getPropertyValue('--v21-motion'))===0")
        assert el('.v21-transition-a .v21-node-fill').last.evaluate("e=>Number(getComputedStyle(e).opacity)") == 0
        page.evaluate("()=>{const r=document.querySelector('.v21-transition-a').getBoundingClientRect();window.scrollTo({top:scrollY+r.top-innerHeight*.65,behavior:'instant'})}")
        page.wait_for_function("()=>{const v=Number(document.querySelector('.v21-transition-a').style.getPropertyValue('--v21-motion'));return v>0&&v<1}")
        page.evaluate("()=>{const r=document.querySelector('.v21-transition-a').getBoundingClientRect();window.scrollTo({top:scrollY+r.top-innerHeight*.1,behavior:'instant'})}")
        page.wait_for_function("()=>Number(document.querySelector('.v21-transition-a').style.getPropertyValue('--v21-motion'))===1")
        assert el('.v21-transition-a .v21-node-fill').last.evaluate("e=>Number(getComputedStyle(e).opacity)") == 1
        page.emulate_media(reduced_motion='reduce')
        el('#approach .process-step').nth(2).click()
        expect(el('#v19StageIndex')).to_have_text('STAGE / 03')
        expect(el('#v19EvidenceA')).to_have_text(page.evaluate("fa.v19Stage3a"))
        page.wait_for_function("()=>v13Maps[2]!==null && document.querySelector('#v13StageNo').textContent==='03'")
        page.evaluate("()=>setLanguage('en')")
        expect(el('#v19EvidenceA')).to_have_text(page.evaluate("en.v19Stage3a"))
        expect(el('#v23TypeSample')).to_have_attribute('dir','ltr')
        expect(el('html')).to_have_attribute('data-type','grotesk')
        el('#studioBtn').click()
        el('#v13CompareBtn').click()
        expect(el('#v13Compare')).to_be_visible()
        expect(el('.v13-mini').first).to_have_attribute('data-hero','diffraction')
        expect(el('.v13-mini-head strong').first).to_have_attribute('aria-label','LinkStudio')
        el('#v13Select1').select_option('product-ember')
        el('#v13Theme1').select_option('light')
        assert page.evaluate('()=>[active.id,theme,mode]')==['product-iris','dark','mono']
        assert page.evaluate("""()=>document.querySelectorAll('.v13-mini')[1].style.getPropertyValue('--bg')
            ===tokens(palettes.find(p=>p.id==='product-ember'),'light','mono')['--bg']""")
        page.keyboard.press('Escape')
        el('#v14BoardBtn').click()
        expect(el('#v14Board')).to_be_visible()
        with page.expect_download() as info:
            el('#v14ExportBoard').click()
        png=Path(info.value.path()).read_bytes()
        assert png[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',png[16:24])==(1600,1000)
        page.keyboard.press('Escape')
        if not injected:
            page.reload(wait_until='domcontentloaded')
            el('#v22Hero').wait_for(state='attached')
            assert page.evaluate('()=>[active.id,theme,mode,lang,v14Tone,v14Identity.first]')==['product-iris','dark','mono','en','bold','Link']
            expect(el('#home')).to_have_attribute('data-hero','diffraction')
            expect(el('html')).to_have_attribute('data-type','grotesk')
            expect(el('html')).to_have_attribute('data-fa-type','editorial')
            expect(el('html')).to_have_attribute('data-presence','bold')
        assert not errors, errors
        print('PASS: connected palette/theme/mode/presence, contrast hooks, EN/FA typography and chapter/process labels, hero/map/compare, identity/board and combined reload.')
        browser.close()
finally: server.shutdown()
