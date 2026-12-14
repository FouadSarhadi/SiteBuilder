'use strict';
// Local workspace storage. Atomic revision-checked writes; no server or account.
// Keep the legacy draft key untouched, including after migration.
const WPProjects=(()=>{
 const DB='web-palette-workspace-v1',STORE='workspace',KEY='local',LIMIT=16*1024*1024,MAX_PROJECTS=12,MAX_CONCEPTS=10;
 const clone=WPModel.clone;
 const name=v=>typeof v==='string'?v.trim().slice(0,80):'';
 const uid=()=>crypto.randomUUID();
 const stamp=()=>new Date().toISOString();
 function project(label,draft,id=uid()){return {id,name:name(label)||'Untitled project',updated:stamp(),draft:clone(draft),concepts:[]}}
 function fresh(draft){const p=project('SudoMedia',draft);return {schema:1,revision:0,active:p.id,projects:[p]}}
 function validRecord(raw,sanitize){
  if(!raw||raw.schema!==1||!Number.isInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.projects)||!raw.projects.length||raw.projects.length>MAX_PROJECTS)throw Error('Unsupported or invalid workspace record');
  const ids=new Set(),projects=[];
  for(const p of raw.projects){
   if(!p||typeof p.id!=='string'||!p.id||ids.has(p.id)||!name(p.name)||p.draft?.schema!==1||!Array.isArray(p.concepts)||p.concepts.length>MAX_CONCEPTS)throw Error('Invalid project record');
   ids.add(p.id);const cids=new Set(),concepts=[];
   for(const c of p.concepts){if(!c||typeof c.id!=='string'||!c.id||cids.has(c.id)||!name(c.name)||c.draft?.schema!==1)throw Error('Invalid concept record');cids.add(c.id);concepts.push({id:c.id,name:name(c.name),updated:typeof c.updated==='string'?c.updated:'',draft:sanitize(c.draft)})}
   projects.push({id:p.id,name:name(p.name),updated:typeof p.updated==='string'?p.updated:'',draft:sanitize(p.draft),concepts})
  }
  if(!ids.has(raw.active))throw Error('Invalid active project');
  return {schema:1,revision:raw.revision,active:raw.active,projects}
 }
 function openDB(){
  return new Promise((resolve,reject)=>{
   let req;try{req=indexedDB.open(DB,1)}catch(e){reject(e);return}
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
   req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db)};
   req.onerror=()=>reject(req.error||Error('Cannot open workspace'));
   req.onblocked=()=>reject(Error('Workspace database is blocked by another tab'))
  })
 }
 function read(db){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(KEY);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error||Error('Read aborted'))})}
 function write(db,record,expected){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,'readwrite'),os=tx.objectStore(STORE),req=os.get(KEY);let problem;
   req.onsuccess=()=>{
    const old=req.result,actual=old===undefined?null:old.revision;
    if(actual!==expected){problem=Error('Workspace changed in another tab. Reload before saving.');tx.abort();return}
    try{os.put(record,KEY)}catch(e){problem=e;tx.abort()}
   };
   tx.oncomplete=()=>resolve(record.revision);
   tx.onabort=()=>reject(problem||tx.error||Error('Workspace save aborted'));tx.onerror=()=>reject(tx.error||Error('Workspace save failed'))
  })
 }
 async function open(legacy,sanitize,onStatus){
  let db=null,ws=fresh(legacy),revision=null,blocked=false,error='',pending=Promise.resolve(),generation=0,importing=false;
  try{
   db=await openDB();const raw=await read(db);
   if(raw!==undefined){ws=validRecord(raw,sanitize);revision=raw.revision}
   else{const record={...ws,revision:1};await write(db,record,null);ws=record;revision=1}
  }catch(e){blocked=true;error=e.message||String(e);db?.close();db=null}
  const active=()=>ws.projects.find(p=>p.id===ws.active);
  function status(){onStatus?.({pending:!blocked&&generation!==0,error,blocked})}
  function enqueue(){
   if(importing)return pending;
   if(blocked){status();return Promise.resolve(false)}
   const serial=++generation;error='';status();
   // Coalesce superseded queued saves, but never mark the newest state saved
   // before its transaction commits. Transactions check external revisions.
   pending=pending.catch(()=>false).then(async()=>{
    if(blocked)return false;
    if(serial!==generation)return false;
    const record=clone(ws);record.revision=(revision??0)+1;
    try{
     if(JSON.stringify(record).length>LIMIT)throw Error('Local workspace storage budget reached. Remove unused concepts or projects.');
     revision=await write(db,record,revision);ws.revision=revision;
     if(serial===generation){generation=0;error='';status()}return true
    }catch(e){
     error=e.message||String(e);if(error.includes('another tab'))blocked=true;
     if(serial===generation||blocked){generation=0;status()}return false
    }
   });
   return pending
  }
  function update(mutator){if(importing)return false;const next=clone(ws);if(mutator(next)===false)return false;if(JSON.stringify(next).length>LIMIT)return false;ws=next;enqueue();return true}
  function draft(value){if(importing)return false;active().draft=clone(value);active().updated=stamp();enqueue()}
  function create(label,initial,copyId=null){
   if(!name(label)||ws.projects.length>=MAX_PROJECTS)return false;
   return update(next=>{const source=copyId&&next.projects.find(p=>p.id===copyId);if(copyId&&!source)return false;const p=project(label,source?source.draft:initial);next.projects.push(p);next.active=p.id})
  }
  function backup(id){const p=ws.projects.find(x=>x.id===id);if(!p)return null;return clone({name:p.name,updated:p.updated,draft:p.draft,concepts:p.concepts.map(c=>({name:c.name,updated:c.updated,draft:c.draft}))})}
  async function importProject(source){
   // Publish the new project only after its revision-checked transaction commits.
   if(importing)throw Error('A project import is already in progress.');
   await pending;
   if(importing||blocked||error||!db||generation)throw Error('Save or reload the current workspace before importing.');
   if(ws.projects.length>=MAX_PROJECTS)throw Error('Local project limit reached (12).');
   const next=clone(ws),names=new Set(next.projects.map(p=>p.name));let label=source.name,i=1;
   while(names.has(label)){const suffix=i===1?' (imported)':' (imported '+i+')';label=source.name.slice(0,80-suffix.length)+suffix;i++}
   const p=project(label,sanitize(source.draft));p.concepts=source.concepts.map(c=>({id:uid(),name:c.name,updated:c.updated,draft:sanitize(c.draft)}));next.projects.push(p);next.active=p.id;next.revision=(revision??0)+1;
   if(JSON.stringify(next).length>LIMIT)throw Error('Local workspace storage budget reached. No project imported.');
   importing=true;onStatus?.({pending:true,error:'',blocked:false});
   try{revision=await write(db,next,revision);ws=next;return true}
   catch(e){if(String(e.message).includes('another tab')){blocked=true;error=e.message}throw Error('Project import was not saved; existing projects unchanged. '+(e.message||String(e)))}
   finally{importing=false;status()}
  }
  function switchTo(id){if(id===ws.active)return true;return update(next=>{if(!next.projects.some(p=>p.id===id))return false;next.active=id})}
  function rename(id,label){if(!name(label))return false;return update(next=>{const p=next.projects.find(x=>x.id===id);if(!p)return false;p.name=name(label);p.updated=stamp()})}
  function remove(id){return update(next=>{if(next.projects.length===1||!next.projects.some(p=>p.id===id))return false;next.projects=next.projects.filter(p=>p.id!==id);if(next.active===id)next.active=next.projects[0].id})}
  function saveConcept(label,draft=null){
   if(!name(label)||active().concepts.length>=MAX_CONCEPTS)return false;
   return update(next=>{const p=next.projects.find(x=>x.id===next.active);p.concepts.push({id:uid(),name:name(label),updated:stamp(),draft:clone(draft||p.draft)})})
  }
  function deleteConcept(id){return update(next=>{const p=next.projects.find(x=>x.id===next.active);if(!p.concepts.some(c=>c.id===id))return false;p.concepts=p.concepts.filter(c=>c.id!==id)})}
  function concept(id){const c=active().concepts.find(x=>x.id===id);return c?clone(c.draft):null}
  status();
  return {active:()=>({id:active().id,name:active().name,updated:active().updated}),currentDraft:()=>clone(active().draft),list:()=>ws.projects.map(p=>({id:p.id,name:p.name,updated:p.updated,conceptCount:p.concepts.length,active:p.id===ws.active})),concepts:()=>active().concepts.map(c=>({id:c.id,name:c.name,updated:c.updated,design:clone(c.draft.design)})),draft,create,backup,importProject,switchTo,rename,remove,saveConcept,deleteConcept,concept,flush:()=>pending,retry:enqueue,get error(){return error},get blocked(){return blocked}}
 }
 return {open,fresh,validRecord,MAX_PROJECTS,MAX_CONCEPTS};
})();