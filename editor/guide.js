'use strict';
const WPGuide=(()=>{
 const help={
  structure:['Page structure','Select a region to inspect it. Drag the grip on a content row to reorder sections; header and footer remain anchored. The inspector also has keyboard-friendly move buttons. Removing a region is reversible with Undo or Restore removed sections.'],
  canvas:['Direct editing','Click a section background to select the section, or click a registered heading, paragraph, link or hero artwork to select that item. Double-click supported text to edit it inline. The hero artwork supports replacement and a live resize handle. Done editing hides editing controls.'],
  inspector:['Contextual inspector','The inspector follows your selection. Use the arrows to cycle compatible layout or artwork alternatives, browse the library, edit text, or remove/reset an item. Only registered components can be edited in this first prototype.'],
  design:['Design system','Choose a palette, light/dark theme, color presence, typography, material and geometry independently. Choosing a recipe changes its recommended material and shape settings, not the page structure or palette. These controls reuse the existing style renderer.'],
  viewport:['Responsive preview','Choose Fit or a real CSS viewport width. Desktop and mobile show the same saved composition with responsive layouts. The frame scales to fit available editor space; its internal CSS width remains exact. Language changes the website, not the editor chrome.'],
  history:['Reversible edits','Undo and Redo reverse committed operations. Drag-resizing creates one history entry when you release. Changes are saved locally in a separate editor storage key; the original sample site is not modified.'],
  library:['Alternatives','Browse full-width region previews or artwork alternatives. Choose a candidate and Apply selection to commit, or Cancel to keep the current choice. The library uses the real composition renderer for section alternatives.']
 };
 const steps=[
  ['Welcome to Web Palette','Use the editor to explore a real draft composition without altering the original sample site. This guide is always available from the header.','editor-layout','The editor has a page tree, a live canvas and a contextual inspector.'],
  ['Build the page',help.structure[1],'structure-panel','Left sidebar → Page structure'],
  ['Edit on the canvas',help.canvas[1],'canvas','Center → Website canvas'],
  ['Replace and refine',help.inspector[1],'inspector-panel','Right sidebar → Inspector → Browse alternatives'],
  ['Style the complete website',help.design[1],'design-controls','Left sidebar → Design system'],
  ['Check desktop and mobile',help.viewport[1],'viewport-controls','Top toolbar → Viewport and language'],
  ['Undo, preview and continue',help.history[1]+' Use Done editing for a clean preview.','history-tools','Top toolbar → Undo / Redo / Done editing']
 ];
 const $=id=>document.getElementById(id);
 let step=0,previous=null,highlight=null;
 function clear(){highlight?.classList.remove('tour-target');highlight=null}
 function render(){clear();const [title,body,target,context]=steps[step];$('tour-progress').textContent='Step '+(step+1)+' of '+steps.length;$('tour-title').textContent=title;$('tour-content').textContent=body;$('tour-context').textContent=context;$('tour-back').disabled=step===0;$('tour-next').textContent=step===steps.length-1?'Finish':'Next';highlight=$(target);highlight?.classList.add('tour-target');highlight?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})}
 function start(){if($('help-dialog').open)$('help-dialog').close();previous=document.activeElement;step=0;if(!$('tour-dialog').open)$('tour-dialog').showModal();render();$('tour-next').focus()}
 function close(){if($('tour-dialog').open)$('tour-dialog').close()}
 function init(){
  document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(!b)return;const entry=help[b.dataset.help];if(!entry)return;$('help-title').textContent=entry[0];$('help-content').textContent=entry[1];$('help-dialog').showModal()});
  $('guide').onclick=start;$('help-tour').onclick=start;$('help-close').onclick=$('help-done').onclick=()=>$('help-dialog').close();
  $('tour-back').onclick=()=>{if(step>0){step--;render()}};
  $('tour-next').onclick=()=>{if(step<steps.length-1){step++;render()}else close()};
  $('tour-close').onclick=$('tour-skip').onclick=close;
  $('tour-dialog').addEventListener('close',()=>{clear();if(previous?.isConnected&&previous.getClientRects().length)previous.focus();else $('guide').focus()});
 }
 return {init};
})();