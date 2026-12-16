'use strict';
// Pointer gestures operate on the renderer's real DOM; editor decorations are transient.
// The preview has a same-origin sandbox WITHOUT allow-scripts. Renderer markup is allowlisted.
const WPSceneInteraction=(()=>{
 function init(frame,api){
  let doc=null,gesture=null,tool='select',play=false,overlay=null,handle=null,draw=null,drop=null,raf=0,multiOverlays=[];
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Math.round(n)));
  const nodeAt=e=>e.target.closest?.('[id]')?.id;
  function parentFor(id){const root=api.state().root,n=WPScene.find(root,id);if(!n)return 'page';return WPScene.registry[n.kind].container?id:WPScene.locate(root,id)?.parent.id||'page'}
  function rect(id){return doc?.getElementById(id)?.getBoundingClientRect()}
  function hide(){if(overlay)overlay.hidden=true;if(handle)handle.hidden=true;if(draw)draw.hidden=true;if(drop)drop.hidden=true;for(const el of multiOverlays)el.hidden=true}
  function box(el,r){if(!el)return;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});el.hidden=false}
  function refresh(){if(!doc||play)return hide();for(const el of multiOverlays)el.remove();multiOverlays=[];const ids=api.selection();if(ids.length>1){overlay.hidden=true;handle.hidden=true;for(const id of ids){const r=rect(id);if(!r)continue;const el=doc.createElement('div');el.className='builder-multi-selection';el.dataset.builderChrome='';el.setAttribute('aria-hidden','true');doc.body.append(el);multiOverlays.push(el);box(el,r)}return}const id=api.selected(),r=id!=='page'&&rect(id);if(!r||!r.width||!r.height){overlay.hidden=true;handle.hidden=true;return}box(overlay,r);if(tool==='select')box(handle,{left:r.right-12,top:r.bottom-12,width:24,height:24});else handle.hidden=true}
  function cancel(){if(raf&&doc)doc.defaultView.cancelAnimationFrame(raf);raf=0;gesture=null;if(draw)draw.hidden=true;if(drop)drop.hidden=true;refresh()}
  function attach(){
   cancel();doc=frame.contentDocument;if(!doc?.getElementById('page'))return;
   const style=doc.createElement('style');style.textContent='[data-builder-chrome]{position:fixed;z-index:2147483640;box-sizing:border-box;pointer-events:none;border:2px solid #25816a;background:transparent}[data-builder-chrome][hidden]{display:none!important}.builder-resize[data-builder-chrome]{border:2px solid white;background:#25816a;pointer-events:auto;cursor:nwse-resize;touch-action:none}.builder-draw[data-builder-chrome]{background:#25816a20;border-style:dashed}.builder-drop[data-builder-chrome]{border-color:#b87829;border-style:dashed;background:#d2a44c12}html[data-building=true]{cursor:default}html[data-building=true] #page{min-height:75vh}html[data-drawing=true]{cursor:crosshair;touch-action:none;user-select:none}';doc.head.append(style);
   const decoration=cls=>{const el=doc.createElement('div');el.className=cls;el.dataset.builderChrome='';el.hidden=true;el.setAttribute('aria-hidden','true');doc.body.append(el);return el};
   multiOverlays=[];overlay=decoration('builder-selection');handle=decoration('builder-resize');draw=decoration('builder-draw');drop=decoration('builder-drop');
   doc.addEventListener('pointerdown',down,true);doc.addEventListener('pointermove',move,true);doc.addEventListener('pointerup',up,true);doc.addEventListener('pointercancel',cancel,true);doc.addEventListener('lostpointercapture',()=>{if(gesture)cancel()},true);doc.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();api.setTool('select');return}if(!play&&api.selection().length===1&&tool==='select'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){const id=api.selected(),n=WPScene.find(api.state().root,id);if(!n||id==='page')return;const l=WPScene.effectiveLayout(n,api.scope());if(!l.position)return;e.preventDefault();const step=e.shiftKey?24:8,dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;const anchor=l.anchor==='center'&&dx?'left':l.anchor,pr=rect(WPScene.locate(api.state().root,id).parent.id),r=rect(id),x=l.anchor==='center'&&dx&&pr&&r?r.left-pr.left+dx:l.position.x+(l.anchor==='right'?-dx:dx);api.commit({op:'update',id,scope:api.scope(),patch:{layout:{anchor,position:{x:clamp(x,0,1600),y:clamp(l.position.y+dy,0,2400)}}}},id)}});doc.addEventListener('click',e=>{if(!play){e.preventDefault();e.stopPropagation()}},true);
   doc.addEventListener('scroll',()=>{if(gesture)cancel();else refresh()},true);doc.defaultView.addEventListener('resize',()=>{if(gesture)cancel();else refresh()});applyMode()
  }
  function applyMode(){if(!doc)return;doc.documentElement.dataset.building=String(!play);doc.documentElement.dataset.drawing=String(!play&&tool!=='select');if(play)hide();else refresh()}
  function down(e){
   if(play||e.button!==0||!e.isPrimary||gesture)return;
   const d=api.state(),id=nodeAt(e),selected=api.selected();
   if(tool!=='select'){
    const parent=tool==='section'?'page':parentFor(id||selected),pr=rect(parent);if(!pr)return;
    const px=clamp(e.clientX-pr.left,0,Math.min(1600,Math.max(0,pr.width-24))),py=clamp(e.clientY-pr.top,0,2400);
    gesture={kind:tool,parent,pointer:e.pointerId,x:e.clientX,y:e.clientY,pr,px,py,moved:false};e.preventDefault()
   }else if(e.target===handle&&selected!=='page'){
    const r=rect(selected);if(!r)return;const from=WPScene.locate(d.root,selected);gesture={kind:'resize',id:selected,parent:from.parent.id,pr:rect(from.parent.id),pointer:e.pointerId,x:e.clientX,y:e.clientY,r,moved:false};e.preventDefault()
   }else{
    const n=WPScene.find(d.root,id||'page');if(!n)return;
    if(e.ctrlKey||e.metaKey||api.multiMode()){api.select(n.id,true);e.preventDefault();return}
    api.select(n.id);
    if(n.id==='page')return;
    const from=WPScene.locate(d.root,n.id),pr=rect(from.parent.id),r=rect(n.id);if(!pr||!r)return;
    gesture={kind:'move',id:n.id,parent:from.parent.id,pointer:e.pointerId,x:e.clientX,y:e.clientY,r,pr,moved:false};e.preventDefault()
   }
   gesture.scope=api.scope();if(gesture.id)gesture.layout=WPScene.effectiveLayout(WPScene.find(d.root,gesture.id),gesture.scope);try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
  function targetFor(g,x,y,shift){if(g.kind!=='move'||!shift)return null;const root=api.state().root,source=WPScene.find(root,g.id);if(!source)return null;let el=doc.elementFromPoint(x,y);while(el){const id=el.id,n=WPScene.find(root,id);if(n&&id!==g.parent&&WPScene.registry[n.kind].container&&!WPScene.find(source,id)){const pr=rect(id);if(pr&&pr.width>=24&&pr.height>=24){const insideOriginal=x>=g.pr.left&&x<=g.pr.right&&y>=g.pr.top&&y<=g.pr.bottom;const isAncestor=!!WPScene.find(n,g.parent);if(!isAncestor||!insideOriginal)return {id,pr}}}el=el.parentElement}return null}
  function compute(g,x,y,shift=false){
   const dx=x-g.x,dy=y-g.y;let layout,preview;const transfer=targetFor(g,x,y,shift);
   if(g.kind==='section'||g.kind==='box'){
    const width=clamp(Math.abs(dx),24,Math.min(1600,Math.max(24,g.pr.width))),height=clamp(Math.abs(dy),24,1200);
    const left=clamp(Math.min(g.x,x)-g.pr.left,0,Math.min(1600,Math.max(0,g.pr.width-width))),top=clamp(Math.min(g.y,y)-g.pr.top,0,2400);
    layout=g.kind==='section'?{width:null,minHeight:height}:{width,minHeight:height,position:{x:left,y:top}};
    preview={left:g.pr.left+left,top:g.pr.top+top,width,height}
   }else if(g.kind==='resize'){
    const width=clamp(g.r.width+dx,24,1600),height=clamp(g.r.height+dy,24,1200);layout={width,minHeight:height};if(g.layout.position&&g.pr&&g.layout.anchor!=='left'&&Math.abs(dx)>=4){layout.anchor='left';layout.position={x:clamp(g.r.left-g.pr.left,0,1600),y:g.layout.position.y}}preview={left:g.r.left,top:g.r.top,width,height}
   }else{
    const pr=transfer?.pr||g.pr,width=clamp(g.r.width,24,Math.min(1600,Math.max(24,pr.width))),left=clamp(g.r.left-pr.left+dx,0,Math.min(1600,Math.max(0,pr.width-width))),top=clamp(g.r.top-pr.top+dy,0,2400);
    const preserve=g.layout.position&&!transfer,anchor=preserve&&g.layout.anchor==='right'?'right':'left';layout={...(preserve?{}:{width,minHeight:clamp(g.r.height,0,1200)}),anchor,position:{x:anchor==='right'?clamp(pr.width-left-width,0,1600):left,y:top}};preview={left:pr.left+left,top:pr.top+top,width,height:g.r.height}
   }
   return {layout,preview,transfer}
  }
  function move(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<4&&!g.moved)return;g.moved=true;g.last={x:e.clientX,y:e.clientY,shift:e.shiftKey};e.preventDefault();if(!raf)raf=doc.defaultView.requestAnimationFrame(()=>{raf=0;if(gesture===g){const next=compute(g,g.last.x,g.last.y,g.last.shift);box(draw,next.preview);if(next.transfer)box(drop,next.transfer.pr);else drop.hidden=true}})}
  function up(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=4;cancel();if(!moved)return;const {layout,transfer}=compute(g,e.clientX,e.clientY,e.shiftKey);if(g.kind==='section'||g.kind==='box'){const id='n'+api.state().nextId;api.commit({op:'add',parent:g.parent,kind:g.kind,layout},id);api.setTool('select')}else if(transfer)api.commit({op:'move',id:g.id,parent:transfer.id,layout,scope:g.scope},g.id);else api.commit({op:'update',id:g.id,scope:g.scope,patch:{layout}},g.id)}
  frame.addEventListener('load',attach);
  return {refresh,setTool(v){cancel();tool=v;applyMode()},setPlay(v){cancel();play=v;applyMode()},cancel}
 }
 return {init}
})();