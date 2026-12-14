'use strict';
const WPProjectUI=(()=>{
 function init(api){
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',value='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n};
  const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
  const dialog=$('projects-dialog'),list=$('project-list'),concepts=$('concept-list'),message=$('project-message'),input=$('project-label');
  const store=api.store;let mode='create';
  function error(text){message.textContent=text;message.hidden=!text}
  function render(){
   const active=store.active();$('active-project-name').textContent=active.name+' / Homepage';$('project-current').textContent=active.name;list.replaceChildren();concepts.replaceChildren();
   for(const p of store.list()){
    const row=el('article','project-row'),main=el('div','project-row-main');row.dataset.project=p.id;row.dataset.active=String(p.active);
    const title=el('strong','',p.name);main.append(title,el('small','',p.conceptCount+' saved concept'+(p.conceptCount===1?'':'s')));row.append(main);
    const open=btn(p.active?'Current':'Open',()=>{if(api.switchProject(p.id)){error('');dialog.close()}},p.active?'':'primary');open.disabled=p.active;
    const rename=btn('Rename',()=>{setMode('rename',p.id,p.name);input.focus()});
    const duplicate=btn('Duplicate',()=>{setMode('duplicate',p.id,p.name+' copy');input.focus()});
    const remove=btn('Delete',()=>{if(!confirm('Delete project “'+p.name+'” and all its saved concepts?'))return;if(!api.deleteProject(p.id))error('Keep at least one project.');else{error('');render()}},'danger');remove.disabled=store.list().length<=1;
    const actions=el('div','project-row-actions');actions.append(open,rename,duplicate,remove);row.append(actions);list.append(row)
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
   renderStatus()
  }
  function renderStatus(){$('project-storage-error').textContent=store.error||'';$('project-storage-error').hidden=!store.error;$('project-retry').hidden=!store.error||store.blocked}
  let target=null;
  function setMode(next,id=null,value=''){
   mode=next;target=id;input.value=value;$('project-form-title').textContent=({create:'New project',duplicate:'Duplicate project',rename:'Rename project',concept:'Save concept'})[mode];
   $('project-submit').textContent=({create:'Create project',duplicate:'Create copy',rename:'Rename',concept:'Save snapshot'})[mode];error('')
  }
  $('projects-button').onclick=()=>{setMode('create');render();dialog.showModal()};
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
   setMode('create');render();if(mode==='create')input.focus()
  };
  return {render,renderStatus};
 }
 return {init};
})();