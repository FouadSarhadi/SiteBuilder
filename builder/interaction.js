'use strict';
// Pointer gestures operate on the renderer's real DOM; editor decorations are transient.
// The preview has a same-origin sandbox WITHOUT allow-scripts. Renderer markup is allowlisted.
const WPSceneInteraction=(()=>{
 // Pure geometry: nearest valid edge/center correction, stable tie order, no movement outside the shared range.
 function snapAxis(origin,size,delta,targets,min,max,enabled=true){
  if(min>max)return {delta:0,guide:null};
  const bounded=Math.max(min,Math.min(max,delta));let best=null;
  if(enabled)for(const edge of [origin,origin+size/2,origin+size])for(const target of targets){const candidate=target-edge;if(candidate<min||candidate>max)continue;const distance=Math.abs(candidate-bounded);if(distance<=6&&(!best||distance<best.distance))best={delta:candidate,guide:target,distance}}
  return best||{delta:bounded,guide:null}
 }
 function bounds(items){const left=Math.min(...items.map(r=>r.left)),top=Math.min(...items.map(r=>r.top)),right=Math.max(...items.map(r=>r.right)),bottom=Math.max(...items.map(r=>r.bottom));return {left,top,right,bottom,width:right-left,height:bottom-top}}
 function init(frame,api){
  let doc=null,gesture=null,tool='select',play=false,overlay=null,handle=null,draw=null,drop=null,raf=0,multiOverlays=[],guides=[],movingOverlays=[],disposeLayout=()=>{},disposeTabs=()=>{},disposeCarousels=()=>{},disposeForms=()=>{},moveGrip=null,quick=null,quickToggle=null,quickMenu=null,quickId=null,inline=null,revision=0,ready=false,pendingNudge=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Math.round(n)));
  const nodeAt=e=>e.target.closest?.('[data-wp-tab]')?.closest('[data-wp-tabs]')?.id||e.target.closest?.('[id]')?.id;
  function parentFor(id){const root=api.state().root,n=WPScene.find(root,id);if(!n)return 'page';return WPScene.registry[n.kind].container?id:WPScene.locate(root,id)?.parent.id||'page'}
  function rect(id){return doc?.getElementById(id)?.getBoundingClientRect()}
  function clearMotion(){for(const el of guides)el.hidden=true;for(const el of movingOverlays)el.remove();movingOverlays=[]}
  function hide(){closeQuick(true);clearMotion();if(moveGrip)moveGrip.hidden=true;if(overlay)overlay.hidden=true;if(handle)handle.hidden=true;if(draw)draw.hidden=true;if(drop)drop.hidden=true;for(const el of multiOverlays)el.hidden=true}
  function box(el,r){if(!el)return;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});el.hidden=false}
  function closeQuick(hide=false){if(!quick)return;quickMenu.hidden=true;quickMenu.style.display="";quickToggle.setAttribute('aria-expanded','false');if(hide){quick.hidden=true;quickId=null}}
  function placeQuick(r,id){
   if(!quick)return;if(inline){closeQuick(true);return}
   const vw=doc.documentElement.clientWidth,vh=doc.defaultView.innerHeight;
   if(tool!=='select'||gesture||api.multiMode()||r.bottom<=0||r.top>=vh||r.right<=0||r.left>=vw){closeQuick(true);return}
   if(quickId!==id){closeQuick();quickId=id}
   quick.hidden=false;
   const w=quickToggle.offsetWidth||44,h=quickToggle.offsetHeight||44;
   const x=Math.max(2,Math.min(vw-w-2,r.right-w)),y=r.top>=h+6?r.top-h-4:r.bottom+h+6<=vh?r.bottom+4:Math.max(2,Math.min(vh-h-2,r.top+4));
   Object.assign(quick.style,{left:x+'px',top:y+'px'});
   if(!quickMenu.hidden){const mw=quickMenu.offsetWidth,mh=quickMenu.offsetHeight;const left=Math.max(2,Math.min(vw-mw-2,x+w-mw)),top=y+h+mh+8<=vh?y+h+4:Math.max(2,y-mh-4);Object.assign(quickMenu.style,{left:left+'px',top:top+'px',maxHeight:Math.max(60,vh-8)+'px'})}
  }
  function toggleQuick(){if(!quickId)return;if(!quickMenu.hidden){closeQuick();quickToggle.focus();return}
   quickMenu.replaceChildren();for(const item of api.quickActions(quickId)){const b=doc.createElement('button');b.type='button';b.textContent=item.label;b.dataset.quickAction=item.key;b.title=item.label==='Remove'?'Remove the selected object; undo restores it.':item.label==='Duplicate'?'Duplicate the selected object.':item.label==='Select parent'?'Select the parent container.':item.label==='Edit text'?'Open direct text editing.':'Open '+item.label+' for the selected object.';b.disabled=!!item.disabled;b.addEventListener('click',()=>{const id=quickId;closeQuick();api.quickAction(id,item.key)});quickMenu.append(b)}
   if(quickMenu.querySelector('[data-quick-action="quick-edit"]')){
    quickMenu.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:min(288px,calc(100vw - 8px));border-color:#bac2ce;direction:ltr";
    const top=quickMenu.firstElementChild;
    top.style.cssText="grid-column:1/-1;background:#192947;color:white;font-weight:600";
    for(const b of quickMenu.children){b.style.whiteSpace="normal";b.style.fontSize="12px"}
   }
   quickMenu.hidden=false;quickToggle.setAttribute('aria-expanded','true');placeQuick(rect(quickId),quickId);quickMenu.querySelector('button:not(:disabled)')?.focus()
  }
  function closeInline(focus=false){if(!inline)return;const old=inline;inline=null;old.el.remove();if(focus)doc?.getElementById(old.id)?.focus?.();refresh()}
  function editText(id){
   if(!ready||play||tool!=='select'||api.multiMode()||api.selection().length!==1||api.selected()!==id)return false;
   const n=WPScene.find(api.state().root,id),target=doc.getElementById(id);if(!n||!target||!['heading','text','link','button'].includes(n.kind))return false;
   closeInline();closeQuick(true);const r=rect(id),w=doc.documentElement.clientWidth,h=doc.defaultView.innerHeight;
   const el=doc.createElement('div');el.className='builder-inline';el.dataset.builderChrome='';el.setAttribute('role','group');el.setAttribute('aria-label','Edit selected text');
   const label=doc.createElement('label');label.textContent='Edit text';const input=doc.createElement('textarea');input.className='builder-inline-text';input.title='Edit plain text. Ctrl or Command + Enter applies; Escape cancels.';input.value=n.text;input.maxLength=3000;input.setAttribute('aria-label','Edit text');label.append(input);
   const actions=doc.createElement('div');actions.className='builder-inline-actions';
   const cancelButton=doc.createElement('button');cancelButton.type='button';cancelButton.textContent='Cancel';cancelButton.title='Discard the uncommitted text edit.';const save=doc.createElement('button');save.type='button';save.textContent='Apply text';save.title='Save the edited text as one undoable change.';
   const direction=doc.createElement('select');direction.setAttribute('aria-label','Writing direction');
   for(const [value,title] of [['','Inherit'],['auto','Auto'],['rtl','RTL · فارسی'],['ltr','LTR · English']]){
    direction.add(new Option(title,value))
   }
   direction.value=n.style.direction||'';
   direction.onchange=()=>{input.dir=direction.value||doc.defaultView.getComputedStyle(target.parentElement).direction};
   input.dir=n.style.direction||doc.defaultView.getComputedStyle(target).direction;
   actions.append(cancelButton,save);el.append(label,direction,actions);doc.body.append(el);
   const width=Math.min(Math.max(180,r.width),Math.max(120,w-12),460);el.style.width=width+'px';const height=el.offsetHeight;
   Object.assign(el.style,{width:width+'px',left:Math.max(6,Math.min(w-width-6,r.left))+'px',top:Math.max(6,Math.min(h-height-6,r.top))+'px'});
   inline={id,el,before:JSON.stringify(api.state()),input};
   const apply=()=>{const current=inline;if(!current)return;const text=input.value;if(api.selected()!==id||JSON.stringify(api.state())!==current.before){closeInline();api.message('Draft changed; reopen text editing.');return}closeInline();const patch={text};
    if(direction.value!==(n.style.direction||''))patch.style={direction:direction.value||null};
    api.commit({op:'update',id,patch},id)};
   save.onclick=apply;cancelButton.onclick=()=>closeInline(true);input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeInline(true)}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopPropagation();apply()}});
   hide();input.focus();input.select();return true
  }
  function refresh(){if(!ready||!doc?.defaultView||play||tool==='pan'||inline)return hide();if(moveGrip)moveGrip.hidden=true;for(const el of multiOverlays)el.remove();multiOverlays=[];const ids=api.selection();if(ids.length>1){closeQuick(true);overlay.hidden=true;handle.hidden=true;for(const id of ids){const r=rect(id);if(!r)continue;const el=doc.createElement('div');el.className='builder-multi-selection';el.dataset.builderChrome='';el.setAttribute('aria-hidden','true');doc.body.append(el);multiOverlays.push(el);box(el,r)}if(tool==='select'&&!api.multiMode()&&ids.every(id=>WPScene.effectiveLayout(WPScene.find(api.state().root,id),api.scope()).position)){const r=bounds(ids.map(rect).filter(Boolean));showGrip(r)}return}const id=api.selected(),r=id!=='page'&&rect(id);if(!r||!r.width||!r.height){closeQuick(true);overlay.hidden=true;handle.hidden=true;return}box(overlay,r);if(tool==='select'){box(handle,{left:r.right-12,top:r.bottom-12,width:24,height:24});showGrip(r);placeQuick(r,id)}else{handle.hidden=true;closeQuick(true)}}
  function showGrip(r){if(moveGrip&&r&&Number.isFinite(r.left))box(moveGrip,{left:Math.max(0,Math.min(doc.defaultView.innerWidth-36,r.left)),top:Math.max(0,r.top-38),width:36,height:36})}
  function cancel(){if(raf&&doc?.defaultView)doc.defaultView.cancelAnimationFrame(raf);raf=0;gesture=null;clearMotion();if(draw)draw.hidden=true;if(drop)drop.hidden=true;refresh()}
  let scroll=null;
  function prepare(nextRevision){
   if(ready&&doc?.defaultView)scroll=[doc.defaultView.scrollX,doc.defaultView.scrollY];
   closeInline();ready=false;revision=nextRevision;pendingNudge=null;frame.dataset.previewReady='false';disposeLayout();disposeLayout=()=>{};disposeTabs();disposeTabs=()=>{};disposeCarousels();disposeCarousels=()=>{};disposeForms();disposeForms=()=>{};cancel()
  }
  function attach(){
   const next=frame.contentDocument;
   if(!next?.getElementById('page')||next.documentElement.dataset.wpRevision!==String(revision))return;
   if(ready&&next===doc)return;
   disposeLayout();disposeTabs();disposeCarousels();disposeForms();cancel();doc=next;ready=true;
   // Also catch keyboard, auxiliary and browser-driven fragment navigation.
   const view=doc.defaultView;
   view.navigation?.addEventListener("navigate",event=>{
    const hash=new URL(event.destination.url).hash;
    if(!hash||!event.cancelable)return;
    event.preventDefault();
    if(play)doc.getElementById(hash.slice(1))?.scrollIntoView()
   });
   doc.addEventListener("auxclick",e=>{if(e.target.closest?.("a"))e.preventDefault()},true);
   const style=doc.createElement('style');style.textContent='[data-builder-chrome]{position:fixed;z-index:2147483640;box-sizing:border-box;pointer-events:none;border:2px solid #25816a;background:transparent}[data-builder-chrome][hidden]{display:none!important}.builder-resize[data-builder-chrome]{border:2px solid white;background:#25816a;pointer-events:auto;cursor:nwse-resize;touch-action:none}.builder-draw[data-builder-chrome]{background:#25816a20;border-style:dashed}.builder-drop[data-builder-chrome]{border-color:#b87829;border-style:dashed;background:#d2a44c12}.builder-guide[data-builder-chrome]{border:0;background:#c47b30;z-index:2147483641}.builder-moving[data-builder-chrome]{background:#25816a18;border-style:dashed}html[data-building=true]{cursor:default}html[data-building=true] #page{min-height:max(75vh,var(--wp-min-height,0px),var(--wp-intrinsic,0px))}.builder-move-grip[data-builder-chrome]{display:none;border:2px solid white;border-radius:6px;color:white;background:#25816a;pointer-events:auto;touch-action:none;cursor:move;text-align:center;line-height:32px;font-size:23px}@media(pointer:coarse){.builder-move-grip[data-builder-chrome]:not([hidden]){display:block}}html[data-drawing=true]{cursor:crosshair;touch-action:none;user-select:none}';style.textContent+=` .builder-quick[data-builder-chrome]{width:auto;height:auto;border:0;pointer-events:none;z-index:2147483645}.builder-quick button{font:600 12px/1.3 system-ui,sans-serif;color:#23332d;background:#fff;border:1px solid #9aafa3;border-radius:6px;cursor:pointer;pointer-events:auto}.builder-quick .builder-quick-toggle{display:grid;place-items:center;box-sizing:border-box;width:44px;height:44px;padding:0;border-radius:10px;border:1px solid white;background:#192947;color:white;box-shadow:0 2px 7px #101d3840}
.builder-quick .builder-quick-toggle::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:-8px 0 currentColor,8px 0 currentColor}
.builder-quick .builder-quick-toggle:is(:hover,[aria-expanded=true]){background:#b82432}
.builder-quick .builder-quick-toggle:focus-visible{outline:3px solid #b82432;outline-offset:2px}.builder-quick-menu{position:fixed;display:grid;gap:3px;min-width:160px;max-width:calc(100vw - 4px);overflow:auto;padding:5px;border:1px solid #9aafa3;border-radius:8px;background:#fff;box-shadow:0 6px 20px #23332d30;pointer-events:auto}.builder-quick-menu[hidden]{display:none!important}.builder-quick-menu button{text-align:start;min-height:32px;padding:6px 10px;border-color:transparent}.builder-quick-menu button:hover:not(:disabled){background:#e2eee6}.builder-quick button:focus-visible{outline:2px solid #347a62;outline-offset:1px}.builder-quick button:disabled{opacity:.5;cursor:default}@media(pointer:coarse){.builder-quick-menu button{min-height:44px}}`;style.textContent+=` .builder-inline[data-builder-chrome]{z-index:2147483646;display:grid;gap:6px;border:1px solid #25816a;border-radius:8px;background:#fff;color:#23332d;padding:8px;pointer-events:auto;box-shadow:0 6px 24px #23332d44;font:13px/1.4 system-ui,sans-serif}.builder-inline select{min-width:0;font:inherit;padding:4px}.builder-inline label{display:grid;gap:4px}.builder-inline textarea{width:100%;min-height:84px;max-height:30vh;resize:vertical;box-sizing:border-box;font:inherit;color:#23332d;background:white;border:1px solid #9aafa3;padding:6px}.builder-inline-actions{display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap}.builder-inline button{font:inherit;min-height:32px;padding:5px 8px;color:#23332d;background:#fff;border:1px solid #9aafa3;border-radius:5px;cursor:pointer}.builder-inline button:last-child{background:#285a4b;color:#fff}html[data-panning=true]{cursor:grab;user-select:none;touch-action:none}html[data-panning=true] *{cursor:grab!important}`;doc.head.append(style);
   const decoration=cls=>{const el=doc.createElement('div');el.className=cls;el.dataset.builderChrome='';el.hidden=true;el.setAttribute('aria-hidden','true');doc.body.append(el);return el};
   multiOverlays=[];movingOverlays=[];guides=[decoration('builder-guide'),decoration('builder-guide')];overlay=decoration('builder-selection');handle=decoration('builder-resize');draw=decoration('builder-draw');drop=decoration('builder-drop');moveGrip=decoration('builder-move-grip');moveGrip.textContent='✥';moveGrip.title='Drag to move the selected object or selection.';handle.title='Drag to resize the selected object.';
   quick=doc.createElement('div');quick.className='builder-quick';quick.dataset.builderChrome='';quick.hidden=true;quickId=null;
   quickToggle=doc.createElement('button');quickToggle.type='button';quickToggle.className='builder-quick-toggle';quickToggle.setAttribute('aria-label','Selection actions');quickToggle.setAttribute('aria-expanded','false');quickToggle.setAttribute('aria-controls','wp-builder-quick-menu');quickToggle.title='Selection actions: type, style, layout, duplicate or remove';
   quickMenu=doc.createElement('div');quickMenu.id='wp-builder-quick-menu';quickMenu.className='builder-quick-menu';quickMenu.hidden=true;quickMenu.setAttribute('role','group');quickMenu.setAttribute('aria-label','Selected object actions');quick.append(quickToggle,quickMenu);doc.body.append(quick);quickToggle.onclick=toggleQuick;

   doc.addEventListener('pointerdown',down,true);doc.addEventListener('pointermove',move,true);doc.addEventListener('pointerup',up,true);doc.addEventListener('pointercancel',cancel,true);doc.addEventListener('lostpointercapture',()=>{if(gesture)cancel()},true);doc.addEventListener('keydown',e=>{if(e.target.closest?.('.builder-inline')){if(e.key==='Escape'){e.preventDefault();closeInline(true)}return}if(e.target.closest?.('.builder-quick')){if(e.key==='Escape'){e.preventDefault();closeQuick();quickToggle.focus()}return}if(e.key==='Escape'){cancel();api.setTool('select');return}if(!play&&tool==='select'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){const step=api.nudgeStep(e.shiftKey),dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;if(nudge(dx,dy))e.preventDefault()}});doc.addEventListener('click',e=>{if(play){
    // srcdoc resolves relative fragments against the embedding editor URL.
    const link=e.target.closest?.('a[href^="#"]');
    if(!link)return;
    e.preventDefault();
    if(link.dataset.destination){api.message('Export opens '+link.dataset.destination);return}
    const target=doc.getElementById(link.getAttribute('href').slice(1));
    if(!target)return;
    if(target.tabIndex<0&&!target.hasAttribute('tabindex')){
     target.setAttribute('tabindex','-1');
     target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})
    }
    target.focus({preventScroll:true});target.scrollIntoView({block:'start'});return
   }
   if(!e.target.closest?.('.builder-quick,.builder-inline')){e.preventDefault();e.stopPropagation()}},true);
   doc.addEventListener("contextmenu",e=>{
    if(play||e.target.closest?.("[data-builder-chrome],input,textarea,select,[contenteditable]"))return;
    const id=nodeAt(e);if(!id)return;
    e.preventDefault();cancel();closeQuick();api.canvasMenu(id,e.clientX,e.clientY)
   });
   doc.addEventListener('dblclick',e=>{if(!play&&tool==='select'&&!e.target.closest?.('[data-builder-chrome]')){const id=nodeAt(e);if(id&&editText(id)){e.preventDefault();e.stopPropagation()}}},true);
   doc.addEventListener('dragstart',e=>{if(!play)e.preventDefault()},true);
   doc.addEventListener('scroll',()=>{if(gesture&&gesture.kind!=='pan')cancel();else if(!gesture)refresh()},true);doc.defaultView.addEventListener('resize',()=>{if(gesture)cancel();else refresh()});applyMode();disposeLayout=WPScene.attachLayout(doc,()=>{if(!gesture)refresh()});
   if(scroll){doc.defaultView.scrollTo(...scroll);scroll=null;refresh()}
   frame.dataset.previewReady='true';
   const queued=pendingNudge;pendingNudge=null;
   if(queued&&!play&&queued.scope===api.scope()&&queued.ids===api.selection().join(','))nudge(queued.dx,queued.dy)
  }
  function applyMode(){if(!ready||!doc?.defaultView)return;const was=doc.documentElement.dataset.building;doc.documentElement.dataset.building=String(!play);if(was!==String(!play)){for(const el of doc.querySelectorAll('details[data-wp-disclosure]'))el.open=!play||el.dataset.wpDisclosure==='open';disposeTabs();disposeTabs=WPScene.attachTabs(doc,!play,()=>{if(!gesture)refresh()});disposeCarousels=WPScene.attachCarousels(doc,!play,()=>{if(!gesture)refresh()});disposeForms();disposeForms=WPScene.attachForms(doc,!play)}doc.documentElement.dataset.drawing=String(!play&&['section','box'].includes(tool));doc.documentElement.dataset.panning=String(!play&&tool==='pan');if(play)hide();else refresh()}
  function down(e){
   if(!ready||play||e.button!==0||!e.isPrimary||gesture||e.target.closest?.('.builder-quick,.builder-inline'))return;
   closeInline();closeQuick();if(tool==='pan'){gesture={kind:'pan',pointer:e.pointerId,x:e.screenX,y:e.screenY};e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}return}
   const d=api.state(),selected=api.selected(),id=e.target===moveGrip?selected:nodeAt(e);
   if(e.pointerType==='touch'&&tool==='select'&&e.target!==handle&&e.target!==moveGrip){api.select(id||'page');return}
   if(tool!=='select'){
    const parent=tool==='section'?'page':parentFor(id||selected),pr=rect(parent);if(!pr)return;if(['accordion','tabs','carousel'].includes(WPScene.find(d.root,parent)?.kind)){api.message('Choose a content panel or nested box before drawing.');e.preventDefault();return}
    const px=clamp(e.clientX-pr.left,0,Math.min(1600,Math.max(0,pr.width-24))),py=clamp(e.clientY-pr.top,0,2400);
    gesture={kind:tool,parent,pointer:e.pointerId,x:e.clientX,y:e.clientY,pr,px,py,moved:false};e.preventDefault()
   }else if(e.target===handle&&selected!=='page'){
    const r=rect(selected);if(!r)return;const from=WPScene.locate(d.root,selected);gesture={kind:'resize',id:selected,parent:from.parent.id,pr:rect(from.parent.id),pointer:e.pointerId,x:e.clientX,y:e.clientY,r,moved:false};e.preventDefault()
   }else{
    const n=WPScene.find(d.root,id||'page');if(!n)return;
    if(e.ctrlKey||e.metaKey||api.multiMode()){api.select(n.id,true);e.preventDefault();return}
    const selectedIds=api.selection();
    if(selectedIds.length>1&&selectedIds.includes(n.id)&&!e.shiftKey){
     const scope=api.scope();if((scope==='mobile')!==(doc.defaultView.innerWidth<=700)){api.message('Choose a preview width matching the layout scope.');e.preventDefault();return}
     const {parent,entries}=WPScene.siblings(d.root,selectedIds),pr=frameRect(parent.id);
     const items=entries.map(({node})=>({id:node.id,r:rect(node.id),l:WPScene.effectiveLayout(node,scope)}));
     if(!pr||items.some(x=>!x.r||!x.l.position)){api.message('Multi-object drag requires free-position siblings.');e.preventDefault();return}
     gesture={kind:'multi',ids:selectedIds,parent:parent.id,items,pr,r:bounds(items.map(x=>x.r)),pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};e.preventDefault()
    }else{
    api.select(n.id);
    if(n.id==='page')return;
    const from=WPScene.locate(d.root,n.id);if(['accordion','tabs','carousel'].includes(from.parent.kind)){e.preventDefault();return}const pr=frameRect(from.parent.id),r=rect(n.id);if(!pr||!r)return;
    gesture={kind:'move',id:n.id,parent:from.parent.id,pointer:e.pointerId,x:e.clientX,y:e.clientY,r,pr,moved:false};e.preventDefault()
    }
   }
   closeQuick(true);gesture.scope=api.scope();if(gesture.kind==='move'||gesture.kind==='multi')gesture.targets=snapTargets(d.root,gesture.parent,gesture.ids||[gesture.id],gesture.pr);if(gesture.id)gesture.layout=WPScene.effectiveLayout(WPScene.find(d.root,gesture.id),gesture.scope);try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
  function frameRect(id){const el=doc.getElementById(id);if(!el)return null;const r=el.getBoundingClientRect(),left=r.left+el.clientLeft,top=r.top+el.clientTop,width=el.clientWidth,height=el.clientHeight;return {left,top,width,height,right:left+width,bottom:top+height}}
  function snapTargets(root,parent,exclude,pr){const rs=[pr,...WPScene.find(root,parent).children.filter(n=>!exclude.includes(n.id)).map(n=>rect(n.id)).filter(Boolean)];return {x:rs.flatMap(r=>[r.left,r.left+r.width/2,r.right]),y:rs.flatMap(r=>[r.top,r.top+r.height/2,r.bottom])}}
  function groupMove(g,dx,dy,enabled){
   const {pr,r,items}=g,lowX=Math.max(...items.map(({r})=>pr.left-r.left)),highX=Math.min(...items.map(({r})=>Math.min(pr.right-r.right,1600-(r.left-pr.left)))),lowY=Math.max(...items.map(({r})=>pr.top-r.top)),highY=Math.min(...items.map(({r})=>2400-(r.top-pr.top)));
   const sx=snapAxis(r.left,r.width,dx,g.targets.x,lowX,highX,enabled),sy=snapAxis(r.top,r.height,dy,g.targets.y,lowY,highY,enabled);
   const positions=items.map(({id,r,l})=>{const anchor=l.anchor==='center'&&Math.abs(sx.delta)>.5?'left':l.anchor,x=anchor==='right'?pr.right-r.right-sx.delta:anchor==='center'?l.position.x:r.left-pr.left+sx.delta;return {id,anchor,position:{x:clamp(x,0,1600),y:clamp(r.top-pr.top+sy.delta,0,2400)}}});
   const previews=items.map(({r})=>({left:r.left+sx.delta,top:r.top+sy.delta,width:r.width,height:r.height}));
   return {positions,previews,guideX:sx.guide,guideY:sy.guide}
  }
  function nudge(dx,dy){
   if(play)return false;
   try{
    const root=api.state().root,ids=api.selection(),scope=api.scope();
    if(ids.includes('page'))return false;
    const {parent,entries}=WPScene.siblings(root,ids);
    if(entries.some(({node})=>!WPScene.effectiveLayout(node,scope).position))return false;
    if(!ready||!doc?.defaultView||doc!==frame.contentDocument){
     const key=ids.join(',');
     if(pendingNudge?.ids===key&&pendingNudge.scope===scope){pendingNudge.dx+=dx;pendingNudge.dy+=dy}
     else pendingNudge={ids:key,scope,dx,dy};
     return true
    }
    const pr=frameRect(parent.id),items=entries.map(({node})=>({id:node.id,r:rect(node.id),l:WPScene.effectiveLayout(node,scope)}));
    if(!pr||items.some(x=>!x.r||!x.l.position))return false;
    if((scope==='mobile')!==(doc.defaultView.innerWidth<=700)){api.message('Choose a preview width matching the layout scope.');return false}
    const g={pr,r:bounds(items.map(x=>x.r)),items,targets:{x:[],y:[]}};
    const {positions}=groupMove(g,dx,dy,false);api.commit({op:'arrange',ids,scope,positions},ids);return true
   }catch(e){api.message(e.message);return false}
  }
  function targetFor(g,x,y,shift){if(g.kind!=='move'||!shift)return null;const root=api.state().root,source=WPScene.find(root,g.id);if(!source)return null;let el=doc.elementFromPoint(x,y);while(el){const id=el.id,n=WPScene.find(root,id);if(n&&id!==g.parent&&WPScene.registry[n.kind].container&&!['accordion','tabs','carousel'].includes(n.kind)&&!WPScene.find(source,id)){const pr=frameRect(id);if(pr&&pr.width>=24&&pr.height>=24){const insideOriginal=x>=g.pr.left&&x<=g.pr.right&&y>=g.pr.top&&y<=g.pr.bottom;const isAncestor=!!WPScene.find(n,g.parent);if(!isAncestor||!insideOriginal)return {id,pr}}}el=el.parentElement}return null}
  function compute(g,x,y,shift=false,alt=false){
   const dx=x-g.x,dy=y-g.y,enabled=api.snapEnabled()&&!alt&&!shift;let layout,preview,guideX=null,guideY=null;if(g.kind==='multi')return groupMove(g,dx,dy,enabled);const transfer=targetFor(g,x,y,shift);
   if(g.kind==='section'||g.kind==='box'){
    const width=clamp(Math.abs(dx),24,Math.min(1600,Math.max(24,g.pr.width))),height=clamp(Math.abs(dy),24,1200);
    const left=clamp(Math.min(g.x,x)-g.pr.left,0,Math.min(1600,Math.max(0,g.pr.width-width))),top=clamp(Math.min(g.y,y)-g.pr.top,0,2400);
    layout=g.kind==='section'?{width:null,minHeight:height}:{width,minHeight:height,position:{x:left,y:top}};
    preview={left:g.pr.left+left,top:g.pr.top+top,width,height}
   }else if(g.kind==='resize'){
    const width=clamp(g.r.width+dx,24,1600),height=clamp(g.r.height+dy,24,1200);layout=g.layout.height!=null?{width,height}:{width,minHeight:height};if(g.layout.position&&g.pr&&g.layout.anchor!=='left'&&Math.abs(dx)>=4){layout.anchor='left';layout.position={x:clamp(g.r.left-g.pr.left,0,1600),y:g.layout.position.y}}preview={left:g.r.left,top:g.r.top,width,height}
   }else{
    const pr=transfer?.pr||g.pr,width=clamp(g.r.width,24,Math.min(1600,Math.max(24,pr.width))),maxLeft=Math.min(1600,Math.max(0,pr.width-width));
    const sx=snapAxis(g.r.left,width,dx,g.targets.x,pr.left-g.r.left,pr.left+maxLeft-g.r.left,enabled&&!transfer),sy=snapAxis(g.r.top,g.r.height,dy,g.targets.y,pr.top-g.r.top,pr.top+2400-g.r.top,enabled&&!transfer);
    const left=clamp(g.r.left-pr.left+sx.delta,0,maxLeft),top=clamp(g.r.top-pr.top+sy.delta,0,2400);guideX=sx.guide;guideY=sy.guide;
    const preserve=g.layout.position&&!transfer,anchor=preserve&&g.layout.anchor==='right'?'right':'left';layout={...(preserve?{}:{width,minHeight:clamp(g.r.height,0,1200)}),anchor,position:{x:anchor==='right'?clamp(pr.width-left-width,0,1600):left,y:top}};preview={left:pr.left+left,top:pr.top+top,width,height:g.r.height}
   }
   return {layout,preview,transfer,guideX,guideY}
  }
  function motion(g,next){
   if(next.previews){draw.hidden=true;while(movingOverlays.length<next.previews.length){const el=doc.createElement('div');el.className='builder-moving';el.dataset.builderChrome='';el.setAttribute('aria-hidden','true');doc.body.append(el);movingOverlays.push(el)}next.previews.forEach((r,i)=>box(movingOverlays[i],r))}
   else box(draw,next.preview);
   if(next.transfer)box(drop,next.transfer.pr);else drop.hidden=true;
   const pr=g.pr;if(next.guideX!=null)box(guides[0],{left:next.guideX,top:pr.top,width:1,height:pr.height});else guides[0].hidden=true;
   if(next.guideY!=null)box(guides[1],{left:pr.left,top:next.guideY,width:pr.width,height:1});else guides[1].hidden=true
  }
  function move(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;if(g.kind==='pan'){const dx=g.x-e.screenX,dy=g.y-e.screenY;g.x=e.screenX;g.y=e.screenY;api.pan(dx,dy,doc.defaultView);e.preventDefault();return}if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<4&&!g.moved)return;g.moved=true;g.last={x:e.clientX,y:e.clientY,shift:e.shiftKey,alt:e.altKey};e.preventDefault();if(!raf)raf=doc.defaultView.requestAnimationFrame(()=>{raf=0;if(gesture===g){const next=compute(g,g.last.x,g.last.y,g.last.shift,g.last.alt);motion(g,next)}})}
  function up(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;if(g.kind==='pan'){cancel();return}const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=4;cancel();if(!moved)return;const {layout,transfer,positions}=compute(g,e.clientX,e.clientY,e.shiftKey,e.altKey);if(g.kind==='multi')api.commit({op:'arrange',ids:g.ids,scope:g.scope,positions},g.ids);else if(g.kind==='section'||g.kind==='box'){const id='n'+api.state().nextId;api.commit({op:'add',parent:g.parent,kind:g.kind,layout},id);api.setTool('select')}else if(transfer)api.commit({op:'move',id:g.id,parent:transfer.id,layout,scope:g.scope},g.id);else api.commit({op:'update',id:g.id,scope:g.scope,patch:{layout}},g.id)}
  frame.addEventListener('load',attach);
  return {refresh,nudge,prepare,editText,ready:()=>ready&&doc===frame.contentDocument,setTool(v){closeInline();cancel();tool=v;applyMode()},setPlay(v){closeInline();pendingNudge=null;cancel();play=v;applyMode()},cancel(){closeInline();cancel()}}
 }
 return {init,snapAxis,bounds}
})();