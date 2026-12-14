'use strict';
// A comparison session owns detached full project states. Only two actual
// renderer frames are mounted, on demand; overview cards are lightweight specimens.
const WPCompare=(()=>{
 const MAX=10,clone=WPModel.clone;
 function session(draft){
  let serial=0,items=[];
  const get=id=>items.find(c=>c.id===id);
  function add(name,state){if(items.length>=MAX)return null;const item={id:'candidate-'+(++serial),name:String(name).trim().slice(0,80)||'Concept '+serial,draft:clone(state)};items.push(item);return item.id}
  const a=add('Current draft',draft),b=add('Variation',draft);
  function duplicate(id){const c=get(id);return c?add(c.name+' copy',c.draft):null}
  function remove(id){if(items.length<=2||!get(id))return false;items=items.filter(c=>c.id!==id);return true}
  function move(id,delta){const i=items.findIndex(c=>c.id===id),j=i+delta;if(i<0||j<0||j>=items.length)return false;[items[i],items[j]]=[items[j],items[i]];return true}
  return {get,add,duplicate,remove,move,list:()=>items,initial:[a,b]};
 }
 function init(api){
  const $=id=>document.getElementById(id),dialog=$('compare-dialog'),grid=$('compare-cards'),details=$('compare-detail');
  const el=(tag,cls='',value='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n};
  const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
  const select=(label,options,value,fn)=>{const s=el('select');s.setAttribute('aria-label',label);s.replaceChildren(...options.map(([id,n])=>new Option(n,id)));s.value=value;s.onchange=()=>fn(s.value);return s};
  const field=(label,control)=>{const l=el('label','field',label);l.append(control);return l};
  let work=null,selected=null,pair=[],live=false,views=[],cards=new Map();
  function flags(){return {backdrop:CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)'),squircle:CSS.supports('corner-shape','squircle'),bevel:CSS.supports('corner-shape','bevel'),reducedTransparency:matchMedia('(prefers-reduced-transparency: reduce)').matches,forcedColors:matchMedia('(forced-colors: active)').matches}}
  function message(text){$('compare-message').textContent=text||'';$('compare-message').hidden=!text}
  function label(key,value){return api.options[key]?.find(([v])=>v===value)?.[1]||value}
  function specimen(c){
   const d=c.draft,p=WPModel.selectedPalette(d),e=StyleEngine.resolve({...d.design,radii:d.radii,paletteOverride:p},api.research.shapeProfiles.find(p=>p.id===d.design.shape),flags());
   const box=el('div','compare-specimen');box.dataset.hero=d.variants.home;box.dataset.theme=d.design.theme;
   for(const [k,v] of Object.entries(e.vars))if(k.startsWith('--style-')||k.startsWith('--radius-'))box.style.setProperty(k,v);
   const lang=$('compare-language').value,type=api.foundation.typography[lang].find(t=>t.id===d.design[lang+'Type']);box.dir=lang==='fa'?'rtl':'ltr';box.style.setProperty('--sp-presence',e.vars['--presence-surface']);
   const header=el('div','compare-mini-header',d.identity?d.identity.first+d.identity.second+'.':lang==='fa'?'سودومدیا':'SudoMedia'),line=el('div','compare-mini-nav');line.append(el('i'),el('i'),el('i'));header.append(line);box.append(header);
   const body=el('div','compare-mini-body'),copy=el('div','compare-mini-copy');
   const title=el('strong','compare-mini-title',(d.text[lang]['home:heroTitle']||(lang==='fa'?'طراحی با هدف':'Design with purpose.')).slice(0,90));
   const resolved=WPFonts.resolve(d,lang,'heading',type.display,type.weight);title.style.fontFamily='"'+type.display+'", '+(lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif');title.style.fontWeight=resolved.weight;
   copy.append(title,el('span','compare-mini-line'),el('span','compare-mini-action',lang==='fa'?'بیشتر':'Explore'));
   const art=el('div','compare-mini-art'),asset=d.components['home:art']?.asset||'original';
   // No duplicated photo decoding or full page rendering in overview.
   if(asset==='photo')art.append(el('span','',lang==='fa'?'تصویر':'Photo'));
   else if(asset==='original')art.append(el('div','compare-mini-original'));
   else art.append(WPCanvas.artNode(document,asset,null));
   if(!d.components['home:art']?.removed&&d.variants.home!=='manifesto')body.append(copy,art);else body.append(copy);
   if(!d.removed.includes('home'))box.append(body);else box.append(el('p','compare-mini-removed','Hero removed'));
   const strips=el('div','compare-swatches');for(const code of p.colors){const sw=el('span');sw.style.backgroundColor=code;sw.title=code;strips.append(sw)}box.append(strips);return box
  }
  function updateCard(c){
   const card=cards.get(c.id);if(!card)return;
   card.querySelector('.compare-card-name').textContent=c.name;
   card.querySelector('.compare-thumb').replaceChildren(specimen(c));
   card.querySelector('.compare-meta').textContent=WPModel.selectedPalette(c.draft).name+' · '+label('theme',c.draft.design.theme)+' · '+label('style',c.draft.design.style);
   const layout=api.catalog.sections.find(s=>s.id==='home').variants.find(v=>v.id===c.draft.variants.home)?.en||c.draft.variants.home;
   const l=$('compare-language').value,t=c.draft.typography[l],g=WPFonts.normalFamily(c.draft,t.headingFamily);card.querySelector('.compare-layout-label').textContent=layout+(g?' · '+g.name+' (live preview)':'')
  }
  function buildCard(c){
   const card=el('article','compare-card');card.dataset.candidate=c.id;
   const head=el('div','compare-card-head'),title=el('strong','compare-card-name'),thumb=el('div','compare-thumb'),meta=el('p','compare-meta'),layout=el('span','compare-layout-label');
   const edit=btn('Edit',()=>choose(c.id));edit.className='compare-edit';head.append(title,edit);
   const actions=el('div','compare-card-actions');
   const duplicate=btn('Duplicate',()=>{const id=work.duplicate(c.id);if(id){selected=id;render()}});
   const before=btn('‹',()=>{if(work.move(c.id,-1))render()});before.setAttribute('aria-label','Move candidate earlier');
   const after=btn('›',()=>{if(work.move(c.id,1))render()});after.setAttribute('aria-label','Move candidate later');
   const remove=btn('Remove',()=>{if(!work.remove(c.id))return;if(selected===c.id)selected=work.list()[0].id;pair=pair.filter(id=>id!==c.id);if(pair.length<2)pair.push(work.list().find(x=>!pair.includes(x.id)).id);render()});
   actions.append(duplicate,before,after,remove);card.append(head,thumb,meta,layout,actions);cards.set(c.id,card);updateCard(c);return card
  }
  function choose(id){if(!work.get(id))return;selected=id;renderDetail();mark();message('')}
  function mark(){
   const list=work.list();for(let i=0;i<list.length;i++){const c=list[i],card=cards.get(c.id);card.dataset.selected=String(c.id===selected);card.querySelector('.compare-edit').setAttribute('aria-pressed',String(c.id===selected));const b=card.querySelectorAll('.compare-card-actions button');b[0].disabled=list.length>=MAX;b[1].disabled=i===0;b[2].disabled=i===list.length-1;b[3].disabled=list.length<=2}
   $('compare-count').textContent=list.length+' / '+MAX+' candidates';$('compare-add').disabled=list.length>=MAX;$('compare-add-concept').disabled=list.length>=MAX||!api.concepts().length
  }
  function update(key,value){
   const c=work.get(selected);if(!c||!(key==='palette'?WPModel.paletteOptions(c.draft):api.options[key])?.some(([v])=>v===value))return;
   c.draft.design[key]=value;
   if(key==='style'){const r=api.recipes.find(r=>r.id===value);for(const field of api.recipeFields)c.draft.design[field]=r[field]}
   updateCard(c);renderDetail();refreshLive(c.id);message('')
  }
  function renderDetail(){
   const scroll=details.querySelector('.compare-detail-controls')?.scrollTop||0;const c=work.get(selected);details.replaceChildren();if(!c)return;
   const title=el('h3','','Edit candidate'),name=el('input');name.id='compare-name';name.maxLength=80;name.value=c.name;name.onchange=()=>{c.name=name.value.trim().slice(0,80)||c.name;name.value=c.name;updateCard(c);refreshPairOptions()};
   details.append(title,field('Name',name),el('p','hint','Only this candidate changes. The active project and other candidates remain unchanged.'));
   const controls=el('div','compare-detail-controls');
   for(const key of ['palette','theme','mode','tone','enType','faType','style','shape','surface','border','elevation','rhythm','transparency']){
    const s=select(api.labels[key],key==='palette'?WPModel.paletteOptions(c.draft):api.options[key],c.draft.design[key],value=>{update(key,value);details.querySelector('[data-compare-field="'+key+'"]')?.focus({preventScroll:true})});s.dataset.compareField=key;controls.append(field(api.labels[key],s))
   }
   for(const l of ['en','fa'])for(const r of ['heading','body']){
    const t=c.draft.typography[l],groups=WPFonts.families(c.draft).filter(g=>g.faces.some(f=>f.style==='normal')),g=WPFonts.normalFamily(c.draft,t[r+'Family']);
    if(!groups.length&&!t[r+'Weight'])continue;
    const prefix=l.toUpperCase()+' '+r;
    const family=select(prefix+' family',[['','Inherit type system'],...groups.map(g=>[g.key,g.name])],t[r+'Family']||'',v=>{WPFonts.set(c.draft,l,r,'family',v);updateCard(c);renderDetail();refreshLive(c.id)});family.dataset.compareFont=l+'-'+r+'-family';
    const native=api.foundation.typography[l].find(x=>x.id===c.draft.design[l+'Type']),builtin=r==='heading'?native.display:native.body,known={'Manrope':[400,600,700],'Source Serif 4':[400,600,700],'Space Grotesk':[400,600,700],'IBM Plex Sans':[400,600,700],'Vazirmatn':[400,700,800],'Amiri':[400,700],'Noto Sans Arabic':[400,700],'Noto Naskh Arabic':[400,700]};
    const weights=g?WPFonts.weights(g):known[builtin]||[400,700];
    const weight=select(prefix+' weight',[['','Default'],...weights.map(w=>[String(w),String(w)])],String(t[r+'Weight']||''),v=>{WPFonts.set(c.draft,l,r,'weight',v);updateCard(c);refreshLive(c.id)});weight.dataset.compareFont=l+'-'+r+'-weight';
    controls.append(field(prefix+' family',family),field(prefix+' weight',weight))
   }
   for(const region of api.catalog.sections){
    const s=select(region.en+' layout',region.variants.map(v=>[v.id,v.en]),c.draft.variants[region.id],value=>{c.draft.variants[region.id]=value;updateCard(c);refreshLive(c.id)});s.dataset.compareRegion=region.id;controls.append(field(region.en+' layout',s))
   }
   details.append(controls);controls.scrollTop=scroll;
   const actions=el('div','compare-detail-actions');
   const save=btn('Save as concept',async()=>{const currentSession=work;save.disabled=true;message('Saving concept…');try{const result=await api.saveConcept(c.name,clone(c.draft));if(work!==currentSession)return;message(result.message);refreshSources()}catch(e){if(work===currentSession)message('Could not save concept: '+e.message)}finally{save.disabled=false}});save.id='compare-save-concept';
   const apply=btn('Apply candidate',()=>{const draft=clone(c.draft);dialog.close();api.apply(draft)},'primary');apply.id='compare-apply';actions.append(save,apply);details.append(actions)
  }
  function refreshSources(){
   const s=$('compare-concept-source'),value=s.value;s.replaceChildren(...api.concepts().map(c=>new Option(c.name,c.id)));if([...s.options].some(o=>o.value===value))s.value=value;
   $('compare-add-concept').disabled=!s.options.length||work.list().length>=MAX
  }
  function refreshPairOptions(){
   for(let i=0;i<2;i++){const s=$('compare-slot-'+i);s.replaceChildren(...work.list().filter(c=>c.id!==pair[1-i]).map(c=>new Option(c.name,c.id)));s.value=pair[i]}
  }
  function disposeLive(){for(const v of views)v.canvas.dispose();views=[];$('compare-live-grid').replaceChildren()}
  function createLive(){
   disposeLive();if(!live)return;
   const host=$('compare-live-grid');
   for(let i=0;i<2;i++){
    const wrapper=el('section','compare-live-card'),title=el('h3','','Candidate '+(i+1)),status=el('p','hint','Rendering…'),viewport=el('div','compare-viewport'),stage=el('div','compare-stage'),frame=el('iframe');
    frame.title='Live comparison '+(i+1);frame.dataset.compareFrame=String(i);stage.append(frame);viewport.append(stage);wrapper.append(title,status,viewport);host.append(wrapper);
    const canvas=WPCanvas.create(frame,stage,viewport,{loading:()=>{status.textContent='Rendering…';wrapper.dataset.ready='loading'},ready:()=>{status.textContent='Live project preview';wrapper.dataset.ready='true'},error:msg=>{status.textContent=msg;wrapper.dataset.ready='error'},key:()=>{}},{readOnly:true});
    canvas.setEditing(false);views.push({canvas,title,status,wrapper,id:null})
   }
   refreshLive()
  }
  function refreshLive(changed=null){
   if(!live||views.length!==2)return;const width=$('compare-width').value,lang=$('compare-language').value;
   for(let i=0;i<2;i++){const c=work.get(pair[i]),v=views[i];v.title.textContent=c.name;
    if(changed&&changed!==c.id&&v.id===c.id)continue;
    v.canvas.setViewport(width);v.canvas.render(c.draft,lang,false);v.id=c.id
   }
  }
  function render(){
   const list=work.list();cards=new Map();const frag=document.createDocumentFragment();for(const c of list)frag.append(buildCard(c));grid.replaceChildren(frag);mark();renderDetail();refreshSources();refreshPairOptions();refreshLive()
  }
  function open(){
   if(dialog.open)return;work=session(api.state());selected=work.initial[1];pair=[...work.initial];live=false;$('compare-live').checked=false;$('compare-live-section').hidden=true;$('compare-language').value=api.language();$('compare-width').value='1440';message('');render();dialog.showModal()
  }
  $('compare-button').onclick=open;$('compare-close').onclick=$('compare-cancel').onclick=()=>dialog.close();
  $('compare-add').onclick=()=>{const id=work.add('Variation '+(work.list().length+1),api.state());if(id){selected=id;render()}};
  $('compare-add-concept').onclick=()=>{const id=$('compare-concept-source').value,c=api.concepts().find(x=>x.id===id),draft=api.concept(id);if(c&&draft){const added=work.add(c.name,draft);if(added){selected=added;render()}}};
  $('compare-live').onchange=()=>{live=$('compare-live').checked;$('compare-live-section').hidden=!live;if(live)createLive();else disposeLive()};
  for(let i=0;i<2;i++)$('compare-slot-'+i).onchange=()=>{pair[i]=$('compare-slot-'+i).value;refreshPairOptions();refreshLive()};
  $('compare-swap').onclick=()=>{pair.reverse();refreshPairOptions();refreshLive()};
  $('compare-width').onchange=()=>refreshLive();$('compare-language').onchange=()=>{for(const c of work.list())updateCard(c);refreshLive()};
  dialog.addEventListener('close',()=>{disposeLive();grid.replaceChildren();details.replaceChildren();cards.clear();work=null;live=false;$('compare-button').focus()});
  return {open};
 }
 return {session,init,MAX};
})();