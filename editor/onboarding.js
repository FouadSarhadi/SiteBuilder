'use strict';
// Non-blocking first-run entry. Preferences are chrome-only, not draft state.
const WPOnboarding=(()=>{
 const KEY='web-palette-start-dismissed-v1';
 const descriptions={baseline:'Balanced sections and clear service cards.',centered:'A calm, centered introduction with a minimal structure.',editorial:'Typography-led storytelling and an indexed portfolio.',cinematic:'Immersive hero, showcases and exhibition-style work.',graphic:'Asymmetric hero, modular services and graphic rhythm.'};
 function init(api){
  const $=id=>document.getElementById(id),welcome=$('start-welcome'),dialog=$('start-dialog'),form=$('start-form'),error=$('start-error'),name=$('start-name'),choices=$('start-layout-options');
  let dismissed=false;
  try{dismissed=localStorage.getItem(KEY)==='1'||!!localStorage.getItem('web-palette-editor-v1')}catch{}
  function dismiss(){welcome.hidden=true;try{localStorage.setItem(KEY,'1')}catch{}}
  const create=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
  for(const preset of api.presets){
   const label=create('label','start-layout'),input=create('input');input.type='radio';input.name='start-layout';input.value=preset.id;input.defaultChecked=preset===api.presets[0];input.checked=input.defaultChecked;
   const art=create('span','start-layout-art');art.dataset.preset=preset.id;art.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)art.append(create('i'));
   const copy=create('span','start-layout-copy');copy.append(create('strong','',preset.en),create('small','',descriptions[preset.id]||'Flexible starting layout.'));
   label.append(input,art,copy);choices.append(label)
  }
  let previous=null,transitioning=false;
  function open(){if(dialog.open)return;transitioning=false;previous=document.activeElement;form.reset();error.hidden=true;error.textContent='';dialog.showModal();name.focus()}
  function transition(fn){transitioning=true;dialog.close();dismiss();fn()}
  $('start-button').onclick=open;$('start-new').onclick=open;$('start-close').onclick=()=>dialog.close();
  $('start-dismiss').onclick=()=>{dismiss();$('start-button').focus()};
  $('start-sample').onclick=()=>{dismiss();api.editSample()};
  $('start-existing').onclick=()=>transition(()=>$('projects-button').click());
  $('start-guide').onclick=()=>transition(()=>$('guide').click());
  form.onsubmit=e=>{
   e.preventDefault();const preset=choices.querySelector('input:checked')?.value,label=name.value.trim();
   if(!label||!preset){error.textContent='Enter a project name and choose a layout.';error.hidden=false;return}
   if(!api.create(label,preset)){error.textContent='Could not create this project. Check the local project limit and storage status.';error.hidden=false;return}
   transition(()=>api.afterCreate())
  };
  dialog.addEventListener('close',()=>{if(transitioning||document.querySelector('dialog[open]'))return;if(previous?.isConnected&&previous.getClientRects().length)previous.focus();else $('start-button').focus()});
  welcome.hidden=dismissed;
  return {dismiss}
 }
 return {init}
})();
