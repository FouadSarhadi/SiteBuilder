'use strict';
// Shared editor/delivery geometry. Free offset retains the native flow slot.
const WPSpatial=(()=>{
 const css='[data-wp-offset]{translate:var(--wp-offset-x,0px) var(--wp-offset-y,0px)!important}';
 function apply(el,requested){
  el.removeAttribute('data-wp-offset');el.style.removeProperty('--wp-offset-x');el.style.removeProperty('--wp-offset-y');
  if(!requested||el.hidden||!el.getClientRects().length)return {x:0,y:0};
  const region=el.closest('[data-region]');if(!region||region.hidden)return {x:0,y:0};
  const r=el.getBoundingClientRect(),b=region.getBoundingClientRect();
  if(!r.width||!r.height||!b.width||!b.height)return {x:0,y:0};
  const w=el.ownerDocument.documentElement.clientWidth;
  const minX=Math.ceil(Math.max(b.left,0)-r.left),maxX=Math.floor(Math.min(b.right,w)-r.right);
  const minY=Math.ceil(b.top-r.top),maxY=Math.floor(b.bottom-r.bottom);
  const clamp=(v,lo,hi)=>lo>hi?0:Math.min(hi,Math.max(lo,Math.round(v)));
  const x=clamp(requested.x,minX,maxX),y=clamp(requested.y,minY,maxY);
  el.dataset.wpOffset='free';el.style.setProperty('--wp-offset-x',x+'px');el.style.setProperty('--wp-offset-y',y+'px');return {x,y}
 }
 return {css,apply}
})();
