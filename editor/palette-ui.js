'use strict';
// Draft-only editor; a validated save is one history operation.
const WPPaletteUI=(()=>{
 function init(api){
  const $=id=>document.getElementById(id),dialog=$('palette-dialog'),form=$('palette-form'),error=$('palette-error'),colors=$('palette-color-fields');
  let original=null,editingId=null,newPalette=false,inputs=[];
  function message(text){error.textContent=text;error.hidden=!text}
  function fill(p){$('palette-name').value=p.name;$('palette-family').value=p.family;for(let i=0;i<5;i++){inputs[i].hex.value=p.colors[i];inputs[i].pick.value=p.colors[i]}message('')}
  const labels=['Ink / foundation','Dark surface','Brand accent','Supporting color','Paper / light base'];
  for(let i=0;i<5;i++){
   const row=document.createElement('label');row.className='palette-edit-row';
   const label=document.createElement('span');label.textContent=labels[i];
   const pick=document.createElement('input');pick.type='color';pick.setAttribute('aria-label',labels[i]+' picker');
   const hex=document.createElement('input');hex.type='text';hex.id='palette-hex-'+i;hex.maxLength=7;hex.required=true;hex.setAttribute('aria-label',labels[i]+' HEX');
   pick.oninput=()=>{hex.value=pick.value.toUpperCase();message('')};hex.oninput=()=>{const v=WPModel.normalizeHex(hex.value);if(v)pick.value=v;message('')};
   row.append(label,pick,hex);colors.append(row);inputs.push({pick,hex})
  }
  function open(p=null){
   const source=p||api.selected(),isCustom=p?.collection==='Custom';
   editingId=isCustom?p.id:null;newPalette=!p;
   original=WPModel.clone(isCustom?p.baseline:{name:p?source.name+' copy':'New palette',family:source.family,colors:source.colors});
   $('palette-title').textContent=isCustom?'Edit custom palette':p?'Customize palette':'New palette';
   $('palette-delete').hidden=!isCustom;
   fill(isCustom?p:original);dialog.showModal();$('palette-name').focus()
  }
  $('palette-default').onclick=()=>fill(original);
  $('palette-cancel').onclick=$('palette-close').onclick=()=>dialog.close();
  form.onsubmit=e=>{
   e.preventDefault();
   const draft=WPModel.paletteData({name:$('palette-name').value,family:$('palette-family').value,colors:inputs.map(x=>x.hex.value)});
   if(!draft){message('Enter a name, family and five valid HEX colors.');return}
   if(!api.save(editingId,draft,newPalette?draft:original)){message('Could not save palette. The project supports up to 100 custom palettes.');return}
   dialog.close()
  };
  $('palette-delete').onclick=()=>{if(editingId&&confirm('Delete this custom palette from the current project? Saved concepts are unaffected.')){api.remove(editingId);dialog.close()}};
  return {open}
 }
 return {init};
})();