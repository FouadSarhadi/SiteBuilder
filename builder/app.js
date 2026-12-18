'use strict';
(()=>{const $=id=>document.getElementById(id),loaded=WPSceneStorage.load();let history=WPScene.history(loaded.doc||WPScene.blank()),selected="page",selection=["page"],multiMode=false,snapEnabled=true,tool="select",play=false,codeOpen=false,designPalette="product-ember",designTheme="light",designRole="surface",designRecipe="minimal",designTransparency="opaque",projectPalette=null,projectTheme=null,projectColorMode=null,projectTone=null,customDraft=null,brandDraft=null,linkedMasterId=null,scope="base",zoom=1,insertKind="card",inspectorTab="type",rendered="",previewRevision=0,storageBlocked=!!loaded.error;
 const libraryLoad=WPComponentLibrary.load();let templateChoices={...WPTemplateData.presets[0].choices},legacySources=[],legacyResult=null,legacyRead=0;let componentLibrary=libraryLoad.doc,libraryBlocked=!!libraryLoad.error,libraryId=null;
 const nudgeStep=(shift=false)=>Number($("nudge-step").value)*(shift?3:1);
 let paletteTarget=null,materialTarget=null;
 let layerClip=null;
 const state=()=>history.snapshot;let workspace=null,workspaceBusy=false,workspaceStatus={blocked:false,error:"",pending:true},conceptId=null,projectImportTicket=0;
 function updateWorkspaceStatus(s){workspaceStatus=s;const el=$("workspace-status");el.textContent=s.error?s.error:s.pending?"Saving workspace…":"Workspace saved locally.";el.dataset.state=s.error?"error":s.pending?"pending":"saved";const header=$("header-save-state");header.dataset.state=el.dataset.state;header.textContent=s.error?"Save needs attention — "+s.error:s.pending?"Saving…":"Saved locally";if(workspace)renderWorkspace()}
 function renderWorkspace(){if(!workspace)return;const p=workspace.active(),items=workspace.list(),unavailable=play||workspaceBusy||workspace.blocked;const select=$("project-select");select.replaceChildren(...items.map(x=>new Option(x.name,x.id)));select.value=p.id;select.disabled=unavailable||items.length<2;$("project-current").textContent=p.name;$("project-count").textContent=items.length+" / "+WPBuilderProjects.MAX_PROJECTS;$("project-new").disabled=$("project-duplicate").disabled=unavailable||items.length>=WPBuilderProjects.MAX_PROJECTS;$("project-rename").disabled=unavailable;$("project-delete").disabled=unavailable||items.length===1;$("project-import").disabled=unavailable||items.length>=WPBuilderProjects.MAX_PROJECTS;$("project-export").disabled=workspaceBusy||!!workspaceStatus.error||workspaceStatus.pending;$("workspace-retry").disabled=play||workspaceBusy||workspace.blocked||!workspaceStatus.error;const c=p.concepts;if(!c.some(x=>x.id===conceptId))conceptId=c[0]?.id||null;const choices=$("concept-select");choices.replaceChildren(...(c.length?c.map(x=>new Option(x.name,x.id)):[new Option("No saved concepts","")]));choices.value=conceptId||"";choices.disabled=unavailable||!c.length;$("concept-count").textContent=c.length+" / "+WPBuilderProjects.MAX_CONCEPTS;$("concept-save").disabled=unavailable||c.length>=WPBuilderProjects.MAX_CONCEPTS;$("concept-restore").disabled=$("concept-delete").disabled=$("concept-rename").disabled=unavailable||!conceptId;$("concept-compare").disabled=workspaceBusy||!conceptId;WPBuilderWorkflow.workspaceChanged()}
 function setWorkspaceBusy(value){workspaceBusy=value;document.querySelector("main").inert=value;document.querySelector("header").inert=value;renderWorkspace()}
 async function workspaceAction(cmd,changeScene=false){if(!workspace||workspaceBusy||play)return;const previousProject=workspace.active().id;setWorkspaceBusy(true);try{const saveError=workspace.draft(state());if(saveError)throw Error(saveError);const scene=await workspace.change(cmd);if(changeScene){conceptId=null;loadScene(scene)}render();if(changeScene&&workspace.active().id!==previousProject)WPBuilderWorkflow.projectChanged();message("Workspace updated.");return true}catch(e){message(e.message);if(workspace.error)updateWorkspaceStatus({blocked:workspace.blocked,error:workspace.error,pending:false});return false}finally{setWorkspaceBusy(false)}}
 function libraryMessage(text){$("library-status").textContent=text}
 function selectedComponent(){const d=state(),n=WPScene.find(d.root,selected);return selection.length===1&&n&&n.kind!=="page"&&!WPScene.panelKind(n.kind)?WPScene.snapshotComponent(d,n):null}
 function renderLegacyMigration(){
  $("legacy-file").disabled=play;$("legacy-source").disabled=play||!legacySources.length;$("legacy-language").disabled=play;$("legacy-preview").disabled=play||!legacySources.length;$("legacy-apply").disabled=play||!legacyResult;$("legacy-scene-download").disabled=!legacyResult;$("legacy-report-download").disabled=!legacyResult;
 }
 function clearLegacyResult(message="Choose a source and language, then preview conversion."){legacyResult=null;$("legacy-report").textContent=message;renderLegacyMigration()}
 const galleryDescriptions={baseline:"Balanced split hero, featured cases and structured service cards.",centered:"Centered hero, restrained lists and equal portfolio grid.",editorial:"Typographic manifesto, editorial sections and scope matrix.",cinematic:"Immersive artwork, exhibition layouts and interactive showcase.",graphic:"Asymmetric hero, bento services and modular journal."};
 let galleryChoice="baseline",galleryOrigin=null,galleryDraft=null;
 function buildComposition(choices,locale){
  const current=state(),next=WPTemplates.build(choices,locale,current.design||null);
  for(const key of ["customPalettes","fonts","typography","identity"])if(current[key])next[key]=JSON.parse(JSON.stringify(current[key]));
  return WPScene.validate(next)
 }
 function renderGallery(){
  const p=WPTemplateData.presets.find(x=>x.id===galleryChoice),lang=$("gallery-language").value;
  $("gallery-selected").textContent=lang==="fa"?p.fa:p.en;
  for(const b of $("gallery-presets").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.preset===galleryChoice));
  $("gallery-frame").style.width=$("gallery-width").value+"px";
  galleryDraft=null;
  try{galleryDraft=buildComposition(p.choices,lang);$("gallery-frame").srcdoc=WPScene.render(galleryDraft);$("gallery-status").textContent="Read-only preview · visitor interactions disabled."}
  catch(e){$("gallery-frame").removeAttribute("srcdoc");$("gallery-status").textContent=e.message}
  $("gallery-apply").disabled=!galleryDraft
 }
 function openGallery(origin){
  if(play||workspaceBusy)return;
  galleryOrigin=origin;galleryChoice=$("template-preset").value||"baseline";$("gallery-language").value=$("template-language").value;
  const host=$("gallery-presets");if(!host.childElementCount)for(const p of WPTemplateData.presets){
   const b=element("button");b.type="button";b.className="gallery-preset";b.dataset.preset=p.id;b.append(element("strong",p.en),element("span",galleryDescriptions[p.id]));b.onclick=()=>{galleryChoice=p.id;renderGallery()};host.append(b)
  }
  $("template-gallery").showModal();renderGallery()
 }
 function syncTemplateChoice(p,lang){
  templateChoices={...p.choices};$("template-preset").value=p.id;$("template-language").value=lang;
  for(const section of WPTemplateData.sections)$("template-"+section.id).value=templateChoices[section.id]
 }
 function renderTemplatePicker(){
  const controls=$("template-variants");if(!controls.childElementCount){for(const section of WPTemplateData.sections){const label=element("label",section.en);label.className="field";const select=choice("template-"+section.id,section.variants.filter(v=>WPTemplates.supported[section.id].includes(v.id)).map(v=>[v.id,v.en]),templateChoices[section.id],v=>{templateChoices[section.id]=v;$("template-preset").value=""});label.append(select);controls.append(label)}WPBuilderHelp.annotateLibraryFields(controls)}
  $("template-load").disabled=play;$("template-language").disabled=play;$("template-preset").disabled=play;controls.inert=play;$("browse-templates").disabled=play||workspaceBusy;
 }
 // Browser cards share the canonical model and insertion command, never a separate object schema.
 const componentCatalog=[
  ["section","Section","structure","Structural region for page content."],
  ["box","Box","structure","Generic container for composing and positioning objects."],
  ["group","Group","structure","Container for organizing related objects."],
  ["card","Card","structure","Editable image, heading, description and link."],
  ["heading","Heading","content","Semantic heading with editable text and level."],
  ["text","Text","content","Paragraph or inline text for copy."],
  ["image","Image","content","Image or artwork with editable alternative text."],
  ["navbar","Navigation bar","navigation","Brand and a group of navigation links."],
  ["link","Link","navigation","Text link to an internal page fragment."],
  ["button","Button","navigation","Styled link for a prominent action."],
  ["accordion","Accordion","interactive","Expandable disclosure with editable content."],
  ["tabs","Tabs","interactive","Exclusive panels with keyboard navigation in Play."],
  ["carousel","Carousel","interactive","Editable slides with manual previous and next controls."],
  ["gallery","Gallery","interactive","A group of editable image objects."],
  ["table","Table","data","Semantic comparison or data table with editable cells."],
  ["form","Form","data","Preview-only form with editable fields and local validation."]
 ];
 let browserOrigin=null,browserKind="card",browserTarget=null,browserMode="insert",specimenId=null,dragKind="card",componentDrag=null,suppressDragClick=false,dragFocus=false;
 function convertibleShape(id=selected){
  const d=state(),n=WPScene.find(d.root,id);
  return !play&&!workspaceBusy&&selection.length===1&&selected===id&&!!n&&["box","group"].includes(n.kind)&&!WPScene.instanceRoot(d.root,id)
 }
 function componentTarget(kind){
  const d=state(),n=WPScene.find(d.root,browserTarget);
  if(browserMode==="convert"){
   if(!convertibleShape(browserTarget))return {error:"Select an independent box or group to convert."};
   if(n.kind===kind)return {error:"This shape is already this type."};
   try{return {name:n.name,doc:WPScene.command(d,{op:"convert",id:n.id,kind}),id:n.id}}
   catch(e){return {error:e.message}}
  }
  if(play||workspaceBusy||selection.length!==1||selected!==browserTarget||!n||!WPScene.registry[n.kind].container||WPScene.panelGroup(n.kind))return {error:"Select a content container before inserting."};
  try{return {name:n.name,doc:WPScene.command(d,{op:"add",parent:n.id,kind}),id:"n"+d.nextId}}
  catch(e){return {error:e.message}}
 }
 function renderComponentBrowser(){
  const q=$("component-search").value.trim().toLowerCase().split(/\s+/).filter(Boolean),cat=$("component-category").value;
  const items=componentCatalog.filter(([id,name,category,desc])=>(!cat||cat===category)&&q.every(term=>(id+" "+name+" "+category+" "+desc).toLowerCase().includes(term)));
  const list=$("component-results");list.replaceChildren();
  $("component-match-count").textContent=items.length+" of "+componentCatalog.length+" components";
  if(!items.some(x=>x[0]===browserKind))browserKind=items[0]?.[0]||null;
  for(const [id,name,category,desc] of items){
   const b=element("button");b.type="button";b.className="component-result";b.dataset.kind=id;b.setAttribute("aria-pressed",String(id===browserKind));const symbol=WPBuilderWorkflow.layerIcon(id),title=element("strong",name);if(symbol)b.append(WPInspector.tile(id));b.append(title,element("span",desc));if(browserMode==="convert"){const candidate=componentTarget(id);if(candidate.error){b.dataset.incompatible="true";const reason=element("small",candidate.error);reason.className="component-compatibility";b.append(reason)}}b.onclick=()=>{browserKind=id;renderComponentBrowser();list.querySelector('[data-kind="'+id+'"]')?.focus({preventScroll:true})};list.append(b)
  }
  const item=items.find(x=>x[0]===browserKind),frame=$("component-preview-frame");
  $("component-preview-title").textContent=item?item[1]:"No matching components";
  $("component-preview-description").textContent=item?item[3]:"Try a different search or category.";
  let error="";specimenId=null;
  const target=item?componentTarget(browserKind):{error:"Choose a component."};
  const contextual=!!target.doc&&$("component-preview-context").value==="destination";
  $("component-context-note").textContent=contextual?(browserMode==="convert"?"Preview of the converted shape in its actual location. The draft is unchanged.":"Preview of an unsaved insertion in the actual page, at the current canvas width."):"Default specimen; destination layout and project styles may change its appearance.";
  if(item)try{
   const specimen=contextual?target.doc:WPScene.command(WPScene.blank(),{op:"add",parent:"page",kind:browserKind});
   specimenId=contextual?target.id:"n1";
   const width=contextual?$("preview").contentDocument?.documentElement.clientWidth:0;
   frame.style.zoom="";frame.style.height="";
   frame.style.width=width?width+"px":"100%";frame.srcdoc=WPScene.render(specimen,{preview:true})
  }catch(e){error=e.message;frame.removeAttribute("srcdoc")}
  else frame.removeAttribute("srcdoc");
  $("component-insertion-target").textContent=error||target.error||(browserMode==="convert"?"Convert: "+target.name+" · Keeps ID, compatible geometry and children.":"Insert into: "+target.name);
  $("component-browser-insert").disabled=!!(error||target.error);
  $("component-prepare-drag").hidden=browserMode==="convert";$("component-prepare-drag").disabled=browserMode==="convert"||!item||!!error
 }
 function setDragKind(kind){
  if(!componentCatalog.some(x=>x[0]===kind))return;
  dragKind=kind;$("component-drag-grip").textContent="Drag: "+componentCatalog.find(x=>x[0]===kind)[1]
 }
 // Pointer capture stays in editor chrome. The iframe is queried only to find
 // the real scene container at the pointer; no dataTransfer payload is trusted.
 function dragDestination(x,y){
  if(play||workspaceBusy||!interaction.ready())return null;
  const frame=$("preview"),stage=$("viewport-stage"),r=frame.getBoundingClientRect(),s=stage.getBoundingClientRect(),doc=frame.contentDocument;
  if(!doc||x<Math.max(r.left,s.left)||x>Math.min(r.right,s.right)||y<Math.max(r.top,s.top)||y>Math.min(r.bottom,s.bottom)||document.elementFromPoint(x,y)!==frame)return null;
  const sx=r.width/frame.offsetWidth,sy=r.height/frame.offsetHeight;
  let el=doc.elementFromPoint((x-r.left)/sx,(y-r.top)/sy);
  const d=state();
  while(el){
   const n=el.id&&WPScene.find(d.root,el.id);
   if(n&&WPScene.registry[n.kind].container&&!WPScene.panelGroup(n.kind)&&!WPScene.instanceRoot(d.root,n.id)){
    const b=el.getBoundingClientRect(),left=Math.max(r.left+b.left*sx,s.left,0),top=Math.max(r.top+b.top*sy,s.top,0),right=Math.min(r.left+b.right*sx,r.right,s.right,innerWidth),bottom=Math.min(r.top+b.bottom*sy,r.bottom,s.bottom,innerHeight);
    if(right>left&&bottom>top)return {id:n.id,name:n.name,left,top,width:right-left,height:bottom-top,sx,sy,originX:r.left+(b.left+el.clientLeft)*sx,originY:r.top+(b.top+el.clientTop)*sy,clientWidth:el.clientWidth};
   }
   el=el.parentElement
  }
  return null
 }
 // Free placement uses scene coordinates, not scaled screen pixels. Width
 // is bounded to the available container; flow keeps native layout defaults.
 function placementFor(g,target,x,y){
  if(g.placement!=="free")return null;
  const available=Math.min(1600,Math.floor(target.clientWidth));
  if(available<24)return null;
  const preferred=typeof g.preferredWidth==="number"?g.preferredWidth:320;
  const width=Math.min(available,Math.max(24,Math.round(preferred)));
  const left=Math.max(0,Math.min(1600,available-width,Math.round((x-target.originX)/target.sx)));
  const top=Math.max(0,Math.min(2400,Math.round((y-target.originY)/target.sy)));
  return {width,position:{x:left,y:top}}
 }
 function finishComponentDrag(commit=false,e=null){
  if(!componentDrag)return;
  const g=componentDrag;componentDrag=null;g.mark.remove();
  const grip=$("component-drag-grip");if(grip.hasPointerCapture(g.pointer))grip.releasePointerCapture(g.pointer);
  if(!g.moved)return;
  suppressDragClick=true;
  const target=commit&&e?dragDestination(e.clientX,e.clientY):null;
  const layout=target?placementFor(g,target,e.clientX,e.clientY):null;
  if(target&&(g.placement!=="free"||layout))act({op:"add",parent:target.id,kind:g.kind,...(layout?{layout}:{})},"n"+state().nextId);
  else message("Component drag canceled. No object inserted.")
 }
 function initComponentDrag(){
  const grip=$("component-drag-grip");
  grip.addEventListener("pointerdown",e=>{
   if(play||workspaceBusy||e.button!==0||componentDrag)return;
   suppressDragClick=false;
   const mark=element("div");mark.className="component-drop-marker";mark.hidden=true;mark.setAttribute("aria-hidden","true");document.body.append(mark);
   const specimen=WPScene.command(WPScene.blank(),{op:"add",parent:"page",kind:dragKind}).root.children[0];
   componentDrag={pointer:e.pointerId,x:e.clientX,y:e.clientY,kind:dragKind,mark,moved:false,placement:$("component-placement").value,preferredWidth:specimen.layout.width};grip.setPointerCapture(e.pointerId)
  });
  grip.addEventListener("pointermove",e=>{
   const g=componentDrag;if(!g||g.pointer!==e.pointerId)return;
   if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;
   g.moved=true;e.preventDefault();
   const target=dragDestination(e.clientX,e.clientY);g.mark.hidden=!target;
   if(target){
    const layout=placementFor(g,target,e.clientX,e.clientY);
    g.mark.hidden=g.placement==="free"&&!layout;
    if(layout){
     const x=target.originX+layout.position.x*target.sx,y=target.originY+layout.position.y*target.sy;
     const l=Math.max(target.left,x),t=Math.max(target.top,y),r=Math.min(target.left+target.width,x+layout.width*target.sx),b=Math.min(target.top+target.height,y+32);
     g.mark.hidden=r<=l||b<=t;
     Object.assign(g.mark.style,{left:l+"px",top:t+"px",width:Math.max(0,r-l)+"px",height:Math.max(0,b-t)+"px"});
     g.mark.textContent="Free · "+layout.position.x+", "+layout.position.y
    }else{
     Object.assign(g.mark.style,{left:target.left+"px",top:target.top+"px",width:target.width+"px",height:target.height+"px"});g.mark.textContent="Insert into "+target.name
    }
   }
  });
  grip.addEventListener("pointerup",e=>{if(componentDrag?.pointer===e.pointerId)finishComponentDrag(true,e)});
  grip.addEventListener("pointercancel",()=>finishComponentDrag());
  grip.addEventListener("lostpointercapture",()=>finishComponentDrag());
  grip.addEventListener("keydown",e=>{if(e.key==="Escape"&&componentDrag){finishComponentDrag();e.preventDefault();e.stopPropagation()}});
  grip.addEventListener("click",e=>{
   if(suppressDragClick&&e.detail!==0){suppressDragClick=false;return}
   if(play||workspaceBusy)return;
   const d=state(),n=WPScene.find(d.root,selected);
   if(selection.length!==1||!n||!WPScene.registry[n.kind].container||WPScene.panelGroup(n.kind)||WPScene.instanceRoot(d.root,n.id)){openComponentBrowser(grip);return}
   act({op:"add",parent:selected,kind:dragKind},"n"+d.nextId)
  });
 }
 function openComponentBrowser(origin,mode="insert"){
  if(play||workspaceBusy||mode==="convert"&&!convertibleShape())return;
  browserOrigin=origin;browserTarget=selected;browserMode=mode;browserKind=mode==="convert"?"heading":insertKind;
  $("component-browser-title").textContent=mode==="convert"?"Convert selected shape":"Insert a component";
  $("component-browser-instructions").textContent=mode==="convert"?"Choose what this drawn shape should become. Compatible layout and children are retained; interactive containers may require their own layout. Preview before converting.":"Browse native objects, preview their starting appearance, and insert into the selected container.";
  $("component-browser-insert").textContent=mode==="convert"?"Convert shape":"Insert component";
  $("component-preview-context").options[0].textContent=mode==="convert"?"Selected shape":"Selected destination";
  if(mode==="convert")$("component-preview-context").value="destination";
  $("component-search").value="";$("component-category").value="";
  if(WPBuilderWorkflow.enabled)WPInspector.library(mode);
  $("component-browser").showModal();renderComponentBrowser();$("component-search").focus()
 }
 function renderComponentLibrary(){
  const choice=$("saved-component"),n=WPScene.find(state().root,selected),item=componentLibrary.items.find(i=>i.id===libraryId);
  if(!item)libraryId=componentLibrary.items[0]?.id??null;
  choice.replaceChildren(...(componentLibrary.items.length?componentLibrary.items.map(i=>new Option(i.name+" · "+i.component.kind,String(i.id))):[new Option("No saved components","")]));
  choice.value=libraryId===null?"":String(libraryId);
  const active=componentLibrary.items.find(i=>i.id===libraryId),available=!play&&!libraryBlocked,canSave=!!selectedComponent();
  choice.disabled=!available||!componentLibrary.items.length;
  $("save-component").disabled=!available||!canSave||componentLibrary.items.length>=WPComponentLibrary.MAX;
  $("rename-component").disabled=$("delete-component").disabled=!available||!active;
  $("update-component").disabled=!available||!active||!canSave;
  $("insert-saved-component").disabled=!available||!active||selection.length!==1||!n||!WPScene.registry[n.kind].container||WPScene.panelGroup(n.kind);
  $("component-library-export").disabled=libraryBlocked||!componentLibrary.items.length;
  $("component-library-import").disabled=play;
  $("component-library-reset").hidden=!libraryBlocked;$("component-library-reset").disabled=play;
  $("component-library-name").disabled=play||libraryBlocked;
  $("library-count").textContent=componentLibrary.items.length+" / "+WPComponentLibrary.MAX;
  $("library-item-note").textContent=active?active.name+" · "+active.component.kind+" · independent editable copy":"Save a selection to reuse it in another scene."
 }
 function changeLibrary(cmd,nextId=null){
  if(play||libraryBlocked)return;
  try{const next=WPComponentLibrary.edit(componentLibrary,cmd);componentLibrary=next;if(nextId!==null)libraryId=nextId;const error=WPComponentLibrary.save(next);renderComponentLibrary();libraryMessage(error||"Component library saved locally.")}
  catch(e){libraryMessage(e.message)}
 }
 function renderLinkedComponents(d,n){
  const masters=d.masters||[],select=$("linked-master"),root=WPScene.instanceRoot(d.root,n.id);
  if(!masters.some(m=>m.id===linkedMasterId))linkedMasterId=masters[0]?.id||null;
  select.replaceChildren(...(masters.length?masters.map(m=>new Option(m.name+" · "+WPScene.instances(d.root,m.id).length+" instances",m.id)):[new Option("No linked masters","")]));
  select.value=linkedMasterId||"";select.disabled=play||!masters.length;
  $("make-linked-master").disabled=play||selection.length!==1||n.kind==="page"||WPScene.panelKind(n.kind)||!!root||WPScene.instances(n).length>0||masters.length>=20;
  $("insert-linked-instance").disabled=play||selection.length!==1||!linkedMasterId||!!root||!WPScene.registry[n.kind].container||WPScene.panelGroup(n.kind);
  $("remove-linked-master").disabled=play||!linkedMasterId||WPScene.instances(d.root,linkedMasterId).length>0;
  $("linked-count").textContent=masters.length+" / 20";
  $("linked-note").textContent=root?"Selected inside "+(WPScene.masterFor(d,root.instance.master)?.name||"linked component")+". Use Type to publish or detach.":"Project-local masters are included in scene backups."
 }
 const tabs=[["type","Type"],["layout","Layout"],["appearance","Appearance"],["behavior","Behavior"],["html","HTML / SEO"]];let panel=null;
 function chooseTab(key,focus=false){WPBuilderWorkflow.revealTab(key);const buttons=[...$("properties").querySelectorAll("[role=tab]")];if(!buttons.some(b=>b.dataset.tab===key))return;inspectorTab=key;for(const b of buttons){const active=b.dataset.tab===key;b.setAttribute("aria-selected",String(active));b.tabIndex=active?0:-1;$(b.getAttribute("aria-controls")).hidden=!active;if(active&&focus){WPBuilderNavigation.revealInspector();b.focus({preventScroll:true})}}}
 function message(text){$('status').textContent=text}
 function persist(){if(!workspace)return "Workspace not ready. Export a scene backup.";const error=workspace.draft(state());return error||"Saving workspace…"}
 function act(cmd,next){if(workspaceBusy)return;try{const changed=history.commit(cmd);if(next){selection=Array.isArray(next)?next:[next];selected=selection[0]||"page"}render();message(changed?(persist()||"Saved locally."):"No change.")}catch(e){message(e.message);render()}}
 function loadScene(doc){layerClip=null;WPBuilderNavigation.reset();interaction.cancel();history=WPScene.history(doc);projectPalette=null;projectTheme=null;projectColorMode=null;projectTone=null;customDraft=null;brandDraft=null;linkedMasterId=null;selected="page";selection=["page"];multiMode=false;$("multi-select").setAttribute("aria-pressed","false");}
 function reset(doc,ask=true){if(workspaceBusy||ask&&!confirm("Replace this scene? Download a backup first if needed."))return false;loadScene(doc);render();message(persist()||"New scene saved locally.");return true}
 function element(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
 function field(label,control){const row=element("div");row.className="help-field";const e=element("label",label);e.className="field";e.dataset.helpLabel=label;e.append(control);row.append(e,WPBuilderHelp.fieldHelp(control,label));panel.append(row)}
 function choice(id,values,value,fn){const s=element("select");s.id=id;for(const v of values)s.append(Array.isArray(v)?new Option(v[1],v[0]):new Option(v,v));s.value=value;s.onchange=()=>fn(s.value);return s}
 function input(id,value,fn,type="text"){const i=element("input");i.id=id;i.type=type;i.value=value;i.onchange=()=>fn(i.value);return i}
 async function readImage(file){
  if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw Error("Choose PNG, JPEG or WebP");
  if(Math.ceil(file.size/3)*4+32>WPScene.sceneLimit)throw Error("This file alone exceeds the scene budget. Choose a smaller copy.");
  const img=new Image(),url=URL.createObjectURL(file);
  try{
   img.src=url;await img.decode();
   if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>16000000)throw Error("Image exceeds 16 megapixels. Resize it before importing.")
  }finally{URL.revokeObjectURL(url)}
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();reader.onload=()=>resolve(reader.result);
   reader.onerror=()=>reject(Error("Image could not be read"));reader.readAsDataURL(file)
  })
 }
 function destinationField(n,id,update){
  const actions=id==="href";
  const url=input(id,actions||WPScene.external(n.href)?n.href:"",v=>{
   if(!WPScene.validDestination(v.trim())){
    url.setCustomValidity("Enter https://example.com, mailto:name@example.com, tel:+123456 or #page.");
    url.reportValidity();return
   }
   update({href:v.trim()})
  });
  url.dir="ltr";url.placeholder="https://, mailto: or tel:";url.oninput=()=>url.setCustomValidity("");
  field(actions?"Destination URL or #layer":"URL, email or phone",url);
  if(WPScene.webAddress(n.href))field("Open in",choice(id+"-tab",[["same","Same tab"],["new","New tab"]],n.newTab?"new":"same",v=>update({newTab:v==="new"})))
 }
 function selectNode(id,toggle=false){const root=state().root;if(!WPScene.find(root,id))return;
  if((toggle||multiMode)&&id!=="page"&&selected!=="page"){const same=WPScene.locate(root,id)?.parent.id===WPScene.locate(root,selected)?.parent.id;if(!same){message("Multi-select is limited to objects in the same container.");return}if(!selection.includes(id)&&selection.length>=100){message("Select up to 100 sibling objects.");return}selection=selection.includes(id)?selection.filter(x=>x!==id):[...selection,id];if(!selection.length)selection=[id];selected=selection[0]}
  else{selected=id;selection=[id]}render()
 }
 function duplicate(){const d=state(),{entries}=WPScene.siblings(d.root,selection);let next=d.nextId;const count=n=>1+n.children.reduce((sum,c)=>sum+count(c),0);const ids=entries.map(({node})=>{const id="n"+next;next+=count(node);return id});act({op:"duplicateMany",ids:selection},ids)}
 function arrange(mode){
  try{if(!interaction.ready())throw Error('Preview is updating; try again.');const d=state(),{parent,entries}=WPScene.siblings(d.root,selection),doc=$("preview").contentDocument,w=doc.defaultView.innerWidth;if((scope==="mobile")!==(w<=700))throw Error("Choose a preview width matching the layout scope.");
   const parentEl=doc.getElementById(parent.id),pr=parentEl.getBoundingClientRect(),originX=pr.left+parentEl.clientLeft,originY=pr.top+parentEl.clientTop;
   const items=entries.map(({node})=>{const r=doc.getElementById(node.id).getBoundingClientRect(),l=WPScene.effectiveLayout(node,scope);if(!l.position)throw Error("Alignment requires free-position objects.");return {id:node.id,l,x:r.left-originX,y:r.top-originY,w:r.width,h:r.height}});
   const left=Math.min(...items.map(r=>r.x)),right=Math.max(...items.map(r=>r.x+r.w)),top=Math.min(...items.map(r=>r.y)),bottom=Math.max(...items.map(r=>r.y+r.h));
   const horizontal=["left","center","right","distribute-x"].includes(mode),axis=horizontal?"x":"y",size=horizontal?"w":"h",start=horizontal?left:top,end=horizontal?right:bottom;
   if(mode.startsWith("distribute")){const sorted=[...items].sort((a,b)=>a[axis]-b[axis]),gap=(end-start-sorted.reduce((sum,r)=>sum+r[size],0))/(sorted.length-1);if(gap<0)throw Error("Not enough space to distribute without overlap.");let p=start;for(const r of sorted){r[axis]=p;p+=r[size]+gap}}
   else for(const r of items)r[axis]=["left","top"].includes(mode)?start:["right","bottom"].includes(mode)?end-r[size]:(start+end-r[size])/2;
   const positions=items.map(r=>({id:r.id,anchor:horizontal?"left":r.l.anchor,position:{x:horizontal?Math.round(r.x):r.l.position.x,y:horizontal?r.l.position.y:Math.round(r.y)}}));
   act({op:"arrange",ids:selection,scope,positions},selection)
  }catch(e){message(e.message)}
 }
 function setTool(v){tool=v;for(const k of ["select","section","box","pan"])$('tool-'+k).setAttribute("aria-pressed",String(k===v));$('canvas-hint').textContent=v==="select"?"Select or drag; Ctrl/⌘-click to select siblings. Shift-drag transfers one object; Alt bypasses snapping.":v==="section"?"Drag to set the height of a new page section.":v==="pan"?"Drag to scroll the workspace and page without editing objects.":"Drag inside a container to draw a positioned box.";interaction.setTool(v)}
 function quickActions(id){
  const d=state(),n=WPScene.find(d.root,id);if(!n||id==="page"||selection.length!==1||selected!==id||play)return [];
  const parent=WPScene.locate(d.root,id)?.parent;
  const extra=[];
  if(WPBuilderWorkflow.enabled){
   extra.push({key:"quick-edit",label:"Quick edit…"}, {key:"layer-menu",label:"Layer actions…"});
   if(n.kind==="section"&&parent?.id==="page")extra.push({key:"section",label:"Change section layout"});
   if(n.kind==="button")extra.push({key:"buttons",label:"Button style"});
   if(n.href)extra.push({key:"destination",label:"Link destination"});
   extra.push({key:"element-code",label:"Custom code…"})
  }
  return [...extra,...(["heading","text","link","button"].includes(n.kind)?[{key:"edit-text",label:"Edit text"}]:[]),{key:"type",label:"Type / content"},{key:"layout",label:"Layout"},{key:"appearance",label:"Appearance"},{key:"behavior",label:"Behavior"},{key:"html",label:"HTML / SEO"},{key:"parent",label:"Select parent",disabled:!parent},{key:"duplicate",label:"Duplicate",disabled:WPScene.panelKind(n.kind)},{key:"remove",label:"Remove",disabled:WPScene.panelKind(n.kind)&&parent.children.length===1}]
 }
 function quickAction(id,key){
  if(workspaceBusy||play||selected!==id||selection.length!==1)return;
  const item=quickActions(id).find(x=>x.key===key);if(!item||item.disabled)return;
  if(key==="layer-menu"){
   const box=$("preview").contentDocument.getElementById(id)?.getBoundingClientRect();
   if(box)WPBuilderNavigation.canvasMenu(id,box.left+12,box.top+12);
   return
  }
  if(key==="quick-edit"){WPBuilderWorkflow.quickEditor();return}
  if(key==="section"||key==="buttons"){$("live-launch").openTool(key);return}
  if(key==="element-code"){
   const d=state(),n=WPScene.find(d.root,id);
   if(n)WPDetailControls.editor(n,patch=>act({op:"update",id,patch}),d);
   return
  }
  if(key==="destination"){WPBuilderWorkflow.openLinks();return}
  if(["type","layout","appearance","behavior","html"].includes(key)){chooseTab(key,true);$("inspect-"+key)?.scrollIntoView({block:"nearest"});return}
  if(key==="edit-text"){interaction.editText(id);return}
  if(key==="parent"){const parent=WPScene.locate(state().root,id)?.parent;if(parent)selectNode(parent.id);return}
  if(key==="duplicate"){duplicate();return}
  if(key==="remove")act({op:"remove",id},"page");
 }
 const interaction=WPSceneInteraction.init($('preview'),{state,canvasMenu:WPBuilderNavigation.canvasMenu,selected:()=>selected,selection:()=>selection,multiMode:()=>multiMode,snapEnabled:()=>snapEnabled,nudgeStep,message,select:selectNode,commit:act,setTool,scope:()=>scope,quickActions,quickAction,pan:(dx,dy,win)=>{const stage=$("viewport-stage"),x=stage.scrollLeft,y=stage.scrollTop;stage.scrollBy(dx,dy);win.scrollBy((dx-(stage.scrollLeft-x))/zoom,(dy-(stage.scrollTop-y))/zoom)}});
 function render(){const d=state();selection=selection.filter(id=>WPScene.find(d.root,id));if(!selection.length)selection=["page"];selected=selection[0];const n=WPScene.find(d.root,selected),container=WPScene.registry[n.kind].container,l=WPScene.effectiveLayout(n,scope),active=document.activeElement?.id,activeLayer=document.activeElement?.dataset?.id;
 WPBuilderNavigation.render();
 $('properties').replaceChildren();
 const summary=element("div");summary.className="inspector-summary";const title=element("strong",selection.length>1?selection.length+" objects selected":n.name);const context=element("small",selection.length>1?"Shared container · batch editing":n.kind+" · "+n.id);summary.append(title,context);$("properties").append(summary);
 const available=selection.length>1?tabs.filter(([k])=>k==="type"||k==="layout"):tabs;
 const visibleTabs=WPBuilderWorkflow.allowedTabs(available);if(!visibleTabs.some(([k])=>k===inspectorTab))inspectorTab=visibleTabs[0][0];
 const tablist=element("div");tablist.className="inspector-tabs";tablist.setAttribute("role","tablist");tablist.setAttribute("aria-label","Object properties");$("properties").append(tablist);
 const panels={};for(const [key,label] of available){const b=element("button",label);b.type="button";b.id="inspect-"+key;b.dataset.tab=key;b.setAttribute("role","tab");b.setAttribute("aria-controls","panel-"+key);b.onclick=()=>chooseTab(key,true);b.onkeydown=e=>{const visible=WPBuilderWorkflow.allowedTabs(available),index=visible.findIndex(([k])=>k===key),last=visible.length-1,offset=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;const next=e.key==="Home"?0:e.key==="End"?last:offset?(index+offset+visible.length)%visible.length:-1;if(next>=0){e.preventDefault();chooseTab(visible[next][0],true)}};tablist.append(b);const p=element("section");p.id="panel-"+key;p.className="inspector-panel";p.setAttribute("role","tabpanel");p.setAttribute("aria-labelledby",b.id);panels[key]=p;$("properties").append(p)}
 const descriptions={type:"Choose what this object is and edit its content.",layout:"Control sizing, responsive layout and placement.",appearance:"Choose a material, colors and corner shape.",behavior:"Configure supported interactions in Play and export.",html:"Choose semantic markup and search-friendly page metadata."};
 function use(key){panel=panels[key];return panel}
 for(const [key] of available){const hint=element("p",descriptions[key]);hint.className="note panel-hint";panels[key].append(hint)}
 const directionOptions=[["","Inherit"],["auto","Auto · first character"],["rtl","RTL · راست به چپ"],["ltr","LTR · Left to right"]];
 const setDirection=v=>update({style:{direction:v||null}});
 use("type");const update=patch=>act({op:"update",id:n.id,scope,patch});
 const action=(id,label,fn,disabled=false)=>{const b=element("button",label);b.id=id;b.disabled=disabled;b.onclick=fn;return b};
 const nudgeControls=()=>{const row=element('div');row.className='actions nudge-controls';row.setAttribute('role','group');row.setAttribute('aria-label','Nudge selection by '+nudgeStep()+' pixels');for(const [id,label,dx,dy] of [['left','← Left',-1,0],['right','Right →',1,0],['up','↑ Up',0,-1],['down','↓ Down',0,1]])row.append(action('nudge-'+id,label,()=>interaction.nudge(dx*nudgeStep(),dy*nudgeStep())));panel.append(row)};
 if(selection.length>1){
  const help=element("p","Same-container selection. Duplicate or delete together; group consecutive flow objects, or align and drag free-position siblings together. Turn Multi-select off before dragging.");help.className="note";panel.append(help);
  const buttons=element("div");buttons.className="actions";buttons.append(action("duplicate-many","Duplicate selection",duplicate),action("group-selection","Group",()=>act({op:"group",ids:selection},"n"+d.nextId),!WPScene.groupable(d.root,selection)),action("clear-selection","Keep first",()=>{selection=[selected];render()}));panel.append(buttons);
  use("layout");field("Layout scope",choice("layout-scope",[["base","All widths (base)"],["mobile","Mobile ≤700px"]],scope,v=>{scope=v;interaction.cancel();render()}));
  const free=selection.every(id=>WPScene.effectiveLayout(WPScene.find(d.root,id),scope).position);
  const align=element("div");align.className="actions";for(const [mode,label] of [["left","Align left"],["center","Align center"],["right","Align right"],["top","Align top"],["middle","Align middle"],["bottom","Align bottom"],["distribute-x","Distribute horizontally"],["distribute-y","Distribute vertically"]])align.append(action("arrange-"+mode,label,()=>arrange(mode),!free||(mode.startsWith("distribute")&&selection.length<3)));panel.append(align);if(free)nudgeControls();
 }else{
 if(WPBuilderWorkflow.enabled){
  if(n.kind==="section"&&WPScene.locate(d.root,n.id)?.parent.id==="page")panel.append(action("change-section","Change section layout…",()=>$("live-launch").openTool("section")));
  if(n.kind==="button")panel.append(action("button-style","Button style and size…",()=>$("live-launch").openTool("buttons")));
  if(n.href){
   const destinations=[];
   WPScene.themeMap(d.root,(node,fill,role,depth)=>{if(node.id!==n.id)destinations.push(["#"+node.id,"· ".repeat(depth)+node.name+" · "+node.id])});
   if(!WPScene.external(n.href)&&!destinations.some(([k])=>k===n.href))destinations.push([n.href,n.href]);
   destinations.unshift(["","URL, email or phone"]);
   field("On click · go to",choice("content-link",destinations,WPScene.external(n.href)?"":n.href,href=>{
    if(href)update({href});else $("content-url").focus()
   }));
   destinationField(n,"content-url",update)
  }
 }
 if(d.identity&&container&&!WPScene.panelGroup(n.kind)&&!WPScene.instanceRoot(d.root,n.id))panel.append(action("insert-brand","Insert brand",()=>act({op:"insertBrand",parent:n.id},"n"+d.nextId)));
 const linkedRoot=WPScene.instanceRoot(d.root,n.id);
 if(linkedRoot){const master=WPScene.masterFor(d,linkedRoot.instance.master),linked=element("section");linked.className="design-shelf";linked.append(element("strong","Linked · "+master.name),element("p","Content and property overrides are editable. Detach before changing child structure."));panel.append(linked);if(linkedRoot.id!==n.id)linked.append(action("select-instance-root","Select instance root",()=>selectNode(linkedRoot.id)));else{
  linked.append(action("publish-master","Publish to linked instances",()=>{if(confirm("Publish this instance as the master? Other instances keep their local property overrides."))act({op:"publishMaster",id:n.id})}));
  linked.append(action("detach-instance","Detach instance",()=>act({op:"detachInstance",id:n.id})));
 }}
 if(n.kind!=="page"){if(!WPScene.panelKind(n.kind))panel.append(action("duplicate-single","Duplicate",duplicate));if(n.kind==="group")panel.append(action("ungroup","Ungroup",()=>{const ids=n.children.map(c=>c.id);act({op:"ungroup",id:n.id},ids.length?ids:"page")}));field("Type",choice("type",(WPScene.panelGroup(n.kind)||WPScene.panelKind(n.kind))?[n.kind]:Object.keys(WPScene.registry).filter(k=>k!=="page"&&!WPScene.panelKind(k)),n.kind,kind=>act({op:"convert",id:n.id,kind})));field("Name",input("name",n.name,name=>update({name})));
  field("HTML element",choice("element-tag",WPScene.registry[n.kind].tags.map(tag=>[tag,"<"+tag+">"]),n.tag,tag=>update({tag})))}
 if(!container&&!["image","table","form"].includes(n.kind)){const text=element("textarea");text.id="content";text.value=n.text;text.dir=n.style.direction||"auto";text.onchange=()=>update({text:text.value});field("Content",text);
  field("Writing direction",choice("content-direction",directionOptions,n.style.direction||"",setDirection))}

 if(n.kind==="form"){
  const data=n.formData,copy=()=>JSON.parse(JSON.stringify(data)),patch=values=>update({formData:{...copy(),...values}}),edit=(i,values)=>{const next=copy();Object.assign(next.fields[i],values);update({formData:next})};
  field("Form accessible name",input("form-label",data.label,v=>patch({label:v})));
  field("Validation button label",input("form-button",data.button,v=>patch({button:v})));
  field("Form arrangement",choice("form-presentation",["stack","columns","steps"],data.presentation,v=>patch({presentation:v})));
  panel.append(element("p","Preview only: values are validated locally and never sent or saved. Connect a backend outside the editor before using the exported form for real enquiries."));
  data.fields.forEach((f,i)=>{
   const shelf=element("section");shelf.className="design-shelf";shelf.append(element("strong","Field "+(i+1)));panel.append(shelf);const previous=panel;panel=shelf;
   field("Field type",choice("form-type-"+i,WPScene.formTypes,f.type,v=>edit(i,{type:v,...(v==="select"&&!f.options.length?{options:["Option A","Option B"]}:{})})));
   field("Field label",input("form-label-"+i,f.label,v=>edit(i,{label:v})));
   field("Required",choice("form-required-"+i,[["yes","Yes"],["no","No"]],f.required?"yes":"no",v=>edit(i,{required:v==="yes"})));
   if(f.type!=="checkbox")field("Placeholder",input("form-placeholder-"+i,f.placeholder,v=>edit(i,{placeholder:v})));
   if(f.type==="select"){const options=element("textarea");options.id="form-options-"+i;options.value=f.options.join("\n");options.onchange=()=>edit(i,{options:options.value.split(/\n/).map(x=>x.trim()).filter(Boolean)});field("Options (one per line)",options)}
   if(data.presentation==="steps")field("Stage",choice("form-stage-"+i,["1","2","3"],String(f.stage),v=>edit(i,{stage:Number(v)})));
   const move=delta=>{const next=copy();[next.fields[i],next.fields[i+delta]]=[next.fields[i+delta],next.fields[i]];update({formData:next})};
   const buttons=element("div");buttons.className="actions";buttons.append(action("form-up-"+i,"Earlier",()=>move(-1),i===0),action("form-down-"+i,"Later",()=>move(1),i===data.fields.length-1),action("form-remove-"+i,"Remove field",()=>{const next=copy();next.fields.splice(i,1);update({formData:next})},data.fields.length<=1));panel.append(buttons);panel=previous
  });
  panel.append(action("form-add-field","Add field",()=>{const next=copy();next.fields.push({type:"text",label:"New field",required:false,placeholder:"",options:[],stage:1});update({formData:next})},data.fields.length>=12));
 }
 if(n.kind==="table"){
  const data=n.tableData,rows=data.rows,copy=()=>JSON.parse(JSON.stringify(data)),resize=(r,c)=>{const next=copy();next.rows=Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>rows[i]?.[j]??""));update({tableData:next})};
  field("Table caption",input("table-caption",data.caption,v=>update({tableData:{...copy(),caption:v}})));
  const controls=element("div");controls.className="actions";controls.append(action("table-add-row","Add row",()=>resize(rows.length+1,rows[0].length),rows.length>=12),action("table-remove-row","Remove last row",()=>{if(confirm("Remove the last row?"))resize(rows.length-1,rows[0].length)},rows.length<=2),action("table-add-column","Add column",()=>resize(rows.length,rows[0].length+1),rows[0].length>=6),action("table-remove-column","Remove last column",()=>{if(confirm("Remove the last column?"))resize(rows.length,rows[0].length-1)},rows[0].length<=2));panel.append(controls);panel.append(element("p","First row contains column headings; first column contains row headings. Cells are plain text."));
  rows.forEach((row,i)=>row.forEach((value,j)=>field("Row "+(i+1)+" · column "+(j+1),input("table-cell-"+i+"-"+j,value,v=>{const next=copy();next.rows[i][j]=v;update({tableData:next})}))));
 }
 if(n.kind==="image"){const file=element("input");file.type="file";file.id="image-file";file.accept="image/png,image/jpeg,image/webp";file.onchange=async()=>{const f=file.files[0];if(!f)return;const before=JSON.stringify(state());try{const data=await readImage(f);if(play||selected!==n.id||JSON.stringify(state())!==before)throw Error("Selection or draft changed; choose the image again");update({src:data})}catch(e){message(e.message);file.value=""}};field("Local image",file);field("Built-in artwork",choice("image-art",[["","None"],...Object.entries(WPTemplateAssets).map(([id,asset])=>[id,asset.label[d.locale==="fa"?1:0]])],n.art||"",v=>update(v?{src:"",art:v,alt:WPTemplateAssets[v].label[d.locale==="fa"?1:0]}:{art:null})));if(n.art)field("Artwork colors",choice("art-theme",[["project","Follow project palette"],["original","Original artwork colors"]],n.artTheme||"project",v=>update({artTheme:v})));if(n.src||n.art)panel.append(action("clear-image","Restore placeholder",()=>update({src:"",art:null})))}
 if(n.id==="page")panel.append(element("p","Page root · add sections or draw objects within the canvas."));
 if(WPScene.panelGroup(n.kind)){panel.append(element("p",n.kind==="carousel"?"Slides are editable containers. Select a slide in Layers.":"Tab labels use panel names. Select a panel in Layers to edit its content."));panel.append(action("add-tab-panel",n.kind==="carousel"?"Add slide":"Add panel",()=>act({op:"addTabPanel",id:n.id},"n"+d.nextId),n.children.length>=12));for(const child of n.children)panel.append(action("select-"+child.id,child.name,()=>selectNode(child.id)))}
 use("layout");field("Layout scope",choice("layout-scope",[["base","All widths (base)"],["mobile","Mobile ≤700px"]],scope,v=>{scope=v;interaction.cancel();render()}));
 const scopeNote=element("p",scope==="mobile"?"Mobile edits override the base. Choose a mobile preview to see them.":"Base edits apply at every width unless overridden.");scopeNote.className="note";panel.append(scopeNote);
 if(scope==="mobile")panel.append(action("mobile-inherit","Reset mobile overrides",()=>act({op:"clearMobile",id:n.id}),!n.layout.mobile));
 if(n.kind==="accordion")panel.append(element("p","Accordion content uses a vertical flow. To create a free-position composition, add a nested box."));
 if(container&&!["accordion","tabs","carousel"].includes(n.kind)){field("Layout",choice("layout",["stack","row","grid"],l.mode,mode=>update({layout:{mode}})));field(l.mode==="row"?"Vertical alignment":"Horizontal alignment",choice("align",["stretch","start","center","end"],l.align,align=>update({layout:{align}})));field(l.mode==="row"?"Horizontal distribution":"Vertical distribution",choice("justify",["start","center","end","space-between"],l.justify,justify=>update({layout:{justify}})));if(l.mode==="grid"){field("Grid columns",choice("columns",[["auto","Auto"],...Array.from({length:6},(_,i)=>String(i+1))],l.columns===null?"auto":String(l.columns),v=>update({layout:{columns:v==="auto"?null:Number(v),tracks:null}})));if(l.columns!==null)field("Column proportions (e.g. 2,1)",input("grid-tracks",l.tracks?.join(",")||"",v=>{const parts=v.trim()?v.split(",").map(x=>Number(x.trim())):null;if(parts&&(parts.length!==l.columns||!parts.every(x=>Number.isInteger(x)&&x>=1&&x<=24))){message("Enter "+l.columns+" integer proportions from 1 to 24, or leave blank for equal columns.");render();return}update({layout:{tracks:parts}})}))}}
 if(n.kind==="image"){field("Image aspect ratio",choice("image-ratio",WPScene.imageRatios,l.imageRatio,v=>update({layout:{imageRatio:v}})));field("Image fit",choice("image-fit",["cover","contain","fill"],l.imageFit,v=>update({layout:{imageFit:v}})))}
 field("Width behavior",choice("width-mode",[["fill","Fill parent"],["fit","Fit content"],["fixed","Custom size"]],l.width===null?"fill":l.width==="fit"?"fit":"fixed",v=>update({layout:{width:v==="fill"?null:v==="fit"?"fit":l.width!=null&&l.width!=="fit"?l.width:240}})));
 if(n.kind!=="page")field("Margin · above and below (px)",input("margin",l.margin??0,v=>update({layout:{margin:Number(v)}}),"number"));
 if(container){field("Gap · between children (px)",input("gap",l.gap,v=>update({layout:{gap:Number(v)}}),"number"));field("Padding · inside edges (px)",input("padding",l.padding,v=>update({layout:{padding:Number(v)}}),"number"))}
 if(WPBuilderWorkflow.enabled){
  WPInspector.dimensions(l,n,scope,field,update,(field,other)=>act({op:"clearMobile",id:n.id,field,other}))
 }else{
 field("Width (px; blank = fill)",input("width",typeof l.width==="number"?l.width:"",v=>update({layout:{width:v===""?null:Number(v)}}),"number"));
 field("Maximum width (px; blank = none)",input("max-width",l.maxWidth??"",v=>update({layout:{maxWidth:v===""?null:Number(v)}}),"number"));
 field("Minimum height (px)",input("height",l.minHeight,v=>update({layout:{minHeight:Number(v)}}),"number"));
 }
 if(n.id!=="page"){
  if(!["accordion","tabs","carousel"].includes(WPScene.locate(d.root,n.id)?.parent.kind))field("Placement",choice("placement",["Flow","Free"],l.position?"Free":"Flow",v=>update({layout:{position:v==="Free"?{x:0,y:0}:null}})));else panel.append(element("p","Panel and accordion items stay in flow. Use order controls to rearrange."));if(l.position){field("Horizontal anchor",choice("anchor",[["left","Left edge"],["right","Right edge"],["center","Centered"]],l.anchor,anchor=>update({layout:{anchor}})));if(l.anchor!=="center")field(l.anchor==="right"?"Right inset (px)":"Left inset (px)",input("position-x",l.position.x,v=>update({layout:{position:{...l.position,x:Number(v)}}}),"number"));field("Top inset (px)",input("position-y",l.position.y,v=>update({layout:{position:{...l.position,y:Number(v)}}}),"number"));if(l.anchor==="center"){panel.append(element("p","Centered horizontally. Dragging or resizing horizontally switches to a left anchor."))}nudgeControls()}
  const from=WPScene.locate(d.root,n.id),targets=[];function collect(node){if(node.id===n.id)return;if(WPScene.registry[node.kind].container&&!WPScene.panelGroup(node.kind))targets.push([node.id,node.name+" · "+node.id]);node.children.forEach(collect)}collect(d.root);
  if(!WPScene.panelKind(n.kind))field("Move into container",choice("move-parent",targets,from.parent.id,parent=>act({op:"move",id:n.id,parent},n.id)));
  const order=element("div");order.className="actions";order.append(action("order-earlier","Earlier",()=>act({op:"move",id:n.id,parent:from.parent.id,index:from.index-1},n.id),from.index===0),action("order-later","Later",()=>act({op:"move",id:n.id,parent:from.parent.id,index:from.index+1},n.id),from.index===from.parent.children.length-1));panel.append(order);
 }
 use("appearance");
 const fontChoices=[["","Default / inherit"],["system","System sans"],["farsi","فارسی · Vazirmatn / Tahoma"],["serif","Serif"],["mono","Monospace"],...(d.fonts||[]).map(f=>["font-"+f.id,f.family+" · "+f.min+(f.max===f.min?"":"–"+f.max)+" "+f.style])];
 const library=WPBuilderDesign.catalog,displayStyle=WPScene.effectiveStyle(d,n),palettes=[...(library?.palettes||[]),...(d.customPalettes||[])];
 WPDetailControls.effects(panel,n,displayStyle,update);
 if(n.id==="page"&&library){
  const shelf=element("section");shelf.className="design-shelf";shelf.append(element("strong","Project colors"),element("p",d.design?"Active: "+(palettes.find(p=>p.id===d.design.palette)?.name||d.design.palette)+" · "+d.design.theme:"No project palette yet. Existing objects retain their local colors."));panel.append(shelf);const previous=panel;panel=shelf;
  const available=projectPalette||d.design?.palette||"product-ember";const options=palettes.map(p=>[p.id,p.name]);if(!palettes.some(p=>p.id===available))options.push([available,"Stored palette (source unavailable)"]);field("Project palette",choice("project-palette",options,available,v=>{projectPalette=v;render()}));
  field("Project theme",choice("project-theme",["light","dark"],projectTheme||d.design?.theme||"light",v=>{projectTheme=v;render()}));
  field("Color mode",choice("project-color-mode",["full","mono"],projectColorMode||d.design?.mode||"full",v=>{projectColorMode=v;render()}));
  field("Color presence",choice("project-tone",["quiet","balanced","bold"],projectTone||d.design?.tone||"balanced",v=>{projectTone=v;render()}));
  const resolve=p=>WPBuilderDesign.projectFrom(p,projectTheme||d.design?.theme||"light",projectColorMode||d.design?.mode||"full",projectTone||d.design?.tone||"balanced");
  const clearPalettePending=()=>{projectPalette=projectTheme=projectColorMode=projectTone=null};
  const paletteScope=choice("palette-scope",[["page","Whole page · replace colors"],["linked","Linked colors only"]],paletteTarget||(WPBuilderWorkflow.enabled?"page":"linked"),v=>{paletteTarget=v});
  field("Apply to",paletteScope);
  const map=element("details"),summary=element("summary","Whole page · role map");map.append(summary);map.className="role-map";
  WPScene.themeMap(d.root,(item,surface,role,depth)=>{
   const row=action("role-"+item.id,"",()=>selectNode(item.id));row.type="button";row.style.paddingInlineStart=6+Math.min(depth,6)*8+"px";
   row.title="Edit "+item.name+" color bindings";
   row.append(element("span",item.name+" · "+item.id),element("strong",surface||"↳ "+role));map.append(row)
  });
  panel.append(map);
  panel.append(action("apply-project-palette","Apply project palette",()=>{const p=palettes.find(p=>p.id===available);try{if(!p)throw Error("Choose an available palette");const resolved=resolve(p);clearPalettePending();act({op:"design",design:resolved,wholePage:paletteScope.value==="page"})}catch(e){message(e.message)}},!palettes.some(p=>p.id===available)));
  const custom=d.customPalettes||[];
  if(!customDraft)customDraft={id:null,name:"My palette",colors:(palettes.find(p=>p.id===available)?.colors||["#23332d","#35483f","#397e63","#a7bba5","#f3f5ef"]).slice()};
  const editId=customDraft.id&&custom.some(p=>p.id===customDraft.id)?customDraft.id:"";
  field("Custom palette editor",choice("custom-palette-edit",[["","New palette"],...custom.map(p=>[p.id,p.name])],editId,v=>{const p=custom.find(p=>p.id===v);customDraft=p?{id:p.id,name:p.name,colors:p.colors.slice()}:{id:null,name:"My palette",colors:(palettes.find(p=>p.id===available)?.colors||customDraft.colors).slice()};render()}));
  field("Palette name",input("custom-palette-name",customDraft.name,v=>{customDraft.name=v}));
  for(const [i,label] of ["Ink","Dark surface","Brand","Supporting color","Paper"].entries())field(label,input("custom-color-"+i,customDraft.colors[i],v=>{customDraft.colors[i]=v},"color"));
  panel.append(action("custom-palette-save","Save and apply custom palette",()=>{try{const palette={id:editId||"custom-"+crypto.randomUUID().replace(/-/g,""),name:customDraft.name.trim(),colors:customDraft.colors.map(c=>c.toUpperCase())};if(!WPScene.validPalette(palette))throw Error("Enter a name and five valid colors");const resolved=resolve(palette);clearPalettePending();customDraft={...palette,colors:palette.colors.slice()};act({op:"savePalette",palette,design:resolved,wholePage:paletteScope.value==="page"})}catch(e){message(e.message)}},!editId&&custom.length>=30));
  if(editId)panel.append(action("custom-palette-delete","Delete custom palette",()=>{if(confirm("Delete this unused palette? Existing local colors stay unchanged.")){customDraft=null;act({op:"deletePalette",id:editId})}},d.design?.palette===editId));
  panel.append(element("p",custom.length+" / 30 project custom palettes. Saving applies the selected scope and updates project-colored artwork. Original artwork remains unchanged."));
  if(d.design){const swatches=element("div");swatches.className="palette-swatches";for(const role of WPScene.colorRoles){const sw=element("span");sw.style.backgroundColor=d.design.roles[role].fill;sw.title=role+" "+d.design.roles[role].fill;sw.setAttribute("aria-label",sw.title);swatches.append(sw)}panel.append(swatches)}
  panel.append(element("p","Whole page assigns the roles above. Transparent layers use their parent’s text color. Choose Linked colors only to keep local overrides."));panel=previous
 }
 if(d.design||n.style.fillToken||n.style.colorToken){
  const shelf=element("section");shelf.className="design-shelf";shelf.append(element("strong","Project token bindings"));panel.append(shelf);const previous=panel;panel=shelf;
  const roles=[["","Local color"],...WPScene.colorRoles.map(k=>[k,k[0].toUpperCase()+k.slice(1)])];
  field("Background follows",choice("fill-token",roles,n.style.fillToken||"",v=>update({style:{fillToken:v||null}})));
  field("Text follows",choice("color-token",roles,n.style.colorToken||"",v=>update({style:{colorToken:v||null}})));
  if(d.design){field("Link both colors",choice("token-pair",[["","Choose role…"],...WPScene.colorRoles], "",v=>{if(v)update({style:{fillToken:v,colorToken:v}})}))}
  panel.append(element("p",d.design?"Choose matching roles for contrast. Manual color changes detach only that color.":"No project palette: saved fallback colors are used."));
  panel=previous
 }
 if(library){
  const shelf=element("section");shelf.className="design-shelf";shelf.append(element("strong","Design library"),element("p",library.palettes.length+" palettes · "+library.recipes.length+" shared recipes"));panel.append(shelf);const previous=panel;panel=shelf;
  if(!palettes.some(p=>p.id===designPalette))designPalette="product-ember";field("Palette",choice("library-palette",palettes.map(p=>[p.id,p.name]),designPalette,v=>{designPalette=v;render()}));
  const swatches=element("div");swatches.className="palette-swatches";for(const c of palettes.find(p=>p.id===designPalette)?.colors||[]){const tile=element("span");tile.style.backgroundColor=c;tile.title=c;tile.setAttribute("aria-label",c);swatches.append(tile)}panel.append(swatches);
  field("Theme",choice("library-theme",["light","dark"],designTheme,v=>{designTheme=v;render()}));
  field("Background treatment",choice("library-role",[["background","Page background"],["surface","Card surface"],["accent","Accent · prominent action"],["tint","Tint · subtle highlight"]],designRole,v=>{designRole=v;render()}));
  if(container&&n.kind!=="page"){
   if(n.style.branchPalette){
    const current=n.style.branchPalette;
    panel.append(element("strong","Active · "+(palettes.find(p=>p.id===current.palette)?.name||current.palette)+" · "+current.theme));
    if(d.design)panel.append(action("inherit-page","Use page colors again",()=>act({op:"branchColors",id:n.id,inherit:true,design:d.design,role:"background"})))
   }
   panel.append(action("apply-branch","Apply palette to "+n.name+" and children",()=>act({op:"branchColors",id:n.id,role:designRole,design:WPBuilderDesign.projectFrom(palettes.find(p=>p.id===designPalette),designTheme)})));
   panel.append(element("p","New layers inherit this palette. Existing colors in this group are replaced. Undo restores them."))
  }
  panel.append(action("apply-palette","Apply color pair to this layer only",()=>update({style:WPBuilderDesign.colorsFrom(palettes.find(p=>p.id===designPalette),designTheme,designRole)})));
  field("All material styles",choice("library-recipe",library.recipes.map(r=>[r.id,r.name]),designRecipe,v=>{designRecipe=v;render()}));
  field("Transparency",choice("library-transparency",[["opaque","Opaque (recommended)"],["auto","Translucent where supported"]],designTransparency,v=>{designTransparency=v;render()}));
  if(n.kind==="page")field("Material scope",choice("material-scope",[["page","All page surfaces"],["single","Page background only"]],materialTarget||(WPBuilderWorkflow.enabled?"page":"single"),v=>{materialTarget=v}));
  panel.append(action("apply-library-recipe","Apply material",()=>act(WPBuilderWorkflow.materialCommand(n,designRecipe,designPalette,designTheme,designTransparency)),!library.palettes.some(p=>p.id===designPalette)));if(!library.palettes.some(p=>p.id===designPalette))panel.append(element("p","Custom palettes support color pairs and project bindings; shared material recipes still use built-in palettes."));
  if(n.style.material){panel.append(element("p","Applied: "+(library.recipes.find(r=>r.id===n.style.material.id)?.name||n.style.material.id)+" · "+n.style.material.theme));panel.append(action("clear-library-recipe","Remove shared material",()=>update({style:{material:null}})))}
  panel.append(element("p","Layout stays unchanged. Check translucent effects against the final background."));
  panel=previous
 }else panel.append(element("p","Shared design library unavailable. Local controls remain usable."));
 field("Local material",choice("recipe",Object.entries(WPScene.recipes),n.style.recipe||"plain",recipe=>update({style:{recipe,material:null}})));
 field("Fill",input("fill",displayStyle.fill||"#ffffff",fill=>update({style:{fill}}),"color"));
 if(displayStyle.fill!==null)panel.append(action("clear-fill","Use transparent fill",()=>update({style:{fill:null}})));
 field("Text color",input("text-color",displayStyle.color,color=>update({style:{color}}),"color"));
 field("Corner radius (px; 9999 = pill)",input("radius",n.style.radius,v=>update({style:{radius:Number(v)}}),"number"));
 if(n.id==="page"){
  const shelf=element("section");shelf.className="design-shelf";shelf.append(element("strong","Project typography"));panel.append(shelf);const previous=panel;panel=shelf;
  const file=element("input");file.type="file";file.id="project-font-file";file.accept=".ttf,.otf,.woff";file.onchange=async()=>{const f=file.files[0];if(!f)return;const before=JSON.stringify(state()),pid=workspace?.active().id;try{const face=await WPFonts.read(f);if(play||workspaceBusy||pid!==workspace?.active().id||before!==JSON.stringify(state()))throw Error("Project changed during font import; choose the font again");act({op:"importFont",face})}catch(e){message(e.message)}finally{file.value=""}};field("Import font (TTF, OTF, WOFF; max 750 KB)",file);
  for(const role of ["heading","body"]){const selectedFont=d.typography?.[role]||"",opts=fontChoices.slice();if(selectedFont&&!opts.some(x=>x[0]===selectedFont))opts.push([selectedFont,"Unavailable font (fallback)"]);field(role==="heading"?"Heading font":"Body font",choice("project-font-"+role,opts,selectedFont,v=>act({op:"typography",patch:{[role]:v||null}})));field((role==="heading"?"Heading":"Body")+" weight (1–1000; blank = default)",input("project-weight-"+role,d.typography?.[role+"Weight"]??"",v=>act({op:"typography",patch:{[role+"Weight"]:v===""?null:Number(v)}}),"number"))}
  for(const f of d.fonts||[])panel.append(action("remove-font-"+f.id,"Remove "+f.family,()=>{if(confirm("Remove this font from the current scene? Bound text will use its fallback."))act({op:"deleteFont",id:f.id})}));
  panel.append(element("p",(d.fonts||[]).length+" / 8 font faces. Embedded in HTML and scene backups; import only fonts licensed for your intended use. WOFF2 is not supported."));panel=previous
  const identity=element("section");identity.className="design-shelf";identity.append(element("strong","Brand identity"));panel.append(identity);panel=identity;
  panel.append(element("p","Save a wordmark, then insert it on the page or in a selected container. Existing brand copies stay independent."));
  if(d.identity)panel.append(action("place-brand","Insert saved identity on page",()=>act({op:"insertBrand",parent:"page"},"n"+d.nextId)));
  if(!brandDraft)brandDraft=d.identity?{...d.identity}:{first:"Your",second:"Brand",mark:"none",logo:""};
  field("Wordmark first part",input("brand-first",brandDraft.first,v=>{brandDraft.first=v}));
  field("Wordmark second part",input("brand-second",brandDraft.second,v=>{brandDraft.second=v}));
  field("Mark",choice("brand-mark",[["none","No mark"],["signal","◈ Signal"],["diamond","◆ Diamond"],["asterisk","✳ Asterisk"],["upload","Uploaded logo"]],brandDraft.mark,v=>{brandDraft.mark=v;render()}));
  const logo=element("input");logo.type="file";logo.id="brand-logo";logo.accept="image/png,image/jpeg,image/webp";logo.onchange=async()=>{const f=logo.files[0];if(!f)return;const before=JSON.stringify(state()),pid=workspace?.active().id;try{const data=await readImage(f);if(play||workspaceBusy||pid!==workspace?.active().id||before!==JSON.stringify(state()))throw Error("Project changed during logo import; choose the file again");brandDraft.logo=data;brandDraft.mark="upload";render()}catch(e){message(e.message)}finally{logo.value=""}};field("Logo image (optional)",logo);
  if(brandDraft.logo){const img=element("img");img.src=brandDraft.logo;img.alt="Logo preview";img.className="brand-logo-preview";panel.append(img);panel.append(action("brand-clear-logo","Clear logo",()=>{brandDraft.logo="";if(brandDraft.mark==="upload")brandDraft.mark="none";render()}))}
  panel.append(action("brand-save","Save identity",()=>{const id={...brandDraft,first:brandDraft.first.trim(),second:brandDraft.second.trim()};if(!WPScene.validIdentity(id)){message("Enter a wordmark (up to 40 characters per part) and valid mark.");return}brandDraft={...id};act({op:"identity",identity:id})}));
  if(d.identity)panel.append(action("brand-reset","Remove saved identity",()=>{brandDraft=null;act({op:"identity",identity:null})}));
  panel.append(element("p","Use Type → Insert brand in a content container. Each insertion is an ordinary editable copy."));panel=previous
 }
 if(n.kind!=="image"){const opts=fontChoices.slice();if(n.style.fontFamily&&!opts.some(x=>x[0]===n.style.fontFamily))opts.push([n.style.fontFamily,"Unavailable font (fallback)"]);field("Font family",choice("font-family",opts,n.style.fontFamily||"",v=>update({style:{fontFamily:v||null}})));field("Font size (px; blank = default)",input("font-size",n.style.fontSize??"",v=>update({style:{fontSize:v===""?null:Number(v)}}),"number"));field("Font weight (1–1000; blank = default)",input("font-weight",n.style.fontWeight??"",v=>update({style:{fontWeight:v===""?null:Number(v)}}),"number"));field("Line height (%; blank = default)",input("line-height",n.style.lineHeight??"",v=>update({style:{lineHeight:v===""?null:Number(v)}}),"number"));field("Text alignment",choice("text-align",[["","Default / inherit"],"start","center","end","justify"],n.style.textAlign||"",v=>update({style:{textAlign:v||null}})));
  field("Writing direction",choice("direction",directionOptions,n.style.direction||"",setDirection));
  for(const [key,label,options] of [["fontStyle","Font style",["normal","italic"]],["decoration","Decoration",["none","underline","line-through"]]]){
   field(label,choice(key,[["","Default"],...options],n.style[key]||"",v=>update({style:{[key]:v||null}})))
  }
  field("Letter spacing (−2 to 16 px)",input("spacing",n.style.spacing??"",v=>update({style:{spacing:v===""?null:Number(v)}}),"number"))
 }
 use("behavior");
 if(WPScene.panelGroup(n.kind)){if(n.kind==="tabs")field("Tab presentation",choice("tab-presentation",WPScene.tabPresentations,n.tabSettings.presentation||"standard",v=>update({tabSettings:{presentation:v}})));field(n.kind==="carousel"?"Carousel label":"Tab group label",input("tabs-label",n.tabSettings.label,label=>update({tabSettings:{label}})));field(n.kind==="carousel"?"Initial slide":"Initial tab",choice("initial-tab",n.children.map((c,i)=>[String(i),c.name]),String(n.tabSettings.initial),v=>update({tabSettings:{initial:Number(v)}})));panel.append(element("p",n.kind==="carousel"?"Build displays every slide. Play and export use manual previous/next controls; no autoplay.":"Build displays every panel. Play and export show the initial panel and support click, touch, arrow keys, Home and End."))}
 else if(n.kind==="accordion"){field("Disclosure label",input("disclosure-label",n.disclosure.label,label=>update({disclosure:{label}})));field("Initial state",choice("disclosure-open",[["closed","Closed"],["open","Open"]],n.disclosure.open?"open":"closed",v=>update({disclosure:{open:v==="open"}})));panel.append(element("p","Build keeps content visible for editing. Play uses the initial state; visitors can toggle with mouse, touch or keyboard."))}
 else if(n.kind==="link"||n.kind==="button"){destinationField(n,"href",update);const target=WPScene.find(d.root,n.href.slice(1));panel.append(element("p",WPScene.external(n.href)?"Play shows the address. Exported links open normally.":target?"Destination: "+target.name+". Test this link in Play.":"Destination not found in this scene."))}
 else panel.append(element("p","This object has no configurable interaction yet. Native interactive components will be added next."));
 use("html");
 panel.append(action("element-code",n.code?"Edit custom code":"Add custom code",()=>WPDetailControls.editor(n,update,d)));
 if(n.kind!=="page")field("HTML tag",choice("tag",WPScene.registry[n.kind].tags,n.tag,tag=>update({tag})));
 if(n.kind==="image")field("Alternative text (empty if decorative)",input("image-alt",n.alt,alt=>update({alt})));
 if(n.id==="page"){field("Page language",choice("locale",[["en","English"],["fa","Persian"]],d.locale,locale=>act({op:"page",patch:{locale}})));field("Page title",input("page-title",d.title,title=>act({op:"page",patch:{title}})));const desc=element("textarea");desc.id="page-description";desc.maxLength=320;desc.value=d.description||"";desc.onchange=()=>act({op:"page",patch:{description:desc.value}});field("Meta description",desc)}
 const semantic=element("p","Exported element: "+n.tag+" · ID: "+n.id);semantic.className="note";panel.append(semantic);
 }
 chooseTab(inspectorTab);WPBuilderWorkflow.enhanceInspector();WPBuilderHelp.annotate($("properties"));WPBuilderHelp.refreshSearch();renderWorkspace();renderLegacyMigration();renderTemplatePicker();renderComponentLibrary();renderLinkedComponents(d,n);
 $('add-section').disabled=$('add-box').disabled=$('add-component').disabled=$('component-kind').disabled=!container||WPScene.panelGroup(n.kind)||play||selection.length>1;$('remove').disabled=n.kind==="page"||play||WPScene.panelKind(n.kind)&&WPScene.locate(d.root,n.id).parent.children.length===1;$('undo').disabled=!history.canUndo||play;$('redo').disabled=!history.canRedo||play;
 $('properties').inert=play;$('property-search-area').inert=play;$('layers').inert=play;$('layer-search').disabled=play;$('layer-search-clear').disabled=play;$('layer-expand-all').disabled=play;$('layer-collapse-all').disabled=play;$('layer-reveal').disabled=play;$('selection-path').inert=play;$('blank').disabled=$('template').disabled=play;$('multi-select').disabled=play;$('snap-toggle').disabled=play;$('restore').disabled=play;
 if($("live-launch"))$("live-launch").disabled=play||!WPBuilderDesign.catalog;
 $("canvas-start").hidden=play||d.root.children.length!==0;$("browse-components").disabled=play||workspaceBusy;$("start-component").disabled=play||workspaceBusy;$("component-placement-tools").hidden=play;$("component-drag-grip").disabled=play||workspaceBusy;$("component-placement").disabled=play||workspaceBusy;
 if(codeOpen)$("code-source").value=WPScene.render(d);
 const html=WPScene.render(d,{preview:true});if(html!==rendered){rendered=html;const revision=++previewRevision;interaction.prepare(revision);$('preview').srcdoc=html.replace("<html ","<html data-wp-revision=\""+revision+"\" ")}else interaction.refresh();size();
 if(active&&$('properties').contains($(active))&&!$(active)?.closest('[hidden]'))$(active)?.focus({preventScroll:true});else if(activeLayer)$('layers').querySelector(`[data-id="${activeLayer}"]`)?.focus({preventScroll:true})
 }
 function size(){const w=$('viewport').value,stage=$("viewport-stage"),frame=$("preview"),scale=play?1:zoom;frame.style.zoom=String(scale);stage.classList.toggle("magnified",scale!==1);frame.style.width=w==="fit"?(scale===1?"100%":Math.max(1,stage.clientWidth-2)+"px"):w+"px";frame.style.maxWidth=w==="fit"&&scale===1?"100%":"none";interaction.refresh()}
 $("nudge-step").onchange=()=>{for(const row of $("properties").querySelectorAll(".nudge-controls"))row.setAttribute("aria-label","Nudge selection by "+nudgeStep()+" pixels")};
 $("canvas-zoom").onchange=()=>{zoom=Number($("canvas-zoom").value)/100;interaction.cancel();size()};
 $("tool-pan").onclick=()=>setTool("pan");
 for(const kind of ["section","box"])$('add-'+kind).onclick=()=>act({op:"add",parent:selected,kind},"n"+state().nextId);
 $("project-select").onchange=()=>workspaceAction({op:"switch",id:$("project-select").value},true);
 $("project-new").onclick=()=>workspaceAction({op:"new",name:$("project-name").value,scene:WPScene.blank()},true);
 $("project-duplicate").onclick=()=>workspaceAction({op:"duplicate",name:$("project-name").value||workspace.active().name+" copy"},true);
 $("project-rename").onclick=()=>workspaceAction({op:"rename",name:$("project-name").value});
 $("project-delete").onclick=()=>{if(confirm("Delete this project and its saved concepts? Export a backup first."))workspaceAction({op:"delete"},true)};
 $("workspace-retry").onclick=()=>message(workspace.retry(state())||"Retrying workspace save…");
 $("concept-select").onchange=()=>{conceptId=$("concept-select").value;renderWorkspace()};
 $("concept-save").onclick=()=>workspaceAction({op:"saveConcept",name:$("concept-name").value});
 $("concept-rename").onclick=()=>workspaceAction({op:"renameConcept",id:conceptId,name:$("concept-name").value});
 $("concept-delete").onclick=()=>{if(confirm("Delete this saved concept? The active scene will not change."))workspaceAction({op:"deleteConcept",id:conceptId})};
 $("concept-restore").onclick=()=>{if(confirm("Replace the active draft with this saved concept? Save the draft as a concept first if needed."))workspaceAction({op:"restoreConcept",id:conceptId},true)};
 $("concept-compare").onclick=()=>{const c=workspace.active().concepts.find(x=>x.id===conceptId);if(!c)return;$("compare-label").textContent=c.name;$("compare-current").srcdoc=WPScene.render(state(),{preview:true});$("compare-concept").srcdoc=WPScene.render(c.scene,{preview:true});$("compare-dialog").showModal()};
 $("compare-close").onclick=()=>$("compare-dialog").close();$("compare-dialog").addEventListener("close",()=>{$("compare-current").srcdoc="";$("compare-concept").srcdoc=""});
 $("project-export").onclick=()=>{if(workspace&&!workspaceStatus.pending&&!workspaceStatus.error)try{const p=workspace.active();if(JSON.stringify(p.scene)!==JSON.stringify(state()))throw Error("Draft is not saved; download a scene backup instead.");download("project.native.webpalette.json",WPBuilderProjects.encode(p),"application/json")}catch(e){message(e.message)}};
 async function importProjectFile(f){const ticket=++projectImportTicket;if(!f||play||workspaceBusy)return false;const before=workspace.active().id;if(f.size>WPBuilderProjects.MAX_BYTES)throw Error("Project backup exceeds file size limit");const p=WPBuilderProjects.decode(await f.text());if(ticket!==projectImportTicket||play||workspaceBusy||before!==workspace.active().id)throw Error("Workspace changed during import; choose the file again");return workspaceAction({op:"import",project:p},true)}
 $("project-import").onchange=async()=>{const f=$("project-import").files[0];$("project-import").value="";try{await importProjectFile(f)}catch(e){message(e.message)}};
 $("legacy-file").onchange=async()=>{const file=$("legacy-file").files[0],ticket=++legacyRead;$("legacy-file").value="";legacySources=[];$("legacy-source").replaceChildren(new Option("No source loaded",""));clearLegacyResult();if(!file)return;try{if(file.size>WPLegacyMigration.MAX_BYTES)throw Error("Legacy backup file is too large");const next=WPLegacyMigration.parse(await file.text());if(ticket!==legacyRead)return;legacySources=next;$("legacy-source").replaceChildren(...next.map((s,i)=>new Option(s.name,String(i))));clearLegacyResult(next.length+" source(s) available. Select one to preview.")}catch(e){if(ticket===legacyRead)clearLegacyResult(e.message)}};
 $("legacy-source").onchange=$("legacy-language").onchange=()=>clearLegacyResult();
 $("legacy-preview").onclick=()=>{if(play)return;try{const source=legacySources[Number($("legacy-source").value)];if(!source)throw Error("Choose a legacy source");legacyResult=WPLegacyMigration.convert(source.draft,$("legacy-language").value,source.name);const r=legacyResult.report;$("legacy-report").textContent=[r.source+" · "+r.locale.toUpperCase(),r.migrated.length+" migrated settings · "+r.unmapped.length+" review items",...r.notes,"","Review items:",...r.unmapped.slice(0,60).map(x=>x.key+": "+x.detail),...(r.unmapped.length>60?["Download the complete report for remaining items."]:[])].join("\n");renderLegacyMigration()}catch(e){clearLegacyResult(e.message)}};
 $("legacy-apply").onclick=()=>{if(!play&&legacyResult)reset(legacyResult.doc)};
 $("legacy-scene-download").onclick=()=>{if(legacyResult)download("migrated.scene.webpalette.json",JSON.stringify(legacyResult.doc,null,2),"application/json")};
 $("legacy-report-download").onclick=()=>{if(legacyResult)download("migration-report.json",JSON.stringify(legacyResult.report,null,2),"application/json")};
 $("template-preset").onchange=()=>{const p=WPTemplateData.presets.find(x=>x.id===$("template-preset").value);if(p)syncTemplateChoice(p,$("template-language").value)};
 $("template-load").onclick=()=>{if(play)return;try{reset(buildComposition(templateChoices,$("template-language").value))}catch(e){message(e.message)}};
 for(const id of ["browse-templates","start-template"])$(id).onclick=()=>openGallery($(id));
 $("start-draw").onclick=()=>{setTool("section");$("tool-section").focus({preventScroll:true})};
 $("start-guide").onclick=()=>WPBuilderHelp.openGuide($("start-guide"));
 $("gallery-close").onclick=()=>$("template-gallery").close();
 $("template-gallery").addEventListener("close",()=>{galleryDraft=null;$("gallery-frame").removeAttribute("srcdoc");if(galleryOrigin?.isConnected&&!galleryOrigin.closest("[hidden]"))galleryOrigin.focus({preventScroll:true});else $("browse-templates").focus({preventScroll:true});galleryOrigin=null});
 $("gallery-language").onchange=renderGallery;
 $("gallery-width").onchange=()=>{$("gallery-frame").style.width=$("gallery-width").value+"px"};
 $("gallery-customize").onclick=()=>{const p=WPTemplateData.presets.find(x=>x.id===galleryChoice);syncTemplateChoice(p,$("gallery-language").value);$("template-gallery").close();WPBuilderNavigation.revealLayers();$("template-picker").open=true;requestAnimationFrame(()=>{$("template-preset").scrollIntoView({block:"nearest"});$("template-preset").focus({preventScroll:true})})};
 $("gallery-apply").onclick=()=>{if(!galleryDraft||play||workspaceBusy)return;try{const p=WPTemplateData.presets.find(x=>x.id===galleryChoice),lang=$("gallery-language").value;if(reset(buildComposition(p.choices,lang))){syncTemplateChoice(p,lang);WPBuilderWorkflow.templateApplied();$("template-gallery").close()}}catch(e){$("gallery-status").textContent=e.message}};
 $("linked-master").onchange=()=>{linkedMasterId=$("linked-master").value;render()};
 $("make-linked-master").onclick=()=>{const d=state(),id="m"+d.nextId;linkedMasterId=id;act({op:"makeMaster",id:selected})};
 $("insert-linked-instance").onclick=()=>act({op:"insertInstance",parent:selected,master:linkedMasterId},"n"+state().nextId);
 $("remove-linked-master").onclick=()=>{if(confirm("Delete this unused project master?"))act({op:"removeMaster",master:linkedMasterId})};
 $("saved-component").onchange=()=>{libraryId=Number($("saved-component").value);$("component-library-name").value="";renderComponentLibrary()};
 $("save-component").onclick=()=>{const n=selectedComponent();if(!n)return;const name=$("component-library-name").value.trim()||n.name||n.kind;changeLibrary({op:"add",name,component:n},componentLibrary.nextId)};
 $("rename-component").onclick=()=>{const name=$("component-library-name").value.trim();if(!name){libraryMessage("Enter a new component name.");return}changeLibrary({op:"rename",id:libraryId,name})};
 $("update-component").onclick=()=>{const n=selectedComponent();if(n&&confirm("Replace this saved component with the selected object? Existing inserted copies will not change."))changeLibrary({op:"replace",id:libraryId,component:n})};
 $("delete-component").onclick=()=>{if(confirm("Delete this saved component? Existing inserted copies will not change."))changeLibrary({op:"remove",id:libraryId})};
 $("insert-saved-component").onclick=()=>{const item=componentLibrary.items.find(i=>i.id===libraryId);if(item&&!play&&!libraryBlocked)act({op:"insertComponent",parent:selected,component:item.component},"n"+state().nextId)};
 $("component-library-export").onclick=()=>download("components.webpalette.json",JSON.stringify(componentLibrary),"application/json");
 $("component-library-import").onchange=async()=>{const file=$("component-library-import").files[0];$("component-library-import").value="";if(!file||play)return;const before=componentLibrary;try{if(file.size>WPComponentLibrary.LIMIT*4)throw Error("Library file too large");const next=WPComponentLibrary.decode(await file.text());if(play||before!==componentLibrary)throw Error("Library changed during import; try again");if(!confirm("Replace the current component library? Export a backup first if needed."))return;componentLibrary=next;libraryBlocked=false;libraryId=null;renderComponentLibrary();libraryMessage(WPComponentLibrary.save(next)||"Component library imported. Existing scenes are unchanged.")}catch(e){libraryMessage(e.message)}};
 $("component-library-reset").onclick=()=>{if(play||!libraryBlocked||!confirm("Replace the unreadable local component library with an empty library?"))return;componentLibrary=WPComponentLibrary.blank();libraryBlocked=false;libraryId=null;renderComponentLibrary();libraryMessage(WPComponentLibrary.save(componentLibrary)||"Empty component library saved.")};
 $("component-kind").onchange=()=>{insertKind=$("component-kind").value;setDragKind(insertKind)};$("add-component").onclick=()=>act({op:"add",parent:selected,kind:insertKind},"n"+state().nextId);
 for(const id of ["browse-components","start-component"])$(id).onclick=()=>openComponentBrowser($(id));
 $("component-search").addEventListener("input",renderComponentBrowser);
 // Chromium's native search input may consume Escape to clear its value.
 // Treat Escape consistently as cancel while the modal is open.
 $("component-browser").addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();$("component-browser").close()}});
 $("component-category").onchange=renderComponentBrowser;
 $("component-preview-context").onchange=renderComponentBrowser;
 $("component-preview-frame").addEventListener("load",()=>{const frame=$("component-preview-frame"),doc=frame.contentDocument,item=doc?.getElementById(specimenId);
  if(!item)return;
  if(WPBuilderWorkflow.enabled){
   const stage=frame.parentElement,height=frame.clientHeight;
   const scale=Math.min(1,(stage.clientWidth-2)/frame.clientWidth,height/(item.getBoundingClientRect().height+24));
   if(scale>0){frame.style.zoom=String(scale);frame.style.height=height/scale+"px"}
   item.style.outline="2px solid #b82432";item.style.outlineOffset="-2px";
   item.scrollIntoView({block:"center",inline:"center"});
   doc.addEventListener("click",e=>e.preventDefault(),true)
  }else item.scrollIntoView({block:"start"})});
 $("component-prepare-drag").onclick=()=>{if(browserMode==="convert"||!browserKind)return;setDragKind(browserKind);dragFocus=true;$("component-browser").close()};
 initComponentDrag();
 $("component-browser-close").onclick=()=>$("component-browser").close();
 $("component-browser").addEventListener("close",()=>{
  const returnTo=dragFocus?$("component-drag-grip"):browserOrigin?.isConnected&&!browserOrigin.closest("[hidden]")?browserOrigin:browserMode==="convert"?$("inspect-type"):$("browse-components");
  if(dragFocus)WPBuilderNavigation.revealCompactTarget($("component-drag-grip"));dragFocus=false;browserOrigin=null;browserTarget=null;browserMode="insert";specimenId=null;
  $("component-preview-frame").removeAttribute("srcdoc");
  returnTo.focus({preventScroll:true})
 });
 $("component-browser-insert").onclick=()=>{
  if(!browserKind||componentTarget(browserKind).error)return;
  const kind=browserKind;if(browserMode==="convert"){act({op:"convert",id:browserTarget,kind},browserTarget);$("component-browser").close();return}setDragKind(kind);
  act({op:"add",parent:browserTarget,kind},"n"+state().nextId);
  if([...$("component-kind").options].some(o=>o.value===kind)){$("component-kind").value=kind;insertKind=kind}
  $("component-browser").close()
 };
 $('multi-select').onclick=()=>{multiMode=!multiMode;$('multi-select').setAttribute('aria-pressed',String(multiMode));interaction.cancel();render()};
 $('snap-toggle').onclick=()=>{snapEnabled=!snapEnabled;interaction.cancel();$('snap-toggle').setAttribute('aria-pressed',String(snapEnabled));message(snapEnabled?'Magnetic snapping on.':'Magnetic snapping off.')};
 $('remove').onclick=()=>act(selection.length>1?{op:"removeMany",ids:selection}:{op:"remove",id:selected},"page");$('undo').onclick=()=>{history.undo();render();message(persist()||"Undid edit. Saved locally.")};$('redo').onclick=()=>{history.redo();render();message(persist()||"Redid edit. Saved locally.")};
 $('blank').onclick=()=>reset(WPScene.blank());$('template').onclick=()=>reset(WPScene.template());$('viewport').onchange=()=>{interaction.cancel();size()};
 for(const k of ["select","section","box"])$('tool-'+k).onclick=()=>setTool(k);
 function setView(view){
  finishComponentDrag();codeOpen=view==="code";play=view!=="build";$("editor-view-label").textContent=codeOpen?"Code mode":play?"Preview mode":"Build mode";setTool("select");interaction.setPlay(play);
  $("mode").textContent=play?"Build":"Play";$("mode").setAttribute("aria-pressed",String(view==="play"));$("code-view").setAttribute("aria-pressed",String(codeOpen));
  document.querySelector(".tools").hidden=play;$("viewport-stage").hidden=codeOpen;$("code-panel").hidden=!codeOpen;$("viewport").disabled=codeOpen;$("canvas-zoom").disabled=play;$("canvas-hint").hidden=codeOpen;
  render();WPBuilderWorkflow.refreshPreview();if(codeOpen)$("code-source").focus({preventScroll:true})
 }
 $('mode').onclick=()=>setView(play?"build":"play");
 $('code-view').onclick=()=>setView(codeOpen?"build":"code");
 $('select-code').onclick=()=>{$("code-source").focus();$("code-source").select()};
 function download(filename,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=element("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 $('download').onclick=()=>WPDetailControls.exportPage(state(),html=>download("scene.html",html,"text/html;charset=utf-8"));
 $('backup').onclick=()=>download("scene.webpalette.json",JSON.stringify(state(),null,2),"application/json");
 $('restore').onchange=async()=>{const file=$('restore').files[0];$('restore').value="";if(!file)return;const before=JSON.stringify(state());try{if(file.size>3*WPSceneStorage.LIMIT)throw Error("Backup too large");const doc=WPSceneStorage.decode(await file.text());if(play||before!==JSON.stringify(state()))throw Error("Draft changed during import; try again");reset(doc)}catch(e){message(e.message)}};
 function layerActions(n){
  const items=[],d=state(),parent=WPScene.locate(d.root,n.id);
  if(parent&&!WPScene.panelKind(n.kind)){
   items.push(["Copy",()=>{layerClip={component:WPScene.snapshotComponent(d,n)};message("Copied. Paste into a container.")}],
    ["Cut",()=>{layerClip={id:n.id};message("Choose a container and paste to move.")}],
    ["Duplicate",()=>{selection=[n.id];selected=n.id;duplicate()}]);
   for(const [label,index] of [["Move earlier",parent.index-1],["Move later",parent.index+1]]){
    if(index>=0&&index<parent.parent.children.length)items.push([label,()=>act({op:"move",id:n.id,parent:parent.parent.id,index},n.id)])
   }
  }
  if(layerClip&&WPScene.registry[n.kind].container&&!WPScene.panelGroup(n.kind)){
   items.push(["Paste inside",()=>{
    const {id,component}=layerClip;
    if(id){
     if(!WPScene.find(d.root,id)||WPScene.find(WPScene.find(d.root,id),n.id)){message("Choose another container.");return}
     act({op:"move",id,parent:n.id},id);layerClip=null
    }else act({op:"insertComponent",parent:n.id,component},"n"+d.nextId)
   }])
  }
  if(n.kind==="section"&&parent?.parent.id==="page"&&$("live-launch"))items.push(["Change section layout",()=>{selectNode(n.id);$("live-launch").openTool("section")}]);
  return items
 }
 WPBuilderNavigation.init({state,layerActions,rename:(id,name)=>act({op:"update",id,patch:{name}},id),
 jump:id=>{
  const frame=$("preview"),show=()=>frame.contentDocument?.getElementById(id)?.scrollIntoView({block:"center"});
  if(interaction.ready())show();else frame.addEventListener("load",show,{once:true})
 },selection:()=>[...selection],select:selectNode,nudge:(dx,dy)=>interaction.nudge(dx,dy),nudgeStep,resize:size});
 WPBuilderHelp.init({chooseTab:(key,focus=true)=>chooseTab(key,focus),revealLayers:WPBuilderNavigation.revealLayers,revealInspector:WPBuilderNavigation.revealInspector,ensureBuild:()=>{if(play)setView("build")}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.querySelector("dialog[open]"))setTool("select")});
 window.webPaletteScene={snapshot:state,selection:()=>[...selection]};
 function guardWorkspaceRoute(event){if(workspace&& !workspaceBusy&&!workspace.blocked&&!workspaceStatus.pending&&!workspaceStatus.error&&JSON.stringify(workspace.active().scene)===JSON.stringify(state()))return;event.preventDefault();const note="Finish saving before switching workspaces. If saving fails, export a scene backup first.";message(note);if($("workflow-start").open)$("workflow-start-status").textContent=note}
 for(const id of ["guided-workspace-link","workflow-classic-link"])$(id).addEventListener("click",guardWorkspaceRoute);
 async function start(error){workspace=await WPBuilderProjects.open(loaded.doc||WPScene.blank(),updateWorkspaceStatus,loaded.error);loadScene(workspace.active().scene);render();if(libraryLoad.error)libraryMessage(libraryLoad.error);message(workspace.blocked?workspace.error:error?"Shared design library unavailable; local editing works.":"Local project workspace opened.");document.documentElement.dataset.builderReady="true";WPBuilderWorkflow.init({state,list:()=>workspace.list(),active:()=>workspace.active(),create:name=>workspaceAction({op:"new",name,scene:WPScene.blank()},true),open:id=>workspaceAction({op:"switch",id},true),importProject:importProjectFile,chooseTab:(key,focus=false)=>chooseTab(key,focus),ensureBuild:()=>{if(play)setView("build")},view:setView,openGallery:()=>openGallery($("workflow-template")),canConvert:convertibleShape,openConverter:origin=>openComponentBrowser(origin,"convert"),selected:()=>selected,select:selectNode,selectOne:id=>{if(WPScene.find(state().root,id)){selection=[id];selected=id;render()}},size});
 if(WPBuilderWorkflow.enabled)WPLiveDesign.init({
  state,selected:()=>selected,available:()=>!play&&!workspaceBusy&&!!workspace,
  commit:(cmd,id)=>{act(cmd,id);WPBuilderWorkflow.showDesign()}
 });
 }
 WPBuilderDesign.load().then(()=>start(),start);
})();