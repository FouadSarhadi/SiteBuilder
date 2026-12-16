'use strict';
// Isolated P11a scene/renderer spike. No legacy storage or DOM source-of-truth.
const WPScene=(function createSceneEngine(){
 const FORMAT="web-palette-scene",VERSION=1,MAX_NODES=500,MAX_DEPTH=16;
 const registry=Object.freeze({
  page:{tags:["main"],container:true},
  section:{tags:["section","header","footer","article","aside","div"],container:true},
  box:{tags:["div","article","aside"],container:true},
  heading:{tags:["h1","h2","h3","h4","h5","h6"],container:false},
  text:{tags:["p","span"],container:false},
  link:{tags:["a"],container:false}
 });
 const clone=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
 const keys=(x,allowed)=>obj(x)&&Object.keys(x).every(k=>allowed.includes(k));
 const fail=msg=>{throw Error(msg)};
 const num=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const str=(s,max)=>typeof s==="string"&&s.length<=max;
 const hex=s=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s);
 const href=s=>typeof s==="string"&&/^#[a-zA-Z][a-zA-Z0-9_-]{0,80}$/.test(s);
 function node(id,kind){
  if(!own(registry,kind))fail("Unknown component type");
  return {id,kind,tag:registry[kind].tags[0],name:kind==="page"?"Page":kind[0].toUpperCase()+kind.slice(1),children:[],text:kind==="heading"?"New heading":kind==="text"?"Write something here.":kind==="link"?"Learn more":"",href:kind==="link"?"#page":"",layout:{mode:"stack",width:kind==="page"||kind==="section"?null:240,minHeight:kind==="section"?180:kind==="box"?72:0,gap:12,padding:kind==="page"?16:kind==="section"?24:kind==="box"?12:0},style:{fill:kind==="box"?"#e9eee9":null,color:"#23332d",radius:kind==="box"?8:0}};
 }
 function blank(){return {format:FORMAT,version:VERSION,title:"Untitled page",locale:"en",nextId:1,root:node("page","page")}}
 function validate(d){
  if(!keys(d,["format","version","title","locale","nextId","root"])||d.format!==FORMAT||d.version!==VERSION||!str(d.title,100)||!["en","fa"].includes(d.locale)||!num(d.nextId,1,1000000000))fail("Invalid scene document");
  const ids=new Set(),seen=new Set();let highest=0;
  function walk(n,depth,parent){
   if(depth>MAX_DEPTH||ids.size>=MAX_NODES)fail("Scene limit reached");
   if(!keys(n,["id","kind","tag","name","children","text","href","layout","style"])||seen.has(n)||!own(registry,n.kind))fail("Invalid node");
   seen.add(n);
   if(typeof n.id!=="string"||(n.id!=="page"&&!/^n[1-9][0-9]{0,8}$/.test(n.id))||ids.has(n.id))fail("Duplicate or invalid ID");
   if(parent===null?(n.kind!=="page"||n.id!=="page"):(n.kind==="page"||n.id==="page"||!registry[parent.kind].container))fail("Invalid nesting");
   if(parent&&n.kind==="section"&&parent.kind!=="page"&&parent.kind!=="section"&&parent.kind!=="box")fail("Invalid section");
   ids.add(n.id);if(n.id!=="page")highest=Math.max(highest,Number(n.id.slice(1)));
   if(!registry[n.kind].tags.includes(n.tag)||!str(n.name,80)||!str(n.text,3000)||!Array.isArray(n.children))fail("Invalid component properties");
   if(!registry[n.kind].container&&n.children.length)fail("Leaf components cannot contain children");
   if(registry[n.kind].container&&n.text!=="")fail("Container text must be a child");
   if(n.kind==="link"?!href(n.href):n.href!=="")fail("Invalid link");
   const l=n.layout,s=n.style;
   if(!keys(l,["mode","width","minHeight","gap","padding","position"])||!["stack","row","grid"].includes(l.mode)||!(l.width===null||num(l.width,24,1600))||!num(l.minHeight,0,1200)||!num(l.gap,0,96)||!num(l.padding,0,96))fail("Invalid layout");
   if(own(l,"position")&&l.position!==null&&(!keys(l.position,["x","y"])||!num(l.position.x,0,1600)||!num(l.position.y,0,2400)||n.kind==="page"))fail("Invalid position");
   if(!keys(s,["fill","color","radius"])||!(s.fill===null||hex(s.fill))||!hex(s.color)||!num(s.radius,0,120))fail("Invalid appearance");
   n.children.forEach(c=>walk(c,depth+1,n))
  }
  walk(d.root,0,null);if(d.nextId<=highest)fail("ID sequence is stale");return d;
 }
 function find(root,id){if(root.id===id)return root;for(const child of root.children){const found=find(child,id);if(found)return found}return null}
 function locate(root,id){for(const [index,child] of root.children.entries()){if(child.id===id)return {parent:root,index,node:child};const found=locate(child,id);if(found)return found}return null}
 function command(doc,cmd){
  validate(doc);if(!obj(cmd)||typeof cmd.op!=="string")fail("Invalid command");
  const d=clone(doc),target=cmd.id?find(d.root,cmd.id):null;
  if(cmd.op==="add"){
   const parent=find(d.root,cmd.parent);if(!parent||!registry[parent.kind].container||cmd.kind==="page")fail("Choose a container");
   const n=node("n"+d.nextId++,cmd.kind);if(cmd.layout!==undefined){if(!keys(cmd.layout,["width","minHeight","position"]))fail("Invalid initial geometry");Object.assign(n.layout,cmd.layout)}parent.children.push(n);
  }else if(cmd.op==="remove"){
   const from=locate(d.root,cmd.id);if(!from)fail("Cannot remove page");from.parent.children.splice(from.index,1);
  }else if(cmd.op==="move"){
   const from=locate(d.root,cmd.id),parent=find(d.root,cmd.parent);
   if(!from||!parent||!registry[parent.kind].container||find(from.node,parent.id))fail("Invalid move");
   from.parent.children.splice(from.index,1);const index=cmd.index===undefined?parent.children.length:cmd.index;if(!num(index,0,parent.children.length))fail("Invalid index");parent.children.splice(index,0,from.node)
  }else if(cmd.op==="convert"){
   if(!target||target.kind==="page"||cmd.kind==="page"||!own(registry,cmd.kind))fail("Invalid type conversion");
   if(target.children.length&&!registry[cmd.kind].container)fail("Move or remove children first");
   if(!registry[target.kind].container&&target.text&&registry[cmd.kind].container)fail("Remove text before converting to container");
   const next=node(target.id,cmd.kind);target.kind=next.kind;target.tag=next.tag;target.text=registry[cmd.kind].container?"":target.text||next.text;target.href=cmd.kind==="link"?next.href:"";
  }else if(cmd.op==="update"){
   if(!target||!keys(cmd.patch,["name","tag","text","href","layout","style"]))fail("Invalid update");
   for(const [k,v] of Object.entries(cmd.patch)){if(k==="layout"||k==="style"){if(!keys(v,k==="layout"?["mode","width","minHeight","gap","padding","position"]:Object.keys(target[k])))fail("Unknown property");target[k]={...target[k],...v}}else target[k]=v}
  }else if(cmd.op==="page"){
   if(!keys(cmd.patch,["title","locale"]))fail("Invalid page update");Object.assign(d,cmd.patch);
  }else fail("Unknown command");
  return validate(d)
 }
 function template(){
  let d=blank();const add=(parent,kind)=>{const id="n"+d.nextId;d=command(d,{op:"add",parent,kind});return id};
  const edit=(id,patch)=>{d=command(d,{op:"update",id,patch})};
  const hero=add("page","section");edit(hero,{name:"Welcome section",layout:{minHeight:280,padding:32},style:{fill:"#e5efe9",radius:16}});
  const heading=add(hero,"heading");edit(heading,{text:"Build something yours.",layout:{width:null}});
  const body=add(hero,"text");edit(body,{text:"A small starter made from ordinary editable scene nodes.",layout:{width:null}});
  const link=add(hero,"link");edit(link,{text:"Back to top",layout:{width:160,padding:12},style:{fill:"#285a4b",color:"#ffffff",radius:8}});
  return d
 }
 function history(initial){let present=clone(validate(initial)),past=[],future=[];return {get snapshot(){return clone(present)},get canUndo(){return past.length>0},get canRedo(){return future.length>0},commit(cmd){const next=command(present,cmd);if(JSON.stringify(next)===JSON.stringify(present))return false;past.push(present);if(past.length>50)past.shift();present=next;future=[];return true},undo(){if(!past.length)return false;future.push(present);present=past.pop();return true},redo(){if(!future.length)return false;past.push(present);present=future.pop();return true}}}
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function render(doc,options={}){
  validate(doc);const e=escape;
  function html(n){const l=n.layout,s=n.style,container=registry[n.kind].container,requiredHeight=container?Math.max(l.minHeight,...n.children.filter(c=>c.layout.position).map(c=>c.layout.position.y+c.layout.minHeight)):l.minHeight,style=["box-sizing:border-box","max-width:100%","min-width:0","width:"+(l.width===null?"100%":l.width+"px"),"min-height:"+requiredHeight+"px","padding:"+l.padding+"px","border-radius:"+s.radius+"px","color:"+s.color,"overflow-wrap:anywhere"];
   if(s.fill)style.push("background-color:"+s.fill);if(l.position)style.push("position:absolute","left:min("+l.position.x+"px,max(0px,100% - "+(l.width===null?"100%":l.width+"px")+"))","top:"+l.position.y+"px");if(container){style.push("position:"+(l.position?"absolute":"relative"),"gap:"+l.gap+"px");if(l.mode==="grid")style.push("display:grid","grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))");else style.push("display:flex","flex-direction:"+(l.mode==="row"?"row":"column"),"flex-wrap:"+(l.mode==="row"?"wrap":"nowrap"))}
   const attrs=(n.kind==="page"?' id="page"':' id="'+n.id+'"')+' style="'+e(style.join(";"))+'"'+(n.kind==="link"?' href="'+e(n.href)+'"':"");
   return "<"+n.tag+attrs+">"+(container?n.children.map(html).join("\n"):e(n.text))+"</"+n.tag+">"
  }
  return '<!doctype html>\n<html lang="'+doc.locale+'" dir="'+(doc.locale==="fa"?"rtl":"ltr")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;"><title>'+e(doc.title)+'</title><style>body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#fff}h1,h2,h3,h4,h5,h6,p{margin:0}a{display:block;text-decoration:underline}a:focus-visible{outline:2px solid currentColor;outline-offset:3px}</style></head><body>\n'+html(doc.root)+'\n</body></html>'
 }
 return {FORMAT,VERSION,registry,blank,validate,find,locate,command,template,history,render};
})();
