'use strict';
// Deliberately read-only adapter for legacy JSON. Never reads/writes legacy storage.
const WPLegacyMigration=(()=>{
 const LIMIT=16*1024*1024,MAX_BYTES=24*1024*1024;
 const plain=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
 const entries=(v,max=2000)=>{if(v===undefined||v===null)return [];if(!plain(v)||Object.keys(v).length>max)throw Error("Invalid or oversized legacy settings map");return Object.entries(v)};
 const safeName=v=>typeof v==="string"&&v.trim()?v.trim().slice(0,80):"Legacy draft";
 const hex=v=>typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v);
 const photo=v=>typeof v==="string"&&v.length<=350000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
 const componentKey=k=>/^[a-z]+:[A-Za-z0-9]+$/.test(k);
 function parse(text){
  if(typeof text!=="string"||text.length>LIMIT)throw Error("Legacy backup exceeds its size limit");
  let raw;try{raw=JSON.parse(text)}catch{throw Error("Invalid JSON backup")}
  if(!plain(raw))throw Error("Expected a legacy JSON object");
  if(raw.schema===1)return [{name:"Legacy draft",draft:raw}];
  if(raw.format!=="web-palette-project"||raw.version!==1||!plain(raw.project)||raw.project.draft?.schema!==1||!Array.isArray(raw.project.concepts)||raw.project.concepts.length>10)throw Error("Expected a schema-1 draft or web-palette-project v1 backup");
  const p=raw.project,out=[{name:safeName(p.name)+" — active draft",draft:p.draft}];
  for(const c of p.concepts){if(!plain(c)||c.draft?.schema!==1)throw Error("Invalid saved concept");out.push({name:safeName(c.name)+" — concept",draft:c.draft})}
  return out
 }
 function convert(raw,locale="en",label="Legacy draft"){
  if(!plain(raw)||raw.schema!==1||!["en","fa"].includes(locale))throw Error("Invalid legacy draft or language");
  const report={source:safeName(label),locale,migrated:[],unmapped:[],notes:["Conversion creates an independent native scene, not a pixel-identical legacy rendering.","Only the selected language and selected draft/concept are converted. The original backup is not modified."]};
  const ok=(k,msg)=>report.migrated.push({key:k,detail:msg}),warn=(k,msg)=>report.unmapped.push({key:k,detail:msg});
  const catalog=WPTemplateData.sections,known=catalog.map(s=>s.id),body=known.filter(k=>k!=="header"&&k!=="footer");
  const choices={...WPTemplateData.presets[0].choices};
  for(const [key,value] of entries(raw.variants,50)){if(WPTemplates.supported[key]?.includes(value)){choices[key]=value;ok("variants."+key,value)}else warn("variants."+key,"Unknown variant; baseline retained")}
  let order=body.slice();if(raw.order!==undefined){if(!Array.isArray(raw.order)||raw.order.length!==body.length||new Set(raw.order).size!==body.length||!raw.order.every(k=>body.includes(k)))throw Error("Invalid legacy section order");order=raw.order.slice();ok("order","Section order preserved")}
  const removed=new Set();if(raw.removed!==undefined){if(!Array.isArray(raw.removed)||raw.removed.length>body.length||!raw.removed.every(k=>body.includes(k)))throw Error("Invalid removed sections");for(const k of raw.removed){removed.add(k);ok("removed."+k,"Section omitted")}}
  const settings=raw.design===undefined?{}:raw.design;if(!plain(settings))throw Error("Invalid legacy design settings");
  let design=null;
  const paletteId=settings.palette||"product-ember",theme=settings.theme==="dark"?"dark":"light",mode=settings.mode==="mono"?"mono":"full",tone=["quiet","balanced","bold"].includes(settings.tone)?settings.tone:"balanced";
  if(typeof settings.theme==="string"&&!["light","dark"].includes(settings.theme))warn("design.theme","Unknown theme; light used");
  if(settings.mode!==undefined&&!["full","mono"].includes(settings.mode))warn("design.mode","Unsupported color mode; full used");
  if(settings.tone!==undefined&&!["quiet","balanced","bold"].includes(settings.tone))warn("design.tone","Unsupported tone; balanced used");
  let p=WPBuilderDesign.catalog?.palettes.find(v=>v.id===paletteId);
  if(raw.customPalettes!==undefined&&(!Array.isArray(raw.customPalettes)||raw.customPalettes.length>100))throw Error("Invalid custom palettes");
  const nativePalettes=[],paletteIds=new Set();for(const candidate of raw.customPalettes||[]){const value=plain(candidate)?{id:candidate.id,name:candidate.name,colors:Array.isArray(candidate.colors)?candidate.colors.map(v=>typeof v==="string"?v.toUpperCase():v):candidate.colors}:null;if(!WPScene.validPalette(value)||paletteIds.has(value.id)||nativePalettes.length>=30){warn("customPalettes","Invalid, duplicate or over-limit custom palette omitted");continue}nativePalettes.push(value);paletteIds.add(value.id);ok("customPalettes."+value.id,"Imported custom color palette; legacy family/baseline metadata not migrated")}
  if(!p&&typeof paletteId==="string"&&/^custom-[a-f0-9]{32}$/.test(paletteId)){
   const custom=nativePalettes.find(v=>v.id===paletteId);
   if(custom&&Array.isArray(custom.colors)&&custom.colors.length===5&&custom.colors.every(hex))p={id:custom.id,colors:custom.colors.slice()}
  }
  if(p){design=WPBuilderDesign.projectFrom(p,theme,mode,tone);ok("design.palette","Resolved "+paletteId+" / "+theme+" / "+mode+" / "+tone);if(paletteId.startsWith("custom-"))report.notes.push("Selected custom palette and resolved tokens are preserved; legacy palette family and baseline metadata are not migrated.")}
  else warn("design.palette","Palette unavailable; native fallback colors retained");
  for(const [key,value] of entries(settings,40))if(!["palette","theme","mode","tone"].includes(key)&&value!==null&&value!=="")warn("design."+key,"Legacy style/typography setting requires review");
  const mapping={};let d=WPTemplates.build(choices,locale,design,mapping);d.title=safeName(label).slice(0,100);if(nativePalettes.length)d.customPalettes=nativePalettes;
  const ref=id=>WPScene.find(d.root,id);
  const regionFor=key=>mapping.targets[key.split(":")[0]];
  const visit=(n,fn)=>{if(!n)return;fn(n);n.children.forEach(c=>visit(c,fn))};
  const findText=key=>{const out=[],name=key.split(":")[1];visit(ref(regionFor(key)),n=>{if(n.name===name&&(["heading","text","link","button"].includes(n.kind)||n.kind==="accordion"))out.push(n.id)});return out};
  const groupFor=k=>mapping.groups[k]||null,customIds={};
  // Legacy inserted nodes have an explicit group, type and local anchor.
  for(const [key,item] of entries(raw.instances,40)){
   if(!componentKey(key)||!plain(item)||!groupFor(item.group)||!["p","h2","a"].includes(item.kind)||!key.startsWith(item.group.split(":")[0]+":")){warn("instances."+key,"No compatible editable group or type");continue}
   if(removed.has(key.split(":")[0])){warn("instances."+key,"Section is removed");continue}
   const parent=groupFor(item.group),id="n"+d.nextId;d=WPScene.command(d,{op:"add",parent,kind:item.kind==="p"?"text":item.kind==="h2"?"heading":"link"});
   const n=ref(id);n.name=key.split(":")[1];n.layout.width=item.kind==="a"?"fit":null;if(item.kind==="h2")n.tag="h2";
   if(item.kind==="a"){const target=typeof item.href==="string"?mapping.targets[item.href.slice(1)]:null;n.href=target?"#"+target:"#page";if(!target)warn("instances."+key+".href","Link target unavailable; page top used")}
   if(typeof item.source==="string"){const original=ref(findText(item.source)[0]);if(original&&original.kind!=="accordion")n.text=original.text}
   if(locale==="fa"&&!item.source)n.text=item.kind==="a"?"اطلاعات بیشتر":item.kind==="h2"?"عنوان جدید":"متن توضیحی خود را اینجا اضافه کنید.";
   customIds[key]=id;ok("instances."+key,"Inserted editable "+item.kind);
  }
  const translations=plain(raw.text)?raw.text:{};if(raw.text!==undefined&&!plain(raw.text))throw Error("Invalid legacy text map");
  for(const [key,value] of entries(translations[locale])){
   if(!componentKey(key)||typeof value!=="string"||value.length>1500){warn("text."+key,"Invalid text override");continue}
   if(removed.has(key.split(":")[0])){warn("text."+key,"Section is removed");continue}
   const ids=customIds[key]?[customIds[key]]:findText(key);
   let count=0;for(const id of ids){const n=ref(id);if(n.kind==="accordion"){if(value.trim()&&value.length<=160){n.disclosure.label=value;count++}}else{n.text=value;count++}}
   if(count)ok("text."+key,"Applied to "+count+" editable object(s)");else warn("text."+key,"No matching object in selected variant or label exceeds supported length")
  }
  const other=entries(translations[locale==="en"?"fa":"en"]).length;if(other)warn("text.otherLanguage",other+" override(s) in the other language; convert separately");
  const mediaKeys=new Set([...Object.keys(mapping.media),...Object.keys(plain(raw.photos)?raw.photos:{})]);if(raw.photo)mediaKeys.add("home:art");
  const components=Object.fromEntries(entries(raw.components));
  for(const key of Object.keys(components))if(components[key]?.asset!==undefined||components[key]?.alt!==undefined)mediaKeys.add(key);
  for(const key of mediaKeys){
   const ids=mapping.media[key]||[],component=plain(components[key])?components[key]:{},value=key==="home:art"?raw.photo:raw.photos?.[key],active=component.asset;
   if(!ids.length||removed.has(key.split(":")[0])){if(value||active||component.alt)warn("media."+key,"No active matching media slot in selected variant");continue}
   if(active==="photo"||(!active&&value)){
    if(photo(value)){for(const id of ids){const n=ref(id);delete n.art;n.src=value}ok("media."+key,"Embedded local raster image")}else warn("media."+key,"Unsupported or missing photo; built-in art retained")
   }else if(active&&active!=="original"){if(own(WPTemplateAssets,active)){for(const id of ids){const n=ref(id);n.art=active;n.src="";n.alt=WPTemplateAssets[active].label[locale==="fa"?1:0]}ok("media."+key,"Mapped built-in artwork")}else warn("media."+key,"Legacy asset is not in the native artwork library")}
   if(typeof component.alt?.[locale]==="string"){for(const id of ids)ref(id).alt=component.alt[locale].slice(0,180);ok("media."+key+".alt","Alternative text preserved")}
   if(value&&active&&active!=="photo")warn("media."+key+".photo","Inactive photo retained only in original backup")
  }
  if(raw.photos!==undefined&&!plain(raw.photos))throw Error("Invalid legacy photo map");
  for(const [key,value] of Object.entries(components)){
   if(!plain(value)){warn("components."+key,"Invalid component override");continue}
   if(value.removed===true){const ids=customIds[key]?[customIds[key]]:mapping.media[key]||findText(key);if(!ids.length||removed.has(key.split(":")[0]))warn("components."+key+".removed","No active matching object");else{let n=0;for(const id of ids){const f=WPScene.locate(d.root,id);if(f){f.parent.children.splice(f.index,1);n++}}if(n)ok("components."+key+".removed","Removed "+n+" object(s)")}}
   for(const field of Object.keys(value))if(!["removed","asset","alt"].includes(field))warn("components."+key+"."+field,"Legacy percentage width or spatial override needs a manual mapping")
  }
  for(const [key,scopes] of entries(raw.groupLayouts,50)){
   const n=ref(groupFor(key));if(!n||!plain(scopes)||removed.has(key.split(":")[0])){warn("groupLayouts."+key,"No active compatible container");continue}
   const allowed={mode:["stack","row","grid"],align:["start","center","end","stretch"],justify:["start","center","end","space-between"],columns:["1","2","3"],gap:["0","4","8","12","16","24","32","48","64"],padding:["0","4","8","12","16","24","32"]};
   const base={},mobile={},before=WPScene.effectiveLayout(n,"mobile");
   for(const [scope,patch] of entries(scopes,3)){if(!["all","desktop","mobile"].includes(scope)||!plain(patch)){warn("groupLayouts."+key+"."+scope,"Unsupported scope");continue}
    for(const [field,v] of entries(patch,12)){if(allowed[field]?.includes(v)){const value=["columns","gap","padding"].includes(field)?Number(v):v;if(scope==="all"){base[field]=value;mobile[field]=value}else if(scope==="desktop"){base[field]=value;if(!own(mobile,field))mobile[field]=before[field]}else mobile[field]=value;ok("groupLayouts."+key+"."+scope+"."+field,"Mapped layout")}
     else if(field==="textAlign"&&scope==="all"&&["start","center","end"].includes(v)){n.style.textAlign=v;ok("groupLayouts."+key+"."+field,"Mapped alignment")}
     else warn("groupLayouts."+key+"."+scope+"."+field,"Responsive text alignment or percentage width not supported")}
   }
   Object.assign(n.layout,base);if(Object.keys(mobile).length)n.layout.mobile={...(n.layout.mobile||{}),...mobile}
  }
  for(const [key,order] of entries(raw.groupOrder,50)){
   const n=ref(groupFor(key));if(!n||!Array.isArray(order)||order.length>80||removed.has(key.split(":")[0])){warn("groupOrder."+key,"No active compatible group");continue}
   const ordered=[];for(const k of order){if(typeof k!=="string"||!componentKey(k))continue;const id=customIds[k],c=n.children.find(c=>c.id===id||c.name===k.split(":")[1]);if(c&&!ordered.includes(c))ordered.push(c);else warn("groupOrder."+key+"."+k,"No matching direct child")}
   n.children=[...ordered,...n.children.filter(c=>!ordered.includes(c))];if(ordered.length)ok("groupOrder."+key,"Mapped "+ordered.length+" ordered children")
  }
  // Section omission is last, so legacy references cannot accidentally hit another region.
  d.root.children=["header",...order.filter(k=>!removed.has(k)),"footer"].map(k=>ref(mapping.targets[k]));
  const remaining=new Set();visit(d.root,n=>remaining.add(n.id));let redirected=0;visit(d.root,n=>{if(n.href&&!remaining.has(n.href.slice(1))){n.href="#page";redirected++}});if(redirected)warn("navigation",redirected+" link(s) to removed sections redirected to page top");
  if(plain(raw.identity)){const id={first:raw.identity.first,second:raw.identity.second,mark:raw.identity.mark,logo:raw.identity.logo||""};if(WPScene.validIdentity(id)){d.identity=id;ok("identity","Brand identity saved as an insertable asset; existing wordmarks not automatically replaced")}else warn("identity","Unsupported identity asset")}
  // Import only bounded, schema-valid font records. The browser remains the binary decoder.
  const faces=[];if(raw.fonts!==undefined&&!Array.isArray(raw.fonts))warn("fonts","Invalid font catalogue");
  for(const f of Array.isArray(raw.fonts)?raw.fonts.slice(0,18):[]){if(!WPScene.validFace(f)||!WPScene.validFonts([...faces,f])){warn("fonts","Invalid, duplicate or over-budget font face omitted");continue}faces.push(JSON.parse(JSON.stringify(f)));ok("fonts."+f.id,"Embedded "+f.family)}
  if(Array.isArray(raw.fonts)&&raw.fonts.length>18)warn("fonts","Source catalogue exceeds legacy face limit");
  if(faces.length)d.fonts=faces;
  const familyKey=v=>typeof v==="string"?v.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase():"";
  const types=plain(raw.typography)?raw.typography[locale]:null;
  if(plain(types)){const mapped={};for(const role of ["heading","body"]){const family=types[role+"Family"],weight=types[role+"Weight"];if(family){const choices=faces.filter(f=>familyKey(f.family)===familyKey(family)&&f.style==="normal");const distance=f=>Math.max(f.min-(weight||400),(weight||400)-f.max,0);choices.sort((a,b)=>distance(a)-distance(b));if(choices.length){mapped[role]="font-"+choices[0].id;ok("typography."+role,"Mapped "+choices[0].family+" to nearest available normal face")}else warn("typography."+role,"Selected font missing from migrated library")}
  if(Number.isInteger(weight)&&weight>=1&&weight<=1000){mapped[role+"Weight"]=weight;ok("typography."+role+"Weight","Preserved requested role weight")}else if(weight!==undefined)warn("typography."+role+"Weight","Unsupported weight")}
  if(Object.keys(mapped).length)d.typography=mapped;
  // Native templates carry explicit heading weights; replace those defaults only when the legacy role supplies one.
  if(mapped.headingWeight)visit(d.root,n=>{if(n.kind==="heading")n.style.fontWeight=mapped.headingWeight});
  }else if(types!==undefined&&types!==null)warn("typography","Invalid locale typography");
  if(plain(raw.typography)&&plain(raw.typography[locale==="en"?"fa":"en"])&&Object.keys(raw.typography[locale==="en"?"fa":"en"]).length)warn("typography.otherLanguage","Convert the other language separately");
  for(const field of ["radii"]){const v=raw[field];if(v&&(Array.isArray(v)?v.length:plain(v)?Object.values(v).some(x=>plain(x)?Object.keys(x).length:x!==null&&x!==""):true))warn(field,"Legacy settings or assets remain in the original backup; native migration not yet implemented")}
  const knownFields=new Set(["schema","variants","order","removed","design","text","components","photo","photos","instances","groupOrder","groupLayouts","radii","customPalettes","fonts","typography","identity"]);for(const k of Object.keys(raw))if(!knownFields.has(k))warn(k,"Unrecognized legacy field");
  // Keep the content and report omitted fonts instead of failing conversion for an otherwise valid large draft.
  while(d.fonts?.length&&JSON.stringify(d).length>WPSceneStorage.LIMIT){const omitted=d.fonts.pop();warn("fonts."+omitted.id,"Omitted to fit native scene budget");const i=report.migrated.findIndex(x=>x.key==="fonts."+omitted.id);if(i>=0)report.migrated.splice(i,1);if(d.typography)for(const role of ["heading","body"])if(d.typography[role]==="font-"+omitted.id){delete d.typography[role];warn("typography."+role,"Selected face omitted by scene budget; fallback used")}}
  if(d.fonts&&!d.fonts.length)delete d.fonts;WPScene.validate(d);if(JSON.stringify(d).length>WPSceneStorage.LIMIT)throw Error("Converted scene exceeds local scene budget; simplify the source first");
  return {doc:d,report}
 }
 return {LIMIT,MAX_BYTES,parse,convert}
})();