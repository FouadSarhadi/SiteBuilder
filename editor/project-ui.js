'use strict';
const WPProjectUI=(()=>{
 function init(api){
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',value='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n};
  const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
  const dialog=$('projects-dialog'),list=$('project-list'),concepts=$('concept-list'),message=$('project-message'),input=$('project-label');
  const store=api.store;let mode='create',incoming=null,sequence=0,importing=false,formTrigger=null;
  function error(text){message.textContent=text;message.hidden=!text}
  function render(){
   const active=store.active();$('active-project-name').textContent=active.name+' / Homepage';$('projects-button').title=active.name+' / Homepage';$('projects-button').setAttribute('aria-label','Projects: '+active.name);$('project-current').textContent=active.name;list.replaceChildren();concepts.replaceChildren();
   for(const p of store.list()){
    const row=el('article','project-row'),main=el('div','project-row-main');row.dataset.project=p.id;row.dataset.active=String(p.active);
    const title=el('strong','',p.name);main.append(title,el('small','',(p.active?'Current project · ':'')+p.conceptCount+' saved concept'+(p.conceptCount===1?'':'s')));row.append(main);
    const open=btn(p.active?'Current':'Open',()=>{if(api.switchProject(p.id)){error('');dialog.close()}},p.active?'':'primary');open.disabled=p.active;
    const rename=btn('Rename',()=>{setMode('rename',p.id,p.name);input.focus()});
    const duplicate=btn('Duplicate',()=>{setMode('duplicate',p.id,p.name+' copy');input.focus()});
    const remove=btn('Delete',()=>{if(!confirm('Delete project “'+p.name+'” and all its saved concepts?'))return;if(!api.deleteProject(p.id))error('Keep at least one project.');else{error('');render()}},'danger');remove.disabled=store.list().length<=1;
    const actions=el('div','project-row-actions');actions.append(open,rename,duplicate,btn('Export',()=>{try{WPTransfer.download(store.backup(p.id),api.sanitize);transferMessage('Project backup downloaded.')}catch(e){transferMessage(e.message,true)}}),remove);row.append(actions);list.append(row)
   }
   for(const c of store.concepts()){
    const row=el('article','project-row'),info=el('div','project-row-main');row.dataset.concept=c.id;
    info.append(el('strong','',c.name),el('small','',c.design.palette+' · '+c.design.theme+' · '+c.design.style));row.append(info);
    const actions=el('div','project-row-actions');
    actions.append(btn('Restore',()=>{if(api.restoreConcept(c.id)){dialog.close();error('')}},'primary'),btn('Delete',()=>{if(!confirm('Delete saved concept “'+c.name+'”?'))return;if(store.deleteConcept(c.id)){error('');render()}},'danger'));row.append(actions);concepts.append(row)
   }
   if(!concepts.children.length)concepts.append(el('p','hint','No saved concepts yet. Save the current draft as a named snapshot.'));
   $('project-count').textContent=store.list().length+' / '+WPProjects.MAX_PROJECTS+' projects';$('concept-count').textContent=store.concepts().length+' / '+WPProjects.MAX_CONCEPTS+' concepts';
   $('project-create').disabled=store.list().length>=WPProjects.MAX_PROJECTS;
   $('project-save-concept').disabled=store.concepts().length>=WPProjects.MAX_CONCEPTS;
   renderStatus();filter()
  }
  function renderStatus(){$('project-storage-error').textContent=store.error||'';$('project-storage-error').hidden=!store.error;$('project-retry').hidden=!store.error||store.blocked}
  function filter(){const q=$('project-search').value.trim().toLocaleLowerCase();for(const [container,empty,selector] of [[list,'project-search-empty','[data-project]'],[concepts,'concept-search-empty','[data-concept]']]){const rows=[...container.querySelectorAll(selector)];for(const row of rows)row.hidden=!!q&&!row.querySelector('strong').textContent.toLocaleLowerCase().includes(q);$(empty).hidden=!q||!rows.length||rows.some(row=>!row.hidden)}}
  $('project-search').oninput=filter;
  let target=null;
  function closeForm(restore=false){$('project-form').hidden=true;input.value='';error('');target=null;mode='create';if(restore){if(formTrigger?.isConnected&&formTrigger.getClientRects().length)formTrigger.focus();else $('project-create').focus()}formTrigger=null}
  function setMode(next,id=null,value=''){
   formTrigger=document.activeElement;$('project-form').hidden=false;
   mode=next;target=id;input.value=value;$('project-form-title').textContent=({create:'New project',duplicate:'Duplicate project',rename:'Rename project',concept:'Save concept'})[mode];
   $('project-submit').textContent=({create:'Create project',duplicate:'Create copy',rename:'Rename',concept:'Save snapshot'})[mode];error('')
  }
  function transferMessage(value,bad=false){const n=$('transfer-status');n.textContent=value;n.hidden=!value;n.classList.toggle('project-error',bad)}
  function resetTransfer(){sequence++;incoming=null;$('transfer-file').value='';$('transfer-preview').hidden=true;$('transfer-confirm').disabled=true;$('transfer-open').disabled=false;transferMessage('')}
  $('transfer-open').onclick=()=>{resetTransfer();$('transfer-file').click()};
  $('transfer-file').onchange=async()=>{
   const f=$('transfer-file').files[0],serial=++sequence;if(!f)return;
   incoming=null;$('transfer-preview').hidden=true;$('transfer-confirm').disabled=true;$('transfer-open').disabled=true;transferMessage('Validating project and local assets…');
   try{
    if(f.size>WPTransfer.MAX_BYTES)throw Error('Project backup exceeds the 24 MiB file limit.');
    const data=WPTransfer.parse(await f.text(),api.sanitize),assets=await WPTransfer.validateAssets(data);
    if(serial!==sequence||!dialog.open)return;
    incoming=data;$('transfer-name').textContent=data.name;$('transfer-summary').textContent=data.concepts.length+' saved concepts · '+assets.images+' unique images · '+assets.fonts+' font faces';
    $('transfer-preview').hidden=false;$('transfer-confirm').disabled=false;transferMessage('Validated. Import creates a new local project; existing projects are unchanged.')
   }catch(e){if(serial===sequence&&dialog.open)transferMessage(e.message||'Invalid project backup.',true)}
   finally{if(serial===sequence){$('transfer-open').disabled=false;$('transfer-file').value=''}}
  };
  $('transfer-cancel').onclick=resetTransfer;
  $('transfer-confirm').onclick=async()=>{
   if(!incoming||importing)return;const data=incoming;importing=true;$('transfer-confirm').disabled=true;$('transfer-open').disabled=true;$('transfer-cancel').disabled=true;$('projects-close').disabled=true;dialog.querySelector('.project-columns').inert=true;$('project-form').inert=true;
   try{
    if(!await api.importProject(data))throw Error('Import rejected. Check local project limit, storage budget or workspace save status. Existing projects are unchanged.');
    resetTransfer();render();
    transferMessage('Project imported as a separate copy and saved locally.')
   }catch(e){transferMessage(e.message,true);$('transfer-confirm').disabled=false}
   finally{importing=false;$('transfer-open').disabled=false;$('transfer-cancel').disabled=false;$('projects-close').disabled=false;dialog.querySelector('.project-columns').inert=false;$('project-form').inert=false}
  };
  dialog.addEventListener('cancel',e=>{if(importing)e.preventDefault()});
  dialog.addEventListener('close',()=>{if(!dialog.open){resetTransfer();closeForm();$('project-search').value=''}});
  $('projects-button').onclick=()=>{resetTransfer();closeForm();$('project-search').value='';render();dialog.showModal();$('project-search').focus()};
  $('project-form-cancel').onclick=()=>closeForm(true);
  $('projects-close').onclick=()=>dialog.close();
  $('project-create').onclick=()=>{setMode('create');input.focus()};
  $('project-save-concept').onclick=()=>{setMode('concept');input.focus()};
  $('project-retry').onclick=async()=>{await store.retry();render()};
  $('project-form').onsubmit=e=>{
   e.preventDefault();const label=input.value.trim();if(!label){error('Enter a name.');return}
   let ok=false;
   if(mode==='create')ok=api.createProject(label);
   else if(mode==='duplicate')ok=api.createProject(label,target);
   else if(mode==='rename')ok=store.rename(target,label);
   else if(mode==='concept')ok=store.saveConcept(label);
   if(!ok){error('Could not save this item. Check the project/concept limits and available storage.');return}
   closeForm();$('project-search').value='';render();$('project-create').focus()
  };
  return {render,renderStatus};
 }
 return {init};
})();