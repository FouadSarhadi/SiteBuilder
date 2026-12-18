'use strict';
// Guided workspace migration: editor chrome only, same scene/history/storage/compiler.
const WPBuilderWorkflow=(()=>{
 const $=id=>document.getElementById(id),enabled=new URLSearchParams(location.search).get("workflow")!=="classic";
 const stages=[
  ["structure","Structure","Sketch the page","Draw sections and boxes, organize their hierarchy, and establish responsive layout.","layout","layout"],
  ["content","Components","Give each shape a purpose","Convert shapes to components, add content and reuse library items.","type","blocks"],
  ["design","Design","Apply the visual identity","Set palettes, typography, artwork, materials and object appearance.","appearance","palette"],
  ["responsive","Responsive","Refine at different widths","Check mobile and desktop. Adjust layout, width, spacing and position for the chosen scope.","layout","devices"],
  ["interactions","Interactions","Configure visitor behavior","Edit links and interactive component settings; check semantic HTML.","behavior","bolt"],
  ["review","Review","Test and export","Preview the website, inspect raw HTML and export the standalone page.","html","check"]
 ];
 const icons={heading:'<path d="M5 4v16M19 4v16M5 12h14"/>',text:'<path d="M4 6h16M4 12h16M4 18h10"/>',image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',button:'<rect x="2" y="5" width="20" height="12" rx="3"/><path d="m13 12 6 9m-6-9 6 2m-6-2v6"/>',file:'<path d="M4 3h7l3 3v15H4zM11 3v4h4"/>',layout:'<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M10 9v12"/>',blocks:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="8" cy="16" r="1"/><path d="M16 16h1"/>',devices:'<rect x="2" y="4" width="15" height="11"/><path d="M6 19h7M9 15v4"/><rect x="17" y="11" width="5" height="10"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',check:'<path d="m4 12 5 5L20 6"/>',all:'<path d="M4 4h16v16H4zM4 8h16M8 4v16"/>',select:'<path d="m5 3 14 10-7 1-3 7z"/>',box:'<rect x="4" y="4" width="16" height="16" stroke-dasharray="3 2"/>',undo:'<path d="M9 5 3 11l6 6M3 11h11a5 5 0 0 1 5 5"/>',redo:'<path d="m15 5 6 6-6 6m6-6H10a5 5 0 0 0-5 5"/>',play:'<path d="m6 4 14 8-14 8z"/>',code:'<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3m0 3h.01"/>',plus:'<path d="M12 4v16M4 12h16"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>'};
 let api=null,stage="structure",pendingTemplate=false,busy=false,advanced=false,designGroup="colors",customExpanded=false,paletteGallery=null,paletteQuery="";
 function icon(name){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","16");svg.setAttribute("height","16");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.65");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("stroke-linecap","round");svg.setAttribute("aria-hidden","true");svg.innerHTML=icons[name]||icons.all;return svg}
 function labelButton(button,name,label){button.replaceChildren(icon(name),document.createTextNode(label));button.title=label}
 const choices={
  layout:[["stack","Stack","Vertical flow","stack"],["row","Row","Side by side","row"],["grid","Grid","Rows and columns","grid"]],
  "width-mode":[["fill","Fill","Available width","fill"],["fit","Fit","Content width","fit"],["fixed","Custom","Choose units","fixed"]],
  placement:[["Flow","Flow","Follows layout","flow"],["Free","Free","Position freely","free"]]
 };
 const advancedFields=new Set(["layout-scope","align","justify","max-width","move-parent","image-ratio","image-fit"]);
 const focusedTabs={structure:["type","layout"],content:["type","layout"],design:["appearance","layout"],responsive:["layout"],interactions:["behavior","html"],review:["html"]};
 function allowedTabs(tabs){const filtered=enabled&&focusedTabs[stage]?tabs.filter(([key])=>focusedTabs[stage].includes(key)):tabs;return filtered.length?filtered:tabs}
 function revealTab(key){if(enabled&&api&&focusedTabs[stage]&&!focusedTabs[stage].includes(key)&&focusedTabs[stage].some(tab=>$("inspect-"+tab))){stage="all";sync()}}
 function revealControl(){if(enabled&&api&&focusedTabs[stage]){stage="all";sync()}}
 function diagram(mode){const demo=document.createElement("span");demo.className="workflow-demo";demo.dataset.demo=mode;demo.setAttribute("aria-hidden","true");for(let i=0;i<3;i++)demo.append(document.createElement("span"));return demo}
 const designGroups=[["colors","Colors","palette"],["materials","Style","box"],["effects","Effects","palette"],["fonts","Typography","file"],["identity","Identity","blocks"]];
 function colorStrip(colors){const strip=document.createElement("span");strip.className="workflow-color-strip";for(const color of colors||[]){const sw=document.createElement("span");sw.style.backgroundColor=color;sw.title=color;strip.append(sw)}return strip}
 function enhancePalette(id){
  const select=$(id),row=select?.closest(".help-field");if(!row||row.nextElementSibling?.dataset.paletteFor===id)return;
  const palettes=[...(WPBuilderDesign.catalog?.palettes||[]),...(api.state().customPalettes||[])],selected=palettes.find(p=>p.id===select.value);
  const shelf=document.createElement("div");shelf.className="workflow-palette-shelf";shelf.dataset.paletteFor=id;
  const toggle=document.createElement("button");toggle.type="button";toggle.className="workflow-palette-toggle";toggle.title="Browse and compare palette swatches. Choosing a palette is not the same as applying it.";toggle.setAttribute("aria-expanded",String(paletteGallery===id));
  const label=document.createElement("span");label.textContent=selected?.name||"Choose palette";toggle.append(colorStrip(selected?.colors),label,icon("search"));shelf.append(toggle);
  const results=document.createElement("div");results.className="workflow-palette-results";results.hidden=paletteGallery!==id;
  const search=document.createElement("input");search.type="search";search.placeholder="Find a palette…";search.setAttribute("aria-label","Search palettes");search.title="Filter palettes by name or color code.";search.value=paletteQuery;
  const grid=document.createElement("div");grid.className="workflow-palette-grid";
  function filter(){const q=search.value.trim().toLowerCase();grid.replaceChildren();for(const p of palettes.filter(p=>(p.name+" "+p.id+" "+p.colors.join(" ")).toLowerCase().includes(q))){
    const b=document.createElement("button");b.type="button";b.dataset.paletteId=p.id;b.title="Choose "+p.name+" for preview settings; Apply commits the change.";b.setAttribute("aria-pressed",String(p.id===select.value));b.append(colorStrip(p.colors));const name=document.createElement("span");name.textContent=p.name;b.append(name);b.onclick=()=>{if(select.value===p.id)return;paletteGallery=id;paletteQuery=search.value;select.value=p.id;select.dispatchEvent(new Event("change",{bubbles:true}));requestAnimationFrame(()=>{const next=[...document.querySelectorAll('[data-palette-for="'+id+'"] [data-palette-id]')].find(el=>el.dataset.paletteId===p.id);next?.focus({preventScroll:true})})};grid.append(b)
   }if(!grid.childElementCount){const empty=document.createElement("p");empty.textContent="No matching palettes.";grid.append(empty)}WPBuilderHelp.annotate(grid)}
  search.oninput=()=>{paletteQuery=search.value;filter()};toggle.onclick=()=>{const open=results.hidden;paletteGallery=open?id:null;results.hidden=!open;toggle.setAttribute("aria-expanded",String(open));if(open)search.focus()};
  results.append(search,grid);shelf.append(results);row.after(shelf);filter();WPBuilderHelp.annotate(shelf)
 }
 function updateDesignGroups(){
  const host=$("panel-appearance");if(!host)return;const keys=new Set([...host.querySelectorAll("[data-design-group]")].map(el=>el.dataset.designGroup));
  if(!keys.has(designGroup))designGroup=keys.has("colors")?"colors":keys.values().next().value||"colors";
  host.dataset.designActive=designGroup;host.dataset.customExpanded=String(customExpanded);
  for(const b of host.querySelectorAll("[data-design-choice]")){b.hidden=!keys.has(b.dataset.designChoice);b.setAttribute("aria-pressed",String(b.dataset.designChoice===designGroup))}
  const custom=host.querySelector("#workflow-custom-more");if(custom){custom.setAttribute("aria-expanded",String(customExpanded));custom.textContent=customExpanded?"Hide custom palette editor":"Create or edit a custom palette"}
 }
 let specimen=null;
 const specimenFields=["library-recipe","recipe","project-font-heading","project-font-body","font-family"];
 function materialCommand(n,value,palette,theme,transparency){
  const resolve=kind=>WPBuilderDesign.material(value,palette,theme,kind,transparency);
  if(n.kind==="page"&&$("material-scope")?.value==="page"){
   return {op:"pageMaterial",styles:Object.fromEntries(Object.keys(WPScene.registry).map(kind=>[kind,resolve(kind)]))}
  }
  const style=resolve(n.kind);
  if(enabled&&$("keep-layer-colors")?.checked){delete style.fill;delete style.color}
  return {op:"update",id:n.id,patch:{style}}
 }
 function specimenCommand(field,value,doc,id){
  const n=WPScene.find(doc.root,id);if(!n)throw Error("Selected object is unavailable.");
  if(field==="library-recipe"){
   const palette=$("library-palette")?.value,theme=$("library-theme")?.value,transparency=$("library-transparency")?.value;
   if(!WPBuilderDesign.catalog?.palettes.some(p=>p.id===palette))throw Error("Shared materials require a built-in palette.");
   return materialCommand(n,value,palette,theme,transparency)
  }
  if(field==="recipe")return {op:"update",id,patch:{style:{recipe:value,material:null}}};
  if(field==="project-font-heading"||field==="project-font-body")return {op:"typography",patch:{[field.slice(13)]:value||null}};
  if(field==="font-family")return {op:"update",id,patch:{style:{fontFamily:value||null}}};
  throw Error("Unknown appearance choice.")
 }
 function specimenDocument(field,value,doc,id){
  const candidate=WPScene.command(doc,specimenCommand(field,value,doc,id));
  // A separate sample is useful even if a blank project has no text yet.
  if(field.includes("font")){
   let sample=WPScene.blank();sample.locale=value==="farsi"?"fa":doc.locale;
   if(candidate.fonts)sample.fonts=candidate.fonts;
   if(candidate.typography)sample.typography=candidate.typography;
   if(candidate.design)sample.design=candidate.design;
   const n=WPScene.find(candidate.root,id),heading=sample.locale==="fa"?"عنوان نمونه":"Design with clarity",body=sample.locale==="fa"?"نمونه‌ای از متن برای بررسی خوانایی و وزن قلم.":"A readable line of body text, with numbers 0123456789.";
   sample=WPScene.command(sample,{op:"add",parent:"page",kind:"heading"});
   sample=WPScene.command(sample,{op:"add",parent:"page",kind:"text"});
   const font=field==="font-family"?{fontFamily:value||null}:{};
   sample=WPScene.command(sample,{op:"update",id:"n1",patch:{text:heading,layout:{width:null},style:{...font,fontSize:32}}});
   sample=WPScene.command(sample,{op:"update",id:"n2",patch:{text:body,layout:{width:null},style:{...font,fontSize:16}}});
   return {doc:sample,id:"page",sample:true}
  }
  return {doc:candidate,id,sample:false}
 }
 function renderSpecimen(){
  if(!specimen)return;
  const frame=$("workflow-specimen-frame"),status=$("workflow-specimen-status"),apply=$("workflow-specimen-apply");
  for(const b of $("workflow-specimen-choices").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.specimenValue===specimen.value));
  try{
   const result=specimenDocument(specimen.field,specimen.value,specimen.doc,specimen.id);specimen.previewId=result.id;
   frame.style.width=result.sample?"100%":Math.max(240,$("preview").contentDocument?.documentElement.clientWidth||600)+"px";
   frame.srcdoc=WPScene.render(result.doc,{preview:true});
   status.textContent=result.sample?"Font sample · actual embedded font renderer.":"Actual page context · scroll to inspect the selected object.";
   apply.disabled=false
  }catch(e){frame.removeAttribute("srcdoc");status.textContent=e.message;apply.disabled=true}
 }
 function openSpecimen(field,origin){
  const select=$(field);if(!select||select.disabled||!api)return;
  specimen={field,origin,id:api.selected(),doc:api.state(),before:JSON.stringify(api.state()),value:select.value};
  const font=field.includes("font"),host=$("workflow-specimen-choices");host.replaceChildren();
  $("workflow-specimen-title").textContent=font?"Compare typography":"Preview material";
  $("workflow-specimen-note").textContent=font?"Compare font families in a rendered heading and paragraph.":"Choose a material to preview in the selected object’s real page context.";
  for(const opt of select.options){const b=document.createElement("button");b.type="button";b.dataset.specimenValue=opt.value;b.textContent=opt.textContent;b.title="Preview "+opt.textContent+" without changing the saved scene.";b.disabled=opt.disabled;b.onclick=()=>{specimen.value=opt.value;renderSpecimen()};host.append(b)}
  $("workflow-specimen-apply").textContent=font?"Apply font":"Apply material";
  WPBuilderHelp.annotate(host);$("workflow-specimen").showModal();renderSpecimen()
 }
 function applySpecimen(){
  if(!specimen)return;const {field,id,value,before}=specimen;
  if(api.selected()!==id||JSON.stringify(api.state())!==before){$("workflow-specimen-status").textContent="The design changed. Close and reopen the preview.";return}
  const select=$(field);if(!select||select.disabled||![...select.options].some(o=>o.value===value&&!o.disabled))return;
  // Reuse the normal inspector operation: material recipe is pending until Apply.
  const keep=$("keep-layer-colors")?.checked;
  $("workflow-specimen").close();if(select.value!==value){select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}))}
  if(keep!=null&&$("keep-layer-colors"))$("keep-layer-colors").checked=keep;
  if(field==="library-recipe")$("apply-library-recipe")?.click()
 }
 function enhanceSpecimenControls(){
  for(const id of specimenFields){const row=$(id)?.closest(".help-field");if(!row||row.querySelector(".workflow-specimen-launch"))continue;
   const b=document.createElement("button");b.type="button";b.className="workflow-specimen-launch";b.id="workflow-preview-"+id;labelButton(b,id.includes("font")?"file":"palette",id.includes("font")?"Compare fonts":"Preview material");b.title="Open a read-only rendered preview before applying this choice.";b.onclick=()=>openSpecimen(id,b);row.append(b);WPBuilderHelp.annotate(b)
  }
 }
 function enhanceDesign(){
  const host=$("panel-appearance");if(!host||!api)return;
  const bindings=host.querySelector("#fill-token")?.closest(".design-shelf");
  if(bindings&&!bindings.querySelector("details")){
   const more=document.createElement("details"),title=document.createElement("summary");
   title.textContent="Advanced · link colors to page";
   bindings.firstElementChild.remove();more.append(title,...bindings.children);bindings.append(more)
  }
  const library=host.querySelector("#library-palette")?.closest(".design-shelf");
  if(library&&api.selected()==="page"&&!library.querySelector(".material-settings")){
   library.querySelector("strong").textContent="Page materials";
   library.querySelector("p").textContent="Choose an edge, corner and shadow treatment. Preview it on your current page before applying.";
   const settings=document.createElement("details");settings.className="material-settings";
   const summary=document.createElement("summary");summary.textContent="Material colors and local overrides";settings.append(summary);
   let row=library.querySelector("#library-palette").closest(".help-field");
   const stop=library.querySelector("#library-recipe").closest(".help-field");
   while(row&&row!==stop){const next=row.nextElementSibling;settings.append(row);row=next}
   library.append(settings)
  }
  if(library&&!host.querySelector(".layer-colors")&&api.selected()!=="page"){
   const colors=document.createElement("section");colors.className="design-shelf layer-colors";colors.dataset.designGroup="colors";
   colors.append(Object.assign(document.createElement("strong"),{textContent:"Selection palette"}));
   const stop=library.querySelector("#library-recipe").closest(".help-field");
   const start=library.querySelector("#library-palette").closest(".help-field");
   let row=start;
   while(row&&row!==stop){const next=row.nextElementSibling;colors.append(row);row=next}
   colors.querySelector("#library-palette").closest(".help-field").classList.add("selection-palette-native");
   library.querySelector("strong").textContent="Surface and corners";
   library.querySelector("p").textContent="Choose corners, edges and shadows. Uncheck Keep my current colors to also use the palette from Colors.";
   const keep=document.createElement("label"),check=document.createElement("input");
   check.type="checkbox";check.id="keep-layer-colors";check.checked=true;
   keep.className="keep-colors";keep.append(check,"Keep my current colors");
   library.querySelector("#library-transparency").closest(".help-field").after(keep);
   library.before(colors)
  }
  for(const shelf of host.querySelectorAll(":scope > .design-shelf")){
   const key=shelf.querySelector("#project-palette")||shelf.querySelector("#fill-token")?"colors":shelf.querySelector("#library-recipe")?"materials":shelf.querySelector("#project-font-file")?"fonts":shelf.querySelector("#brand-first")?"identity":null;
   if(key)shelf.dataset.designGroup=key;
   if(shelf.querySelector("#custom-palette-edit")&&!shelf.querySelector("#workflow-custom-more")){
    const row=$("custom-palette-edit").closest(".help-field"),button=document.createElement("button");button.type="button";button.id="workflow-custom-more";button.className="workflow-custom-more";button.title="Show the five foundation color controls and save a custom palette.";button.onclick=()=>{customExpanded=!customExpanded;updateDesignGroups()};
    for(const el of shelf.children)if(el.matches(".help-field")&&el.querySelector('[id^="custom-"]')||el.matches('[id^="custom-palette-"]'))el.classList.add("workflow-custom-field");
    row.before(button)
   }
  }
  for(const el of host.children){if(el.classList.contains("design-shelf")||el.classList.contains("workflow-design-nav"))continue;
   const id=el.querySelector?.("input[id],select[id],textarea[id]")?.id||el.id;
   if(["fill","text-color","clear-fill"].includes(id))el.dataset.designGroup="colors";
   if(["recipe","radius"].includes(id))el.dataset.designGroup="materials";
   if(["font-family","font-size","font-weight","line-height","text-align","direction","fontStyle","spacing","decoration"].includes(id))el.dataset.designGroup="fonts"
  }
  for(const id of ["project-palette","library-palette"])enhancePalette(id);
  if(!host.querySelector(".workflow-design-nav")){
   const nav=document.createElement("div");nav.className="workflow-design-nav";
   const scope=document.createElement("div");scope.className="workflow-design-scope";
   const current=api.state(),selectedId=api.selected?.()||"page",isPage=selectedId==="page";
   const heading=document.createElement("strong");heading.textContent=isPage?"Whole page":"Editing "+(WPScene.find(current.root,selectedId)?.name||"selection");
   const note=document.createElement("span");note.textContent=isPage?"Shared colors, fonts and identity":"Layer settings · select the page for brand identity";
   scope.append(heading,note);
   if(!isPage){const page=document.createElement("button");page.type="button";page.id="workflow-project-design";page.title="Select Page to manage project-wide colors, fonts and brand identity.";labelButton(page,"palette","Edit whole page");page.onclick=()=>{designGroup="colors";api.select("page")};scope.append(page)}
   const group=document.createElement("div");group.className="workflow-design-tabs";group.setAttribute("role","group");group.setAttribute("aria-label","Design category");
   for(const [key,label,symbol] of designGroups){if(!isPage&&key==="identity")continue;const b=document.createElement("button");b.type="button";b.dataset.designChoice=key;labelButton(b,symbol,label);b.title="Show "+label.toLowerCase()+" settings for the current selection.";b.onclick=()=>{designGroup=key;paletteGallery=null;updateDesignGroups()};group.append(b)}
   nav.append(scope,group);host.prepend(nav);WPBuilderHelp.annotate(nav)
  }
  enhanceSpecimenControls();updateDesignGroups()
 }
 const responsiveWidths=[["fit","Fit"],["1440","Desktop · 1440"],["768","Tablet · 768"],["390","Mobile · 390"],["320","Compact · 320"]];
 function initResponsive(){
  const shelf=document.createElement("section");shelf.id="workflow-responsive";shelf.setAttribute("aria-label","Responsive preview");
  const controls=document.createElement("div");controls.className="workflow-responsive-widths";controls.setAttribute("role","group");controls.setAttribute("aria-label","Preview widths");
  for(const [value,label] of responsiveWidths){
   const b=document.createElement("button");b.type="button";b.dataset.responsiveWidth=value;labelButton(b,"devices",label);
   b.title="Preview at "+(value==="fit"?"available canvas width":value+" CSS pixels")+". This does not change the layout or editing scope.";
   b.onclick=()=>{const v=$("viewport");if(v.disabled)return;v.value=value;v.dispatchEvent(new Event("change",{bubbles:true}));updateResponsive()};controls.append(b)
  }
  const status=document.createElement("div");status.className="workflow-responsive-status";status.id="workflow-responsive-status";status.setAttribute("role","status");
  const intro=document.createElement("div");intro.className="workflow-responsive-intro";const h=document.createElement("strong");h.textContent="Preview width";const note=document.createElement("span");note.textContent="Resize the preview without changing the design.";intro.append(h,note);
  shelf.append(intro,controls,status);document.querySelector(".canvas-toolbar").after(shelf);
  $("viewport").addEventListener("change",updateResponsive);$("preview").addEventListener("load",updateResponsive);
  if(typeof ResizeObserver!=="undefined"){const observer=new ResizeObserver(updateResponsive);observer.observe($("preview"))}
  WPBuilderHelp.annotate(shelf)
 }
 function updateResponsive(){
  const shelf=$("workflow-responsive");if(!shelf||!["responsive","review"].includes(stage))return;
  const v=$("viewport"),frame=$("preview"),scope=$("layout-scope")?.value;
  const width=v.value==="fit"?frame.clientWidth:Number(v.value);
  const mismatch=stage==="responsive"&&width>0&&scope&&((scope==="mobile")!==(width<=700));
  for(const b of shelf.querySelectorAll("[data-responsive-width]")){b.setAttribute("aria-pressed",String(b.dataset.responsiveWidth===v.value));b.disabled=v.disabled}
  const status=$("workflow-responsive-status");
  const message=stage==="review"?(v.disabled?"Preview width is unavailable in Code mode.":width>0?width+"px preview":"Fit preview"):(width>0?width+"px preview · ":"")+(scope==="mobile"?"Mobile overrides (≤700px)":"Base layout")+(mismatch?" · Preview and edit scope differ.":"");
  if(status.textContent!==message)status.textContent=message;status.dataset.mismatch=String(Boolean(mismatch));
  const info=$("workflow-responsive-inspector-note");
  if(info){const selected=WPScene.find(api.state().root,api.selected());info.textContent=scope==="mobile"?(selected?.layout.mobile?"This object has mobile overrides. Reset mobile overrides to inherit the base.":"This object inherits the base. Editing a layout value creates a mobile override."):"Base edits apply at all widths unless overridden on mobile."}
 }
 function enhanceResponsive(){
  const panel=$("panel-layout"),select=$("layout-scope");if(!panel||!select)return;
  if(!panel.querySelector("#workflow-responsive-inspector")){
   const box=document.createElement("section");box.id="workflow-responsive-inspector";
   const heading=document.createElement("strong");heading.textContent="Edit layout at";
   const note=document.createElement("p");note.id="workflow-responsive-inspector-note";
   const controls=document.createElement("div");controls.className="workflow-responsive-scopes";controls.setAttribute("role","group");controls.setAttribute("aria-label","Layout editing scope");
   for(const [value,label,description] of [["base","Base","All widths"],["mobile","Mobile","700px and below"]]){
    const b=document.createElement("button");b.type="button";b.dataset.responsiveScope=value;b.title=description+". Changing scope does not modify the scene.";
    b.setAttribute("aria-pressed",String(select.value===value));const title=document.createElement("strong");title.textContent=label;const sub=document.createElement("small");sub.textContent=description;b.append(title,sub);
    b.onclick=()=>{if(select.value===value)return;select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}));requestAnimationFrame(()=>document.querySelector('[data-responsive-scope="'+value+'"]')?.focus({preventScroll:true}))};controls.append(b)
   }
   box.append(heading,controls,note);panel.prepend(box);WPBuilderHelp.annotate(box)
  }
  updateResponsive()
 }
 function sceneObjects(root){const result=[];function visit(n,depth){result.push({n,depth});n.children.forEach(c=>visit(c,depth+1))}visit(root,0);return result}
 function initInteractions(){
  const shelf=document.createElement("section");shelf.id="workflow-interactions";shelf.setAttribute("aria-label","Visitor behavior and markup");
  const header=document.createElement("div");header.className="workflow-interaction-header";
  const copy=document.createElement("div");const title=document.createElement("strong");title.textContent="Test visitor behavior";const note=document.createElement("span");note.textContent="Try links, tabs, slides and disclosures in Play. Editing is paused until you return to Build.";copy.append(title,note);
  const controls=document.createElement("div");controls.className="workflow-interaction-actions";
  const test=document.createElement("button");test.type="button";test.id="workflow-test-behavior";test.title="Enter visitor preview, or return to editing. Does not modify the scene.";test.onclick=()=>api.view($("editor-view-label").textContent==="Build mode"?"play":"build");
  const page=document.createElement("button");page.type="button";page.id="workflow-page-semantics";labelButton(page,"file","Page metadata");page.title="Select Page and open language, title and description settings.";page.onclick=()=>{api.ensureBuild();api.selectOne("page");api.chooseTab("html",true)};
  controls.append(test,page);header.append(copy,controls);
  const audit=document.createElement("details");audit.id="workflow-semantic-review";const summary=document.createElement("summary");summary.id="workflow-semantic-summary";summary.textContent="Basic markup review";audit.append(summary);
  const list=document.createElement("div");list.id="workflow-semantic-findings";list.setAttribute("aria-label","Markup review items");audit.append(list);
  const disclaimer=document.createElement("p");disclaimer.className="workflow-interaction-note";disclaimer.textContent="Checks local link destinations, image text alternatives and page metadata only. Review decorative images and keyboard behavior manually; this is not a full accessibility audit.";audit.append(disclaimer);
  shelf.append(header,audit);$("workflow-responsive").after(shelf);WPBuilderHelp.annotate(shelf)
 }
 function semanticFindings(doc){
  const objects=sceneObjects(doc.root),ids=new Set(objects.map(({n})=>n.id)),items=[];
  if(!String(doc.title||"").trim())items.push({id:"page",tab:"html",label:"Page title is empty"});
  if(!String(doc.description||"").trim())items.push({id:"page",tab:"html",label:"Page description is empty"});
  for(const {n} of objects){
   if(["link","button"].includes(n.kind)&&!WPScene.external(n.href)&&!ids.has(n.href.slice(1)))items.push({id:n.id,tab:"behavior",label:n.name+" · missing destination "+n.href});
   if(n.kind==="image"&&!String(n.alt||"").trim())items.push({id:n.id,tab:"html",label:n.name+" · confirm decorative image or add alternative text"});
  }
  return items
 }
 function updateInteractions(){
  if(stage!=="interactions"||!$("workflow-interactions"))return;
  const build=$("editor-view-label").textContent==="Build mode",test=$("workflow-test-behavior");
  labelButton(test,build?"play":"select",build?"Test in Play":"Return to Build");
  test.title=build?"Test native visitor behavior without changing the scene.":"Return to editing the same scene.";
  const findings=semanticFindings(api.state()),summary=$("workflow-semantic-summary"),host=$("workflow-semantic-findings");
  summary.textContent="Basic markup review · "+findings.length+" "+(findings.length===1?"item":"items")+" to check";
  host.replaceChildren();
  if(!findings.length){const p=document.createElement("p");p.textContent="No items found by these limited checks.";host.append(p)}
  for(const item of findings){const b=document.createElement("button");b.type="button";b.dataset.findingId=item.id;b.dataset.findingTab=item.tab;b.textContent=item.label;b.title="Select this object and open its relevant inspector.";b.onclick=()=>{api.ensureBuild();api.selectOne(item.id);api.chooseTab(item.tab,true)};host.append(b)}
  WPBuilderHelp.annotate(host)
 }
 function enhanceInteractions(){
  if(stage!=="interactions")return;
  const field=$("href"),row=field?.closest(".help-field");
  if(row&&!$("workflow-link-target")){
   const box=document.createElement("div");box.id="workflow-link-picker";box.className="workflow-link-picker";
   const label=document.createElement("label");label.className="field";label.textContent="Choose a page destination";
   const select=document.createElement("select");select.id="workflow-link-target";
   const objects=sceneObjects(api.state().root);
   if(!objects.some(({n})=>"#"+n.id===field.value))select.append(new Option(WPScene.external(field.value)?"External destination":"Missing: "+field.value,field.value));
   for(const {n,depth} of objects)select.append(new Option((depth?"· ".repeat(depth):"")+n.name+" ("+n.id+")","#"+n.id));
   select.value=field.value;select.title="Choose an existing object as a local fragment link. The original target field stays available.";
   select.onchange=()=>{if(field.value===select.value)return;field.value=select.value;field.dispatchEvent(new Event("change",{bubbles:true}));requestAnimationFrame(()=>$("workflow-link-target")?.focus({preventScroll:true}))};
   label.append(select);box.append(label);row.before(box);WPBuilderHelp.annotate(box)
  }
  const behavior=$("panel-behavior");
  if(behavior&&!$("workflow-behavior-note")){
   const note=document.createElement("p");note.id="workflow-behavior-note";note.className="workflow-interaction-note";
   const n=WPScene.find(api.state().root,api.selected());
   note.textContent=["link","button","accordion","tabs","carousel"].includes(n?.kind)?"Set the initial behavior here, then use Play to test it.":n?.kind==="form"?"Form validation is available in Play; forms do not send data. Edit fields in Components.":"This object has no direct behavior settings. Select a link, button, accordion, tabs or carousel, or open HTML for semantic settings.";
   behavior.prepend(note)
  }
  updateInteractions()
 }
 function initReview(){
  const shelf=document.createElement("section");shelf.id="workflow-review";shelf.setAttribute("aria-label","Review and export");
  function section(title,note){const group=document.createElement("div");group.className="workflow-review-group";const h=document.createElement("strong");h.textContent=title;const p=document.createElement("p");p.textContent=note;p.className="workflow-review-note";group.append(h,p);shelf.append(group);return group}
  function action(group,id,symbol,label,description,fn){const b=document.createElement("button");b.type="button";b.id=id;labelButton(b,symbol,label);b.title=description;b.onclick=fn;group.append(b);return b}
  const views=section("Inspect the website","Switch between the editor, actual visitor behavior and generated source.");
  const viewRow=document.createElement("div");viewRow.className="workflow-review-actions";viewRow.setAttribute("role","group");viewRow.setAttribute("aria-label","Review view");views.append(viewRow);
  for(const [mode,symbol,label] of [["build","select","Build"],["play","play","Visitor preview"],["code","code","Raw HTML"]]){
   const b=action(viewRow,"workflow-review-"+mode,symbol,label,"Switch to "+label+". The scene is not changed.",()=>{if($("editor-view-label").textContent!==({build:"Build mode",play:"Preview mode",code:"Code mode"})[mode])api.view(mode)});
   b.dataset.reviewMode=mode
  }
  const checks=section("Before exporting","These limited checks are advisory. Verify the real page at several widths and test keyboard navigation.");
  const summary=document.createElement("div");summary.id="workflow-review-summary";summary.className="workflow-review-summary";checks.append(summary);
  const checkRow=document.createElement("div");checkRow.className="workflow-review-actions";checks.append(checkRow);
  action(checkRow,"workflow-review-findings","check","Review markup","Inspect link destinations, image alternatives and page metadata.",()=>{go("interactions");$("workflow-semantic-review").open=true;$("workflow-semantic-summary").focus()});
  action(checkRow,"workflow-review-concepts","blocks","Saved concepts","Open the project's existing concept save, restore and compare controls.",()=>{api.ensureBuild();WPBuilderNavigation.revealLayers();$("project-workspace").open=true;WPBuilderNavigation.revealCompactTarget?.($("project-workspace"));$("concept-name").scrollIntoView({block:"nearest"});$("concept-name").focus({preventScroll:true})});
  const exports=section("Export files","HTML is the standalone website. JSON backups remain editable in Web Palette.");
  const files=document.createElement("div");files.className="workflow-review-files";exports.append(files);
  const html=action(files,"workflow-review-html-export","download","Export HTML","Download the generated standalone website.",()=>$("download").click());html.classList.add("workflow-review-primary");
  action(files,"workflow-review-scene-export","file","Scene JSON","Download the current draft, including unsaved scene changes.",()=>$("backup").click());
  action(files,"workflow-review-project-export","file","Project JSON","Download the saved project with its concepts when local saving has completed.",()=>$("project-export").click());
  const status=document.createElement("p");status.id="workflow-review-save";status.className="workflow-review-note";status.setAttribute("role","status");exports.append(status);
  const more=document.createElement("button");more.type="button";more.id="workflow-review-more";more.setAttribute("aria-controls","workflow-review-checks workflow-review-exports");more.title="Expand or collapse review checks and file export options on narrow screens.";more.onclick=()=>setReviewExpanded(shelf.dataset.expanded!=="true");checks.id="workflow-review-checks";exports.id="workflow-review-exports";views.after(more);$("workflow-interactions").after(shelf);setReviewExpanded(false);WPBuilderHelp.annotate(shelf)
 }
 function setReviewExpanded(expanded){
  const shelf=$("workflow-review"),more=$("workflow-review-more");if(!shelf||!more)return;
  shelf.dataset.expanded=String(expanded);more.setAttribute("aria-expanded",String(expanded));more.textContent=expanded?"Hide checks and exports":"Checks and exports";
 }
 function revealGuideTarget(target){
  if(!enabled||!target)return;
  if(target.closest("#workflow-review-checks,#workflow-review-exports"))setReviewExpanded(true)
 }
 function compactStageChrome(){
  if(!matchMedia("(max-width:850px)").matches)return;
  for(const id of ["mobile-more-commands","mobile-more-tools"]){const b=$(id);if(b?.getAttribute("aria-expanded")==="true")b.click()}
  setReviewExpanded(false)
 }
 function updateReview(){
  if(stage!=="review"||!$("workflow-review")||!api)return;
  const mode=$("editor-view-label").textContent;
  for(const b of $("workflow-review").querySelectorAll("[data-review-mode]"))b.setAttribute("aria-pressed",String(mode===({build:"Build mode",play:"Preview mode",code:"Code mode"})[b.dataset.reviewMode]));
  const doc=api.state(),objects=sceneObjects(doc.root),findings=semanticFindings(doc),summary=$("workflow-review-summary");
  const text=(objects.length-1)+" "+(objects.length===2?"object":"objects")+" · "+findings.length+" "+(findings.length===1?"markup item":"markup items")+" to check"+(objects.length===1?" · Empty page":"");
  if(summary.textContent!==text)summary.textContent=text;
  const project=$("workflow-review-project-export"),source=$("project-export"),state=$("header-save-state").dataset.state;
  project.disabled=source.disabled;
  const save=$("workflow-review-save"),message=state==="saved"?(source.disabled?"Project export is temporarily unavailable. Scene JSON remains available.":"Saved locally. Project backup is available."):state==="error"?"Local save needs attention. Use Scene JSON to preserve the current draft.":"Local saving in progress. Scene JSON remains available.";
  if(save.textContent!==message)save.textContent=message
 }
 function enhanceInspector(){
  if(!enabled||!api)return;
  const host=$("properties"),layout=$("panel-layout");if(!layout)return;
  for(const row of host.querySelectorAll(".help-field")){const control=row.querySelector("input[id],select[id],textarea[id]");if(!control)continue;row.dataset.workflowField=control.id;if(advancedFields.has(control.id))row.classList.add("workflow-advanced-field")}
  for(const [id,items] of Object.entries(choices)){
   const select=$(id),row=select?.closest(".help-field");if(!row||row.previousElementSibling?.dataset.choiceFor===id)continue;
   row.classList.add("workflow-native-choice");
   const group=document.createElement("div");group.className="workflow-visual-choice";group.dataset.choiceFor=id;group.setAttribute("role","group");
   const label=row.querySelector("label")?.dataset.helpLabel||id;group.setAttribute("aria-label",label);
   const heading=document.createElement("div");heading.className="workflow-choice-heading";heading.textContent=label;group.append(heading);
   const grid=document.createElement("div");grid.className="workflow-choice-grid";
   for(const [value,name,desc,mode] of items){
    const button=document.createElement("button");button.type="button";button.dataset.choiceValue=value;button.dataset.demoMode=mode;button.title=desc+". "+WPBuilderHelp.description(id,label);button.setAttribute("aria-pressed",String(select.value===value));button.setAttribute("aria-label",name+" — "+desc);button.disabled=select.disabled;
    const title=document.createElement("strong");title.textContent=name;const sub=document.createElement("small");sub.textContent=desc;button.append(diagram(mode),title,sub);
    button.onclick=()=>{if(select.disabled||select.value===value)return;select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}));requestAnimationFrame(()=>document.querySelector('[data-choice-for="'+id+'"] [data-choice-value="'+value+'"]')?.focus({preventScroll:true}))};grid.append(button)
   }
   group.append(grid);row.before(group);WPBuilderHelp.annotate(group)
  }
  if(!layout.querySelector("#workflow-geometry-more")){
   const more=document.createElement("button");more.type="button";more.id="workflow-geometry-more";more.className="workflow-geometry-more";more.title="Show or hide advanced geometry settings, including responsive scope and alignment.";more.onclick=()=>{advanced=!advanced;updateAdvanced()};layout.prepend(more);WPBuilderHelp.annotate(more)
  }
  const content=$("panel-type");
  if(content&&api.canConvert?.()&&!content.querySelector("#workflow-convert")){
   const shelf=document.createElement("div");shelf.className="workflow-conversion-shelf";
   const headline=document.createElement("strong");headline.textContent="Turn this shape into a component";
   const note=document.createElement("p");note.textContent="Preview a type in this shape’s location. The existing object is converted, not replaced.";
   const button=document.createElement("button");button.type="button";button.id="workflow-convert";labelButton(button,"blocks","Choose component type");button.title="Preview and convert this independent shape while retaining compatible geometry.";button.onclick=()=>api.openConverter(button);
   shelf.append(headline,note,button);content.prepend(shelf);WPBuilderHelp.annotate(shelf)
  }
  enhanceDesign();WPInspector.enhance();enhanceResponsive();enhanceInteractions();updateReview();updateAdvanced();const type=$("inspect-type");if(type)type.textContent=stage==="structure"?"Object":stage==="content"?"Content":"Type";
 }
 function updateAdvanced(){document.body.dataset.workflowAdvanced=String(advanced);const b=$("workflow-geometry-more");if(b){b.textContent=advanced?"Hide advanced geometry":"Advanced geometry";b.setAttribute("aria-expanded",String(advanced))}}
 function layerIcon(kind){return enabled?icon(kind==="page"?"file":kind==="section"?"layout":["box","group","card"].includes(kind)?"box":["image","heading","text","button"].includes(kind)?kind:"blocks"):null}
 function refreshPreview(){
  if(!enabled||!api)return;
  const doc=$("preview").contentDocument;if(!doc?.getElementById("page"))return;
  let style=doc.getElementById("wp-guided-paper");
  if(!style){style=doc.createElement("style");style.id="wp-guided-paper";doc.head.append(style)}
  const building=!$("viewport-stage").hidden&&$("editor-view-label").textContent==="Build mode";
  const chrome=`.builder-inline[data-builder-chrome]{border-color:#b82432;color:#101d38}.builder-inline button:last-child{background:#b82432}.builder-inline :is(select,textarea,button){border-color:#8793ac}.builder-inline :focus-visible{outline:2px solid #b82432}[data-builder-chrome]{border-color:#b82432!important}.builder-resize[data-builder-chrome],.builder-move-grip[data-builder-chrome]{background:#b82432!important;border-color:#fff!important}.builder-draw[data-builder-chrome],.builder-moving[data-builder-chrome]{background:#f23c4118!important}.builder-guide[data-builder-chrome]{background:#b82432!important}.builder-drop[data-builder-chrome]{border-color:#9a661c!important}`;
  const paper=`html{background:#eceef2!important}#page{background-color:#fff!important;background-image:radial-gradient(#d9dde6 .7px,transparent .7px)!important;background-size:16px 16px!important;color:#344052!important}#page [id]{background-color:#f7f8fa!important;background-image:none!important;color:#344052!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;border-radius:0!important;outline:1px dashed #a2aab7;outline-offset:-1px}#page img{opacity:.18;filter:grayscale(1)!important}#page [data-builder-chrome]{outline:none!important}`;
  style.textContent=building?chrome+(stage==="structure"?paper:""):"";
 }
 const stageStorageKey="web-palette-guided-stage-v1";
 function stageMap(){try{const v=JSON.parse(localStorage.getItem(stageStorageKey)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch{return {}}}
 function storedStage(id){const v=stageMap()[id];return stages.some(s=>s[0]===v)?v:"structure"}
 function saveStage(key){
  if(!api||!stages.some(s=>s[0]===key))return;
  try{const old=stageMap(),next=Object.fromEntries(api.list().map(p=>[p.id,stages.some(s=>s[0]===old[p.id])?old[p.id]:"structure"]));next[api.active().id]=key;localStorage.setItem(stageStorageKey,JSON.stringify(next))}catch{}
 }
 function projectChanged(){if(!enabled||!api||busy)return;go(api.state().root.children.length?storedStage(api.active().id):"structure",false)}
 function updateStartProject(){
  const p=api.active(),chosen=api.list().find(x=>x.id===$("workflow-existing").value),label=id=>stages.find(s=>s[0]===storedStage(id))?.[1]||"Structure";
  $("workflow-current-detail").textContent=p.name+" · "+(api.state().root.children.length?"Last stage: "+label(p.id):"Blank draft");
  $("workflow-selected-detail").textContent=chosen?chosen.concepts+" saved "+(chosen.concepts===1?"concept":"concepts")+" · Last stage: "+label(chosen.id):"No project selected";
 }
 const stageTours={
  structure:[
   {title:"Draw the page",body:"Draw sections to establish page regions, then boxes inside them. The neutral paper preview keeps attention on structure.",target:"tool-section",label:"Draw section"},
   {title:"Organize the hierarchy",body:"Search by name, type or ID. Double-click a layer to jump to it. Select an object and open … → Quick edit for all inspector tabs.",target:"layer-search",label:"Layers"},
   {title:"Set geometry",body:"Stack flows down, Row wraps across, and Grid aligns columns. Flow follows siblings. Free lets you drag within the parent.",tab:"layout",label:"Layout"}],
  content:[
   {title:"Give shapes a purpose",body:"Choose a type and HTML element. For text, set RTL or LTR here, then use Design → Fonts for styling.",tab:"type",label:"Content properties"},
   {title:"Insert native components",body:"Browse native objects and inspect their previews. Select a compatible container before inserting.",target:"browse-components",label:"Component browser"},
   {title:"Reuse your work",body:"Save independent copies or use linked masters. Linked structural changes require detaching first.",target:"component-library",label:"Saved components"}],
  design:[
   {title:"Choose the design scope",body:"Select Page to assign colors by role. Whole page replaces local colors. Linked colors only keeps overrides. Select one layer for local edits.",tab:"appearance",label:"Appearance"},
   {title:"Preview before applying",body:"Open Live design to try palettes, light or dark mode and materials together. Sections previews a replacement and lists affected content. Buttons edits a single action without losing its link. Apply keeps the result as one undoable edit.",tab:"appearance",label:"Design categories"}],
  responsive:[
   {title:"Preview screen widths",body:"Switch desktop, tablet and mobile widths without changing your scene. Fit uses the available canvas width.",target:"workflow-responsive",label:"Preview widths"},
   {title:"Edit the correct scope",body:"Mobile overrides apply at 700px and below. Reset overrides to inherit base values. Preview width and edit scope are independent.",tab:"layout",label:"Layout scope"}],
  interactions:[
   {title:"Configure behavior",body:"Select a link, button, accordion, tabs or carousel. Settings depend on the component type.",tab:"behavior",label:"Behavior"},
   {title:"Test as a visitor",body:"Play pauses editing while you interact with the rendered website. Return to Build to make changes.",target:"workflow-test-behavior",label:"Test in Play"},
   {title:"Review markup",body:"Check missing destinations, image alternatives and metadata. These checks are limited; manually test keyboard access.",target:"workflow-semantic-summary",label:"Markup review"}],
  review:[
   {title:"Inspect the result",body:"Use visitor preview at several widths. Raw HTML is the generated source, not another editable design.",target:"workflow-review-play",label:"Visitor preview"},
   {title:"Keep an editable copy",body:"Scene JSON contains the current draft. Project JSON includes the saved draft and its concepts, and requires completed saving.",target:"workflow-review-scene-export",label:"Scene backup"},
   {title:"Export the website",body:"Export HTML produces the standalone website. Forms validate locally only; connect a backend before accepting submissions.",target:"workflow-review-html-export",label:"Export HTML"}]
 };
 function initStageGuide(){
  const b=document.createElement("button");b.type="button";b.id="workflow-stage-guide";b.setAttribute("aria-haspopup","dialog");labelButton(b,"help","Stage guide");b.title="Open the current stage walkthrough without leaving it.";
  b.onclick=()=>{const tour=stageTours[stage];if(tour)WPBuilderHelp.openGuide(b,tour,(stages.find(s=>s[0]===stage)?.[1]||"Stage")+" guide");else WPBuilderHelp.openGuide(b)};
  document.querySelector(".workflow-actions").prepend(b);WPBuilderHelp.annotate(b)
 }
 function sync(){
  document.body.dataset.workflowStage=stage;
  const i=stages.findIndex(s=>s[0]===stage),row=stages[i];
  $("workflow-heading").textContent=row?row[2]:"Full workspace";
  $("workflow-description").textContent=row?row[3]:"All existing tools are available. Return to a stage whenever you want.";
  $("workflow-back").disabled=i<=0;$("workflow-next").disabled=i<0||i>=stages.length-1;
  $("workflow-next").textContent=i>=0&&i<stages.length-1?"Next: "+stages[i+1][1]:"Next stage";
  for(const button of $("workflow-ribbon").querySelectorAll("[data-stage]"))button.setAttribute("aria-pressed",String(button.dataset.stage===stage));
  enhanceInspector();refreshPreview();api.size();updateResponsive();updateInteractions();updateReview()
 }
 function go(key,remember=true){if(!enabled||!api)return;api.ensureBuild();if(stage!==key&&key!=="all")compactStageChrome();stage=key;paletteGallery=null;const row=stages.find(s=>s[0]===key);if(row)api.chooseTab(row[4]);if(remember)saveStage(key);sync()}
 function fullForGuide(){if(enabled&&api)go("all")}
 function setSource(show){$("workflow-project-step").hidden=show;$("workflow-source-step").hidden=!show;$("workflow-start-title").textContent=show?"Choose a starting point":"Open a project";$("workflow-start-status").textContent="";if(show)$("workflow-blank").focus()}
 function openStart(){if(busy)return;api.ensureBuild();setSource(false);const projects=api.list();$("workflow-existing").replaceChildren(...projects.map(p=>new Option(p.name,p.id)));$("workflow-existing").value=api.active().id;updateStartProject();if(!$("workflow-start").open)$("workflow-start").showModal()}
 async function perform(fn,after){if(busy)return;busy=true;const controls=[...$("workflow-start").querySelectorAll("button,input,select")];controls.forEach(e=>e.disabled=true);$("workflow-start-status").textContent="Saving project…";try{if(await fn())after();else $("workflow-start-status").textContent="Could not complete project operation. Check workspace save status and try again."}catch(e){$("workflow-start-status").textContent=e.message}finally{controls.forEach(e=>e.disabled=false);busy=false;if($("workflow-start").open&&!$("workflow-source-step").hidden)$("workflow-blank").focus()}}
 function continueDraft(){if(api.state().root.children.length){$("workflow-start").close();go(storedStage(api.active().id))}else setSource(true)}
 function templateApplied(){if(enabled&&pendingTemplate){pendingTemplate=false;go("structure")}}
 function decorateTip(anchor,tip){
  if(!enabled)return;
  let mode=anchor.dataset.demoMode|| (anchor.id==="layout"?anchor.value:anchor.id==="width-mode"?anchor.value:anchor.id==="placement"?anchor.value:anchor.id==="tool-section"?"section":anchor.id==="tool-box"?"free":anchor.id==="grid-tracks"?"grid":anchor.id==="gap"?"gap":anchor.id==="padding"?"padding":null);
  if(!mode||!["stack","row","grid","fill","fit","fixed","flow","free","section","gap","padding"].includes(mode))return;
  tip.append(diagram(mode))
 }
 function init(callbacks){
  if(!enabled)return;api=callbacks;document.body.classList.add("guided-workspace");
  const ribbon=$("workflow-ribbon");ribbon.hidden=false;$("workflow-context").hidden=false;
  const file=document.createElement("button");file.type="button";file.id="workflow-file";labelButton(file,"file","File");file.onclick=openStart;ribbon.append(file);
  for(const [key,label,,desc,,symbol] of stages){const b=document.createElement("button");b.type="button";b.dataset.stage=key;labelButton(b,symbol,label);b.title=desc;b.onclick=()=>go(key);ribbon.append(b)}
  const all=document.createElement("button");all.type="button";all.dataset.stage="all";labelButton(all,"all","All tools");all.onclick=()=>go("all");ribbon.append(all);
  for(const [id,name] of Object.entries({"tool-select":"select","tool-section":"layout","tool-box":"box","undo":"undo","redo":"redo","mode":"play","code-view":"code","download":"download","guide":"help","add-section":"plus","add-box":"plus","browse-components":"blocks","browse-templates":"layout"})){const b=$(id);if(b){const s=icon(name);b.prepend(s);b.classList.add("workflow-icon-command")}}
  $("workflow-back").onclick=()=>{const i=stages.findIndex(s=>s[0]===stage);if(i>0)go(stages[i-1][0])};$("workflow-next").onclick=()=>{const i=stages.findIndex(s=>s[0]===stage);if(i>=0&&i<stages.length-1)go(stages[i+1][0])};
  $("workflow-create").onclick=()=>{const name=$("workflow-new-name").value.trim();if(!name){$("workflow-start-status").textContent="Enter a project name.";$("workflow-new-name").focus();return}perform(()=>api.create(name),()=>setSource(true))};
  $("workflow-open").onclick=()=>perform(()=>api.open($("workflow-existing").value),continueDraft);$("workflow-resume").onclick=continueDraft;$("workflow-existing").onchange=updateStartProject;
  $("workflow-import-project").onchange=()=>{const input=$("workflow-import-project"),file=input.files[0];input.value="";if(file)perform(()=>api.importProject(file),continueDraft)};
  $("workflow-blank").onclick=()=>{$("workflow-start").close();go("structure")};
  $("workflow-template").onclick=()=>{pendingTemplate=true;$("workflow-start").close();api.openGallery()};
  $("template-gallery").addEventListener("close",()=>{if(pendingTemplate){pendingTemplate=false;$("workflow-start").showModal();setSource(true)}});
  $("workflow-source-back").onclick=openStart;$("workflow-start-close").onclick=()=>{if(!busy)$("workflow-start").close()};$("workflow-start").addEventListener("cancel",e=>{if(busy)e.preventDefault()});
  $("workflow-specimen-close").onclick=()=>$("workflow-specimen").close();$("workflow-specimen-apply").onclick=applySpecimen;
  $("workflow-specimen-frame").addEventListener("load",()=>{const doc=$("workflow-specimen-frame").contentDocument;doc?.getElementById(specimen?.previewId)?.scrollIntoView({block:"center"})});
  $("workflow-specimen").addEventListener("close",()=>{const id=specimen?.origin?.id;specimen=null;$("workflow-specimen-frame").removeAttribute("srcdoc");if(id)$(id)?.focus({preventScroll:true})});
  $("preview").addEventListener("load",refreshPreview);initResponsive();initInteractions();initReview();initStageGuide();WPBuilderHelp.annotate(ribbon);WPBuilderHelp.annotate($("workflow-start"));go("structure",false);openStart()
 }
 function quickEditor(){
  const previous=stage,tab=document.querySelector("#properties [role=tab][aria-selected=true]")?.dataset.tab||"type";
  go("all",false);
  WPInspector.popup("type",key=>api.chooseTab(key),()=>{
   go(previous,false);api.chooseTab(tab)
  })
 }
 return {enabled,quickEditor,openLinks:()=>{go("interactions");api.chooseTab("behavior",true);$("workflow-link-target")?.focus()},showDesign:()=>go("design"),materialCommand,init,templateApplied,refreshPreview,decorateTip,fullForGuide,enhanceInspector,allowedTabs,revealTab,revealControl,layerIcon,workspaceChanged:updateReview,projectChanged,revealGuideTarget}
})();