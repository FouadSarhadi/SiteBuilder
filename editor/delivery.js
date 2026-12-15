'use strict';
// Delivery is a clean, single-language, offline snapshot of the real composer.
// Only active page markup, chosen fonts and derived responsive fields are shipped.
const WPDelivery=(()=>{
 const sources=['../wireframes/master/master.css','../wireframes/compose/composition.css','../wireframes/compose/styled.css'];
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const css=async()=>Promise.all(sources.map(async path=>{
  const r=await fetch(path,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Required delivery stylesheet unavailable: '+path);
  const text=await r.text();if(/@import\b|url\s*\(|<\/style/i.test(text))throw Error('Delivery stylesheet contains an unresolved external dependency.');return text
 }));
 // A narrowly scoped export runtime: no storage, network, editor state, or
 // dynamic evaluation. The data consists solely of active responsive settings
 // and the selected-language public process descriptions.
 function run(config,applyOffset,preparePositions,restoreOrigins,targetFrame){
  const $=id=>document.getElementById(id),mq=matchMedia('(max-width:700px)');
  function responsive(){
   const b=mq.matches?'mobile':'desktop';
   for(const el of document.querySelectorAll('[data-wp-group]')){
    const v=config.groups[el.dataset.wpGroup]?.[b]||{};
    if(v.mode)el.dataset.wpLayout=v.mode;else delete el.dataset.wpLayout;
    for(const [field,attr] of Object.entries({gap:'gap',padding:'padding',align:'align',justify:'justify',textAlign:'text-align',maxWidth:'max-width',columns:'columns'})){
     const value=v[field],marker='data-wp-'+attr,prop='--wp-'+attr;
     if(value===undefined){el.removeAttribute(marker);el.style.removeProperty(prop)}
     else{el.setAttribute(marker,value);el.style.setProperty(prop,field==='gap'||field==='padding'?value+'px':field==='maxWidth'?value+'%':value)}
    }
   }
   for(const el of document.querySelectorAll('[data-wp-component]')){
    const widths=config.widths[el.dataset.wpComponent];if(!widths)continue;
    const value=widths[b];el.style.width=value===null?'':value+'%';el.style.maxWidth=value===null?'':'100%'
   }
   const positions=[...document.querySelectorAll('[data-wp-component]')].map(el=>[el,config.offsets[el.dataset.wpComponent]?.[b]]).filter(([el,value])=>value||el.hasAttribute('data-wp-offset'));preparePositions(document,positions,restoreOrigins,targetFrame);for(const [el,value] of positions)if(value)applyOffset(el,value)
  }
  responsive();let resizeFrame=0;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(responsive)},{passive:true});document.fonts.ready.then(responsive);
  const menu=$('menu'),nav=$('navigation');
  if(menu&&nav){
   const close=(focus=false)=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');if(focus)menu.focus()};
   menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
   nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))close(true)});
   mq.addEventListener('change',e=>{if(!e.matches)close()});close()
  }
  const tabs=[...document.querySelectorAll('[data-step]')];
  if(tabs.length===4&&$('stage-name')&&$('stage-text')&&$('stage-panel')){
   function step(i,focus=false){tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1});$('stage-name').textContent=config.stages[i][0];$('stage-text').textContent=config.stages[i][1];$('stage-panel').setAttribute('aria-labelledby',tabs[i].id);if(focus)tabs[i].focus()}
   tabs.forEach((t,i)=>{t.addEventListener('click',()=>step(i));t.addEventListener('keydown',e=>{let n=i,dir=document.documentElement.dir==='rtl'?-1:1;if(e.key==='ArrowRight')n=(i+dir+4)%4;else if(e.key==='ArrowLeft')n=(i-dir+4)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;else return;e.preventDefault();step(n,true)})});
   step(Math.max(0,tabs.findIndex(t=>t.getAttribute('aria-selected')==='true')))
  }
  const services=[...document.querySelectorAll('#services .service-grid > .service')],choices=[...document.querySelectorAll('#services .showcase-button')];
  if(choices.length===services.length&&choices.length){
   function select(i){services.forEach((el,j)=>el.hidden=j!==i);choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))}
   choices.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true')))
  }
  const cases=[...document.querySelectorAll('#work .case-choice')],name=document.querySelector('#work .case-preview strong');
  if(name&&cases.length){function select(i){cases.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));name.textContent=cases[i].textContent}cases.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(Math.max(0,cases.findIndex(b=>b.getAttribute('aria-pressed')==='true')))}
  document.documentElement.dataset.deliveryReady='true';
  // Only the local preview supplies this fragment; standalone files need no parent.
  const previewKey=location.hash.match(/^#wp-delivery-preview=([a-f0-9-]{36})$/)?.[1];
  if(previewKey&&parent!==window)parent.postMessage({type:'wp-delivery-ready',key:previewKey},'*')
 }
 function fontCSS(s,lang){
  const aliases=new Map();for(const r of ['heading','body']){const g=WPFonts.normalFamily(s,s.typography[lang][r+'Family']);if(g)aliases.set(g.alias,g)}
  return [...aliases.values()].flatMap(g=>g.faces.map(f=>'@font-face{font-family:"'+g.alias+'";src:url(data:font/'+f.format+';base64,'+f.data+') format("'+({ttf:'truetype',otf:'opentype',woff:'woff'}[f.format])+'");font-style:'+f.style+';font-weight:'+f.min+(f.max===f.min?'':' '+f.max)+';font-display:swap}')).join('\n')
 }
 const extraCSS=String.raw`
.wp-wordmark{display:inline-flex!important;align-items:center;gap:.22em;max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;letter-spacing:normal!important}.wp-wordmark .wp-brand-mark{flex:none;color:var(--style-action)}.wp-wordmark .wp-brand-mark img{width:1.2em;height:1.2em;object-fit:contain;display:block}.wp-wordmark .wp-brand-name{min-width:0}.wp-wordmark .wp-brand-name b{color:var(--style-action);font-weight:inherit}
[data-wp-body-weight] :is(.site-header,main.shell,.site-footer),[data-wp-body-weight] :is(.site-header,main.shell,.site-footer) :is(p,li,blockquote){font-weight:var(--wp-body-weight)!important}
[data-wp-group]{--wp-columns:initial}[data-wp-layout=stack]{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important}[data-wp-layout=row]{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important}[data-wp-layout=grid]{display:grid!important;grid-template-columns:repeat(var(--wp-columns,2),minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-flow:row!important}
@media(max-width:700px){[data-wp-layout=grid]{grid-template-columns:repeat(var(--wp-columns,1),minmax(0,1fr))!important}}
[data-wp-layout]{min-width:0!important}[data-wp-layout] > :not([hidden]){min-width:0!important;max-width:100%!important;overflow-wrap:anywhere}[data-wp-layout=row] > :not([hidden]){flex:0 1 auto!important}[data-wp-layout=grid] > :not([hidden]){grid-column:auto!important;grid-row:auto!important}
[data-wp-gap]{gap:var(--wp-gap)!important}[data-wp-padding]{padding:var(--wp-padding)!important}[data-wp-align]{align-items:var(--wp-align)!important}[data-wp-justify]{justify-content:var(--wp-justify)!important}[data-wp-text-align]{text-align:var(--wp-text-align)!important}[data-wp-max-width]{max-inline-size:var(--wp-max-width)!important;min-inline-size:0!important}
[data-wp-layout=stack] > [data-wp-component],[data-wp-layout=grid] > [data-wp-component]{align-self:auto!important}
.wp-art-specimen{max-width:100%;overflow:hidden;min-height:0!important;flex:1;align-content:center;display:grid;place-items:center;width:100%;color:inherit}.wp-art-image{display:block;width:100%;height:auto;max-height:100%;object-fit:contain;min-width:0}.wp-study{display:grid;place-items:center;width:100%;min-width:0;overflow:hidden}.wp-study-svg{display:block;width:100%;height:auto;max-height:100%;stroke:none!important}.wp-art-specimen svg{width:100%;height:auto;max-height:100%;min-width:0}
[hidden]{display:none!important}
`;
 async function build(doc,state,lang,title){
  const styles=await css(),out=document.implementation.createHTMLDocument(title);
  out.documentElement.lang=lang;out.documentElement.dir=lang==='fa'?'rtl':'ltr';
  out.body.replaceWith(out.importNode(doc.body,true));WPSpatial.restore(out);const body=out.body;body.id='top';
  body.classList.remove('editor-frame','wp-editing','embedded','isolated');body.classList.add('hide-notes');
  body.querySelectorAll('.review,.style-tools,.annotation,.composition-note,.wp-editor-toolbar,.wp-resize,.wp-align-guide,.wp-frame-drop,.composition-language,[data-copy="studioAccess"],script,link,meta,iframe,object,embed,base,template').forEach(el=>el.remove());
  for(const el of body.querySelectorAll('[data-region]'))if(state.removed.includes(el.dataset.region))el.remove();
  for(const el of body.querySelectorAll('[data-wp-component]'))if(state.components[el.dataset.wpComponent]?.removed)el.remove();
  const config={groups:{},widths:{},offsets:{},stages:body.querySelectorAll('[data-step]').length===4&&body.querySelector('#stage-panel')?WPContent.stages[lang]:[]};
  for(const el of body.querySelectorAll('[data-wp-group]')){
   const id=el.dataset.wpGroup;if(!WPModel.isGroup(id))continue;
   config.groups[id]={desktop:WPModel.groupLayout(state,id,1440),mobile:WPModel.groupLayout(state,id,390)}
  }
  for(const el of body.querySelectorAll('[data-wp-component]')){
   const key=el.dataset.wpComponent;if(WPModel.canPosition(state,key)){const desktop=WPModel.offset(state,key,1440),mobile=WPModel.offset(state,key,390);if(desktop||mobile)config.offsets[key]={desktop,mobile}}if(!WPModel.isMedia(key))continue;
   const c=state.components[key]||{},width=w=>WPModel.canSize(state,key)&&(WPModel.widthScope(state,key,w)!=='all'||Number.isFinite(c.width))?WPModel.mediaWidth(state,key,w):null;
   config.widths[key]={desktop:width(1440),mobile:width(390)}
  }
  for(const el of body.querySelectorAll('*')){
   el.classList.remove('wp-selection','wp-drop','wp-library-target','wp-library-over');
   for(const attr of [...el.attributes])if(/^on/i.test(attr.name)||['contenteditable','draggable','data-en','data-fa','data-wp-asset','data-wp-identity','data-label'].includes(attr.name))el.removeAttribute(attr.name);
   if(el.tagName==='IMG'&&!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(el.getAttribute('src')||''))throw Error('An image is not available as a local asset.');
   if(el.hasAttribute('srcset'))el.removeAttribute('srcset');
  }
  for(const a of body.querySelectorAll('a')){
   const href=a.getAttribute('href')||'',id=href.slice(1);
   if(!href.startsWith('#')||!out.getElementById(id)){
    if(a.classList.contains('wordmark'))a.href='#top';else a.remove()
   }
  }
  // Update duplicate variant choice labels from the actual edited titles.
  for(const [buttons,items] of [['#services .showcase-button','#services .service-grid > .service'],['#work .case-choice','#work .case-collection > article'],['#work .case-choice','#work .case-collection > .feature-copy']]){
   const list=[...body.querySelectorAll(buttons)],rows=[...body.querySelectorAll(items)];
   if(list.length&&list.length===rows.length)list.forEach((b,i)=>{const h=rows[i].querySelector('h3:not(.showcase-button h3):not(.case-choice h3)');if(h)b.textContent=h.textContent})
  }
  for(const b of body.querySelectorAll('#work .case-choice')){const h=b.parentElement.querySelector(':scope > h3');if(h)b.textContent=h.textContent}
  body.querySelector('.stages')?.setAttribute('aria-label',lang==='fa'?'مراحل پروژه':'Project stages');
  // CSP is deliberately offline-only, including the single trusted runtime.
  const runtime='('+run.toString()+')('+JSON.stringify(config).replace(/</g,'\\u003c')+','+WPSpatial.apply.toString()+','+WPSpatial.prepare.toString()+','+WPSpatial.restore.toString()+','+WPSpatial.targetFrame.toString()+');';
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(runtime));
  const hash=btoa(String.fromCharCode(...new Uint8Array(digest)));
  const meta=(attrs)=>{const el=out.createElement('meta');for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el};
  const policy=meta({'http-equiv':'Content-Security-Policy',content:"default-src 'none'; script-src 'sha256-"+hash+"'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; connect-src 'none'"});
  out.head.prepend(meta({charset:'utf-8'}),policy,meta({name:'viewport',content:'width=device-width, initial-scale=1'}));
  const style=out.createElement('style');style.textContent=styles.join('\n')+'\n'+extraCSS+'\n'+WPSpatial.css+'\n'+fontCSS(state,lang);out.head.append(style);
  const script=out.createElement('script');script.textContent=runtime;body.append(script);
  return '<!doctype html>\n'+out.documentElement.outerHTML
 }
 function init(api){
  const $=id=>document.getElementById(id),dialog=$('delivery-dialog'),preview=$('delivery-preview'),view=$('delivery-view'),stage=$('delivery-stage');
  let serial=0,url=null,source=null,record=null,rendering=false,previewKey=null,previewTimer=null;
  const message=(text,bad=false)=>{$('delivery-status').textContent=text;$('delivery-status').classList.toggle('project-error',bad)};
  function cleanup(){if(source){source.canvas.dispose();source.host.remove();source=null}}
  function release(){clearTimeout(previewTimer);previewTimer=null;previewKey=null;preview.removeAttribute('src');if(url)URL.revokeObjectURL(url);url=null;$('delivery-download').disabled=true}
  window.addEventListener('message',e=>{
   if(!dialog.open||!rendering||!previewKey||e.source!==preview.contentWindow||e.origin!=='null'||e.data?.type!=='wp-delivery-ready'||e.data.key!==previewKey)return;
   clearTimeout(previewTimer);previewTimer=null;previewKey=null;rendering=false;$('delivery-download').disabled=false;message('Ready. One language, local assets embedded; built-in web fonts use offline fallbacks.');fit()
  });
  function fit(){
   const available=Math.max(120,view.clientWidth-16),w=$('delivery-width').value==='fit'?available:Number($('delivery-width').value),scale=Math.min(1,available/w),h=Math.max(240,view.clientHeight-16);
   stage.style.width=Math.floor(w*scale)+'px';stage.style.height=h+'px';preview.style.width=w+'px';preview.style.height=Math.ceil(h/scale)+'px';preview.style.transform='scale('+scale+')'
  }
  const observer=new ResizeObserver(()=>{if(dialog.open)fit()});observer.observe(view);
  async function render(){
   const token=++serial;cleanup();release();if(!record)return;rendering=true;$('delivery-retry').hidden=true;message('Preparing clean website…');
   const lang=$('delivery-language').value,state=record.draft;
   const host=document.createElement('div'),frame=document.createElement('iframe'),inner=document.createElement('div');host.className='delivery-source';frame.title='Temporary local render';frame.tabIndex=-1;host.setAttribute('aria-hidden','true');host.append(inner);inner.append(frame);document.body.append(host);
   const fail=e=>{if(token!==serial)return;cleanup();release();rendering=false;$('delivery-retry').hidden=false;message(e.message||String(e),true)};
   const canvas=WPCanvas.create(frame,inner,host,{loading(){},key(){},error:fail,ready:async()=>{
    try{
     const doc=frame.contentDocument;const start=Date.now();
     while(doc.documentElement.dataset.wpFontsReady==='loading'&&Date.now()-start<12000){await sleep(60);if(token!==serial)return}
     if(doc.documentElement.dataset.wpFontsReady!=='true')throw Error('Local fonts could not be prepared. Check the font library before exporting.');
     const html=await build(doc,state,lang,record.name);
     if(token!==serial||!dialog.open)return;
     cleanup();url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));previewKey=crypto.randomUUID();
     previewTimer=setTimeout(()=>fail(Error('The delivered preview did not initialize. Retry to prepare a fresh preview.')),15000);
     preview.src=url+'#wp-delivery-preview='+previewKey;fit()
    }catch(e){fail(e)}
   }},{readOnly:true});source={host,canvas};canvas.setViewport('1440');canvas.render(state,lang,true)
  }
  $('delivery-button').onclick=()=>{record={name:api.name(),draft:WPModel.clone(api.state())};$('delivery-language').value=api.language();$('delivery-width').value='fit';dialog.showModal();fit();render()};
  $('delivery-language').onchange=render;$('delivery-width').onchange=fit;$('delivery-retry').onclick=render;
  $('delivery-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(dialog.open)return;serial++;cleanup();release();record=null;rendering=false;$('delivery-button').focus()});
  $('delivery-download').onclick=()=>{if(!url||rendering||!record)return;const a=document.createElement('a');a.href=url;a.download=(record.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').slice(0,80)||'website')+'-'+$('delivery-language').value+'.html';a.click()};
  return {render}
 }
 return {init,build,fontCSS}
})();