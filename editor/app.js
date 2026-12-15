'use strict';
(async()=>{
 const $=id=>document.getElementById(id);
 const node=(tag,cls='',text='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
 const button=(label,fn,cls='',id='')=>{const b=node('button',cls,label);b.type='button';b.onclick=fn;if(id)b.id=id;return b};
 const field=(label,control)=>{const wrap=node('label','field',label);wrap.append(control);return wrap};
 const select=(id,items,value)=>{const el=node('select');el.id=id;el.replaceChildren(...items.map(([v,n])=>new Option(n,v)));el.value=value;return el};
 const json=async path=>{const res=await fetch(path);if(!res.ok)throw Error(path+' unavailable');return res.json()};
 const workspace=WPWorkspace.init();
 WPGuide.init(workspace);
 const [catalog,foundation,styleConfig,research]=await Promise.all([json('../wireframes/catalog.json'),json('../foundations/catalog.json'),json('../foundations/styles/recipes.json'),json('../foundations/style-research.json')]);
 const recipeFields=['shape','surface','border','elevation','rhythm'];
 const recipe=id=>styleConfig.recipes.find(r=>r.id===id);
 const options={
  style:styleConfig.recipes.map(r=>[r.id,research.styles.find(s=>s.id===r.id)?.name||r.id]),
  palette:PRESETS.map(p=>[p.id,p.name]),theme:[['light','Light'],['dark','Dark']],
  mode:[['full','Full color'],['mono','Accent only']],tone:[['quiet','Quiet'],['balanced','Balanced'],['bold','Bold']],
  enType:foundation.typography.en.map(t=>[t.id,t.name]),faType:foundation.typography.fa.map(t=>[t.id,t.name]),
  shape:research.shapeProfiles.map(s=>[s.id,s.name]),surface:styleConfig.surfaces,border:styleConfig.borders,elevation:styleConfig.elevations,
  rhythm:foundation.rhythms.map(r=>[r.id,r.name]),transparency:[['auto','Auto / preference'],['opaque','Always opaque']]
 };
 const labels={style:'Style recipe',palette:'Palette',theme:'Theme',mode:'Color distribution',tone:'Color presence',enType:'English typography',faType:'Persian typography',shape:'Shape',surface:'Surface',border:'Border',elevation:'Elevation',rhythm:'Spacing rhythm',transparency:'Transparency'};
 const defaults={style:'minimal',palette:'product-ember',theme:'light',mode:'full',tone:'balanced',enType:'editorial',faType:'modern',transparency:'auto'};
 for(const k of recipeFields)defaults[k]=recipe('minimal')[k];
 const initial=WPModel.create(catalog,defaults);
 let lang='en',viewport='fit',editing=true,selectedRegion='home',selectedKey=null,libraryState=null,dragged=null,noticeTimer,assetLibrary=null,alternativeDisposers=[],libraryTrigger=null,layoutScope='all',designSystem=null,projectUI=null;
 let quickFind=null;
 let draftSession=0;const photoRequests=new Map();
 const invalidateDraft=()=>{draftSession++;photoRequests.clear()};
 const state=()=>history.state;
 const region=id=>catalog.sections.find(s=>s.id===id);
 const variant=id=>region(id).variants.find(v=>v.id===state().variants[id]);
 const helpBtn=(key,label)=>{const b=button('? ',()=>{},'help');b.dataset.help=key;b.setAttribute('aria-label','Help: '+label);return b};
 const notices=WPNotice.init($('notice'));
 function notice(message,duration){notices.show(message,duration)}
 const warnUnsaved=e=>{e.preventDefault();e.returnValue=''};
 function storageStatus(info){if(info.error||info.pending)window.addEventListener('beforeunload',warnUnsaved);else window.removeEventListener('beforeunload',warnUnsaved);$('save-status').textContent=info.error?'Not saved — '+info.error:info.pending?'Saving locally…':'Saved on this device';$('save-status').dataset.saved=String(!info.error&&!info.pending);projectUI?.renderStatus()}
 const projects=await WPProjects.open(WPModel.load(initial,catalog,options),draft=>WPModel.sanitize(draft,initial,catalog,options),storageStatus);
 function save(){projects.draft(state())}
 function sync(reload=false){if(selectedKey&&/:item[a-f0-9]{32}$/.test(selectedKey)&&!state().instances[selectedKey])selectedKey=null;renderTree();renderDesign();renderHistory();canvas.select(selectedRegion,selectedKey);canvas.render(state(),lang,reload);renderInspector();assetLibrary?.render()}
 const makeHistory=draft=>WPModel.history(draft,(label,reload)=>{save();sync(reload);notice(label)});
 let history=makeHistory(projects.currentDraft());
 function openCurrentProject(){invalidateDraft();history=makeHistory(projects.currentDraft());selectedRegion='home';selectedKey=null;layoutScope='all';sync(true);projectUI?.render()}
 function switchProject(id){if(!projects.switchTo(id))return false;openCurrentProject();return true}
 function createProject(label,copyId=null,presetId=null){const preset=presetId?catalog.presets.find(x=>x.id===presetId):null;if(presetId&&!preset)return false;const draft=preset?{...WPModel.clone(initial),variants:{...preset.choices}}:initial;if(!projects.create(label,draft,copyId))return false;openCurrentProject();return true}
 function deleteProject(id){const current=projects.active().id;if(!projects.remove(id))return false;if(projects.active().id!==current)openCurrentProject();return true}
 function restoreConcept(id){const draft=projects.concept(id);if(!draft)return false;invalidateDraft();selectedKey=null;selectedRegion='home';layoutScope='all';change('Restored saved concept',s=>Object.assign(s,draft),true);return true}
 function change(label,mutator,reload=false){return history.change(label,mutator,reload)}
 function renderHistory(){$('undo').disabled=!history.canUndo;$('redo').disabled=!history.canRedo}
 function selectRegion(id,key=null,scroll=true){if(!region(id))return;if(selectedKey!==key)layoutScope='all';selectedRegion=id;selectedKey=key;canvas.select(id,key,scroll);renderTree();renderInspector();assetLibrary?.render()}
 function changeVariant(id,value){if(!region(id).variants.some(v=>v.id===value))return;change('Changed '+region(id).en+' layout',s=>{s.variants[id]=value},true)}
 function cycle(delta){
  if(WPModel.isMedia(selectedKey)){const key=selectedKey,ids=WPModel.artIds.filter(id=>id!=='photo'||WPModel.photoFor(state(),key));const current=state().components[key]?.asset||'original';const next=ids[(ids.indexOf(current)+delta+ids.length)%ids.length];change('Replaced '+WPModel.media[key].label,s=>{WPModel.component(s,key).asset=next;delete s.components[key].removed})}
  else if(!selectedKey){const list=region(selectedRegion).variants;const n=list.findIndex(v=>v.id===state().variants[selectedRegion]);changeVariant(selectedRegion,list[(n+delta+list.length)%list.length].id)}
 }
 function remove(){if(selectedKey){const key=selectedKey;if(WPModel.isGroup(key)||state().components[key]?.removed||!canvas.components(selectedRegion).some(item=>item.key===key&&item.visible))return;change('Removed component',s=>{WPModel.component(s,key).removed=true})}
  else if(state().order.includes(selectedRegion)){const id=selectedRegion;change('Removed '+region(id).en,s=>{if(!s.removed.includes(id))s.removed.push(id)});const next=state().order.find(x=>!state().removed.includes(x))||'header';selectRegion(next,null,false)}}
 function move(from,to,after=false){change('Moved '+region(from).en,s=>WPModel.move(s,from,to,after))}
 function moveItem(group,from,to,after=false){const keys=canvas.groups(selectedRegion).find(g=>g.id===group)?.keys||[];change('Moved component',s=>WPModel.moveItem(s,group,keys,from,to,after))}
 function insertComponent(group,kind,after=null,duplicate=null,before=false){
  const targetRegion=group.split(':')[0];const g=canvas.groups(targetRegion).find(g=>g.id===group);if(!g||state().removed.includes(targetRegion)||!WPModel.insertKinds[g.kind].includes(kind))return;
  if(Object.keys(state().instances).length>=40){notice('This prototype supports up to 40 added components.');return}
  let key;const texts={};let source=null,href=null;
  if(duplicate){const def=state().instances[duplicate.key];source=def?.source||(!duplicate.added?duplicate.key:null);href=duplicate.href;
   for(const l of ['en','fa'])if(typeof state().text[l][duplicate.key]==='string')texts[l]=state().text[l][duplicate.key];texts[lang]=canvas.currentText(duplicate.key)}
  change(duplicate?'Duplicated component':'Added component',s=>{key=WPModel.insert(s,group,kind,g.keys,after,source,href,texts,before)});
  if(key)selectRegion(targetRegion,key,true)
 }
 function libraryTargets(type,id){
  const targets=[];
  if(!canvas.ready)return targets;
  for(const section of catalog.sections){
   if(state().removed.includes(section.id))continue;
   if(type==='component'){
    for(const g of canvas.groups(section.id))if(WPModel.insertKinds[g.kind].includes(id)){
     const selected=canvas.components(section.id).find(c=>c.key===selectedKey);
     targets.push({id:g.id,label:section.en+' / '+g.label,preferred:section.id===selectedRegion&&(!selected?.group||selected.group===g.id)})
    }
   }else if(type==='artwork'){
    for(const item of canvas.components(section.id))if(item.type==='art'&&item.visible&&!state().components[item.key]?.removed)targets.push({id:item.key,label:section.en+' / '+item.name,preferred:item.key===selectedKey||section.id===selectedRegion&&!selectedKey})
   }
  }
  return targets
 }
 function applyLibraryItem(descriptor,target,anchor=null,before=false){
  if(!editing||!libraryTargets(descriptor.type,descriptor.id).some(t=>t.id===target))return;
  if(descriptor.type==='component')insertComponent(target,descriptor.id,anchor,null,before);
  else if(descriptor.type==='artwork'&&WPModel.artIds.includes(descriptor.id)&&!['photo','original'].includes(descriptor.id)){
   change('Replaced '+WPModel.media[target].label,s=>WPModel.component(s,target).asset=descriptor.id);
   selectRegion(target.split(':')[0],target,true)
  }
 }
 function duplicate(){const item=canvas.components(selectedRegion).find(c=>c.key===selectedKey);if(!item?.group)return;const kind=item.tag==='a'?'a':item.tag==='p'?'p':'h2';insertComponent(item.group,kind,item.key,item)}
 function resize(width,key=selectedKey,scope=WPModel.widthScope(state(),key,canvas.width)){if(!WPModel.canSize(state(),key))return;change('Resized '+WPModel.media[key].label+' · '+scope,s=>WPModel.setWidth(s,key,width,scope))}
 function updatePositionReadout(){const output=$('position-rendered');if(!output||!selectedKey)return;const value=WPModel.offset(state(),selectedKey,canvas.width),actual=canvas.positionGeometry(selectedKey);if(!value||!actual){output.hidden=true;return}output.hidden=false;const absolute=value.mode==='absolute',constrained=value.x!==actual.x||value.y!==actual.y||absolute&&Math.abs(value.width-actual.width)>1;output.dataset.constrained=String(constrained);output.textContent=(constrained?'Constrained by available frame · ':'Rendered · ')+'X '+actual.x+' px · Y '+actual.y+' px'+(absolute?' · '+actual.width+' × '+actual.height+' px':'');}
 function position(key,scope,value){if(!WPModel.canPosition(state(),key))return;change(value?'Moved component · '+scope:'Restored flow position · '+scope,s=>value?WPModel.setOffset(s,key,scope,value):WPModel.clearOffset(s,key,scope))}
 function editText(key,text){change('Edited text',s=>s.text[lang][key]=text.slice(0,1500))}
 function handleKey(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){quickFind?.shortcut(e);return}if(!editing||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?history.redo():history.undo()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();history.redo()}
 }
 const canvas=WPCanvas.create($('preview'),$('stage'),$('canvas'),{
  select:selectRegion,cycle,library:openLibrary,remove,move,moveItem,duplicate,resize,position,text:editText,key:handleKey,viewportChanged:()=>{if(WPModel.isMedia(selectedKey)||WPModel.isGroup(selectedKey)||WPModel.canPosition(state(),selectedKey))renderInspector()},geometryChanged:updatePositionReadout,libraryDrop:applyLibraryItem,
  loading:()=>{document.documentElement.dataset.editorReady='loading';$('loading').hidden=false;$('loading').textContent='Rendering composition…';$('preview').style.visibility='hidden'},
  ready:()=>{$('loading').hidden=true;$('preview').style.visibility='visible';canvas.select(selectedRegion,selectedKey);renderTree();renderInspector();assetLibrary?.render();document.documentElement.dataset.editorReady='true'},
  error:message=>{$('loading').hidden=false;$('loading').textContent=message;document.documentElement.dataset.editorReady='error'}
 });
 function renderTree(){
  const tree=$('section-tree'),active=document.activeElement,focused=tree.contains(active)?{region:active.closest('[data-region]')?.dataset.region,group:active.dataset.group,layer:active.dataset.layer}:null;tree.replaceChildren();
  for(const id of ['header',...state().order,'footer']){
   const removable=state().order.includes(id),removed=state().removed.includes(id);
   const row=node('div','tree-row'+(selectedRegion===id?' selected':'')+(removed?' removed':''));row.dataset.region=id;
   if(removable){const grip=node('span','grip','⠿');grip.title='Drag to move '+region(id).en;grip.setAttribute('aria-hidden','true');grip.draggable=true;grip.addEventListener('dragstart',e=>{dragged=id;e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move'});grip.addEventListener('dragend',()=>{dragged=null;tree.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'))});row.append(grip);
    row.addEventListener('dragover',e=>{if(dragged&&dragged!==id){e.preventDefault();row.classList.add('drop');e.dataTransfer.dropEffect='move'}});
    row.addEventListener('dragleave',()=>row.classList.remove('drop'));row.addEventListener('drop',e=>{if(!dragged)return;e.preventDefault();const rect=row.getBoundingClientRect();const from=dragged;dragged=null;move(from,id,e.clientY>rect.top+rect.height/2)})}
   const b=button(region(id).en,()=>selectRegion(id),'region-select');b.setAttribute('aria-pressed',String(selectedRegion===id));b.append(node('span','variant',removed?'Removed · select to restore':variant(id).en));row.append(b);tree.append(row);
   if(selectedRegion===id&&!removed&&canvas.ready){
    const layers=node('div','layer-branch');
    for(const g of canvas.groups(id)){
     const containerButton=button('▦ '+g.label,()=>selectRegion(id,g.id),'layer-group group-select');containerButton.dataset.group=g.id;containerButton.setAttribute('aria-pressed',String(selectedKey===g.id));layers.append(containerButton);
     for(const key of g.keys){const item=canvas.components(id).find(x=>x.key===key);if(!item)continue;
      const line=node('div','layer-line');const part=button((state().components[key]?.removed?'[Hidden] ':'')+(item.text.slice(0,45)||item.name),()=>selectRegion(id,key),'layer-select');
      part.dataset.layer=key;part.setAttribute('aria-pressed',String(selectedKey===key));line.append(part);layers.append(line)
     }
    }
    const arts=canvas.components(id).filter(x=>x.type==='art');
    if(arts.length){layers.append(node('div','layer-group','Artwork'));for(const item of arts){const b=button((state().components[item.key]?.removed?'[Hidden] ':'')+item.name,()=>selectRegion(id,item.key),'layer-select');b.dataset.layer=item.key;b.setAttribute('aria-pressed',String(selectedKey===item.key));layers.append(b)}}
    if(layers.children.length)tree.append(layers)
   }
  }
  $('restore-sections').disabled=!state().removed.length;
  const preset=catalog.presets.find(p=>catalog.sections.every(s=>p.choices[s.id]===state().variants[s.id]))?.id||'custom';$('preset').value=preset;
  if(focused){const same=[...tree.querySelectorAll('button')].find(b=>focused.group?b.dataset.group===focused.group:focused.layer?b.dataset.layer===focused.layer:b.classList.contains('region-select')&&b.closest('[data-region]')?.dataset.region===focused.region);const fallback=[...tree.querySelectorAll('.region-select')].find(b=>b.closest('[data-region]')?.dataset.region===selectedRegion);(same||fallback)?.focus({preventScroll:true})}
 }
 function updateDesign(key,value){if(!(key==='palette'?WPModel.paletteOptions(state()):options[key])?.some(([v])=>v===value))return;change('Updated '+labels[key],s=>{s.design[key]=value;if(key==='style')for(const k of recipeFields)s.design[k]=recipe(value)[k]},true)}
 function renderDesign(){designSystem?.render()}
 function group(title,help=null){const el=node('section','group'),heading=node('div','panel-title');el.dataset.inspectorGroup=title.replace(/ · .*/, '');heading.append(node('h3','',title));if(help)heading.append(helpBtn(help,title));el.append(heading);return el}
 function row(){return node('div','inline-actions')}
 const layoutLabels={mode:'Arrangement',gap:'Item gap',padding:'Inner padding',align:'Cross-axis alignment',justify:'Distribution',columns:'Grid columns',textAlign:'Text alignment',maxWidth:'Maximum width'};
 const layoutNames={stack:'Vertical stack',row:'Horizontal row (wrap)',grid:'Grid',start:'Start',center:'Center',end:'End',stretch:'Stretch','space-between':'Space between'};
 function layoutValueLabel(field,value){return layoutNames[value]||value+(['gap','padding'].includes(field)?' px':field==='maxWidth'?'%':'')}
 function renderGroupInspector(target,info,id){
  const g=canvas.groups(info.id).find(x=>x.id===id);
  target.append(button('← Select region',()=>selectRegion(info.id,null,false)));
  if(!g){target.append(node('p','hint','This container is not available in the current layout. Its settings are preserved.'));return}
  const section=group('Container layout','containerLayout'),active=WPModel.bucket(canvas.width);
  const own=WPModel.groupLayoutOwn(state(),id,layoutScope);
  const inherited=layoutScope==='all'?{}:WPModel.groupLayoutOwn(state(),id,'all');
  const effective=WPModel.groupLayout(state(),id,canvas.width);
  const scope=select('layout-scope',[['all','All viewports'],['desktop','Desktop only'],['mobile','Mobile only']],layoutScope);
  scope.onchange=()=>{layoutScope=scope.value;renderInspector();$('layout-scope')?.focus({preventScroll:true})};
  section.append(node('p','hint','Arrange the direct children of '+g.label+'. Existing content stays in normal responsive flow.'),field('Edit scope',scope),node('p','scope-note','Canvas: '+active+(layoutScope!=='all'&&layoutScope!==active?' · this scope is not currently visible':'')));
  for(const [key,allowed] of Object.entries(WPModel.layoutFields)){
   const parent=inherited[key],fallback=parent===undefined?'Native layout':layoutValueLabel(key,parent);
   const control=select('layout-'+key,[['','Inherit · '+fallback],...allowed.map(v=>[v,layoutValueLabel(key,v)])],own[key]||'');
   control.onchange=()=>{const value=control.value;change('Updated '+g.label+' · '+layoutLabels[key],s=>WPModel.setGroupLayout(s,id,layoutScope,key,value));$('layout-'+key)?.focus({preventScroll:true})};
   section.append(field(layoutLabels[key],control))
  }
  section.append(node('p','hint','Rows wrap automatically. Grid columns affect grid mode only; native layout restores the selected section variant. Start/end follow the website language. Current canvas: '+(effective.mode?layoutValueLabel('mode',effective.mode):'native layout')+'.'));
  const actions=row(),reset=button('Reset this scope',()=>change('Reset '+g.label+' · '+layoutScope,s=>WPModel.clearGroupLayout(s,id,layoutScope)),'','layout-reset-scope'),resetAll=button('Reset all',()=>change('Reset '+g.label+' layout',s=>WPModel.clearGroupLayout(s,id)),'','layout-reset-all');
  reset.disabled=!Object.keys(own).length;resetAll.disabled=!state().groupLayouts?.[id];actions.append(reset,resetAll);section.append(actions);target.append(section)
 }
 // Disclosure is editor chrome, never part of project state/history.
 const inspectorDisclosure=new Map();
 function organizeInspector(target){
  const primary=new Set(['Layout variant','Artwork alternatives','Content','Position','Container layout']);
  for(const section of [...target.children].filter(el=>el.matches('.group'))){
   const key=section.dataset.inspectorGroup||'Other controls',heading=section.firstElementChild,title=heading?.querySelector('h3');
   if(!title)continue;
   const scope=(WPModel.isGroup(selectedKey)?'container':selectedKey?(WPModel.isMedia(selectedKey)?'artwork':'component'):'section')+':'+key;
   const details=node('details','inspector-disclosure'),summary=node('summary','inspector-summary'),label=node('span','inspector-summary-label',title.textContent);
   details.dataset.disclosure=key;details.open=inspectorDisclosure.has(scope)?inspectorDisclosure.get(scope):primary.has(key);
   summary.append(label);const body=node('div','inspector-disclosure-body');
   const help=heading.querySelector('button[data-help]');
   if(help){const helpRow=node('div','inspector-help-row');helpRow.append(node('span','hint','About these controls'),help);body.append(helpRow)}
   for(const child of [...section.children].slice(1))body.append(child);
   details.append(summary,body);section.replaceWith(details);
   summary.addEventListener('click',()=>{inspectorDisclosure.set(scope,!details.open)});
   // Toggle may fire asynchronously on insertion; persist only explicit user changes.
  }
 }
 function renderInspector(){
  const target=$('inspector'),active=document.activeElement;
  const focused=target.contains(active)&&active.matches('button,select,input[type=range],summary,#inspector-selection')?{id:active.id,component:active.dataset.component,help:active.dataset.help,disclosure:active.closest('details')?.dataset.disclosure,summary:active.tagName==='SUMMARY',label:active.getAttribute('aria-label')||active.textContent}:null;
  drawInspector();organizeInspector(target);updatePositionReadout();
  if(!focused)return;
  const candidates=[...target.querySelectorAll('button,select,input[type=range]')],usable=el=>el&&!el.disabled&&!el.hidden&&el.getClientRects().length;
  let next=focused.summary?[...target.querySelectorAll('details > summary')].find(el=>el.parentElement.dataset.disclosure===focused.disclosure):focused.id?$(focused.id):candidates.find(el=>focused.component?el.dataset.component===focused.component:focused.help?el.dataset.help===focused.help&&el.getAttribute('aria-label')===focused.label:el.textContent===focused.label);
  if(next&&!focused.summary&&focused.disclosure&&next.closest('details')?.dataset.disclosure===focused.disclosure){next.closest('details').open=true}
  if(!usable(next)){const alternate={'move-up':'move-down','move-down':'move-up','item-earlier':'item-later','item-later':'item-earlier'}[focused.id];next=alternate?$(alternate):null}
  if(!usable(next))next=$('inspector-selection');
  if(usable(next))next.focus({preventScroll:true})
 }
 function drawInspector(){
  const target=$('inspector');target.replaceChildren();const info=region(selectedRegion),current=variant(selectedRegion);if(!info)return;
  const removed=state().removed.includes(selectedRegion);
  const selectionName=info.en+(selectedKey?' / '+(WPModel.isGroup(selectedKey)?WPModel.groups[selectedKey].label:WPModel.isMedia(selectedKey)?WPModel.media[selectedKey].label:'Text'): '');
  const selectedItem=selectedKey&&!WPModel.isGroup(selectedKey)?canvas.components(info.id).find(c=>c.key===selectedKey):null;
  const selectionRemoved=removed||!!state().components[selectedKey]?.removed;
  const dormant=!!selectedKey&&canvas.ready&&(WPModel.isGroup(selectedKey)?!canvas.groups(info.id).some(g=>g.id===selectedKey):!selectedItem?.visible)&&!selectionRemoved;
  const mobileLabel=$('mobile-selection-label'),mobileName=selectionName+(selectionRemoved?' · Removed':dormant?' · Not visible':'');if(mobileLabel.textContent!==mobileName)mobileLabel.textContent=mobileName;
  const path=$('selection-path');path.replaceChildren();const regionCrumb=button(info.en,()=>selectRegion(info.id,null,false),'path-crumb');regionCrumb.setAttribute('aria-label','Select '+info.en+' section');path.append(regionCrumb);if(selectedItem?.group){const groupCrumb=button(WPModel.groups[selectedItem.group]?.label||'Container',()=>selectRegion(info.id,selectedItem.group,false),'path-crumb');path.append(node('span','path-divider','›'),groupCrumb)}if(selectedKey){const label=WPModel.isGroup(selectedKey)?WPModel.groups[selectedKey].label:WPModel.isMedia(selectedKey)?WPModel.media[selectedKey].label:selectedItem?.tag==='a'?'Action link':selectedItem?.tag?.startsWith('h')?'Heading':'Text';path.append(node('span','path-divider','›'),node('span','path-current',label))}
  const title=node('h3','',selectionName);title.id='inspector-selection';title.tabIndex=-1;target.append(title);
  target.append(node('p','hint',removed?'This region is removed. Restore it to edit.':selectionRemoved?'This component is removed. Restore it to edit.':dormant?'This selection is not visible in the current layout. Its settings are preserved.':selectedKey?(WPModel.isGroup(selectedKey)?'Editing the selected container.':'Editing this component only.'):'Select a component or container below or on the canvas.'));
  if(removed){target.append(button('Restore '+info.en,()=>change('Restored '+info.en,s=>s.removed=s.removed.filter(id=>id!==info.id)),'primary'));return}
  if(WPModel.isGroup(selectedKey)){renderGroupInspector(target,info,selectedKey);return}
  if(!selectedKey){
   const g=group('Layout variant','library'),actions=row();
   const prev=button('‹',()=>cycle(-1),'','variant-prev');prev.setAttribute('aria-label','Previous section variant');
   const next=button('›',()=>cycle(1),'','variant-next');next.setAttribute('aria-label','Next section variant');
   actions.append(prev,node('span','variant-name',current.en),next);g.append(actions,node('p','hint',current.desc),button('Browse alternatives',openLibrary,'','browse-alternatives'));target.append(g);
   if(state().order.includes(info.id)){
    const pos=state().order.indexOf(info.id),g=group('Position','structure'),actions=row();
    const up=button('↑ Move up',()=>move(info.id,state().order[pos-1]),'','move-up');up.disabled=pos===0;
    const down=button('↓ Move down',()=>move(info.id,state().order[pos+1],true),'','move-down');down.disabled=pos===state().order.length-1;
    actions.append(up,down);g.append(actions,button('Remove section',remove,'danger','remove-section'));target.append(g)
   }
  }else{
   const item=canvas.components(selectedRegion).find(c=>c.key===selectedKey),c=state().components[selectedKey]||{};
   target.append(button('← Select region',()=>selectRegion(selectedRegion,null,false)));
   if(c.removed){const key=selectedKey;target.append(button('Restore component',()=>change('Restored component',s=>delete WPModel.component(s,key).removed),'primary','restore-component'))}
   else if(WPModel.isMedia(selectedKey)&&item?.type==='art'){
    const g=group('Artwork alternatives','library'),actions=row();const p=button('‹',()=>cycle(-1),'','art-prev'),n=button('›',()=>cycle(1),'','art-next');p.setAttribute('aria-label','Previous artwork');n.setAttribute('aria-label','Next artwork');actions.append(p,node('span','variant-name',WPCanvas.artNames[c.asset||'original']),n);g.append(actions,button('Replace artwork',openLibrary,'','replace-art'));
    const key=selectedKey,upload=node('input');upload.type='file';upload.id='art-upload';upload.accept='image/png,image/jpeg,image/webp';upload.onchange=async()=>{const f=upload.files[0];if(!f)return;const session=draftSession,request=Symbol(),initialPhoto=WPModel.photoFor(state(),key),initialComponent=JSON.stringify(state().components[key]||{});photoRequests.set(key,request);if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>250000){notice('Choose a PNG, JPEG or WebP under 250 KB.');return}try{const data=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(f)});const image=new Image();image.src=data;await image.decode();if(session!==draftSession||photoRequests.get(key)!==request||initialPhoto!==WPModel.photoFor(state(),key)||initialComponent!==JSON.stringify(state().components[key]||{})||state().removed.includes(key.split(':')[0])){notice('Artwork import canceled because the draft or target changed.');return}if(image.naturalWidth*image.naturalHeight>16000000)throw Error('Image dimensions too large');if(WPModel.photoTotal(state(),key)+data.length>WPModel.PHOTO_LIMIT){notice('Local artwork storage limit reached. Reset or replace an existing upload.');return}change('Imported local artwork',s=>{if(!WPModel.setPhoto(s,key,data))return;const part=WPModel.component(s,key);part.asset='photo';delete part.removed})}catch{if(session===draftSession&&photoRequests.get(key)===request)notice('Could not decode this image.')}finally{if(photoRequests.get(key)===request)photoRequests.delete(key);upload.value=''}};g.append(field('Import photo · max 250 KB',upload));
    if(c.asset==='photo'){const alt=node('input');alt.type='text';alt.id='art-alt';alt.maxLength=180;alt.value=c.alt?.[lang]??item.name;alt.onchange=()=>change('Edited image description',s=>{const part=WPModel.component(s,key);(part.alt||(part.alt={}))[lang]=alt.value});g.append(field('Image description · '+(lang==='fa'?'FA':'EN'),alt));}
    if(WPModel.photoFor(state(),key))g.append(button('Remove imported photo',()=>change('Removed imported photo',s=>{if(key==='home:art')s.photo=null;else delete s.photos[key];const part=WPModel.component(s,key);if(part.asset==='photo')part.asset='original';delete part.alt}),'','clear-photo'));
    const b=WPModel.bucket(canvas.width),scope=WPModel.widthScope(state(),key,canvas.width),size=node('input');size.type='range';size.id='art-width';size.min='35';size.max='100';size.value=String(WPModel.mediaWidth(state(),key,canvas.width));size.disabled=!WPModel.canSize(state(),key)||WPModel.offset(state(),key,canvas.width)?.mode==='absolute';
    const sizeLabel=field('Artwork width · '+size.value+'%',size);size.onchange=()=>resize(+size.value,key,scope);g.append(sizeLabel,node('p','hint',size.disabled?'This layout or absolute positioning controls artwork size. Use Position dimensions when available.':'Drag the artwork corner on the canvas or change the width here.'));
    if(!size.disabled){const layout=group('Responsive size','media');layout.append(node('p','hint','Editing '+(scope==='all'?'all widths (inherited)':scope+' override')+' · '+b+' preview'));
     if(scope==='all')layout.append(button('Override '+b+' width',()=>change('Created '+b+' size override',s=>WPModel.setWidth(s,key,WPModel.mediaWidth(s,key,canvas.width),b)),'','size-override'));
     else layout.append(button('Use inherited width',()=>change('Cleared '+b+' size override',s=>WPModel.clearWidth(s,key,b)),'','size-inherit'));
     layout.append(button('Reset all sizes',()=>change('Reset artwork sizes',s=>{for(const t of ['all','mobile','desktop'])WPModel.clearWidth(s,key,t)}),'','size-reset'));g.append(layout)}
    target.append(g)
   }else if(item?.type==='text'){
    const g=group('Content · '+(lang==='fa'?'Persian':'English'));const text=node('textarea');text.id='component-text';text.maxLength=1500;text.dir=lang==='fa'?'rtl':'ltr';text.value=state().text[lang][selectedKey]??canvas.currentText(selectedKey);const key=selectedKey;g.append(field('Text',text),button('Apply text',()=>editText(key,text.value),'primary','apply-text'));target.append(g)
   }else target.append(node('p','hint','This component is not present in the selected variant.'));
   if(item?.visible&&!c.removed&&WPModel.canPosition(state(),selectedKey)){
    const key=selectedKey,scope=WPModel.bucket(canvas.width),value=WPModel.offset(state(),key,canvas.width),g=group('Position · '+scope,'spatial');
    g.append(node('p','position-scope','Editing '+scope+' only. The other viewport keeps its own settings.'));
    const absolute=value?.mode==='absolute',mode=select('position-mode',[['flow','Flow · native layout'],['free','Free offset · retain layout space'],['absolute','Absolute · inside parent frame']],absolute?'absolute':value?'free':'flow');mode.onchange=()=>{const next=mode.value==='absolute'?canvas.absoluteGeometry(key):mode.value==='free'?{x:0,y:0}:null;if(mode.value==='absolute'&&!next){notice('This layer has no measurable frame.');return}position(key,scope,next)};g.append(field('Mode',mode));
    if(absolute&&WPModel.frameOptions(key).length){const frameSelect=select('position-frame',WPModel.frameOptions(key),value.frame||'native');frameSelect.onchange=()=>{const next=canvas.frameGeometry(key,frameSelect.value);if(!next){notice('The selected frame is not available in this layout.');frameSelect.value=value.frame||'native';return}position(key,scope,{...next,z:value.z})};g.append(field('Containing frame',frameSelect),node('p','hint','Switch between compatible frames, or hold Shift while dragging into a highlighted compatible frame. The original flow slot is preserved.'))}

    if(value){
     const properties=node('div','position-properties');
     const block=(title,specs)=>{const set=node('fieldset','property-block'),legend=node('legend','',title),fields=node('div','property-grid');set.append(legend,fields);for(const [axis,label,min,max] of specs){const input=node('input');input.type='number';input.id='position-'+axis;input.min=String(min);input.max=String(max);input.step='1';input.value=String(value[axis]);input.onchange=()=>{if(!input.value.trim()||!Number.isFinite(input.valueAsNumber)){input.value=String(value[axis]);return}const v=Math.max(min,Math.min(max,Math.round(input.valueAsNumber)));input.value=String(v);if(v!==value[axis])position(key,scope,{...value,[axis]:v})};fields.append(field(label,input))}properties.append(set)};
     block('Coordinates',absolute?[['x','X (px)',0,2000],['y','Y (px)',0,2000]]:[['x','X offset (px)',-480,480],['y','Y offset (px)',-480,480]]);
     if(absolute){block('Dimensions',[['width','Width (px)',24,1600],['height',item.type==='art'?'Height (px)':'Min height (px)',24,1200]]);block('Frame and stacking',[['frameHeight','Frame min height (px)',80,2000],['z','Layer order',0,9]])}
     g.append(properties);const output=node('p','position-rendered');output.id='position-rendered';output.setAttribute('role','status');g.append(output);
     if(absolute){const alignment=node('div','position-alignment');for(const [axis,label,labels] of [['x','Align horizontally',['Left','Center','Right']],['y','Align vertically',['Top','Middle','Bottom']]]){const control=select('position-align-'+axis,[['','Choose…'],...labels.map((v,i)=>[String(i),v])],'');control.onchange=()=>{if(control.value==='')return;const actual=canvas.positionGeometry(key);if(!actual)return;const limit=axis==='x'?actual.maxX:actual.maxY;position(key,scope,{...value,[axis]:Math.min(2000,Math.round(limit*Number(control.value)/2))})};alignment.append(field(label,control))}g.append(alignment)}
     g.append(button(absolute?'Return to flow':'Reset offset',()=>position(key,scope,absolute?null:{x:0,y:0}),'','position-reset'),node('p','hint',absolute?'Drag the selected layer or Move handle; resize at the lower-right corner. Text grows to fit its content. Align within the containing frame; overlap is intentional.':'Drag the selected layer or Move handle. Guides snap to nearby edges and centers; Alt bypasses snapping. Arrow keys nudge 8 px, Shift 24 px. Movement is bounded to the section.'))
    }
    else g.append(node('p','hint','Choose Free offset to retain layout space, or Absolute to position independently within the original parent frame.'));target.append(g)
   }
   if(item?.group&&!c.removed&&WPModel.offset(state(),selectedKey,canvas.width)?.mode!=='absolute'){
    const layout=canvas.groups(info.id).find(g=>g.id===item.group),keys=layout?.keys||[],idx=keys.indexOf(item.key),g=group('Component order','components'),actions=row();
    const up=button('← Earlier',()=>moveItem(item.group,item.key,keys[idx-1]),'','item-earlier');up.disabled=idx<=0;
    const down=button('Later →',()=>moveItem(item.group,item.key,keys[idx+1],true),'','item-later');down.disabled=idx<0||idx===keys.length-1;
    actions.append(up,down);g.append(node('p','hint',layout?.label||'Compatible group'),actions,button('Edit parent container',()=>selectRegion(info.id,item.group,false),'','edit-parent-container'),button('Duplicate component',duplicate,'','duplicate-component'));target.append(g)
   }
   const g=group('Component actions');if(!c.removed&&item?.visible)g.append(button('Remove component',remove,'danger','remove-component'));g.append(button('Reset component',()=>{const key=selectedKey;change('Reset component',s=>{delete s.components[key];delete s.text[lang][key];if(WPModel.isMedia(key)){if(key==='home:art')s.photo=null;else delete s.photos[key]}})}));target.append(g)
  }
  const groups=canvas.groups(info.id);
  if(groups.length){if(!selectedKey){const containers=group('Containers','containerLayout');for(const layout of groups)containers.append(button('Edit '+layout.label,()=>selectRegion(info.id,layout.id,false),'container-entry'));target.append(containers)}const g=group('Insert component','components'),item=canvas.components(info.id).find(c=>c.key===selectedKey);
   const targetGroup=select('insert-group',groups.map(x=>[x.id,x.label]),item?.group||groups[0].id),kind=select('insert-kind',[],'');
   const refreshKinds=()=>{const def=groups.find(x=>x.id===targetGroup.value);kind.replaceChildren(...WPModel.insertKinds[def.kind].map(k=>new Option({p:'Paragraph',h2:'Heading',a:'Action link'}[k],k)))};
   targetGroup.onchange=refreshKinds;refreshKinds();
   g.append(field('Container',targetGroup),field('Type',kind),button('+ Add component',()=>insertComponent(targetGroup.value,kind.value,item?.group===targetGroup.value?item.key:null),'primary','add-component'));target.append(g)
  }
  const components=canvas.components(info.id);
  if(components.length){const g=group('Editable components'),list=node('div','component-list');for(const item of components){
   const kind=item.type==='art'?'Artwork':item.tag==='a'?'Link':/^h[1-6]$/.test(item.tag||'')?'Heading':'Text',label=(item.name||item.key).trim(),short=label.length>65?label.slice(0,62)+'…':label;
   const b=button('',()=>selectRegion(info.id,item.key));b.dataset.component=item.key;b.setAttribute('aria-pressed',String(selectedKey===item.key));b.setAttribute('aria-label',kind+': '+label);b.title=label;
   const meta=node('span','component-kind',kind+(state().components[item.key]?.removed?' · Removed':item.visible?'':' · Not visible'));b.append(meta,node('span','component-name',short));list.append(b)
  }g.append(list);target.append(g)}
 }
 function openLibrary(candidate=null){
  if(!editing)return;libraryTrigger=document.activeElement;
  const isArt=WPModel.isMedia(selectedKey)&&canvas.components(selectedRegion).some(item=>item.key===selectedKey&&item.type==='art');
  if(selectedKey&&!isArt)return;
  const current=isArt?(state().components[selectedKey]?.asset||'original'):state().variants[selectedRegion];
  const items=isArt?WPModel.artIds.filter(id=>id!=='photo'||WPModel.photoFor(state(),selectedKey)).map(id=>({id,en:WPCanvas.artNames[id]})):region(selectedRegion).variants;
  libraryState={region:selectedRegion,key:selectedKey,current,choice:items.some(v=>v.id===candidate)?candidate:current,isArt,items,previewKey:null};
  $('library-title').textContent=isArt?'Replace artwork':'Replace '+region(selectedRegion).en.toLowerCase();
  $('library-description').textContent=isArt?'Choose compatible artwork. Your text and layout stay unchanged.':'Choose a layout to inspect its real preview at the selected width. Your draft changes only when you apply it.';
  $('alternative-search').value='';$('alternative-width').value=['320','390','768'].includes(viewport)?viewport:'1440';$('alternative-width-label').hidden=isArt;
  $('library-dialog').showModal();renderAlternatives()
 }
 function clearAlternativePreview(){
  for(const dispose of alternativeDisposers)dispose();alternativeDisposers=[];
  if(libraryState)libraryState.previewKey=null;
  for(const preview of $('library-list').querySelectorAll('.library-preview'))preview.remove()
 }
 function renderAlternatives(){
  if(!libraryState)return;
  const {items,isArt,current}=libraryState,list=$('library-list');clearAlternativePreview();list.replaceChildren();list.classList.toggle('art-grid',isArt);
  for(const item of items){
   const card=node('article','library-option');card.dataset.choice=item.id;
   const head=node('div','option-head'),label=node('div','alternative-label');label.append(node('h3','',item.en));
   if(item.id===current)label.append(node('span','alternative-current-tag','Current'));
   const b=button('Select',()=>{libraryState.choice=item.id;markLibrary()});b.dataset.choose=item.id;head.append(label,b);card.append(head);
   if(item.desc)card.append(node('p','hint',item.desc));
   if(isArt){const thumb=node('div','alternative-thumb');thumb.append((item.id==='original'&&canvas.originalArt(libraryState.key))||WPCanvas.artNode(document,item.id,WPModel.photoFor(state(),libraryState.key)));card.append(thumb)}
   list.append(card)
  }
  const empty=node('p','empty-library','No matching alternatives. Try a shorter search.');empty.id='alternatives-empty';empty.hidden=true;list.append(empty);filterAlternatives()
 }
 function filterAlternatives(){
  if(!libraryState)return;const q=$('alternative-search').value,matched=new Set(libraryState.items.filter(item=>WPLibrary.matches(q,item.en,item.id,item.desc)).map(item=>item.id));
  for(const card of $('library-list').querySelectorAll('.library-option'))card.hidden=!matched.has(card.dataset.choice);
  $('alternatives-empty').hidden=matched.size>0;$('alternative-count').textContent=matched.size+' of '+libraryState.items.length+' alternatives';markLibrary()
 }
 function markLibrary(){
  if(!libraryState)return;
  const {region:id,key,isArt,items,choice,current}=libraryState,list=$('library-list'),item=items.find(v=>v.id===choice);
  let selected=null;
  for(const card of list.querySelectorAll('.library-option')){const on=card.dataset.choice===choice;card.classList.toggle('selected',on);const b=card.querySelector('[data-choose]');b.textContent=on?'Selected':'Select';b.setAttribute('aria-pressed',String(on));if(on&&!card.hidden)selected=card}
  $('alternative-current').textContent=items.find(v=>v.id===current)?.en||current;
  $('alternative-selected').textContent=item?.en||'None';
  $('alternative-selection-note').textContent=!selected?'The proposed design is hidden by the search. Clear the search or select a visible item.':choice===current?'This is your current choice. Select another option to make a change.':'Preview only — your project is unchanged.';
  $('library-apply').disabled=!selected||choice===current;
  const width=Number($('alternative-width').value),previewKey=selected?choice+':'+width:null;
  if(libraryState.previewKey===previewKey)return;
  clearAlternativePreview();if(!selected||!item)return;
  libraryState.previewKey=previewKey;
  const preview=node('div','library-preview'+(isArt?' art-preview':''));selected.append(preview);
  if(isArt)preview.append((item.id==='original'&&canvas.originalArt(key))||WPCanvas.artNode(document,item.id,WPModel.photoFor(state(),key)));
  else {const draft=WPModel.clone(state());draft.variants[id]=item.id;alternativeDisposers.push(WPCanvas.libraryPreview(preview,draft,lang,id,width))}
 }
 $('alternative-search').addEventListener('input',filterAlternatives);$('alternative-width').onchange=markLibrary;
 $('library-close').onclick=$('library-cancel').onclick=()=>$('library-dialog').close();
 $('library-apply').onclick=()=>{if(!libraryState||$('library-apply').disabled)return;const {region:id,key,choice}=libraryState;$('library-dialog').close();if(WPModel.isMedia(key))change('Replaced '+WPModel.media[key].label,s=>{const c=WPModel.component(s,key);c.asset=choice;delete c.removed});else changeVariant(id,choice)};
 $('library-dialog').addEventListener('close',()=>{libraryState=null;for(const dispose of alternativeDisposers)dispose();alternativeDisposers=[];$('library-list').replaceChildren();const el=libraryTrigger?.isConnected&&libraryTrigger.getClientRects().length?libraryTrigger:assetLibrary?.view==='library'?$('library-tab'):$('browse-alternatives')||$('replace-art');libraryTrigger=null;if(el)el.focus()});
 $('undo').onclick=()=>history.undo();$('redo').onclick=()=>history.redo();document.addEventListener('keydown',handleKey);
 $('preset').replaceChildren(...catalog.presets.map(p=>new Option(p.en,p.id)),new Option('Custom composition','custom'));
 $('preset').onchange=()=>{const p=catalog.presets.find(x=>x.id===$('preset').value);if(p)change('Applied composition preset',s=>s.variants={...p.choices},true)};
 $('restore-sections').onclick=()=>change('Restored all regions',s=>s.removed=[]);
 $('viewport').onchange=()=>{viewport=$('viewport').value;canvas.setViewport(viewport);$('canvas-label').textContent='Homepage · '+(viewport==='fit'?'Fit':viewport+' px')};
 $('language').onchange=()=>{lang=$('language').value;canvas.render(state(),lang,true);renderInspector()};
 $('edit-mode').onclick=()=>{editing=!editing;document.body.classList.toggle('presenting',!editing);$('edit-mode').textContent=editing?'Done editing':'Edit website';$('edit-mode').setAttribute('data-editing',String(editing));$('edit-mode').setAttribute('aria-pressed',String(editing));canvas.setEditing(editing);workspace.render();canvas.fit()};
 $('reset-project').onclick=()=>{if(!confirm('Reset this local prototype? Undo can restore the previous design.'))return;invalidateDraft();change('Reset local prototype',s=>{Object.assign(s,WPModel.clone(initial))},true)};
 const identityUI=WPIdentity.init({state,foundation,research,language:()=>lang,apply:id=>change('Updated brand identity',s=>{s.identity=WPIdentity.clean(id)})});
 $('identity-button').onclick=identityUI.openEdit;$('board-button').onclick=identityUI.openBoard;
 const paletteUI=WPPaletteUI.init({selected:()=>WPModel.selectedPalette(state()),save:(id,data,baseline)=>{let saved=null;change('Saved custom palette',s=>{saved=WPModel.savePalette(s,id,data,baseline)},true);return !!saved},remove:id=>change('Deleted custom palette',s=>WPModel.removePalette(s,id),true)});
 designSystem=WPDesign.init({state,options,labels,foundation,research,update:updateDesign,editPalette:p=>paletteUI.open(p),draftSession:()=>draftSession,importFonts:items=>{let count=0;change('Imported local font faces',s=>{count=WPFonts.merge(s,items)});return count},fontSetting:(l,r,k,v)=>change('Updated '+l.toUpperCase()+' '+r+' '+k,s=>WPFonts.set(s,l,r,k,v)),removeFont:key=>change('Removed local font family',s=>WPFonts.removeFamily(s,key)),resetType:l=>change('Reset '+l.toUpperCase()+' typography overrides',s=>{s.typography[l]={}}),importPalettes:items=>{let count=0;change('Imported palettes',s=>{count=WPModel.importPalettes(s,items)},true);return count},validRadius:WPModel.validRadius,radius:(key,value)=>change('Updated '+key+' corner',s=>WPModel.setRadius(s,key,value),true),resetRadii:()=>change('Reset corner overrides',s=>{s.radii={}},true)});
 assetLibrary=WPLibrary.init({catalog,onView:view=>{workspace.show('left');if(view==='design')designSystem.render()},context:()=>({region:region(selectedRegion).en,key:selectedKey,label:canvas.components(selectedRegion).find(x=>x.key===selectedKey)?.name||WPModel.groups[selectedKey]?.label||'',variants:state().variants}),targets:libraryTargets,apply:applyLibraryItem,beginDrag:descriptor=>editing&&canvas.beginLibraryDrag(descriptor),endDrag:()=>canvas.endLibraryDrag(),browse:(id,candidate)=>{selectRegion(id,null,true);openLibrary(candidate)}});
 quickFind=WPQuickFind.init({items:()=>{
  const open=(id)=>()=>$(id).click(),reveal=(view)=>()=>{if(!editing)$('edit-mode').click();assetLibrary.setView(view);workspace.show('left');$(view+'-tab').focus({preventScroll:true})};
  const pick=(id,key=null)=>()=>{if(!editing)$('edit-mode').click();assetLibrary.setView('page');selectRegion(id,key,true);workspace.show('right');if(matchMedia('(max-width: 850px)').matches)$('mobile-inspect').click();else $('inspector-selection')?.focus({preventScroll:true})};
  const items=[['New project','Choose a starting layout','start new template create',open('start-button')],['Saved projects','Open, rename or duplicate projects','project concept backup import',open('projects-button')],['Page structure','Organize sections and layers','build tree navigator',reveal('page')],['Component library','Add or replace components, artwork and layouts','insert asset image',reveal('library')],['Global design','Change palette, typography and material','colors fonts style theme',reveal('design')],['Compare designs','Explore and compare concepts','alternatives candidates',open('compare-button')],['Present / Export','Preview and download website','delivery html preview publish',open('delivery-button')],['Share palette','Copy a palette link','share colors',open('share-button')],['Guide','Learn how the editor works','help onboarding tutorial',open('guide')]].map(([title,detail,keywords,run])=>({title,detail,keywords,run,category:'Actions'}));
  for(const id of ['header',...state().order,'footer']){const info=region(id);items.push({title:info.en,detail:'Section · '+variant(id).en+(state().removed.includes(id)?' · Removed':''),keywords:id,category:'Sections',run:pick(id)});if(state().removed.includes(id)||!canvas.ready)continue;
   for(const g of canvas.groups(id))items.push({title:g.label,detail:info.en+' · Container',keywords:g.id,category:'Layers',run:pick(id,g.id)});
   for(const item of canvas.components(id)){const kind=item.type==='art'?'Artwork':item.tag==='a'?'Action link':item.tag?.startsWith('h')?'Heading':'Text';items.push({title:item.name||kind,detail:info.en+' · '+kind+(!item.visible?' · Hidden':''),keywords:[item.key,info.en,kind].join(' '),category:'Layers',run:pick(id,item.key)})}
  }return items
 }});
 projectUI=WPProjectUI.init({store:projects,switchProject,createProject,deleteProject,restoreConcept,sanitize:d=>WPModel.sanitize(d,initial,catalog,options),importProject:async data=>{invalidateDraft();if(!await projects.importProject(data))return false;openCurrentProject();return true}});projectUI.render();
 WPCompare.init({state,options,labels,catalog,foundation,research,recipes:styleConfig.recipes,recipeFields,language:()=>lang,concepts:()=>projects.concepts(),concept:id=>projects.concept(id),saveConcept:async(label,draft)=>{if(!projects.saveConcept(label,WPModel.sanitize(draft,initial,catalog,options)))return {ok:false,message:'Could not add concept. Check the project limit and storage budget.'};await projects.flush();return {ok:!projects.error,message:projects.error?'Concept added in memory, but not saved: '+projects.error:'Saved candidate as a local concept.'}},apply:draft=>{invalidateDraft();selectedKey=null;selectedRegion='home';layoutScope='all';change('Applied comparison candidate',s=>Object.assign(s,WPModel.sanitize(draft,initial,catalog,options)),true)}});
 WPDelivery.init({state,language:()=>lang,name:()=>projects.active().name});
 WPOnboarding.init({presets:catalog.presets,create:(label,preset)=>createProject(label,null,preset),editSample:()=>{if(!editing)$('edit-mode').click();$('page-tab').click();workspace.show('right');const item=canvas.components('home').find(c=>c.key==='home:heroTitle'&&c.visible);selectRegion('home',item?.key||null,true);if(matchMedia('(max-width: 850px)').matches)$('mobile-inspect').click();else $('component-text')?.focus({preventScroll:true})},afterCreate:()=>{if(!editing)$('edit-mode').click();$('page-tab').click();$('start-button').focus();notice('Project created. Select a section or element to begin.')}});
 const sharing=WPShare.init({state,notice,apply:p=>{let ok=false;change('Applied shared palette',s=>{ok=WPShare.apply(s,p)},true);return ok}});
 renderTree();renderDesign();renderHistory();canvas.render(state(),lang,true);canvas.setViewport(viewport);sharing.receive();
 window.webPaletteEditor={snapshot:()=>WPModel.clone(state()),projects:()=>projects.list(),concepts:()=>projects.concepts(),flush:()=>projects.flush()};
})().catch(err=>{document.getElementById('loading').textContent='Editor unavailable: '+err.message;document.documentElement.dataset.editorReady='error'});