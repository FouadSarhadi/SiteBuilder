'use strict';
// Integrated, non-modal library. Registry values, never serialized DOM or arbitrary HTML.
const WPLibrary=(()=>{
 const components=[
  {id:'p',name:'Paragraph',category:'Text',desc:'Supporting copy in a registered content group.',sample:'A short explanation of your idea.'},
  {id:'h2',name:'Heading',category:'Text',desc:'A new secondary heading in a content group.',sample:'Section heading'},
  {id:'a',name:'Action link',category:'Actions',desc:'An internal link in a registered action group.',sample:'Learn more →'}
 ];
 const artCategories={geometry:'Objects',chair:'Objects',dashboard:'Interfaces',diagram:'Diagrams',progress:'Diagrams',...Object.fromEntries(Object.entries(WPArt.entries).map(([id,e])=>[id,e.category]))};
 const norm=v=>String(v||'').toLocaleLowerCase().trim();
 const matches=(query,...values)=>norm(query).split(/\s+/).every(word=>norm(values.join(' ')).includes(word));
 function init(api){
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const btn=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
  let view='page',category='components';
  const query=$('asset-search'),results=$('asset-results'),status=$('asset-count');
  function setView(next){if(!['page','library','design'].includes(next))return;view=next;$('page-tools').hidden=next!=='page';$('asset-panel').hidden=next!=='library';$('design-panel').hidden=next!=='design';for(const id of ['page','library','design'])$(id+'-tab').setAttribute('aria-pressed',String(next===id));if(next==='library')render();api.onView?.(next)}
  function setCategory(next){category=next;for(const b of $('asset-categories').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===next));render()}
  function dragCard(card,descriptor){
   const grip=el('span','asset-grip','⠿');grip.title='Drag onto a compatible canvas target';grip.setAttribute('aria-hidden','true');grip.draggable=true;
   grip.addEventListener('dragstart',e=>{if(!api.beginDrag(descriptor)){e.preventDefault();return}e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-web-palette-library','registry');e.dataTransfer.setData('text/plain',descriptor.id);card.classList.add('asset-dragging')});
   grip.addEventListener('dragend',()=>{card.classList.remove('asset-dragging');api.endDrag()});
   return grip
  }
  function card(name,desc,preview,descriptor,targets){
   const c=el('article','asset-card');c.dataset.asset=descriptor.id;
   const top=el('div','asset-head');top.append(el('strong','',name),dragCard(c,descriptor));c.append(top);
   if(preview)c.append(preview);c.append(el('p','hint',desc));
   const control=el('select','asset-target');control.setAttribute('aria-label','Target for '+name);
   for(const t of targets)control.append(new Option(t.label,t.id));
   const preferred=targets.find(t=>t.preferred);if(preferred)control.value=preferred.id;
   const add=btn(descriptor.type==='component'?'Add':'Replace',()=>api.apply(descriptor,control.value),'asset-apply');
   add.disabled=!targets.length;control.disabled=!targets.length;
   if(!targets.length)control.append(new Option('No compatible target',''));
   const actions=el('div','asset-actions');actions.append(control,add);c.append(actions);return c
  }
  function render(){
   if(view!=='library')return;
   const q=query.value,frag=document.createDocumentFragment();let count=0;const context=api.context?.();$('asset-context').textContent=context?'Selected: '+context.region+(context.label?' / '+context.label:''):'Select a canvas target to begin.';
   if(category==='components'){
    for(const c of components){if(!matches(q,c.name,c.desc,c.category))continue;const preview=el('div','asset-specimen specimen-'+c.id,c.sample);frag.append(card(c.name,c.desc,preview,{type:'component',id:c.id},api.targets('component',c.id)));count++}
   }else if(category==='artwork'){
    for(const [id,name] of Object.entries(WPCanvas.artNames)){if(!artCategories[id]||!matches(q,name,artCategories[id]))continue;
     const preview=el('div','asset-specimen artwork-specimen');preview.append(WPCanvas.artNode(document,id,null));frag.append(card(name,artCategories[id]+' · reusable illustration',preview,{type:'artwork',id},api.targets('artwork',id)));count++}
   }else{
    for(const section of api.catalog.sections){const items=section.variants.filter(v=>matches(q,section.en,v.en,v.desc,v.id));if(!items.length)continue;
     const group=el('article','asset-section');group.append(el('h3','',section.en),el('p','hint',items.length+' matching layout'+(items.length===1?'':'s')));
     const list=el('div','asset-layout-list');for(const v of items){const b=btn(v.en,()=>api.browse(section.id,v.id),'asset-layout');b.dataset.layout=section.id+':'+v.id;if(context?.variants?.[section.id]===v.id){b.dataset.current='true';b.append(el('small','layout-current','Current'))}else b.append(el('small','layout-current','Preview'));list.append(b);count++}group.append(list);frag.append(group)
    }
   }
   if(!count)frag.append(el('p','empty-library','No matching items. Try another search.'));
   results.replaceChildren(frag);status.textContent=count+' '+(category==='sections'?'layouts':'items');
  }
  $('page-tab').onclick=()=>setView('page');$('library-tab').onclick=()=>setView('library');$('design-tab').onclick=()=>setView('design');
  $('asset-categories').addEventListener('click',e=>{const b=e.target.closest('button[data-category]');if(b)setCategory(b.dataset.category)});
  query.addEventListener('input',render);$('asset-clear').onclick=()=>{query.value='';render();query.focus()};
  return {render,setView,get view(){return view}};
 }
 return {init,matches};
})();