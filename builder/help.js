'use strict';
// Contextual help and navigation only. Never modifies the scene model.
const WPBuilderHelp=(()=>{
 const $=id=>document.getElementById(id);
 const tips={
  "margin":"Outer space. Open Individual sides to change one edge. Use padding for space inside its edges.",
  "content-link":"Select a destination inside the page. Test the link under Interactions.",
  "change-section":"Compare layouts for this section, keep matching content and inspect changes before applying.",
  "apply-branch":"Apply the palette to this layer and descendants in one undoable edit. Other sections keep their colors.",
  "keep-layer-colors":"Keep the current background and text when changing the surface. Turn off to apply material colors too.",
  "live-launch":"Preview the whole page with a different style or switch one section. Apply once, or cancel without changing your project.",
  "workflow-create":"Create a separate named blank project, then choose its starting point.",
  "workflow-open":"Open the selected saved project without replacing its saved scene.",
  "workflow-resume":"Continue editing the active project.",
  "workflow-new-name":"Name the new website project.",
  "workflow-existing":"Choose a saved local project to open.",
  "workflow-blank":"Start drawing on a blank structural canvas.",
  "workflow-template":"Browse native templates without applying one until confirmed.",
  "workflow-source-back":"Return to project selection; the new draft is retained.",
  "workflow-next":"Move to the next design stage without modifying the saved scene.",
  "workflow-back":"Return to the previous design stage.",
  "workflow-start-close":"Close project selection and return to the current draft.",
  "guided-workspace-link":"Open the guided workspace redesign preview.",
  "inspect-type":"Edit the selected object's type, name and content.",
  "inspect-layout":"Edit size, positioning, responsive scope and child layout.",
  "inspect-appearance":"Edit colors, materials, typography and design tokens.",
  "inspect-behavior":"Configure visitor interactions and initial states.",
  "inspect-html":"Edit semantic tags, accessible names, page metadata and link destinations.",
  "duplicate-many":"Duplicate the selected sibling objects together as one undoable edit.",
  "duplicate-single":"Create an independent editable copy of the selected object.",
  "group-selection":"Group consecutive compatible sibling objects into an editable container.",
  "clear-selection":"Keep the first selected object and clear the remaining selection.",
  "select-instance-root":"Select the entire linked component instance rather than its nested child.",
  "ungroup":"Remove the group wrapper while keeping its children; undo restores the group.",
  "clear-image":"Remove the embedded image or artwork from this object.",
  "add-tab-panel":"Add an editable panel or slide to the selected interactive group.",
  "table-add-row":"Add a trailing row to the editable comparison table.",
  "table-remove-row":"Remove the final table row after confirmation.",
  "table-add-column":"Add a trailing column to the editable comparison table.",
  "table-remove-column":"Remove the final table column after confirmation.",
  "custom-palette-delete":"Delete an unused scene-local custom palette; existing literal colors remain.",
  "library-theme":"Choose light or dark colors for the local color pair or material recipe.",
  "library-role":"Choose the semantic color role to apply to this object.",
  "clear-library-recipe":"Remove the shared material snapshot without deleting the object.",
  "brand-clear-logo":"Clear the pending uploaded logo before saving the identity.",
  "brand-reset":"Remove the saved brand identity from the scene.",
  "mobile-more-commands":"Show or hide secondary project commands on narrow screens.",
  "mobile-more-tools":"Show or hide advanced canvas tools on narrow screens.",
  "nudge-step":"Choose the movement increment for arrow keys and Layout nudge buttons on free-position objects. Shift+arrow moves three increments. Alt+Up/Down still navigates the Layers list.",
  "component-preview-context":"Preview an unsaved insertion or shape conversion in context at the current canvas width, or switch to an isolated default specimen.",
  "component-prepare-drag":"Choose this component for the canvas toolbar drag grip without inserting it.",
  "component-placement":"Flow appends a component to the destination layout. Free position uses the drop point as a bounded top-left coordinate. Click or keyboard insertion still uses flow.",
  "component-drag-grip":"Drag the chosen component onto a compatible canvas container. Click or press Enter to insert into the selected container instead.",
  "browse-components":"Search native components and preview their default appearance before inserting into the selected container.",
  "start-component":"Open the component browser from an empty page.",
  "component-search":"Filter component names, types and descriptions.",
  "component-category":"Limit the component browser to a purpose-based category.",
  "component-browser-insert":"Insert or convert the selected component as one undoable scene edit.",
  "workflow-specimen-close":"Close the read-only appearance preview without applying a choice.",
  "workflow-specimen-apply":"Apply the previewed appearance using the ordinary undoable design operation.",
  "workflow-project-design":"Select the page to configure project-wide colors, fonts and brand assets.",
  "workflow-custom-more":"Reveal or collapse the custom palette editor. Existing colors are not changed.",
  "workflow-convert":"Preview a component in the selected independent shape, then explicitly convert it without losing compatible geometry.",
  "component-browser-close":"Close the component browser without editing the scene.",
  "browse-templates":"Browse five native compositions with read-only previews before applying.",
  "start-draw":"Activate Draw section without adding an object until you draw on the canvas.",
  "start-template":"Browse full-page editable composition templates.",
  "start-guide":"Start the optional spotlight walkthrough of the editor.",
  "gallery-language":"Preview and apply the chosen composition in English or Persian.",
  "gallery-width":"Set the exact preview document width; the active canvas is unchanged.",
  "gallery-customize":"Transfer the selected preset choices to the section-variant picker without changing your draft.",
  "gallery-apply":"Replace the active draft with the selected composition after confirmation.",
  "gallery-close":"Close the read-only preview without changing your scene.",
  "guide":"Start the optional spotlight walkthrough. Follow highlighted controls, skip or exit at any time without changing the scene.",
  "mobile-open-layers":"Reveal the layers panel and move focus to its search field.",
  "mobile-open-properties":"Reveal properties and move focus to the property search.",
  "mobile-back-layers":"Return to the canvas navigation from Layers.",
  "mobile-back-properties":"Return to the canvas navigation from Properties.",
  "layer-search-clear":"Clear the layer filter and focus its search field.",
  "property-search":"Search available controls across all property tabs for the selected object.",
  "property-search-clear":"Clear property search and return focus to the search field.",
  "project-name":"Enter the name for a new project or the active project rename.",
  "project-rename":"Rename the active project without changing its draft or concepts.",
  "project-delete":"Delete the selected project after confirmation. Export a backup first; this is not scene undo.",
  "concept-name":"Name a snapshot before saving it, or enter a new name before renaming a saved concept.",
  "concept-select":"Choose a saved snapshot to compare, restore, rename or delete.",
  "concept-rename":"Rename the selected snapshot; its saved design remains unchanged.",
  "concept-delete":"Delete the selected snapshot after confirmation. This does not remove the active draft.",
  "workspace-retry":"Retry saving pending workspace changes. A revision conflict may require a backup and reload.",
  "template-language":"Choose the language of the new template, not an automatic translation of existing text.",
  "legacy-file":"Select a schema-1 draft or project backup from the legacy editor.",
  "legacy-source":"Choose a draft or saved concept from the selected legacy file.",
  "legacy-language":"Choose the source content language for conversion.",
  "legacy-scene-download":"Download the converted native scene without opening it.",
  "legacy-report-download":"Download the conversion report describing mapped and unsupported fields.",
  "component-library-name":"Name the independent saved component; blank uses the selected object's name when saving.",
  "saved-component":"Choose an independent library item to insert, rename, update or delete.",
  "rename-component":"Rename the chosen saved component without changing previously inserted copies.",
  "update-component":"Replace the saved library item's contents with the current compatible selection. Existing copies stay independent.",
  "delete-component":"Delete the selected saved library entry, not copies already placed in scenes.",
  "component-library-export":"Download a portable backup of the independent component library.",
  "component-library-import":"Import saved components from a compatible library backup.",
  "component-library-reset":"Reset the unreadable local library only after confirmation; back up recoverable data first.",
  "linked-master":"Choose a project-local master for inserting instances or deleting an unused master.",
  "remove-linked-master":"Delete an unused project master. Masters referenced by instances are protected.",
  "select-code":"Select the read-only generated HTML for copying.",
  "code-source":"Read-only standalone HTML for the current design. Use Export HTML to save it.",
  "compare-close":"Close the read-only comparison and return to the editor.",
  "guide-close":"Exit the spotlight walkthrough without changing the design.",
  "guide-open-target":"Exit the walkthrough and focus the highlighted control to try it yourself.",
  "guide-prev":"Return to the previous guide step.",
  "guide-next":"Continue to the next guide step, or close the guide at the end.",
  "control-help-close":"Close contextual help and return focus to its question-mark button.",
  "reset-workspace-layout":"Reset panel widths and return the inspector to its dock. This changes workspace preferences only.",
  "toggle-inspector-dock":"Float the existing inspector above the canvas or return it to the right dock. Narrow screens use stacked panels.",
  "move-inspector":"Drag the floating inspector or use arrow keys to move it. Shift moves farther. Click or press Enter to reset its position.",
  "resize-left":"Drag or use Left/Right arrows to resize the docked layers panel. Shift increases the step; Home/End select limits; double-click resets.",
  "resize-right":"Drag or use Left/Right arrows to resize the docked properties panel. Shift increases the step; Home/End select limits; double-click resets.",
  "toggle-left":"Show or hide the layers and project library panel without changing the scene.",
  "toggle-right":"Show or hide the properties panel; floating selection actions reopen it when needed.",
  "layer-search":"Filter layers by name, type or object ID. Only matches appear. Clear search to restore the hierarchy.",
  "layer-expand-all":"Expand all branches of the layer hierarchy.",
  "layer-collapse-all":"Collapse child branches while keeping top-level objects visible.",
  "layer-reveal":"Clear search and expand ancestors of the selected object.",
  "blank":"Replace the active draft with a blank page after confirmation. Save a concept or download a backup first.",
  "template":"Open the simple editable starter scene. Existing draft replacement requires confirmation.",
  "undo":"Reverse the last scene edit. Workspace project operations are not part of scene history.",
  "redo":"Reapply the most recently undone scene edit.",
  "mode":"Switch between Build and Play. Play runs supported visitor interactions without changing saved design data.",
  "code-view":"View the generated, read-only standalone HTML. Export HTML downloads the same source.",
  "download":"Download a self-contained HTML page with styles, embedded assets and supported interactions.",
  "backup":"Download the editable scene JSON, including masters and scene-local assets.",
  "restore":"Open a native scene JSON backup. This replaces the active draft only after confirmation.",
  "tool-pan":"Drag to scroll the workspace or the rendered page without changing object geometry.",
  "canvas-zoom":"Magnify the Build canvas without changing the responsive document width. Play always uses 100%.",
  "tool-select":"Select an object, or drag it to change placement. Use Ctrl or Command to select same-container siblings.",
  "tool-section":"Drag on the page to draw a structural section and choose its height.",
  "tool-box":"Drag within a content container to draw a free-position box. Convert its type in Properties.",
  "multi-select":"Select sibling objects together. Disable this mode before dragging the selection.",
  "snap-toggle":"Snap dragged objects to nearby edges and centers. Hold Alt to temporarily bypass snapping.",
  "viewport":"Set the rendered document width exactly, independent of the editor panel width.",
  "add-section":"Insert a structural section in a compatible selected container.",
  "add-box":"Insert a generic editable box into the selected container.",
  "add-component":"Insert the chosen typed component into the selected container.",
  "component-kind":"Choose a native component. Complex components include editable child objects.",
  "remove":"Remove the selected object or selected siblings. Undo restores the previous scene.",
  "type":"Convert the selected object without losing its compatible layout or style. Incompatible child structures are protected.",
  "name":"Name this object in the layer tree. Tab and slide names also describe their content.",
  "content":"Edit the visible text of the selected object. Plain text is escaped on export.",
  "image-file":"Import a PNG, JPEG or WebP up to 16 megapixels. The image is embedded in the scene.",
  "image-art":"Select a built-in vector study. Its colors can follow the project palette.",
  "art-theme":"Choose project-colored artwork or keep the original vector artwork colors.",
  "layout-scope":"Base applies at every width; mobile overrides apply at 700 px and below. Preview the matching width when drawing or moving.",
  "mobile-inherit":"Remove this object's mobile-specific layout overrides and inherit its base settings.",
  "layout":"Stack flows vertically, row flows horizontally and grid arranges children in columns.",
  "align":"Align children on the cross axis of the selected layout.",
  "justify":"Distribute children along the main axis of the selected layout.",
  "columns":"Set a fixed grid column count, or use automatic columns.",
  "grid-tracks":"Set relative column widths, one integer per column, such as 2,1 for two-thirds and one-third. Blank uses equal columns. Mobile scope can set different proportions.",
  "image-ratio":"Choose the image frame aspect ratio; auto uses the image’s intrinsic dimensions. This can vary by responsive scope.",
  "image-fit":"Cover fills the frame and can crop; contain preserves the whole image; fill may stretch it.",
  "width-mode":"Fill takes available parent width, Fit follows content, Custom uses the selected unit.",
  "width":"Clear for Fill. Changing units keeps the number. Percent uses parent width, rem the root font, em this font, vw and vh the viewport.",
  "min-width":"Keep a minimum width within the available space.",
  "exact-height":"Clear for natural height. Fixed height scrolls excess content. Percent needs a parent with a defined height.",
  "max-height":"Limit height and scroll excess content. Clear to remove the limit.",
  "max-width":"Cap the object's width without preventing it from shrinking on narrow screens.",
  "height":"Minimum height, not a fixed height. Content can expand the object.",
  "gap":"Row gap separates rows vertically. Column gap separates columns horizontally.",
  "padding":"Space inside the object's edges.",
  "placement":"Flow follows parent layout. Free uses explicit offsets inside the parent.",
  "anchor":"Choose the physical left or right edge, or center the object horizontally.",
  "position-x":"Horizontal inset from the chosen physical anchor.",
  "position-y":"Vertical inset from the parent's top edge.",
  "move-parent":"Move an object into a compatible container; its old free placement may be reset.",
  "order-earlier":"Move the object earlier in its parent's child order.",
  "order-later":"Move the object later in its parent's child order.",
  "project-palette":"Choose a project palette. Apply it to update bound colors and project-colored vector artwork.",
  "project-theme":"Resolve the project palette in light or dark mode.",
  "project-color-mode":"Use the full palette or a monochrome interpretation.",
  "project-tone":"Choose quiet, balanced or bold color presence.",
  "apply-project-palette":"Apply pending palette, theme and color settings as one undoable scene change.",
  "custom-palette-edit":"Create a new palette or edit a scene-local saved palette.",
  "custom-palette-name":"Name this custom palette for reuse within the scene.",
  "custom-palette-save":"Save the five foundation colors and apply their resolved project tokens.",
  "fill-token":"Bind background fill to a project role, or choose Local color to retain a fixed value.",
  "color-token":"Bind text color to a project role, independently of background fill.",
  "token-pair":"Bind both fill and text to a matching semantic role. Local overrides can detach either color.",
  "library-palette":"Choose a palette for applying a local color pair or compatible material recipe.",
  "library-recipe":"Choose one of the shared visual-style recipes.",
  "library-transparency":"Opaque is the safer contrast default. Translucent styles depend on the actual background.",
  "apply-palette":"Apply a resolved color pair locally to this object, independent of project bindings.",
  "apply-library-recipe":"Apply a shared material recipe without changing the object's layout.",
  "recipe":"Choose a local material effect; this replaces any shared material snapshot.",
  "fill":"Set an explicit local background color. This detaches its project fill token.",
  "clear-fill":"Remove the background fill and detach any fill token.",
  "text-color":"Set an explicit local text color. This detaches its project text token.",
  "radius":"Set corner radius in pixels; 9999 creates a pill where geometry permits.",
  "font-family":"Choose an imported font or built-in fallback. Default inherits project or parent typography.",
  "font-size":"Set a local font size in pixels, or leave blank for the default.",
  "font-weight":"Set a local font weight from 1 to 1000, or leave blank for the default. Actual faces may use the nearest available weight.",
  "line-height":"Set a local line height as a percentage of font size.",
  "text-align":"Start and end follow writing direction. Justify spreads lines to both edges.",
  "element-tag":"Choose semantic HTML. Use h1 for the page title and h2–h6 for nested headings. Available elements depend on object type.",
  "direction":"Set reading order independently of the font. Auto follows the first strong character.",
  "content-direction":"Set RTL for Persian, LTR for English, or detect the first strong character.",
  "spacing":"Adjust tracking in pixels. Leave blank for the font default, especially for joined Persian letters.",
  "fontStyle":"Choose normal or italic. Appearance depends on available font faces.",
  "decoration":"Underline a link or strike through outdated text.",
  "palette-scope":"Whole page replaces local colors in one undoable edit. Linked colors only preserves manual edits.",
  "material-scope":"Apply corners and effects to painted surfaces while retaining project colors, or style only the page background.",
  "project-font-file":"Import a locally licensed TTF, OTF or WOFF font, up to 750 KB. It is embedded in the exported page.",
  "project-font-heading":"Set the default family for headings in this scene.",
  "project-font-body":"Set the default body family for this scene. Explicit local families take precedence.",
  "project-weight-heading":"Set the default heading weight. Explicit local weights override it.",
  "project-weight-body":"Set the default body weight. Explicit local weights override it.",
  "brand-first":"Enter the first wordmark part.",
  "brand-second":"Enter the second wordmark part, if needed.",
  "brand-mark":"Select a built-in symbol, no mark, or an uploaded raster logo.",
  "brand-logo":"Import a PNG, JPEG or WebP logo up to 16 megapixels.",
  "brand-save":"Save the identity as an insertable asset. Existing editable copies are not automatically changed.",
  "insert-brand":"Insert the saved wordmark and mark as ordinary editable children.",
  "form-label":"Set the accessible name of the form.",
  "form-button":"Set the label of the local validation button. It never submits information.",
  "form-presentation":"Arrange fields in a stack, responsive columns, or three visible brief stages.",
  "form-add-field":"Add a plain-text field; choose email, telephone, textarea, select or checkbox as needed.",
  "table-caption":"Set the caption describing the table. The first row and column are semantic headers.",
  "tab-presentation":"Choose standard tabs, timeline, vertical list or diagram. All show one panel at a time in Play.",
  "tabs-label":"Provide an accessible name for this interactive group.",
  "initial-tab":"Choose which tab or slide visitors see first. Build shows every panel for editing.",
  "disclosure-label":"Set the visible accordion summary visitors activate.",
  "disclosure-open":"Choose whether the disclosure starts open in Play and export.",
  "element-code":"Edit CSS and attributes for this layer. Widgets run only when tested or explicitly included in HTML export.",
  "href":"Use #page, a layer ID beginning with #, https://, http://, mailto: or tel:. External links stay inside Play until export.",
  "tag":"Choose the semantic HTML tag for this object.",
  "image-alt":"Describe meaningful image content. Leave empty for purely decorative images.",
  "locale":"Set the document language and direction. Existing text is not translated automatically.",
  "page-title":"Set the exported browser title.",
  "page-description":"Set the exported meta description, up to 320 characters.",
  "project-select":"Switch to another saved project after pending draft changes are saved.",
  "project-new":"Create a separate blank project; the current project is preserved.",
  "project-duplicate":"Copy the current project and its saved concepts into a separate project.",
  "project-export":"Download a project backup containing the draft and saved concepts.",
  "project-import":"Import a native project backup as a new project.",
  "concept-save":"Save the current draft as a named independent snapshot.",
  "concept-compare":"Compare the current draft and the saved snapshot in read-only panes.",
  "concept-restore":"Replace the active draft with this saved snapshot after confirmation.",
  "template-preset":"Select one of five full composition combinations, or customize sections individually.",
  "template-load":"Open the chosen editable composition. It replaces the active draft after confirmation.",
  "legacy-preview":"Validate and convert the selected legacy source without changing the active draft.",
  "legacy-apply":"Open the converted scene after confirmation. The original source is unchanged.",
  "save-component":"Save this whole selection as a reusable independent component.",
  "insert-saved-component":"Insert a fresh editable copy. Later library updates do not alter existing copies.",
  "make-linked-master":"Create a project-local master from a compatible selected object.",
  "publish-master":"Explicitly publish changes to linked instances while retaining local property overrides.",
  "detach-instance":"Make this instance independent before changing its child structure.",
  "insert-linked-instance":"Insert a new linked instance of the chosen project master."
 };
 const steps=[
  {title:"Start a design",body:"Start with a blank page or browse editable full-page compositions. Preview a preset before applying it; replacing a draft requires confirmation.",target:"browse-templates",label:"Templates"},
  {title:"Draw and select",body:"Draw sections for structure or boxes for free-position objects. Select, drag and resize objects on the canvas. Hand / pan scrolls without editing; the ellipsis opens quick actions.",target:"tool-box",label:"Draw box"},
  {title:"Control layout",body:"Choose stack, row or grid, sizing and placement. Base settings apply at all widths unless overridden for mobile. Use the width selector to preview the intended breakpoint.",tab:"layout",label:"Layout properties"},
  {title:"Design appearance",body:"Use project colors, semantic bindings, local materials, corner shapes and typography. Select Page for project fonts, palettes and brand identity.",tab:"appearance",label:"Appearance properties"},
  {title:"Build interactions",body:"Configure links, accordions, tabs, carousels and other supported interactions. Options depend on the selected object; select a compatible component to see more.",tab:"behavior",label:"Behavior properties"},
  {title:"Insert components",body:"Browse native components, search by purpose, and inspect a preview. Insert into the selected compatible container or prepare a component for dragging onto the canvas.",target:"browse-components",label:"Component browser"},
  {title:"Navigate your layers",body:"Search the hierarchy, expand branches and select an object. Use the breadcrumb to move to its parent. Ctrl/Command selects compatible siblings.",target:"layer-search",label:"Layer search"},
  {title:"Organize projects",body:"Projects keep independent drafts. Save concepts before exploring another direction; compare or restore them later. Export a project backup before deleting important work.",target:"project-workspace",label:"Projects and concepts"},
  {title:"Arrange your workspace",body:"Hide or reopen panels, resize desktop sidebars, or float the inspector. On narrow screens, use the jump buttons and More tools. These are workspace settings, not exported design.",target:"toggle-right",label:"Properties panel toggle"},
  {title:"Preview and export",body:"Play tests visitor interactions. Code shows the read-only standalone HTML. Export HTML saves the website; Backup JSON retains the editable scene. Forms are local previews, not live submissions.",target:"download",label:"Export HTML"}
 ];
 let api=null,activeSteps=steps,step=0,helpOrigin=null,guideOrigin=null,guideTarget=null,guideExitTarget=null,guideFrame=0;
 const controlSelector="button,a[href],select,input:not([type=hidden]),textarea,summary,[role=separator],label.import";
 function description(id,label){
  if(tips[id])return tips[id];
  const patterns=[
   [/^custom-color-/,"Edit one of the five foundation palette colors. Save and apply to update the project."],
   [/^template-/,"Choose the native editable variant of this section."],
   [/^nudge-/,"Move selected free-position objects in this direction by the current Nudge increment."],
   [/^arrange-/,"Align or distribute selected free-position siblings within their parent."],
   [/^form-type-/,"Choose the input type for this field."],
   [/^form-label-/,"Edit the visible field label and accessible name."],
   [/^form-required-/,"Require this field before local validation succeeds."],
   [/^form-placeholder-/,"Set an optional hint shown in the empty field."],
   [/^form-options-/,"Enter one selectable option per line."],
   [/^form-stage-/,"Choose which visible brief stage contains this field."],
   [/^form-up-/,"Move this form field earlier in the field order."],
   [/^form-down-/,"Move this form field later in the field order."],
   [/^form-remove-/,"Remove this field from the form."],
   [/^table-cell-/,"Edit the text in this table cell; row and column headers retain their semantics."],
   [/^remove-font-/,"Remove this font from the scene; affected text uses its fallback."],
   [/^select-n\d+/,"Select this panel or slide to edit its contents."]
  ];for(const [pattern,body] of patterns)if(pattern.test(id||""))return body;
  return "Edit or activate "+(label||"this control")+".";
 }
 function controlLabel(el){
  const associated=el.labels?.[0]||el.closest("label");
  const label=associated&&(associated.dataset.helpLabel||Array.from(associated.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim());
  return el.getAttribute("aria-label")||label||el.getAttribute("placeholder")||el.textContent?.trim().replace(/\s+/g," ").slice(0,100)||el.id||"this control"
 }
 function tooltipText(el){
  if(el.matches("label.import")){const input=el.querySelector("input");return input?description(input.id,controlLabel(el)):el.title||"Choose a file to import."}
  if(el.matches("summary"))return "Expand or collapse "+controlLabel(el)+".";
  if(el.matches(".brand-link"))return "Open the local route directory.";
  if(el.matches("a[href]"))return el.title||"Open "+controlLabel(el)+".";
  if(el.matches(".layer"))return "Select layer "+(el.title||controlLabel(el))+".";
  if(el.matches(".layer-branch"))return el.title||"Expand or collapse this layer branch.";
  if(el.closest("#selection-path"))return "Select this ancestor: "+controlLabel(el)+".";
  if(el.matches(".gallery-preset"))return "Preview "+controlLabel(el)+". Applying it is a separate action.";
  if(el.matches(".component-result"))return "Preview "+controlLabel(el)+". Confirm insertion or conversion separately.";
  if(el.matches(".property-result"))return "Open the matching property tab and focus "+controlLabel(el)+".";
  if(el.matches(".field-help"))return el.title||controlLabel(el);
  if(el.id)return tips[el.id]||el.title||description(el.id,controlLabel(el));
  return el.title||description("",controlLabel(el));
 }
 let activeTip=null,tipTimer=0,tipHideTimer=0,keyboard=true;
 function annotate(root=document){
  const controls=[...(root.matches?.(controlSelector)?[root]:[]),...root.querySelectorAll(controlSelector)];
  for(const el of controls){const body=tooltipText(el);if(!body)continue;el.dataset.wpTooltip=body;if(el!==activeTip?.anchor&&!el.title)el.title=body}
 }
 function hideTip(){
  clearTimeout(tipTimer);clearTimeout(tipHideTimer);
  if(!activeTip)return;
  const {anchor,tip,title,described}=activeTip;activeTip=null;tip.remove();
  if(title!==null)anchor.setAttribute("title",title);
  if(described===null)anchor.removeAttribute("aria-describedby");else anchor.setAttribute("aria-describedby",described)
 }
 function showTip(anchor){
  hideTip();if(!anchor?.isConnected||!anchor.getClientRects().length)return;
  const body=anchor.dataset.wpTooltip||tooltipText(anchor);if(!body)return;
  const tip=document.createElement("div");tip.id="wp-editor-tooltip";tip.className="editor-tooltip";tip.setAttribute("role","tooltip");tip.textContent=body;WPBuilderWorkflow.decorateTip(anchor,tip);
  const host=anchor.closest("dialog[open]")||document.body;host.append(tip);
  const r=anchor.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  const left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2)),top=r.top>=h+10?r.top-h-6:Math.max(8,Math.min(innerHeight-h-8,r.bottom+6));
  Object.assign(tip.style,{left:left+"px",top:top+"px"});
  const title=anchor.getAttribute("title"),described=anchor.getAttribute("aria-describedby");activeTip={anchor,tip,title,described};anchor.removeAttribute("title");
  anchor.setAttribute("aria-describedby",[described,tip.id].filter(Boolean).join(" "));
  tip.addEventListener("pointerenter",()=>clearTimeout(tipHideTimer));
  tip.addEventListener("pointerleave",()=>{tipHideTimer=setTimeout(hideTip,100)})
 }
 function scheduleTip(anchor){hideTip();if(anchor)tipTimer=setTimeout(()=>showTip(anchor),350)}
 function installTooltips(){
  annotate();
  const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)annotate(node);if(activeTip&&!activeTip.anchor.isConnected)hideTip()});
  observer.observe(document.body,{childList:true,subtree:true});
  const target=e=>e.target.closest?.(controlSelector);
  document.addEventListener("pointerover",e=>{if(e.pointerType==="touch")return;const el=target(e);if(el&&!el.contains(e.relatedTarget))scheduleTip(el)});
  document.addEventListener("pointerout",e=>{const el=target(e);if(el&&!el.contains(e.relatedTarget)&&!activeTip?.tip.contains(e.relatedTarget)){clearTimeout(tipTimer);tipHideTimer=setTimeout(hideTip,100)}});
  document.addEventListener("pointerdown",()=>{keyboard=false;hideTip()},true);
  document.addEventListener("keydown",e=>{keyboard=true;if(e.key==="Escape")hideTip()},true);
  document.addEventListener("focusin",e=>{if(keyboard)scheduleTip(target(e))});
  document.addEventListener("focusout",()=>hideTip());
  document.addEventListener("scroll",hideTip,true);window.addEventListener("resize",hideTip)
 }
 function fieldHelp(control,label){
  const button=document.createElement("button");button.type="button";button.className="field-help";button.textContent="?";button.setAttribute("aria-label","Help: "+label);button.title=description(control.id,label);button.onclick=()=>{helpOrigin=button;$("control-help-title").textContent=label;$("control-help-body").textContent=description(control.id,label);$("control-help-dialog").showModal()};return button
 }
 // Keep action rows compact: explicit help for each library section, plus
 // adjacent help for field labels. Never put buttons inside a label or summary.
 const librarySections=[
  ["project-workspace","Projects and concepts","Projects have independent drafts and saved concepts. Save a concept before exploring a different direction. Project and concept deletion are workspace operations, not scene undo. Export a project backup before deleting important work."],
  ["template-picker","Composition templates","Choose a language and a preset, or combine individual region variants. Open composition replaces the active draft after confirmation. All resulting objects use the native editable scene; templates are not exact copies of the legacy site."],
  ["legacy-migration","Legacy conversion","Load a legacy JSON file and select a draft or concept. Preview conversion and inspect the report first. Download the converted scene or explicitly open it. The original source is unchanged; some legacy settings cannot be mapped."],
  ["component-library","Independent saved components","Save an object and its children as a portable independent copy. Updating a saved item does not affect previous insertions. Insert into a compatible container; internal links are remapped and outside links reset to page top."],
  ["linked-components","Linked components","Project masters coordinate property changes across linked instances when explicitly published. Local overrides remain. Detach an instance before structural edits; linked masters cannot be deleted while referenced."]
 ];
 function annotateLibraryFields(root){
  annotate(root);
  for(const label of root.querySelectorAll("label.field")){
   const control=label.querySelector("input[id],select[id],textarea[id]");
   if(!control||label.parentElement.classList.contains("help-field"))continue;
   const name=Array.from(label.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim()||control.id;
   const row=document.createElement("div");row.className="help-field library-help-field";
   label.before(row);row.append(label,fieldHelp(control,name));
  }
  for(const label of root.querySelectorAll("label.import")){const control=label.querySelector("input[id]");if(control)label.title=description(control.id,label.textContent.trim())}
 }
 function installLibraryHelp(){
  for(const [id,title,body] of librarySections){
   const section=$(id),summary=section.querySelector("summary");
   if(!section.querySelector(".library-section-help")){
    const line=document.createElement("div");line.className="library-section-help";
    const caption=document.createElement("span");caption.textContent="How this works";
    const b=document.createElement("button");b.type="button";b.className="field-help";b.textContent="?";b.setAttribute("aria-label","Help: "+title);b.title=body;b.onclick=()=>{helpOrigin=b;$("control-help-title").textContent=title;$("control-help-body").textContent=body;$("control-help-dialog").showModal()};
    line.append(caption,b);summary.after(line);
   }
   annotateLibraryFields(section);
  }
  const restore=$("restore");restore.closest("label").title=description("restore","Open JSON");
 }
 function targetFor(item){
  if(item.tab){api.chooseTab(item.tab,false);api.revealInspector?.();const el=$("inspect-"+item.tab);return el||$("inspect-type")||$("property-search")}
  const target=$(item.target);if(!target)return $("mode");
  WPBuilderNavigation.revealCompactTarget(target);WPBuilderWorkflow.revealGuideTarget(target);
  if(target.closest("#workspace-left"))api.revealLayers?.();
  if(target.closest("#workspace-right"))api.revealInspector?.();
  if(target.tagName==="DETAILS"){target.open=true;return target.querySelector("summary")}
  return target
 }
 function scheduleGuideLayout(){if(!$("guide-dialog").open||guideFrame)return;guideFrame=requestAnimationFrame(()=>{guideFrame=0;layoutGuide()})}
 function layoutGuide(){
  if(!$("guide-dialog").open)return;
  const spotlight=$("guide-spotlight"),card=$("guide-card"),target=guideTarget?.isConnected?guideTarget:$("mode");
  const r=target.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=innerHeight,pad=5;
  const left=Math.max(2,Math.min(vw-2,r.left-pad)),top=Math.max(2,Math.min(vh-2,r.top-pad)),right=Math.max(left+1,Math.min(vw-2,r.right+pad)),bottom=Math.max(top+1,Math.min(vh-2,r.bottom+pad));
  const visible=r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&r.left<vw&&r.top<vh;
  spotlight.hidden=!visible;spotlight.dataset.target=target.id||target.closest("details")?.id||"";
  Object.assign(spotlight.style,{left:left+"px",top:top+"px",width:(right-left)+"px",height:(bottom-top)+"px"});
  const margin=12,gap=12,w=Math.min(400,vw-2*margin);
  card.style.width=w+"px";card.style.maxHeight=Math.max(100,vh-2*margin)+"px";
  const h=card.offsetHeight,below=vh-bottom-gap-margin,above=top-gap-margin;
  let x=Math.max(margin,Math.min(vw-w-margin,(left+right-w)/2)),y;
  if(visible&&vw-right-gap-margin>=w){x=right+gap;y=Math.max(margin,Math.min(vh-h-margin,top))}
  else if(visible&&left-gap-margin>=w){x=left-gap-w;y=Math.max(margin,Math.min(vh-h-margin,top))}
  else if(visible&&below>=above){card.style.maxHeight=Math.max(100,below)+"px";y=bottom+gap}
  else if(visible){card.style.maxHeight=Math.max(100,above)+"px";y=top-gap-card.offsetHeight}
  else{y=(vh-card.offsetHeight)/2}
  Object.assign(card.style,{left:x+"px",top:Math.max(margin,Math.min(vh-card.offsetHeight-margin,y))+"px"});
 }
 function renderGuide(){
  hideTip();const item=activeSteps[step];
  $("guide-progress").textContent="Step "+(step+1)+" of "+activeSteps.length;
  $("guide-step-title").textContent=item.title;$("guide-step-body").textContent=item.body;
  $("guide-open-target").textContent="Go to "+item.label;$("guide-prev").disabled=step===0;$("guide-next").textContent=step===activeSteps.length-1?"Finish":"Next";
  guideTarget=targetFor(item);
  const unavailable=item.tab&&guideTarget.id!=="inspect-"+item.tab;
  $("guide-target-note").textContent=unavailable?"This tab is unavailable for the current selection. Select one compatible object to use it.":"The highlighted control is paused during the tour. Use Go to try it.";
  guideTarget.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
  scheduleGuideLayout()
 }
 function openGuide(origin=$("guide"),customSteps=null,title="Canvas guide"){
  if($("guide-dialog").open)return;if(!customSteps)WPBuilderWorkflow.fullForGuide();activeSteps=customSteps||steps;$("guide-title").textContent=title;guideOrigin=origin;guideExitTarget=null;step=0;api.ensureBuild?.();renderGuide();
  $("guide-dialog").showModal();layoutGuide();$("guide-next").focus({preventScroll:true})
 }
 function closeGuide(go=false){
  guideExitTarget=go?guideTarget:null;$("guide-dialog").close()
 }
 function onGuideClosed(){
  hideTip();if(guideFrame){cancelAnimationFrame(guideFrame);guideFrame=0}
  const target=guideExitTarget?.isConnected?guideExitTarget:guideOrigin?.isConnected?guideOrigin:$("guide");
  guideTarget=null;guideOrigin=null;guideExitTarget=null;
  WPBuilderNavigation.revealCompactTarget(target);target.scrollIntoView({block:"nearest",inline:"nearest"});target.focus({preventScroll:true})
 }
 function refreshSearch(){
  if(!api)return;const input=$("property-search"),results=$("property-results"),q=input.value.trim().toLowerCase();results.replaceChildren();results.hidden=!q;
  if(!q)return;
  const matches=[];for(const panel of $("properties").querySelectorAll(".inspector-panel")){for(const control of panel.querySelectorAll("input[id],select[id],textarea[id],button[id]")){if(control.classList.contains("field-help"))continue;const label=control.closest("label")?.dataset.helpLabel||control.closest("label")?.textContent?.trim()||control.textContent.trim()||control.id;const tab=panel.id.slice(6),terms=(label+" "+control.id+" "+description(control.id,label)+" "+tab).toLowerCase();if(q.split(/\s+/).every(word=>terms.includes(word)))matches.push({id:control.id,label,tab,disabled:control.disabled})}}
  const status=document.createElement("p");status.className="note";status.textContent=matches.length?matches.length+" matching control"+(matches.length===1?"":"s"):"No matching controls for this selection.";results.append(status);
  for(const item of matches.slice(0,20)){const b=document.createElement("button");b.type="button";b.className="property-result";b.textContent=item.label+" · "+item.tab+(item.disabled?" (unavailable)":"");b.onclick=()=>{WPBuilderWorkflow.revealControl();api.chooseTab(item.tab);const control=$(item.id);control?.scrollIntoView({block:"nearest"});if(control&&!control.disabled)control.focus();else $("inspect-"+item.tab)?.focus();input.value="";refreshSearch()};results.append(b)}
 }
 function init(callbacks){api=callbacks;$("guide").onclick=()=>openGuide($("guide"));$("guide-close").onclick=()=>closeGuide();$("guide-prev").onclick=()=>{step=Math.max(0,step-1);renderGuide()};$("guide-next").onclick=()=>{if(step===activeSteps.length-1)closeGuide();else{step++;renderGuide()}};$("guide-open-target").onclick=()=>closeGuide(true);$("guide-dialog").addEventListener("close",onGuideClosed);window.addEventListener("resize",()=>{if($("guide-dialog").open)renderGuide()});document.addEventListener("scroll",scheduleGuideLayout,true);$("control-help-close").onclick=()=>$("control-help-dialog").close();$("control-help-dialog").addEventListener("close",()=>{if(helpOrigin?.isConnected)helpOrigin.focus();helpOrigin=null});$("property-search").addEventListener("input",refreshSearch);$("property-search-clear").onclick=()=>{$("property-search").value="";refreshSearch();$("property-search").focus()};installLibraryHelp();installTooltips()}
 return {init,openGuide,annotate,annotateLibraryFields,fieldHelp,refreshSearch,description,steps}
})();