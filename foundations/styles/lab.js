'use strict';
const $=id=>document.getElementById(id),q=new URL(location.href).searchParams;
const fields=['style','compare','palette','theme','mode','tone','language','type','layout','shape','surface','border','elevation','rhythm','transparency'];
const recipeFields=['shape','surface','border','elevation','rhythm'];
let research,config,foundation;
const mqTransparency=matchMedia('(prefers-reduced-transparency: reduce)'),mqForced=matchMedia('(forced-colors: active)');
const flags=()=>({backdrop:CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)'),squircle:CSS.supports('corner-shape','squircle'),bevel:CSS.supports('corner-shape','bevel'),reducedTransparency:mqTransparency.matches,forcedColors:mqForced.matches});
const copy={
en:{title:'Make the complex clear.',intro:'A thoughtful design connects a clear idea to a useful experience.',brand:'SUDOMEDIA.',contact:'Project brief',primary:'Explore details',secondary:'Selected option',disabled:'Unavailable',chip:'Design system',art:'Optional artwork region',heading:'Clarity in practice',body:'Shared content and controls, different visual treatment.',tab1:'Overview',tab2:'Scope',tabBody1:'Explore the proposition and its outcome.',tabBody2:'Review discovery, design and delivery.',name:'Project name',placeholder:'Example project',validate:'Check demo brief',empty:'Enter a project name. Nothing was sent.',success:'Demo validated. Nothing was sent.',dialogTitle:'Project brief preview',dialogBody:'This is a specimen dialog. No data is collected or transmitted.',close:'Close',label:'Specimen'},
fa:{title:'پیچیدگی را روشن کنیم.',intro:'طراحی سنجیده، ایده‌ای روشن را به تجربه‌ای کاربردی پیوند می‌دهد.',brand:'SUDOMEDIA.',contact:'شرح پروژه',primary:'مشاهده جزئیات',secondary:'گزینه منتخب',disabled:'غیرفعال',chip:'سیستم طراحی',art:'جایگاه اختیاری تصویر',heading:'وضوح در عمل',body:'محتوا و کنترل‌های مشترک، با جلوه بصری متفاوت.',tab1:'مرور',tab2:'دامنه',tabBody1:'پیشنهاد و خروجی آن را بررسی کنید.',tabBody2:'شناخت، طراحی و تحویل را مرور کنید.',name:'نام پروژه',placeholder:'پروژه نمونه',validate:'بررسی فرم نمایشی',empty:'نام پروژه را وارد کنید. هیچ داده‌ای ارسال نشد.',success:'نمونه معتبر است. هیچ داده‌ای ارسال نشد.',dialogTitle:'پیش‌نمایش شرح پروژه',dialogBody:'این پنجره فقط نمونه است. هیچ داده‌ای دریافت یا ارسال نمی‌شود.',close:'بستن',label:'نمونه'}
};
function opt(id,items,value){const el=$(id);el.replaceChildren(...items.map(([v,n])=>new Option(n,v)));if(items.some(([v])=>v===value))el.value=value}
function recipe(id){return config.recipes.find(r=>r.id===id)}
function meta(id){return research.styles.find(r=>r.id===id)}
function profile(id){return research.shapeProfiles.find(r=>r.id===id)}
function applyRecipe(id){const r=recipe(id);for(const key of recipeFields)$(key).value=r[key];for(const key of StyleEngine.components){$('radius-'+key).value='';$('radius-'+key).setCustomValidity('')}}
function getState(){return {...Object.fromEntries(fields.map(key=>[key,$(key).value])),radii:Object.fromEntries(StyleEngine.components.filter(key=>$('radius-'+key).value!=='').map(key=>[key,$('radius-'+key).value]))}}
function validRadius(v){return v===''||(/^\d+$/.test(v)&&(+v<=64||+v===9999))}
function setTypes(language,value){opt('type',foundation.typography[language].map(t=>[t.id,t.name]),value)}
function save(s){const u=new URL(location.href);for(const key of fields)u.searchParams.set(key,s[key]);for(const key of StyleEngine.components){const name='r-'+key;if(key in s.radii)u.searchParams.set(name,s.radii[key]);else u.searchParams.delete(name)}history.replaceState(null,'',u)}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function button(text,cls=''){const b=node('button',cls,text);b.type='button';return b}
function specimen(s,key){
  const evidence=StyleEngine.resolve(s,profile(s.shape),flags()),t=copy[s.language],type=foundation.typography[s.language].find(x=>x.id===s.type);
  const wrap=node('article','specimen-wrap');wrap.dataset.slot=key;
  const title=node('div','specimen-label');title.append(node('strong','',meta(s.style).name),node('span','',profile(s.shape).name+' · '+s.surface+' · '+s.layout));
  const main=node('div','specimen');main.dataset.style=s.style;main.dataset.rhythm=s.rhythm;main.dataset.surface=s.surface;main.dataset.elevation=s.elevation;main.dataset.border=s.border;main.dataset.transparent=String(evidence.transparent);main.dataset.corner=evidence.corner;main.lang=s.language;main.dir=s.language==='fa'?'rtl':'ltr';
  for(const [k,v] of Object.entries(evidence.vars))main.style.setProperty(k,v);
  const font=(n)=>'"'+n+'", '+(s.language==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif');
  main.style.setProperty('--body-font',font(type.body));main.style.setProperty('--display-font',font(type.display));main.style.setProperty('--display-weight',type.weight);
  const nav=node('div','spec-nav'),brand=node('span','brand',t.brand),navActions=node('div','spec-actions'),open=button(t.contact,'open-dialog');navActions.append(node('span','chip',t.chip),open);nav.append(brand,navActions);
  const stage=node('div','stage');stage.dataset.layout=s.layout;
  const hero=node('section','panel hero-panel'),actions=node('div','spec-actions'),primary=button(t.primary,'primary'),selected=button(t.secondary,'selection-toggle');selected.setAttribute('aria-pressed','true');selected.onclick=()=>selected.setAttribute('aria-pressed',String(selected.getAttribute('aria-pressed')!=='true'));const disabled=button(t.disabled);disabled.disabled=true;actions.append(primary,selected,disabled);hero.append(node('h2','',t.title),node('p','sub',t.intro),actions);
  const card=node('section','panel detail-panel'),media=node('div','media',t.art),icon=node('span','icon-sample','✦');icon.setAttribute('aria-hidden','true');const tabs=node('div','tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',t.heading);const a=button(t.tab1),b=button(t.tab2),tabBody=node('p','sub tab-body',t.tabBody1);a.dataset.tab='overview';b.dataset.tab='scope';
  function selectTab(scope){a.setAttribute('aria-pressed',String(!scope));b.setAttribute('aria-pressed',String(scope));tabBody.textContent=scope?t.tabBody2:t.tabBody1}
  a.onclick=()=>selectTab(false);b.onclick=()=>selectTab(true);selectTab(false);tabs.append(a,b);card.append(media,icon,node('h3','',t.heading),node('p','sub',t.body),tabs,tabBody);primary.onclick=()=>{selectTab(true);b.focus({preventScroll:true})};
  const form=node('form','panel form-panel');form.noValidate=true;
  const label=node('label','',t.name),input=node('input');input.type='text';input.required=true;input.placeholder=t.placeholder;input.autocomplete='off';input.setAttribute('aria-describedby',key+'-feedback');label.append(input);
  const submit=node('button','primary',t.validate);submit.type='submit';const feedback=node('p','error');feedback.id=key+'-feedback';feedback.setAttribute('role','status');feedback.hidden=true;
  form.append(label,submit,feedback);form.onsubmit=event=>{event.preventDefault();const valid=Boolean(input.value.trim());input.setAttribute('aria-invalid',String(!valid));feedback.textContent=valid?t.success:t.empty;feedback.hidden=false;if(!valid)input.focus()};
  stage.append(hero,card,form);
  const dialog=node('dialog');dialog.setAttribute('aria-labelledby',key+'-dialog-title');const dh=node('h3','',t.dialogTitle);dh.id=key+'-dialog-title';const close=button(t.close,'close-dialog');dialog.append(dh,node('p','',t.dialogBody),close);open.onclick=()=>dialog.showModal();close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
  main.append(nav,stage,dialog);wrap.append(title,main);
  return {wrap,evidence};
}
function render(){
  const s=getState(),r=recipe(s.style),active=specimen(s,'active');
  const result=[active];if(s.compare!=='none')result.push(specimen({...s,style:s.compare,...Object.fromEntries(recipeFields.map(k=>[k,recipe(s.compare)[k]])),radii:{}},'reference'));
  $('specimens').classList.toggle('comparing',result.length===2);$('specimens').replaceChildren(...result.map(x=>x.wrap));
  $('contrast').replaceChildren(...result.flatMap((item,i)=>item.evidence.pairs.map(p=>{const row=node('div','pair');const target=p.target||4.5;row.dataset.pass=String(p.r>=target);row.append(node('span','',(i?'Reference: ':'Active: ')+p.name),node('strong','',p.r.toFixed(2)+':1'));return row})));
  const changed=recipeFields.some(k=>s[k]!==r[k])||Object.keys(s.radii).length>0;
  $('status').textContent=config.recipes.length+' implemented review recipes · '+research.shapeProfiles.length+' shape profiles · '+PRESETS.length+' real palettes · '+(changed?'Custom overrides':'Recipe defaults');
  $('features').textContent='Active surface: '+(active.evidence.transparent?'bounded translucent backdrop':active.evidence.glass?'opaque fallback':'solid')+' · Corners: '+active.evidence.corner+' · '+meta(s.style).risk;
  window.styleEvidence={state:s,active:active.evidence,reference:result[1]?.evidence||null};save(s);
  const full=new URL('../../wireframes/compose/',location.href);
  for(const key of ['style','palette','theme','mode','tone','shape','surface','border','elevation','rhythm','transparency'])full.searchParams.set(key,s[key]);
  full.searchParams.set('lang',s.language);full.searchParams.set(s.language+'Type',s.type);
  for(const [key,value] of Object.entries(s.radii))full.searchParams.set('r-'+key,value);
  $('full-composition').href=full.href;
}
async function main(){
  [research,config,foundation]=await Promise.all(['../style-research.json','recipes.json','../catalog.json'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error(path+' unavailable');return r.json()}));
  const styles=config.recipes.map(r=>[r.id,meta(r.id).name]);
  opt('style',styles);opt('compare',[['none','No comparison'],...styles]);opt('palette',PRESETS.map(p=>[p.id,p.name]));opt('layout',config.layouts);opt('shape',research.shapeProfiles.map(r=>[r.id,r.name]));opt('surface',config.surfaces);opt('border',config.borders);opt('elevation',config.elevations);opt('rhythm',foundation.rhythms.map(r=>[r.id,r.name]));
  for(const key of StyleEngine.components){const l=node('label','',key[0].toUpperCase()+key.slice(1)),input=node('input');input.id='radius-'+key;input.type='number';input.min='0';input.max='9999';input.step='1';input.placeholder='Profile default';input.onchange=()=>{if(!validRadius(input.value)){input.setCustomValidity('Use 0–64 or 9999.');input.reportValidity();input.value='';input.setCustomValidity('')}render()};l.append(input);$('radii').append(l)}
  for(const key of fields.filter(k=>!recipeFields.includes(k)&&k!=='type')){const el=$(key),v=q.get(key);el.value=[...el.options].some(o=>o.value===v)?v:config.defaults[key]}
  setTypes($('language').value,q.get('type')||config.defaults.type);applyRecipe($('style').value);
  for(const key of recipeFields){const el=$(key),v=q.get(key);if([...el.options].some(o=>o.value===v))el.value=v}
  for(const key of StyleEngine.components){const v=q.get('r-'+key);if(v!==null&&validRadius(v))$('radius-'+key).value=v}
  for(const key of fields)$(key).onchange=()=>{if(key==='style')applyRecipe($('style').value);if(key==='language')setTypes($('language').value,$('type').value);render()};
  $('reset-style').onclick=()=>{applyRecipe($('style').value);render()};
  $('reset-all').onclick=()=>{for(const [key,v] of Object.entries(config.defaults))if(key!=='type')$(key).value=v;setTypes($('language').value,config.defaults.type);applyRecipe($('style').value);render()};
  mqTransparency.addEventListener('change',render);mqForced.addEventListener('change',render);render();document.documentElement.dataset.ready='true';
}
main().catch(err=>{$('status').textContent=err.message;document.documentElement.dataset.ready='error'});
