'use strict';
// Separate native workspace. Old single-scene storage is a read-only migration source.
const WPBuilderProjects=(()=>{
 const DB="web-palette-unified-workspace-v1",STORE="workspace",KEY="local",FORMAT="web-palette-native-workspace",BACKUP="web-palette-native-project",VERSION=1,MAX_PROJECTS=12,MAX_CONCEPTS=10,LIMIT=4*WPScene.sceneLimit,MAX_BYTES=3*LIMIT;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const plain=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const keys=(v,allowed)=>plain(v)&&Object.keys(v).length===allowed.length&&allowed.every(k=>Object.hasOwn(v,k));
 const name=v=>typeof v==="string"?v.trim().slice(0,80):"";
 const validName=v=>!!name(v)&&v===name(v);
 const validId=v=>typeof v==="string"&&/^[a-z0-9-]{1,80}$/.test(v);
 const date=v=>typeof v==="string"&&v.length<=40&&Number.isFinite(Date.parse(v));
 const stamp=()=>new Date().toISOString();
 const uid=()=>crypto.randomUUID();
 function checkScene(d){WPScene.validate(d);if(JSON.stringify(d).length>WPSceneStorage.LIMIT)throw Error("Scene exceeds supported size");return d}
 function checkConcept(c){if(!keys(c,["id","name","updated","scene"])||!validId(c.id)||!validName(c.name)||!date(c.updated))throw Error("Invalid concept");checkScene(c.scene)}
 function checkProject(p){if(!keys(p,["id","name","updated","scene","concepts"])||!validId(p.id)||!validName(p.name)||!date(p.updated)||!Array.isArray(p.concepts)||p.concepts.length>MAX_CONCEPTS)throw Error("Invalid project");checkScene(p.scene);const ids=new Set();for(const c of p.concepts){checkConcept(c);if(ids.has(c.id))throw Error("Duplicate concept ID");ids.add(c.id)}return p}
 function validate(w){if(!keys(w,["format","version","revision","active","projects"])||w.format!==FORMAT||w.version!==VERSION||!Number.isSafeInteger(w.revision)||w.revision<0||!Array.isArray(w.projects)||!w.projects.length||w.projects.length>MAX_PROJECTS)throw Error("Invalid workspace");const ids=new Set();for(const p of w.projects){checkProject(p);if(ids.has(p.id))throw Error("Duplicate project ID");ids.add(p.id)}if(!ids.has(w.active))throw Error("Invalid active project");if(JSON.stringify(w).length>LIMIT)throw Error("Workspace is full. Back up the current scene, then undo or remove large images.");return w}
 function project(label,scene,id=uid()){return {id,name:name(label)||"Untitled project",updated:stamp(),scene:clone(checkScene(scene)),concepts:[]}}
 function fresh(scene,label="My first project"){const p=project(label,scene);return {format:FORMAT,version:VERSION,revision:0,active:p.id,projects:[p]}}
 function active(w){return w.projects.find(p=>p.id===w.active)}
 function uniqueName(w,label){const used=new Set(w.projects.map(p=>p.name));let result=name(label)||"Untitled project",base=result,i=2;while(used.has(result)){const suffix=" ("+i+++ ")";result=base.slice(0,80-suffix.length)+suffix}return result}
 function encode(p){checkProject(p);const raw=JSON.stringify({format:BACKUP,version:VERSION,project:p});if(raw.length>LIMIT)throw Error("Project backup exceeds budget");return raw}
 function decode(raw){if(typeof raw!=="string"||raw.length>LIMIT)throw Error("Project backup exceeds budget");const w=JSON.parse(raw);if(!keys(w,["format","version","project"])||w.format!==BACKUP||w.version!==VERSION)throw Error("Expected a native project backup");return checkProject(w.project)}
 function edit(w,cmd){
  validate(w);const next=clone(w),p=active(next),label=name(cmd.name);
  if(cmd.op==="draft"){p.scene=clone(checkScene(cmd.scene));p.updated=stamp()}
  else if(cmd.op==="new"||cmd.op==="duplicate"||cmd.op==="import"){
   if(next.projects.length>=MAX_PROJECTS)throw Error("Project limit reached");
   let newP;if(cmd.op==="import"){const original=checkProject(cmd.project);newP=project(uniqueName(next,original.name),original.scene);newP.concepts=original.concepts.map(c=>({...clone(c),id:uid()}))}
   else{if(!label)throw Error("Enter a project name");newP=project(uniqueName(next,label),cmd.op==="duplicate"?p.scene:cmd.scene);if(cmd.op==="duplicate")newP.concepts=p.concepts.map(c=>({...clone(c),id:uid()}))}
   next.projects.push(newP);next.active=newP.id
  }else if(cmd.op==="switch"){if(!next.projects.some(x=>x.id===cmd.id))throw Error("Unknown project");next.active=cmd.id}
  else if(cmd.op==="rename"){if(!label)throw Error("Enter a project name");if(next.projects.some(x=>x.id!==p.id&&x.name===label))throw Error("Project name already used");p.name=label;p.updated=stamp()}
  else if(cmd.op==="delete"){if(next.projects.length===1)throw Error("Keep at least one project");next.projects=next.projects.filter(x=>x.id!==p.id);next.active=next.projects[0].id}
  else if(cmd.op==="saveConcept"){if(!label||p.concepts.length>=MAX_CONCEPTS)throw Error("Enter a concept name and stay within the concept limit");if(p.concepts.some(c=>c.name===label))throw Error("Concept name already used");p.concepts.push({id:uid(),name:label,updated:stamp(),scene:clone(p.scene)})}
  else if(cmd.op==="restoreConcept"||cmd.op==="deleteConcept"||cmd.op==="renameConcept"){const c=p.concepts.find(x=>x.id===cmd.id);if(!c)throw Error("Choose a saved concept");if(cmd.op==="restoreConcept"){p.scene=clone(c.scene);p.updated=stamp()}else if(cmd.op==="deleteConcept")p.concepts=p.concepts.filter(x=>x.id!==c.id);else{if(!label||p.concepts.some(x=>x.id!==c.id&&x.name===label))throw Error("Enter a unique concept name");c.name=label;c.updated=stamp()}}
  else throw Error("Unknown workspace command");return validate(next)
 }
 function openDB(){return new Promise((resolve,reject)=>{let r;try{r=indexedDB.open(DB,1)}catch(e){reject(e);return}r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();resolve(db)};r.onerror=()=>reject(r.error||Error("Workspace unavailable"));r.onblocked=()=>reject(Error("Workspace blocked by another tab"))})}
 function read(db){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readonly"),r=tx.objectStore(STORE).get(KEY);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.onabort=()=>reject(tx.error||Error("Workspace read aborted"))})}
 function write(db,w,expected){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite"),store=tx.objectStore(STORE),r=store.get(KEY);let problem;r.onsuccess=()=>{const actual=r.result===undefined?null:r.result.revision;if(actual!==expected){problem=Error("Workspace changed in another tab. Export your scene, then reload.");tx.abort();return}try{store.put(w,KEY)}catch(e){problem=e;tx.abort()}};tx.oncomplete=()=>resolve(w.revision);tx.onabort=()=>reject(problem||tx.error||Error("Workspace write aborted"));tx.onerror=()=>reject(problem||tx.error||Error("Workspace write failed"))})}
 async function open(scene,onStatus=()=>{},sourceError=null){
  let w=fresh(scene),db=null,revision=null,blocked=false,error="",pending=Promise.resolve(true),serial=0,dirty=false,changing=false,unsaved=false;
  try{db=await openDB();const old=await read(db);if(old!==undefined){w=validate(old);revision=w.revision}else{if(sourceError)throw Error(sourceError+" Existing single-scene data was not replaced.");w={...w,revision:1};revision=await write(db,w,null)}}catch(e){blocked=true;error=e.message||String(e);db?.close();db=null}
  const status=()=>onStatus({blocked,error,pending:dirty||changing});
  function enqueue(){if(blocked){status();return}const ticket=++serial;dirty=true;error="";status();pending=pending.catch(()=>false).then(async()=>{if(blocked)return false;if(ticket!==serial)return true;try{const record={...clone(w),revision:revision+1};revision=await write(db,validate(record),revision);w.revision=revision;if(ticket===serial&&!unsaved){dirty=false;error="";status()}return true}catch(e){error=e.message||String(e);if(error.includes("another tab"))blocked=true;if(ticket===serial||blocked){dirty=false;status()}return false}})}
  function draft(scene){if(changing)return "Workspace action in progress.";if(blocked)return error||"Workspace unavailable; export a scene backup.";try{checkScene(scene);if(!unsaved&&!error&&JSON.stringify(active(w).scene)===JSON.stringify(scene))return null;w=edit(w,{op:"draft",scene});unsaved=false;enqueue();return null}catch(e){unsaved=true;++serial;dirty=false;error=e.message;status();return error}}
  async function change(cmd){if(changing)throw Error("Workspace action in progress");if(blocked)throw Error(error||"Workspace unavailable");changing=true;status();try{await pending;if(blocked||error||unsaved)throw Error(error||"Save failed; export your current scene before switching");const next=edit(w,cmd);next.revision=revision+1;try{revision=await write(db,next,revision)}catch(e){error=e.message||String(e);if(error.includes("another tab"))blocked=true;throw e}w=next;return clone(active(w).scene)}finally{changing=false;status()}}
  function retry(scene){return draft(scene)}
  status();return {active:()=>clone(active(w)),list:()=>w.projects.map(p=>({id:p.id,name:p.name,concepts:p.concepts.length})),draft,change,retry,flush:()=>pending,get blocked(){return blocked},get error(){return error}}
 }
 return {FORMAT,BACKUP,MAX_PROJECTS,MAX_CONCEPTS,LIMIT,MAX_BYTES,validate,fresh,active,edit,encode,decode,open}
})();