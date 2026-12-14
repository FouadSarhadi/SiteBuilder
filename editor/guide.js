'use strict';
const WPGuide=(()=>{
 const help={
  compare:['Compare concepts','Open Compare in the header. Each candidate is a detached complete design. Edit its palette, theme, distribution, presence, typography, style or region layouts independently; duplicate, reorder or remove candidates. Add saved concepts or current drafts, up to ten. Overview specimens are schematic. Enable two live website previews and choose their candidates, viewport and language for a real comparison. Apply replaces the active draft as one undoable edit; closing discards temporary candidates, unless you explicitly save one as a concept.'],
  projects:['Local projects and concepts','Use the project name in the header to create, rename, duplicate or switch named projects. Your current draft autosaves in this browser. Save a concept to keep a complete independent snapshot; Restore replaces the current draft as one undoable edit. Switching projects starts a new session history. Projects and images stay on this device; no cloud sync. Delete only when you no longer need a project or concept.'],
  structure:['Page structure','Select a region to inspect it. Drag the grip on a content row to reorder sections; header and footer remain anchored. The inspector also has keyboard-friendly move buttons. Removing a region is reversible with Undo or Restore removed sections.'],
  assetLibrary:['Integrated library','Use the Library tab next to Page to search Components, Artwork and Layouts. Choose a target and Add or Replace, or drag a component/artwork grip onto a highlighted compatible canvas target. Layouts open a full-width alternative gallery; select a candidate and apply or cancel. All committed changes are undoable. On touch or keyboard, use the target selector and button.'],
  media:['Artwork and responsive size','Each registered image or illustration has independent variants and its own local photo. Change width globally, or create an override for the current desktop/mobile preview. The resize handle edits that scope. Use inherited width to remove an override. Some layout-controlled slots cannot be resized. Imported photos stay on this device and share a bounded storage budget.'],
  containerLayout:['Responsive containers','Select a named container in the Page layer tree or use Edit parent container in the component inspector. Choose native, stack, wrapping row or grid, then adjust gaps, padding, alignment, distribution, text alignment and maximum width. All viewports provides shared defaults; Desktop or Mobile overrides individual fields. Inherit returns to the shared/native setting and Reset clears the selected scope. Changes keep content in normal flow and are undoable.'],
  components:['Component editing','In supported content and action groups, use the layer list or canvas to select a component. Drag its grip within the same group, or use Earlier/Later. Duplicate or insert a paragraph, heading or action link. The Library tab also supports drag-to-insert and target-based Add. Undo reverses each change; other containers remain protected until their layout contracts are registered.'],
  canvas:['Direct editing','Click a section background to select the section, or click a registered heading, paragraph, link or registered artwork to select that item. Double-click supported text to edit it inline. Registered artwork supports independent replacement, local photo import and a live resize handle where the layout allows. Desktop/mobile width overrides are optional. Registered containers have independent responsive layout controls. Registered content groups also support drag, insert and duplicate. Done editing hides editing controls.'],
  inspector:['Contextual inspector','The inspector follows your selection. Use the arrows to cycle compatible layout or artwork alternatives, browse the library, edit text, or remove/reset an item. Use the component order and insertion controls in registered groups. Select a registered container to change its arrangement, spacing, alignment and responsive overrides. Other containers remain protected.'],
  designColors:['Palette browser','Search built-in palettes by name or full HEX (with or without #), or shorthand HEX where applicable. Filter by family and collection, select a palette, then adjust theme, distribution and presence independently. Changes apply immediately and are undoable.'],
  designType:['Typography specimens','English and Persian type systems are independent. Compare the selected heading and body families in their language. Candidate fonts load from the existing stylesheet when available; the status explains fallback. Change the canvas language to inspect the actual website.'],
  designMaterial:['Style, shape and corners','A recipe recommends shape, surface, border, elevation and rhythm. Adjust those dimensions independently; individual corner overrides remain until reset. The specimen illustrates the shared resolver; check the real canvas for final appearance. Optical effects are browser approximations with opaque fallbacks.'],
  designEvidence:['Semantic colors and contrast','Resolved colors come from the actual style and palette engine. Ratios compare calculated surface/text/control pairs, not every rendered element. Review the real canvas and keyboard behavior before approving accessibility.'],
  design:['Design system','Open the Design tab for searchable palettes, English/Persian type specimens, materials, shapes, individual corners and calculated contrast. Choose palette, light/dark theme, color presence, typography, material and geometry independently. Choosing a recipe changes its recommended material and shape settings, not the page structure or palette. These controls reuse the existing style renderer.'],
  viewport:['Responsive preview','Choose Fit or a real CSS viewport width. Desktop and mobile show the same saved composition with responsive layouts. The frame scales to fit available editor space; its internal CSS width remains exact. Language changes the website, not the editor chrome.'],
  history:['Reversible edits','Undo and Redo reverse committed operations. Drag-resizing creates one history entry when you release. Changes are saved locally in a separate editor storage key; the original sample site is not modified.'],
  library:['Alternatives','Browse full-width region previews or artwork alternatives. Search by name and choose the actual desktop/tablet/mobile preview width. Choose a candidate and Apply selection to commit, or Cancel to keep the current choice. The library uses the real composition renderer for section alternatives.']
 };
 const steps=[
  ['Welcome to Web Palette','Use the project menu in the header to keep named local projects and save design concepts. Explore a real draft composition without altering the original sample site. This guide is always available from the header.','editor-layout','The editor has a page tree, a live canvas and a contextual inspector.'],
  ['Build the page',help.structure[1],'structure-panel','Left sidebar → Page structure'],
  ['Edit on the canvas',help.canvas[1],'canvas','Center → Website canvas'],
  ['Replace and refine',help.inspector[1],'inspector-panel','Right sidebar → Inspector → Browse alternatives'],
  ['Style the complete website',help.design[1],'design-controls','Left sidebar → Design tab'],
  ['Check desktop and mobile',help.viewport[1],'viewport-controls','Top toolbar → Viewport and language'],
  ['Undo, preview and continue',help.history[1]+' Use Done editing for a clean preview.','history-tools','Top toolbar → Undo / Redo / Done editing']
 ];
 const $=id=>document.getElementById(id);
 let step=0,previous=null,highlight=null,helpTrigger=null,restorePresentation=false,restoreView='page';
 function clear(){highlight?.classList.remove('tour-target');highlight=null}
 function place(){
  const d=$('tour-dialog');if(!d.open)return;const margin=12,w=window.innerWidth,h=window.innerHeight;
  const rect=highlight?.getBoundingClientRect();const dw=d.offsetWidth,dh=d.offsetHeight;
  let x=(w-dw)/2,y=(h-dh)/2;
  if(w<720){y=h-dh-margin;}
  else if(rect&&rect.width<w*.8){const right=rect.right+16,left=rect.left-dw-16;if(right+dw<=w-margin)x=right;else if(left>=margin)x=left;else x=rect.left< w/2?w-dw-margin:margin;y=rect.top+16;}
  else if(rect){y=rect.top>dh+margin?rect.top-dh-margin:h-dh-margin;}
  d.style.left=Math.max(margin,Math.min(w-dw-margin,x))+'px';d.style.top=Math.max(margin,Math.min(h-dh-margin,y))+'px';
 }
 function render(){clear();const [title,body,target,context]=steps[step];if(target==='design-controls')$('design-tab').click();else $('page-tab').click();$('tour-progress').textContent='Step '+(step+1)+' of '+steps.length;$('tour-title').textContent=title;$('tour-content').textContent=body;$('tour-context').textContent=context;$('tour-back').disabled=step===0;$('tour-next').textContent=step===steps.length-1?'Finish':'Next';highlight=$(target);highlight?.classList.add('tour-target');highlight?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});place();requestAnimationFrame(place)}
 function start(){if($('tour-dialog').open)return;previous=$('help-dialog').open?(helpTrigger||$('guide')):document.activeElement;if($('help-dialog').open)$('help-dialog').close();restorePresentation=document.body.classList.contains('presenting');if(restorePresentation)$('edit-mode').click();restoreView=['page','library','design'].find(id=>$(id+'-tab')?.getAttribute('aria-pressed')==='true')||'page';$('page-tab').click();step=0;$('tour-dialog').showModal();render();$('tour-next').focus()}
 function close(){if($('tour-dialog').open)$('tour-dialog').close()}
 function init(){
  document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(!b)return;const entry=help[b.dataset.help];if(!entry)return;helpTrigger=b;$('help-tour').hidden=!!b.closest('#compare-dialog');$('help-title').textContent=entry[0];$('help-content').textContent=entry[1];$('help-dialog').showModal()});
  $('guide').onclick=start;$('help-tour').onclick=start;$('help-close').onclick=$('help-done').onclick=()=>$('help-dialog').close();
  $('tour-back').onclick=()=>{if(step>0){step--;render()}};
  $('tour-next').onclick=()=>{if(step<steps.length-1){step++;render()}else close()};
  $('tour-close').onclick=$('tour-skip').onclick=close;
  window.addEventListener('resize',place);$('tour-dialog').addEventListener('close',()=>{clear();if(restorePresentation&& !document.body.classList.contains('presenting'))$('edit-mode').click();restorePresentation=false;$(restoreView+'-tab').click();restoreView='page';if(previous?.isConnected&&previous.getClientRects().length)previous.focus();else $('guide').focus()});
 }
 return {init};
})();