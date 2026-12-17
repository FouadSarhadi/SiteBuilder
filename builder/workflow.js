'use strict';
// Guided workspace migration: editor chrome only, same scene/history/storage/compiler.
const WPBuilderWorkflow=(()=>{
 const $=id=>document.getElementById(id),enabled=new URLSearchParams(location.search).get("workflow")==="guided";
 const stages=[
  ["structure","Structure","Sketch the page","Draw sections and boxes, organize their hierarchy, and establish responsive layout.","layout","layout"],
  ["content","Components","Give each shape a purpose","Convert shapes to components, add content and reuse library items.","type","blocks"],
  ["design","Design","Apply the visual identity","Set palettes, typography, artwork, materials and object appearance.","appearance","palette"],
  ["responsive","Responsive","Refine at different widths","Check mobile and desktop. Adjust layout, width, spacing and position for the chosen scope.","layout","devices"],
  ["interactions","Interactions","Configure visitor behavior","Edit links and interactive component settings; check semantic HTML.","behavior","bolt"],
  ["review","Review","Test and export","Preview the website, inspect raw HTML and export the standalone page.","html","check"]
 ];
 const icons={file:'<path d="M4 3h7l3 3v15H4zM11 3v4h4"/>',layout:'<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M10 9v12"/>',blocks:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="8" cy="16" r="1"/><path d="M16 16h1"/>',devices:'<rect x="2" y="4" width="15" height="11"/><path d="M6 19h7M9 15v4"/><rect x="17" y="11" width="5" height="10"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',check:'<path d="m4 12 5 5L20 6"/>',all:'<path d="M4 4h16v16H4zM4 8h16M8 4v16"/>',select:'<path d="m5 3 14 10-7 1-3 7z"/>',box:'<rect x="4" y="4" width="16" height="16" stroke-dasharray="3 2"/>',undo:'<path d="M9 5 3 11l6 6M3 11h11a5 5 0 0 1 5 5"/>',redo:'<path d="m15 5 6 6-6 6m6-6H10a5 5 0 0 0-5 5"/>',play:'<path d="m6 4 14 8-14 8z"/>',code:'<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3m0 3h.01"/>',plus:'<path d="M12 4v16M4 12h16"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>'};
 let api=null,stage="structure",pendingTemplate=false,busy=false;
 function icon(name){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("width","16");svg.setAttribute("height","16");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.65");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("stroke-linecap","round");svg.setAttribute("aria-hidden","true");svg.innerHTML=icons[name]||icons.all;return svg}
 function labelButton(button,name,label){button.replaceChildren(icon(name),document.createTextNode(label));button.title=label}
 function refreshPreview(){
  if(!enabled||!api)return;
  const doc=$("preview").contentDocument;if(!doc?.getElementById("page"))return;
  let style=doc.getElementById("wp-guided-paper");
  if(!style){style=doc.createElement("style");style.id="wp-guided-paper";doc.head.append(style)}
  style.textContent=stage==="structure"&&!$("viewport-stage").hidden&&$("editor-view-label").textContent==="Build mode"?`html{background:#eceef2!important}#page{background:#fff!important;color:#344052!important}#page [id]{background:#f7f8fa!important;background-image:none!important;color:#344052!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;border-radius:0!important;outline:1px dashed #a2aab7;outline-offset:-1px}#page img{opacity:.18;filter:grayscale(1)!important}#page [data-builder-chrome]{outline:none!important}`:"";
 }
 function sync(){
  document.body.dataset.workflowStage=stage;
  const i=stages.findIndex(s=>s[0]===stage),row=stages[i];
  $("workflow-heading").textContent=row?row[2]:"Full workspace";
  $("workflow-description").textContent=row?row[3]:"All existing tools are available. Return to a stage whenever you want.";
  $("workflow-back").disabled=i<=0;$("workflow-next").disabled=i<0||i>=stages.length-1;
  $("workflow-next").textContent=i>=0&&i<stages.length-1?"Next: "+stages[i+1][1]:"Next stage";
  for(const button of $("workflow-ribbon").querySelectorAll("[data-stage]"))button.setAttribute("aria-pressed",String(button.dataset.stage===stage));
  refreshPreview();api.size()
 }
 function go(key){if(!enabled||!api)return;api.ensureBuild();stage=key;const row=stages.find(s=>s[0]===key);if(row)api.chooseTab(row[4]);sync()}
 function fullForGuide(){if(enabled&&api)go("all")}
 function setSource(show){$("workflow-project-step").hidden=show;$("workflow-source-step").hidden=!show;$("workflow-start-title").textContent=show?"Choose a starting point":"Open a project";$("workflow-start-status").textContent="";if(show)$("workflow-blank").focus()}
 function openStart(){if(busy)return;api.ensureBuild();setSource(false);const projects=api.list();$("workflow-existing").replaceChildren(...projects.map(p=>new Option(p.name,p.id)));$("workflow-existing").value=api.active().id;if(!$("workflow-start").open)$("workflow-start").showModal()}
 async function perform(fn,after){if(busy)return;busy=true;const controls=[...$("workflow-start").querySelectorAll("button,input,select")];controls.forEach(e=>e.disabled=true);$("workflow-start-status").textContent="Saving project…";try{if(await fn())after();else $("workflow-start-status").textContent="Could not complete project operation. Check workspace save status and try again."}catch(e){$("workflow-start-status").textContent=e.message}finally{controls.forEach(e=>e.disabled=false);busy=false}}
 function continueDraft(){if(api.state().root.children.length){$("workflow-start").close();go("structure")}else setSource(true)}
 function templateApplied(){if(enabled&&pendingTemplate){pendingTemplate=false;go("structure")}}
 function decorateTip(anchor,tip){
  if(!enabled)return;
  let mode=anchor.id==="layout"?anchor.value:anchor.id==="width-mode"?anchor.value:anchor.id==="placement"?anchor.value:anchor.id==="tool-section"?"section":anchor.id==="tool-box"?"free":anchor.id==="grid-tracks"?"grid":anchor.id==="gap"?"gap":anchor.id==="padding"?"padding":null;
  if(!mode||!["stack","row","grid","fill","fit","fixed","flow","free","section","gap","padding"].includes(mode))return;
  const demo=document.createElement("div");demo.className="workflow-demo";demo.dataset.demo=mode;demo.setAttribute("aria-hidden","true");for(let i=0;i<3;i++)demo.append(document.createElement("span"));tip.append(demo)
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
  $("workflow-open").onclick=()=>perform(()=>api.open($("workflow-existing").value),continueDraft);$("workflow-resume").onclick=continueDraft;
  $("workflow-blank").onclick=()=>{$("workflow-start").close();go("structure")};
  $("workflow-template").onclick=()=>{pendingTemplate=true;$("workflow-start").close();api.openGallery()};
  $("template-gallery").addEventListener("close",()=>{if(pendingTemplate){pendingTemplate=false;$("workflow-start").showModal();setSource(true)}});
  $("workflow-source-back").onclick=openStart;$("workflow-start-close").onclick=()=>{if(!busy)$("workflow-start").close()};$("workflow-start").addEventListener("cancel",e=>{if(busy)e.preventDefault()});
  $("preview").addEventListener("load",refreshPreview);WPBuilderHelp.annotate(ribbon);go("structure");openStart()
 }
 return {init,templateApplied,refreshPreview,decorateTip,fullForGuide}
})();