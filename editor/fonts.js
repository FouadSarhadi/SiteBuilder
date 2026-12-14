'use strict';
// Bounded local font metadata parser and isolated FontFace registration.
const WPFonts=(()=>{
 const MAX_FILE=750000,MAX_DATA=2400000,MAX_FACES=18;
 const roles=['heading','body'],langs=['en','fa'];
 const familyKey=v=>typeof v==='string'?v.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase():'';
 const familyName=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,100):'';
 const weight=v=>Number.isInteger(v)&&v>=1&&v<=1000;
 const total=faces=>faces.reduce((n,f)=>n+f.data.length,0);
 const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
 function need(b,o,n){if(!Number.isInteger(o)||!Number.isInteger(n)||o<0||n<0||o+n>b.byteLength)throw Error('Invalid font table bounds.')}
 function tag(b,o){need(b,o,4);return String.fromCharCode(...b.subarray(o,o+4))}
 const u16=(b,o)=>{need(b,o,2);return view(b).getUint16(o)};
 const u32=(b,o)=>{need(b,o,4);return view(b).getUint32(o)};
 const fixed=(b,o)=>{need(b,o,4);return view(b).getInt32(o)/65536};
 async function inflate(b,expected){
  if(expected>1000000||typeof DecompressionStream!=='function')throw Error('Compressed WOFF metadata is unsupported in this browser.');
  const reader=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();let size=0;const chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>expected)throw Error('Invalid compressed font table.');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
  if(size!==expected)throw Error('Invalid WOFF table length.');const out=new Uint8Array(size);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length}return out
 }
 async function metadata(bytes){
  const signature=tag(bytes,0),woff=signature==='wOFF';
  if(signature==='wOF2')throw Error('WOFF2 metadata decoding is not supported yet. Import TTF, OTF or WOFF.');
  if(!woff&&signature!=='OTTO'&&u32(bytes,0)!==0x00010000&&signature!=='true')throw Error('Unsupported or invalid font. Use TTF, OTF or WOFF.');
  const count=u16(bytes,woff?12:4),start=woff?44:12,stride=woff?20:16;
  if(count<1||count>256)throw Error('Invalid font directory.');need(bytes,start,count*stride);
  const out={};for(let i=0;i<count;i++){
   const off=start+i*stride,key=tag(bytes,off);if(!['name','OS/2','head','fvar'].includes(key))continue;
   const pos=u32(bytes,off+(woff?4:8)),len=u32(bytes,off+(woff?8:12)),orig=woff?u32(bytes,off+12):len;
   if(orig>1000000||len>orig)throw Error('Invalid font metadata length.');need(bytes,pos,len);
   out[key]=woff&&len<orig?await inflate(bytes.subarray(pos,pos+len),orig):bytes.subarray(pos,pos+len)
  }
  const b=out.name;if(!b)throw Error('Font has no family metadata.');const records=u16(b,2),strings=u16(b,4);need(b,6,records*12);
  const candidates={};for(let i=0;i<records;i++){
   const o=6+i*12,platform=u16(b,o),language=u16(b,o+4),id=u16(b,o+6),len=u16(b,o+8),pos=strings+u16(b,o+10);
   if(![1,2,16,17].includes(id)||![0,1,3].includes(platform)||len>2048)continue;need(b,pos,len);
   let val;try{val=new TextDecoder(platform===1?'macintosh':'utf-16be',{fatal:true}).decode(b.subarray(pos,pos+len))}catch{continue}
   val=familyName(val);if(!val)continue;
   const score=platform===3&&language===0x0409?5:platform===0?4:platform===3?3:language===0?2:1;
   if(!candidates[id]||score>candidates[id].score)candidates[id]={val,score}
  }
  const family=candidates[16]?.val||candidates[1]?.val,subfamily=candidates[17]?.val||candidates[2]?.val||'';
  if(!family)throw Error('Could not read the font family name.');
  const os=out['OS/2'];let min=os&&os.length>=6?u16(os,4):400;if(!weight(min))min=400;let max=min;
  const italic=!!((os&&os.length>=64&&u16(os,62)&1)||(out.head&&out.head.length>=46&&u16(out.head,44)&2)||/italic|oblique/i.test(subfamily));
  if(out.fvar){const b=out.fvar,start=u16(b,4),count=u16(b,8),stride=u16(b,10);if(count>64||stride<20)throw Error('Invalid variable font axis directory.');need(b,start,count*stride);for(let i=0;i<count;i++){const o=start+i*stride;if(tag(b,o)==='wght'){const lo=Math.ceil(fixed(b,o+4)),hi=Math.floor(fixed(b,o+12));if(!weight(lo)||!weight(hi)||lo>hi)throw Error('Unsupported variable weight range.');min=lo;max=hi}}}
  return {family,min,max,style:italic?'italic':'normal',format:woff?'woff':signature==='OTTO'?'otf':'ttf'}
 }
 function encode(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)}
 function decode(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
 async function read(file){
  if(!file.size||file.size>MAX_FILE)throw Error('Font file must be at most 750 KB.');
  const bytes=new Uint8Array(await file.arrayBuffer());const meta=await metadata(bytes);
  const digest=await crypto.subtle.digest('SHA-256',bytes),id=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
  const test=new FontFace('WPImportTest',bytes,{weight:meta.min===meta.max?String(meta.min):meta.min+' '+meta.max,style:meta.style});
  try{await test.load()}catch{throw Error('Browser rejected the font data.')}
  return {id,...meta,data:encode(bytes)}
 }
 function cleanFaces(raw){
  const out=[],seen=new Set();for(const f of Array.isArray(raw)?raw:[]){
   if(out.length>=MAX_FACES)break;
   if(!f||typeof f.id!=='string'||!/^[a-f0-9]{64}$/.test(f.id)||seen.has(f.id)||!familyName(f.family)||!weight(f.min)||!weight(f.max)||f.min>f.max||!['normal','italic'].includes(f.style)||!['ttf','otf','woff'].includes(f.format)||typeof f.data!=='string'||f.data.length>1000000||!f.data.length||f.data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(f.data))continue;
   if(total(out)+f.data.length>MAX_DATA)continue;seen.add(f.id);out.push({id:f.id,family:familyName(f.family),min:f.min,max:f.max,style:f.style,format:f.format,data:f.data})
  }return out
 }
 function families(state){
  const groups=new Map();for(const f of state.fonts||[]){const key=familyKey(f.family);if(!groups.has(key))groups.set(key,{key,name:f.family,alias:'WPFont_'+f.id,faces:[]});groups.get(key).faces.push(f)}
  return [...groups.values()]
 }
 function normalFamily(state,key){return families(state).find(g=>g.key===key&&g.faces.some(f=>f.style==='normal'))}
 function weights(g){
  if(!g)return [];const out=new Set();for(const f of g.faces.filter(f=>f.style==='normal')){out.add(f.min);out.add(f.max);for(let w=100;w<=900;w+=100)if(w>=f.min&&w<=f.max)out.add(w)}return [...out].sort((a,b)=>a-b)
 }
 const nearest=(values,w)=>values.reduce((best,v)=>Math.abs(v-w)<Math.abs(best-w)?v:best,values[0]);
 function cleanType(raw,state){
  const out={en:{},fa:{}};for(const l of langs)for(const r of roles){
   const source=raw?.[l],g=normalFamily(state,source?.[r+'Family']);if(g)out[l][r+'Family']=g.key;
   const w=source?.[r+'Weight'];if(weight(w)&&(!g||weights(g).includes(w)))out[l][r+'Weight']=w
  }return out
 }
 function merge(state,items){
  const old=state.fonts||[],ids=new Set(old.map(f=>f.id)),newFaces=[];
  for(const f of items){if(ids.has(f.id))continue;ids.add(f.id);newFaces.push(f)}
  if(old.length+newFaces.length>MAX_FACES||total([...old,...newFaces])>MAX_DATA)return -1;
  const validated=cleanFaces([...old,...newFaces]);if(validated.length!==old.length+newFaces.length)return -1;
  state.fonts=validated;return newFaces.length
 }
 function set(state,l,r,field,value){
  if(!langs.includes(l)||!roles.includes(r))return false;
  const t=state.typography[l];
  if(field==='family'){
   if(value&&!normalFamily(state,value))return false;
   if(value)t[r+'Family']=value;else delete t[r+'Family'];delete t[r+'Weight'];return true
  }
  if(field==='weight'){if(value===''){delete t[r+'Weight'];return true}const w=Number(value),g=normalFamily(state,t[r+'Family']);if(!weight(w)||g&&!weights(g).includes(w))return false;t[r+'Weight']=w;return true}return false
 }
 function removeFamily(state,key){for(const l of langs)for(const r of roles)if(state.typography[l][r+'Family']===key){delete state.typography[l][r+'Family'];delete state.typography[l][r+'Weight']}state.fonts=state.fonts.filter(f=>familyKey(f.family)!==key);state.typography=cleanType(state.typography,state)}
 function resolve(state,l,r,nativeFamily,nativeWeight){
  const t=state.typography?.[l]||{},g=normalFamily(state,t[r+'Family']),requested=t[r+'Weight']||Number(nativeWeight)||400;
  return {family:g?.alias||nativeFamily,group:g,weight:g?nearest(weights(g),requested):requested}
 }
 const cache=new WeakMap(),original=new WeakMap();
 function prepare(doc,groups){
  const wanted=new Map();for(const g of groups.filter(Boolean))for(const f of g.faces){const k=g.alias+':'+f.id;wanted.set(k,{g,f})}
  let entries=cache.get(doc);if(!entries){entries=new Map();cache.set(doc,entries)}
  for(const [k,item] of entries)if(!wanted.has(k)){if(item.face)doc.fonts.delete(item.face);entries.delete(k)}
  for(const [k,{g,f}] of wanted){if(entries.has(k))continue;let face,promise;
   try{face=new doc.defaultView.FontFace(g.alias,decode(f.data),{weight:f.min===f.max?String(f.min):f.min+' '+f.max,style:f.style});doc.fonts.add(face);promise=face.load().then(()=>true,()=>{doc.fonts.delete(face);return false})}catch{promise=Promise.resolve(false)}
   entries.set(k,{face,promise})
  }
  return Promise.all([...entries.values()].map(x=>x.promise)).then(results=>results.every(Boolean))
 }
 function apply(doc,state,lang){
  if(!doc?.body||!doc.fonts)return;
  const body=doc.body;let base=original.get(doc);
  if(!base){base={display:body.style.getPropertyValue('--sp-display'),body:body.style.getPropertyValue('--sp-body'),weight:body.style.getPropertyValue('--sp-weight'),letter:body.style.getPropertyValue('--sp-letter'),serial:0};original.set(doc,base)}
  const h=resolve(state,lang,'heading','',base.weight),b=resolve(state,lang,'body','',400),t=state.typography?.[lang]||{},suffix=lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif';
  body.style.setProperty('--sp-display',h.group?'"'+h.family+'", '+suffix:base.display);
  body.style.setProperty('--sp-body',b.group?'"'+b.family+'", '+suffix:base.body);
  body.style.setProperty('--sp-weight',h.group||t.headingWeight?String(h.weight):base.weight);
  body.style.setProperty('--sp-letter',h.group?'normal':base.letter);
  if(b.group||t.bodyWeight){body.dataset.wpBodyWeight='true';body.style.setProperty('--wp-body-weight',String(b.weight))}else{delete body.dataset.wpBodyWeight;body.style.removeProperty('--wp-body-weight')}
  const token=++base.serial;doc.documentElement.dataset.wpFontsReady=h.group||b.group?'loading':'true';
  prepare(doc,[h.group,b.group]).then(ok=>{if(token!==base.serial)return;doc.documentElement.dataset.wpFontsReady=ok?'true':'fallback';if(!ok){body.style.setProperty('--sp-display',base.display);body.style.setProperty('--sp-body',base.body);body.style.setProperty('--sp-weight',base.weight);body.style.setProperty('--sp-letter',base.letter);delete body.dataset.wpBodyWeight;body.style.removeProperty('--wp-body-weight')}})
 }
 return {metadata,read,cleanFaces,cleanType,families,normalFamily,weights,merge,set,removeFamily,resolve,prepare,apply,MAX_FILE,MAX_FACES,MAX_DATA};
})();