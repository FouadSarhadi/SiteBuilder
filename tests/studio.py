"""Regression smoke for existing studio flows; no changes to active source.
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
        page.evaluate("()=>setLanguage('en')")
        el('#studioBtn').click()
        # The toolbox moves only by its grip; keyboard moves do not change palette.
        expect(el('#dock')).to_have_count(0)
        expect(el('#panel #share')).to_be_visible()
        grip=el('#panelGrip')
        active_before=page.evaluate('active.id')
        initial_pos=el('#panel').bounding_box()
        grip.focus(); grip.press('ArrowLeft')
        assert el('#panel').bounding_box()['x']<initial_pos['x']
        assert page.evaluate('active.id')==active_before
        grip.press('Home')
        assert el('#panel').evaluate("e=>e.style.left")=='' 
        b=grip.bounding_box(); page.mouse.move(b['x']+30,b['y']+12); page.mouse.down()
        page.mouse.move(b['x']-140,b['y']+42,steps=12); page.mouse.up()
        assert el('#panel').bounding_box()['x']<initial_pos['x']-50
        grip.press('Home')
        # A long toolbox is scrollable and stays inside the viewport after resize.
        grip.press('ArrowLeft')
        page.set_viewport_size({'width':390,'height':844})
        page.wait_for_function("()=>{const r=document.getElementById('panel').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}")
        page.set_viewport_size({'width':1440,'height':900})
        grip.focus();grip.press('Home')
        if not injected:
            icon=el('link[rel=icon]').get_attribute('href')
            response=page.request.get(f'http://127.0.0.1:{server.server_port}/'+icon)
            assert response.ok and '<svg' in response.text()
        el('#all').click(); expect(el('#library')).to_be_visible()
        expect(el('#library .dhead #export')).to_be_visible()
        expect(el('#library .dhead #import')).to_be_visible()
        expect(el('#library #share')).to_have_count(0)
        sample=page.evaluate('PRESETS[0].colors[2]')
        el('#search').fill(sample[1:].lower()); assert el('#paletteGrid .tile').count()>0
        el('#search').fill(sample.upper()); assert el('#paletteGrid .tile').count()>0
        el('#search').fill('')
        el('#collection').select_option('Product'); expect(el('#paletteGrid .tile')).to_have_count(12)
        el('#collection').select_option(''); el('#add').click(); expect(el('#editor')).to_be_visible()
        el('#editName').fill('CI Sample Palette'); el('#editorForm button[type=submit]').click()
        expect(el('#editor')).not_to_be_visible(); expect(el('#library')).not_to_be_visible()
        custom_id = page.evaluate('active.id'); assert custom_id.startswith('custom-')
        assert page.evaluate('active.name') == 'CI Sample Palette'
        el('#favorite').click(); assert page.evaluate('(id)=>favorites.has(id)',custom_id)
        el('#edit').click(); el('#editName').fill('CI Edited Palette'); el('#hex2').fill('#AABBCC'); el('#editorForm button[type=submit]').click()
        assert page.evaluate('active.name') == 'CI Edited Palette' and page.evaluate('active.id') == custom_id
        saved_palette=page.evaluate('JSON.stringify(active)')
        el('#edit').click()
        el('#defaultPalette').click()
        expect(el('#editName')).to_have_value('CI Sample Palette')
        assert el('#hex2').input_value()==page.evaluate('active.baseline.colors[2]')
        el('#editor [data-close=editor]').last.click()
        expect(el('#editor')).not_to_be_visible()
        assert page.evaluate('JSON.stringify(active)')==saved_palette
        el('#edit').click()
        el('#defaultPalette').click()
        el('#editorForm button[type=submit]').click()
        assert page.evaluate('active.name')=='CI Sample Palette'
        assert page.evaluate('active.colors.join()===active.baseline.colors.join()')
        el('#edit').click(); el('#editName').fill('CI Edited Palette'); el('#editorForm button[type=submit]').click()
        el('#all').click(); el('#collection').select_option('Custom'); expect(el('#paletteGrid .tile')).to_have_count(1)
        with page.expect_download() as info: el('#export').click()
        export = json.loads(Path(info.value.path()).read_text()); assert any(p['name']=='CI Edited Palette' for p in export['palettes'])
        imported = [{'name':'CI Import Palette','family':'Neutral','colors':['#17202A','#F4F4F4','#AA3300','#778899','#FFFFFF']}]
        el('#importFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(imported).encode()})
        expect(el('#paletteGrid .tile')).to_have_count(2)
        el('#importFile').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'not json'})
        page.wait_for_function("()=>document.getElementById('toast').textContent.includes('Import failed')")
        expect(el('#importFeedback')).to_contain_text('Wrong JSON format')
        assert page.evaluate('customs.length')==2
        el('#importFile').set_input_files({'name':'mixed.json','mimeType':'application/json','buffer':json.dumps([{'name':'Must not import','family':'Neutral','colors':['#111111','#222222','#333333','#444444','#555555']},{'name':'Invalid','colors':[]}]).encode()})
        expect(el('#importFeedback')).to_contain_text('Wrong JSON format')
        assert page.evaluate('customs.length')==2
        expect(el('#toast')).to_be_visible()
        assert el('#toast').evaluate("e=>e.parentElement.id==='library'&&e.matches(':popover-open')")
        assert page.evaluate('customs.length') == 2
        page.keyboard.press('Escape'); expect(el('#library')).not_to_be_visible()
        el('#contrast').click(); expect(el('#report')).to_be_visible(); assert el('#reportRows tr').count()>0
        page.keyboard.press('Escape'); expect(el('#report')).not_to_be_visible()
        el('#v13CompareBtn').click(); expect(el('#v13Compare')).to_be_visible()
        el('#v13Select0').select_option('product-ember'); el('#v13Select1').select_option('product-iris')
        el('#v13Swap').click(); expect(el('#v13Select0')).to_have_value('product-iris'); expect(el('#v13Select1')).to_have_value('product-ember')
        initial=page.evaluate('()=>[active.id,theme,mode,v14Tone]')
        el('#v13Theme0').select_option('dark'); el('#v13Mode0').select_option('mono'); el('#v13Tone0').select_option('quiet')
        el('#v13Theme1').select_option('light'); el('#v13Mode1').select_option('full'); el('#v13Tone1').select_option('bold')
        el('#v13Select0').select_option('product-iris'); el('#v13Select1').select_option('product-iris')
        expect(el('.v13-mini').first).to_have_attribute('data-theme','dark')
        expect(el('.v13-mini').last).to_have_attribute('data-theme','light')
        assert page.evaluate('()=>[active.id,theme,mode,v14Tone]')==initial
        el('#v13Swap').click()
        expect(el('#v13Theme0')).to_have_value('light')
        expect(el('#v13Mode0')).to_have_value('full')
        expect(el('#v13Tone0')).to_have_value('bold')
        expect(el('#v13Theme1')).to_have_value('dark')
        expect(el('#v13Tone1')).to_have_value('quiet')
        assert page.evaluate('()=>[active.id,theme,mode,v14Tone]')==initial
        page.keyboard.press('Escape'); expect(el('#v13Compare')).not_to_be_visible()
        assert page.evaluate('()=>[active.id,theme,mode,v14Tone]')==initial
        el('#v13CompareBtn').click()
        el('#v13Select1').select_option('product-iris')
        el('#v13Theme1').select_option('dark');el('#v13Mode1').select_option('mono');el('#v13Tone1').select_option('quiet')
        el('.v13-compare-apply').last.click()
        expect(el('#v13Compare')).not_to_be_visible()
        assert page.evaluate('()=>[active.id,theme,mode,v14Tone]')==['product-iris','dark','mono','quiet']
        page.evaluate("id=>{setTheme('light');setMode('full');v14SetTone('balanced');select(palettes.find(p=>p.id===id))}",custom_id)
        el('#v14IdentityBtn').click(); el('#v14First').fill('Test'); el('#v14Second').fill('Studio'); el('#v14IdApply').click()
        expect(el('#v14Identity')).not_to_be_visible(); assert page.evaluate('v14Identity.first')=='Test'
        el('#v14BoardBtn').click(); expect(el('#v14Board')).to_be_visible(); el('#v14BoardDark').click()
        with page.expect_download() as info: el('#v14ExportBoard').click()
        png=Path(info.value.path()).read_bytes(); assert png[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',png[16:24])==(1600,1000)
        page.keyboard.press('Escape'); expect(el('#v14Board')).not_to_be_visible()
        if not injected:
            page.reload(wait_until='domcontentloaded'); el('#v22Hero').wait_for(state='attached')
            assert page.evaluate('customs.length') == 2 and page.evaluate('active.id') == custom_id
            assert page.evaluate('(id)=>favorites.has(id)',custom_id) and page.evaluate('v14Identity.first')=='Test'
            el('#studioBtn').click()
        el('#edit').click(); page.once('dialog',lambda d:d.accept()); el('#deletePalette').click()
        assert page.evaluate('(id)=>!customs.some(p=>p.id===id)&&!favorites.has(id)',custom_id)
        el('#closePanel').click()
        el('#v12-tab-0').focus(); page.keyboard.press('ArrowRight'); expect(el('#v12-tab-1')).to_have_attribute('aria-selected','true')
        page.evaluate("()=>setLanguage('fa')"); el('#v12-tab-1').focus(); page.keyboard.press('ArrowRight'); expect(el('#v12-tab-0')).to_have_attribute('aria-selected','true')
        el('#approach button').nth(2).click(); expect(el('#approach button').nth(2)).to_have_attribute('aria-pressed','true')
        # Interlude follows each Persian typography choice and direction.
        for value,family in [('modern','Vazirmatn'),('editorial','Amiri'),('compact','Tahoma')]:
            page.evaluate("v=>{const s=document.getElementById('v23FaType');s.value=v;s.dispatchEvent(new Event('change'))}",value)
            assert family in el('.v12-interlude-title').evaluate("e=>getComputedStyle(e).fontFamily")
        case=el('#work .v13-case-link').first
        expect(case.locator('span').last).to_have_text('↖')
        case.click(); expect(el('#v13Case')).to_be_visible()
        expect(el('#v13CasePrev')).to_have_text('→')
        expect(el('#v13CaseNext')).to_have_text('←')
        el('#v13CaseNext').click()
        page.keyboard.press('Escape'); expect(el('#v13Case')).not_to_be_visible(); expect(case).to_be_focused()
        page.evaluate("()=>setLanguage('en')")
        expect(case.locator('span').last).to_have_text('↗')
        expect(el('#v13CasePrev')).to_have_text('←')
        expect(el('#v13CaseNext')).to_have_text('→')
        page.evaluate("()=>setLanguage('fa')")
        # The dialog's close handler restores the live artwork asynchronously.
        expect(el('#work .project-art')).to_have_count(3)
        page.set_viewport_size({'width':390,'height':844}); el('#mobileNav').click(); expect(el('#mobileNav')).to_have_attribute('aria-expanded','true')
        page.keyboard.press('Escape'); expect(el('#mobileNav')).to_have_attribute('aria-expanded','false')
        # v12 moves the original form into the visible inline project brief.
        expect(el('#contact #enquiryForm')).to_be_visible()
        el('#enquiryForm [name=name]').fill('Demo Test'); el('#enquiryForm [name=email]').fill('demo@example.invalid'); el('#enquiryForm [name=message]').fill('Local demo only.')
        el('#enquiryForm button[type=submit]').click(); expect(el('#enquiryResult')).to_be_visible()
        assert not errors, errors
        print('PASS: palette library/filter/CRUD/favorite, JSON import/export/rejection, contrast dialog, non-mutating compare, identity/PNG board, EN/FA service keyboard, process, case focus return, mobile Escape, demo form.')
        print('Custom/identity persistence: '+('SKIPPED (offline injection)' if injected else 'PASS'))
        browser.close()
finally: server.shutdown()
