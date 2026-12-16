'use strict';
// Workspace chrome: independent of project schema, history and renderer.
const WPBuilderNavigation=(()=>{
 const $=id=>document.getElementById(id);
 let api=null,collapsed=new Set(),lastSelection="",panels={left:true,right:true};
 const defaultWidths={left:230,right:260},minWidths={left:200,right:230},maxWidths={left:420,right:480},ratios={left:.30,right:.34};
 const widths={...defaultWidths},desktop=matchMedia("(min-width:851px)");
 let resizing=null;
 function maxWidth(side){return Math.max(minWidths[side],Math.min(maxWidths[side],Math.floor(innerWidth*ratios[side])))}
 function currentWidth(side){return Math.max(minWidths[side],Math.min(maxWidth(side),widths[side]))}
 function syncWidths(){
  const main=document.querySelector("main");
  for(const side of ["left","right"]){
   const value=currentWidth(side),handle=$("resize-"+side);
   main.style.setProperty("--panel-"+side,value+"px");
   handle.setAttribute("aria-valuemax",String(maxWidth(side)));
   handle.setAttribute("aria-valuenow",String(value));
   handle.setAttribute("aria-valuetext",value+" pixels");
   handle.hidden=!desktop.matches||!panels[side];
  }
 }
 function updateWidth(side,value){widths[side]=Math.round(Math.max(minWidths[side],Math.min(maxWidth(side),value)));syncWidths();api?.resize()}
 function finishResize(cancel=false){
  if(!resizing)return;
  const {side,id,original}=resizing;resizing=null;
  const handle=$("resize-"+side);handle.classList.remove("resizing");
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  if(cancel){widths[side]=original;syncWidths();api?.resize()}
 }
 function initResizers(){
  for(const side of ["left","right"]){
   const handle=$("resize-"+side),direction=side==="left"?1:-1;
   handle.addEventListener("pointerdown",e=>{
    if(!desktop.matches||!panels[side]||e.button!==0||resizing)return;
    resizing={side,id:e.pointerId,x:e.clientX,start:currentWidth(side),original:widths[side]};
    handle.focus({preventScroll:true});handle.setPointerCapture(e.pointerId);handle.classList.add("resizing");e.preventDefault()
   });
   handle.addEventListener("pointermove",e=>{if(resizing?.side===side&&resizing.id===e.pointerId)updateWidth(side,resizing.start+direction*(e.clientX-resizing.x))});
   handle.addEventListener("pointerup",e=>{if(resizing?.side===side&&resizing.id===e.pointerId)finishResize()});
   handle.addEventListener("pointercancel",e=>{if(resizing?.side===side&&resizing.id===e.pointerId)finishResize(true)});
   handle.addEventListener("lostpointercapture",()=>{if(resizing?.side===side)finishResize(true)});
   handle.addEventListener("dblclick",()=>updateWidth(side,defaultWidths[side]));
   handle.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&resizing?.side===side){finishResize(true);e.preventDefault();e.stopPropagation();return}
    const step=e.shiftKey?32:8;
    const value=e.key==="Home"?minWidths[side]:e.key==="End"?maxWidth(side):e.key==="ArrowLeft"?currentWidth(side)-direction*step:e.key==="ArrowRight"?currentWidth(side)+direction*step:null;
    if(value!==null){e.preventDefault();e.stopPropagation();updateWidth(side,value)}
   });
  }
  window.addEventListener("resize",()=>{if(resizing&&!desktop.matches)finishResize(true);syncWidths();api?.resize()});
  syncWidths()
 }
 function setPanel(side,open,focus=false){
  if(!Object.hasOwn(panels,side))return;panels[side]=!!open;const pane=$(side==="left"?"workspace-left":"workspace-right"),toggle=$("toggle-"+side);
  if(!open&&(pane.contains(document.activeElement)||document.activeElement===$("resize-"+side)))toggle.focus({preventScroll:true});
  if(!open&&resizing?.side===side)finishResize(true);
  pane.hidden=!open;toggle.setAttribute("aria-expanded",String(!!open));document.querySelector("main").dataset[side]=open?"open":"closed";
  toggle.textContent=(open?"Hide ":"Show ")+(side==="left"?"layers":"properties");
  if(open&&focus)pane.querySelector(side==="left"?"#layer-search":"#property-search")?.focus({preventScroll:true});
  syncWidths();api?.resize();
 }
 // On stacked layouts, reveal the destination and move both focus and viewport.
 function jumpToPanel(side){
  setPanel(side,true);
  const target=$(side==="left"?"layer-search":"property-search");
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:"center",inline:"nearest"});
 }
 function returnToCanvas(side){
  const target=$(side==="left"?"mobile-open-layers":"mobile-open-properties");
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:"center",inline:"nearest"});
 }
 function revealInspector(){if(!panels.right)setPanel("right",true)}
 function revealLayers(){if(!panels.left)setPanel("left",true)}
 function path(root,id){const out=[];function visit(n){out.push(n);if(n.id===id)return true;for(const c of n.children)if(visit(c))return true;out.pop();return false}return visit(root)?out:[]}
 function reveal(root,ids){for(const id of ids)for(const n of path(root,id).slice(0,-1))collapsed.delete(n.id)}
 function matches(n,q){return (n.name+" "+n.kind+" "+n.id).toLowerCase().includes(q)}
 function render(){
  if(!api)return;
  const root=api.state().root,ids=api.selection(),selected=ids[0],key=ids.join(","),query=$("layer-search").value.trim().toLowerCase(),host=$("layers"),focusId=document.activeElement?.dataset?.id,focusToggle=document.activeElement?.dataset?.branch;
  const valid=new Set();function visit(n){valid.add(n.id);n.children.forEach(visit)}visit(root);collapsed=new Set([...collapsed].filter(id=>valid.has(id)));
  if(key!==lastSelection){reveal(root,ids);lastSelection=key}
  const matching=new Set(),visible=new Set();if(query){function filter(n){const own=matches(n,query);if(own)matching.add(n.id);let child=false;for(const c of n.children)if(filter(c))child=true;if(own||child)visible.add(n.id);return own||child}filter(root)}
  host.replaceChildren();let count=0;
  function walk(n,depth){
   if(query&&!visible.has(n.id))return;count++;
   const row=document.createElement("div");row.className="layer-row";row.style.setProperty("--depth",Math.min(depth,8));row.dataset.layerRow=n.id;
   const hasChildren=n.children.length>0,expanded=query?true:!collapsed.has(n.id);
   if(hasChildren){const arrow=document.createElement("button");arrow.type="button";arrow.className="layer-branch";arrow.dataset.branch=n.id;arrow.textContent=expanded?"▾":"▸";arrow.setAttribute("aria-expanded",String(expanded));arrow.setAttribute("aria-label",(expanded?"Collapse ":"Expand ")+n.name);arrow.disabled=!!query;arrow.onclick=()=>{if(collapsed.has(n.id))collapsed.delete(n.id);else collapsed.add(n.id);render();host.querySelector('[data-branch="'+n.id+'"]')?.focus({preventScroll:true})};row.append(arrow)}else{const spacer=document.createElement("span");spacer.className="layer-spacer";spacer.setAttribute("aria-hidden","true");row.append(spacer)}
   const b=document.createElement("button");b.type="button";b.className="layer";b.dataset.id=n.id;b.title=n.name+" · "+n.kind+" · "+n.id;b.textContent=n.name+" · "+n.kind;b.setAttribute("aria-pressed",String(ids.includes(n.id)));if(query&&matching.has(n.id))b.dataset.match="true";
   b.onclick=e=>{api.select(n.id,e.ctrlKey||e.metaKey);host.querySelector('[data-id="'+n.id+'"]')?.focus({preventScroll:true})};
   b.onkeydown=e=>{
    if(!e.altKey&&ids.includes(n.id)&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){const step=e.shiftKey?24:8;if(api.nudge(e.key==="ArrowLeft"?-step:e.key==="ArrowRight"?step:0,e.key==="ArrowUp"?-step:e.key==="ArrowDown"?step:0)){e.preventDefault();return}}
    // Preserve arrow nudging for selected free objects; navigate the visible tree with Alt+arrow.
    if(e.altKey&&["ArrowUp","ArrowDown"].includes(e.key)){const buttons=[...host.querySelectorAll(".layer")],index=buttons.indexOf(b),next=buttons[index+(e.key==="ArrowUp"?-1:1)];if(next){e.preventDefault();next.focus()}}
   };
   row.append(b);host.append(row);if(expanded)n.children.forEach(c=>walk(c,depth+1))
  }
  walk(root,0);$("layer-count").textContent=query?matching.size+(matching.size===1?" match":" matches"):count+" / "+valid.size+" layers";
  if(!count){const empty=document.createElement("p");empty.className="note";empty.textContent="No matching layers.";host.append(empty)}
  const breadcrumb=$("selection-path");breadcrumb.replaceChildren();const trail=path(root,selected);
  for(const [index,n] of trail.entries()){if(index){const sep=document.createElement("span");sep.textContent="/";sep.setAttribute("aria-hidden","true");breadcrumb.append(sep)}const b=document.createElement("button");b.type="button";b.textContent=n.name;b.title=n.kind+" · "+n.id;if(index===trail.length-1)b.setAttribute("aria-current","true");b.onclick=()=>{api.select(n.id);revealSelected()};breadcrumb.append(b)}
  if(ids.length>1){const extra=document.createElement("span");extra.textContent="+"+(ids.length-1);breadcrumb.append(extra)}
  $("layer-reveal").disabled=!selected;
  if(focusToggle)host.querySelector('[data-branch="'+focusToggle+'"]')?.focus({preventScroll:true});else if(focusId)host.querySelector('[data-id="'+focusId+'"]')?.focus({preventScroll:true});
 }
 function revealSelected(){const root=api.state().root,ids=api.selection();revealLayers();$("layer-search").value="";reveal(root,ids);render();const b=$("layers").querySelector('[data-id="'+ids[0]+'"]');b?.scrollIntoView({block:"nearest"});b?.focus({preventScroll:true})}
 function reset(){collapsed.clear();lastSelection="";$("layer-search").value=""}
 function init(callbacks){api=callbacks;initResizers();$("mobile-open-layers").onclick=()=>jumpToPanel("left");$("mobile-open-properties").onclick=()=>jumpToPanel("right");$("mobile-back-layers").onclick=()=>returnToCanvas("left");$("mobile-back-properties").onclick=()=>returnToCanvas("right");$("toggle-left").onclick=()=>setPanel("left",!panels.left);$("toggle-right").onclick=()=>setPanel("right",!panels.right);$("layer-search").addEventListener("input",render);$("layer-search-clear").onclick=()=>{$("layer-search").value="";render();$("layer-search").focus()};$("layer-expand-all").onclick=()=>{collapsed.clear();$("layer-search").value="";render()};$("layer-collapse-all").onclick=()=>{const root=api.state().root;collapsed.clear();function walk(n){if(n.id!=="page"&&n.children.length)collapsed.add(n.id);n.children.forEach(walk)}walk(root);$("layer-search").value="";render()};$("layer-reveal").onclick=revealSelected}
 return {init,render,reset,revealInspector,revealLayers,setPanel}
})();