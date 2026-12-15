'use strict';
// Shared editor/delivery geometry. Retained-flow offsets and explicit parent-frame absolute placement.
const WPSpatial=(()=>{
 const css=`
[data-wp-position-frame]{position:relative!important;min-height:var(--wp-frame-min-height)!important;isolation:isolate}
[data-wp-offset=free]{translate:var(--wp-offset-x,0px) var(--wp-offset-y,0px)!important}
[data-wp-offset=absolute]{position:absolute!important;inset:auto!important;left:var(--wp-offset-x,0px)!important;top:var(--wp-offset-y,0px)!important;right:auto!important;bottom:auto!important;width:var(--wp-position-width)!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:var(--wp-position-height)!important;max-height:none!important;box-sizing:border-box!important;margin:0!important;grid-area:auto!important;translate:none!important;z-index:var(--wp-position-z)!important;overflow-wrap:anywhere}
[data-wp-offset=absolute].hero-art{height:var(--wp-position-height)!important;aspect-ratio:auto!important}
`;
 // Origin markers are transient and are restored before group ordering or cloning.
 // These functions are self-contained for serialization into the offline runtime.
 function restore(doc){
  const markers=[...doc.querySelectorAll('[data-wp-origin]')];if(!markers.length)return;
  const layers=new Map([...doc.querySelectorAll('[data-wp-component]')].map(el=>[el.dataset.wpComponent,el]));
  for(const marker of markers){const el=layers.get(marker.dataset.wpOrigin);if(el&&marker.parentElement)marker.after(el);marker.remove()}
 }
 function targetFrame(el,id){
  if(!el)return null;
  const region=el.closest('[data-region="home"]'),key=el.dataset.wpComponent;
  if(id==='native'||!id){
   const origin=[...el.ownerDocument.querySelectorAll('[data-wp-origin]')].find(n=>n.dataset.wpOrigin===key);return origin?.parentElement||el.parentElement
  }
  if(!region)return null;
  if(id==='hero-layout'&&['home:heroTitle','home:heroBody'].includes(key))return region.querySelector('.hero-layout');
  if(id==='hero-copy'&&key==='home:art')return region.querySelector('.hero-copy');
  return null
 }
 function prepare(doc,entries,restoreOrigins,target){
  restoreOrigins(doc);
  for(const el of doc.querySelectorAll('[data-wp-offset]')){el.removeAttribute('data-wp-offset');for(const k of ['--wp-offset-x','--wp-offset-y','--wp-position-width','--wp-position-height','--wp-position-z'])el.style.removeProperty(k)}
  for(const frame of doc.querySelectorAll('[data-wp-position-frame]')){frame.removeAttribute('data-wp-position-frame');frame.style.removeProperty('--wp-frame-min-height')}
  for(const [el,value] of entries){if(value?.mode!=='absolute'||!value.frame||el.hidden||!el.getClientRects().length)continue;const frame=target(el,value.frame);if(!frame||frame===el.parentElement||el.contains(frame)||!frame.getClientRects().length)continue;const marker=doc.createElement('span');marker.hidden=true;marker.dataset.wpOrigin=el.dataset.wpComponent;el.before(marker);frame.append(el)}
  const frames=new Map();
  for(const [el,value] of entries){if(value?.mode!=='absolute'||el.hidden||!el.getClientRects().length)continue;const frame=el.parentElement;if(!frame||!el.closest('[data-region]'))continue;frames.set(frame,Math.max(frames.get(frame)||0,value.frameHeight))}
  for(const [frame,height] of frames){frame.dataset.wpPositionFrame='true';frame.style.setProperty('--wp-frame-min-height',height+'px')}
 }
 function apply(el,requested){
  if(!requested||el.hidden||!el.getClientRects().length)return {x:0,y:0};
  const region=el.closest('[data-region]');if(!region||region.hidden)return {x:0,y:0};
  const clamp=(v,lo,hi)=>lo>hi?0:Math.min(hi,Math.max(lo,Math.round(v)));
  if(requested.mode==='absolute'){
   const frame=el.parentElement;if(!frame?.hasAttribute('data-wp-position-frame'))return requested;
   const width=clamp(requested.width,1,Math.max(1,Math.min(1600,frame.clientWidth))),height=clamp(requested.height,24,1200);
   el.dataset.wpOffset='absolute';el.style.setProperty('--wp-position-width',width+'px');el.style.setProperty('--wp-position-height',height+'px');el.style.setProperty('--wp-position-z',String(requested.z));
   el.style.setProperty('--wp-offset-x','0px');el.style.setProperty('--wp-offset-y','0px');
   const actualHeight=Math.ceil(el.getBoundingClientRect().height),required=Math.max(requested.frameHeight,actualHeight);
   if(frame.clientHeight<required)frame.style.setProperty('--wp-frame-min-height',required+'px');
   const x=clamp(requested.x,0,Math.min(2000,Math.max(0,frame.clientWidth-width))),y=clamp(requested.y,0,Math.min(2000,Math.max(0,frame.clientHeight-actualHeight)));
   el.style.setProperty('--wp-offset-x',x+'px');el.style.setProperty('--wp-offset-y',y+'px');return {...requested,x,y}
  }
  el.removeAttribute('data-wp-offset');el.style.removeProperty('--wp-offset-x');el.style.removeProperty('--wp-offset-y');
  const r=el.getBoundingClientRect(),b=region.getBoundingClientRect();
  if(!r.width||!r.height||!b.width||!b.height)return {x:0,y:0};
  const w=el.ownerDocument.documentElement.clientWidth;
  const minX=Math.max(-480,Math.ceil(Math.max(b.left,0)-r.left)),maxX=Math.min(480,Math.floor(Math.min(b.right,w)-r.right));
  const minY=Math.max(-480,Math.ceil(b.top-r.top)),maxY=Math.min(480,Math.floor(b.bottom-r.bottom));
  const x=clamp(requested.x,minX,maxX),y=clamp(requested.y,minY,maxY);
  el.dataset.wpOffset='free';el.style.setProperty('--wp-offset-x',x+'px');el.style.setProperty('--wp-offset-y',y+'px');return {x,y}
 }
 function resized(el,original,start,dx,dy,snap=8){
  const frame=el.parentElement,round=v=>Math.round(v/snap)*snap;
  // The south-east corner moves; preserve the top-left where possible.
  const width=Math.max(24,Math.min(1600,Math.max(24,frame.clientWidth-start.x),round(start.width+dx)));
  const height=Math.max(24,Math.min(1200,round(start.height+dy)));
  return {...original,x:start.x,y:start.y,width,height,frameHeight:Math.min(2000,Math.max(original.frameHeight,start.y+height))}
 }
 // Candidate guide coordinates are measured once at gesture start.
 // Compare physical left/center/right and top/center/bottom in iframe CSS pixels.
 function guides(el){
  const frame=el.parentElement,b=frame.getBoundingClientRect(),xs=[b.left,b.left+b.width/2,b.right],ys=[b.top,b.top+b.height/2,b.bottom];
  for(const sibling of frame.children){if(sibling===el||sibling.hidden||!sibling.getClientRects().length)continue;const r=sibling.getBoundingClientRect();if(r.width<=0||r.height<=0)continue;xs.push(r.left,r.left+r.width/2,r.right);ys.push(r.top,r.top+r.height/2,r.bottom)}
  const r=el.getBoundingClientRect();return {xs,ys,rect:{left:r.left,top:r.top,width:r.width,height:r.height}}
 }
 function snapMove(g,dx,dy,alt=false){
  if(alt)return {dx:Math.round(dx),dy:Math.round(dy),xGuide:null,yGuide:null};
  const axis=(delta,base,size,targets)=>{let best=null;for(const anchor of [base,base+size/2,base+size])for(const target of targets){const diff=target-anchor-delta;if(Math.abs(diff)<=6&&(best===null||Math.abs(diff)<Math.abs(best.diff)))best={diff,target}}return best?{delta:Math.round(delta+best.diff),guide:best.target}:{delta:Math.round(delta/8)*8,guide:null}};
  const x=axis(dx,g.rect.left,g.rect.width,g.xs),y=axis(dy,g.rect.top,g.rect.height,g.ys);
  return {dx:x.delta,dy:y.delta,xGuide:x.guide,yGuide:y.guide}
 }
 function capture(el,frame=el?.parentElement){
  if(!el?.getClientRects().length||!frame?.getClientRects().length)return null;
  const r=el.getBoundingClientRect(),b=frame.getBoundingClientRect();
  return {mode:'absolute',x:Math.max(0,Math.round(r.left-b.left-frame.clientLeft)),y:Math.max(0,Math.round(r.top-b.top-frame.clientTop)),width:Math.round(r.width),height:Math.round(r.height),frameHeight:Math.round(frame.clientHeight),z:1}
 }
 return {css,prepare,restore,targetFrame,apply,capture,resized,guides,snapMove}
})();
