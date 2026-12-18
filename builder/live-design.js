'use strict';
// Candidate scenes are disposable. Only Apply enters the ordinary command history.
const WPLiveDesign=(()=>{
 const $=id=>document.getElementById("live-"+id);
 const copy=value=>JSON.parse(JSON.stringify(value));
 const regionOf=n=>n.regionKey||WPTemplateData.sections.find(s=>s.en===n.name||s.fa===n.name)?.id;
 const flatten=root=>{const result=[];function visit(n){result.push(n);n.children.forEach(visit)}visit(root);return result};
 const label=s=>s.charAt(0).toUpperCase()+s.slice(1).replaceAll("-"," ");
 function stylesFor(recipe,palette,theme){
  const resolve=kind=>WPBuilderDesign.material(recipe,palette,theme,kind,"opaque");
  const surface=resolve("section"),control=resolve("button");
  return Object.fromEntries(Object.keys(WPScene.registry).map(k=>[k,k==="button"?control:k==="link"?resolve(k):surface]))
 }
 function keepSize(old,next){
  for(const scope of ["base","mobile"]){
   const from=scope==="base"?old:old.mobile||{};
   const to=scope==="base"?next:next.mobile||(next.mobile={});
   for(const k of ["width","maxWidth","minHeight","position","anchor","padding"]){
    if(Object.hasOwn(from,k))to[k]=from[k];else delete to[k]
   }
   if(scope==="mobile"&&!Object.keys(to).length)delete next.mobile
  }
 }
 function sectionChoice(doc,options,source){
  const {id,region,match,fit,content}=options;
  const old=doc.root.children.find(n=>n.id===id),nodes=old?flatten(old):[];
  const section=copy(WPScene.find(source.doc.root,source.targets[region]));
  if(old&&fit)keepSize(old.layout,section.layout);
  if(old&&regionOf(old)===region)section.name=old.name;
  const fresh=flatten(section),map=new Map(),destinations=new Map();
  let nextId=doc.nextId,kept=0,missing=0;
  // Template IDs are local to the generated page. Resolve all links before insertion.
  for(const [key,target] of Object.entries(source.targets)){
   const peers=doc.root.children.filter(n=>n.kind==="section"&&regionOf(n)===key&&n!==old);
   if(peers.length===1)destinations.set(target,peers[0].id)
  }
  const semantic=nodes.some(n=>n.slotKey);
  const key=n=>n.kind+"|"+(semantic&&n.slotKey?"slot:"+n.slotKey:"name:"+n.name);
  const changes=[];
  const describe=n=>[n.name,n.text||n.alt||n.disclosure?.label,n.href].filter(Boolean).join(" · ").slice(0,140);
  const slots=new Map();
  for(const n of nodes.slice(1)){
   const k=key(n);slots.set(k,slots.has(k)?null:n)
  }
  const unique=new Map();
  for(const n of fresh)unique.set(key(n),(unique.get(key(n))||0)+1);
  const used=new Set();
  for(const n of fresh){
   const sourceId=n.id,prior=content&&n!==section&&slots.get(key(n));
   const compatible=prior&&!used.has(prior.id)&&unique.get(key(n))===1;
   n.id=n===section&&old?old.id:compatible?prior.id:"n"+nextId++;
   map.set(sourceId,n.id);
   if(!match){
    delete n.style.colorToken;delete n.style.fillToken;
    if(n.art)n.artTheme="original"
   }
   if(compatible){
    used.add(prior.id);
    if(prior.slotKey)n.name=prior.name;
    if(prior.disclosure)n.disclosure=copy(prior.disclosure);
    if(["heading","text","button","link"].includes(n.kind)){
     n.text=prior.text;
     for(const k of ["fontFamily","direction","decoration","fontStyle"])if(prior.style[k]!=null)n.style[k]=prior.style[k];
     if(prior.href){n.href=prior.href;if(prior.newTab!==undefined)n.newTab=prior.newTab}
     kept++
    }else if(n.kind==="image"&&prior.src){
     delete n.art;delete n.artTheme;n.src=prior.src;n.alt=prior.alt;kept++
    }else if(n.kind==="image"){
     if(n.art!==prior.art)changes.push("Artwork changes · "+describe(prior));
     if(n.art===prior.art||prior.alt!==WPTemplateAssets[prior.art]?.label[doc.locale==="fa"?1:0])n.alt=prior.alt;
    }else if(n.kind==="form"){
     n.formData={...copy(prior.formData),presentation:n.formData.presentation};kept++
    }
   }
  }
  for(const n of fresh){
   if(!n.href||WPScene.external(n.href)||used.has(n.id))continue;
   const key=n.href.slice(1);
   if(key==="page")continue;
   const target=map.get(key)||destinations.get(key);
   if(!target){missing++;changes.push("Goes to page top · "+describe(n))}
   n.href="#"+(target||"page")
  }
  if(match){
   const base=old?.style.material||doc.root.style.material;
   if(base){
    const palette=WPBuilderDesign.catalog.palettes.some(p=>p.id===doc.design?.palette)?doc.design.palette:base.palette;
    const styles=stylesFor(base.id,palette,doc.design?.theme||base.theme);
    for(const n of fresh)if(n===section||n.style.fill!==null||n.kind==="button"){
     const {recipe,radius,material}=styles[n.kind];Object.assign(n.style,{recipe,radius,material})
    }
   }
  }
  const removed=nodes.slice(1).filter(n=>!used.has(n.id)&&(!n.children.length||n.disclosure));
  for(const n of removed)changes.push("Remove · "+describe(n));
  const omitted=removed.length;
  const notes=[old?kept+" matching content items kept.":"Appends a new section."];
  if(omitted)notes.push(omitted+" unmatched items will be removed.");
  if(missing)notes.push(missing+" links point to page top until you set their destinations.");
  return {changes,cmd:{op:"sectionVariant",id,section,nextId},note:notes.join(" "),warn:omitted>0||missing>0}
 }
 function init(api){
  const launch=document.createElement("button");launch.type="button";launch.id="live-launch";
  launch.setAttribute("aria-haspopup","dialog");launch.textContent="Live design";
  launch.disabled=!WPBuilderDesign.catalog;
  launch.title="Preview colors, materials and section layouts on this page";
  document.getElementById("workflow-ribbon").append(launch);
  const dialog=document.createElement("dialog");
  dialog.id="live-dialog";dialog.setAttribute("aria-labelledby","live-title");
  dialog.innerHTML=`
   <div class="live-grid">
    <div class="live-top"><strong id="live-title">Live design</strong>
     <div class="live-switch" role="group" aria-label="Preview width"><button id="live-fit">Fit</button><button id="live-phone">390 px</button></div>
     <button id="live-cancel">Cancel</button>
    </div>
    <div class="live-side">
     <div class="live-switch" role="group" aria-label="Design tools"><button id="live-page">Page style</button><button id="live-sections">Sections</button><button id="live-actions">Buttons</button></div>
     <div id="live-colors">
      <label>Palette<select id="live-palette"></select></label>
      <div id="live-chips" aria-hidden="true"></div>
      <div class="live-switch" role="group" aria-label="Theme"><button id="live-light">Light</button><button id="live-dark">Dark</button></div>
      <label>Color mode<select id="live-mode"><option value="full">Full color</option><option value="mono">Monochrome</option></select></label>
      <label>Color presence<select id="live-tone"><option>quiet</option><option>balanced</option><option>bold</option></select></label>
      <label>Material<select id="live-material"></select></label>
      <label>Apply colors to<select id="live-scope"><option value="linked">Linked colors only</option><option value="all">Whole page · replace local colors</option></select></label>
      <p>Try changes on your page. Whole page replaces local colors. Materials affect page surfaces.</p>
     </div>
     <div id="live-variants" hidden>
      <label>Destination<select id="live-target"></select></label>
      <label>Section type<select id="live-region"></select></label>
      <label>Layout<select id="live-layout"></select></label>
      <div id="live-layouts" role="group" aria-label="Try section layouts"></div>
      <label>Appearance<select id="live-match"><option value="page">Match page theme</option><option value="original">Template defaults</option></select></label>
      <label>Size<select id="live-size"><option value="fit">Keep current outer size</option><option value="original">Template dimensions</option></select></label>
      <label>Content<select id="live-content"><option value="keep">Keep matching content</option><option value="reset">Use sample content</option></select></label>
      <p>Replacement rebuilds this section. Matching template slots keep text, links, uploads and form fields. Check both widths before applying.</p>
     </div>
     <div id="live-controls" hidden>
      <label>Button<select id="live-button"></select></label>
      <label>On click · go to<select id="live-link"></select></label>
      <label id="live-address" hidden>URL, email or phone<input id="live-url" dir="ltr" placeholder="https://, mailto: or tel:"></label>
      <label id="live-window" hidden>Open in<select id="live-tab"><option value="same">Same tab</option><option value="new">New tab</option></select></label>
      <label>Button background<select id="live-role"><option value="accent">Accent</option><option value="surface">Surface</option><option value="tint">Tint</option></select></label>
      <label>Shape<select id="live-shape"><option value="inherit">Page style</option><option value="0">Square</option><option value="10">Rounded</option><option value="9999">Pill</option></select></label>
      <label>Size<select id="live-width"><option value="keep">Keep existing</option><option value="fit">Fit text</option><option value="fill">Full width</option></select></label>
      <p>Choose a layer or enter an address. External links open only after export. The button uses colors from your page palette. Page style uses the page material when available.</p>
     </div>
     <div id="live-status" role="status"></div>
     <ul id="live-changes" hidden></ul>
     <label id="live-confirm" hidden><input type="checkbox" id="live-ack"> I reviewed the changes above</label>
     <button class="workflow-primary" id="live-apply">Apply changes</button>
    </div>
    <div class="live-stage"><iframe id="live-frame" title="Draft website preview" sandbox="allow-same-origin"></iframe></div>
   </div>`;
  document.body.append(dialog);
  let base,theme,sections,command,warning,cache,focusId;
  let cleanup=()=>{};
  const options=(name,items,value)=>{
   const control=$(name);control.replaceChildren(...items.map(([id,name])=>new Option(name,id)));
   if(items.some(([id])=>id===value))control.value=value
  };
  const pressed=(name,on)=>$(name).setAttribute("aria-pressed",String(on));
  const value=name=>$(name).value;
  function layouts(){
   const ids=WPTemplates.supported[value("region")];
   options("layout",ids.map(id=>[id,label(id)]));
   $("layouts").replaceChildren();
   for(const id of ids){
    const b=document.createElement("button");b.type="button";b.dataset.variant=id;b.textContent=label(id);
    b.onclick=()=>{$("layout").value=id;show(true)};
    $("layouts").append(b)
   }
  }
  function target(){
   const item=base.root.children.find(n=>n.id===value("target"));
   $("size").disabled=$("content").disabled=!item;
   $("size").value=item?"fit":"original";$("content").value=item?"keep":"reset";
   $("match").options[0].textContent=item?.style.branchPalette?"Keep section palette":"Match page theme";
   $("match").value=item?.style.branchPalette||base.design||base.root.style.material?"page":"original";
   $("region").value=item&&WPTemplates.supported[regionOf(item)]?regionOf(item):"home";layouts()
  }
  function sectionDraft(){
   for(const b of $("layouts").children)b.setAttribute("aria-pressed",String(b.dataset.variant===value("layout")));
   const region=value("region"),layout=value("layout"),match=value("match")==="page";
   const old=base.root.children.find(n=>n.id===value("target"));
   const local=match&&old?.style.branchPalette;
   const key=[region,layout,match,value("target")].join("/");
   if(cache?.key!==key){
    const capture={};
    const doc=WPTemplates.build({[region]:layout},base.locale,match?(local||base.design):null,capture);
    cache={key,doc,targets:capture.targets}
   }
   const choice=sectionChoice(base,{id:value("target"),region,match,fit:value("size")==="fit",content:value("content")==="keep"},cache);
   if(local){
    const draft=WPScene.command(base,choice.cmd);
    const painted=WPScene.command(draft,{op:"branchColors",id:old.id,role:old.style.branchRole||"background",design:local});
    choice.cmd.section=WPScene.find(painted.root,old.id)
   }
   return choice
  }
  function buttonDraft(){
   const id=value("button"),n=WPScene.find(base.root,id);
   if(!n)throw Error("Insert a button first.");
   let ancestor=n;
   while(ancestor&&!ancestor.style.branchPalette)ancestor=WPScene.locate(base.root,ancestor.id)?.parent;
   const local=ancestor?.style.branchPalette;
   const role=value("role"),theme=local||base.design||WPBuilderDesign.project("product-ember","light");
   const style={...theme.roles[role],colorToken:local?null:role,fillToken:local?null:role,branchRole:local?role:null};
   const m=base.root.style.material;
   if(value("shape")==="inherit"&&m){
    const {material,radius,recipe}=stylesFor(m.id,m.palette,m.theme).button;
    Object.assign(style,{material,radius,recipe})
   }else if(value("shape")!=="inherit")Object.assign(style,{radius:Number(value("shape")),material:null,recipe:"plain"});
   const href=value("link")||value("url").trim();
   if(!value("link")&&!WPScene.external(href))throw Error("Enter a web address starting with https:// or http://, mailto: or tel:.");
   const patch={style,href};
   if(WPScene.webAddress(href))patch.newTab=value("tab")==="new";
   if(value("width")!=="keep")patch.layout={width:value("width")==="fit"?"fit":null};
   return {cmd:{op:"update",id,patch},note:"Destination "+patch.href+(local?" · Section palette":base.design?"":" · Default Ember colors until you apply a palette.")}
  }
  function pageDraft(){
   const id=value("palette"),library=WPBuilderDesign.catalog;
   const preset=library.palettes.find(p=>p.id===id),palette=preset||base.customPalettes?.find(p=>p.id===id);
   $("chips").replaceChildren(...palette.colors.map(c=>{const bar=document.createElement("span");bar.style.backgroundColor=c;return bar}));
   const design=WPBuilderDesign.projectFrom(palette,theme,value("mode"),value("tone"));
   const recipe=value("material");
   if(recipe&&!preset)throw Error("Choose a built-in palette to change materials, or keep existing materials.");
   const styles=recipe?stylesFor(recipe,id,theme):null;
   return {cmd:{op:"liveDesign",design,wholePage:value("scope")==="all",styles},note:"Preview only. Apply saves one undoable change."}
  }
  function allow(){$("apply").disabled=!command||(warning&&!$("ack").checked)}
  function preview(){
   pressed("light",theme==="light");pressed("dark",theme==="dark");
   $("ack").checked=false;command=null;warning=false;
   $("changes").replaceChildren();$("changes").hidden=true;
   const frame=$("frame"),scroll=frame.contentWindow?.scrollY||0;
   try{
    const result=sections==="buttons"?buttonDraft():sections?sectionDraft():pageDraft();
    for(const item of result.changes||[]){
     const row=document.createElement("li");row.textContent=item;$("changes").append(row)
    }
    $("changes").hidden=!$("changes").childElementCount;
    const draft=WPScene.command(base,result.cmd);
    const html=WPScene.render(draft,{preview:true});
    focusId=sections==="buttons"?result.cmd.id:sections?result.cmd.section.id:null;
    cleanup();
    frame.onload=()=>{
     const doc=frame.contentDocument;if(!doc||!dialog.open)return;
     const dispose=[WPScene.attachLayout(doc),WPScene.attachForms(doc),WPScene.attachTabs(doc),WPScene.attachCarousels(doc)];
     cleanup=()=>{for(const stop of dispose)stop();cleanup=()=>{}};
     doc.addEventListener("click",e=>{
      const link=e.target.closest('a[href^="#"]');
      if(!link)return;
      e.preventDefault();doc.getElementById(link.getAttribute("href").slice(1))?.scrollIntoView()
     },true);
     if(focusId)doc.getElementById(focusId)?.scrollIntoView({block:"start"});
     else frame.contentWindow.scrollTo(0,scroll)
    };
    frame.srcdoc=html;command=result.cmd;warning=!!result.warn;$("status").textContent=result.note
   }catch(error){cleanup();frame.onload=null;frame.removeAttribute("srcdoc");$("status").textContent=error.message}
   $("confirm").hidden=!warning;allow()
  }
  function show(next){
   sections=next;$("colors").hidden=!!sections;$("variants").hidden=sections!==true;
   $("controls").hidden=sections!=="buttons";pressed("actions",sections==="buttons");
   pressed("page",!sections);pressed("sections",sections===true);
   $("apply").textContent=sections==="buttons"?"Apply button":sections?(value("target")?"Replace section":"Insert section"):"Apply page style";
   preview()
  }
  function phone(on){
   pressed("phone",on);pressed("fit",!on);$("frame").style.width=on?"390px":"100%";
   if(focusId)$("frame").contentDocument?.getElementById(focusId)?.scrollIntoView()
  }
  launch.onclick=()=>open();
  function open(tool){
   if(!api.available()||!WPBuilderDesign.catalog)return;
   base=api.state();cache=null;focusId=null;
   const design=base.design,library=WPBuilderDesign.catalog,items=base.root.children.filter(n=>n.kind==="section");
   const selected=items.find(n=>WPScene.find(n,api.selected()));
   options("target",[["","Insert at end"],...items.map(n=>[n.id,n.name+" · "+n.id])],selected?.id||"");
   options("region",WPTemplateData.sections.map(s=>[s.id,s.en]));target();

   options("palette",[...library.palettes,...(base.customPalettes||[])].map(p=>[p.id,p.name]),design?.palette||"product-ember");
   options("material",[["","Keep existing"],...library.recipes.map(r=>[r.id,r.name])]);
   theme=design?.theme||"light";$("tone").value=design?.tone||"balanced";$("mode").value=design?.mode||"full";
   $("scope").value=design?"linked":"all";
   const buttons=flatten(base.root).filter(n=>n.kind==="button");
   options("button",buttons.map(n=>[n.id,n.text+" · "+n.id]),api.selected());
   $("actions").disabled=!buttons.length;
   resetButton();
   dialog.showModal();phone(false);show(tool==="buttons"?"buttons":tool==="section"||!base.root.children.length);
  };
  for(const name of ["light","dark"])$(name).onclick=()=>{theme=name;preview()};
  launch.openTool=open;
  function resetButton(){
   const n=WPScene.find(base.root,value("button"));
   const links=flatten(base.root).filter(item=>item.id!==n?.id).map(item=>["#"+item.id,item.name+" · "+item.id]);
   if(n&&!WPScene.external(n.href)&&!links.some(([href])=>href===n.href))links.push([n.href,n.href]);
   links.unshift(["","URL, email or phone"]);
   const external=WPScene.external(n?.href);
   options("link",links,external?"":n?.href);
   $("url").value=external?n.href:"";$("tab").value=n?.newTab?"new":"same";
   addressFields();
   const role=n?.style.branchRole||n?.style.fillToken;
   $("role").value=["accent","tint","surface"].includes(role)?role:"accent";
   $("shape").value="inherit";$("width").value="keep"
  }
  $("actions").onclick=()=>show("buttons");
  $("page").onclick=()=>show(false);$("sections").onclick=()=>show(true);
  $("phone").onclick=()=>phone(true);$("fit").onclick=()=>phone(false);
  function addressFields(){
   $("address").hidden=!!value("link");
   $("window").hidden=!!value("link")||!WPScene.webAddress(value("url").trim())
  }
  let addressTimer;
  $("url").oninput=()=>{
   addressFields();command=null;allow();clearTimeout(addressTimer);
   addressTimer=setTimeout(()=>{if(dialog.open&&sections==="buttons")preview()},180)
  };
  $("url").addEventListener("change",()=>clearTimeout(addressTimer));
  dialog.onchange=e=>{
   if(e.target===$("link")){addressFields();if(!value("link"))$("url").focus()}
   if(e.target===$("ack")){allow();return}
   if(e.target===$("button"))resetButton();
   if(e.target===$("target"))target();
   if(e.target===$("region"))layouts();
   show(sections)
  };
  $("cancel").onclick=()=>dialog.close();
  $("apply").onclick=()=>{
   if(!command||(warning&&!$("ack").checked)||!api.available()||JSON.stringify(base)!==JSON.stringify(api.state())){
    $("status").textContent="The page changed. Close this preview and try again.";return
   }
   api.commit(command,focusId);dialog.close()
  };
  dialog.onclose=()=>{cleanup();$("frame").onload=null;base=cache=command=null;$("frame").removeAttribute("srcdoc");launch.focus({preventScroll:true})}
 }
 return {init,sectionChoice}
})();
