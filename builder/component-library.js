'use strict';
// Browser-local component snapshots. Not linked instances or a second scene model.
const WPComponentLibrary=(()=>{
 const KEY="web-palette-unified-components-v1",FORMAT="web-palette-components",VERSION=1,LIMIT=WPScene.sceneLimit,MAX=30;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const keys=(x,allowed)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).every(k=>allowed.includes(k));
 const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 const name=x=>typeof x==="string"&&x.trim().length>0&&x.length<=80;
 const blank=()=>({format:FORMAT,version:VERSION,nextId:1,items:[]});
 function validate(d){
  if(!keys(d,["format","version","nextId","items"])||d.format!==FORMAT||d.version!==VERSION||!int(d.nextId,1,1000000000)||!Array.isArray(d.items)||d.items.length>MAX)throw Error("Invalid component library");
  const ids=new Set();
  for(const item of d.items){
   if(!keys(item,["id","name","component"])||!int(item.id,1,d.nextId-1)||ids.has(item.id)||!name(item.name)||!own(item,"component"))throw Error("Invalid library item");
   ids.add(item.id);WPScene.validateComponent(item.component)
  }
  if(JSON.stringify(d).length>LIMIT)throw Error("Component library exceeds its size limit");return d
 }
 function decode(raw){if(typeof raw!=="string"||raw.length>LIMIT)throw Error("Library exceeds its size limit");return validate(JSON.parse(raw))}
 function load(){try{const raw=localStorage.getItem(KEY);return {doc:raw===null?blank():decode(raw),error:null}}catch{return {doc:blank(),error:"Saved component library could not be opened. Import a valid library or explicitly reset it."}}}
 function save(d){try{localStorage.setItem(KEY,JSON.stringify(validate(d)));return null}catch{return "Browser storage could not save this library. Download a backup before leaving."}}
 function edit(d,cmd){
  validate(d);const next=clone(d);
  if(cmd.op==="add"){if(next.items.length>=MAX)throw Error("Library supports up to 30 components");WPScene.validateComponent(cmd.component);next.items.push({id:next.nextId++,name:cmd.name,component:clone(cmd.component)})}
  else {const index=next.items.findIndex(i=>i.id===cmd.id);if(index<0)throw Error("Choose a saved component");if(cmd.op==="remove")next.items.splice(index,1);else if(cmd.op==="rename")next.items[index].name=cmd.name;else if(cmd.op==="replace"){WPScene.validateComponent(cmd.component);next.items[index].component=clone(cmd.component)}else throw Error("Unknown library operation")}
  return validate(next)
 }
 return {KEY,LIMIT,MAX,blank,validate,decode,load,save,edit}
})();