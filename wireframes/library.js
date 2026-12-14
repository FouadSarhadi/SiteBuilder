'use strict';
const $=id=>document.getElementById(id),params=new URL(location.href).searchParams;
let catalog,choices={},language=params.get('lang')==='fa'?'fa':'en',section,width='fit',preset='baseline';
const label=o=>o[language];
function options(el,items,value){el.replaceChildren(...items.map(([id,name])=>new Option(name,id)));el.value=value}
function urlFor(path,values){const u=new URL(path,location.href);for(const [k,v] of Object.entries(values))u.searchParams.set(k,v);return u.href}
function composeURL(){return urlFor('compose/',{lang:language,preset,...choices})}
function persist(){history.replaceState(null,'',urlFor('./',{lang:language,section,width,preset,...choices}))}
function choose(id,value){choices[id]=value;preset=catalog.presets.find(p=>catalog.sections.every(s=>choices[s.id]===p.choices[s.id]))?.id||'custom';render()}
function applyPreset(id){const p=catalog.presets.find(x=>x.id===id);if(!p)return;choices={...p.choices};preset=p.id;render()}
function render(){
  const s=catalog.sections.find(x=>x.id===section);
  options($('section'),catalog.sections.map(x=>[x.id,label(x)]),section);
  options($('preset'),[...catalog.presets.map(x=>[x.id,label(x)]),['custom','Custom composition']],preset);
  $('language').value=language;$('width').value=width;
  $('section-title').textContent=label(s);$('contract').textContent=s.contract[language==='fa'?1:0];
  $('section-title').dir=$('contract').dir=language==='fa'?'rtl':'ltr';
  $('cards').replaceChildren(...s.variants.map(v=>{
    const card=document.createElement('article');card.className='card'+(choices[s.id]===v.id?' selected':'');
    const title=document.createElement('h3');title.textContent=label(v);
    const desc=document.createElement('p');desc.textContent=language==='fa'?v.descFa:v.desc;
    title.dir=desc.dir=language==='fa'?'rtl':'ltr';
    const scroll=document.createElement('div');scroll.className='frame-scroll';
    const f=document.createElement('iframe');f.title=label(s)+' — '+label(v);f.loading='eager';
    f.src=urlFor('compose/',{lang:language,only:s.id,[s.id]:v.id,notes:'0',embed:'1'});
    if(width!=='fit')f.style.width=width+'px';
    scroll.append(f);
    const actions=document.createElement('div');actions.className='card-actions';
    const a=document.createElement('a');a.href=urlFor('compose/',{lang:language,only:s.id,[s.id]:v.id});a.textContent='Open full preview';
    const b=document.createElement('button');b.type='button';b.textContent=choices[s.id]===v.id?'Selected':'Use in composition';b.setAttribute('aria-pressed',String(choices[s.id]===v.id));b.onclick=()=>choose(s.id,v.id);
    actions.append(a,b);card.append(title,desc,scroll,actions);return card;
  }));
  $('choices').replaceChildren(...catalog.sections.map(s=>{
    const l=document.createElement('label');l.textContent=label(s);const select=document.createElement('select');select.id='choice-'+s.id;options(select,s.variants.map(v=>[v.id,label(v)]),choices[s.id]);select.onchange=()=>choose(s.id,select.value);l.append(select);return l;
  }));
  $('open-composition').href=$('open-selection').href=composeURL();
  $('status').textContent=catalog.sections.reduce((n,s)=>n+s.variants.length,0)+' alternatives across '+catalog.sections.length+' regions · '+catalog.presets.length+' whole-page starting points. Draft only.';
  persist();
}
async function main(){
  const response=await fetch('catalog.json');if(!response.ok)throw Error('Catalog unavailable');catalog=await response.json();
  section=catalog.sections.some(s=>s.id===params.get('section'))?params.get('section'):'home';
  width=['fit','320','390','768','1024','1440','1920'].includes(params.get('width'))?params.get('width'):'fit';
  const p=catalog.presets.find(p=>p.id===params.get('preset'))||catalog.presets[0];choices={...p.choices};preset=p.id;
  for(const s of catalog.sections)if(s.variants.some(v=>v.id===params.get(s.id)))choices[s.id]=params.get(s.id);
  if(!catalog.sections.every(s=>choices[s.id]===p.choices[s.id]))preset='custom';
  $('section').onchange=e=>{section=e.target.value;render()};$('language').onchange=e=>{language=e.target.value;render()};$('width').onchange=e=>{width=e.target.value;render()};$('preset').onchange=e=>applyPreset(e.target.value);$('reset').onclick=()=>applyPreset('baseline');render();
}
main().catch(err=>{$('status').textContent=err.message});
