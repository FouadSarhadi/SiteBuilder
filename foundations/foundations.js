'use strict';
// The production token functions read these inputs. This isolated page does NOT
// load state-storage.js, persist(), or the product presence-state initializer.
let theme='light',mode='full',v14Tone='balanced';
const $=id=>document.getElementById(id),fields=['palette','theme','mode','tone','en','fa','scale','rhythm','material'];
let catalog,revision=0;
function options(id,items){$(id).replaceChildren(...items.map(([v,n])=>new Option(n,v)))}
const sampleText={en:'Make the complex clear. Systems, not screens.',fa:'پیچیدگی را روشن کنیم. پژوهش و طراحی ۱۲۳۴۵۶۷۸۹۰'};
function swatch(label,color){const node=document.createElement('div');node.className='swatch';const block=document.createElement('div');block.className='swatch-color';block.style.backgroundColor=color;block.style.color=best(color);block.textContent=color;const name=document.createElement('code');name.textContent=label;node.append(block,name);return node}
function fontStack(name,lang){return '"'+name+'", '+(lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif')}
async function checkFonts(types,run){
  $('fonts-status').textContent='Checking requested families and weights…';
  const jobs=types.flatMap(([lang,t])=>[[lang,t.display,t.weight],[lang,t.body,400]]);
  const result=await Promise.all(jobs.map(async([lang,family,weight])=>{try{
    const faces=await Promise.race([document.fonts.load(weight+' 24px "'+family+'"',sampleText[lang]),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),5000))]);
    return {lang,family,weight,loaded:faces.length>0&&faces.every(f=>f.status==='loaded')};
  }catch{return {lang,family,weight,loaded:false}}}));
  if(run!==revision)return;
  $('fonts-status').textContent=result.map(x=>x.family+' '+x.weight+': '+(x.loaded?'loaded face':'fallback / unverified')).join(' · ')+' · Glyph rendering requires browser inspection.';
  $('fonts-status').dataset.checked='true';$('fonts-status').dataset.loaded=String(result.every(x=>x.loaded));window.foundationFontEvidence=result;
}
function render(){
  const s=Object.fromEntries(fields.map(k=>[k,$(k).value]));theme=s.theme;mode=s.mode;v14Tone=s.tone;
  const palette=PRESETS.find(p=>p.id===s.palette);const t=tokens(palette,theme,mode);
  const root=$('specimens');for(const [k,v] of Object.entries(t))root.style.setProperty(k,v);
  const rhythm=catalog.rhythms.find(x=>x.id===s.rhythm),scale=catalog.scales.find(x=>x.id===s.scale),material=catalog.materials.find(x=>x.id===s.material);
  for(const node of [root,$('geometry')])for(const [k,v] of Object.entries({'--sample-gap':rhythm.gap+'px','--sample-section':rhythm.section+'px','--sample-pad':rhythm.pad+'px'}))node.style.setProperty(k,v);
  for(const [k,v] of Object.entries({'--display-size':scale.display+'px','--heading-size':scale.heading+'px','--body-size':scale.body+'px','--sample-radius':material.radius+'px','--sample-shadow':material.shadow,'--sample-border':material.border}))root.style.setProperty(k,v);
  const types=['en','fa'].map(lang=>[lang,catalog.typography[lang].find(x=>x.id===s[lang])]);
  for(const [lang,type] of types){const node=$(lang+'-sample');for(const [k,v] of Object.entries({'--display-font':fontStack(type.display,lang),'--body-font':fontStack(type.body,lang),'--display-weight':type.weight,'--letter':type.letter}))node.style.setProperty(k,v);node.dataset.material=s.material;$(lang+'-name').textContent=type.display+' / '+type.body}
  $('source-colors').replaceChildren(...palette.colors.map((c,i)=>swatch(['Ink source','Surface source','Brand source','Support source','Paper source'][i],c)));
  $('role-colors').replaceChildren(...catalog.roles.map(k=>swatch(k,t[k])));
  const report=pairs(t);report.push({name:'Feature text / presence feature (diagnostic)',a:t['--paper'],b:t['--presence-feature'],r:ratio(t['--paper'],t['--presence-feature'])});
  $('contrast-summary').textContent=report.filter(p=>p.r>=4.5).length+'/'+report.length+' pairs at least 4.5:1 · minimum '+Math.min(...report.map(p=>p.r)).toFixed(3)+':1';
  $('contrast-pairs').replaceChildren(...report.map(p=>{const row=document.createElement('div');row.className='pair';row.dataset.pass=String(p.r>=4.5);const name=document.createElement('span');name.textContent=p.name;const value=document.createElement('strong');value.className='pair-sample';value.style.color=p.a;value.style.background=p.b;value.textContent=p.r.toFixed(2)+':1';row.append(name,value);return row}));
  $('geometry-values').textContent='Gap '+rhythm.gap+'px · component padding '+rhythm.pad+'px · illustrative section rhythm '+rhythm.section+'px · display maximum '+scale.display+'px';
  const url=new URL(location.href);for(const [k,v] of Object.entries(s))if(v===catalog.default[k])url.searchParams.delete(k);else url.searchParams.set(k,v);history.replaceState(null,'',url);
  $('status').textContent=PRESETS.length+' real palettes · '+palette.name+' · 8 candidate type systems · provisional';
  window.foundationEvidence={inputs:s,tokens:t,pairs:report};
  $('fonts-status').dataset.checked='false';checkFonts(types,++revision);
}
async function main(){
  const r=await fetch('catalog.json');if(!r.ok)throw Error('Foundation catalog unavailable');catalog=await r.json();
  options('palette',PRESETS.map(p=>[p.id,p.name]));for(const lang of ['en','fa'])options(lang,catalog.typography[lang].map(t=>[t.id,t.name]));
  for(const [key,list] of [['rhythm','rhythms'],['scale','scales'],['material','materials']])options(key,catalog[list].map(x=>[x.id,x.name]));
  const q=new URL(location.href).searchParams;for(const k of fields){const v=q.get(k);$(k).value=[...$(k).options].some(o=>o.value===v)?v:catalog.default[k];$(k).onchange=render}
  $('reset').onclick=()=>{for(const k of fields)$(k).value=catalog.default[k];render()};
  document.querySelector('.grid-ruler').replaceChildren(...Array.from({length:12},()=>document.createElement('span')));
  $('motion').onclick=()=>{const marker=$('motion-marker');marker.classList.remove('playing');void marker.offsetWidth;if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('motion-status').textContent='Reduced motion: no animation.';return}marker.classList.add('playing');$('motion-status').textContent='320ms optional transition.'};
  render();document.documentElement.dataset.ready='true';
}
main().catch(e=>{$('status').textContent=e.message;document.documentElement.dataset.ready='error'});
