'use strict';
// Reuse the original master markup, copy, and interactions. No product code or storage.
(async()=>{
  const q=new URL(location.href).searchParams;
  const [catalog,markup]=await Promise.all([fetch('../catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}),fetch('../master/index.html').then(r=>{if(!r.ok)throw Error('Master unavailable');return r.text()})]);
  const doc=new DOMParser().parseFromString(markup,'text/html');
  const chosen=catalog.presets.find(p=>p.id===q.get('preset'))||catalog.presets[0];
  const selection={...chosen.choices};
  for(const s of catalog.sections)if(s.variants.some(v=>v.id===q.get(s.id)))selection[s.id]=q.get(s.id);
  document.body.replaceChildren(...[...doc.body.children].map(n=>document.importNode(n,true)));
  const root=id=>id==='header'?document.querySelector('.site-header'):id==='footer'?document.querySelector('.site-footer'):document.getElementById(id);
  const make=(tag,className='',text='')=>{const n=document.createElement(tag);n.className=className;if(text)n.textContent=text;return n};
  const bilingual=(node,en,fa)=>{node.dataset.en=en;node.dataset.fa=fa;node.textContent=en;return node};
  const copy=(el)=>el.cloneNode(true);
  const note=(text,fa)=>bilingual(make('p','composition-note'),text,fa);
  const art=(en,fa)=>bilingual(make('div','art composition-art'),en,fa);
  for(const s of catalog.sections){
    const el=root(s.id);el.dataset.variant=selection[s.id];el.dataset.region=s.id;
    const selected=s.variants.find(v=>v.id===selection[s.id]);
    const annotation=el.querySelector('.annotation');
    if(annotation){annotation.removeAttribute('data-copy');bilingual(annotation,selected.desc,selected.descFa)}
  }
  const title=document.querySelector('.review-copy strong');title.textContent='COMPOSITION LIBRARY / DRAFT';
  const back=make('a','','Composition library');back.href='../';document.querySelector('.review-actions').prepend(back);
  const status=make('span','composition-status');status.id='composition-status';document.querySelector('.review-copy').append(status);
  const languageButton=make('button','quiet composition-language','FA');languageButton.type='button';languageButton.setAttribute('aria-label','Switch preview language');document.querySelector('.header-actions').prepend(languageButton);
  // Header variants use real navigation, not a different logo or color.
  if(selection.header==='editorial'){
    const utility=make('div','utility-row');utility.append(...document.querySelector('.header-actions').children);
    document.querySelector('.site-header').prepend(utility);
    document.querySelector('.site-header').append(document.querySelector('.header-actions'));
  }
  // Showcase: actual selection of one scope/evidence region; preserve all three choices.
  if(selection.services==='showcase'){
    const grid=document.querySelector('.service-grid'),items=[...grid.children],buttons=make('div','showcase-select');
    buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Service selection');
    items.forEach((item,i)=>{
      const btn=make('button','showcase-button');btn.type='button';btn.append(copy(item.querySelector('h3')));
      btn.onclick=()=>{items.forEach((n,j)=>n.hidden=j!==i);[...buttons.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))};
      btn.setAttribute('aria-pressed',String(i===0));items[i].hidden=i!==0;buttons.append(btn);
      item.append(art('Optional service evidence','شواهد اختیاری خدمت'));
    });
    grid.before(buttons);
  }
  // Portfolio alternatives share the same three studies and detail nodes.
  const work=root('work');
  if(selection.work!=='featured'){
    const featured=work.querySelector('.featured'),featureCopy=featured.querySelector('.feature-copy');
    featureCopy.prepend(featured.querySelector('.feature-art'));
    const group=make('div','case-collection');group.append(featureCopy,...work.querySelector('.support-grid').children);
    featured.replaceWith(group);work.querySelector('.support-grid').remove();
    if(selection.work==='index'){
      const preview=make('div','case-preview');const previewArt=art('Selected case / preview','طرح منتخب / پیش‌نمایش');const previewName=make('strong');
      preview.append(previewArt,previewName);group.before(preview);
      const cases=[...group.children];cases.forEach((item,i)=>{
        const b=make('button','case-choice');b.type='button';b.append(copy(item.querySelector('h3')));
        b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>{previewName.textContent=item.querySelector('h3').textContent;cases.forEach((n,j)=>n.querySelector('.case-choice').setAttribute('aria-pressed',String(i===j)))};
        item.prepend(b);
      });cases[0].querySelector('.case-choice').click();
    }
  }
  if(selection.studio==='visual')root('studio').querySelector('.studio-layout').prepend(art('Optional full-width portrait / materials','جایگاه اختیاری تصویر یا متریال'));
  // Process variations preserve keyboard tab behavior in the shared master.
  const stepTitles=[['Discover','شناخت'],['Define','تعریف'],['Create','خلق'],['Evolve','بهبود']];
  const outcomes=[['Audience and baseline review','پژوهش مخاطب و ارزیابی'],['Positioning and blueprint','جایگاه برند و نقشه تجربه'],['Design and quality review','طراحی و بررسی کیفیت'],['Measurement and roadmap','اندازه‌گیری و نقشه بهبود']];
  if(selection.approach!=='tabs'){
    document.querySelectorAll('.stages button').forEach((b,i)=>b.append(bilingual(make('small','stage-outcome'),...outcomes[i])));
    if(selection.approach==='diagram'){
      const hub=art('Shared project outcome','نتیجه مشترک پروژه');hub.classList.add('process-hub');root('approach').querySelector('.stages').after(hub);
    }
  }
  if(selection.pricing==='matrix'){
    const matrix=make('table','scope-table');
    const cap=bilingual(make('caption'),'Illustrative scope comparison (not a price quote)','مقایسه نمونه دامنه (نه پیش‌فاکتور)');
    const head=make('thead'),tr=make('tr');tr.append(bilingual(make('th'),'Scope','دامنه'));
    const plans=[...root('pricing').querySelectorAll('.plans h3')];
    for(const p of plans){const th=make('th');th.scope='col';th.append(copy(p));tr.append(th)}head.append(tr);
    const tb=make('tbody');[['Baseline review','ارزیابی اولیه'],['Integrated system','سیستم یکپارچه'],['Ongoing iteration','بهبود مستمر']].forEach((r,i)=>{const row=make('tr'),th=bilingual(make('th'),...r);th.scope='row';row.append(th);for(let j=0;j<3;j++)row.append(bilingual(make('td'),j>=i?'Included':'Optional',j>=i?'شامل':'اختیاری'));tb.append(row)});
    matrix.append(cap,head,tb);root('pricing').querySelector('.plans').before(matrix);
  }
  if(selection.contact==='minimal'){
    const brief=root('contact').querySelector('.brief'),details=make('details','brief-disclosure'),summary=bilingual(make('summary'),'Open project brief','باز کردن شرح پروژه');
    brief.replaceWith(details);details.append(summary,brief);
  }
  if(selection.contact==='steps'){
    const brief=root('contact').querySelector('.brief'),fields=[...brief.querySelectorAll(':scope > div')];
    const groups=[['01 / About you','۰۱ / درباره شما'],['02 / Service','۰۲ / خدمت'],['03 / Project','۰۳ / پروژه']];
    for(let i=0;i<groups.length;i++){
      const group=make('section','brief-step');group.append(bilingual(make('h3'),...groups[i]));
      const targets=i===0?fields.slice(0,2):i===1?[fields[2]]:[fields[3]];targets[0].before(group);group.append(...targets);
    }
  }
  if(selection.footer==='directory'){
    const contact=make('a','footer-contact');contact.href='#contact';contact.dataset.copy='start';contact.textContent='Start a project';root('footer').append(contact);
  }
  const only=catalog.sections.some(s=>s.id===q.get('only'))?q.get('only'):null;
  if(only){document.body.classList.add('isolated');for(const s of catalog.sections)if(s.id!==only)root(s.id).classList.add('is-hidden');if(only==='header'||only==='footer')document.querySelector('main').classList.add('is-hidden');document.querySelectorAll('a[href^="#"]').forEach(a=>{if(a.hash!=='#'+only){const u=new URL(location.href);u.searchParams.delete('only');u.searchParams.delete('embed');u.hash=a.hash;a.href=u.href}})}
  if(q.get('embed')==='1')document.body.classList.add('embedded');
  if(q.get('editor')==='1')document.body.classList.add('editor-frame');
  // Public-facing sample content is opt-in with the styled renderer.
  if(q.get('style')&&q.get('style')!=='none'){
    await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='sample-content.js';script.onload=resolve;script.onerror=()=>reject(Error('Sample content unavailable'));document.body.append(script)});
    WPContent.prepare(document)
  }
  // Start the master behavior after all variant nodes are present. It owns the shared translations.
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='../master/master.js';script.onload=resolve;script.onerror=()=>reject(Error('Master behavior unavailable'));document.body.append(script)});
  const lang=document.getElementById('language');
  function updateExtras(){
    const fa=lang.value==='fa';for(const n of document.querySelectorAll('[data-en][data-fa]'))n.textContent=fa?n.dataset.fa:n.dataset.en;
    const selectedCase=document.querySelector('.case-choice[aria-pressed=true]');if(selectedCase)selectedCase.click();
    languageButton.textContent=fa?'EN':'FA';
    status.textContent=(only?catalog.sections.find(s=>s.id===only)[fa?'fa':'en']+' / '+catalog.sections.find(s=>s.id===only).variants.find(v=>v.id===selection[only])[fa?'fa':'en']:catalog.sections.length+' independent regions')+' · Draft';
  }
  lang.addEventListener('change',updateExtras);languageButton.onclick=()=>{lang.value=lang.value==='fa'?'en':'fa';lang.dispatchEvent(new Event('change',{bubbles:true}))};updateExtras();
  if(q.get('notes')==='0'||q.get('embed')==='1'){const notes=document.getElementById('notes');notes.checked=false;notes.dispatchEvent(new Event('change'))}
  // Neutral wireframes remain dependency-free. Style integration is opt-in.
  const styleURL=new URL(location.href);
  if(!styleURL.searchParams.get('style')||styleURL.searchParams.get('style')==='none'){
    const styledLink=make('a','','Style this composition');styledLink.id='open-styled-composition';
    styleURL.searchParams.set('style','minimal');styledLink.href=styleURL.href;
    document.querySelector('.review-actions').append(styledLink);
  }else{
    try{
      await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='style-bridge.js';script.onload=resolve;script.onerror=()=>reject(Error('Style bridge unavailable'));document.body.append(script)});
      await mountStyledComposition(catalog,selection);
      await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='art-direction.js';script.onload=resolve;script.onerror=()=>reject(Error('Artwork registry unavailable'));document.body.append(script)});
      WPArt.decorate(document,selection,lang.value);lang.addEventListener('change',()=>WPArt.relabel(document,lang.value));
    }catch(error){
      document.documentElement.dataset.styleReady='error';
      document.body.classList.remove('styled-preview');
      const warning=make('p','','Styled preview unavailable: '+error.message);warning.setAttribute('role','status');document.querySelector('.review-copy').append(warning);
    }
  }
  document.documentElement.dataset.compositionReady='true';
})().catch(err=>{document.body.textContent='Composition unavailable: '+err.message;document.documentElement.dataset.compositionReady='error'});
