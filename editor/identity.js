'use strict';
const WPIdentity=(()=>{
 const defaults=()=>({first:'SD',second:'M',mark:'none',logo:''});
 const marks={none:'',signal:'◈',diamond:'◆',asterisk:'✳',upload:''};
 const safeLogo=v=>typeof v==='string'&&v.length<=350000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
 function clean(raw){
  if(!raw||typeof raw.first!=='string'||!raw.first.trim()||typeof raw.second!=='string'||!Object.hasOwn(marks,raw.mark))return null;
  const logo=safeLogo(raw.logo)?raw.logo:'';
  if(raw.mark==='upload'&&!logo)return null;
  return {first:raw.first.trim().slice(0,20),second:raw.second.trim().slice(0,20),mark:raw.mark,logo}
 }
 const native=new WeakMap(),applied=new WeakMap();
 function wordmark(host,id,decorative=false){
  const doc=host.ownerDocument,mark=doc.createElement('span'),name=doc.createElement('span'),accent=doc.createElement('b');
  mark.className='wp-brand-mark';mark.setAttribute('aria-hidden','true');
  if(id.mark==='upload'&&id.logo){const img=doc.createElement('img');img.src=id.logo;img.alt='';mark.append(img)}else mark.textContent=marks[id.mark]||'';
  name.className='wp-brand-name';name.dir='auto';name.append(doc.createTextNode(id.first));accent.textContent=id.second+'.';name.append(accent);
  host.replaceChildren();if(id.mark!=='none')host.append(mark);host.append(name);
  if(!decorative)host.setAttribute('aria-label',id.first+id.second+', home')
 }
 function apply(doc,state){
  const id=state.identity,key=id?JSON.stringify(id):'native';
  for(const el of doc.querySelectorAll('.site-header .wordmark,.site-footer .wordmark')){
   if(!native.has(el))native.set(el,{children:[...el.childNodes].map(n=>n.cloneNode(true)),label:el.getAttribute('aria-label')});
   if(applied.get(el)===key)continue;
   if(id){wordmark(el,id);el.classList.add('wp-wordmark')}else{const old=native.get(el);el.replaceChildren(...old.children.map(n=>n.cloneNode(true)));if(old.label===null)el.removeAttribute('aria-label');else el.setAttribute('aria-label',old.label);el.classList.remove('wp-wordmark')}
   el.dataset.wpIdentity=id?'custom':'native';applied.set(el,key)
  }
 }
 function resolve(state,theme,research){
  const d=state.design;
  return StyleEngine.resolve({...d,theme,radii:state.radii,paletteOverride:WPModel.selectedPalette(state)},research.shapeProfiles.find(p=>p.id===d.shape),{backdrop:false,squircle:false,bevel:false,reducedTransparency:true,forcedColors:false});
 }
 function init(api){
  const $=id=>document.getElementById(id),edit=$('identity-dialog'),board=$('board-dialog'),can=$('brand-board-canvas');
  let draft=defaults(),sequence=0,renderSerial=0,boardTheme='light',boardLang='en',boardState=null;
  function msg(id,value){const el=$(id);el.textContent=value;el.hidden=!value}
  function fill(id){draft={...id};$('identity-first').value=id.first;$('identity-second').value=id.second;$('identity-mark').value=id.mark;$('identity-upload').value='';preview()}
  function read(){return {...draft,first:$('identity-first').value,second:$('identity-second').value,mark:$('identity-mark').value}}
  function preview(){
   const current=read(),s=api.state();
   for(const theme of ['light','dark']){
    const host=$('identity-'+theme),ev=resolve(s,theme,api.research);
    host.style.background=ev.vars['--style-bg'];host.style.color=ev.vars['--style-text'];host.style.setProperty('--brand-preview-accent',ev.vars['--style-action']);
    wordmark(host,{...current,mark:current.mark==='upload'&&!current.logo?'none':current.mark},true)
   }
  }
  function openEdit(){sequence++;msg('identity-error','');fill(api.state().identity||defaults());edit.showModal()}
  for(const key of ['first','second','mark'])$('identity-'+key).addEventListener('input',preview);
  $('identity-reset').onclick=()=>{sequence++;fill(defaults());msg('identity-error','')};
  $('identity-upload').onchange=async()=>{
   const f=$('identity-upload').files[0],token=++sequence;if(!f)return;
   try{if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>250000)throw Error('Choose a PNG, JPEG or WebP up to 250 KB.');
    const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(f)});
    const im=new Image();im.src=data;await im.decode();if(im.naturalWidth*im.naturalHeight>16000000||!safeLogo(data))throw Error('Invalid or oversized logo.');
    if(token!==sequence||!edit.open)return;draft.logo=data;$('identity-mark').value='upload';preview();msg('identity-error','')
   }catch(e){if(token===sequence&&edit.open)msg('identity-error',e.message||'Invalid logo file.')}finally{if(token===sequence)$('identity-upload').value=''}
  };
  $('identity-form').onsubmit=e=>{e.preventDefault();const id=clean(read());if(!id){msg('identity-error','Enter a first wordmark part and select a valid mark or upload.');return}api.apply(id);edit.close()};
  $('identity-native').onclick=()=>{api.apply(null);edit.close()};
  $('identity-close').onclick=$('identity-cancel').onclick=()=>edit.close();edit.addEventListener('close',()=>sequence++);
  function text(ctx,value,x,y,width,font,color,dir='ltr'){ctx.direction=dir;ctx.textAlign=dir==='rtl'?'right':'left';ctx.font=font;ctx.fillStyle=color;ctx.fillText(String(value),x,y,width)}
  function rect(ctx,x,y,w,h,fill,edge){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(edge){ctx.strokeStyle=edge;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}}
  async function draw(){
   const serial=++renderSerial,s=boardState;if(!s)return;
   const ctx=can.getContext('2d'),id=s.identity||defaults(),palette=WPModel.selectedPalette(s),lang=boardLang,dir=lang==='fa'?'rtl':'ltr';
   $('board-download').disabled=true;msg('board-status','Rendering brand board…');
   let logo=null;
   if(id.mark==='upload'){try{logo=new Image();logo.src=id.logo;await logo.decode()}catch{logo=null}}
   const t=api.foundation.typography[lang].find(x=>x.id===s.design[lang+'Type']),h=WPFonts.resolve(s,lang,'heading',t.display,t.weight),b=WPFonts.resolve(s,lang,'body',t.body,400);
   const fontsOK=await WPFonts.prepare(document,[h.group,b.group]);
   const fallback=lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif';
   const face=r=>'"'+r.family.replace(/["\\]/g,'')+'", '+fallback;
   const hv=face(h),bv=face(b);
   try{await Promise.all([document.fonts.load(h.weight+' 44px '+hv),document.fonts.load(b.weight+' 22px '+bv)])}catch{}
   if(serial!==renderSerial||!board.open)return;
   const e=resolve(s,boardTheme,api.research),v=e.vars,fg=v['--style-text'],muted=v['--style-sub'],bg=v['--style-bg'],edge=v['--style-decor-edge'],accent=v['--style-action'];
   ctx.clearRect(0,0,1600,1000);rect(ctx,0,0,1600,1000,bg);rect(ctx,0,0,1600,12,accent);
   const tx=(s,x,y,w,font,color=fg,d='ltr')=>text(ctx,s,x,y,w,font,color,d);
   tx('BRAND IDENTITY / COLOR STUDY',64,63,1000,'600 20px Arial',muted);tx('1600 × 1000',1340,63,196,'18px Arial',muted);
   rect(ctx,64,84,1472,1,edge);
   const brand=(x,y,w,vars,size=62)=>{
    const font=h.weight+' '+size+'px '+hv,mark=marks[id.mark];let lead=0;
    if(logo){const factor=Math.min(size/logo.width,size/logo.height);ctx.drawImage(logo,x,y-size,logo.width*factor,logo.height*factor);lead=size+12}
    else if(mark){tx(mark,x,y,size,Math.round(size*.8)+'px Arial',vars['--style-action']);lead=size+4}
    ctx.font=font;const a=ctx.measureText(id.first).width,bb=ctx.measureText(id.second+'.').width,scale=Math.min(1,(w-lead)/Math.max(1,a+bb));
    ctx.save();ctx.translate(x+lead,y);ctx.scale(scale,1);tx(id.first,0,0,1200,font,vars['--style-text']);tx(id.second+'.',a,0,1200,font,vars['--style-action']);ctx.restore()
   };
   brand(64,184,1472,v);tx(palette.name,64,234,1400,'30px Arial');tx(s.design.tone+' presence · '+s.design.mode+' distribution · '+boardTheme+' board',64,270,1400,'20px Arial',muted);
   const names=['Ink','Dark surface','Brand','Support','Paper'];
   for(let i=0;i<5;i++){const x=64+i*296;rect(ctx,x,304,280,130,palette.colors[i],edge);tx(names[i],x,464,280,'600 19px Arial');tx(palette.colors[i],x,492,280,'18px monospace',muted)}
   rect(ctx,64,524,1472,1,edge);tx('LIGHT & DARK APPLICATIONS',64,562,960,'600 19px Arial',muted);tx('TYPE & CONTRAST',1110,562,426,'600 19px Arial',muted);
   for(const [i,theme] of ['light','dark'].entries()){
    const x=64+i*515,tv=resolve(s,theme,api.research).vars;
    rect(ctx,x,584,495,310,tv['--style-bg'],tv['--style-edge']);tx(theme.toUpperCase(),x+24,620,450,'600 15px Arial',tv['--style-sub']);brand(x+24,681,447,tv,36);
    tx(lang==='fa'?'طراحی با هدف و هویت':'Design with purpose.',dir==='rtl'?x+471:x+24,744,447,h.weight+' 34px '+hv,tv['--style-text'],dir);
    tx(lang==='fa'?'نمونهٔ هویت بصری':'A visual identity specimen.',dir==='rtl'?x+471:x+24,784,447,b.weight+' 21px '+bv,tv['--style-sub'],dir);
    rect(ctx,x+24,815,174,48,tv['--style-action']);tx(lang==='fa'?'شروع پروژه':'Start a project',dir==='rtl'?x+182:x+38,845,145,'600 18px '+bv,tv['--style-on-action'],dir)
   }
   tx(lang==='fa'?'آب':'Aa',dir==='rtl'?1536:1110,690,426,h.weight+' 100px '+hv,fg,dir);
   tx((h.group?.name||t.display)+' · '+h.weight,1110,735,426,'19px Arial');tx((b.group?.name||t.body)+' · '+b.weight,1110,766,426,'19px Arial',muted);
   const min=Math.min(...e.pairs.map(p=>p.r));tx('Minimum role ratio '+min.toFixed(2)+':1',1110,833,426,'600 21px Arial');tx('Calculated pairs, not a full audit',1110,864,426,'17px Arial',muted);
   rect(ctx,64,928,1472,1,edge);tx('Illustrative brand study · local project',64,965,1000,'18px Arial',muted);
   $('board-meta').textContent=palette.name+' · '+boardTheme+' · '+lang.toUpperCase();
   msg('board-status',fontsOK?'PNG ready. Candidate web fonts may use fallbacks; check glyph coverage.':'PNG ready with font fallback.');$('board-download').disabled=false
  }
  const renderBoard=()=>draw().catch(e=>msg('board-status',e.message));
  function openBoard(){boardState=WPModel.clone(api.state());boardTheme=boardState.design.theme;boardLang=api.language();$('board-theme').value=boardTheme;$('board-language').value=boardLang;board.showModal();renderBoard()}
  $('board-theme').onchange=()=>{boardTheme=$('board-theme').value;renderBoard()};
  $('board-language').onchange=()=>{boardLang=$('board-language').value;renderBoard()};
  $('board-close').onclick=()=>board.close();board.addEventListener('close',()=>{renderSerial++;boardState=null});
  $('board-download').onclick=()=>can.toBlob(blob=>{if(!blob){msg('board-status','PNG export unavailable.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='brand-board.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)},'image/png');
  return {openEdit,openBoard}
 }
 return {defaults,clean,wordmark,apply,init}
})();