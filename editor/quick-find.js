'use strict';
// Search over explicit editor actions and registered canvas layers, never arbitrary DOM commands.
const WPQuickFind=(()=>{
 const norm=v=>String(v||'').normalize('NFKC').toLocaleLowerCase().trim();
 function rank(item,q){
  const words=norm(q).split(/\s+/).filter(Boolean),title=norm(item.title),hay=norm([item.title,item.detail,item.keywords].join(' '));
  if(!words.every(w=>hay.includes(w)))return -1;
  if(!words.length)return 0;
  return words.reduce((n,w)=>n+(title===w?12:title.startsWith(w)?7:title.includes(w)?4:1),0)
 }
 function init(api){
  const $=id=>document.getElementById(id),dialog=$('quick-find-dialog'),input=$('quick-find-input'),results=$('quick-find-results'),count=$('quick-find-count');
  let entries=[],visible=[],cursor=0,previous=null,activated=false;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  function highlight(index,scroll=false){cursor=Math.max(0,Math.min(index,visible.length-1));[...results.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('current',i===cursor));if(scroll)results.querySelectorAll('button')[cursor]?.scrollIntoView({block:'nearest'})}
  function activate(item){if(!item)return;activated=true;dialog.close();try{item.run()}finally{if(!document.querySelector('dialog[open]')&&document.activeElement===document.body)$('quick-find').focus()}}
  function render(){
   const q=input.value;visible=entries.map((item,i)=>({item,i,score:rank(item,q)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.item).slice(0,80);
   results.replaceChildren();let last=null;for(const item of visible){
    if(item.category!==last){last=item.category;results.append(el('h3','find-category',last))}
    const b=el('button','find-result');b.type='button';b.append(el('strong','',item.title),el('small','',item.detail));b.onclick=()=>activate(item);b.onfocus=()=>highlight(visible.indexOf(item));results.append(b)
   }
   count.textContent=visible.length+' result'+(visible.length===1?'':'s')+(visible.length===80?' · refine search':'');
   if(!visible.length)results.append(el('p','hint','No matching actions or layers. Try a shorter search.'));
   highlight(0)
  }
  function open(layerOnly=false){
   if(document.querySelector('dialog[open]'))return;
   activated=false;previous=document.activeElement;entries=api.items().filter(x=>!layerOnly||x.category!=='Actions');input.value='';render();dialog.showModal();input.focus()
  }
  $('quick-find').onclick=()=>open();$('find-layer').onclick=()=>open(true);$('quick-find-close').onclick=()=>dialog.close();
  input.addEventListener('input',render);
  dialog.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();highlight(cursor+(e.key==='ArrowDown'?1:-1),true);input.focus()}
   else if(e.key==='Enter'&&e.target===input){e.preventDefault();activate(visible[cursor])}
  });
  dialog.addEventListener('close',()=>{if(!activated&&previous?.isConnected&&previous.getClientRects().length)previous.focus()});
  function shortcut(e){
   if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();open()}
  }
  document.addEventListener('keydown',shortcut);
  return {shortcut}
 }
 return {init,rank}
})();
