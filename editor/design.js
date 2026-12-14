'use strict';
// Integrated specimens use the same resolver as the real composition.
// No duplicate token math, arbitrary CSS, or modification of the original site.
const WPDesign=(()=>{
 const roles=[['--style-bg','Page'],['--style-text','Text'],['--style-solid','Surface'],['--style-action','Action'],['--style-on-action','On action'],['--style-edge','Control edge'],['--presence-surface','Presence'],['--gallery','Gallery']];
 const radiusKeys=['control','field','card','dialog','chip','media','icon'];
 const fontsHref='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans:wght@400;600;700&family=Manrope:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;700&family=Noto+Sans+Arabic:wght@400;700&family=Source+Serif+4:wght@400;600;700&family=Space+Grotesk:wght@400;600;700&family=Vazirmatn:wght@400;700;800&display=swap';
 const paletteMatches=(p,query,family,collection)=>{
  if(family&&p.family!==family||collection&&p.collection!==collection)return false;
  return String(query||'').trim().toLowerCase().split(/\s+/).every(word=>{
   if(!word)return true;
   const hex=word.replace(/^#/,'');
   const colorMatch=/^[0-9a-f]{3,6}$/.test(hex)&&p.colors.some(c=>{
    const v=c.slice(1).toLowerCase();return v===hex||(hex.length===3&&v===hex.split('').map(x=>x+x).join(''))
   });
   return colorMatch||[p.name,p.family,p.collection,p.description,p.id].join(' ').toLowerCase().includes(word)
  })
 };
 function init(api){
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const btn=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
  const field=(label,control)=>{const wrap=el('label','field',label);wrap.append(control);return wrap};
  const select=(id,items)=>{const s=el('select');s.id=id;s.replaceChildren(...items.map(([v,n])=>new Option(n,v)));return s};
  const heading=(title,help)=>{const h=el('div','panel-title');h.append(el('h3','',title));if(help){const b=btn('?',()=>{},'help');b.dataset.help=help;b.setAttribute('aria-label','Help: '+title);h.append(b)}return h};
  const host=$('design-controls'),controls={},radii={};
  let shown='colors',page=0,fontsStarted=false,fontsAvailable=false;
  const panels={};
  function show(next){shown=next;for(const [id,p] of Object.entries(panels))p.hidden=id!==next;for(const b of $('design-categories').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.designCategory===next));if(next==='type')loadFonts();render()}
  function control(key){const s=select('design-'+key,api.options[key]);controls[key]=s;s.onchange=()=>{api.update(key,s.value);s.focus({preventScroll:true})};return field(api.labels[key],s)}
  for(const [id,title,keys] of [['colors','Colors',['palette','theme','mode','tone']],['type','Typography',['enType','faType']],['material','Style & shape',['style','shape','surface','border','elevation','rhythm','transparency']]]){
   const b=btn(title,()=>show(id));b.dataset.designCategory=id;b.setAttribute('aria-pressed',String(id===shown));$('design-categories').append(b);
   const p=el('section','design-subpanel');p.id='design-panel-'+id;p.hidden=id!==shown;panels[id]=p;host.append(p);
   p.append(heading(title,id==='colors'?'designColors':id==='type'?'designType':'designMaterial'));
   for(const key of keys)p.append(control(key))
  }
  const color=panels.colors,chosen=el('div','chosen-palette');color.append(chosen);
  const q=el('input');q.type='search';q.id='design-palette-search';q.placeholder='Name or HEX';q.setAttribute('aria-label','Search palettes');
  const families=[...new Set(PRESETS.map(p=>p.family))].sort(),collections=[...new Set([...PRESETS.map(p=>p.collection),'Custom'])].sort();
  const family=select('design-family',[['','All families'],...families.map(x=>[x,x])]),collection=select('design-collection',[['','All collections'],...collections.map(x=>[x,x])]);
  const filterRow=el('div','design-filters');filterRow.append(field('Family',family),field('Collection',collection));
  const result=el('div','palette-results');result.id='design-palette-results';
  const count=el('p','subtle');count.id='design-palette-count';count.setAttribute('role','status');
  const paging=el('div','design-paging'),prev=btn('‹ Previous',()=>{page--;renderPalettes()}),next=btn('Next ›',()=>{page++;renderPalettes()});prev.id='design-palette-prev';next.id='design-palette-next';paging.append(prev,next);
  const actions=el('div','palette-header-actions'),create=btn('+ New',()=>api.editPalette(null)),edit=btn('Customize',()=>api.editPalette(WPModel.selectedPalette(api.state()))),importBtn=btn('Import JSON',()=>file.click()),exportBtn=btn('Export JSON',()=>{
   const data={schema:1,palettes:api.state().customPalettes.map(p=>({name:p.name,family:p.family,colors:p.colors,baseline:p.baseline}))};
   const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='web-palette-custom.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  });
  create.id='design-palette-new';edit.id='design-palette-edit';importBtn.id='design-palette-import';exportBtn.id='design-palette-export';
  const file=el('input');file.type='file';file.accept='.json,application/json';file.id='design-palette-file';file.hidden=true;
  const feedback=el('p','project-error');feedback.id='design-palette-feedback';feedback.setAttribute('role','status');feedback.hidden=true;
  file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>500000)throw Error('Palette file is too large (500 KB limit).');const session=api.draftSession(),items=WPModel.parsePalettes(await f.text());if(session!==api.draftSession())throw Error('Draft changed during import. Nothing imported.');const n=api.importPalettes(items);if(n<0)throw Error('Custom palette limit reached. No palettes imported.');feedback.textContent=n+' new palette'+(n===1?'':'s')+' imported.';feedback.classList.remove('project-error')}catch(e){feedback.textContent=e.message;feedback.classList.add('project-error')}finally{feedback.hidden=false;file.value=''}};
  actions.append(create,edit,importBtn,exportBtn);
  color.append(heading('Palette browser','designColors'),actions,file,feedback,q,filterRow,count,result,paging);
  const resetFilter=()=>{page=0;renderPalettes()};q.oninput=family.onchange=collection.onchange=resetFilter;
  function swatches(p){const bar=el('div','palette-strips');for(const code of p.colors){const sw=el('span');sw.style.backgroundColor=code;sw.title=code;bar.append(sw)}bar.setAttribute('aria-label',p.colors.join(', '));return bar}
  function renderPalettes(){
   const state=api.state(),selected=state.design.palette,p=WPModel.selectedPalette(state),all=WPModel.paletteList(state);
   const oldFamily=family.value;family.replaceChildren(new Option('All families',''),...[...new Set(all.map(p=>p.family))].sort().map(x=>new Option(x,x)));family.value=[...family.options].some(o=>o.value===oldFamily)?oldFamily:'';
   edit.textContent=p.collection==='Custom'?'Edit palette':'Customize';exportBtn.disabled=!state.customPalettes.length;
   if(p){chosen.replaceChildren(el('strong','',p.name),swatches(p),el('p','palette-hex',p.colors.join(' · ')))}
   const filtered=all.filter(p=>paletteMatches(p,q.value,family.value,collection.value)),size=12;
   page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(filtered.length/size)-1)));
   count.textContent=filtered.length+' palettes'+(filtered.length?' · '+(page*size+1)+'–'+Math.min(filtered.length,(page+1)*size):'');
   prev.disabled=page===0;next.disabled=(page+1)*size>=filtered.length;
   result.replaceChildren();
   if(!filtered.length){result.append(el('p','empty-library','No matching palettes.'));return}
   for(const p of filtered.slice(page*size,(page+1)*size)){
    const b=btn('',()=>{api.update('palette',p.id);result.querySelector('[data-palette="'+p.id+'"]')?.focus({preventScroll:true})},'palette-choice');
    b.dataset.palette=p.id;b.setAttribute('aria-pressed',String(p.id===selected));b.append(el('strong','',p.name),swatches(p),el('small','',p.family+' · '+p.collection));result.append(b)
   }
  }
  const evidenceBox=el('div','design-evidence');evidenceBox.id='design-evidence';color.append(heading('Resolved color roles','designEvidence'),evidenceBox);
  const typePanel=panels.type,typeSamples=el('div','type-samples');
  const fontImport=btn('Import fonts',()=>fontFile.click());fontImport.id='design-font-import';
  const fontFile=el('input');fontFile.type='file';fontFile.multiple=true;fontFile.accept='.ttf,.otf,.woff,.woff2';fontFile.id='design-font-files';fontFile.hidden=true;
  const fontFeedback=el('p','hint');fontFeedback.id='design-font-feedback';fontFeedback.setAttribute('role','status');
  fontFile.onchange=async()=>{const files=[...fontFile.files],session=api.draftSession();if(!files.length)return;
   fontImport.disabled=true;fontFeedback.textContent='Reading and validating local fonts…';
   try{if(files.length>WPFonts.MAX_FACES)throw Error('Choose at most 18 faces at once.');const items=[];for(const f of files)items.push(await WPFonts.read(f));
    if(session!==api.draftSession())throw Error('Draft changed during import. Nothing imported.');
    const n=api.importFonts(items);if(n<0)throw Error('Project font limit reached: 18 faces, 2.4 MB encoded data. No faces imported.');
    fontFeedback.textContent=n+' new font face'+(n===1?'':'s')+' imported.';fontFeedback.classList.remove('project-error')
   }catch(e){fontFeedback.textContent=e.message;fontFeedback.classList.add('project-error')}finally{fontImport.disabled=false;fontFile.value=''}
  };
  const fontLibrary=el('div','font-library');fontLibrary.id='design-font-library';
  const typeControls=el('div','type-overrides');typeControls.id='design-type-overrides';
  typePanel.append(fontImport,fontFile,el('p','hint','TTF, OTF or WOFF · 750 KB per file · local project only. Import fonts you have permission to use.'),fontFeedback,fontLibrary,typeControls,typeSamples);
  function renderFontControls(){
   const s=api.state(),families=WPFonts.families(s),available=families.filter(g=>g.faces.some(f=>f.style==='normal'));
   fontLibrary.replaceChildren();
   for(const g of families){const row=el('div','font-family-row'),title=el('strong','',g.name),summary=el('small','',g.faces.map(f=>(f.min===f.max?f.min:f.min+'–'+f.max)+(f.style==='italic'?' italic':'')).join(' · '));
    row.dataset.fontFamily=g.key;row.append(title,summary,btn('Remove',()=>{if(confirm('Remove '+g.name+' from this project? Saved concepts are unaffected.'))api.removeFont(g.key)}));fontLibrary.append(row)}
   if(!families.length)fontLibrary.append(el('p','hint','No local font families imported.'));
   typeControls.replaceChildren();
   for(const l of ['en','fa']){
    const t=api.foundation.typography[l].find(x=>x.id===s.design[l+'Type']),settings=s.typography[l],section=el('div','type-override-group');section.append(heading(l==='en'?'English overrides':'Persian overrides','designType'));
    for(const r of ['heading','body']){
     const g=WPFonts.normalFamily(s,settings[r+'Family']),family=select('font-'+l+'-'+r+'-family',[['','Inherit type system'],...available.map(g=>[g.key,g.name])]);family.value=settings[r+'Family']||'';
     family.onchange=()=>{api.fontSetting(l,r,'family',family.value);$('font-'+l+'-'+r+'-family')?.focus({preventScroll:true})};
     const builtin=r==='heading'?t.display:t.body,known={'Manrope':[400,600,700],'Source Serif 4':[400,600,700],'Space Grotesk':[400,600,700],'IBM Plex Sans':[400,600,700],'Vazirmatn':[400,700,800],'Amiri':[400,700],'Noto Sans Arabic':[400,700],'Noto Naskh Arabic':[400,700]};
     const values=g?WPFonts.weights(g):known[builtin]||[400,700],resolved=WPFonts.resolve(s,l,r,builtin,r==='heading'?t.weight:400);
     const weight=select('font-'+l+'-'+r+'-weight',[['','Default · '+resolved.weight],...values.map(w=>[String(w),String(w)])]);weight.value=String(settings[r+'Weight']||'');
     weight.onchange=()=>{api.fontSetting(l,r,'weight',weight.value);$('font-'+l+'-'+r+'-weight')?.focus({preventScroll:true})};
     section.append(field(r==='heading'?'Heading family':'Body family',family),field(r==='heading'?'Heading weight':'Body weight',weight))
    }
    const reset=btn('Reset '+l.toUpperCase()+' overrides',()=>api.resetType(l));reset.disabled=!Object.keys(settings).length;section.append(reset);typeControls.append(section)
   }
  }
  const fontStatus=el('p','hint','Candidate fonts may use fallback faces offline.');fontStatus.id='design-font-status';typePanel.append(fontStatus);
  function loadFonts(){
   if(fontsStarted)return;fontsStarted=true;
   const link=document.createElement('link');link.rel='stylesheet';link.href=fontsHref;
   link.onload=()=>{fontsAvailable=true;renderType()};link.onerror=()=>{fontStatus.textContent='Font stylesheet unavailable. Specimens use local fallbacks.'};document.head.append(link)
  }
  let fontRequest=0;
  function renderType(){
   const state=api.state(),request=++fontRequest;typeSamples.replaceChildren();
   renderFontControls();const checks=[],groups=[];
   for(const lang of ['en','fa']){
    const t=api.foundation.typography[lang].find(x=>x.id===state.design[lang+'Type']);if(!t)continue;
    const h=WPFonts.resolve(state,lang,'heading',t.display,t.weight),b=WPFonts.resolve(state,lang,'body',t.body,400);groups.push(h.group,b.group);
    const card=el('article','type-card');card.dir=t.dir;card.lang=lang;
    const title=el('h4','',t.name),sample=el('p','type-heading',lang==='fa'?'طراحی با هدف و هویت':'Design with purpose.');sample.style.fontFamily='"'+h.family+'", '+(lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif');sample.style.fontWeight=h.weight;sample.style.letterSpacing=h.group?'normal':t.letter;
    const body=el('p','type-body',lang==='fa'?'نمونه‌ای از متن فارسی برای بررسی خوانایی و هماهنگی تایپوگرافی.':'A concise example of supporting copy and reading rhythm.');body.style.fontFamily='"'+b.family+'", '+(lang==='fa'?'Tahoma, Arial, sans-serif':'Arial, sans-serif');body.style.fontWeight=b.weight;
    card.append(title,sample,body,el('small','',(h.group?.name||t.display)+' · '+h.weight+' / '+(b.group?.name||t.body)+' · '+b.weight),el('p','hint',t.description));typeSamples.append(card);
    if(fontsAvailable&&document.fonts){if(!h.group)checks.push(document.fonts.load(h.weight+' 24px "'+t.display+'"',sample.textContent));if(!b.group)checks.push(document.fonts.load(b.weight+' 14px "'+t.body+'"',body.textContent))}
   }
   fontStatus.textContent='Checking font loading…';
   Promise.all([WPFonts.prepare(document,groups),Promise.all(checks)]).then(([local,results])=>{if(request!==fontRequest)return;fontStatus.textContent=!local?'Local font could not load; fallback may be used.':groups.some(Boolean)?'Selected local faces loaded. Verify glyph coverage in the live canvas.':results.length&&results.every(a=>a.length&&a.every(f=>f.status==='loaded'))?'Selected candidate faces loaded in this panel.':'Candidate fonts may use fallback faces offline.'}).catch(()=>{if(request===fontRequest)fontStatus.textContent='Font loading failed; fallback may be used.'})
  }
  const material=panels.material,recipeNote=el('div','recipe-note');material.append(recipeNote);
  const sample=el('div','material-stage');sample.id='design-material-specimen';
  const card=el('div','material-card');card.append(el('strong','','Component specimen'),el('p','','Surface, border and corner treatment.'));
  const controlExample=el('span','specimen-control','Primary action'),fieldExample=el('span','specimen-field','Input field'),chip=el('span','specimen-chip','Chip'),icon=el('span','specimen-icon','◇'),media=el('span','specimen-media','Media'),dialog=el('div','specimen-dialog','Dialog surface');
  card.append(controlExample,fieldExample,chip,icon,media,dialog);sample.append(card);material.append(sample);
  material.append(heading('Individual corners','designMaterial'),el('p','hint','Profile defaults unless overridden. 0–64 px or 9999 for pill. These values apply to the existing renderer’s supported component classes.'));
  for(const key of radiusKeys){const input=el('input');input.type='number';input.min='0';input.max='9999';input.step='1';input.id='design-radius-'+key;input.placeholder='Profile default';radii[key]=input;
   input.onchange=()=>{const v=input.value;if(v!==''&&!api.validRadius(v)){input.setCustomValidity('Use a whole number from 0 to 64, or 9999.');input.reportValidity();return}input.setCustomValidity('');api.radius(key,v)};input.oninput=()=>input.setCustomValidity('');material.append(field(key[0].toUpperCase()+key.slice(1),input))
  }
  const reset=btn('Reset corner overrides',api.resetRadii);reset.id='design-reset-radii';material.append(reset);
  const contrast=el('div','design-contrast');contrast.id='design-contrast';color.append(heading('Calculated contrast','designEvidence'),contrast);
  function renderEvidence(){
   const s=api.state(),d=s.design,profile=api.research.shapeProfiles.find(p=>p.id===d.shape);
   const flags={backdrop:CSS.supports('backdrop-filter','blur(1px)')||CSS.supports('-webkit-backdrop-filter','blur(1px)'),squircle:CSS.supports('corner-shape','squircle'),bevel:CSS.supports('corner-shape','bevel'),reducedTransparency:matchMedia('(prefers-reduced-transparency: reduce)').matches,forcedColors:matchMedia('(forced-colors: active)').matches};
   const e=StyleEngine.resolve({...d,radii:s.radii,paletteOverride:WPModel.selectedPalette(s)},profile,flags);
   evidenceBox.replaceChildren();
   for(const [key,name] of roles){const v=e.vars[key];const line=el('div','role-row'),sw=el('span','role-swatch');sw.style.backgroundColor=v;line.append(sw,el('span','',name),el('code','',v));evidenceBox.append(line)}
   contrast.replaceChildren(el('p','hint','Resolver checks only; not a full website accessibility audit.'));
   for(const p of e.pairs){const target=p.target||4.5,line=el('div','contrast-row');line.dataset.pass=String(p.r>=target);line.append(el('span','',p.name),el('strong','',p.r.toFixed(2)+':1'),el('span','contrast-verdict',p.r>=target?'Pass':'Review'));contrast.append(line)}
   for(const [k,v] of Object.entries(e.vars))if(k.startsWith('--style-')||k.startsWith('--radius-'))sample.style.setProperty(k,v);
   sample.dataset.surface=d.surface;sample.dataset.transparent=String(e.transparent);
   const meta=api.research.styles.find(x=>x.id===d.style);recipeNote.replaceChildren(el('strong','',meta?.name||d.style),el('p','hint',(meta?.traits||[]).join(' · ')),el('p','hint',meta?.risk||''));
   recipeNote.append(el('p','subtle',e.transparent?'Selective optical effect (browser approximation).':e.glass?'Opaque optical fallback.':'Solid / material treatment.'));
   for(const [key,input] of Object.entries(radii)){input.value=s.radii?.[key]??'';input.placeholder=String(e.rad[key])+' px default';input.setCustomValidity('')}
   reset.disabled=!Object.keys(s.radii||{}).length
  }
  function render(){const s=api.state();controls.palette.replaceChildren(...WPModel.paletteOptions(s).map(([v,n])=>new Option(n,v)));for(const [k,c] of Object.entries(controls))c.value=s.design[k];renderPalettes();renderEvidence();if(shown==='type')renderType()}
  const reduce=matchMedia('(prefers-reduced-transparency: reduce)'),forced=matchMedia('(forced-colors: active)');reduce.addEventListener('change',renderEvidence);forced.addEventListener('change',renderEvidence);
  render();return {render,show,get section(){return shown}}
 }
 return {init,paletteMatches,radiusKeys};
})();