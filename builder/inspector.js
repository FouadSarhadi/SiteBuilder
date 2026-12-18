'use strict';
// Guided views share the same controls, callbacks and scene history.
const WPInspector=(()=>{
 const $=id=>document.getElementById(id);
 function el(tag,cls,text){
  const node=document.createElement(tag);node.className=cls;
  if(text)node.textContent=text;
  return node
 }
 function button(cls,title,click){
  const node=el("button",cls,title);node.type="button";node.onclick=click;return node
 }
 // Small silhouettes identify a family. The adjacent iframe renders the real component.
 const drawings={
  section:'M8 4H92V46H8Z M8 15H92 M17 24H50 M17 31H40 M64 22H84V39H64Z',
  box:'M23 6H77V44H23Z M30 13H70V37H30Z',
  group:'M9 6H91V44H9Z M17 14H44V36H17Z M53 14H83V23H53Z M53 30H75',
  card:'M26 4H74V46H26Z M32 10H68V24H32Z M32 31H63 M32 38H49',
  heading:'M18 10V40 M40 10V40 M18 25H40 M53 17L61 10V40 M53 40H69',
  text:'M14 12H86 M14 21H72 M14 30H86 M14 39H54',
  image:'M16 5H84V45H16Z M17 38L38 18L56 36L67 26L83 42 M62 15a4 4 0 1 1 0 .1',
  navbar:'M4 14H96V36H4Z M12 21H20V29H12Z M37 25H46 M53 25H62 M70 21H87V29H70Z',
  link:'M22 20H57 M22 29H57 M65 30L80 15 M68 15H80V27',
  button:'M16 12H84V38H16Z M28 25H52 M61 25H72 M67 20L72 25L67 30',
  accordion:'M12 7H88V43H12Z M12 21H88 M22 14H46 M73 12L77 16L81 12 M22 29H70 M22 35H50',
  tabs:'M8 18H92V44H8Z M8 18V6H33V18 M42 12H57 M68 12H83 M17 27H60 M17 35H40',
  carousel:'M23 7H77V39H23Z M14 17L8 23L14 29 M86 17L92 23L86 29 M43 45H47 M53 45H57',
  gallery:'M8 7H38V43H8Z M45 7H92V22H45Z M45 28H65V43H45Z M71 28H92V43H71Z',
  table:'M10 6H90V44H10Z M10 18H90 M10 31H90 M40 6V44 M66 6V44',
  form:'M20 5H80V15H20Z M20 22H80V32H20Z M20 38H46V46H20Z'
 };
 function tile(kind){
  const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");
  icon.setAttribute("viewBox","0 0 100 50");icon.setAttribute("aria-hidden","true");icon.classList.add("component-sketch");
  const path=document.createElementNS(icon.namespaceURI,"path");path.setAttribute("d",drawings[kind]||drawings.box);icon.append(path);return icon
 }
 function library(mode){
  let row=$("library-switch");
  if(!row){
   row=el("div","library-switch");row.id="library-switch";
   row.append(el("strong","","Building blocks · 16"),button("","Section layouts · 41 →",()=>{
    $("component-browser").close();
    requestAnimationFrame(()=>$("live-launch").openTool("section"))
   }));
   $("component-match-count").before(row)
  }
  row.hidden=mode==="convert"
 }
 function spacing(layout){
  const fields=["margin","padding","gap"].map(id=>$(id)).filter(input=>input&&layout.contains(input));
  if(!fields.length||layout.querySelector(".space-editor"))return;
  const block=el("div","space-editor"),title=el("div","space-title","Spacing");
  title.append(el("span","","px"));block.append(title);
  const diagram=el("div","space-diagram"),inner=el("div","space-inner");
  diagram.setAttribute("aria-hidden","true");
  inner.append(el("span","","A"),el("span","","B"));diagram.append(inner);block.append(diagram);
  const labels={margin:["Margin","Outside, above and below"],padding:["Padding","Inside the edges"],gap:["Gap","Between children"]};
  fields[0].closest(".help-field").before(block);
  function draw(){
   const scaled=id=>Math.min(18,Math.max(0,Number($(id)?.value||0)/2));
   diagram.style.paddingBlock=4+scaled("margin")+"px";
   inner.style.padding=4+scaled("padding")+"px";inner.style.gap=scaled("gap")+"px";
  }
  for(const input of fields){
   const row=input.closest(".help-field"),label=row.querySelector("label"),[name,hint]=labels[input.id];
   const words=el("span","space-name",name);words.append(el("small","",hint));
   label.firstChild.replaceWith(words);input.min=0;input.max=96;
   input.addEventListener("input",draw);block.append(row)
  }
  draw()
 }
 function materials(){
  const select=$("library-recipe");if(!select||$("surface-samples"))return;
  const grid=el("div","surface-samples");grid.id="surface-samples";
  grid.setAttribute("role","group");grid.setAttribute("aria-label","Material shortcuts");
  for(const key of ["minimal","glass","neobrutal","clay","editorial","neumorph"]){
   const option=[...select.options].find(o=>o.value===key);if(!option)continue;
   const item=button("",option.textContent,()=>{
    select.value=key;select.dispatchEvent(new Event("change",{bubbles:true}));
    $("surface-samples")?.querySelector('[data-surface="'+key+'"]')?.focus({preventScroll:true})
   });
   item.dataset.surface=key;item.setAttribute("aria-pressed",String(select.value===key));
   item.title="Select "+option.textContent+". Preview material shows the actual result before applying.";
   const sample=el("span","surface-chip");sample.setAttribute("aria-hidden","true");item.prepend(sample);grid.append(item)
  }
  select.closest(".help-field").before(grid)
 }
 function enhance(){
  const layout=$("panel-layout");if(!layout)return;
  spacing(layout);materials();
  for(const [id,title] of [["inspect-appearance","Design"],["inspect-behavior","Actions"],["inspect-html","HTML"]]){
   if($(id))$(id).textContent=title
  }
 }
 function popup(tab,choose,restore){
  if($("quick-inspector"))return;
  const host=$("properties"),marker=document.createComment("inspector position");
  host.before(marker);
  const dialog=el("dialog","");dialog.id="quick-inspector";dialog.setAttribute("aria-label","Quick edit");
  const bar=el("div","quick-header");bar.append(el("strong","","Quick edit"),button("","Done",()=>dialog.close()));
  dialog.append(bar,host);document.body.append(dialog);
  dialog.onclose=()=>{
   marker.replaceWith(host);dialog.remove();restore();
   $("preview").contentDocument?.querySelector(".builder-quick-toggle")?.focus({preventScroll:true})
  };
  dialog.showModal();choose(tab);$("inspect-"+tab)?.focus()
 }
 return {enhance,tile,library,popup}
})();
