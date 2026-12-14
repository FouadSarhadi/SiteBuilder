"""Representative offline browser captures: no origin persistence or external font verification."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=Path(os.environ.get('P0_OUTPUT',root/'test-results'/'p0')); out.mkdir(parents=True,exist_ok=True)
cases=[(1440,'fa','light','product-ember'),(1440,'en','light','product-ember'),(1440,'en','dark','product-citron'),(1440,'fa','dark','product-iris'),(390,'fa','light','product-ember'),(390,'en','dark','product-mono'),(768,'fa','dark','product-mono'),(320,'en','light','product-citron')]
report=[]
with sync_playwright() as p:
 opts={'headless':True,'args':['--no-sandbox']}
 if os.environ.get('CHROMIUM_PATH'): opts['executable_path']=os.environ['CHROMIUM_PATH']
 browser=p.chromium.launch(**opts)
 for w,lang,theme,palette in cases:
  page=browser.new_page(viewport={'width':w,'height':900},reduced_motion='reduce',device_scale_factor=1)
  errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://fonts.googleapis.com/**',lambda r:r.abort()); page.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  page.set_content((root/'index.html').read_text(),wait_until='domcontentloaded',timeout=15000)
  page.locator('#v22Hero').wait_for(state='attached')
  page.evaluate('([l,t,id])=>{setLanguage(l);setTheme(t);select(palettes.find(p=>p.id===id));}',[lang,theme,palette]); page.wait_for_timeout(250)
  item=page.evaluate('''()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,sections:['home','services','work','studio','approach','pricing','insights','contact'].map(id=>{let e=document.getElementById(id);return {id,top:Math.round(e.getBoundingClientRect().top+scrollY),height:Math.round(e.getBoundingClientRect().height),heading:e.querySelector('h1,h2')?.textContent.trim(),controls:e.querySelectorAll('button,a,input,select,textarea').length}}),fontFaces:[...document.fonts].map(f=>({family:f.family,status:f.status})),unlabelledButtons:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.title).map(e=>e.id||e.className)})''')
  name=f'{w}-{lang}-{theme}-{palette}';item.update(case=name,errors=errors)
  page.screenshot(path=str(out/f'{name}-hero.png'),animations='disabled');
  if w in (390,1440) and palette=='product-ember':page.screenshot(path=str(out/f'{name}-full.png'),full_page=True,animations='disabled')
  report.append(item); print(name,'height',item['height'],'overflow',item['scrollWidth']-w,'errors',errors,flush=True);page.close()
 browser.close()
(out/'metrics.json').write_text(json.dumps({'injection':True,'cases':report},ensure_ascii=False,indent=2))
