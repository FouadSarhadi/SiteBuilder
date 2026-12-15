'use strict';
const WPModel=(()=>{
  const KEY='web-palette-editor-v1';
  const clone=x=>JSON.parse(JSON.stringify(x));
  const artIds=['original','geometry','dashboard','diagram','chair','progress','searchConsole','brandSystem','responsiveStudy','materialStudy','processMap','photo'];
  // Stable semantic keys survive the composer's structural variants. Optional
  // slots are dormant when their compatible layout is not selected.
  const media={
    'home:art':{selector:'.hero-art',label:'Hero artwork'},
    'work:formaArt':{selector:'.feature-art',label:'Forma artwork'},
    'work:orbitArt':{selector:'article:has(> h3[data-copy="orbit"]) .small-art',label:'Orbit artwork'},
    'work:apertureArt':{selector:'article:has(> h3[data-copy="aperture"]) .small-art',label:'Aperture artwork'},
    'work:indexArt':{selector:'.case-preview .art',label:'Case index preview'},
    'studio:portraitArt':{selector:'.studio-layout > .composition-art',label:'Studio visual'},
    'approach:stageArt':{selector:'.stage-art',label:'Process illustration'},
    'approach:hubArt':{selector:'.process-hub',label:'Process diagram'},
    'insights:searchArt':{selector:'article:has(h3[data-copy="note1"]) .journal-art',label:'Search cover'},
    'insights:designArt':{selector:'article:has(h3[data-copy="note2"]) .journal-art',label:'Design cover'},
    'insights:strategyArt':{selector:'article:has(h3[data-copy="note3"]) .journal-art',label:'Strategy cover'},
    'services:seoArt':{selector:'.service:has(> h3[data-copy="seo"]) .composition-art',label:'Search evidence'},
    'services:webArt':{selector:'.service:has(> h3[data-copy="web"]) .composition-art',label:'Web evidence'},
    'services:strategyArt':{selector:'.service:has(> h3[data-copy="strategy"]) .composition-art',label:'Strategy evidence'}
  };
  const PHOTO_LIMIT=1200000;
  const validPhoto=v=>typeof v==='string'&&v.length<=350000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
  const isMedia=key=>Object.hasOwn(media,key);
  const photoFor=(s,key)=>key==='home:art'?s.photo:s.photos?.[key];
  function photoTotal(s,except=null){return (except==='home:art'?0:(s.photo?.length||0))+Object.entries(s.photos||{}).reduce((sum,[key,value])=>sum+(key===except?0:value.length),0)}
  function setPhoto(s,key,data){if(!isMedia(key)||!validPhoto(data)||photoTotal(s,key)+data.length>PHOTO_LIMIT)return false;if(key==='home:art')s.photo=data;else s.photos[key]=data;return true}
  const bucket=width=>width<=700?'mobile':'desktop';
  const boundedWidth=v=>Math.max(35,Math.min(100,Math.round(v)));
  function mediaWidth(s,key,viewport){const c=s.components[key]||{};return c.widths?.[bucket(viewport)]??c.width??100}
  function widthScope(s,key,viewport){const b=bucket(viewport);return Number.isFinite(s.components[key]?.widths?.[b])?b:'all'}
  function setWidth(s,key,value,scope){if(!isMedia(key)||!Number.isFinite(value))return;const c=component(s,key);if(scope==='all')c.width=boundedWidth(value);else if(['mobile','desktop'].includes(scope))(c.widths||(c.widths={}))[scope]=boundedWidth(value)}
  function clearWidth(s,key,scope){const c=s.components[key];if(!c)return;if(scope==='all')delete c.width;else if(c.widths){delete c.widths[scope];if(!Object.keys(c.widths).length)delete c.widths}}
  const spatialKeys=['home:heroTitle','home:heroBody','home:art','services:servicesTitle','services:servicesBody','work:workTitle','work:workBody','approach:processTitle','approach:processBody','pricing:pricingTitle','pricing:pricingBody','insights:insightsTitle','insights:insightsBody'];
  const frameOptions=key=>['home:heroTitle','home:heroBody'].includes(key)?[['native','Original copy container'],['hero-layout','Whole hero frame']]:key==='home:art'?[['native','Original hero frame'],['hero-copy','Hero copy container']]:[];
  const validOffset=(v,key)=>v&&typeof v==='object'&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&(v.mode===undefined?v.frame===undefined:v.mode==='absolute'&&['width','height','frameHeight','z'].every(k=>Number.isFinite(v[k]))&&(v.frame===undefined||frameOptions(key).some(([id])=>id===v.frame&&id!=='native')));
  const bounded=(v,min,max)=>Math.max(min,Math.min(max,Math.round(v)));
  const cleanOffset=v=>v.mode==='absolute'?{mode:'absolute',x:bounded(v.x,0,2000),y:bounded(v.y,0,2000),width:bounded(v.width,24,1600),height:bounded(v.height,24,1200),frameHeight:bounded(v.frameHeight,80,2000),z:bounded(v.z,0,9),...(v.frame?{frame:v.frame}:{})}:{x:bounded(v.x,-480,480),y:bounded(v.y,-480,480)};
  const canPosition=(s,key)=>spatialKeys.includes(key)&&(!key.startsWith('home:')||['split','centered','asymmetric'].includes(s.variants.home));
  function offset(s,key,width){return canPosition(s,key)?s.components[key]?.offsets?.[bucket(width)]||null:null}
  function setOffset(s,key,scope,value){if(!canPosition(s,key)||!['desktop','mobile'].includes(scope)||!validOffset(value,key))return false;const c=component(s,key);(c.offsets||(c.offsets={}))[scope]=cleanOffset(value);return true}
  function clearOffset(s,key,scope){const c=s.components[key];if(!c?.offsets)return;delete c.offsets[scope];if(!Object.keys(c.offsets).length)delete c.offsets}
  const canSize=(s,key)=>isMedia(key)&&!(key==='home:art'&&['immersive','manifesto'].includes(s.variants.home));
  // Explicit compatible containers: only these direct-child flows are movable/insertable.
  const groups={
    'home:copy':{selector:'.hero-copy',label:'Hero copy',kind:'copy'},
    'home:actions':{selector:'.hero-copy .actions',label:'Hero actions',kind:'actions'},
    'services:head':{selector:'.section-head',label:'Section introduction',kind:'copy'},
    'work:head':{selector:'.section-head',label:'Section introduction',kind:'copy'},
    'approach:head':{selector:'.section-head',label:'Section introduction',kind:'copy'},
    'pricing:head':{selector:'.section-head',label:'Section introduction',kind:'copy'},
    'insights:head':{selector:'.section-head',label:'Section introduction',kind:'copy'},
    'studio:copy':{selector:'.studio-layout > div:not(.art):not(.principles)',label:'Studio copy',kind:'copy'},
    'contact:copy':{selector:'.contact-layout > div:first-child',label:'Contact copy',kind:'copy'}
  };
  // Group layout overrides are field-level: native recipe -> all -> active breakpoint.
  // Enum-only values keep persisted data out of arbitrary CSS.
  const layoutFields={
    mode:['stack','row','grid'],
    gap:['0','4','8','12','16','24','32','48','64'],
    padding:['0','4','8','12','16','24','32'],
    align:['start','center','end','stretch'],
    justify:['start','center','end','space-between'],
    columns:['1','2','3'],
    textAlign:['start','center','end'],
    maxWidth:['50','60','75','85','100']
  };
  const layoutScopes=['all','desktop','mobile'];
  const radiusKeys=['control','field','card','dialog','chip','media','icon'];
  const validRadius=v=>typeof v==='string'&&/^\d+$/.test(v)&&(+v<=64||+v===9999);
  function setRadius(s,key,value){if(!radiusKeys.includes(key))return false;if(value===''){delete s.radii[key];return true}if(!validRadius(value))return false;s.radii[key]=String(+value);return true}
  const isGroup=id=>Object.hasOwn(groups,id);
  function cleanLayout(value){
    const out={};for(const [field,allowed] of Object.entries(layoutFields))if(allowed.includes(value?.[field]))out[field]=value[field];return out
  }
  function groupLayout(s,id,viewport){
    const scopes=s.groupLayouts?.[id]||{};return {...cleanLayout(scopes.all),...cleanLayout(scopes[bucket(viewport)])}
  }
  function groupLayoutOwn(s,id,scope){return cleanLayout(s.groupLayouts?.[id]?.[scope])}
  function setGroupLayout(s,id,scope,field,value){
    if(!isGroup(id)||!layoutScopes.includes(scope)||!Object.hasOwn(layoutFields,field))return false;
    if(value!==''&&!layoutFields[field].includes(value))return false;
    if(value===''){
      const existing=s.groupLayouts?.[id]?.[scope];if(!existing)return false;delete existing[field];if(!Object.keys(existing).length)delete s.groupLayouts[id][scope];if(!Object.keys(s.groupLayouts[id]).length)delete s.groupLayouts[id];return true
    }
    const group=(s.groupLayouts||(s.groupLayouts={}))[id]||((s.groupLayouts[id])={});
    (group[scope]||(group[scope]={}))[field]=value;return true
  }
  function clearGroupLayout(s,id,scope=null){
    if(!isGroup(id)||!s.groupLayouts?.[id])return;
    if(scope===null){delete s.groupLayouts[id];return}
    if(!layoutScopes.includes(scope))return;delete s.groupLayouts[id][scope];if(!Object.keys(s.groupLayouts[id]).length)delete s.groupLayouts[id]
  }
  const keyOK=k=>typeof k==='string'&&/^[a-z]+:[A-Za-z0-9]+$/.test(k);
  const localLink=h=>typeof h==='string'&&/^#(?:home|services|work|studio|approach|pricing|insights|contact)$/.test(h)?h:'#contact';
  const insertKinds={copy:['p','h2'],actions:['a']};
  const templateText={p:{en:'Add your supporting text here.',fa:'متن توضیحی خود را اینجا اضافه کنید.'},h2:{en:'New heading',fa:'عنوان جدید'},a:{en:'Learn more',fa:'اطلاعات بیشتر'}};
  const MAX_PALETTES=100;
  const normalizeHex=v=>{if(typeof v!=='string')return null;let x=v.trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(x))x=x.split('').map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(x)?'#'+x.toUpperCase():null};
  function paletteData(raw){
    if(!raw||typeof raw.name!=='string'||!raw.name.trim()||raw.name.trim().length>80||typeof raw.family!=='string'||!raw.family.trim()||raw.family.trim().length>40||!Array.isArray(raw.colors)||raw.colors.length!==5)return null;
    const colors=raw.colors.map(normalizeHex);if(colors.some(x=>!x))return null;
    return {name:raw.name.trim(),family:raw.family.trim(),colors}
  }
  const paletteId=id=>typeof id==='string'&&/^custom-[a-f0-9]{32}$/.test(id);
  function paletteList(s){return [...PRESETS,...(s.customPalettes||[])]}
  function selectedPalette(s){return paletteList(s).find(p=>p.id===s.design.palette)||PRESETS[0]}
  function paletteOptions(s){return paletteList(s).map(p=>[p.id,p.name])}
  function savePalette(s,id,data,baseline=data){
    const p=paletteData(data),original=paletteData(baseline);if(!p||!original)return null;
    const list=s.customPalettes,existing=list.find(x=>x.id===id);
    if(existing){Object.assign(existing,p);s.design.palette=id;return id}
    if(id||list.length>=MAX_PALETTES)return null;
    id='custom-'+crypto.randomUUID().replace(/-/g,'');list.push({id,...p,collection:'Custom',baseline:original});s.design.palette=id;return id
  }
  function removePalette(s,id){s.customPalettes=s.customPalettes.filter(p=>p.id!==id);if(s.design.palette===id)s.design.palette=PRESETS[0].id}
  function parsePalettes(text){
    if(typeof text!=='string'||text.length>500000)throw Error('Palette file is too large (500 KB limit).');
    let raw;try{raw=JSON.parse(text)}catch{throw Error('Wrong JSON format: invalid JSON.')}
    const arr=Array.isArray(raw)?raw:raw?.palettes;
    if(!Array.isArray(arr)||arr.length>MAX_PALETTES||!arr.every(p=>paletteData(p)))throw Error('Wrong JSON format: expected up to 100 palettes with name, family and five HEX colors.');
    return arr.map(p=>{const data=paletteData(p);return {...data,baseline:paletteData(p.baseline)||data}})
  }
  function importPalettes(s,items){
    const list=s.customPalettes,keys=new Set(list.map(p=>JSON.stringify([p.name,p.family,p.colors])));
    const fresh=[];for(const p of items){const key=JSON.stringify([p.name,p.family,p.colors]);if(keys.has(key))continue;keys.add(key);fresh.push(p)}
    if(list.length+fresh.length>MAX_PALETTES)return -1;
    const chosen=s.design.palette;for(const p of fresh)savePalette(s,null,p,p.baseline);s.design.palette=chosen;return fresh.length
  }
  function create(catalog,styleDefaults){
    return {schema:1,variants:clone(catalog.presets[0].choices),order:catalog.sections.filter(s=>!['header','footer'].includes(s.id)).map(s=>s.id),removed:[],design:{...styleDefaults},text:{en:{},fa:{}},components:{},photo:null,photos:{},instances:{},groupOrder:{},groupLayouts:{},radii:{},customPalettes:[],fonts:[],typography:{en:{},fa:{}},identity:null};
  }
  function sanitize(raw,base,catalog,options){
    const s=clone(base);if(!raw||raw.schema!==1)return s;
    for(const region of catalog.sections)if(region.variants.some(v=>v.id===raw.variants?.[region.id]))s.variants[region.id]=raw.variants[region.id];
    if(Array.isArray(raw.order)&&raw.order.length===s.order.length&&new Set(raw.order).size===s.order.length&&raw.order.every(id=>s.order.includes(id)))s.order=[...raw.order];
    if(Array.isArray(raw.removed))s.removed=[...new Set(raw.removed.filter(id=>s.order.includes(id)))];
    const seen=new Set();for(const p of (Array.isArray(raw.customPalettes)?raw.customPalettes:[]).slice(0,MAX_PALETTES)){
      const data=paletteData(p);if(!data||!paletteId(p.id)||seen.has(p.id))continue;seen.add(p.id);s.customPalettes.push({id:p.id,...data,collection:'Custom',baseline:paletteData(p.baseline)||data})
    }
    for(const [key,items] of Object.entries(options))if((key==='palette'?paletteOptions(s):items).some(([v])=>v===raw.design?.[key]))s.design[key]=raw.design[key];
    for(const lang of ['en','fa'])for(const [key,value] of Object.entries(raw.text?.[lang]||{}))if(/^[a-z]+:[A-Za-z0-9]+$/.test(key)&&typeof value==='string'&&value.length<=1500)s.text[lang][key]=value;
    for(const [key,value] of Object.entries(raw.components||{})){
      if(!/^[a-z]+:[A-Za-z0-9]+$/.test(key)||!value||typeof value!=='object')continue;
      const out={};if(value.removed===true)out.removed=true;
      if(isMedia(key)){
        if(artIds.includes(value.asset))out.asset=value.asset;
        if(Number.isFinite(value.width))out.width=boundedWidth(value.width);
        const widths={};for(const b of ['mobile','desktop'])if(Number.isFinite(value.widths?.[b]))widths[b]=boundedWidth(value.widths[b]);if(Object.keys(widths).length)out.widths=widths;
        if(value.alt&&typeof value.alt==='object'){const alt={};for(const l of ['en','fa'])if(typeof value.alt[l]==='string')alt[l]=value.alt[l].slice(0,180);if(Object.keys(alt).length)out.alt=alt}
      }
      if(spatialKeys.includes(key)){const offsets={};for(const b of ['desktop','mobile'])if(validOffset(value.offsets?.[b],key))offsets[b]=cleanOffset(value.offsets[b]);if(Object.keys(offsets).length)out.offsets=offsets}
      s.components[key]=out;
    }
    if(validPhoto(raw.photo))setPhoto(s,'home:art',raw.photo);
    for(const [key,data] of Object.entries(raw.photos||{}))if(key!=='home:art')setPhoto(s,key,data);
    for(const key of Object.keys(media))if(!photoFor(s,key)&&s.components[key]?.asset==='photo')delete s.components[key].asset;
    // Optional additive fields retain compatibility with existing schema-1 drafts.
    for(const [key,value] of Object.entries(raw.instances||{}).slice(0,40)){
      if(!keyOK(key)||!/:item[a-f0-9]{32}$/.test(key)||!value||!Object.hasOwn(groups,value.group)||!key.startsWith(value.group.split(':')[0]+':'))continue;
      if(!insertKinds[groups[value.group].kind].includes(value.kind))continue;
      const item={group:value.group,kind:value.kind};
      if(keyOK(value.source)&&value.source.startsWith(key.split(':')[0]+':')&&!/:item[a-f0-9]{32}$/.test(value.source))item.source=value.source;
      if(item.kind==='a')item.href=localLink(value.href);
      s.instances[key]=item;
    }
    for(const [group,keys] of Object.entries(raw.groupOrder||{})){
      if(!Object.hasOwn(groups,group)||!Array.isArray(keys))continue;
      const region=group.split(':')[0]+':';
      s.groupOrder[group]=[...new Set(keys.filter(k=>keyOK(k)&&k.startsWith(region)&&(!/:item[a-f0-9]{32}$/.test(k)||s.instances[k]?.group===group)))].slice(0,80);
    }
    for(const id of Object.keys(groups)){
      for(const scope of layoutScopes){
        const valid=cleanLayout(raw.groupLayouts?.[id]?.[scope]);if(!Object.keys(valid).length)continue;
        (s.groupLayouts[id]||(s.groupLayouts[id]={}))[scope]=valid
      }
    }
    s.identity=WPIdentity.clean(raw.identity);
    s.fonts=WPFonts.cleanFaces(raw.fonts);s.typography=WPFonts.cleanType(raw.typography,s);
    for(const key of radiusKeys)if(validRadius(raw.radii?.[key]))setRadius(s,key,raw.radii[key]);
    return s;
  }
  function load(base,catalog,options){try{return sanitize(JSON.parse(localStorage.getItem(KEY)),base,catalog,options)}catch{return clone(base)}}
  function persist(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
  function move(s,from,to,after=false){if(from===to||!s.order.includes(from)||!s.order.includes(to))return;const order=s.order.filter(id=>id!==from);order.splice(order.indexOf(to)+(after?1:0),0,from);s.order=order}
  function ordered(s,group,keys){
    const unique=[...new Set(keys)],available=new Set(unique);
    const order=(s.groupOrder[group]||[]).filter(k=>available.has(k));
    return [...order,...unique.filter(k=>!order.includes(k))];
  }
  function moveItem(s,group,keys,from,to,after=false){
    if(!Object.hasOwn(groups,group)||from===to||!keys.includes(from)||!keys.includes(to))return;
    const order=ordered(s,group,keys).filter(k=>k!==from);order.splice(order.indexOf(to)+(after?1:0),0,from);s.groupOrder[group]=order;
  }
  function insert(s,group,kind,keys,after=null,source=null,href=null,texts={},before=false){
    if(!Object.hasOwn(groups,group)||!insertKinds[groups[group].kind].includes(kind)||Object.keys(s.instances).length>=40)return null;
    const key=group.split(':')[0]+':item'+crypto.randomUUID().replace(/-/g,'');
    const item={group,kind};if(source&&keyOK(source)&&!/:item[a-f0-9]{32}$/.test(source))item.source=source;
    if(kind==='a')item.href=localLink(href);s.instances[key]=item;
    for(const lang of ['en','fa'])if(typeof texts[lang]==='string')s.text[lang][key]=texts[lang].slice(0,1500);
    const order=ordered(s,group,keys);const pos=after&&order.includes(after)?order.indexOf(after)+(before?0:1):order.length;order.splice(pos,0,key);s.groupOrder[group]=order;return key;
  }
  function component(s,key){return s.components[key]||(s.components[key]={})}
  function history(initial,onChange){
    let current=clone(initial),undo=[],redo=[];
    return {get state(){return current},get canUndo(){return undo.length>0},get canRedo(){return redo.length>0},
      change(label,edit,reload=false){const next=clone(current);edit(next);if(JSON.stringify(next)===JSON.stringify(current))return false;undo.push({state:current,label,reload});if(undo.length>60)undo.shift();redo=[];current=next;onChange(label,reload);return true},
      undo(){if(!undo.length)return;const last=undo.pop();redo.push({state:current,label:last.label,reload:last.reload});current=last.state;onChange('Undid '+last.label,last.reload)},
      redo(){if(!redo.length)return;const next=redo.pop();undo.push({state:current,label:next.label,reload:next.reload});current=next.state;onChange('Redid '+next.label,next.reload)}
    }
  }
  return {create,sanitize,load,persist,move,component,history,clone,artIds,groups,insertKinds,templateText,ordered,moveItem,insert,localLink,media,isMedia,photoFor,photoTotal,setPhoto,PHOTO_LIMIT,bucket,mediaWidth,widthScope,setWidth,clearWidth,canSize,canPosition,frameOptions,offset,setOffset,clearOffset,layoutFields,layoutScopes,isGroup,groupLayout,groupLayoutOwn,setGroupLayout,clearGroupLayout,radiusKeys,validRadius,setRadius,MAX_PALETTES,normalizeHex,paletteData,paletteList,selectedPalette,paletteOptions,savePalette,removePalette,parsePalettes,importPalettes};
})();