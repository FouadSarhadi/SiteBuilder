"use strict";
const WPDetailControls=(()=>{
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
 const btn=(title,fn)=>{const b=el("button",title);b.type="button";b.onclick=fn;return b};
 const open=new Set();
 function effects(panel,n,s,update){
  const f=s.effects||{},host=el("section");host.className="layer-effects";host.dataset.designGroup="effects";
  panel.append(host);
  // Preview a drag without replacing the iframe or recording intermediate history.
  let refresh=0,sheet,lens;
  function clearPreview(){
   cancelAnimationFrame(refresh);sheet?.remove();lens?.remove()
  }
  function preview(key,value){
   cancelAnimationFrame(refresh);
   refresh=requestAnimationFrame(()=>{
    clearPreview();
    const doc=document.getElementById("preview").contentDocument;
    if(!host.isConnected||!doc?.getElementById(n.id))return;
    const rules=[],ids=new Set();
    WPDetails.paint({...s,effects:{...f,[key]:value}},rules,ids);
    for(const id of ids)if(doc.getElementById("wp-lens-"+id))ids.delete(id);
    if(ids.size){
     lens=doc.createElement("div");lens.innerHTML=WPDetails.filters(ids);doc.body.append(lens)
    }
    sheet=doc.createElement("style");sheet.textContent="#"+n.id+"{"+rules.join(";")+"}";doc.head.append(sheet)
   })
  }
  const save=patch=>{clearPreview();update({style:{effects:{...f,...patch}}})};
  function group(title,keys){
   const box=el("details"),token=n.id+title;
   box.open=open.has(token);
   box.ontoggle=()=>{if(box.isConnected)box.open?open.add(token):open.delete(token)};
   const reset=btn("Use defaults",()=>{
    const next={...f};for(const key of keys.split(" "))delete next[key];
    update({style:{effects:next}})
   });
   const body=el("div");
   box.append(el("summary",title),body,reset);host.append(box);return body
  }
  function row(box,title,control){
   const label=el("label",title);label.htmlFor=control.id;
   const line=el("div");line.className="fx-row";line.append(label,control);box.append(line);return line
  }
  function control(box,key,title,def,slider=false){
   const input=el("input");input.id="fx-"+key;
   const color=typeof def==="string";
   input.type=color?"color":"number";
   input.value=f[key]??def;
   const line=row(box,title,input);
   if(!color){
    [input.min,input.max]=WPDetails.ranges[key];
    if(slider){
     const track=el("input");track.type="range";track.id=input.id+"-range";track.setAttribute("aria-label",title);
     track.min=input.min;track.max=input.max;track.value=input.value;
     track.oninput=()=>{input.value=track.value;preview(key,Number(track.value))};
     track.onpointercancel=clearPreview;
     track.onchange=()=>input.onchange();input.oninput=()=>{track.value=input.value};
     line.append(track)
    }
   }
   input.onchange=()=>{
    if(!color&&(!input.value||!input.checkValidity())){input.reportValidity();input.value=f[key]??def;return}
    const patch={[key]:color?input.value:Number(input.value)};
    if(key==="edge"&&f.border==null)patch.border=1;
    save(patch)
   }
  }
  const heading=el("div");heading.className="fx-heading";
  heading.append(el("strong","Layer effects"),btn("Reset all",()=>update({style:{effects:null}})));host.append(heading);
  control(host,"opacity","Opacity %",100,true);
  control(host,"alpha","Fill opacity %",f.glass?24:f.backdrop?52:s.material?.opacity??(s.recipe==="glass"?65:s.fill?100:0),true);
  host.append(el("small","Opacity affects children too. Fill changes only this surface."));
  const border=group("Border and corners","border edge line sides corners");
  control(border,"border","Width · px",0,true);control(border,"edge","Color",s.color);
  const line=el("select");line.id="fx-line";for(const t of WPDetails.lines)line.add(new Option(t,t));
  line.value=f.line||"solid";line.onchange=()=>save({line:line.value,border:f.border??1});row(border,"Pattern",line);
  for(const [key,names,def] of [["sides",["Top","Right","Bottom","Left"],true],["corners",["Top left","Top right","Bottom right","Bottom left"],s.radius]]){
   const values=f[key]||Array(4).fill(def),grid=el("div");grid.className="fx-grid";
   border.append(el("strong",key==="sides"?"Edges":"Corner radius · px"),grid);
   names.forEach((name,i)=>{
    const field=el("input");field.id="fx-"+key+i;
    if(key==="sides"){field.type="checkbox";field.checked=values[i]}
    else{field.type="number";field.min=0;field.max=9999;field.value=values[i]}
    field.onchange=()=>{
     const next=values.slice();next[i]=key==="sides"?field.checked:Number(field.value);
     if(!field.reportValidity()){field.value=values[i];return}
     save(key==="sides"?{sides:next,border:f.border??1}:{corners:next})
    };
    row(grid,name,field)
   })
  }
  const shadow=group("Shadow","shadow ink x y softness spread inset");
  shadow.append(el("small","Set strength to replace the material shadow."));
  control(shadow,"shadow","Strength %",0,true);control(shadow,"ink","Color","#101828");
  const inset=el("input");inset.type="checkbox";inset.id="fx-inset";inset.checked=!!f.inset;inset.onchange=()=>save({inset:inset.checked});row(shadow,"Inside",inset);
  control(shadow,"x","Horizontal · px",0);control(shadow,"y","Vertical · px",8);
  control(shadow,"softness","Blur · px",24,true);control(shadow,"spread","Spread · px",0,true);
  const light=group("Light and glow","glow halo neon shine light");
  control(light,"shine","Rim light %",f.glass?60:0,true);
  const compass=el("div");compass.className="fx-compass";
  for(const [i,d] of ["↖","↑","↗","←","•","→","↙","↓","↘"].entries()){
   const a=[315,0,45,270,null,90,225,180,135][i];
   if(a===null){compass.append(el("span","☀"));continue}
   const b=btn(d,()=>save({light:a,shine:f.shine||60}));b.setAttribute("aria-label","Light from "+["top left","top","top right","left","","right","bottom left","bottom","bottom right"][i]);
   b.setAttribute("aria-pressed",String(a===(f.light??315)));compass.append(b)
  }
  light.append(compass);
  control(light,"glow","Glow %",0,true);control(light,"neon","Glow color","#6366f1");control(light,"halo","Radius · px",24,true);
  const glass=group("Blur and liquid glass","blur backdrop glass");
  control(glass,"blur","Content blur · px",0,true);control(glass,"backdrop","Backdrop blur · px",f.glass?1:s.material?.blur??(s.recipe==="glass"?12:0),true);
  control(glass,"glass","Refraction · px",0,true);
  glass.append(el("small","Place over detail and reduce fill opacity to see refraction. Support varies by browser."))
 }
 function modal(title){
  const d=el("dialog");d.className="layer-code";d.setAttribute("aria-label",title);d.append(el("h2",title));
  d.onclose=()=>d.remove();document.body.append(d);return d
 }
 const empty={css:"",attributes:"",html:"",js:""};
 function editor(n,update,scene){
  const d=modal("Custom code · #"+n.id),controls={},tabs=el("div"),body=el("div"),status=el("p"),output=el("div");
  status.setAttribute("role","status");tabs.className="code-tabs";
  const canEmbed=WPDetails.canEmbed(n);
  d.append(el("p","CSS and attributes apply to this element on export. "+(canEmbed?"HTML and JavaScript run inside a separate 180 px widget.":"Use a section or box for an HTML widget.")),tabs,body,status,output);
  const labels={css:"CSS",attributes:"Attributes",html:"HTML",js:"JavaScript"};
  const examples={css:"letter-spacing: 1px;\ntext-transform: uppercase;",attributes:"data-custom-name=hero\ntitle=Featured work",html:'<button id="count">Count</button>',js:'const button = document.querySelector("#count");\nlet count = 0;\nbutton.onclick = () => button.textContent = ++count;'};
  for(const k of WPDetails.fields){
   const text=el("textarea");text.id="custom-"+k;text.dir="ltr";text.spellcheck=false;text.maxLength=16000;text.placeholder=examples[k];text.value=n.code?.[k]||"";text.setAttribute("aria-label",labels[k]);
   text.oninput=()=>{output.replaceChildren();status.textContent=""};
   const b=btn(labels[k],()=>{
    for(const [name,item] of Object.entries(controls)){item.text.hidden=name!==k;item.b.setAttribute("aria-pressed",String(name===k))}
   });
   if(!canEmbed&&["html","js"].includes(k)){
    if(!text.value)b.hidden=true;
    else d.append(el("small","Saved "+labels[k]+" stays inactive for this layer type."))
   }
   tabs.append(b);body.append(text);controls[k]={text,b}
  }
  controls.css.b.click();
  const read=()=>{const c={...empty};for(const k in c)c[k]=controls[k].text.value;WPDetails.check(c,true);return c};
  const guarded=fn=>()=>{try{fn(read())}catch(err){status.textContent=err.message}};
  const bar=el("div");bar.className="code-tabs";
  bar.append(btn("Preview CSS",guarded(c=>{
   const draft=WPScene.command(scene,{op:"update",id:n.id,patch:{code:{...c,js:"",html:""}}});
   const frame=el("iframe");frame.setAttribute("sandbox","allow-same-origin");frame.title="CSS preview";
   frame.onload=()=>{
    const doc=frame.contentDocument;
    doc?.addEventListener("click",e=>e.preventDefault(),true);
    doc?.getElementById(n.id)?.scrollIntoView({block:"center"})
   };
   frame.srcdoc=WPScene.render(draft,{include:new Set([n.id])});
   output.replaceChildren(frame);status.textContent="Preview of CSS and attributes only. Scripts are disabled."
  })));
  if(canEmbed)bar.append(btn("Test widget",guarded(c=>{
   if(!c.html&&!c.js)throw Error("Add HTML or JavaScript first.");
   if(!confirm("Run this widget in an isolated frame? Only test code you trust. A script can navigate its own frame or freeze the tab."))return;
   output.innerHTML=WPDetails.widget(c,"Test",crypto.getRandomValues(new Uint32Array(4)).join(""),s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;"),true)
  })));
  bar.append(btn("Cancel",()=>d.close()),btn("Save code",guarded(c=>{d.close();update({code:Object.values(c).some(Boolean)?c:null})})));
  if(n.code)bar.prepend(btn("Remove",()=>{d.close();update({code:null})}));
  d.append(bar);d.showModal()
 }
 function exportPage(doc,send){
  const entries=[];WPScene.themeMap(doc.root,n=>{if(n.code)entries.push(n)});
  if(!entries.length)return send(WPScene.render(doc));
  const d=modal("Include custom code?"),include=new Set();
  d.append(el("p","All code is excluded by default. Include only trusted layers. Widget scripts run in isolated frames when the exported file opens."));
  for(const n of entries){
   const label=el("label"),box=el("input");box.type="checkbox";
   box.onchange=()=>box.checked?include.add(n.id):include.delete(n.id);
   label.append(box,document.createTextNode(n.name+" · #"+n.id+(n.code.js?" · JavaScript":"")));d.append(label)
  }
  d.append(btn("Cancel",()=>d.close()),btn("Export HTML",()=>{send(WPScene.render(doc,{include}));d.close()}));d.showModal()
 }
 return {effects,editor,exportPage}
})();
