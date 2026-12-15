'use strict';
const WPCanvas=(()=>{
 const artNames={original:'Original composition art',geometry:'Geometric object',dashboard:'Dashboard specimen',diagram:'Dotted technical diagram',chair:'Design object / chair',progress:'Progress illustration',photo:'Uploaded photo'};
 Object.assign(artNames,Object.fromEntries(Object.entries(WPArt.entries).map(([id,e])=>[id,e.name])));
 const artSVG={
 original:'<svg viewBox="0 0 300 170" aria-hidden="true"><g fill="none" stroke="currentColor"><rect x="90" y="20" width="120" height="130"/><ellipse cx="150" cy="85" rx="120" ry="54" transform="rotate(-23 150 85)"/><path d="M150 15L211 85 150 155 89 85Z"/><path d="M25 85H275M150 0V170" stroke-dasharray="5 7"/></g></svg>',
 geometry:'<svg viewBox="0 0 300 180" aria-hidden="true"><rect x="98" y="33" width="104" height="104" rx="3" transform="rotate(18 150 85)" fill="var(--sp-presence,var(--accent,#aaa))" stroke="currentColor"/><circle cx="163" cy="82" r="42" fill="none" stroke="currentColor" stroke-width="2"/><path d="M75 143L221 30M44 145H256" stroke="currentColor" stroke-width="5" fill="none"/></svg>',
 dashboard:'<svg viewBox="0 0 300 180" aria-hidden="true"><rect x="19" y="19" width="262" height="142" rx="6" fill="none" stroke="currentColor"/><path d="M70 19V161M19 48H281" stroke="currentColor"/><g fill="none" stroke="currentColor"><rect x="84" y="58" width="53" height="25" rx="3"/><rect x="145" y="58" width="53" height="25" rx="3"/><rect x="206" y="58" width="62" height="25" rx="3"/><path d="M85 134L111 122 135 130 164 105 190 116 218 96 266 91" stroke-width="3"/><path d="M30 60H55M30 73H55M30 86H55M85 145H268" stroke-dasharray="3 4"/></g></svg>',
 diagram:'<svg viewBox="0 0 300 180" aria-hidden="true"><g fill="currentColor" opacity=".24">'+Array.from({length:15},(_,i)=>Array.from({length:9},(_,j)=>'<circle cx="'+(10+i*20)+'" cy="'+(10+j*20)+'" r=".75"/>').join('')).join('')+'</g><g stroke="currentColor" fill="none"><circle cx="150" cy="90" r="64"/><ellipse cx="150" cy="90" rx="37" ry="64" transform="rotate(35 150 90)"/><path d="M10 90H290M150 6V174" stroke-dasharray="4 5"/><path d="M57 123L150 90 243 56" stroke-width="2"/></g><circle cx="150" cy="90" r="5" fill="currentColor"/></svg>'
 };
 artSVG.chair='<svg viewBox="0 0 300 180" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M92 44L148 16L161 23L106 52Z" fill="var(--sp-presence,#c59a72)"/><path d="M92 44L106 52V104L92 96Z" fill="currentColor" fill-opacity=".12"/><path d="M106 52L161 23V76L106 104Z" fill="var(--sp-presence,#c59a72)" fill-opacity=".7"/><path d="M106 104L161 76L214 103L159 134Z" fill="var(--sp-presence,#c59a72)"/><path d="M106 104V115L159 146V134Z" fill="currentColor" fill-opacity=".2"/><path d="M159 134L214 103V115L159 146Z" fill="currentColor" fill-opacity=".12"/><path d="M109 116V151L119 157V122M159 146V171L168 166V141M209 118V146L218 141V113M155 81V104" fill="none" stroke-width="5"/><path d="M70 154L158 177L240 137" stroke-dasharray="3 5" opacity=".45"/></g></svg>';
 artSVG.progress='<svg viewBox="0 0 300 180" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M24 148H276M24 20V148" opacity=".5"/><path d="M24 112H276M24 76H276M24 40H276" stroke-dasharray="3 6" opacity=".3"/></g><g fill="var(--sp-presence,#be986f)"><rect x="46" y="111" width="38" height="37" rx="2"/><rect x="102" y="91" width="38" height="57" rx="2"/><rect x="158" y="63" width="38" height="85" rx="2"/><rect x="214" y="31" width="38" height="117" rx="2"/></g><path d="M65 100L121 80L177 52L233 20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5"/><g fill="currentColor"><circle cx="65" cy="100" r="3"/><circle cx="121" cy="80" r="3"/><circle cx="177" cy="52" r="3"/><circle cx="233" cy="20" r="3"/></g></svg>';
 const frameCSS=`
 .wp-selection{outline:2px solid #197b65!important;outline-offset:-2px!important}
 .wp-wordmark{display:inline-flex!important;align-items:center;gap:.22em;max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;letter-spacing:normal!important}.wp-wordmark .wp-brand-mark{flex:none;color:var(--style-action)}.wp-wordmark .wp-brand-mark img{width:1.2em;height:1.2em;object-fit:contain;display:block}.wp-wordmark .wp-brand-name{min-width:0}.wp-wordmark .wp-brand-name b{color:var(--style-action);font-weight:inherit}
 [data-wp-body-weight] :is(.site-header,main.shell,.site-footer),[data-wp-body-weight] :is(.site-header,main.shell,.site-footer) :is(p,li,blockquote){font-weight:var(--wp-body-weight)!important}
 .wp-editing [data-wp-component],.wp-editing [data-region]{cursor:default}
 .wp-editing [data-wp-component]:hover{outline:1px dashed #197b65;outline-offset:-1px}
 .wp-editor-toolbar{position:fixed!important;z-index:2147483646!important;display:flex!important;gap:3px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 10px);width:max-content;background:#24372f!important;color:#fff!important;padding:5px!important;border-radius:6px;box-shadow:0 3px 14px #0003;font:12px/1.3 system-ui!important;direction:ltr}
 .wp-spatial-grip{touch-action:none!important;cursor:move!important;user-select:none!important}
 .wp-editing .wp-selection[data-wp-offset]:not([contenteditable]){cursor:move!important;touch-action:none;user-select:none}
 .wp-align-guide{position:fixed!important;pointer-events:none!important;z-index:2147483645!important;background:#197b65!important;opacity:.8;display:block!important}.wp-align-guide[hidden]{display:none!important}.wp-align-guide[data-axis=x]{width:1px!important;top:0;bottom:0}.wp-align-guide[data-axis=y]{height:1px!important;left:0;right:0}
 .wp-frame-drop{position:fixed!important;pointer-events:none!important;z-index:2147483644!important;border:2px dashed #197b65!important;background:#197b6510!important;box-sizing:border-box!important;color:#fff!important;font:12px/1.3 system-ui!important}.wp-frame-drop[hidden]{display:none!important}.wp-frame-drop span{display:inline-block;background:#197b65;padding:4px 8px;border-radius:3px;direction:ltr}
 .wp-editor-toolbar[hidden],.wp-resize[hidden]{display:none!important}
 .wp-editor-toolbar button{min-width:28px;min-height:28px;max-width:120px;padding:4px 7px;border:1px solid #5b7769;border-radius:4px;background:#345044;color:#fff;font:12px/1.3 system-ui;cursor:pointer}
 .wp-editor-toolbar button:focus-visible,.wp-resize:focus-visible{outline:3px solid #f1d3a6!important;outline-offset:2px}
 .wp-editor-toolbar .wp-grip{cursor:grab}.wp-editor-toolbar button:disabled{opacity:.5}
 .wp-editor-toolbar span{padding:0 4px;max-width:94px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .wp-resize{position:fixed!important;z-index:2147483647!important;width:24px!important;height:24px!important;padding:0!important;border:2px solid #197b65!important;border-radius:2px!important;background:white!important;touch-action:none;cursor:ew-resize}.wp-resize[data-absolute=true]{cursor:nwse-resize;background:linear-gradient(135deg,#fff 45%,#197b65 46%,#197b65 54%,#fff 55%)!important}
 .wp-editing [contenteditable]{outline:2px solid #197b65!important;cursor:text}
 .wp-drop{box-shadow:inset 0 4px #197b65!important}
 /* Only opt-in registered groups receive overrides. No DOM clone or change to
    section-level grid, source templates, or the native layout when reset. */
 [data-wp-group]{--wp-columns:initial}
 [data-wp-layout="stack"]{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important}
 [data-wp-layout="row"]{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important}
 [data-wp-layout="grid"]{display:grid!important;grid-template-columns:repeat(var(--wp-columns,2),minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-flow:row!important}
 @media(max-width:700px){[data-wp-layout="grid"]{grid-template-columns:repeat(var(--wp-columns,1),minmax(0,1fr))!important}}
 [data-wp-layout]{min-width:0!important}
 [data-wp-layout] > :not([hidden]){min-width:0!important;max-width:100%!important;overflow-wrap:anywhere}
 [data-wp-layout="row"] > :not([hidden]){flex:0 1 auto!important}
 [data-wp-layout="grid"] > :not([hidden]){grid-column:auto!important;grid-row:auto!important}
 [data-wp-gap]{gap:var(--wp-gap)!important}
 [data-wp-padding]{padding:var(--wp-padding)!important}
 [data-wp-align]{align-items:var(--wp-align)!important}
 [data-wp-justify]{justify-content:var(--wp-justify)!important}
 [data-wp-text-align]{text-align:var(--wp-text-align)!important}
 [data-wp-max-width]{max-inline-size:var(--wp-max-width)!important;min-inline-size:0!important}
 [data-wp-layout="stack"] > [data-wp-component],[data-wp-layout="grid"] > [data-wp-component]{align-self:auto!important}
 .wp-editing [data-wp-group]:hover{outline:1px dashed #197b6560;outline-offset:-1px}\n .wp-library-target{outline:2px dashed #197b65!important;outline-offset:-2px!important}\n .wp-library-over{outline:3px solid #197b65!important;outline-offset:-2px!important;background-color:#197b6515!important}
 .wp-art-specimen{max-width:100%;overflow:hidden;min-height:0!important;flex:1;align-content:center}\n .wp-art-image{display:block;width:100%;height:auto;max-height:100%;object-fit:contain;min-width:0}
 .wp-art-specimen{display:grid;place-items:center;width:100%;min-height:80px;color:inherit}
 .wp-study{display:grid;place-items:center;width:100%;min-width:0;overflow:hidden}.wp-study-svg{display:block;width:100%;height:auto;max-height:100%;stroke:none!important}\n .wp-art-specimen svg{width:100%;height:auto;max-height:100%;min-width:0}
 `;
 function urlFor(state,lang,only=null){
  const u=new URL('../wireframes/compose/',location.href);
  u.searchParams.set('lang',lang);u.searchParams.set('notes','0');u.searchParams.set('editor','1');
  for(const [k,v] of Object.entries(state.variants))u.searchParams.set(k,v);
  for(const [k,v] of Object.entries(state.design))u.searchParams.set(k,v);
  const palette=WPModel.selectedPalette(state);if(palette.collection==='Custom')u.searchParams.set('custom-colors',palette.colors.map(c=>c.slice(1)).join(','));
  for(const [k,v] of Object.entries(state.radii||{}))if(WPModel.radiusKeys.includes(k)&&WPModel.validRadius(v))u.searchParams.set('r-'+k,v);
  if(only)u.searchParams.set('only',only);
  return u.href
 }
 function artNode(doc,id,photo){
  const box=doc.createElement('div');box.className='wp-art-specimen';
  if(id==='photo'&&photo){const img=doc.createElement('img');img.className='wp-art-image';img.src=photo;img.alt='Uploaded artwork';box.append(img)}
  else if(artSVG[id])box.innerHTML=artSVG[id];
  else if(WPArt.entries[id])box.append(WPArt.node(doc,id));
  else box.textContent=artNames[id]||'Original wireframe';
  return box
 }
 function waitReady(frame,token,valid,done,fail){
  const start=Date.now();
  function tick(){if(!valid(token))return;let doc;try{doc=frame.contentDocument}catch{}
   if(doc?.documentElement?.dataset.compositionReady==='true'){if(doc.documentElement.dataset.styleReady==='error')fail('The style renderer reported an error.');else done(doc);return}
   if(doc?.documentElement?.dataset.compositionReady==='error'){fail('The composition renderer reported an error.');return}
   if(Date.now()-start>18000){fail('Composition preview did not become ready. Reload or check the local server.');return}
   setTimeout(tick,70)
  }tick()
 }
 function create(frame,stage,viewportBox,callbacks,settings={}){
  let doc=null,revision=0,model,language='en',viewport='fit',editing=!settings.readOnly,selection={region:'home',key:null},nodes=new Map(),regions=new Map(),toolbar,handle,dragging=null,resize=null,inline=null,loadedURL='',lastBucket=null,lastScroll=0,viewScale=1,selectedNode=null,groups=new Map(),draggingItem=null,libraryDrag=null;
  let spatialDrag=null,guideX=null,guideY=null,dropPreview=null,suppressSpatialClick=false;
  const getRegion=id=>regions.get(id);
  const componentKey=el=>el.dataset.wpComponent;
  function fit(){
   const available=Math.max(settings.readOnly?120:280,viewportBox.clientWidth-(viewportBox.clientWidth<=600?16:32));
   const width=viewport==='fit'?available:Number(viewport);
   const ratio=Math.min(1,available/width);
   const h=Math.max(settings.readOnly?260:350,viewportBox.clientHeight-(viewportBox.clientWidth<=600?16:32));
   viewScale=ratio;stage.style.width=Math.round(width*ratio)+'px';stage.style.height=h+'px';
   frame.style.width=width+'px';frame.style.height=Math.ceil(h/ratio)+'px';frame.style.transform='scale('+ratio+')';
   reposition()
  }
  const observer=new ResizeObserver(fit);observer.observe(viewportBox);let timer=null,disposed=false;
  function register(){
   nodes=new Map();regions=new Map();groups=new Map();
   for(const region of doc.querySelectorAll('[data-region]')){
    const id=region.dataset.region;regions.set(id,region);
    const candidates=[...region.querySelectorAll('h1[data-copy],h2[data-copy],h3[data-copy],p[data-copy],a[data-copy],span[data-copy]')].filter(el=>!el.matches('.annotation,.label')&&!el.closest('.art')&&!el.querySelector('[data-copy]'));
    const counts=new Map();for(const el of candidates)counts.set(el.dataset.copy,(counts.get(el.dataset.copy)||0)+1);
    for(const el of candidates){if(counts.get(el.dataset.copy)!==1)continue;const key=id+':'+el.dataset.copy;el.dataset.wpComponent=key;nodes.set(key,{el,region:id,type:'text',name:el.textContent.trim().slice(0,90),original:el.textContent})}
   }
   for(const [id,def] of Object.entries(WPModel.groups)){
    const region=id.split(':')[0],el=getRegion(region)?.querySelector(def.selector);if(!el)continue;
    const keys=[];for(const child of el.children){const key=componentKey(child),item=nodes.get(key);if(!item)continue;const allowed=def.kind==='actions'?child.tagName==='A':['H1','H2','H3','P'].includes(child.tagName);if(!allowed)continue;item.group=id;keys.push(key)}
    el.dataset.wpGroup=id;groups.set(id,{el,region,keys,label:def.label,kind:def.kind});
   }
   for(const [key,def] of Object.entries(WPModel.media)){
    const region=key.split(':')[0],art=getRegion(region)?.querySelector(def.selector);if(!art)continue;
    art.dataset.wpComponent=key;
    nodes.set(key,{el:art,region,type:'art',name:def.label,original:'',baseArt:[...art.childNodes].map(n=>n.cloneNode(true)),baseLabel:art.getAttribute('aria-label'),baseRole:art.getAttribute('role')})
   }
  }
  function groupKeys(id){const g=groups.get(id);if(!g)return [];return WPModel.ordered(model,id,[...g.keys,...Object.keys(model.instances).filter(k=>model.instances[k].group===id&&nodes.has(k))])}
  function applyInstances(){
   for(const [key,item] of nodes)if(item.added&&!Object.hasOwn(model.instances,key)){item.el.remove();nodes.delete(key)}
   for(const [key,def] of Object.entries(model.instances)){
    const g=groups.get(def.group);if(!g)continue;
    if(!nodes.has(key)){
      const el=doc.createElement(def.kind);el.dataset.wpComponent=key;el.classList.add('wp-added');
      if(def.kind==='a'){el.href=WPModel.localLink(def.href);el.classList.add('action')}
      const source=nodes.get(def.source);const original=source?.original||WPModel.templateText[def.kind][language];
      el.textContent=original;
      const item={el,region:g.region,type:'text',name:original.slice(0,90),original,group:def.group,added:true};
      const last=[...g.el.children].filter(n=>nodes.get(componentKey(n))?.group===def.group).at(-1);
      if(last)last.after(el);else g.el.append(el);nodes.set(key,item)
    }
   }
   for(const [id,g] of groups){
    const wanted=groupKeys(id),current=[...g.el.children].map(componentKey).filter(k=>nodes.get(k)?.group===id);
    if(wanted.join('|')===current.join('|'))continue;
    // Keep unrelated children (e.g. the hero CTA group) in their original slots.
    const slots=current.map(key=>{const el=nodes.get(key).el,marker=doc.createComment('editor slot');el.before(marker);return marker});
    wanted.forEach((key,i)=>{const el=nodes.get(key)?.el;if(!el)return;if(slots[i])slots[i].after(el);else g.el.append(el)});
    slots.forEach(n=>n.remove())
   }
  }
  function actualWidth(){return frame.contentWindow?.innerWidth||Number(viewport)||viewportBox.clientWidth}
  function applyMediaWidth(key,item){
   const el=item.el,c=model.components[key]||{},scope=WPModel.widthScope(model,key,actualWidth());
   const use=WPModel.canSize(model,key)&&(scope!=='all'||Number.isFinite(c.width));
   el.style.width=use?WPModel.mediaWidth(model,key,actualWidth())+'%':'';
   el.style.maxWidth=use?'100%':'';
  }
  function applyGroupLayouts(){
   const attrs={gap:'gap',padding:'padding',align:'align',justify:'justify',textAlign:'text-align',maxWidth:'max-width',columns:'columns'};
   for(const [id,g] of groups){
    const value=WPModel.groupLayout(model,id,actualWidth()),el=g.el;
    if(value.mode)el.dataset.wpLayout=value.mode;else delete el.dataset.wpLayout;
    for(const [field,attr] of Object.entries(attrs)){
     const v=value[field];const marker='data-wp-'+attr,prop='--wp-'+attr;
     if(v===undefined){el.removeAttribute(marker);el.style.removeProperty(prop);continue}
     el.setAttribute(marker,v);
     el.style.setProperty(prop,field==='gap'||field==='padding'?v+'px':field==='maxWidth'?v+'%':v)
    }
   }
  }
  function applySpatial(){const entries=[...nodes].map(([key,item])=>[item.el,WPModel.offset(model,key,actualWidth())]).filter(([el,value])=>value||el.hasAttribute('data-wp-offset'));if(!entries.length&&!doc.querySelector('[data-wp-position-frame]'))return;WPSpatial.prepare(doc,entries,WPSpatial.restore,WPSpatial.targetFrame);for(const [el,value] of entries)if(value)WPSpatial.apply(el,value)}
  function clearGuides(){if(guideX)guideX.hidden=true;if(guideY)guideY.hidden=true;if(dropPreview)dropPreview.hidden=true}
  function cancelSpatial(){clearGuides();if(!spatialDrag)return;const drag=spatialDrag;spatialDrag=null;if(drag.kind==='direct'&&drag.moved)suppressSpatialClick=true;if(doc&&model)applySpatial()}
  function viewportChanged(){
   if(!doc||!model)return;
   const b=WPModel.bucket(actualWidth()),changed=b!==lastBucket;if(spatialDrag)cancelSpatial();if(changed){cancelSpatial();if(resize){resize.el.style.width=resize.original;resize=null}lastBucket=b;for(const [key,item] of nodes)if(item.type==='art')applyMediaWidth(key,item);applyGroupLayouts()}
   if(!spatialDrag)applySpatial();if(changed){updateSelection();callbacks.viewportChanged?.()}else reposition();callbacks.geometryChanged?.()
  }
  function apply(){
   if(!doc||!model)return;
   const main=doc.querySelector('main');
   if(main){const current=[...main.children].filter(el=>el.dataset.region).map(el=>el.dataset.region);if(current.join('|')!==model.order.join('|'))for(const id of model.order){const el=getRegion(id);if(el)main.append(el)}}
   for(const [id,el] of regions)el.hidden=model.removed.includes(id);
   WPSpatial.restore(doc);applyInstances();
   for(const [key,item] of nodes){
    const c=model.components[key]||{};item.el.hidden=c.removed===true;
    if(item.type==='text'&&inline?.item!==item){const value=model.text[language][key]??item.original;if(item.el.textContent!==value)item.el.textContent=value}
    if(item.type==='art'){
     const photo=WPModel.photoFor(model,key),asset=c.asset==='photo'&&!photo?'original':c.asset||'original';
     if(item.el.dataset.wpAsset!==asset||(asset==='photo'&&item.photo!==photo)){
      if(asset==='original'){item.el.replaceChildren(...item.baseArt.map(n=>n.cloneNode(true)));if(item.baseLabel===null)item.el.removeAttribute('aria-label');else item.el.setAttribute('aria-label',item.baseLabel);if(item.baseRole===null)item.el.removeAttribute('role');else item.el.setAttribute('role',item.baseRole)}
      else {item.el.replaceChildren(artNode(doc,asset,photo));item.el.setAttribute('role','img');item.el.setAttribute('aria-label',WPArt.entries[asset]?.label[language==='fa'?1:0]||item.name+' — '+artNames[asset])}
      item.el.dataset.wpAsset=asset;item.photo=photo
     }
     if(asset==='photo'){
      const alt=c.alt?.[language]??item.name;const img=item.el.querySelector('img');if(img)img.alt=alt;item.el.setAttribute('aria-label',alt||item.name)
     }
     applyMediaWidth(key,item);
    }
   }
   applyGroupLayouts();WPFonts.apply(doc,model,language);WPIdentity.apply(doc,model);applySpatial();const renderedDoc=doc,renderedModel=model;if([...nodes.keys()].some(key=>WPModel.offset(model,key,actualWidth())))doc.fonts.ready.then(()=>{if(doc===renderedDoc&&model===renderedModel&&!spatialDrag){applySpatial();reposition()}});
   updateSelection()
  }
  function rectVisible(el){if(!el||!el.isConnected||el.hidden||!el.getClientRects().length)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0}
  function selected(){return selection.key?(groups.get(selection.key)?.el||nodes.get(selection.key)?.el):getRegion(selection.region)}
  function updateSelection(scroll=false){
   selectedNode?.classList.remove('wp-selection');selectedNode=null;
   if(!doc||!editing){if(toolbar)toolbar.hidden=true;if(handle)handle.hidden=true;return}
   const el=selected();
   // A hidden or dormant selection belongs to the inspector only. Never
   // draw its component actions over the geometry of a different element.
   if(!rectVisible(el)){if(toolbar)toolbar.hidden=true;if(handle)handle.hidden=true;return}
   selectedNode=el;el.classList.add('wp-selection');
   if(scroll)el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   renderToolbar();reposition()
  }
  function toolbarButton(label,text,fn,disabled=false){const b=doc.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);b.disabled=disabled;b.onclick=fn;return b}
  function absoluteSelected(){return !!selection.key&&WPModel.offset(model,selection.key,actualWidth())?.mode==='absolute'&&rectVisible(nodes.get(selection.key)?.el)}
  function canResize(){return absoluteSelected()||!!selection.key&&nodes.get(selection.key)?.type==='art'&&rectVisible(nodes.get(selection.key).el)&&WPModel.canSize(model,selection.key)}
  function beginMove(e,key,item,source,direct=false){
   if(e.button!==0||!e.isPrimary||spatialDrag||resize)return false;const value=WPModel.offset(model,key,actualWidth());if(!value)return false;
   const start=WPSpatial.apply(item.el,value);
   spatialDrag={kind:direct?'direct':'move',key,scope:WPModel.bucket(actualWidth()),id:e.pointerId,x:e.clientX,y:e.clientY,start,value:start,el:item.el,original:value,model,guides:WPSpatial.guides(item.el),scrollX:frame.contentWindow.scrollX,scrollY:frame.contentWindow.scrollY,moved:false};
   if(!direct)e.preventDefault();source.setPointerCapture(e.pointerId);return true
  }
  function transferCandidate(drag,e,dx,dy){
   if(!e.shiftKey||drag.original.mode!=='absolute')return null;
   const options=WPModel.frameOptions(drag.key),current=drag.el.parentElement,currentRect=current.getBoundingClientRect();
   const inside=(r)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   for(const [id,label] of options){
    const target=WPSpatial.targetFrame(drag.el,id);if(!target||target===current||drag.el.contains(target)||!target.getClientRects().length)continue;
    const rect=target.getBoundingClientRect();if(!inside(rect)||rect.width<24||rect.height<24)continue;
    if(target.contains(current)&&inside(currentRect))continue;
    const base=drag.guides.rect;
    const next={...drag.original,x:Math.max(0,Math.round(base.left+dx-rect.left-target.clientLeft)),y:Math.max(0,Math.round(base.top+dy-rect.top-target.clientTop)),width:Math.round(base.width),height:drag.original.height,frameHeight:Math.max(80,Math.round(target.clientHeight))};
    if(id==='native')delete next.frame;else next.frame=id;
    return {id,label,rect,next}
   }return null
  }
  function showTransfer(candidate){
   if(!dropPreview)return;
   if(!candidate){dropPreview.hidden=true;return}
   const r=candidate.rect;dropPreview.hidden=false;Object.assign(dropPreview.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});dropPreview.firstElementChild.textContent='Drop into '+candidate.label
  }
  function moveSpatial(e){
   const drag=spatialDrag;if(!drag||drag.kind==='size'||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;
   drag.moved=true;e.preventDefault();const g=drag.guides;
   // Native scrolling changes viewport-relative guide positions; cancel rather than commit stale geometry.
   if(frame.contentWindow.scrollX!==drag.scrollX||frame.contentWindow.scrollY!==drag.scrollY){cancelSpatial();reposition();return}
   showTransfer(transferCandidate(drag,e,dx,dy));
   const snap=WPSpatial.snapMove(g,dx,dy,e.altKey);drag.value=WPSpatial.apply(drag.el,{...drag.original,x:drag.start.x+snap.dx,y:drag.start.y+snap.dy});
   const rect=drag.el.getBoundingClientRect(),aligned=(v,a,size)=>v!==null&&[a,a+size/2,a+size].some(n=>Math.abs(n-v)<=1.5);
   guideX.hidden=!aligned(snap.xGuide,rect.left,rect.width);guideY.hidden=!aligned(snap.yGuide,rect.top,rect.height);if(!guideX.hidden)guideX.style.left=snap.xGuide+'px';if(!guideY.hidden)guideY.style.top=snap.yGuide+'px';reposition()
  }
  function finishMove(e,commit){
   const drag=spatialDrag;if(!drag||drag.kind==='size'||drag.id!==e.pointerId)return;
   const transfer=commit&&drag.moved?transferCandidate(drag,e,e.clientX-drag.x,e.clientY-drag.y):null;
   spatialDrag=null;clearGuides();
   if(drag.kind==='direct'&&drag.moved)suppressSpatialClick=true;
   applySpatial();
   if(commit&&drag.moved&&drag.model===model&&drag.scope===WPModel.bucket(actualWidth())){
    if(transfer)callbacks.position?.(drag.key,drag.scope,transfer.next);
    else if(drag.value.x!==drag.start.x||drag.value.y!==drag.start.y)callbacks.position?.(drag.key,drag.scope,drag.value);
    else reposition()
   }else reposition()
  }
  function spatialGrip(key,item){
   const grip=toolbarButton('Move freely; Shift-drag transfers eligible frames; arrow keys nudge','✥ Move',()=>{});grip.className='wp-spatial-grip';
   const scope=()=>WPModel.bucket(actualWidth());
   grip.addEventListener('pointerdown',e=>beginMove(e,key,item,grip));
   grip.addEventListener('pointermove',moveSpatial);
   grip.addEventListener('pointerup',e=>finishMove(e,true));grip.addEventListener('pointercancel',e=>finishMove(e,false));grip.addEventListener('lostpointercapture',e=>finishMove(e,false));
   grip.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();e.stopPropagation();const value=WPModel.offset(model,key,actualWidth());if(!value)return;const start=WPSpatial.apply(item.el,value),step=e.shiftKey?24:8;const next=WPSpatial.apply(item.el,{...value,x:start.x+delta[0]*step,y:start.y+delta[1]*step});WPSpatial.apply(item.el,value);callbacks.position?.(key,scope(),next);toolbar.querySelector('.wp-spatial-grip')?.focus({preventScroll:true})});
   return grip
  }
  function renderToolbar(){
   if(!toolbar)return;toolbar.replaceChildren();
   const key=selection.key,item=nodes.get(key),region=selection.region;
   if(groups.has(key)){const name=doc.createElement('span');name.textContent=groups.get(key).label;toolbar.append(name,toolbarButton('Select parent region','↑ Region',()=>callbacks.select(region,null,false)));return}
   if(item&&WPModel.canPosition(model,key)){if(WPModel.offset(model,key,actualWidth()))toolbar.append(spatialGrip(key,item));else toolbar.append(toolbarButton('Enable free offset','Free move',()=>callbacks.position?.(key,WPModel.bucket(actualWidth()),{x:0,y:0})))}
   if(item?.group&&!model.components[key]?.removed&&!WPModel.offset(model,key,actualWidth())){
    const grip=toolbarButton('Drag component within its group','⠿',()=>{});grip.className='wp-grip';grip.draggable=true;
    grip.addEventListener('dragstart',e=>{draggingItem=key;e.dataTransfer.setData('text/plain',key);e.dataTransfer.effectAllowed='move'});
    grip.addEventListener('dragend',()=>{draggingItem=null;clearDrop()});toolbar.append(grip)
   }
   if(!key&&model.order.includes(region)){
    const grip=toolbarButton('Drag section to reorder','⠿',()=>{});grip.className='wp-grip';grip.draggable=true;grip.addEventListener('dragstart',e=>{dragging=region;e.dataTransfer.setData('text/plain',region);e.dataTransfer.effectAllowed='move'});grip.addEventListener('dragend',()=>{dragging=null;clearDrop()});toolbar.append(grip)
   }
   const name=doc.createElement('span');name.textContent=key?(item?.type==='art'?'Artwork':item?.el.tagName||'Text'):region;toolbar.append(name);
   if(!key||item?.type==='art')toolbar.append(toolbarButton('Previous variant','‹',()=>callbacks.cycle(-1)),toolbarButton('Next variant','›',()=>callbacks.cycle(1)),toolbarButton('Browse alternatives','Replace',()=>callbacks.library()));
   if(item?.type==='text'){toolbar.append(toolbarButton('Edit text','Edit',()=>beginInline(item)));if(item.group)toolbar.append(toolbarButton('Select parent container','↑ Group',()=>callbacks.select(region,item.group,false)),toolbarButton('Duplicate component','⧉',()=>callbacks.duplicate()))}
   if((key&&item)||model.order.includes(region))toolbar.append(toolbarButton('Remove selected item','×',()=>callbacks.remove()));
  }
  function reposition(){
   if(!toolbar||!handle)return;if(!editing||!rectVisible(selectedNode)){toolbar.hidden=handle.hidden=true;return}
   const r=selectedNode.getBoundingClientRect(),w=doc.documentElement.clientWidth,h=frame.contentWindow.innerHeight;
   if(r.bottom<12||r.top>h-12||r.right<5||r.left>w-5){toolbar.hidden=handle.hidden=true;return}
   toolbar.hidden=false;const tw=toolbar.offsetWidth,th=toolbar.offsetHeight;
   toolbar.style.left=Math.max(5,Math.min(w-tw-5,r.left))+'px';toolbar.style.top=Math.max(5,Math.min(h-th-5,r.top>th+8?r.top-th-5:r.top+5))+'px';
   handle.hidden=!canResize()||r.right>w+1||r.bottom>h+1||r.bottom<0;
   const absolute=absoluteSelected();handle.dataset.absolute=String(absolute);handle.setAttribute('aria-label',absolute?'Resize width and height; arrow keys adjust dimensions':'Resize artwork horizontally; arrow keys adjust width');
   if(!handle.hidden){handle.style.left=Math.max(2,Math.min(w-24,r.right-12))+'px';handle.style.top=Math.max(2,Math.min(h-24,r.bottom-12))+'px'}
  }
  function clearDrop(){doc?.querySelectorAll('.wp-drop').forEach(el=>el.classList.remove('wp-drop'))}
  function beginInline(item){
   if(!editing||item?.type!=='text'||!rectVisible(item.el))return;
   if(inline)inline.item.el.blur();
   const el=item.el,original=el.textContent;let canceled=false;
   inline={item};el.contentEditable='plaintext-only';el.focus();
   const range=doc.createRange();range.selectNodeContents(el);const sel=frame.contentWindow.getSelection();sel.removeAllRanges();sel.addRange(range);
   function key(e){if(e.key==='Escape'){e.preventDefault();canceled=true;el.blur()}else if(e.key==='Enter'){e.preventDefault();el.blur()}}
   el.addEventListener('keydown',key);
   el.addEventListener('blur',()=>{const text=el.textContent.slice(0,1500);el.removeAttribute('contenteditable');el.removeEventListener('keydown',key);inline=null;if(canceled)el.textContent=original;else callbacks.text(componentKey(el),text);reposition()},{once:true})
  }
  function endLibraryDrag(){libraryDrag=null;doc?.querySelectorAll('.wp-library-target,.wp-library-over').forEach(el=>el.classList.remove('wp-library-target','wp-library-over'))}
  function beginLibraryDrag(descriptor){
   endLibraryDrag();if(!doc||!editing||!descriptor)return false;
   if(descriptor.type==='component'&&!['p','h2','a'].includes(descriptor.id))return false;
   if(descriptor.type==='artwork'&&!WPModel.artIds.filter(id=>!['original','photo'].includes(id)).includes(descriptor.id))return false;
   if(!['component','artwork'].includes(descriptor.type))return false;
   libraryDrag={type:descriptor.type,id:descriptor.id};let found=false;
   for(const g of groups.values())if(libraryDrag.type==='component'&&WPModel.insertKinds[g.kind].includes(libraryDrag.id)&&rectVisible(g.el)){g.el.classList.add('wp-library-target');found=true}
   for(const item of nodes.values())if(libraryDrag.type==='artwork'&&item.type==='art'&&rectVisible(item.el)){item.el.classList.add('wp-library-target');found=true}
   if(!found)endLibraryDrag();return found
  }
  function libraryTarget(e){
   if(!libraryDrag||!e.dataTransfer?.types.includes('application/x-web-palette-library'))return null;
   if(libraryDrag.type==='artwork'){const el=e.target.closest('[data-wp-component]'),key=el&&componentKey(el);return el?.classList.contains('wp-library-target')&&nodes.get(key)?.type==='art'?{el,id:key}:null}
   const el=e.target.closest('.wp-library-target');if(!el)return null;
   const entry=[...groups].find(([,g])=>g.el===el);if(!entry)return null;const [id,g]=entry;
   const child=e.target.closest('[data-wp-component]'),key=child&&componentKey(child);let anchor=null,before=false;
   if(key&&nodes.get(key)?.group===id){anchor=key;const r=child.getBoundingClientRect(),style=frame.contentWindow.getComputedStyle(g.el),horizontal=(style.display.includes('flex')&&style.flexDirection.startsWith('row'))||(style.display.includes('grid')&&style.gridTemplateColumns.trim().split(/\s+/).length>1);before=horizontal?(style.direction==='rtl'?e.clientX>r.left+r.width/2:e.clientX<r.left+r.width/2):e.clientY<r.top+r.height/2}
   return {el,id,anchor,before}
  }
  function install(){
   const style=doc.createElement('style');style.textContent=frameCSS+'\n'+WPSpatial.css;doc.head.append(style);
   toolbar=doc.createElement('div');toolbar.className='wp-editor-toolbar';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','Selected component actions');toolbar.hidden=true;doc.body.append(toolbar);
   handle=doc.createElement('button');handle.type='button';handle.className='wp-resize';handle.setAttribute('aria-label','Resize artwork horizontally; arrow keys adjust width');handle.hidden=true;doc.body.append(handle);
   for(const axis of ['x','y']){const line=doc.createElement('div');line.className='wp-align-guide';line.dataset.axis=axis;line.setAttribute('aria-hidden','true');line.hidden=true;doc.body.append(line);if(axis==='x')guideX=line;else guideY=line}
   dropPreview=doc.createElement('div');dropPreview.className='wp-frame-drop';dropPreview.hidden=true;dropPreview.setAttribute('aria-hidden','true');dropPreview.append(doc.createElement('span'));doc.body.append(dropPreview);
   doc.addEventListener('pointerdown',e=>{
    suppressSpatialClick=false;if(!editing||settings.readOnly||e.target.closest('.wp-editor-toolbar,.wp-resize,[contenteditable],input,textarea,select,button'))return;
    const el=e.target.closest('[data-wp-component]'),key=el&&componentKey(el),item=nodes.get(key);
    // First click selects; subsequent drag moves only an already positioned selected layer.
    if(!item||selection.key!==key||!WPModel.offset(model,key,actualWidth()))return;
    beginMove(e,key,item,el,true)
   },true);
   doc.addEventListener('pointermove',e=>{if(spatialDrag?.kind==='direct')moveSpatial(e)},true);
   doc.addEventListener('pointerup',e=>{if(spatialDrag?.kind==='direct')finishMove(e,true)},true);
   doc.addEventListener('pointercancel',e=>{if(spatialDrag?.kind==='direct')finishMove(e,false)},true);
   doc.addEventListener('lostpointercapture',e=>{if(spatialDrag?.kind==='direct')finishMove(e,false)},true);
   doc.addEventListener('click',e=>{
    if(suppressSpatialClick){suppressSpatialClick=false;e.preventDefault();e.stopImmediatePropagation();return}
    if(e.target.closest('.wp-editor-toolbar,.wp-resize,[contenteditable]'))return;
    if(settings.readOnly){const link=e.target.closest('a');if(link&&!(link.getAttribute('href')||'').startsWith('#'))e.preventDefault();return}
    if(!editing){const link=e.target.closest('a');if(link&&!(link.getAttribute('href')||'').startsWith('#'))e.preventDefault();return}
    const region=e.target.closest('[data-region]');if(!region)return;e.preventDefault();e.stopImmediatePropagation();
    const item=e.target.closest('[data-wp-component]'),container=e.target.closest('[data-wp-group]');callbacks.select(region.dataset.region,item?componentKey(item):container?.dataset.wpGroup||null,false)
   },true);
   doc.addEventListener('dblclick',e=>{if(!editing)return;const el=e.target.closest('[data-wp-component]');const item=el&&nodes.get(componentKey(el));if(item?.type==='text'){e.preventDefault();beginInline(item)}},true);
   doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&spatialDrag){e.preventDefault();e.stopImmediatePropagation();cancelSpatial();reposition();return}if(e.target.closest('[contenteditable],input,textarea,select'))return;callbacks.key(e)});
   function dropItem(e){
    if(!draggingItem)return null;const el=e.target.closest('[data-wp-component]'),key=el&&componentKey(el);
    const from=nodes.get(draggingItem),to=nodes.get(key);
    return from?.group&&to?.group===from.group&&key!==draggingItem&&!model.components[key]?.removed?{el,key,group:from.group}:null
   }
   doc.addEventListener('dragover',e=>{if(!editing)return;
    if(libraryDrag){doc.querySelectorAll('.wp-library-over').forEach(el=>el.classList.remove('wp-library-over'));const t=libraryTarget(e);if(t){e.preventDefault();e.dataTransfer.dropEffect='copy';t.el.classList.add('wp-library-over')}return}
    if(draggingItem){const t=dropItem(e);clearDrop();if(t){e.preventDefault();e.dataTransfer.dropEffect='move';t.el.classList.add('wp-drop')}return}
    if(!dragging)return;const el=e.target.closest('[data-region]');if(el&&model.order.includes(el.dataset.region)&&el.dataset.region!==dragging){e.preventDefault();e.dataTransfer.dropEffect='move';clearDrop();el.classList.add('wp-drop')}});
   doc.addEventListener('drop',e=>{
    if(libraryDrag){const descriptor=libraryDrag,t=libraryTarget(e);endLibraryDrag();if(t){e.preventDefault();callbacks.libraryDrop?.(descriptor,t.id,t.anchor,t.before)}return}
    if(draggingItem){const from=draggingItem,t=dropItem(e);draggingItem=null;clearDrop();if(!t)return;e.preventDefault();const r=t.el.getBoundingClientRect(),style=frame.contentWindow.getComputedStyle(t.el.parentElement),horizontal=(style.display.includes('flex')&&style.flexDirection.startsWith('row'))||(style.display.includes('grid')&&style.gridTemplateColumns.trim().split(/\s+/).length>1);
     const after=horizontal?(style.direction==='rtl'?e.clientX<r.left+r.width/2:e.clientX>r.left+r.width/2):e.clientY>r.top+r.height/2;
     callbacks.moveItem(t.group,from,t.key,after);return}
    if(!dragging)return;const target=e.target.closest('[data-region]');if(!target||!model.order.includes(target.dataset.region))return;e.preventDefault();const r=target.getBoundingClientRect();callbacks.move(dragging,target.dataset.region,e.clientY>r.top+r.height/2);dragging=null;clearDrop()});
   doc.addEventListener('dragleave',e=>{if(!e.relatedTarget)doc.querySelectorAll('.wp-library-over').forEach(el=>el.classList.remove('wp-library-over'))});
   handle.addEventListener('pointerdown',e=>{
    if(!canResize()||e.button!==0||!e.isPrimary)return;e.preventDefault();const key=selection.key,el=nodes.get(key).el,r=el.getBoundingClientRect();
    if(absoluteSelected()){const original=WPModel.offset(model,key,actualWidth()),applied=WPSpatial.apply(el,original),start={...applied,width:Math.round(r.width),height:Math.round(r.height)};
     spatialDrag={kind:'size',key,scope:WPModel.bucket(actualWidth()),id:e.pointerId,x:e.clientX,y:e.clientY,start,value:original,original,el,model};
    }else{const width=WPModel.mediaWidth(model,key,actualWidth()),scope=WPModel.widthScope(model,key,actualWidth());resize={key,scope,id:e.pointerId,x:e.clientX,width,base:r.width/(width/100),value:width,el,original:el.style.width,model}}
    handle.setPointerCapture(e.pointerId)
   });
   handle.addEventListener('pointermove',e=>{
    if(spatialDrag?.kind==='size'&&spatialDrag.id===e.pointerId){const drag=spatialDrag;drag.value=WPSpatial.apply(drag.el,WPSpatial.resized(drag.el,drag.original,drag.start,e.clientX-drag.x,e.clientY-drag.y,e.altKey?1:8));reposition();return}
    if(!resize||resize.id!==e.pointerId)return;const delta=(e.clientX-resize.x)/Math.max(1,resize.base)*100;resize.value=Math.round(Math.max(35,Math.min(100,resize.width+delta)));resize.el.style.width=resize.value+'%';reposition()
   });
   function finishResize(e,commit){
    if(spatialDrag?.kind==='size'&&spatialDrag.id===e.pointerId){const drag=spatialDrag;spatialDrag=null;applySpatial();if(commit&&drag.model===model&&drag.scope===WPModel.bucket(actualWidth())&&JSON.stringify(drag.value)!==JSON.stringify(drag.original))callbacks.position?.(drag.key,drag.scope,drag.value);else reposition();return}
    if(!resize||resize.id!==e.pointerId)return;const r=resize;resize=null;r.el.style.width=r.original;if(commit&&r.model===model)callbacks.resize(r.value,r.key,r.scope);else reposition()
   }
   handle.addEventListener('pointerup',e=>finishResize(e,true));handle.addEventListener('pointercancel',e=>finishResize(e,false));handle.addEventListener('lostpointercapture',e=>finishResize(e,false));
   handle.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||!canResize())return;
    const key=selection.key,el=nodes.get(key).el;if(absoluteSelected()){e.preventDefault();e.stopPropagation();const original=WPModel.offset(model,key,actualWidth()),applied=WPSpatial.apply(el,original),r=el.getBoundingClientRect(),start={...applied,width:Math.round(r.width),height:Math.round(r.height)},step=e.shiftKey?24:8;
     const dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;const next=WPSpatial.resized(el,original,start,dx,dy,1);callbacks.position?.(key,WPModel.bucket(actualWidth()),next);if(!handle.hidden)handle.focus({preventScroll:true});return}
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const w=WPModel.mediaWidth(model,key,actualWidth());callbacks.resize(Math.max(35,Math.min(100,w+(e.key==='ArrowRight'?5:-5))),key,WPModel.widthScope(model,key,actualWidth()))
   });
   frame.contentWindow.addEventListener('scroll',reposition,{passive:true});frame.contentWindow.addEventListener('resize',viewportChanged,{passive:true});doc.body.classList.toggle('wp-editing',editing)
  }
  function render(state,lang,force=false){
   if(disposed)return;clearTimeout(timer);endLibraryDrag();
   cancelSpatial();if(resize){resize.el.style.width=resize.original;resize=null}
   model=state;language=lang;const url=urlFor(model,language);
   if(!force&&doc&&url===loadedURL){apply();callbacks.ready(false);return}
   if(doc)lastScroll=frame.contentWindow.scrollY||0;
   const token=++revision;doc=null;nodes=new Map();regions=new Map();groups=new Map();draggingItem=null;toolbar=handle=selectedNode=guideX=guideY=dropPreview=null;suppressSpatialClick=false;inline=null;resize=null;loadedURL=url;callbacks.loading();
   let installed=false;frame.onload=()=>{if(token!==revision||installed)return;waitReady(frame,token,t=>t===revision&&!installed,newDoc=>{
    if(installed||token!==revision)return;installed=true;doc=newDoc;register();install();lastBucket=WPModel.bucket(actualWidth());apply();frame.contentWindow.scrollTo(0,lastScroll);updateSelection();callbacks.ready(true)
   },msg=>{if(token===revision&&!installed)callbacks.error(msg)})};
   frame.src=url;timer=setTimeout(()=>{if(token===revision&&!installed)callbacks.error('Composition preview is taking too long. Check the local server or retry an edit.')},30000)
  }
  function dispose(){cancelSpatial();disposed=true;revision++;clearTimeout(timer);observer.disconnect();endLibraryDrag();frame.onload=null;frame.remove();doc=null;nodes.clear();regions.clear();groups.clear()}
  return {render,fit,dispose,positionGeometry(key){const el=nodes.get(key)?.el;if(!el?.hasAttribute('data-wp-offset')||!el.getClientRects().length)return null;const read=k=>parseFloat(el.style.getPropertyValue(k))||0;const width=el.offsetWidth,height=el.offsetHeight,frame=el.parentElement;return {x:read('--wp-offset-x'),y:read('--wp-offset-y'),width,height,frameHeight:frame.clientHeight,maxX:Math.max(0,frame.clientWidth-width),maxY:Math.max(0,frame.clientHeight-height)}},absoluteGeometry(key){return WPSpatial.capture(nodes.get(key)?.el)},frameGeometry(key,id){const el=nodes.get(key)?.el,frame=WPSpatial.targetFrame(el,id),next=WPSpatial.capture(el,frame);if(!next)return null;return {...next,...(id==='native'?{}:{frame:id})}},beginLibraryDrag,endLibraryDrag,setViewport(v){viewport=v;fit()},setEditing(v){cancelSpatial();editing=v;if(doc)doc.body.classList.toggle('wp-editing',v);updateSelection()},select(region,key,scroll=false){if(selection.region!==region||selection.key!==key){cancelSpatial();if(resize){resize.el.style.width=resize.original;resize=null}}selection={region,key};updateSelection(scroll)},components(region){const describe=([key,n])=>({key,type:n.type,name:n.type==='art'?n.name:n.el.textContent.trim().slice(0,90)||n.name,text:n.el.textContent,visible:rectVisible(n.el),group:n.group||null,tag:n.el.tagName.toLowerCase(),href:n.el.getAttribute('href'),added:!!n.added});const result=[];for(const [id,g] of groups)if(g.region===region)for(const key of groupKeys(id))if(nodes.has(key))result.push(describe([key,nodes.get(key)]));for(const entry of nodes)if(entry[1].region===region&&!entry[1].group)result.push(describe(entry));return result},groups(region){return [...groups].filter(([,g])=>g.region===region).map(([id,g])=>({id,label:g.label,kind:g.kind,keys:groupKeys(id)}))},originalArt(key){const item=nodes.get(key);if(!item?.baseArt)return null;const el=document.createElement('div');el.className='wp-library-original';for(const child of item.baseArt)el.append(document.importNode(child,true));return el},currentText(key){return nodes.get(key)?.el.textContent??''},get width(){return actualWidth()},get ready(){return !!doc},get scale(){return viewScale}};
 }
 function libraryPreview(container,state,lang,region,width){
  const frame=document.createElement('iframe');frame.title='Preview of '+region;frame.loading='lazy';frame.setAttribute('tabindex','-1');frame.style.width=width+'px';frame.style.height='500px';frame.style.transformOrigin='top left';container.append(frame);
  function size(doc){const el=doc.querySelector('[data-region="'+region+'"]');if(!el)return;const scale=Math.min(1,container.clientWidth/width),height=Math.max(35,Math.ceil(el.getBoundingClientRect().bottom+12));frame.style.height=height+'px';frame.style.transform='scale('+scale+')';container.style.height=Math.ceil(height*scale)+'px'}
  let observer=null,measured=false,disposed=false;frame.onload=()=>waitReady(frame,1,()=>!disposed&&frame.isConnected&&!measured,doc=>{if(measured)return;measured=true;const style=doc.createElement('style');style.textContent=frameCSS;doc.head.append(style);WPFonts.apply(doc,state,lang);WPIdentity.apply(doc,state);doc.fonts.ready.then(()=>{if(!disposed)size(doc)});size(doc);let previous=container.clientWidth;observer=new ResizeObserver(()=>{if(!frame.isConnected){observer.disconnect();return}if(previous!==container.clientWidth){previous=container.clientWidth;size(doc)}});observer.observe(container)},()=>{container.textContent='Preview unavailable'});
  frame.src=urlFor(state,lang,region);
  return ()=>{disposed=true;observer?.disconnect();frame.onload=null;frame.remove()}
 }
 return {create,urlFor,artNode,artNames,libraryPreview};
})();