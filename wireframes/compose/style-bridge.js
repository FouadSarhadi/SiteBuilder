/* S5 pilot — opt-in adapter for the shared neutral composition.
   No new markup templates, color math or production storage. */
'use strict';
async function mountStyledComposition(catalog,selection){
  const base='../../',q=new URL(location.href).searchParams;
  const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path+' unavailable');return r.json()};
  const script=src=>new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=()=>reject(Error(src+' unavailable'));document.head.append(el)});
  const css=href=>new Promise((resolve,reject)=>{const el=document.createElement('link');el.rel='stylesheet';el.href=href;el.onload=resolve;el.onerror=()=>reject(Error(href+' unavailable'));document.head.append(el)});
  const [research,config,foundation]=await Promise.all([json(base+'foundations/style-research.json'),json(base+'foundations/styles/recipes.json'),json(base+'foundations/catalog.json')]);
  for(const file of ['src/presets/palettes.js','src/core/color-math.js','src/core/semantic-tokens.js','foundations/styles/engine.js'])await script(base+file);
  await css('styled.css');
  // Candidate fonts, like the foundations lab, may fall back on offline devices.
  const fonts=document.createElement('link');fonts.rel='stylesheet';fonts.href='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans:wght@400;600;700&family=Manrope:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;700&family=Noto+Sans+Arabic:wght@400;700&family=Source+Serif+4:wght@400;600;700&family=Space+Grotesk:wght@400;600;700&family=Vazirmatn:wght@400;700;800&display=swap';document.head.append(fonts);
  const defaults=config.defaults,recipeFields=['shape','surface','border','elevation','rhythm'];
  const name=id=>research.styles.find(r=>r.id===id)?.name||id;
  const byId=(list,id)=>list.find(r=>r.id===id);
  const allowed=(value,list,fallback)=>list.some(([id])=>id===value)?value:fallback;
  const selectedRecipe=byId(config.recipes,q.get('style'))||config.recipes[0];
  const choices={
    style:config.recipes.map(r=>[r.id,name(r.id)]),
    palette:PRESETS.map(p=>[p.id,p.name]),theme:[['light','Light'],['dark','Dark']],mode:[['full','Full'],['mono','Accent only']],
    tone:[['quiet','Quiet'],['balanced','Balanced'],['bold','Bold']],
    enType:foundation.typography.en.map(t=>[t.id,t.name]),faType:foundation.typography.fa.map(t=>[t.id,t.name]),
    shape:research.shapeProfiles.map(s=>[s.id,s.name]),surface:config.surfaces,border:config.borders,elevation:config.elevations,
    rhythm:foundation.rhythms.map(r=>[r.id,r.name]),transparency:[['auto','Auto / preference'],['opaque','Opaque']]
  };
  // Editor-only explicit five-color snapshot. Never modify the built-in catalog.
  const rawColors=q.get('custom-colors')?.split(',');
  const customId=q.get('palette');
  const custom=q.get('editor')==='1'&&/^custom-[a-f0-9]{32}$/.test(customId||'')&&rawColors?.length===5&&rawColors.every(c=>/^[a-f0-9]{6}$/i.test(c))?{id:customId,colors:rawColors.map(c=>'#'+c.toUpperCase())}:null;
  if(custom)choices.palette.push([custom.id,'Custom palette snapshot']);
  const state={};
  for(const [key,options] of Object.entries(choices))state[key]=allowed(q.get(key),options,selectedRecipe[key]||defaults[key]||'modern');
  state.style=selectedRecipe.id;
  const validRadius=v=>v!==null&&/^\d+$/.test(v)&&(+v<=64||+v===9999);
  let radii={};for(const key of StyleEngine.components){const value=q.get('r-'+key);if(validRadius(value))radii[key]=value}
  const reduce=matchMedia('(prefers-reduced-transparency: reduce)'),forced=matchMedia('(forced-colors: active)');
  const flags=()=>({backdrop:CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)'),squircle:CSS.supports('corner-shape','squircle'),bevel:CSS.supports('corner-shape','bevel'),reducedTransparency:reduce.matches,forcedColors:forced.matches});
  const node=(tag,cls='',value='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el};
  const tools=node('section','style-tools');tools.setAttribute('aria-label','Styled composition review controls');tools.dir='ltr';
  const heading=node('h2','','Styled composition · provisional');const description=node('p','','Same wireframe, real semantic palette and shared style resolver. Not the finished agency site.');
  const grid=node('div','style-controls'),controls={};
  const labels={style:'Style recipe',palette:'Palette',theme:'Theme',mode:'Distribution',tone:'Presence',enType:'English type',faType:'Persian type',shape:'Shape',surface:'Surface',border:'Border',elevation:'Elevation',rhythm:'Rhythm',transparency:'Transparency'};
  const select=(label,id,options,value)=>{const wrap=node('label','',label),el=node('select');el.id=id;el.replaceChildren(...options.map(([v,n])=>new Option(n,v)));el.value=value;wrap.append(el);return {wrap,el}};
  for(const [key,options] of Object.entries(choices)){
    const {wrap,el}=select(labels[key],'sp-'+key,options,state[key]);controls[key]=el;grid.append(wrap);
    el.onchange=()=>{state[key]=el.value;if(key==='style'){const recipe=byId(config.recipes,state.style);for(const field of recipeFields){state[field]=recipe[field];controls[field].value=state[field]}radii={};for(const r of radiusInputs.values())r.value=''}render()};
  }
  const radiusInputs=new Map(),radiusDetails=node('details','style-detail'),radiusGrid=node('div','style-controls');
  radiusDetails.append(node('summary','','Individual corner overrides'),radiusGrid);
  for(const key of StyleEngine.components){const label=node('label','',key),el=node('input');el.type='number';el.min='0';el.max='9999';el.step='1';el.placeholder='Profile default';el.id='sp-radius-'+key;el.value=radii[key]||'';label.append(el);radiusGrid.append(label);radiusInputs.set(key,el);el.onchange=()=>{if(validRadius(el.value))radii[key]=el.value;else{delete radii[key];el.value=''}render()}}
  const compDetails=node('details','style-detail'),compGrid=node('div','style-controls');compDetails.append(node('summary','','Composition choices (independent of style)'),compGrid);
  const currentPreset=catalog.presets.find(p=>catalog.sections.every(s=>selection[s.id]===p.choices[s.id]))?.id||'custom';
  const {wrap:pWrap,el:preset}=select('Whole-page preset','sp-preset',[...catalog.presets.map(p=>[p.id,p.en]),['custom','Custom']],currentPreset);compGrid.append(pWrap);
  preset.onchange=()=>{const p=byId(catalog.presets,preset.value);if(!p)return;const u=new URL(location.href);u.searchParams.set('preset',p.id);for(const s of catalog.sections)u.searchParams.delete(s.id);location.href=u.href};
  for(const s of catalog.sections){const {wrap,el}=select(s.en,'sp-region-'+s.id,s.variants.map(v=>[v.id,v.en]),selection[s.id]);compGrid.append(wrap);el.onchange=()=>{const u=new URL(location.href);u.searchParams.set(s.id,el.value);location.href=u.href}}
  const actions=node('div','style-actions'),reset=node('button','','Reset recipe overrides');reset.type='button';reset.onclick=()=>{const recipe=byId(config.recipes,state.style);for(const field of recipeFields){state[field]=recipe[field];controls[field].value=state[field]}radii={};for(const r of radiusInputs.values())r.value='';render()};
  const neutral=node('a','','Return to neutral wireframe');neutral.id='sp-neutral';
  const status=node('p','style-status');status.id='sp-status';status.setAttribute('role','status');
  actions.append(reset,neutral);tools.append(heading,description,grid,radiusDetails,compDetails,actions,status);
  document.querySelector('.review').after(tools);
  document.body.classList.add('styled-preview');
  const language=document.getElementById('language');
  function render(){
    const profile=byId(research.shapeProfiles,state.shape),evidence=StyleEngine.resolve({...state,radii,paletteOverride:custom&&state.palette===custom.id?custom:null},profile,flags());
    const body=document.body;
    // The neutral wireframe already uses --ink/--paper/--accent for different
    // purposes. Only pass adapter-prefixed variables, never overwrite its
    // existing semantic meaning with the production token dictionary.
    for(const [key,value] of Object.entries(evidence.vars))if(key.startsWith('--style-')||key.startsWith('--radius-'))body.style.setProperty(key,value);
    body.style.setProperty('--sp-presence',evidence.vars['--presence-surface']);
    body.style.setProperty('--sp-presence-muted',against(evidence.vars['--style-sub'],[evidence.vars['--presence-surface'],evidence.vars['--style-solid']],4.5));
    body.style.setProperty('--sp-gallery',evidence.vars['--gallery']);
    for(const key of ['style','surface','border','elevation','rhythm','theme'])body.dataset['sp'+key[0].toUpperCase()+key.slice(1)]=state[key];
    body.dataset.spTransparent=String(evidence.transparent);body.dataset.spCorner=evidence.corner;
    const lang=language.value==='fa'?'fa':'en',type=byId(foundation.typography[lang],state[lang+'Type']);
    const stack=family=>'"'+family+'", '+(lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif');
    body.style.setProperty('--sp-display',stack(type.display));body.style.setProperty('--sp-body',stack(type.body));body.style.setProperty('--sp-weight',type.weight);body.style.setProperty('--sp-letter',type.letter);
    const u=new URL(location.href);for(const [k,v] of Object.entries(state))u.searchParams.set(k,v);
    for(const key of StyleEngine.components){if(key in radii)u.searchParams.set('r-'+key,radii[key]);else u.searchParams.delete('r-'+key)}
    history.replaceState(null,'',u);const n=new URL(u.href);for(const key of Object.keys(state))n.searchParams.delete(key);for(const key of StyleEngine.components)n.searchParams.delete('r-'+key);n.searchParams.delete('custom-colors');neutral.href=n.href;
    const minimum=Math.min(...evidence.pairs.map(p=>p.r));
    status.textContent=name(state.style)+' · '+type.display+' / '+type.body+' · '+(evidence.transparent?'Selective optical hero; solid content panels':evidence.glass?'Opaque optical fallback':'Solid / material surfaces')+' · '+evidence.corner+' corners · calculated minimum '+minimum.toFixed(2)+':1. Artwork and copy remain placeholders.';
    window.styledCompositionEvidence={state:{...state,radii:{...radii}},selection:{...selection},language:lang,resolved:evidence};
  }
  language.addEventListener('change',render);reduce.addEventListener('change',render);forced.addEventListener('change',render);render();
  document.documentElement.dataset.styleReady='true';
}
