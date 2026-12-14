// Injected only into the development iframe, after the complete product script.
// Opaque sandbox storage is unavailable: the product's existing guarded storage
// calls fall back to default state. No production localStorage writes are possible.
(()=>{
  const send=(kind,extra={})=>parent.postMessage({kind,session:WORKSPACE_SESSION,...extra},WORKSPACE_PARENT);
  const sectionIds=['home','services','work','studio','approach','pricing','insights','contact'];
  const launchers={library:'all',report:'contrast',compare:'v13CompareBtn',identity:'v14IdentityBtn',board:'v14BoardBtn'};
  const allowedViews=new Set(['page','header',...sectionIds,'footer','panel',...Object.keys(launchers)]);
  let lastView=null;
  const isolation=document.createElement('style');
  isolation.textContent='[data-workspace-hidden]{display:none!important} html[data-workspace-isolated] body{min-height:100vh}';
  document.head.append(isolation);
  function keepOnly(nodes,keep){for(const node of nodes)node.toggleAttribute('data-workspace-hidden',!keep.includes(node))}
  function bodyChild(element){let node=element;while(node&&node.parentElement!==document.body)node=node.parentElement;return node}
  function view(target,force=false){
    if(!allowedViews.has(target))throw new Error('Unknown preview target');
    if(target===lastView&&!force)return;
    for(const d of document.querySelectorAll('dialog[open]'))d.close();
    panelOpen(false);
    for(const node of document.querySelectorAll('[data-workspace-hidden]'))node.removeAttribute('data-workspace-hidden');
    document.documentElement.toggleAttribute('data-workspace-isolated',target!=='page');
    if(target!=='page'){
      const main=document.querySelector('main');
      let visible;
      if(sectionIds.includes(target)){visible=main;keepOnly([...main.children],[document.getElementById(target)])}
      else if(target==='header'||target==='footer')visible=document.querySelector('body > '+target);
      else if(target==='panel')visible=document.getElementById('panel');
      else {
        const dialogId={library:'library',report:'report',compare:'v13Compare',identity:'v14Identity',board:'v14Board'}[target];
        visible=bodyChild(document.getElementById(dialogId));
      }
      if(!visible)throw new Error('Missing preview DOM for '+target);
      // Preserve native dialog hosts even in isolated sections: e.g. portfolio
      // opens its real case viewer and the panel opens the real library.
      const nodes=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
      const dialogHosts=nodes.filter(n=>n.matches('dialog')||n.querySelector('dialog'));
      keepOnly(nodes,[visible,...dialogHosts]);
      if(target==='panel')panelOpen(true);
      if(launchers[target])document.getElementById(launchers[target]).click();
    }
    lastView=target;window.scrollTo(0,0);
  }
  function setPicker(id,value){
    const el=document.getElementById(id);
    if(![...el.options].some(option=>option.value===value))throw new Error('Invalid '+id+' fixture');
    if(el.value!==value){el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  function apply(f){
    const p=PRESETS.find(p=>p.id===f.palette);
    if(!p||!['fa','en'].includes(f.language)||!['light','dark'].includes(f.theme)||!['full','mono'].includes(f.mode)||!['quiet','balanced','bold'].includes(f.tone))throw new Error('Invalid fixture');
    const paletteChanged=active.id!==p.id;
    if(paletteChanged)select(p);
    if(theme!==f.theme)setTheme(f.theme);
    if(mode!==f.mode)setMode(f.mode);
    if(v14Tone!==f.tone)v14SetTone(f.tone);
    if(lang!==f.language)setLanguage(f.language);
    setPicker('v23EnType',f.enType);setPicker('v23FaType',f.faType);setPicker('v22Hero',f.hero);
    view(f.view,paletteChanged&&f.view==='library');
  }
  // srcdoc relative # links otherwise resolve against the outer page.
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href^="#"]');if(!a)return;
    const target=document.getElementById(a.getAttribute('href').slice(1));
    if(target){e.preventDefault();target.scrollIntoView({block:'start'})}
  });
  try{
    if(typeof PRESETS==='undefined'||typeof registerAfter!=='function'||!document.getElementById('v22Hero'))throw new Error('Product runtime not initialized');
    addEventListener('message',event=>{
      if(event.source!==parent||event.origin!==WORKSPACE_PARENT)return;
      const data=event.data;if(!data||data.kind!=='palette-workspace-apply'||data.session!==WORKSPACE_SESSION)return;
      try{apply(data.fixture);requestAnimationFrame(()=>send('palette-workspace-result',{revision:data.revision,width:innerWidth,palette:active.name}))}
      catch(err){send('palette-workspace-result',{revision:data.revision,error:err.message})}
    });
    send('palette-workspace-ready',{palettes:PRESETS.map(p=>[p.id,p.name+' · '+p.collection])});
  }catch(err){send('palette-workspace-fatal',{error:err.message})}
})();
