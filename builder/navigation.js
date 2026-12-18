'use strict';
// Workspace chrome: independent of project schema, history and renderer.
const WPBuilderNavigation=(()=>{
 const $=id=>document.getElementById(id);
 let api=null,collapsed=new Set(),lastSelection="",panels={left:true,right:true};
 const defaultWidths={left:230,right:260},minWidths={left:200,right:230},maxWidths={left:420,right:480},ratios={left:.30,right:.34};
 const widths={...defaultWidths},desktop=matchMedia("(min-width:851px)");
 let resizing=null, floating=false, position=null, moving=null;
 const preferenceKey="web-palette-builder-chrome-v1";
 function loadPreferences(){
  try{
   const saved=JSON.parse(localStorage.getItem(preferenceKey)||"null");
   if(!saved||saved.version!==1)return;
   for(const side of ["left","right"]){const v=saved.widths?.[side];if(Number.isFinite(v))widths[side]=Math.round(Math.min(maxWidths[side],Math.max(minWidths[side],v)))}
   floating=saved.floating===true;
   if(Number.isFinite(saved.position?.x)&&Number.isFinite(saved.position?.y))position={x:Math.max(0,Math.min(10000,saved.position.x)),y:Math.max(0,Math.min(10000,saved.position.y))}
  }catch{/* Blocked or malformed preferences must not block editing. */}
 }
 function savePreferences(){
  try{localStorage.setItem(preferenceKey,JSON.stringify({version:1,widths:{...widths},floating,position}))}catch{/* Session-local fallback. */}
 }
 function floatingActive(){return desktop.matches&&floating}
 function placeInspector(){
  if(!floatingActive()||!panels.right)return;
  const pane=$("workspace-right"),r=pane.getBoundingClientRect(),margin=8;
  const fallback={x:innerWidth-r.width-20,y:90},p=position||fallback;
  pane.style.setProperty("--float-x",Math.round(Math.max(margin,Math.min(Math.max(margin,innerWidth-r.width-margin),p.x)))+"px");
  pane.style.setProperty("--float-y",Math.round(Math.max(margin,Math.min(Math.max(margin,innerHeight-r.height-margin),p.y)))+"px");
 }
 function syncDock(){
  const main=document.querySelector("main"),active=floatingActive(),toggle=$("toggle-inspector-dock"),move=$("move-inspector");
  main.dataset.inspector=active?"floating":"docked";
  toggle.hidden=!desktop.matches;toggle.textContent=active?"Dock":"Float";toggle.setAttribute("aria-pressed",String(active));
  move.hidden=!active;placeInspector()
 }
 function setFloating(next){
  if(moving)finishMove(true);
  if(resizing?.side==="right")finishResize(true);
  floating=!!next;syncWidths();api?.resize();savePreferences()
 }
 function moveInspector(x,y){
  position={x,y};placeInspector();
  const r=$("workspace-right").getBoundingClientRect();position={x:Math.round(r.left),y:Math.round(r.top)}
 }
 function finishMove(cancel=false){
  if(!moving)return;
  const {id,previous}=moving;moving=null;
  const handle=$("move-inspector");
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  if(cancel){position=previous;placeInspector()}else savePreferences()
 }
 function initDock(){
  const handle=$("move-inspector");
  let suppressClick=false;
  $("toggle-inspector-dock").onclick=()=>setFloating(!floating);
  $("reset-workspace-layout").onclick=()=>{
   if(moving)finishMove(true);if(resizing)finishResize(true);
   Object.assign(widths,defaultWidths);position=null;floating=false;
   setPanel("left",true);setPanel("right",true);syncWidths();savePreferences()
  };
  handle.addEventListener("pointerdown",e=>{
   if(!floatingActive()||e.button!==0||moving)return;
   const r=$("workspace-right").getBoundingClientRect();
   suppressClick=false;moving={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,previous:position};
   handle.focus({preventScroll:true});handle.setPointerCapture(e.pointerId)
  });
  handle.addEventListener("pointermove",e=>{
   if(moving?.id!==e.pointerId)return;
   if(Math.abs(e.clientX-moving.x)+Math.abs(e.clientY-moving.y)>3)suppressClick=true;
   if(suppressClick)moveInspector(moving.left+e.clientX-moving.x,moving.top+e.clientY-moving.y)
  });
  handle.addEventListener("pointerup",e=>{if(moving?.id===e.pointerId)finishMove()});
  handle.addEventListener("pointercancel",e=>{if(moving?.id===e.pointerId)finishMove(true)});
  handle.addEventListener("lostpointercapture",()=>{if(moving)finishMove(true)});
  handle.addEventListener("click",e=>{if(suppressClick&&e.detail!==0){suppressClick=false;return}position=null;placeInspector();savePreferences()});
  handle.addEventListener("keydown",e=>{
   if(e.key==="Escape"&&moving){finishMove(true);e.preventDefault();e.stopPropagation();return}
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;
   const r=$("workspace-right").getBoundingClientRect(),step=e.shiftKey?32:8;
   e.preventDefault();e.stopPropagation();moveInspector(r.left+delta[0]*step,r.top+delta[1]*step);savePreferences()
  });
 }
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
   handle.hidden=!desktop.matches||!panels[side]||(side==="right"&&floatingActive());
  }
  syncDock()
 }
 function updateWidth(side,value){widths[side]=Math.round(Math.max(minWidths[side],Math.min(maxWidth(side),value)));syncWidths();api?.resize();if(!resizing)savePreferences()}
 function finishResize(cancel=false){
  if(!resizing)return;
  const {side,id,original}=resizing;resizing=null;
  const handle=$("resize-"+side);handle.classList.remove("resizing");
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  if(cancel){widths[side]=original;syncWidths();api?.resize()}else savePreferences()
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
  window.addEventListener("resize",()=>{if(resizing&&!desktop.matches)finishResize(true);if(moving&&!desktop.matches)finishMove(true);syncWidths();api?.resize()});
  syncWidths()
 }
 function setPanel(side,open,focus=false){
  if(!Object.hasOwn(panels,side))return;panels[side]=!!open;const pane=$(side==="left"?"workspace-left":"workspace-right"),toggle=$("toggle-"+side);
  if(!open&&(pane.contains(document.activeElement)||document.activeElement===$("resize-"+side)))toggle.focus({preventScroll:true});
  if(!open&&resizing?.side===side)finishResize(true);
  if(!open&&side==="right"&&moving)finishMove(true);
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
  const changed=key!==lastSelection;
  if(changed){reveal(root,ids);lastSelection=key}
  const matching=new Set();
  host.replaceChildren();let count=0;
  function walk(n,depth){
   if(query){
    if(!matches(n,query)){n.children.forEach(child=>walk(child,0));return}
    matching.add(n.id);depth=0
   }
   count++;
   const row=document.createElement("div");row.className="layer-row";row.style.setProperty("--depth",Math.min(depth,8));row.dataset.layerRow=n.id;
   const hasChildren=!query&&n.children.length>0,expanded=!!query||!collapsed.has(n.id);
   if(hasChildren){const arrow=document.createElement("button");arrow.type="button";arrow.className="layer-branch";arrow.dataset.branch=n.id;arrow.textContent=expanded?"▾":"▸";arrow.setAttribute("aria-expanded",String(expanded));arrow.setAttribute("aria-label",(expanded?"Collapse ":"Expand ")+n.name);arrow.disabled=!!query;arrow.onclick=()=>{if(collapsed.has(n.id))collapsed.delete(n.id);else collapsed.add(n.id);render();host.querySelector('[data-branch="'+n.id+'"]')?.focus({preventScroll:true})};row.append(arrow)}else{const spacer=document.createElement("span");spacer.className="layer-spacer";spacer.setAttribute("aria-hidden","true");row.append(spacer)}
   const b=document.createElement("button");b.type="button";b.className="layer";b.dataset.id=n.id;b.title=n.name+" · "+n.kind+" · "+n.id;b.textContent=n.name+" · "+n.kind;const symbol=WPBuilderWorkflow.layerIcon(n.kind);if(symbol)b.prepend(symbol);b.setAttribute("aria-pressed",String(ids.includes(n.id)));if(query&&matching.has(n.id))b.dataset.match="true";
   b.onclick=e=>layerClick(e,n,b);
   b.oncontextmenu=e=>menu(e,n,b);
   b.onkeydown=e=>{
    if(e.key==="F2"&&n.id!=="page"){e.preventDefault();rename(b,n);return}
    if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){menu(e,n,b);return}
    if(!e.altKey&&ids.includes(n.id)&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){const step=api.nudgeStep(e.shiftKey);if(api.nudge(e.key==="ArrowLeft"?-step:e.key==="ArrowRight"?step:0,e.key==="ArrowUp"?-step:e.key==="ArrowDown"?step:0)){e.preventDefault();return}}
    // Preserve arrow nudging for selected free objects; navigate the visible tree with Alt+arrow.
    if(e.altKey&&["ArrowUp","ArrowDown"].includes(e.key)){const buttons=[...host.querySelectorAll(".layer")],index=buttons.indexOf(b),next=buttons[index+(e.key==="ArrowUp"?-1:1)];if(next){e.preventDefault();next.focus()}}
   };
   row.append(b);host.append(row);if(expanded)n.children.forEach(c=>walk(c,depth+1))
  }
  walk(root,0);
  if(changed&&!fromLayer)host.querySelector('[data-id="'+selected+'"]')?.scrollIntoView({block:"nearest"});
  $("layer-count").textContent=query?matching.size+(matching.size===1?" match":" matches"):count+" / "+valid.size+" layers";
  if(!count){const empty=document.createElement("p");empty.className="note";empty.textContent="No matching layers.";host.append(empty)}
  const breadcrumb=$("selection-path");breadcrumb.replaceChildren();const trail=path(root,selected);
  for(const [index,n] of trail.entries()){if(index){const sep=document.createElement("span");sep.textContent="/";sep.setAttribute("aria-hidden","true");breadcrumb.append(sep)}const b=document.createElement("button");b.type="button";b.textContent=n.name;b.title=n.kind+" · "+n.id;if(index===trail.length-1)b.setAttribute("aria-current","true");b.onclick=()=>{api.select(n.id);revealSelected()};breadcrumb.append(b)}
  if(ids.length>1){const extra=document.createElement("span");extra.textContent="+"+(ids.length-1);breadcrumb.append(extra)}
  $("layer-reveal").disabled=!selected;
  if(focusToggle)host.querySelector('[data-branch="'+focusToggle+'"]')?.focus({preventScroll:true});else if(focusId)host.querySelector('[data-id="'+focusId+'"]')?.focus({preventScroll:true});
 }
 function revealSelected(){const root=api.state().root,ids=api.selection();revealLayers();$("layer-search").value="";reveal(root,ids);render();const b=$("layers").querySelector('[data-id="'+ids[0]+'"]');b?.scrollIntoView({block:"nearest"});b?.focus({preventScroll:true})}
 function initCompactChrome(){for(const [id,selector,label] of [["mobile-more-commands",".command-bar","More"],["mobile-more-tools",".canvas-toolbar","More tools"]]){const b=$(id),host=document.querySelector(selector);b.onclick=()=>{const open=host.dataset.expanded!=="true";host.dataset.expanded=String(open);b.setAttribute("aria-expanded",String(open));b.textContent=open?"Less":label;api.resize()}}}
 function revealCompactTarget(target){if(!target||!matchMedia("(max-width:850px)").matches)return;for(const [selector,id] of [[".command-bar","mobile-more-commands"],[".canvas-toolbar","mobile-more-tools"]]){const host=target.closest(selector);if(host&&host.dataset.expanded!=="true")$(id).click()}}
 let lastClick=null,fromLayer=false;
 function layerClick(e,n,button){
  const now=performance.now(),elapsed=lastClick?.id===n.id?now-lastClick.time:Infinity;
  lastClick=e.detail?{id:n.id,time:now}:null;
  if(api.selection().length===1&&api.selection()[0]===n.id&&e.detail&&!e.ctrlKey&&!e.metaKey&&elapsed<1500){
   lastClick=null;
   if(elapsed<480)api.jump(n.id);else if(n.id!=="page")rename(button,n);
   return
  }
  // Keep the row under the pointer until the second click, even when
  // expanding the inspector changes the height of the layers pane.
  const top=button.getBoundingClientRect().top;
  fromLayer=true;
  try{api.select(n.id,e.ctrlKey||e.metaKey)}finally{fromLayer=false}
  const row=$("layers").querySelector('[data-id="'+n.id+'"]');
  if(row)$("layers").scrollTop+=row.getBoundingClientRect().top-top;
  $("layers").querySelector('[data-id="'+n.id+'"]')?.focus({preventScroll:true})
 }
 function rename(button,n){
  const input=document.createElement("input");input.value=n.name;input.maxLength=80;
  input.setAttribute("aria-label","Rename layer");input.style.cssText="width:100%;min-width:0";
  button.replaceWith(input);input.focus();input.select();
  let done=false;
  function finish(save){
   if(done)return;done=true;
   const name=input.value.trim();
   if(save&&name&&name!==n.name)api.rename(n.id,name);else input.replaceWith(button)
  }
  input.onblur=()=>finish(true);
  input.onkeydown=e=>{if(["Enter","Escape"].includes(e.key)){e.preventDefault();finish(e.key==="Enter")}}
 }
 function menu(e,n,b){
  e.preventDefault();lastClick=null;
  const dialog=document.createElement("dialog");dialog.className="layer-options";dialog.setAttribute("aria-label",n.name+" actions");
  const rect=b.getBoundingClientRect();
  const items=api.layerActions(n);
  if(n.id!=="page")items.unshift(["Rename",()=>{
   revealLayers();
   if(!b.matches(".layer")){$("layer-search").value="";reveal(api.state().root,[n.id]);render()}
   const row=$("layers").querySelector('[data-id="'+n.id+'"]');
   if(row){row.scrollIntoView({block:"nearest"});rename(row,n)}
  }]);
  items.unshift(["Show on canvas",()=>api.jump(n.id)]);
  for(const [label,run] of items){
   const item=document.createElement("button");item.textContent=label;
   item.onclick=()=>{dialog.close();run()};dialog.append(item)
  }
  document.body.append(dialog);dialog.onclose=()=>dialog.remove();
  dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
  dialog.showModal();
  dialog.style.left=Math.max(0,Math.min(e.clientX||rect.left,innerWidth-dialog.offsetWidth))+"px";
  dialog.style.top=Math.max(0,Math.min(e.clientY||rect.top,innerHeight-dialog.offsetHeight))+"px"
 }
 function reset(){lastClick=null;collapsed.clear();lastSelection="";$("layer-search").value=""}
 function canvasMenu(id,x,y){
  const node=WPScene.find(api.state().root,id);if(!node)return;
  const frame=$("preview"),r=frame.getBoundingClientRect();
  const trigger=$("layers").querySelector('[data-id="'+id+'"]')||frame;
  menu({preventDefault(){},clientX:r.left+x*r.width/frame.offsetWidth,clientY:r.top+y*r.height/frame.offsetHeight},node,trigger)
 }
 function init(callbacks){api=callbacks;
  const pane=$("workspace-right");
  const fitPane=()=>{if(desktop.matches&&!floatingActive())pane.style.setProperty("--pane-room",Math.max(150,window.innerHeight-Math.max(0,pane.getBoundingClientRect().top)-8)+"px")};
  new ResizeObserver(fitPane).observe(document.querySelector(".editor-header"));
  window.addEventListener("resize",fitPane);window.addEventListener("scroll",fitPane,{passive:true});fitPane();
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#layers .layer"))lastClick=null},true);
  initCompactChrome();loadPreferences();initDock();initResizers();$("mobile-open-layers").onclick=()=>jumpToPanel("left");$("mobile-open-properties").onclick=()=>jumpToPanel("right");$("mobile-back-layers").onclick=()=>returnToCanvas("left");$("mobile-back-properties").onclick=()=>returnToCanvas("right");$("toggle-left").onclick=()=>setPanel("left",!panels.left);$("toggle-right").onclick=()=>setPanel("right",!panels.right);$("layer-search").addEventListener("input",render);$("layer-search-clear").onclick=()=>{$("layer-search").value="";render();$("layer-search").focus()};$("layer-expand-all").onclick=()=>{collapsed.clear();$("layer-search").value="";render()};$("layer-collapse-all").onclick=()=>{const root=api.state().root;collapsed.clear();function walk(n){if(n.id!=="page"&&n.children.length)collapsed.add(n.id);n.children.forEach(walk)}walk(root);$("layer-search").value="";render()};$("layer-reveal").onclick=revealSelected}
 return {init,render,reset,canvasMenu,revealInspector,revealLayers,setPanel,revealCompactTarget}
})();