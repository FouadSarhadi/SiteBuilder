'use strict';
(()=>{const $=id=>document.getElementById(id);let history=WPScene.history(WPScene.blank()),selected="page";
 const state=()=>history.snapshot;
 function message(text){$('status').textContent=text}
 function act(cmd,next){try{history.commit(cmd);if(next)selected=next;render();message("Updated scene.")}catch(e){message(e.message)}}
 function reset(doc){if(!confirm("Replace this prototype draft?"))return;history=WPScene.history(doc);selected="page";render();message("New prototype draft.")}
 function element(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
 function field(label,control){const e=element("label",label);e.className="field";e.append(control);$('properties').append(e)}
 function choice(id,values,value,fn){const s=element("select");s.id=id;for(const v of values)s.append(new Option(v,v));s.value=value;s.onchange=()=>fn(s.value);return s}
 function input(id,value,fn,type="text"){const i=element("input");i.id=id;i.type=type;i.value=value;i.onchange=()=>fn(i.value);return i}
 function render(){const d=state();if(!WPScene.find(d.root,selected))selected="page";const n=WPScene.find(d.root,selected),container=WPScene.registry[n.kind].container;
 $('layers').replaceChildren();function walk(node,depth){const b=element("button",node.name+" · "+node.kind);b.className="layer";b.dataset.id=node.id;b.style.setProperty("--depth",depth);b.setAttribute("aria-pressed",String(node.id===selected));b.onclick=()=>{selected=node.id;render()};$('layers').append(b);node.children.forEach(c=>walk(c,depth+1))}walk(d.root,0);
 $('properties').replaceChildren();$('properties').append(element("strong",n.name));const update=patch=>act({op:"update",id:n.id,patch});
 if(n.kind!=="page"){field("Type",choice("type",Object.keys(WPScene.registry).filter(k=>k!=="page"),n.kind,kind=>act({op:"convert",id:n.id,kind})));field("HTML tag",choice("tag",WPScene.registry[n.kind].tags,n.tag,tag=>update({tag})));field("Name",input("name",n.name,name=>update({name})))}
 if(!container){const text=element("textarea");text.id="content";text.value=n.text;text.onchange=()=>update({text:text.value});field("Content",text)}
 if(n.kind==="link")field("Local fragment",input("href",n.href,href=>update({href})));
 if(container)field("Layout",choice("layout",["stack","row","grid"],n.layout.mode,mode=>update({layout:{mode}})));
 field("Width (px; blank = fill)",input("width",n.layout.width??"",v=>update({layout:{width:v===""?null:Number(v)}}),"number"));
 field("Minimum height (px)",input("height",n.layout.minHeight,v=>update({layout:{minHeight:Number(v)}}),"number"));
 field("Fill",input("fill",n.style.fill||"#ffffff",fill=>update({style:{fill}}),"color"));
 field("Corner radius (px)",input("radius",n.style.radius,v=>update({style:{radius:Number(v)}}),"number"));
 $('add-section').disabled=$('add-box').disabled=!container;$('remove').disabled=n.kind==="page";$('undo').disabled=!history.canUndo;$('redo').disabled=!history.canRedo;
 $('preview').srcdoc=WPScene.render(d);size()}
 function size(){const w=$('viewport').value;$('preview').style.width=w==="fit"?"100%":w+"px";$('preview').style.maxWidth="100%"}
 for(const kind of ["section","box"])$('add-'+kind).onclick=()=>act({op:"add",parent:selected,kind},"n"+state().nextId);
 $('remove').onclick=()=>act({op:"remove",id:selected},"page");$('undo').onclick=()=>{history.undo();render()};$('redo').onclick=()=>{history.redo();render()};
 $('blank').onclick=()=>reset(WPScene.blank());$('template').onclick=()=>reset(WPScene.template());$('viewport').onchange=size;
 $('download').onclick=()=>{const url=URL.createObjectURL(new Blob([WPScene.render(state())],{type:"text/html;charset=utf-8"}));const a=element("a");a.href=url;a.download="scene.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 window.webPaletteScene={snapshot:state};render();document.documentElement.dataset.builderReady="true";
})();