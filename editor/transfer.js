'use strict';
// Versioned local project interchange. No workspace IDs, browser preferences,
// history, remote references or executable markup are part of the envelope.
const WPTransfer=(()=>{
 const FORMAT='web-palette-project',VERSION=1,MAX_BYTES=24*1024*1024,MAX_CHARS=16*1024*1024;
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const keys=(v,allowed)=>plain(v)&&Object.keys(v).length===allowed.length&&allowed.every(k=>Object.hasOwn(v,k));
 const validName=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=80;
 const date=v=>typeof v==='string'&&v.length<=40&&Number.isFinite(Date.parse(v));
 // Compare normalized structure rather than property insertion order. Bound
 // recursion for hostile input. Reject silently dropped/incompatible fields.
 function equal(a,b,depth=0){
  if(a===b)return true;if(depth>20||!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const ak=Object.keys(a),bk=Object.keys(b);return ak.length===bk.length&&ak.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k],depth+1))
 }
 function checkDraft(raw,sanitize){
  if(!plain(raw)||raw.schema!==1)throw Error('Unsupported draft schema.');
  let draft;try{draft=sanitize(raw)}catch{throw Error('Invalid project draft.')}
  if(!equal(raw,draft))throw Error('Invalid or incompatible draft settings. No fields were imported.');
  return draft
 }
 function parse(source,sanitize){
  if(typeof source!=='string'||source.length>MAX_CHARS)throw Error('Project backup exceeds the 16 Mi-character budget.');
  let raw;try{raw=JSON.parse(source)}catch{throw Error('Wrong JSON format: invalid project backup.')}
  if(!keys(raw,['format','version','project'])||raw.format!==FORMAT||raw.version!==VERSION)throw Error('Unsupported project backup format or version. Palette JSON is not a project backup.');
  const p=raw.project;
  if(!keys(p,['name','updated','draft','concepts'])||!validName(p.name)||!date(p.updated)||!Array.isArray(p.concepts)||p.concepts.length>WPProjects.MAX_CONCEPTS)throw Error('Invalid project metadata.');
  const draft=checkDraft(p.draft,sanitize),concepts=p.concepts.map(c=>{
   if(!keys(c,['name','updated','draft'])||!validName(c.name)||!date(c.updated))throw Error('Invalid saved concept metadata.');
   return {name:c.name,updated:c.updated,draft:checkDraft(c.draft,sanitize)}
  });
  return {name:p.name,updated:p.updated,draft,concepts}
 }
 function encode(record,sanitize){
  const normalize=d=>sanitize(d),p={name:record.name,updated:record.updated,draft:normalize(record.draft),concepts:record.concepts.map(c=>({name:c.name,updated:c.updated,draft:normalize(c.draft)}))};
  // Existing drafts can contain equivalent empty overrides; export the same
  // canonical representation that local storage restores on reload.
  const text=JSON.stringify({format:FORMAT,version:VERSION,project:p});
  parse(text,sanitize);if(new Blob([text]).size>MAX_BYTES)throw Error('Project backup exceeds the file-size limit.');return text
 }
 async function validateAssets(p){
  const images=new Set(),fonts=new Map();
  for(const d of [p.draft,...p.concepts.map(c=>c.draft)]){
   for(const v of [d.photo,...Object.values(d.photos),d.identity?.logo])if(v)images.add(v);
   for(const f of d.fonts){if(fonts.has(f.id)&&!equal(fonts.get(f.id),f))throw Error('Conflicting font data in backup.');fonts.set(f.id,f)}
  }
  for(const v of images){
   try{const im=new Image();im.src=v;await im.decode();if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>16000000)throw Error('dimensions')}catch{throw Error('Invalid or oversized image in project backup.')}
  }
  for(const f of fonts.values()){
   let actual;try{const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));actual=await WPFonts.read(new Blob([bytes]))}catch{throw Error('Invalid font file in project backup: '+f.family)}
   if(!equal(actual,f))throw Error('Font metadata or checksum does not match: '+f.family)
  }
  return {images:images.size,fonts:fonts.size}
 }
 function download(record,sanitize){
  const text=encode(record,sanitize),blob=new Blob([text],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=(record.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').slice(0,80)||'project')+'.webpalette.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 return {parse,encode,validateAssets,download,equal,MAX_BYTES,MAX_CHARS}
})();