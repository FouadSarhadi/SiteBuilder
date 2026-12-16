'use strict';
// Pointer gestures operate on the renderer's real DOM; editor decorations are transient.
// The preview has a same-origin sandbox WITHOUT allow-scripts. Renderer markup is allowlisted.
const WPSceneInteraction=(()=>{
 function init(frame,api){
  let doc=null,gesture=null,tool='select',play=false,overlay=null,handle=null,draw=null,raf=0;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Math.round(n)));
  const nodeAt=e=>e.target.closest?.('[id]')?.id;
  function parentFor(id){const root=api.state().root,n=WPScene.find(root,id);if(!n)return 'page';return WPScene.registry[n.kind].container?id:WPScene.locate(root,id)?.parent.id||'page'}
  function rect(id){return doc?.getElementById(id)?.getBoundingClientRect()}
  function hide(){if(overlay)overlay.hidden=true;if(handle)handle.hidden=true;if(draw)draw.hidden=true}
  function box(el,r){if(!el)return;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});el.hidden=false}
  function refresh(){if(!doc||play)return hide();const id=api.selected(),r=id!=='page'&&rect(id);if(!r||!r.width||!r.height){overlay.hidden=true;handle.hidden=true;return}box(overlay,r);box(handle,{left:r.right-12,top:r.bottom-12,width:24,height:24})}
  function cancel(){if(raf&&doc)doc.defaultView.cancelAnimationFrame(raf);raf=0;gesture=null;if(draw)draw.hidden=true;refresh()}
  function attach(){
   cancel();doc=frame.contentDocument;if(!doc?.getElementById('page'))return;
   const style=doc.createElement('style');style.textContent='[data-builder-chrome]{position:fixed;z-index:2147483640;box-sizing:border-box;pointer-events:none;border:2px solid #25816a;background:transparent}[data-builder-chrome][hidden]{display:none!important}.builder-resize[data-builder-chrome]{border:2px solid white;background:#25816a;pointer-events:auto;cursor:nwse-resize;touch-action:none}.builder-draw[data-builder-chrome]{background:#25816a20;border-style:dashed}html[data-building=true]{cursor:default}html[data-building=true] #page{min-height:75vh}html[data-drawing=true]{cursor:crosshair;touch-action:none;user-select:none}';doc.head.append(style);
   const decoration=cls=>{const el=doc.createElement('div');el.className=cls;el.dataset.builderChrome='';el.hidden=true;el.setAttribute('aria-hidden','true');doc.body.append(el);return el};
   overlay=decoration('builder-selection');handle=decoration('builder-resize');draw=decoration('builder-draw');
   doc.addEventListener('pointerdown',down,true);doc.addEventListener('pointermove',move,true);doc.addEventListener('pointerup',up,true);doc.addEventListener('pointercancel',cancel,true);doc.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();api.setTool('select')}});doc.addEventListener('click',e=>{if(!play){e.preventDefault();e.stopPropagation()}},true);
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
    const r=rect(selected);if(!r)return;gesture={kind:'resize',id:selected,pointer:e.pointerId,x:e.clientX,y:e.clientY,r,moved:false};e.preventDefault()
   }else{
    const n=WPScene.find(d.root,id||'page');if(!n)return;
    api.select(n.id);
    if(n.id==='page')return;
    const from=WPScene.locate(d.root,n.id),pr=rect(from.parent.id),r=rect(n.id);if(!pr||!r)return;
    gesture={kind:'move',id:n.id,parent:from.parent.id,pointer:e.pointerId,x:e.clientX,y:e.clientY,r,pr,moved:false};e.preventDefault()
   }
   try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
  function compute(g,x,y){
   const dx=x-g.x,dy=y-g.y;let layout,preview;
   if(g.kind==='section'||g.kind==='box'){
    const width=clamp(Math.abs(dx),24,Math.min(1600,Math.max(24,g.pr.width))),height=clamp(Math.abs(dy),24,1200);
    const left=clamp(Math.min(g.x,x)-g.pr.left,0,Math.min(1600,Math.max(0,g.pr.width-width))),top=clamp(Math.min(g.y,y)-g.pr.top,0,2400);
    layout=g.kind==='section'?{width:null,minHeight:height}:{width,minHeight:height,position:{x:left,y:top}};
    preview={left:g.pr.left+left,top:g.pr.top+top,width,height}
   }else if(g.kind==='resize'){
    const width=clamp(g.r.width+dx,24,1600),height=clamp(g.r.height+dy,24,1200);layout={width,minHeight:height};preview={left:g.r.left,top:g.r.top,width,height}
   }else{
    const width=Math.min(1600,Math.round(g.r.width)),left=clamp(g.r.left-g.pr.left+dx,0,Math.min(1600,Math.max(0,g.pr.width-width))),top=clamp(g.r.top-g.pr.top+dy,0,2400);
    layout={width:Math.max(24,width),minHeight:clamp(g.r.height,0,1200),position:{x:left,y:top}};preview={left:g.pr.left+left,top:g.pr.top+top,width:g.r.width,height:g.r.height}
   }
   return {layout,preview}
  }
  function move(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<4&&!g.moved)return;g.moved=true;g.last={x:e.clientX,y:e.clientY};e.preventDefault();if(!raf)raf=doc.defaultView.requestAnimationFrame(()=>{raf=0;if(gesture===g)box(draw,compute(g,g.last.x,g.last.y).preview)})}
  function up(e){const g=gesture;if(!g||e.pointerId!==g.pointer)return;const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=4;cancel();if(!moved)return;const {layout}=compute(g,e.clientX,e.clientY);if(g.kind==='section'||g.kind==='box'){const id='n'+api.state().nextId;api.commit({op:'add',parent:g.parent,kind:g.kind,layout},id);api.setTool('select')}else api.commit({op:'update',id:g.id,patch:{layout}},g.id)}
  frame.addEventListener('load',attach);
  return {refresh,setTool(v){cancel();tool=v;applyMode()},setPlay(v){cancel();play=v;applyMode()},cancel}
 }
 return {init}
})();