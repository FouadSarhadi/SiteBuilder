'use strict';
// Native scene definitions; no imported DOM, CSS or executable source.
const WPTemplates=(()=>{
 const supported={header:["inline","centered","editorial"],home:["split","centered","manifesto","asymmetric"],services:["cards","list","showcase"],work:["featured"],studio:["split"],approach:["tabs"],pricing:["cards"],insights:["grid"],contact:["split"],footer:["directory"]};
 const count=Object.values(supported).reduce((n,a)=>n+a.length,0);
 const D=WPTemplateData,roles={bg:"background",surface:"surface",accent:"accent",tint:"tint"};
 function build(choices={},locale="en",design=null){
  if(!["en","fa"].includes(locale))throw Error("Invalid template language");
  const lang=locale==="fa"?1:0,c=(key,fallback=key)=>D.copy[key]?.[lang]??fallback,bi=(en,fa)=>lang?fa:en;
  let d=WPScene.blank();d.locale=locale;d.title=bi("SudoMedia — agency concept","سودومدیا — طرح آژانس");d.description=c("heroBody");
  if(design)d.design=JSON.parse(JSON.stringify(design));
  const links=[],targets={};
  const add=(parent,kind,patch={})=>{const id="n"+d.nextId;d=WPScene.command(d,{op:"add",parent,kind});const n=WPScene.find(d.root,id);
   // Remove seeded children when a canonical template specifies its own children.
   if(["navbar","card","accordion"].includes(kind))n.children=[];
   const {layout,style,...rest}=patch;Object.assign(n,rest);Object.assign(n.layout,layout||{});Object.assign(n.style,style||{});return id};
  const ref=id=>WPScene.find(d.root,id);
  const bind=role=>({fillToken:role,colorToken:role,fill:d.design?.roles[role].fill||({background:"#ffffff",surface:"#f1f5f2",accent:"#285a4b",tint:"#e5efe9"}[role]),color:d.design?.roles[role].color||(role==="accent"?"#ffffff":"#23332d")});
  const text=(p,key,size=16,tag="p",style={})=>add(p,tag.startsWith("h")?"heading":"text",{tag,name:key,text:c(key),layout:{width:null},style:{fontSize:size,...style}});
  const heading=(p,key,size=32,tag="h2")=>text(p,key,size,tag,{fontWeight:600,lineHeight:120});
  const plain=(p,label,size=16,style={})=>add(p,"text",{name:label.slice(0,80),text:label,layout:{width:null},style:{fontSize:size,...style}});
  const box=(p,name,layout={},style={})=>add(p,"box",{name,layout:{width:null,padding:0,gap:12,...layout},style:{fill:null,...style}});
  const grid=(p,name,columns=2)=>box(p,name,{mode:"grid",columns,mobile:{columns:1},gap:20});
  const link=(p,key,to,primary=false)=>{const id=add(p,primary?"button":"link",{name:key,text:c(key),href:"#page",layout:{width:"fit",padding:primary?12:4},style:primary?{...bind("accent"),radius:8}:{fontWeight:500}});links.push([id,to]);return id};
  const image=(p,id)=>add(p,"image",{name:WPTemplateAssets[id].label[lang],art:id,alt:WPTemplateAssets[id].label[lang],layout:{width:null,minHeight:0},style:{radius:8}});
  const disclosure=(p,label,body)=>{const id=add(p,"accordion",{name:label,disclosure:{label:c(label),open:false},layout:{width:null,minHeight:0,padding:8},style:{fill:null}});text(id,body,15);return id};
  const section=(key,tag="section")=>{const sec=D.sections.find(s=>s.id===key),id=add("page","section",{tag,name:sec[locale],layout:{width:null,maxWidth:1200,minHeight:0,padding:32,gap:20,mobile:{padding:16}},style:{fill:null}});targets[key]=id;return id};
  const intro=(p,prefix)=>{text(p,prefix+"Label",12,"p",{fontWeight:600});heading(p,prefix+"Title");text(p,prefix+"Body")};
  const choice=key=>{const value=choices[key]||D.presets[0].choices[key];if(!supported[key].includes(value))throw Error("Variant not migrated yet: "+key+"/"+value);return value};
  const panel=(tabs,index,name)=>{const current=ref(tabs);if(index>=current.children.length)d=WPScene.command(d,{op:"addTabPanel",id:tabs});const p=ref(tabs).children[index];p.name=name;p.children=[];return p.id};
  const tabGroup=(p,name)=>add(p,"tabs",{name,tabSettings:{label:name,initial:0},layout:{width:null,padding:12},style:{...bind("surface"),radius:8}});
  const root=d.root;Object.assign(root.layout,{align:"center",padding:16,gap:20});Object.assign(root.style,bind("background"));
  let v=choice("header"),h=section("header","header");Object.assign(ref(h).layout,{mode:v==="inline"?"row":"stack",align:"center",justify:"space-between",padding:16});
  const brand=plain(h,"SudoMedia",v==="editorial"?30:24,{fontWeight:700});ref(brand).layout.width="fit";
  const nav=add(h,"navbar",{name:bi("Primary navigation","ناوبری اصلی"),layout:{width:v==="inline"?"fit":null,mode:"row",justify:v==="centered"?"center":"start",padding:0},style:{fill:null}});delete ref(nav).layout.mobile;
  for(const [key,to] of [["navServices","services"],["navWork","work"],["navApproach","approach"],["navPricing","pricing"]])link(nav,key,to);link(h,"start","contact",true);
  v=choice("home");h=section("home");text(h,"heroLabel",12,"p",{fontWeight:600});const layout=v==="split"||v==="asymmetric"?grid(h,"Hero layout"):box(h,"Hero layout",{align:"center"});const cp=box(layout,"Hero copy",{gap:20,maxWidth:v==="manifesto"?900:null,align:v==="centered"?"center":"stretch"});
  const hh=heading(cp,"heroTitle",v==="manifesto"?48:40,"h1");if(v==="centered")ref(hh).style.textAlign="center";const hb=text(cp,"heroBody",18);if(v==="centered")ref(hb).style.textAlign="center";const acts=box(cp,"Actions",{mode:"row",justify:v==="centered"?"center":"start"});link(acts,"start","contact",true);link(acts,"viewWork","work");if(v!=="manifesto"){const img=image(layout,v==="centered"?"responsiveStudy":v==="asymmetric"?"searchConsole":"brandSystem");if(v==="asymmetric")ref(img).layout.maxWidth=360;if(v==="centered")ref(img).layout.maxWidth=800}
  v=choice("services");h=section("services");intro(h,"services");const serviceKeys=["seo","web","strategy"];let sg=v==="cards"?grid(h,"Service cards",3):v==="showcase"?tabGroup(h,bi("Services","خدمات")):box(h,"Service list");
  serviceKeys.forEach((key,i)=>{const item=v==="showcase"?panel(sg,i,c(key)):box(sg,c(key),{padding:16,gap:10},{...bind("surface"),radius:8});plain(item,"0"+(i+1),12);heading(item,key,22,"h3");text(item,key+"Body");disclosure(item,"scope",key+"Detail");if(v==="showcase")image(item,["searchConsole","responsiveStudy","processMap"][i])});
  choice("work");h=section("work");intro(h,"work");const featured=grid(h,"Featured case");image(featured,"brandSystem");const fc=box(featured,"Forma");heading(fc,"forma",24,"h3");text(fc,"formaBody");disclosure(fc,"concept","formaDetail");const support=grid(h,"Supporting cases");for(const [key,asset] of [["orbit","searchConsole"],["aperture","materialStudy"]]){const card=box(support,c(key),{padding:12},{...bind("surface"),radius:8});image(card,asset);heading(card,key,22,"h3");disclosure(card,"concept",key+"Detail")}
  choice("studio");h=section("studio");const st=grid(h,"Studio layout");const statement=box(st,"Statement");intro(statement,"studio");const principles=box(st,"Principles",{padding:16},{...bind("tint"),radius:8});for(let i=1;i<=3;i++)text(principles,"principle"+i,18);
  choice("approach");h=section("approach");intro(h,"process");const steps=tabGroup(h,bi("Project stages","مراحل پروژه"));D.stages[locale].forEach(([name,desc],i)=>{const p=panel(steps,i,name);plain(p,desc);image(p,"processMap")});
  choice("pricing");h=section("pricing");intro(h,"pricing");const plans=grid(h,"Engagements",3);for(let i=1;i<=3;i++){const p=box(plans,c("plan"+i),{padding:16},{...bind(i===2?"tint":"surface"),radius:8});heading(p,"plan"+i,22,"h3");text(p,"plan"+i+"Body");link(p,"discuss","contact",i===2)}disclosure(h,"compareScope","scopeNote");
  choice("insights");h=section("insights");intro(h,"insights");const journal=grid(h,"Journal",3);["searchNote","designNote","growthNote"].forEach((key,i)=>{const p=box(journal,"Article "+(i+1),{padding:12},{...bind("surface"),radius:8});image(p,["searchConsole","brandSystem","processMap"][i]);heading(p,"note"+(i+1),20,"h3");disclosure(p,"read",key)});
  choice("contact");h=section("contact");const contact=grid(h,"Contact layout");const msg=box(contact,"Introduction");intro(msg,"contact");const brief=box(contact,bi("Illustrative brief","شرح پروژه نمونه"),{padding:16},{...bind("surface"),radius:8});text(brief,"brief",18);for(const [key,fallback] of [["name",bi("Name","نام")],["email",bi("Email","ایمیل")],["interest",bi("Service of interest","خدمت مورد نظر")],["message",""]])plain(brief,c(key,fallback));text(brief,"submit",13);
  choice("footer");h=section("footer","footer");Object.assign(ref(h).layout,{mode:"row",justify:"space-between",align:"center"});plain(h,"SudoMedia",20,{fontWeight:700});const fl=box(h,"Footer links",{mode:"row",width:"fit"});for(const [key,to] of [["navServices","services"],["navWork","work"],["navPricing","pricing"]])link(fl,key,to);text(h,"footer",13);
  for(const [id,to] of links)ref(id).href="#"+(targets[to]||"page");
  return WPScene.validate(d)
 }
 return {supported,count,build,data:D}
})();