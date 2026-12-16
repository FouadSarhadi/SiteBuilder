'use strict';
(()=>{const $=id=>document.getElementById(id),loaded=WPSceneStorage.load();let history=WPScene.history(loaded.doc||WPScene.blank()),selected="page",tool="select",play=false,scope="base",rendered="",storageBlocked=!!loaded.error;
 const state=()=>history.snapshot;
 function message(text){$('status').textContent=text}
 function persist(){if(storageBlocked)return 'Saved scene was unreadable. Use Open JSON or Blank to explicitly replace it.';return WPSceneStorage.save(state())}
 function act(cmd,next){try{const changed=history.commit(cmd);if(next)selected=next;render();message(changed?(persist()||"Saved locally."):"No change.")}catch(e){message(e.message);render()}}
 function reset(doc,ask=true){if(ask&&!confirm("Replace this scene? Download a backup first if needed."))return;history=WPScene.history(doc);selected="page";storageBlocked=false;render();message(persist()||"New scene saved locally.")}
 function element(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
 function field(label,control){const e=element("label",label);e.className="field";e.append(control);$('properties').append(e)}
 function choice(id,values,value,fn){const s=element("select");s.id=id;for(const v of values)s.append(Array.isArray(v)?new Option(v[1],v[0]):new Option(v,v));s.value=value;s.onchange=()=>fn(s.value);return s}
 function input(id,value,fn,type="text"){const i=element("input");i.id=id;i.type=type;i.value=value;i.onchange=()=>fn(i.value);return i}
 function selectNode(id){if(!WPScene.find(state().root,id))return;selected=id;render()}
 function setTool(v){tool=v;for(const k of ["select","section","box"])$('tool-'+k).setAttribute("aria-pressed",String(k===v));$('canvas-hint').textContent=v==="select"?"Select or drag; hold Shift to move into another container. Use the resize corner.":v==="section"?"Drag to set the height of a new page section.":"Drag inside a container to draw a positioned box.";interaction.setTool(v)}
 const interaction=WPSceneInteraction.init($('preview'),{state,selected:()=>selected,select:selectNode,commit:act,setTool,scope:()=>scope});
 function render(){const d=state();if(!WPScene.find(d.root,selected))selected="page";const n=WPScene.find(d.root,selected),container=WPScene.registry[n.kind].container,l=WPScene.effectiveLayout(n,scope),active=document.activeElement?.id;
 $('layers').replaceChildren();function walk(node,depth){const b=element("button",node.name+" · "+node.kind);b.className="layer";b.dataset.id=node.id;b.style.setProperty("--depth",depth);b.setAttribute("aria-pressed",String(node.id===selected));b.onclick=()=>selectNode(node.id);$('layers').append(b);node.children.forEach(c=>walk(c,depth+1))}walk(d.root,0);
 $('properties').replaceChildren();$('properties').append(element("strong",n.name));const update=patch=>act({op:"update",id:n.id,scope,patch});
 const action=(id,label,fn,disabled=false)=>{const b=element("button",label);b.id=id;b.disabled=disabled;b.onclick=fn;return b};
 if(n.kind!=="page"){field("Type",choice("type",Object.keys(WPScene.registry).filter(k=>k!=="page"),n.kind,kind=>act({op:"convert",id:n.id,kind})));field("HTML tag",choice("tag",WPScene.registry[n.kind].tags,n.tag,tag=>update({tag})));field("Name",input("name",n.name,name=>update({name})))}
 if(!container&&n.kind!=="image"){const text=element("textarea");text.id="content";text.value=n.text;text.onchange=()=>update({text:text.value});field("Content",text)}
 if(n.kind==="link"||n.kind==="button")field("Navigation target (local fragment)",input("href",n.href,href=>update({href})));
 if(n.kind==="image"){field("Alternative text (empty if decorative)",input("image-alt",n.alt,alt=>update({alt})));const file=element("input");file.type="file";file.id="image-file";file.accept="image/png,image/jpeg,image/webp";file.onchange=async()=>{const f=file.files[0];if(!f)return;const before=JSON.stringify(state());try{if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>250000)throw Error("Choose PNG, JPEG or WebP under 250 KB");const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("Image could not be read"));reader.readAsDataURL(f)});const img=new Image();img.src=data;await img.decode();if(img.naturalWidth*img.naturalHeight>16000000)throw Error("Image dimensions exceed the supported limit");if(play||selected!==n.id||JSON.stringify(state())!==before)throw Error("Selection or draft changed; choose the image again");update({src:data})}catch(e){message(e.message);file.value=""}};field("Local image (max 250 KB)",file);if(n.src)$("properties").append(action("clear-image","Restore placeholder",()=>update({src:""})))}
 if(n.id==="page"){field("Page language",choice("locale",[["en","English"],["fa","Persian"]],d.locale,locale=>act({op:"page",patch:{locale}})));field("Page title",input("page-title",d.title,title=>act({op:"page",patch:{title}})))}
 field("Layout scope",choice("layout-scope",[["base","All widths (base)"],["mobile","Mobile ≤700px"]],scope,v=>{scope=v;interaction.cancel();render()}));
 const scopeNote=element("p",scope==="mobile"?"Mobile edits override the base. Choose a mobile preview to see them.":"Base edits apply at every width unless overridden.");scopeNote.className="note";$('properties').append(scopeNote);
 if(scope==="mobile")$('properties').append(action("mobile-inherit","Reset mobile overrides",()=>act({op:"clearMobile",id:n.id}),!n.layout.mobile));
 if(container){field("Layout",choice("layout",["stack","row","grid"],l.mode,mode=>update({layout:{mode}})));field(l.mode==="row"?"Vertical alignment":"Horizontal alignment",choice("align",["stretch","start","center","end"],l.align,align=>update({layout:{align}})));field(l.mode==="row"?"Horizontal distribution":"Vertical distribution",choice("justify",["start","center","end","space-between"],l.justify,justify=>update({layout:{justify}})));if(l.mode==="grid")field("Grid columns",choice("columns",[["auto","Auto"],...Array.from({length:6},(_,i)=>String(i+1))],l.columns===null?"auto":String(l.columns),v=>update({layout:{columns:v==="auto"?null:Number(v)}})))}
 field("Width behavior",choice("width-mode",[["fill","Fill parent"],["fit","Fit content"],["fixed","Fixed pixels"]],l.width===null?"fill":l.width==="fit"?"fit":"fixed",v=>update({layout:{width:v==="fill"?null:v==="fit"?"fit":typeof l.width==="number"?l.width:240}})));
 field("Width (px; blank = fill)",input("width",typeof l.width==="number"?l.width:"",v=>update({layout:{width:v===""?null:Number(v)}}),"number"));
 field("Maximum width (px; blank = none)",input("max-width",l.maxWidth??"",v=>update({layout:{maxWidth:v===""?null:Number(v)}}),"number"));
 field("Minimum height (px)",input("height",l.minHeight,v=>update({layout:{minHeight:Number(v)}}),"number"));
 if(container){field("Gap (px)",input("gap",l.gap,v=>update({layout:{gap:Number(v)}}),"number"));field("Padding (px)",input("padding",l.padding,v=>update({layout:{padding:Number(v)}}),"number"))}
 if(n.id!=="page"){
  field("Placement",choice("placement",["Flow","Free"],l.position?"Free":"Flow",v=>update({layout:{position:v==="Free"?{x:0,y:0}:null}})));if(l.position){field("Horizontal anchor",choice("anchor",[["left","Left edge"],["right","Right edge"],["center","Centered"]],l.anchor,anchor=>update({layout:{anchor}})));if(l.anchor!=="center")field(l.anchor==="right"?"Right inset (px)":"Left inset (px)",input("position-x",l.position.x,v=>update({layout:{position:{...l.position,x:Number(v)}}}),"number"));field("Top inset (px)",input("position-y",l.position.y,v=>update({layout:{position:{...l.position,y:Number(v)}}}),"number"));if(l.anchor==="center"){$("properties").append(element("p","Centered horizontally. Dragging or resizing horizontally switches to a left anchor."))}}
  const from=WPScene.locate(d.root,n.id),targets=[];function collect(node){if(node.id===n.id)return;if(WPScene.registry[node.kind].container)targets.push([node.id,node.name+" · "+node.id]);node.children.forEach(collect)}collect(d.root);
  field("Move into container",choice("move-parent",targets,from.parent.id,parent=>act({op:"move",id:n.id,parent},n.id)));
  const order=element("div");order.className="actions";order.append(action("order-earlier","Earlier",()=>act({op:"move",id:n.id,parent:from.parent.id,index:from.index-1},n.id),from.index===0),action("order-later","Later",()=>act({op:"move",id:n.id,parent:from.parent.id,index:from.index+1},n.id),from.index===from.parent.children.length-1));$('properties').append(order);
 }
 field("Material",choice("recipe",Object.entries(WPScene.recipes),n.style.recipe||"plain",recipe=>update({style:{recipe}})));
 field("Fill",input("fill",n.style.fill||"#ffffff",fill=>update({style:{fill}}),"color"));
 if(n.style.fill!==null)$("properties").append(action("clear-fill","Use transparent fill",()=>update({style:{fill:null}})));
 field("Text color",input("text-color",n.style.color,color=>update({style:{color}}),"color"));
 field("Corner radius (px)",input("radius",n.style.radius,v=>update({style:{radius:Number(v)}}),"number"));
 $('add-section').disabled=$('add-box').disabled=!container||play;$('remove').disabled=n.kind==="page"||play;$('undo').disabled=!history.canUndo||play;$('redo').disabled=!history.canRedo||play;
 $('properties').inert=play;$('layers').inert=play;$('blank').disabled=$('template').disabled=play;$('restore').disabled=play;
 const html=WPScene.render(d);if(html!==rendered){interaction.cancel();rendered=html;$('preview').srcdoc=html}else interaction.refresh();size();
 if(active&&$('properties').contains($(active)))$(active)?.focus({preventScroll:true})
 }
 function size(){const w=$('viewport').value;$('preview').style.width=w==="fit"?"100%":w+"px";$('preview').style.maxWidth=w==="fit"?"100%":"none";interaction.refresh()}
 for(const kind of ["section","box"])$('add-'+kind).onclick=()=>act({op:"add",parent:selected,kind},"n"+state().nextId);
 $('remove').onclick=()=>act({op:"remove",id:selected},"page");$('undo').onclick=()=>{history.undo();render();message(persist()||"Undid edit. Saved locally.")};$('redo').onclick=()=>{history.redo();render();message(persist()||"Redid edit. Saved locally.")};
 $('blank').onclick=()=>reset(WPScene.blank());$('template').onclick=()=>reset(WPScene.template());$('viewport').onchange=()=>{interaction.cancel();size()};
 for(const k of ["select","section","box"])$('tool-'+k).onclick=()=>setTool(k);
 $('mode').onclick=()=>{play=!play;setTool("select");interaction.setPlay(play);$('mode').textContent=play?"Build":"Play";$('mode').setAttribute("aria-pressed",String(play));document.querySelector('.tools').hidden=play;render()};
 function download(filename,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=element("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 $('download').onclick=()=>download("scene.html",WPScene.render(state()),"text/html;charset=utf-8");
 $('backup').onclick=()=>download("scene.webpalette.json",JSON.stringify(state(),null,2),"application/json");
 $('restore').onchange=async()=>{const file=$('restore').files[0];$('restore').value="";if(!file)return;const before=JSON.stringify(state());try{if(file.size>WPSceneStorage.LIMIT)throw Error("Backup too large");const doc=WPSceneStorage.decode(await file.text());if(play||before!==JSON.stringify(state()))throw Error("Draft changed during import; try again");reset(doc)}catch(e){message(e.message)}};
 document.addEventListener("keydown",e=>{if(e.key==="Escape")setTool("select")});
 window.webPaletteScene={snapshot:state};render();if(loaded.error)message(loaded.error);else message(loaded.doc?"Local scene reopened.":"Blank scene — changes save locally.");document.documentElement.dataset.builderReady="true";
})();