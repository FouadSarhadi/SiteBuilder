'use strict';
// Palette-only links are explicit, bounded snapshots. Never include project
// text, local font/image bytes, identity, or saved concepts.
const WPShare=(()=>{
 const PREFIX='#palette=',LIMIT=4096,allowed={theme:['light','dark'],mode:['full','mono'],tone:['quiet','balanced','bold']};
 function parse(hash){
  if(typeof hash!=='string'||!hash.startsWith(PREFIX))return null;
  if(hash.length>LIMIT)throw Error('Palette link is too large.');
  let raw;try{raw=JSON.parse(decodeURIComponent(hash.slice(PREFIX.length)))}catch{throw Error('Invalid palette link.')}
  const p=WPModel.paletteData(raw);if(!p)throw Error('Invalid palette link: expected five HEX colors and a name and family.');
  const result={...p};for(const [k,values] of Object.entries(allowed)){const v=raw[k]??(k==='tone'?'balanced':null);if(!values.includes(v))throw Error('Invalid palette link: unsupported '+k+'.');result[k]=v}return result
 }
 function link(state,href){
  const p=WPModel.selectedPalette(state),u=new URL(href);
  u.search='';u.hash='';u.hash='palette='+encodeURIComponent(JSON.stringify({name:p.name,family:p.family,colors:p.colors,theme:state.design.theme,mode:state.design.mode,tone:state.design.tone}));return u.href
 }
 function apply(state,p){
  const data=WPModel.paletteData(p);if(!data||Object.entries(allowed).some(([k,values])=>!values.includes(p[k])))return false;
  const same=WPModel.paletteList(state).find(x=>x.name===data.name&&x.family===data.family&&x.colors.every((v,i)=>v.toUpperCase()===data.colors[i]));
  const id=same?.id||WPModel.savePalette(state,null,data,data);if(!id)return false;
  state.design.palette=id;for(const k of Object.keys(allowed))state.design[k]=p[k];return true
 }
 function init(api){
  const $=id=>document.getElementById(id),dialog=$('share-dialog');let incoming=null,mode='out';
  function message(text){$('share-message').textContent=text;$('share-message').hidden=!text}
  function preview(p){const box=$('share-swatches');box.replaceChildren();for(const color of p.colors){const sw=document.createElement('span');sw.style.backgroundColor=color;sw.title=color;box.append(sw)}$('share-summary').textContent=p.name+' · '+p.theme+' · '+p.mode+' · '+p.tone}
  function clearHash(){if(location.hash.startsWith(PREFIX)){const u=new URL(location.href);u.hash='';history.replaceState(null,'',u)}}
  function open(){
   if(dialog.open)return;mode='out';incoming=null;const url=link(api.state(),location.href);preview(parse(new URL(url).hash));
   $('share-title').textContent='Share palette';$('share-description').textContent='Only the five source colors, name, family, theme, distribution and presence are included. The recipient needs access to this editor deployment.';
   $('share-out').hidden=false;$('share-apply').hidden=true;$('share-url').value=url;$('share-cancel').textContent='Close';message('');dialog.showModal()
  }
  function receive(){
   if(!location.hash.startsWith(PREFIX))return;
   if(dialog.open)return;
   try{incoming=parse(location.hash)}catch(e){clearHash();api.notice(e.message,6000);return}
   mode='in';preview(incoming);$('share-title').textContent='Open shared palette';$('share-description').textContent='Apply these colors to the active project? Other design settings, content, fonts and images are unchanged. You can undo this change.';
   $('share-out').hidden=true;$('share-apply').hidden=false;$('share-cancel').textContent='Cancel';message('');dialog.showModal()
  }
  $('share-button').onclick=open;
  function dismiss(){if(mode==='in')clearHash();dialog.close()}
  $('share-close').onclick=$('share-cancel').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  $('share-copy').onclick=async()=>{
   try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText($('share-url').value);if(dialog.open&&mode==='out'){message('Palette link copied.');api.notice('Palette link copied.')}}catch{if(dialog.open&&mode==='out'){$('share-url').focus();$('share-url').select();message('Clipboard unavailable. The link is selected; copy it manually.');api.notice('Link selected for manual copy.')}}
  };
  $('share-apply').onclick=()=>{if(!incoming)return;if(!api.apply(incoming)){message('Custom palette limit reached. No changes applied.');return}dismiss()};
  dialog.addEventListener('close',()=>{if(dialog.open)return;if(mode==='in')clearHash();incoming=null;$('share-button').focus()});
  window.addEventListener('hashchange',receive);
  return {receive}
 }
 return {parse,link,apply,init};
})();