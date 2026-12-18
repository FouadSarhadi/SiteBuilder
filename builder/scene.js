'use strict';
// Isolated P11a scene/renderer spike. No legacy storage or DOM source-of-truth.
const WPScene=(function createSceneEngine(){
 const FORMAT="web-palette-scene",VERSION=1,MAX_NODES=500,MAX_DEPTH=16;
 const registry=Object.freeze({
  page:{tags:["main"],container:true},
  section:{tags:["section","header","footer","article","aside","div"],container:true},
  box:{tags:["div","article","aside"],container:true},
  group:{tags:["div"],container:true},
  card:{tags:["article","div","section"],container:true},
  navbar:{tags:["nav"],container:true},
  accordion:{tags:["details"],container:true},
  tabs:{tags:["div","section"],container:true},
  tabpanel:{tags:["div","section"],container:true},
  carousel:{tags:["section","div"],container:true},
  slide:{tags:["div","article"],container:true},
  gallery:{tags:["section","div"],container:true},
  heading:{tags:["h1","h2","h3","h4","h5","h6"],container:false},
  text:{tags:["p","span"],container:false},
  link:{tags:["a"],container:false},
  button:{tags:["a"],container:false},
  image:{tags:["img"],container:false},
  table:{tags:["table"],container:false},
  form:{tags:["form"],container:false}
 });
 const recipes=Object.freeze({plain:"Plain",glass:"Glass",clay:"Clay",neobrutal:"Neo-brutal",soft:"Soft relief"});
 const compositeKinds=["card","navbar","accordion","tabs","carousel","gallery"];
 const panelGroup=k=>k==="tabs"||k==="carousel";
 const panelKind=k=>k==="tabpanel"||k==="slide";
 const navigates=k=>k==="link"||k==="button";
 const formTypes=["text","email","tel","textarea","select","checkbox"];
 function validForm(f){return keys(f,["label","button","presentation","fields"])&&str(f.label,160)&&!!f.label.trim()&&str(f.button,80)&&!!f.button.trim()&&["stack","columns","steps"].includes(f.presentation)&&Array.isArray(f.fields)&&f.fields.length>=1&&f.fields.length<=12&&f.fields.every(x=>keys(x,["type","label","required","placeholder","options","stage"])&&formTypes.includes(x.type)&&str(x.label,120)&&!!x.label.trim()&&typeof x.required==="boolean"&&str(x.placeholder,160)&&Array.isArray(x.options)&&x.options.length<=12&&x.options.every(v=>str(v,100)&&!!v.trim())&&(x.type!=="select"||x.options.length>0)&&num(x.stage,1,3))}
 const tabPresentations=["standard","timeline","vertical","diagram"];
 function validTable(t){return keys(t,["caption","rows"])&&str(t.caption,160)&&Array.isArray(t.rows)&&t.rows.length>=2&&t.rows.length<=12&&Array.isArray(t.rows[0])&&t.rows[0].length>=2&&t.rows[0].length<=6&&t.rows.every(r=>Array.isArray(r)&&r.length===t.rows[0].length&&r.every(v=>str(v,300)))}
 // Keep saved scenes portable. Count the serialized scene, including instances and logos.
 const sceneLimit=16*1024*1024;
 const imageSrc=s=>typeof s==="string"&&(s===""||s.length<=sceneLimit&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(s));
 const placeholder="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 320 180%27%3E%3Crect width=%27320%27 height=%27180%27 fill=%27%23e3e8e4%27/%3E%3Cpath d=%27M0 180L105 65 175 130 225 90 320 180%27 fill=%27%23b2c2b9%27/%3E%3Ccircle cx=%27242%27 cy=%2742%27 r=%2718%27 fill=%27%2396ada0%27/%3E%3C/svg%3E";
 // Share immutable strings across history snapshots, including large embedded images.
 const clone=x=>Array.isArray(x)?x.map(clone):x&&typeof x==="object"?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)])):x;
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
 const keys=(x,allowed)=>obj(x)&&Object.keys(x).every(k=>allowed.includes(k));
 const fail=msg=>{throw Error(msg)};
 const num=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const str=(s,max)=>typeof s==="string"&&s.length<=max;
 const hex=s=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s);
 const colorRoles=["background","surface","accent","tint"];
 const styleKeys=["effects","fill","color","radius","recipe","material","fontSize","fontWeight","lineHeight","fontFamily","textAlign","direction","fontStyle","decoration","spacing","branchPalette","branchRole","artPalette","fillToken","colorToken"];
 const tokenRef=x=>x===null||colorRoles.includes(x);
 function validPalette(p){return keys(p,["id","name","colors"])&&typeof p.id==="string"&&/^custom-[a-f0-9]{32}$/.test(p.id)&&str(p.name,80)&&!!p.name.trim()&&p.name===p.name.trim()&&Array.isArray(p.colors)&&p.colors.length===5&&p.colors.every(hex)}
 function validDesign(d){return keys(d,["palette","theme","roles","mode","tone","autoBind"])&&(!own(d,"autoBind")||typeof d.autoBind==="boolean")&&(!own(d,"mode")||["full","mono"].includes(d.mode))&&(!own(d,"tone")||["quiet","balanced","bold"].includes(d.tone))&&typeof d.palette==="string"&&/^[a-z0-9-]{1,80}$/.test(d.palette)&&["light","dark"].includes(d.theme)&&keys(d.roles,colorRoles)&&colorRoles.every(k=>keys(d.roles[k],["fill","color"])&&hex(d.roles[k].fill)&&hex(d.roles[k].color))}
 function effectiveStyle(doc,n){const s=n.style,r=doc.design?.roles;return {...s,fill:r&&s.fillToken?r[s.fillToken].fill:s.fill,color:r&&s.colorToken?r[s.colorToken].color:s.color}}
 function snapshotComponent(doc,n){const c=clone(n);function walk(node){node.style=effectiveStyle(doc,node);delete node.instance;node.children.forEach(walk)}walk(c);return c}

 const fontFamilies={farsi:"Vazirmatn,Tahoma,Arial,sans-serif",system:"system-ui,sans-serif",serif:"Georgia,serif",mono:"ui-monospace,monospace"};
 const fontRef=x=>typeof x==="string"&&/^font-[a-f0-9]{64}$/.test(x);
 const validFontFamily=x=>x===null||own(fontFamilies,x)||fontRef(x);
 const validFace=f=>keys(f,["id","family","min","max","style","format","data"])&&typeof f.id==="string"&&/^[a-f0-9]{64}$/.test(f.id)&&str(f.family,100)&&!!f.family.trim()&&!/[\u0000-\u001f\u007f]/.test(f.family)&&num(f.min,1,1000)&&num(f.max,f.min,1000)&&["normal","italic"].includes(f.style)&&["ttf","otf","woff"].includes(f.format)&&typeof f.data==="string"&&f.data.length>0&&f.data.length<=1000000&&f.data.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(f.data);
 const validFonts=faces=>Array.isArray(faces)&&faces.length<=8&&faces.every(validFace)&&new Set(faces.map(f=>f.id)).size===faces.length&&faces.reduce((n,f)=>n+f.data.length,0)<=1200000;
 const validTypography=t=>keys(t,["heading","body","headingWeight","bodyWeight"])&&Object.entries(t).every(([k,v])=>k.endsWith("Weight")?v===null||num(v,1,1000):validFontFamily(v));
 const brandMarks={none:"",signal:"◈",diamond:"◆",asterisk:"✳",upload:""};
 const validIdentity=i=>keys(i,["first","second","mark","logo"])&&str(i.first,40)&&!!i.first.trim()&&str(i.second,40)&&own(brandMarks,i.mark)&&imageSrc(i.logo)&&(i.mark!=="upload"||!!i.logo);
 function cssFamily(doc,ref){if(own(fontFamilies,ref))return fontFamilies[ref];if(fontRef(ref)&&(doc.fonts||[]).some(f=>"font-"+f.id===ref))return '"WPFont_'+ref.slice(5)+'",system-ui,sans-serif';return "system-ui,sans-serif"}
 function typographyCSS(doc){return (doc.fonts||[]).map(f=>'@font-face{font-family:"WPFont_'+f.id+'";font-style:'+f.style+';font-weight:'+f.min+(f.max===f.min?"":" "+f.max)+';font-display:swap;src:url(data:'+(f.format==="woff"?"font/woff":f.format==="otf"?"font/otf":"font/ttf")+';base64,'+f.data+') format("'+({woff:"woff",otf:"opentype",ttf:"truetype"}[f.format])+'")}').join("\n")}

 const materialIds=["minimal","flat","editorial","neobrutal","glass","material3","fluent2","apple-hig","liquid-glass","neumorph","clay","skeuomorphic","luxury","carbon"];
 function validMaterial(m){return m===null||keys(m,["id","palette","theme","surface","border","elevation","edge","shade","light","blur","opacity","corner"])&&materialIds.includes(m.id)&&typeof m.palette==="string"&&/^[a-z0-9-]{1,80}$/.test(m.palette)&&["light","dark"].includes(m.theme)&&["flat","editorial","relief","soft","tonal","glass","acrylic","liquid","clay","tactile"].includes(m.surface)&&["quiet","strong","bold"].includes(m.border)&&["none","soft","hard","relief"].includes(m.elevation)&&hex(m.edge)&&hex(m.shade)&&hex(m.light)&&num(m.blur,0,24)&&num(m.opacity,65,100)&&["round","squircle","bevel"].includes(m.corner)}
 const imageRatios=["auto","1:1","4:5","4:3","16:9","5:2","3:1","4:1"];
 const dimensions=["minWidth","height","maxHeight","paddingSides","marginSides","gapAxes"];
 const lengthValue=v=>typeof v==="string"&&/^(?:0|[1-9]\d{0,3})(?:\.\d{1,3})?(?:%|rem|em|vw|vh|px)$/.test(v)&&parseFloat(v)>0;
 const cssLength=v=>typeof v==="number"?v+"px":v;
 const sides=(v,count)=>v===null||Array.isArray(v)&&v.length===count&&v.every(x=>num(x,0,960));
 const layoutKeys=[...dimensions,"margin","mode","width","minHeight","gap","padding","position","maxWidth","align","justify","columns","anchor","tracks","imageRatio","imageFit"];
 const optionalLayout=[...dimensions,"margin","position","maxWidth","align","justify","columns","anchor","tracks","imageRatio","imageFit"];
 function checkLayout(l,partial=false){if(!keys(l,partial?layoutKeys:[...layoutKeys,"mobile"]))fail("Invalid layout properties");const checks={paddingSides:v=>sides(v,4),marginSides:v=>sides(v,4),gapAxes:v=>sides(v,2),
   minWidth:v=>v===null||lengthValue(v)||num(v,0,9999),height:v=>v===null||lengthValue(v)||num(v,1,9999),maxHeight:v=>v===null||lengthValue(v)||num(v,1,9999),
   margin:v=>num(v,0,960),mode:v=>["stack","row","grid"].includes(v),width:v=>v===null||v==="fit"||lengthValue(v)||num(v,24,9999),maxWidth:v=>v===null||lengthValue(v)||num(v,24,9999),align:v=>["start","center","end","stretch"].includes(v),justify:v=>["start","center","end","space-between"].includes(v),columns:v=>v===null||num(v,1,6),tracks:v=>v===null||Array.isArray(v)&&v.length>=1&&v.length<=6&&v.every(x=>num(x,1,24)),imageRatio:v=>imageRatios.includes(v),imageFit:v=>["cover","contain","fill"].includes(v),anchor:v=>["left","right","center"].includes(v),minHeight:v=>lengthValue(v)||num(v,0,9999),gap:v=>num(v,0,960),padding:v=>num(v,0,960),position:v=>v===null||keys(v,["x","y"])&&num(v.x,0,1600)&&num(v.y,0,2400)};for(const [k,check] of Object.entries(checks)){if((!partial&&!optionalLayout.includes(k)||own(l,k))&&!check(l[k]))fail("Invalid layout: "+k)}if(!partial&&own(l,"mobile"))checkLayout(l.mobile,true);return l}
 function effectiveLayout(n,scope="base"){const {mobile,...base}=n.layout;const l={maxWidth:null,align:"stretch",justify:"start",columns:null,anchor:"left",tracks:null,imageRatio:"16:9",imageFit:"cover",...base,...(scope==="mobile"?mobile:{})};if(l.mode!=="grid"||l.columns===null||l.tracks?.length!==l.columns)l.tracks=null;return l}
 function webAddress(s){
  if(typeof s!=="string"||s.length>2048||!/^https?:\/\/[^/]/i.test(s)||/[\s\\\x00-\x1f\x7f]/.test(s))return false;
  try{const url=new URL(s);return !!url.hostname&&!url.username&&!url.password}catch{return false}
 }
 const external=s=>webAddress(s)||typeof s==="string"&&s.length<=320&&(/^(?:mailto:)[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/i.test(s)||/^tel:\+?[0-9][0-9(). -]{1,30}$/i.test(s));
 const href=s=>external(s)||typeof s==="string"&&/^#[a-zA-Z][a-zA-Z0-9_-]{0,80}$/.test(s);
 function node(id,kind){
  if(!own(registry,kind))fail("Unknown component type");
  return {id,kind,tag:registry[kind].tags[0],name:kind==="page"?"Page":kind[0].toUpperCase()+kind.slice(1),children:[],text:kind==="heading"?"New heading":kind==="text"?"Write something here.":navigates(kind)?"Learn more":"",href:navigates(kind)?"#page":"",...(kind==="image"?{src:"",alt:""}:{}),...(kind==="form"?{formData:{label:"Contact form",button:"Check form",presentation:"stack",fields:[{type:"text",label:"Name",required:true,placeholder:"",options:[],stage:1},{type:"email",label:"Email",required:true,placeholder:"",options:[],stage:1},{type:"textarea",label:"Message",required:true,placeholder:"",options:[],stage:3}]}}:{}),...(kind==="table"?{tableData:{caption:"Comparison",rows:[["Feature","Option A","Option B"],["Example","Included","Optional"]]}}:{}),...(kind==="accordion"?{disclosure:{label:"More information",open:false}}:{}),...(panelGroup(kind)?{tabSettings:{label:kind==="carousel"?"Featured slides":"Content tabs",initial:0}}:{}),layout:{mode:"stack",width:kind==="page"||kind==="section"||kind==="group"||kind==="table"||kind==="form"?null:240,minHeight:kind==="section"?180:kind==="box"?72:kind==="image"?120:0,gap:12,padding:kind==="page"?16:kind==="section"?24:kind==="box"?12:0},style:{fill:kind==="box"?"#e9eee9":null,color:"#23332d",radius:kind==="box"?8:0}};
 }
 function addTabPanel(d,parent,name){const p=node("n"+d.nextId++,parent.kind==="carousel"?"slide":"tabpanel");p.name=name;Object.assign(p.layout,{width:null,padding:12});const text=node("n"+d.nextId++,"text");text.text="Edit the content of "+name+".";text.layout.width=null;if(parent.kind==="carousel"){const img=node("n"+d.nextId++,"image");img.name="Slide image";img.layout.width=null;p.children.push(img)}p.children.push(text);parent.children.push(p);return p}
 function seedComposite(d,n){
  function add(kind,props={}){const c=node("n"+d.nextId++,kind);const {layout,style,...rest}=props;Object.assign(c,rest);Object.assign(c.layout,layout||{});Object.assign(c.style,style||{});n.children.push(c);return c}
  if(n.kind==="card"){add("image",{name:"Card image",layout:{width:null},alt:""});add("heading",{name:"Card heading",tag:"h2",text:"A new story",layout:{width:null}});add("text",{name:"Card description",text:"Add a short description of your offer.",layout:{width:null}});add("link",{name:"Card action",text:"Learn more",layout:{width:"fit"}})}
  if(n.kind==="navbar"){add("heading",{name:"Brand",tag:"h2",text:"Your brand",layout:{width:"fit"},style:{fontSize:20}});for(const label of ["Home","About","Contact"])add("link",{name:label,text:label,layout:{width:"fit"}})}
  if(n.kind==="accordion")add("text",{name:"Accordion content",text:"Add the information you want to reveal.",layout:{width:null}});
  if(n.kind==="tabs")for(const name of ["Overview","Details","More"])addTabPanel(d,n,name);
  if(n.kind==="carousel")for(const name of ["Slide 1","Slide 2","Slide 3"])addTabPanel(d,n,name);
  if(n.kind==="gallery")for(let j=1;j<=6;j++)add("image",{name:"Gallery image "+j,layout:{width:null,minHeight:0},alt:""});
 }
 function configureComposite(n){
  if(n.kind==="card"){Object.assign(n.layout,{width:null,gap:12,padding:16});Object.assign(n.style,{fill:"#f1f5f2",radius:12})}
  if(n.kind==="navbar"){Object.assign(n.layout,{width:null,mode:"row",align:"center",justify:"space-between",padding:16,gap:12,mobile:{mode:"row",justify:"start"}});Object.assign(n.style,{fill:"#f1f5f2",radius:8})}
  if(n.kind==="accordion"){Object.assign(n.layout,{width:null,mode:"stack",gap:12,padding:16,minHeight:0});Object.assign(n.style,{fill:"#f1f5f2",radius:8})}
  if(panelGroup(n.kind)){Object.assign(n.layout,{width:null,mode:"stack",gap:12,padding:16,minHeight:0});Object.assign(n.style,{fill:"#f1f5f2",radius:8})}
  if(n.kind==="gallery"){Object.assign(n.layout,{width:null,mode:"grid",columns:3,gap:12,padding:12,mobile:{columns:2}});Object.assign(n.style,{fill:"#f1f5f2",radius:8})}
 }
 function blank(){return {format:FORMAT,version:VERSION,title:"Untitled page",locale:"en",nextId:1,root:node("page","page")}}
 function validate(d){
  if(!keys(d,["format","version","title","description","locale","nextId","root","design","masters","customPalettes","fonts","typography","identity"])||d.format!==FORMAT||d.version!==VERSION||!str(d.title,100)||(own(d,"description")&&!str(d.description,320))||!["en","fa"].includes(d.locale)||!num(d.nextId,1,1000000000))fail("Invalid scene document");
  if(own(d,"design")&&!validDesign(d.design))fail("Invalid project design tokens");
  if(own(d,"customPalettes")&&(!Array.isArray(d.customPalettes)||d.customPalettes.length>30||!d.customPalettes.every(validPalette)||new Set(d.customPalettes.map(p=>p.id)).size!==d.customPalettes.length))fail("Invalid custom palette library");
  if(own(d,"fonts")&&!validFonts(d.fonts))fail("Invalid imported font library");if(own(d,"typography")&&!validTypography(d.typography))fail("Invalid project typography");if(own(d,"identity")&&!validIdentity(d.identity))fail("Invalid brand identity");
  const masters=new Map();if(own(d,"masters")){
   if(!Array.isArray(d.masters)||d.masters.length>20)fail("Invalid project masters");
   for(const m of d.masters){if(!keys(m,["id","name","component"])||typeof m.id!=="string"||!/^m[1-9][0-9]{0,8}$/.test(m.id)||Number(m.id.slice(1))>=d.nextId||masters.has(m.id)||!str(m.name,80)||!m.name.trim())fail("Invalid master definition");validateComponent(m.component);masters.set(m.id,m)}

  }
  const ids=new Set(),seen=new Set();let highest=0,assetSize=d.identity?.logo?.length||0;
  function walk(n,depth,parent,inside=false){
   if(depth>MAX_DEPTH||ids.size>=MAX_NODES)fail("Scene limit reached");
   if(!keys(n,["id","kind","tag","name","children","text","code","href","newTab","layout","style","src","alt","art","artTheme","disclosure","tabSettings","tableData","formData","instance","regionKey","slotKey"])||seen.has(n)||!own(registry,n.kind))fail("Invalid node");
   if(own(n,"slotKey")&&(!str(n.slotKey,160)||!n.slotKey.trim()))fail("Invalid content slot");
   if(own(n,"regionKey")&&(n.kind!=="section"||typeof n.regionKey!=="string"||!/^[a-z]{1,30}$/.test(n.regionKey)))fail("Invalid section identity");
   seen.add(n);
   if(typeof n.id!=="string"||(n.id!=="page"&&!/^n[1-9][0-9]{0,8}$/.test(n.id))||ids.has(n.id))fail("Duplicate or invalid ID");
   if(parent===null?(n.kind!=="page"||n.id!=="page"):(n.kind==="page"||n.id==="page"||!registry[parent.kind].container))fail("Invalid nesting");
   if(parent&&n.kind==="section"&&!["page","section","box","group","card","accordion","tabpanel","slide","gallery"].includes(parent.kind))fail("Invalid section");
   if(panelKind(n.kind)&&parent?.kind!==(n.kind==="slide"?"carousel":"tabs"))fail("Panels belong in their matching component");if(panelGroup(parent?.kind)&&n.kind!==(parent.kind==="carousel"?"slide":"tabpanel"))fail("Add a panel before inserting content");
   ids.add(n.id);if(n.id!=="page")highest=Math.max(highest,Number(n.id.slice(1)));
   if(!registry[n.kind].tags.includes(n.tag)||!str(n.name,80)||!str(n.text,3000)||!Array.isArray(n.children))fail("Invalid component properties");
   if(!registry[n.kind].container&&n.children.length)fail("Leaf components cannot contain children");
   if(registry[n.kind].container&&n.text!=="")fail("Container text must be a child");
   if(navigates(n.kind)?!href(n.href):n.href!=="")fail("Use #layer, https://, http://, mailto: or tel:.");
   if(n.code!=null)WPDetails.check(n.code);
   if(own(n,"newTab")&&(!webAddress(n.href)||typeof n.newTab!=="boolean"))fail("Only web addresses support new tabs");
   if(n.kind==="image"){if(n.text!==""||!imageSrc(n.src)||!str(n.alt,300)||(own(n,"art")&&(!["searchConsole","brandSystem","responsiveStudy","materialStudy","processMap"].includes(n.art)||n.src!==""))||(own(n,"artTheme")&&(!own(n,"art")||!["project","original"].includes(n.artTheme))))fail("Invalid image");assetSize+=n.src.length;if(assetSize>sceneLimit)fail("Scene is full. Choose a smaller image or remove unused copies.")}else if(own(n,"src")||own(n,"alt")||own(n,"art")||own(n,"artTheme"))fail("Image properties belong to images");
   if(n.kind==="table"){if(n.text!==""||!validTable(n.tableData))fail("Invalid table data")}else if(own(n,"tableData"))fail("Table data belongs to tables");
   if(n.kind==="form"){if(n.text!==""||!validForm(n.formData))fail("Invalid form settings")}else if(own(n,"formData"))fail("Form settings belong to forms");
   const l=n.layout,s=n.style;
   checkLayout(l);if(n.kind==="accordion"){if(!keys(n.disclosure,["label","open"])||!str(n.disclosure.label,160)||!n.disclosure.label.trim()||typeof n.disclosure.open!=="boolean")fail("Invalid disclosure settings");if(effectiveLayout(n).mode!=="stack"||effectiveLayout(n,"mobile").mode!=="stack")fail("Accordion uses stack layout")}else if(own(n,"disclosure"))fail("Disclosure settings belong to accordions");if(parent?.kind==="accordion"&&(effectiveLayout(n).position||effectiveLayout(n,"mobile").position))fail("Direct accordion children must remain in flow");if(panelGroup(n.kind)){if(!keys(n.tabSettings,["label","initial","presentation"])||(own(n.tabSettings,"presentation")&&(n.kind!=="tabs"||!tabPresentations.includes(n.tabSettings.presentation)))||!str(n.tabSettings.label,160)||!n.tabSettings.label.trim()||!num(n.tabSettings.initial,0,n.children.length-1)||n.children.length>12||!n.children.length)fail("Tabs require 1–12 panels and a valid initial tab");if(effectiveLayout(n).mode!=="stack"||effectiveLayout(n,"mobile").mode!=="stack")fail("Tabs use stack layout")}else if(own(n,"tabSettings"))fail("Tab settings belong to tabs");if(panelKind(n.kind)&&(!n.name.trim()||!flow(n)))fail("Tab panels need a label and flow placement");if(n.kind==="page"&&(l.position||l.mobile?.position))fail("Page must remain in flow");
   for(const [key,values] of Object.entries({direction:["ltr","rtl","auto"],fontStyle:["normal","italic"],decoration:["none","underline","line-through"]})){
    if(s[key]!=null&&!values.includes(s[key]))fail("Invalid text style")
   }
   if(s.spacing!=null&&!num(s.spacing,-2,16))fail("Invalid letter spacing");
   if(s.branchPalette!=null&&!validDesign(s.branchPalette)||s.branchRole!=null&&!colorRoles.includes(s.branchRole))fail("Invalid branch palette");
   if(s.artPalette!=null&&!validDesign(s.artPalette))fail("Invalid artwork palette");
   if(!keys(s,styleKeys)||own(s,"effects")&&!WPDetails.valid(s.effects)||!(s.fill===null||hex(s.fill))||!hex(s.color)||!(num(s.radius,0,120)||s.radius===9999)||(own(s,"recipe")&&!own(recipes,s.recipe))||(own(s,"material")&&!validMaterial(s.material))||(own(s,"fontSize")&&s.fontSize!==null&&!num(s.fontSize,10,96))||(own(s,"fontWeight")&&s.fontWeight!==null&&!num(s.fontWeight,1,1000))||(own(s,"lineHeight")&&s.lineHeight!==null&&!num(s.lineHeight,100,250))||(own(s,"fontFamily")&&!validFontFamily(s.fontFamily))||(own(s,"textAlign")&&s.textAlign!==null&&!["start","center","end","justify"].includes(s.textAlign))||(own(s,"fillToken")&&!tokenRef(s.fillToken))||(own(s,"colorToken")&&!tokenRef(s.colorToken)))fail("Invalid appearance");
   if(own(n,"instance")){if(inside||n.kind==="page"||panelKind(n.kind)||!keys(n.instance,["master"])||!masters.has(n.instance.master)||!sameStructure(n,masters.get(n.instance.master).component))fail("Invalid linked component structure");inside=true}
   n.children.forEach(c=>walk(c,depth+1,n,inside))
  }
  walk(d.root,0,null);
  if((assetSize||d.masters)&&JSON.stringify(d).length>sceneLimit)fail("Scene is full. Remove unused copies or use a smaller image.");
  if(d.nextId<=highest)fail("ID sequence is stale");return d;
 }
 function find(root,id){if(root.id===id)return root;for(const child of root.children){const found=find(child,id);if(found)return found}return null}
 function locate(root,id){for(const [index,child] of root.children.entries()){if(child.id===id)return {parent:root,index,node:child};const found=locate(child,id);if(found)return found}return null}
 function sameStructure(a,b,ids=false){return a&&b&&a.kind===b.kind&&(!ids||a.id===b.id)&&Array.isArray(a.children)&&Array.isArray(b.children)&&a.children.length===b.children.length&&a.children.every((c,i)=>sameStructure(c,b.children[i],ids))}
 function instanceRoot(root,id){if(root.instance&&find(root,id))return root;for(const c of root.children){const found=instanceRoot(c,id);if(found)return found}return null}
 function instances(root,master=null){const out=[];function visit(n){if(n.instance&&(!master||n.instance.master===master))out.push(n);n.children.forEach(visit)}visit(root);return out}
 function masterFor(d,id){return (d.masters||[]).find(m=>m.id===id)}
 function projectTree(source,target){
  if(!sameStructure(source,target))fail("Component structure changed; detach before structural edits");
  const c=clone(source),mapping=new Map();function assign(n,t){mapping.set(n.id,t.id);n.id=t.id;delete n.instance;n.children.forEach((v,i)=>assign(v,t.children[i]))}assign(c,target);
  function remap(n){if(navigates(n.kind)&&mapping.has(n.href.slice(1)))n.href="#"+mapping.get(n.href.slice(1));n.children.forEach(remap)}remap(c);return c
 }
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const copied=v=>v===undefined?undefined:clone(v);
 function mergeValue(before,after,current){
  if(equal(before,current))return copied(after);
  if(obj(before)&&obj(after)&&obj(current)){const out={};for(const k of new Set([...Object.keys(before),...Object.keys(after),...Object.keys(current)])){const v=mergeValue(before[k],after[k],current[k]);if(v!==undefined)out[k]=v}return out}
  return copied(current)
 }
 function mergeInstance(oldMaster,newMaster,instance){
  const before=projectTree(oldMaster,instance),after=projectTree(newMaster,instance);
  function walk(b,a,c,root=false){
   const out={id:c.id,kind:c.kind,children:c.children.map((v,i)=>walk(b.children[i],a.children[i],v))};
   for(const k of new Set([...Object.keys(b),...Object.keys(a),...Object.keys(c)])){if(["id","kind","children","instance"].includes(k))continue;const v=mergeValue(b[k],a[k],c[k]);if(v!==undefined)out[k]=v}
   // Color/token and material/recipe pairs are indivisible overrides.
   for(const group of [["fill","fillToken"],["color","colorToken"],["recipe","material"]])if(group.some(k=>!equal(b.style[k],c.style[k])))for(const k of group){if(own(c.style,k))out.style[k]=copied(c.style[k]);else delete out.style[k]}
   if(root){out.instance=clone(c.instance);for(const scope of ["base","mobile"]){const actual=scope==="base"?c.layout:c.layout.mobile,merged=scope==="base"?out.layout:out.layout.mobile;if(merged){for(const k of ["position","anchor"]){if(actual&&own(actual,k))merged[k]=copied(actual[k]);else delete merged[k]}if(scope==="mobile"&&!Object.keys(merged).length)delete out.layout.mobile}}}
   return out
  }
  return walk(before,after,instance,true)
 }
 function validateComponent(component){
  if(!obj(component)||component.kind==="page"||panelKind(component.kind))fail("Choose a whole component, not a page or protected panel");
  const wrapper=blank();wrapper.root.children=[component];wrapper.nextId=1000000000;validate(wrapper);return component
 }
 function copyComponent(d,component,preserveExternal=false){
  validateComponent(component);const c=clone(component),mapping=new Map();
  function assign(n){const old=n.id;n.id="n"+d.nextId++;mapping.set(old,n.id);n.children.forEach(assign)}assign(c);
  function remap(n){if(navigates(n.kind)&&!external(n.href))n.href=mapping.has(n.href.slice(1))?"#"+mapping.get(n.href.slice(1)):preserveExternal?n.href:"#page";n.style=effectiveStyle(d,n);n.children.forEach(remap)}remap(c);
  for(const l of [c.layout,c.layout.mobile])if(l){l.position=null;delete l.anchor}
  return c
 }
 function patchLayout(n,patch,scope="base"){if(!["base","mobile"].includes(scope))fail("Invalid layout scope");checkLayout(patch,true);if(scope==="mobile")n.layout.mobile={...(n.layout.mobile||{}),...patch};else Object.assign(n.layout,patch)}
 function siblings(root,ids){
  if(!Array.isArray(ids)||!ids.length||ids.length>100||new Set(ids).size!==ids.length)fail("Select 1–100 distinct sibling objects");
  const entries=ids.map(id=>locate(root,id));if(entries.some(x=>!x)||entries.some(x=>x.parent!==entries[0].parent))fail("Select objects in the same container");
  return {parent:entries[0].parent,entries:entries.sort((a,b)=>a.index-b.index)}
 }
 function flow(n){return !effectiveLayout(n,"base").position&&!effectiveLayout(n,"mobile").position}
 function groupable(root,ids){try{const {entries}=siblings(root,ids);return !panelGroup(entries[0].parent.kind)&&entries.length>1&&entries.every((x,i)=>flow(x.node)&&x.index===entries[0].index+i)}catch{return false}}
 // Resolve each transparent layer against its nearest painted ancestor.
 function themeMap(root,visit){
  function walk(n,parentRole,depth){
   const surface=n.kind==="page"?"background":n.kind==="button"?"accent":
    n.style.fill===null?null:n.style.fillToken||(["section","navbar"].includes(n.kind)?"background":"surface");
   const role=surface||parentRole;
   visit(n,surface,role,depth);
   n.children.forEach(c=>walk(c,role,depth+1))
  }
  walk(root,"background",0)
 }
 function command(doc,cmd){
  validate(doc);if(!obj(cmd)||typeof cmd.op!=="string")fail("Invalid command");
  const d=clone(doc),target=cmd.id?find(d.root,cmd.id):null;
  if(cmd.op==="liveDesign"){
   const colored=cmd.design?command(doc,{op:"design",design:cmd.design,wholePage:cmd.wholePage}):doc;
   if(cmd.styles)return command(colored,{op:"pageMaterial",styles:cmd.styles});
   return clone(colored)
  }else if(cmd.op==="sectionVariant"){
   const section=clone(cmd.section);
   if(section?.kind!=="section"||!Number.isInteger(cmd.nextId)||cmd.nextId<d.nextId)fail("Invalid section variation");
   if(cmd.id){
    const index=d.root.children.indexOf(target);
    if(index<0||target.kind!=="section"||section.id!==target.id||instances(target).length)fail("Choose an independent top-level section");
    d.root.children[index]=section
   }else d.root.children.push(section);
   d.nextId=cmd.nextId;
   validate(d);
   // A switch must never silently break an existing internal destination.
   if(target)themeMap(d.root,n=>{
    if(n.href&&find(target,n.href.slice(1))&&!find(d.root,n.href.slice(1)))fail("A link still targets a removed layer. Retarget it first or insert a new section.")
   })
  }else if(cmd.op==="add"){
   const parent=find(d.root,cmd.parent);if(!parent||!registry[parent.kind].container||cmd.kind==="page")fail("Choose a container");
   if(panelGroup(parent.kind)||panelKind(cmd.kind))fail("Use Add panel in the tabs inspector");
   const n=node("n"+d.nextId++,cmd.kind);if(compositeKinds.includes(n.kind)){configureComposite(n);seedComposite(d,n)}if(cmd.layout!==undefined){if(!keys(cmd.layout,["width","minHeight","position"]))fail("Invalid initial geometry");Object.assign(n.layout,cmd.layout)}parent.children.push(n);
  }else if(cmd.op==="makeMaster"){
   if(!target||target.kind==="page"||panelKind(target.kind)||instanceRoot(d.root,target.id)||instances(target).length)fail("Choose an unlinked whole component");
   if((d.masters||[]).length>=20)fail("Project supports 20 linked masters");
   const id="m"+d.nextId++,name=cmd.name||target.name||target.kind,component=snapshotComponent(d,target);validateComponent(component);
   (d.masters||(d.masters=[])).push({id,name,component});target.instance={master:id};
  }else if(cmd.op==="insertInstance"){
   const parent=find(d.root,cmd.parent),master=masterFor(d,cmd.master);
   if(!parent||!registry[parent.kind].container||panelGroup(parent.kind)||instanceRoot(d.root,parent.id)||!master)fail("Choose an unlinked content container and a master");
   const c=copyComponent(d,master.component,true);c.instance={master:master.id};parent.children.push(c);
  }else if(cmd.op==="publishMaster"){
   if(!target?.instance)fail("Select the linked component root");
   const master=masterFor(d,target.instance.master),previous=master.component,next=projectTree(snapshotComponent(d,target),previous);
   // Instance placement belongs to its canvas, not the shared definition.
   for(const scope of ["base","mobile"]){const p=scope==="base"?previous.layout:previous.layout.mobile,m=scope==="base"?next.layout:next.layout.mobile;if(m)for(const k of ["position","anchor"]){if(p&&own(p,k))m[k]=copied(p[k]);else delete m[k]}}
   for(const instance of instances(d.root,master.id)){if(instance.id===target.id)continue;const from=locate(d.root,instance.id);from.parent.children[from.index]=mergeInstance(previous,next,instance)}
   master.component=next;
  }else if(cmd.op==="detachInstance"){
   if(!target?.instance)fail("Select the linked component root");delete target.instance;
  }else if(cmd.op==="removeMaster"){
   const master=masterFor(d,cmd.master);if(!master||instances(d.root,master.id).length)fail("Detach or remove all instances before deleting the master");
   d.masters=d.masters.filter(m=>m.id!==master.id);if(!d.masters.length)delete d.masters;
  }else if(cmd.op==="insertComponent"){
   const parent=find(d.root,cmd.parent);if(!parent||!registry[parent.kind].container||panelGroup(parent.kind))fail("Choose a content container");
   const c=copyComponent(d,cmd.component);parent.children.push(c);
  }else if(cmd.op==="addTabPanel"){
   if(!target||!panelGroup(target.kind)||target.children.length>=12)fail("Tabs can contain up to 12 panels");addTabPanel(d,target,(target.kind==="carousel"?"Slide ":"Tab ")+(target.children.length+1));
  }else if(cmd.op==="duplicateMany"){
   const {parent,entries}=siblings(d.root,cmd.ids),mapping=new Map(),copies=[];if(panelGroup(parent.kind))fail("Use Add panel to extend tabs");
   function copy(n){const c=clone(n);function assign(x){const old=x.id;x.id="n"+d.nextId++;mapping.set(old,x.id);x.children.forEach(assign)}assign(c);c.name=(c.name+" copy").slice(0,80);return c}
   entries.forEach(({node})=>copies.push(copy(node)));
   function remap(n){if(navigates(n.kind)&&mapping.has(n.href.slice(1)))n.href="#"+mapping.get(n.href.slice(1));n.children.forEach(remap)}
   for(const c of copies){remap(c);for(const l of [c.layout,c.layout.mobile])if(l?.position)l.position={...l.position,y:Math.min(2400,l.position.y+16)}}
   parent.children.splice(entries[entries.length-1].index+1,0,...copies);
  }else if(cmd.op==="removeMany"){
   const {parent,entries}=siblings(d.root,cmd.ids);if(panelGroup(parent.kind))fail("Remove panels individually");for(const {index} of entries.reverse())parent.children.splice(index,1);
  }else if(cmd.op==="group"){
   if(!groupable(d.root,cmd.ids))fail("Select consecutive flow objects in the same container (both breakpoints)");
   const {parent,entries}=siblings(d.root,cmd.ids),g=node("n"+d.nextId++,"group");g.name="Group";
   const base=effectiveLayout(parent),mobile=effectiveLayout(parent,"mobile"),inherit=l=>({mode:l.mode,gap:l.gap,align:l.align,justify:l.justify,columns:l.columns});
   Object.assign(g.layout,inherit(base));if(JSON.stringify(inherit(base))!==JSON.stringify(inherit(mobile)))g.layout.mobile=inherit(mobile);
   g.children=entries.map(x=>x.node);parent.children.splice(entries[0].index,entries.length,g);
  }else if(cmd.op==="ungroup"){
   const from=locate(d.root,cmd.id);if(!from||from.node.instance||from.node.kind!=="group"||!flow(from.node)||!from.node.children.every(flow))fail("Only flow groups with flow children can be ungrouped");
   from.parent.children.splice(from.index,1,...from.node.children);
  }else if(cmd.op==="arrange"){
   const {entries}=siblings(d.root,cmd.ids),scope=cmd.scope||"base";
   if(!Array.isArray(cmd.positions)||cmd.positions.length!==entries.length||new Set(cmd.positions.map(p=>p.id)).size!==entries.length)fail("Invalid arrangement");
   for(const {node:n} of entries){const p=cmd.positions.find(p=>p.id===n.id);if(!p||!keys(p,["id","position","anchor"])||!effectiveLayout(n,scope).position)fail("Arrange free-position siblings only");patchLayout(n,{position:p.position,anchor:p.anchor},scope)}
  }else if(cmd.op==="remove"){
   const from=locate(d.root,cmd.id);if(!from)fail("Cannot remove page");if(panelGroup(from.parent.kind)){if(from.parent.children.length===1)fail("Keep at least one tab panel");const old=from.parent.tabSettings.initial;from.parent.tabSettings.initial=from.index<old?old-1:Math.min(old,from.parent.children.length-2)}from.parent.children.splice(from.index,1);
  }else if(cmd.op==="move"){
   const from=locate(d.root,cmd.id),parent=find(d.root,cmd.parent);
   if(!from||!parent||!registry[parent.kind].container||find(from.node,parent.id))fail("Invalid move");
   if((panelKind(from.node.kind)||panelGroup(parent.kind))&&from.parent!==parent)fail("Tab panels stay inside their tabs component");const initialId=panelGroup(parent.kind)?parent.children[parent.tabSettings.initial].id:null;
   from.parent.children.splice(from.index,1);const index=cmd.index===undefined?parent.children.length:cmd.index;if(!num(index,0,parent.children.length))fail("Invalid index");parent.children.splice(index,0,from.node);if(initialId)parent.tabSettings.initial=parent.children.findIndex(c=>c.id===initialId);
   if(from.parent!==parent){from.node.layout.position=null;if(own(from.node.layout,"anchor"))from.node.layout.anchor="left";if(from.node.layout.mobile){delete from.node.layout.mobile.position;delete from.node.layout.mobile.anchor;if(!Object.keys(from.node.layout.mobile).length)delete from.node.layout.mobile}}if(cmd.layout!==undefined)patchLayout(from.node,cmd.layout,cmd.scope||"base");
  }else if(cmd.op==="convert"){
   if(!target||target.kind==="page"||cmd.kind==="page"||!own(registry,cmd.kind))fail("Invalid type conversion");
   if(panelKind(target.kind)||panelKind(cmd.kind)||panelGroup(target.kind)&&cmd.kind!==target.kind)fail("Panel structures cannot be converted directly");if(panelGroup(cmd.kind)&&target.kind!==cmd.kind&&target.children.length)fail("Convert an empty box to a panel component");
   if(target.children.length&&!registry[cmd.kind].container)fail("Move or remove children first");
   if(!registry[target.kind].container&&target.text&&registry[cmd.kind].container)fail("Remove text before converting to container");
   if(target.kind===cmd.kind)return d;
   delete target.regionKey;delete target.slotKey;
   const next=node(target.id,cmd.kind),oldText=target.text,oldHref=target.href;delete target.src;delete target.alt;delete target.art;delete target.artTheme;delete target.disclosure;delete target.tabSettings;delete target.tableData;delete target.formData;target.kind=next.kind;target.tag=next.tag;target.text=registry[cmd.kind].container||["image","table","form"].includes(cmd.kind)?"":oldText||next.text;if(!navigates(cmd.kind))delete target.newTab;target.href=navigates(cmd.kind)?oldHref||next.href:"";if(cmd.kind==="image"){target.src="";target.alt=oldText.slice(0,300)}if(cmd.kind==="table")target.tableData=next.tableData;if(cmd.kind==="form")target.formData=next.formData;if(cmd.kind==="accordion"){target.disclosure=next.disclosure;target.layout.mode="stack";if(target.layout.mobile)delete target.layout.mobile.mode}if(panelGroup(cmd.kind)){target.tabSettings=next.tabSettings;target.layout.mode="stack";if(target.layout.mobile)delete target.layout.mobile.mode}if(compositeKinds.includes(cmd.kind)&&!target.children.length)seedComposite(d,target);
  }else if(cmd.op==="update"){
   if(!target||!keys(cmd.patch,["name","tag","text","code","href","newTab","layout","style","src","alt","art","artTheme","disclosure","tabSettings","tableData","formData"]))fail("Invalid update");
   if(own(cmd.patch,"href")&&!webAddress(cmd.patch.href))delete target.newTab;
   for(const [k,v] of Object.entries(cmd.patch)){if(k==="art"&&v===null){delete target.art;delete target.artTheme;continue}if(k==="src"&&v){delete target.art;delete target.artTheme}if(k==="layout")patchLayout(target,v,cmd.scope||"base");else if(k==="tabSettings"){if(!panelGroup(target.kind)||!keys(v,["label","initial","presentation"]))fail("Invalid tab settings");target.tabSettings={...target.tabSettings,...v}}else if(k==="disclosure"){if(target.kind!=="accordion"||!keys(v,["label","open"]))fail("Invalid disclosure update");target.disclosure={...target.disclosure,...v}}else if(k==="style"){if(!keys(v,styleKeys))fail("Unknown property");const before=effectiveStyle(d,target);const patch={...v};for(const [field,token] of [["fill","fillToken"],["color","colorToken"]]){if(own(v,field)&&!own(v,token))patch[token]=null;if(own(v,token)&&v[token]===null&&!own(v,field))patch[field]=before[field];if(own(v,token)&&v[token]!==null&&d.design&&colorRoles.includes(v[token]))patch[field]=d.design.roles[v[token]][field]}target[k]={...target[k],...patch}}else target[k]=v}
  }else if(cmd.op==="clearMobile"){if(!target)fail("Unknown node");if(cmd.field!==undefined&&!layoutKeys.includes(cmd.field))fail("Unknown layout field");if(target.layout.mobile){if(cmd.field===undefined)delete target.layout.mobile;else{delete target.layout.mobile[cmd.field];if(layoutKeys.includes(cmd.other))delete target.layout.mobile[cmd.other];if(!Object.keys(target.layout.mobile).length)delete target.layout.mobile}}
  }else if(cmd.op==="importFont"){
   if(!validFace(cmd.face))fail("Invalid imported font");const list=d.fonts||(d.fonts=[]);if(!list.some(f=>f.id===cmd.face.id))list.push(clone(cmd.face));if(!validFonts(list))fail("Font library limit reached (8 faces / 1.2M encoded characters)");
  }else if(cmd.op==="deleteFont"){
   if(!d.fonts?.some(f=>f.id===cmd.id))fail("Unknown font");d.fonts=d.fonts.filter(f=>f.id!==cmd.id);if(!d.fonts.length)delete d.fonts;
   const ref="font-"+cmd.id;function detach(n){if(n.style.fontFamily===ref)n.style.fontFamily=null;n.children.forEach(detach)}detach(d.root);for(const m of d.masters||[])detach(m.component);if(d.typography)for(const k of ["heading","body"])if(d.typography[k]===ref)d.typography[k]=null;
  }else if(cmd.op==="typography"){
   if(!validTypography(cmd.patch))fail("Invalid typography settings");d.typography={...(d.typography||{}),...cmd.patch};
  }else if(cmd.op==="identity"){
   if(cmd.identity===null)delete d.identity;else{if(!validIdentity(cmd.identity))fail("Invalid brand identity");d.identity=clone(cmd.identity)}
  }else if(cmd.op==="insertBrand"){
   const parent=find(d.root,cmd.parent),identity=d.identity;if(!identity||!parent||!registry[parent.kind].container||panelGroup(parent.kind)||instanceRoot(d.root,parent.id))fail("Choose an unlinked content container and save a brand identity first");
   const brand=node("n"+d.nextId++,"box");brand.name="Brand identity";Object.assign(brand.layout,{width:"fit",minHeight:0,mode:"row",align:"center",padding:4,gap:8});brand.style.fill=null;
   if(identity.mark==="upload"){const img=node("n"+d.nextId++,"image");img.name="Brand logo";img.src=identity.logo;img.alt="";Object.assign(img.layout,{width:48,minHeight:0});brand.children.push(img)}
   else if(identity.mark!=="none"){const mark=node("n"+d.nextId++,"text");mark.name="Brand mark";mark.text=brandMarks[identity.mark];mark.layout.width="fit";mark.style.fontSize=26;brand.children.push(mark)}
   const word=node("n"+d.nextId++,"text");word.name="Brand wordmark";word.text=identity.first+identity.second;word.layout.width="fit";Object.assign(word.style,{fontSize:24,fontWeight:700,colorToken:"background"});if(d.design)word.style.color=d.design.roles.background.color;brand.children.push(word);parent.children.push(brand);
  }else if(cmd.op==="deletePalette"){
   if(!d.customPalettes?.some(p=>p.id===cmd.id))fail("Unknown custom palette");if(d.design?.palette===cmd.id)fail("Apply another project palette before deleting the active palette");d.customPalettes=d.customPalettes.filter(p=>p.id!==cmd.id);if(!d.customPalettes.length)delete d.customPalettes;
  }else if(cmd.op==="design"||cmd.op==="savePalette"){
   if(cmd.op==="savePalette"){if(!validPalette(cmd.palette)||cmd.design?.palette!==cmd.palette.id)fail("Invalid custom palette");const list=d.customPalettes||(d.customPalettes=[]),i=list.findIndex(p=>p.id===cmd.palette.id);if(i<0){if(list.length>=30)fail("Custom palette limit reached");list.push(clone(cmd.palette))}else list[i]=clone(cmd.palette)}
   if(!validDesign(cmd.design))fail("Invalid project design tokens");d.design=clone(cmd.design);
   if(cmd.wholePage){
    d.design.autoBind=true;
    themeMap(d.root,(n,fillToken,colorToken)=>{delete n.style.artPalette;delete n.style.branchPalette;delete n.style.branchRole;Object.assign(n.style,{fillToken,colorToken})})
   }else if(doc.design?.autoBind)d.design.autoBind=true;
   // Keep literal fallback values current for standalone reusable snapshots.
   function sync(n){for(const [field,token] of [["fill","fillToken"],["color","colorToken"]])if(n.style[token])n.style[field]=d.design.roles[n.style[token]][field];n.children.forEach(sync)}sync(d.root);for(const m of d.masters||[])sync(m.component);
  }else if(cmd.op==="branchColors"){
   if(!target||!validDesign(cmd.design)||!colorRoles.includes(cmd.role))fail("Invalid selection palette");
   function paint(n,parent){
    const s=n.style;
    const fill=n===target?cmd.role:n.kind==="button"?"accent":s.fillToken||(s.fill?"surface":null);
    delete s.branchPalette;delete s.branchRole;delete s.artPalette;
    if(!cmd.inherit){
     if(n===target)s.branchPalette=clone(cmd.design);
     if(fill)s.branchRole=fill;
     if(n.art&&n.artTheme!=="original")s.artPalette=clone(cmd.design)
    }
    const role=fill||parent,pair=cmd.design.roles[role];
    Object.assign(s,{fill:fill?pair.fill:null,color:pair.color,fillToken:cmd.inherit?fill:null,colorToken:cmd.inherit?role:null});
    n.children.forEach(child=>paint(child,role))
   }
   paint(target,cmd.role)
  }else if(cmd.op==="pageMaterial"){
   themeMap(d.root,(n,surface)=>{
    if(!surface&&!["section","card","navbar","table","form","accordion","tabs","carousel","gallery"].includes(n.kind))return;
    const entry=cmd.styles[n.kind];
    // Material treatment is independent of an active page palette.
    const {recipe,radius,material,fill,color}=entry;
    Object.assign(n.style,{recipe,radius,material:clone(material)});
    if(!d.design)Object.assign(n.style,{fill,color});
    else if(!surface){
     const role=n.style.colorToken||"surface";
     Object.assign(n.style,{fill:d.design.roles[role].fill,fillToken:role})
    }
   });
   if(!d.design)themeMap(d.root,(n,surface,role)=>{
    if(!surface)n.style.color=cmd.styles[role==="accent"?"button":"page"].color
   })
  }else if(cmd.op==="page"){
   if(!keys(cmd.patch,["title","locale","description"]))fail("Invalid page update");Object.assign(d,cmd.patch);
  }else fail("Unknown command");
  // Only bind newly authored nodes. Copies and saved components keep their overrides.
  if(d.design?.autoBind&&["add","addTabPanel","convert","group"].includes(cmd.op)){
   themeMap(d.root,(n,fillToken,colorToken)=>{
    if(!(cmd.op==="convert"&&n.id===cmd.id)&&!(n.id.startsWith("n")&&Number(n.id.slice(1))>=doc.nextId))return;
    const roles=d.design.roles;
    Object.assign(n.style,{fillToken,colorToken,fill:fillToken?roles[fillToken].fill:null,color:roles[colorToken].color})
   })
  }
  if(["add","addTabPanel","convert","group"].includes(cmd.op)){
   function inherit(n,palette,parentRole){
    const s=n.style;
    palette=s.branchPalette||palette;
    let role=s.branchRole||parentRole;
    if(palette&&((cmd.op==="convert"&&n.id===cmd.id)||Number(n.id.slice(1))>=doc.nextId)){
     const fill=n.kind==="button"?"accent":s.fill?"surface":null;
     role=fill||parentRole;
     Object.assign(s,{fill:fill?palette.roles[role].fill:null,color:palette.roles[role].color,fillToken:null,colorToken:null,branchRole:fill});
     if(n.art)s.artPalette=clone(palette)
    }
    n.children.forEach(c=>inherit(c,palette,role))
   }
   inherit(d.root,null,"background")
  }
  // Protect correspondence even when same-kind siblings are reordered.
  for(const old of instances(doc.root)){const current=find(d.root,old.id);if(current?.instance&&!sameStructure(old,current,true))fail("Detach the linked component before changing its structure")}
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
 // Browser function source retains checkout line endings. Export the same
 // compiler-owned bytes on Windows and Linux.
 const runtimeSource=fn=>fn.toString().replace(/\r\n?/g,"\n");
 function attachLayout(doc,onChange=()=>{}){
  const view=doc.defaultView,parents=Array.from(doc.querySelectorAll("[data-wp-reserve]")).reverse(),last=new Map();
  if(!view||!parents.length)return ()=>{};
  let frame=0,stopped=false,observer=null;
  function measure(){
   frame=0;if(stopped)return;let changed=false;
   for(const parent of parents){
    let bottom=0;
    for(const child of parent.children){
     if(view.getComputedStyle(child).position!=="absolute")continue;
     bottom=Math.max(bottom,Math.ceil(child.getBoundingClientRect().bottom-parent.getBoundingClientRect().top+parent.offsetHeight-parent.clientHeight-parent.clientTop));
    }
    const value=Math.max(0,bottom)+"px";
    if(last.get(parent)!==value){last.set(parent,value);parent.style.setProperty("--wp-intrinsic",value);changed=true}
   }
   if(changed)onChange();
  }
  function schedule(){if(!stopped&&!frame)frame=view.requestAnimationFrame(measure)}
  if(view.ResizeObserver){observer=new view.ResizeObserver(schedule);for(const parent of parents)for(const child of parent.children)observer.observe(child)}
  view.addEventListener("resize",schedule);doc.addEventListener("load",schedule,true);
  if(doc.fonts)doc.fonts.ready.then(schedule,()=>{});
  measure();
  return ()=>{stopped=true;if(frame)view.cancelAnimationFrame(frame);if(observer)observer.disconnect();view.removeEventListener("resize",schedule);doc.removeEventListener("load",schedule,true)}
 }
 // Hash pins the fixed compiler-owned script; browser tests independently recompute it.
 const layoutRuntimeHash="QWWmXupPHLBvqMMzi7GNgjN8b7SpEHwX9GdvI/INxl4=";
 function attachTabs(doc,build=false,onChange=()=>{}){
  const groups=Array.from(doc.querySelectorAll("[data-wp-tabs]")),cleanups=[];
  for(const group of groups){
   const list=group.querySelector(":scope > [data-wp-tablist]"),buttons=Array.from(list.children),panels=Array.from(group.children).filter(el=>el.hasAttribute("data-wp-panel"));
   const activate=(index,focus=false)=>{buttons.forEach((b,i)=>{const active=i===index;b.setAttribute("aria-selected",String(active));b.tabIndex=active?0:-1;panels[i].hidden=!build&&!active;if(build){panels[i].removeAttribute("role");panels[i].removeAttribute("aria-labelledby")}else{panels[i].setAttribute("role","tabpanel");panels[i].setAttribute("aria-labelledby",b.id)} });if(focus)buttons[index].focus();onChange()};
   const click=e=>{const b=e.target.closest("[data-wp-tab]");if(!build&&buttons.includes(b))activate(buttons.indexOf(b))};
   const key=e=>{const i=buttons.indexOf(e.target);if(build||i<0)return;const rtl=doc.defaultView.getComputedStyle(list).direction==="rtl";const vertical=list.getAttribute("aria-orientation")==="vertical";const dir=vertical?(e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0):(e.key==="ArrowRight"?(rtl?-1:1):e.key==="ArrowLeft"?(rtl?1:-1):0);const next=e.key==="Home"?0:e.key==="End"?buttons.length-1:dir?(i+dir+buttons.length)%buttons.length:-1;if(next>=0){e.preventDefault();activate(next,true)}};
   list.addEventListener("click",click);list.addEventListener("keydown",key);
   if(build){list.removeAttribute("role");buttons.forEach(b=>{b.removeAttribute("role");b.disabled=true})}else{list.setAttribute("role","tablist");buttons.forEach(b=>{b.setAttribute("role","tab");b.disabled=false})}
   activate(Number(group.dataset.wpTabs));
   cleanups.push(()=>{list.removeEventListener("click",click);list.removeEventListener("keydown",key)});
  }
  return ()=>cleanups.forEach(fn=>fn())
 }
 const tabsRuntimeHash="0SXV3UMrtRFeo2ecX10XtdQj0/N7+4NsaMpZcL7zTzo=";
 function attachCarousels(doc,build=false,onChange=()=>{}){
  const cleanups=[];
  for(const group of doc.querySelectorAll("[data-wp-carousel]")){
   const controls=group.querySelector(":scope > [data-wp-carousel-controls]"),prev=controls.querySelector("[data-wp-prev]"),next=controls.querySelector("[data-wp-next]"),status=controls.querySelector("[data-wp-count]"),slides=Array.from(group.children).filter(el=>el.hasAttribute("data-wp-slide"));
   let index=Number(group.dataset.wpCarousel);
   const activate=i=>{index=Math.max(0,Math.min(slides.length-1,i));slides.forEach((slide,j)=>{slide.hidden=!build&&j!==index});prev.disabled=build||index===0;next.disabled=build||index===slides.length-1;status.textContent=(index+1)+" / "+slides.length;onChange()};
   const back=()=>activate(index-1),forward=()=>activate(index+1);
   const key=e=>{if(build||e.target!==prev&&e.target!==next)return;const rtl=doc.defaultView.getComputedStyle(group).direction==="rtl";const dir=e.key==="ArrowRight"?(rtl?-1:1):e.key==="ArrowLeft"?(rtl?1:-1):0;if(dir){e.preventDefault();activate(index+dir);if(e.target.disabled)(dir>0?prev:next).focus()}};
   const clickBack=()=>{back();if(prev.disabled&&!next.disabled)next.focus()},clickNext=()=>{forward();if(next.disabled&&!prev.disabled)prev.focus()};
   prev.addEventListener("click",clickBack);next.addEventListener("click",clickNext);controls.addEventListener("keydown",key);
   activate(index);cleanups.push(()=>{prev.removeEventListener("click",clickBack);next.removeEventListener("click",clickNext);controls.removeEventListener("keydown",key)});
  }
  return ()=>cleanups.forEach(fn=>fn())
 }
 const carouselRuntimeHash="1doSBRZARk7VfW+Mvs8oP+tTuZvVRGm4LvMgmOe02IE=";
 function attachForms(doc,build=false){
  const cleanups=[];
  for(const form of doc.querySelectorAll("form[data-wp-form]")){
   const button=form.querySelector("[data-wp-check]"),status=form.querySelector("[data-wp-form-status]"),controls=form.querySelectorAll("input,textarea,select,button");
   form.reset();status.textContent="";controls.forEach(c=>c.disabled=build);
   const clear=()=>{status.textContent=""};
   const check=()=>{clear();if(!build&&form.reportValidity())status.textContent=form.dataset.wpValid};
   const submit=e=>{e.preventDefault();check()};
   button.addEventListener("click",check);form.addEventListener("submit",submit);form.addEventListener("input",clear);
   cleanups.push(()=>{button.removeEventListener("click",check);form.removeEventListener("submit",submit);form.removeEventListener("input",clear)});
  }
  return ()=>cleanups.forEach(fn=>fn())
 }
 const formRuntimeHash="yxR+ghHMpd9AqZGtktq0WiY8J0K2NtQx2YiA/1dH4zs=";
 function render(doc,{preview=false,include=new Set()}={}){
  const lenses=new Set(),nonce=include.size&&!preview?crypto.getRandomValues(new Uint32Array(4)).join(""):"";
  const enabled=n=>nonce&&n.code&&include.has(n.id);
  let widgets=false;
  validate(doc);const e=escape,base=[],mobile=[],opaque=[];let needsRuntime=false,needsTabs=false,needsCarousel=false,needsForms=false;
  const needsReserve=n=>n.children.some(c=>effectiveLayout(c,"base").position||effectiveLayout(c,"mobile").position);
  function reserve(n,scope){const l=effectiveLayout(n,scope);return Math.max(typeof l.minHeight==="number"?l.minHeight:0,...n.children.filter(c=>effectiveLayout(c,scope).position).map(c=>effectiveLayout(c,scope).position.y+reserve(c,scope)))}
  function rules(n,scope){const l=effectiveLayout(n,scope),s=effectiveStyle(doc,n),container=registry[n.kind].container,width=l.width===null?"100%":l.width==="fit"?"fit-content":cssLength(l.width),limit=l.maxWidth===null?"100%":"min(100%,"+cssLength(l.maxWidth)+")",fixed=l.width==="fit"?null:"min("+width+","+limit+")",offset=l.position?l.position.x+"px":"0px",fitOffset="min("+offset+",max(0px,100% - 24px))",edge=l.position&&l.anchor!=="center"?(fixed?"min("+offset+",max(0px,100% - "+fixed+"))":fitOffset):"auto",maxWidth=l.position&&l.anchor!=="center"&&!fixed?"min("+limit+",max(24px,100% - "+fitOffset+"))":limit,style=["box-sizing:border-box","max-width:"+maxWidth,"min-width:0","width:"+width,"--wp-min-height:"+reserve(n,scope)+"px","--wp-intrinsic:0px","min-height:"+(needsReserve(n)?"max(var(--wp-min-height),var(--wp-intrinsic))":"var(--wp-min-height)"),"padding:"+l.padding+"px","border-radius:"+s.radius+"px","color:"+s.color,"background-color:"+(s.fill||"transparent"),"overflow-wrap:anywhere","flex-shrink:0","position:"+(l.position?"absolute":"relative"),"left:"+(l.position&&l.anchor==="left"?edge:l.position&&l.anchor==="center"?"0":"auto"),"right:"+(l.position&&l.anchor==="right"?edge:l.position&&l.anchor==="center"?"0":"auto"),"margin-inline:"+(l.position&&l.anchor==="center"?"auto":"0"),"top:"+(l.position?l.position.y+"px":"auto")];
   if(n.kind==="carousel"){style.push("display:block","--wp-carousel-gap:"+l.gap+"px")}else if(n.kind==="tabs"){style.push("display:block","--wp-tabs-gap:"+l.gap+"px")}else if(n.kind==="accordion"){style.push("display:block","--wp-disclosure-gap:"+l.gap+"px");}else if(container){style.push("gap:"+l.gap+"px","display:"+(l.mode==="grid"?"grid":"flex"),"grid-template-columns:"+(l.mode==="grid"?(l.tracks?l.tracks.map(x=>"minmax(0,"+x+"fr)").join(" "):l.columns===null?"repeat(auto-fit,minmax(min(100%,180px),1fr))":"repeat("+l.columns+",minmax(0,1fr))"):"none"),"flex-direction:"+(l.mode==="row"?"row":"column"),"flex-wrap:"+(l.mode==="row"?"wrap":"nowrap"),"align-items:"+(l.mode==="grid"?"start":l.align==="start"?"flex-start":l.align==="end"?"flex-end":l.align),"justify-items:"+(l.mode==="grid"?l.align:"normal"),"justify-content:"+(l.mode==="grid"?"normal":l.justify==="start"?"flex-start":l.justify==="end"?"flex-end":l.justify),"align-content:"+(l.mode==="grid"?l.justify:"normal"))}else style.push("display:"+(n.kind==="table"?"table":n.kind==="form"?"grid":"block"));
   if(l.margin!=null)style.push("margin-block:"+l.margin+"px");
   if(l.marginSides){
    const [top,right,bottom,left]=l.marginSides;
    style.push("margin:"+l.marginSides.map(cssLength).join(" "),"max-width:min("+maxWidth+",max(0px,100% - "+(left+right)+"px))")
   }
   if(l.paddingSides)style.push("padding:"+l.paddingSides.map(cssLength).join(" "));
   if(l.gapAxes)style.push("row-gap:"+cssLength(l.gapAxes[0]),"column-gap:"+cssLength(l.gapAxes[1]));
   if(l.minWidth!=null)style.push("min-width:min("+cssLength(l.minWidth)+",max(0px,100% - "+((l.marginSides?.[1]||0)+(l.marginSides?.[3]||0))+"px))");
   if(typeof l.minHeight==="string")style.push("--wp-min-height:max("+cssLength(l.minHeight)+","+reserve(n,scope)+"px)");
   if(scope==="mobile"){
    if(n.layout.maxHeight!=null&&l.maxHeight==null)style.push("max-height:none");
    if(n.layout.height!=null&&l.height==null)style.push("height:auto");
    if((n.layout.height!=null||n.layout.maxHeight!=null)&&l.height==null&&l.maxHeight==null)style.push("overflow:visible");
    if(n.layout.marginSides&&!l.marginSides&&l.margin==null)style.push("margin-block:0")
   }
   if(l.maxHeight!=null)style.push("max-height:"+cssLength(l.maxHeight),"overflow:auto");
   if(n.kind==="image")style.push("object-fit:"+l.imageFit,"height:auto","aspect-ratio:"+l.imageRatio.replace(":","/"));
   if(l.height!=null)style.push("height:"+cssLength(l.height),"overflow:auto");
   if(n.kind==="button")style.push("text-align:center","text-decoration:none","font-weight:600");
   if(s.fontSize!=null)style.push("font-size:"+s.fontSize+"px");if(s.fontWeight!=null)style.push("font-weight:"+s.fontWeight);else if(n.kind==="heading"&&doc.typography?.headingWeight)style.push("font-weight:"+doc.typography.headingWeight);else if(n.id==="page"&&doc.typography?.bodyWeight)style.push("font-weight:"+doc.typography.bodyWeight);if(s.lineHeight!=null)style.push("line-height:"+(s.lineHeight/100));if(s.fontFamily!=null)style.push("font-family:"+cssFamily(doc,s.fontFamily));else if(n.kind==="heading"&&doc.typography?.heading)style.push("font-family:"+cssFamily(doc,doc.typography.heading));else if(n.id==="page"&&doc.typography?.body)style.push("font-family:"+cssFamily(doc,doc.typography.body));if(s.fontStyle)style.push("font-style:"+s.fontStyle);
   if(s.decoration)style.push("text-decoration:"+s.decoration);
   if(s.spacing!=null)style.push("letter-spacing:"+s.spacing+"px");
   if(s.textAlign!=null)style.push("text-align:"+s.textAlign);
   const fill=s.fill||"#ffffff";
   if(s.recipe==="glass")style.push("background-color:"+fill,"background-color:color-mix(in srgb,"+fill+" 65%,transparent)","backdrop-filter:blur(12px)","border:1px solid rgba(120,140,130,.4)","box-shadow:0 6px 20px rgba(0,0,0,.1)");
   if(s.recipe==="clay")style.push("background-color:"+fill,"box-shadow:inset 4px 4px 10px rgba(255,255,255,.55),inset -4px -4px 10px rgba(0,0,0,.12),0 8px 18px rgba(0,0,0,.12)");
   if(s.recipe==="neobrutal")style.push("background-color:"+fill,"border:2px solid currentColor","box-shadow:4px 4px 0 currentColor");
   if(s.recipe==="soft")style.push("background-color:"+fill,"box-shadow:6px 6px 14px rgba(0,0,0,.14),-6px -6px 14px rgba(255,255,255,.7)");
   if(s.material){const m=s.material;
    style.push("border:"+(m.border==="bold"?3:1)+"px solid "+m.edge);
    if(m.elevation==="hard")style.push("box-shadow:4px 4px 0 "+m.edge);
    if(m.elevation==="soft")style.push("box-shadow:0 8px 22px "+(m.theme==="dark"?"#00000060":"#00000018"));
    if(m.elevation==="relief")style.push("box-shadow:6px 6px 13px "+m.shade+",-6px -6px 13px "+m.light);
    if(["clay","tactile"].includes(m.surface))style.push("box-shadow:inset 3px 3px 7px "+m.shade+",inset -3px -3px 7px "+m.light+(m.elevation==="soft"?",0 8px 22px #00000018":""));
    if(m.opacity<100&&s.fill!==null&&["glass","acrylic","liquid"].includes(m.surface))style.push("background-color:color-mix(in srgb,"+fill+" "+m.opacity+"%,transparent)","backdrop-filter:blur("+m.blur+"px)");
    if(m.corner!=="round")style.push("corner-shape:"+m.corner)
   }
   WPDetails.paint(s,style,lenses);
   if(enabled(n)&&n.code.css)style.push(n.code.css);
   return "#"+n.id+"{"+style.join(";")+"}"
  }
  function linkAttributes(n){
   if(preview&&external(n.href))return ' href="#" data-destination="'+e(n.href)+'"';
   return ' href="'+e(n.href)+'"'+(n.newTab?' target="_blank" rel="noopener noreferrer"':'')
  }
  function html(n,tabContext=null){base.push(rules(n,"base"));const b=rules(n,"mobile");if(b!==base[base.length-1])mobile.push(b);if(n.style.recipe==="glass"||n.style.material?.opacity<100||n.style.effects?.glass||n.style.effects?.backdrop||n.style.effects?.alpha!=null)opaque.push("#"+n.id+"{background-color:"+(effectiveStyle(doc,n).fill||"#ffffff")+";backdrop-filter:none;-webkit-backdrop-filter:none}");const measured=needsReserve(n);if(measured)needsRuntime=true;const extra=enabled(n)&&WPDetails.canEmbed(n)?WPDetails.widget(n.code,n.name,nonce,e):"";
   if(extra)widgets=true;
   const attrs=' id="'+n.id+'"'+(enabled(n)?WPDetails.attributes(n.code,e):"")+(n.style.direction?' dir="'+n.style.direction+'"':'')+(tabContext?.slide?' data-wp-slide="" role="group" aria-roledescription="slide" aria-label="'+e(n.name)+'"'+(!preview&&!tabContext.active?' hidden':''):tabContext?' data-wp-panel=""'+(!preview?' role="tabpanel" aria-labelledby="tab-'+n.id+'"'+(tabContext.active?"": " hidden"):""):"")+(measured?' data-wp-reserve=""':'')+(navigates(n.kind)?linkAttributes(n):"");if(n.kind==="carousel"){
 needsCarousel=true;const initial=n.tabSettings.initial,fa=doc.locale==="fa";
 const controls='<div data-wp-carousel-controls=""><button type="button" data-wp-prev=""'+(initial===0?' disabled':'')+'>'+(fa?'قبلی':'Previous')+'</button><span data-wp-count="" role="status" aria-live="polite">'+(initial+1)+' / '+n.children.length+'</span><button type="button" data-wp-next=""'+(initial===n.children.length-1?' disabled':'')+'>'+(fa?'بعدی':'Next')+'</button></div>';
 return "<"+n.tag+attrs+' data-wp-carousel="'+initial+'" role="region" aria-roledescription="carousel" aria-label="'+e(n.tabSettings.label)+'">'+controls+n.children.map((c,i)=>html(c,{slide:true,active:i===initial})).join("\n")+"</"+n.tag+">"
 }if(n.kind==="tabs"){needsTabs=true;const buttons=n.children.map((c,i)=>'<button type="button" id="tab-'+c.id+'" data-wp-tab="" role="tab" aria-controls="'+c.id+'" aria-selected="'+(i===n.tabSettings.initial)+'" tabindex="'+(i===n.tabSettings.initial?0:-1)+'">'+e(c.name)+'</button>').join("");return "<"+n.tag+attrs+' data-wp-tabs="'+n.tabSettings.initial+'" data-wp-tab-presentation="'+(n.tabSettings.presentation||"standard")+'"><div data-wp-tablist="" role="tablist"'+(n.tabSettings.presentation==="vertical"?' aria-orientation="vertical"':"")+' aria-label="'+e(n.tabSettings.label)+'">'+buttons+"</div>"+n.children.map((c,i)=>html(c,{active:i===n.tabSettings.initial})).join("\n")+"</"+n.tag+">"}if(n.kind==="form"){
  needsForms=true;const f=n.formData,fa=doc.locale==="fa",disabled=preview?" disabled":"";
  const field=x=>{const common=(x.required?" required":"")+disabled,placeholder=x.placeholder?' placeholder="'+e(x.placeholder)+'"':"";
   const control=x.type==="textarea"?'<textarea rows="4" maxlength="3000"'+common+placeholder+'></textarea>':x.type==="select"?'<select'+common+'><option value="">'+e(x.placeholder||(fa?"انتخاب کنید":"Choose an option"))+'</option>'+x.options.map((v,i)=>'<option value="'+(i+1)+'">'+e(v)+'</option>').join("")+'</select>':'<input type="'+x.type+'"'+common+(x.type==="checkbox"?"":' maxlength="300"'+placeholder)+' autocomplete="off">';
   return '<label data-wp-form-field="'+x.type+'"><span>'+e(x.label)+(x.required?' <span aria-hidden="true">*</span>':"")+'</span>'+control+'</label>'};
  let fields=f.fields.map(field).join("");
  if(f.presentation==="steps")fields=[1,2,3].map(stage=>{const group=f.fields.filter(x=>x.stage===stage);return group.length?'<fieldset><legend>'+e((fa?["درباره شما","خدمت","پروژه"]:["About you","Service","Project"])[stage-1])+'</legend>'+group.map(field).join("")+'</fieldset>':""}).join("");
  return '<form'+attrs+' data-wp-form="'+f.presentation+'" aria-label="'+e(f.label)+'" data-wp-valid="'+e(fa?"اطلاعات معتبر است. پیامی ارسال نشد.":"Validation passed. No message was sent.")+'" autocomplete="off"><p data-wp-form-note>'+e(fa?"فقط پیش‌نمایش — اطلاعات ارسال یا ذخیره نمی‌شود.":"Preview only — information is not sent or stored.")+'</p><div data-wp-form-fields>'+fields+'</div><button type="button" data-wp-check'+disabled+'>'+e(f.button)+'</button><p role="status" aria-live="polite" data-wp-form-status></p></form>'
 }if(n.kind==="table"){const row=(values,index)=>"<tr>"+values.map((v,j)=>{const head=index===0||j===0;return head?"<th scope=\""+(index===0?"col":"row")+"\">"+e(v)+"</th>":"<td>"+e(v)+"</td>"}).join("")+"</tr>";return "<table"+attrs+" data-wp-table=\"\"><caption>"+e(n.tableData.caption)+"</caption><thead>"+row(n.tableData.rows[0],0)+"</thead><tbody>"+n.tableData.rows.slice(1).map((r,i)=>row(r,i+1)).join("")+"</tbody></table>"}if(n.kind==="accordion")return "<details"+attrs+' data-wp-disclosure="' +(n.disclosure.open?"open":"closed")+'"'+(n.disclosure.open||preview?" open":"")+"><summary>"+e(n.disclosure.label)+"</summary>"+n.children.map(c=>html(c)).join("\n")+"</details>";if(n.kind==="image")return "<img"+attrs+' src="'+e(n.src||(n.art&&typeof WPTemplateAssets!=="undefined"?WPArtworkSource(n.art,n.artTheme==="original"?null:n.style.artPalette||doc.design):null)||placeholder)+'" alt="'+e(n.alt)+'">';return "<"+n.tag+attrs+">"+(registry[n.kind].container?n.children.map(c=>html(c)).join("\n")+extra:e(n.text))+"</"+n.tag+">"}
  const body=html(doc.root),styles=typographyCSS(doc)+"\n"+"body{margin:0;font:16px/1.5 system-ui,sans-serif;background:"+(effectiveStyle(doc,doc.root).fill||"#fff")+"}h1,h2,h3,h4,h5,h6,p{margin:0}a{text-decoration:underline}a:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}details[data-wp-disclosure]>summary{cursor:pointer;font-weight:600;min-height:44px;line-height:1.5;padding-block:10px;overflow-wrap:anywhere}details[data-wp-disclosure]>:not(summary){margin-block-start:var(--wp-disclosure-gap,12px)}[data-wp-tablist]{display:flex;flex-wrap:wrap;gap:6px;margin-block-end:var(--wp-tabs-gap,12px)}[data-wp-tab]{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:8px 12px;min-height:44px;max-width:100%;overflow-wrap:anywhere;cursor:pointer}[data-wp-tab-presentation=timeline]>[data-wp-tablist]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:4px}[data-wp-tab-presentation=timeline]>[data-wp-tablist]>button{border-radius:0;border-width:3px 0 0;min-height:84px;text-align:start}[data-wp-tab-presentation=vertical]>[data-wp-tablist]{display:grid;grid-template-columns:1fr;gap:0}[data-wp-tab-presentation=vertical]>[data-wp-tablist]>button{border-radius:0;border-width:0 0 1px;text-align:start}[data-wp-tab-presentation=diagram]>[data-wp-tablist]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}[data-wp-tab-presentation=diagram]>[data-wp-tablist]>button{min-height:72px}[data-wp-form]{display:grid;gap:12px}[data-wp-form-fields]{display:grid;gap:12px;min-width:0}[data-wp-form=columns]>[data-wp-form-fields],[data-wp-form=steps]>[data-wp-form-fields]{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}[data-wp-form] fieldset{min-width:0;margin:0;padding:10px;border:1px solid currentColor;display:grid;gap:10px}[data-wp-form] label{display:grid;gap:5px;min-width:0;overflow-wrap:anywhere}[data-wp-form] input,[data-wp-form] textarea,[data-wp-form] select,[data-wp-form] button{box-sizing:border-box;min-width:0;max-width:100%;width:100%;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:4px;padding:8px;min-height:44px}[data-wp-form] input[type=checkbox]{width:24px;min-height:24px}[data-wp-form] select option{color:#222;background:#fff}[data-wp-form] button{cursor:pointer;font-weight:600}[data-wp-form] :focus-visible{outline:2px solid currentColor;outline-offset:2px}[data-wp-form-note],[data-wp-form-status]{font-size:.875em}[data-wp-form-status]:empty{display:none}[data-wp-table]{border-collapse:collapse;table-layout:fixed;text-align:start}[data-wp-table] caption{text-align:start;padding:8px;font-weight:600;overflow-wrap:anywhere}[data-wp-table] th,[data-wp-table] td{border:1px solid currentColor;padding:6px;vertical-align:top;overflow-wrap:anywhere;white-space:pre-wrap}[data-wp-table] thead th{background:color-mix(in srgb,currentColor 8%,transparent)}[data-wp-tab][aria-selected=true]{font-weight:700;box-shadow:inset 0 -3px currentColor}[data-wp-tab]:focus-visible{outline:2px solid currentColor;outline-offset:3px}[data-wp-panel][hidden]{display:none!important}[data-wp-panel]{margin-block-start:var(--wp-tabs-gap,12px)}[data-wp-slide][hidden]{display:none!important}[data-wp-slide]{margin-block-start:var(--wp-carousel-gap,12px)}[data-wp-carousel-controls]{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}[data-wp-carousel-controls] button{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:8px 12px;min-height:44px;cursor:pointer}[data-wp-carousel-controls] button:disabled{opacity:.5;cursor:default}[data-wp-carousel-controls] button:focus-visible{outline:2px solid currentColor;outline-offset:3px}\n"+base.join("\n")+(mobile.length?"\n@media(max-width:700px){\n"+mobile.join("\n")+"\n}":"")+(opaque.length?"\n@media(prefers-reduced-transparency:reduce),(forced-colors:active){\n"+opaque.join("\n")+"\n}\n@supports not (backdrop-filter:blur(1px)){\n"+opaque.join("\n")+"\n}":"");
  return '<!doctype html>\n<html lang="'+doc.locale+'" dir="'+(doc.locale==="fa"?"rtl":"ltr")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src data:; '+((doc.fonts||[]).length?"font-src data:; ":"")+(widgets?"frame-src 'self'; ":"")+(!preview&&(widgets||needsRuntime||needsTabs||needsCarousel||needsForms)?'script-src '+[widgets?"&#39;nonce-"+nonce+"&#39;":"",needsRuntime?'&#39;sha256-'+layoutRuntimeHash+'&#39;':"",needsTabs?'&#39;sha256-'+tabsRuntimeHash+'&#39;':"",needsCarousel?'&#39;sha256-'+carouselRuntimeHash+'&#39;':"",needsForms?'&#39;sha256-'+formRuntimeHash+'&#39;':""].filter(Boolean).join(" ")+'; ':'')+'base-uri &#39;none&#39;; form-action &#39;none&#39;"><title>'+e(doc.title)+'</title>'+(doc.description?'<meta name="description" content="'+e(doc.description)+'">':'')+'<style>'+styles+'</style></head><body>\n'+WPDetails.filters(lenses)+body+(needsRuntime&&!preview?'\n<script>('+runtimeSource(attachLayout)+')(document);</script>':'')+(needsTabs&&!preview?'\n<script>('+runtimeSource(attachTabs)+')(document);</script>':'')+(needsCarousel&&!preview?'\n<script>('+runtimeSource(attachCarousels)+')(document);</script>':'')+(needsForms&&!preview?'\n<script>('+runtimeSource(attachForms)+')(document);</script>':'')+'\n</body></html>'
 }
 return {sceneLimit,external,webAddress,validDestination:href,themeMap,FORMAT,VERSION,registry,recipes,compositeKinds,colorRoles,imageRatios,tabPresentations,formTypes,validForm,validTable,validPalette,validFace,validFonts,validIdentity,effectiveStyle,snapshotComponent,blank,validate,validateComponent,instanceRoot,instances,masterFor,find,locate,siblings,groupable,effectiveLayout,command,template,history,render,attachLayout,attachTabs,attachCarousels,attachForms,panelGroup,panelKind};
})();
