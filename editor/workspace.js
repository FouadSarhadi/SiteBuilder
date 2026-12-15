'use strict';
// Workspace chrome preferences are separate from design snapshots and history.
const WPWorkspace=(()=>{
 const KEY='web-palette-workspace-ui-v1',defaults=()=>({left:264,right:300,showLeft:true,showRight:true});
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function clean(raw){const d=defaults();for(const k of ['left','right'])if(Number.isFinite(raw?.[k]))d[k]=clamp(Math.round(raw[k]),k==='left'?208:240,k==='left'?420:440);for(const k of ['showLeft','showRight'])if(typeof raw?.[k]==='boolean')d[k]=raw[k];return d}
 function init(){
  const $=id=>document.getElementById(id),layout=$('editor-layout'),mq=matchMedia('(max-width: 850px)');
  let prefs=defaults(),mobile='canvas',drag=null,temporary=null;
  try{prefs=clean(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}};
  function render(){
   const p=temporary||prefs,small=mq.matches,w=layout.clientWidth||innerWidth;
   let left=p.left,right=p.right;
   const available=Math.max(0,w-330-16),total=(p.showLeft?left:0)+(p.showRight?right:0);
   if(!small&&total>available){if(p.showLeft)left=Math.max(208,Math.floor(left*available/total));if(p.showRight)right=Math.max(240,Math.floor(right*available/total))}
   layout.style.setProperty('--workspace-left',left+'px');layout.style.setProperty('--workspace-right',right+'px');
   layout.dataset.left=String(p.showLeft);layout.dataset.right=String(p.showRight);layout.dataset.mobile=mobile;
   for(const [side,name] of [['left','Left'],['right','Right']]){
    const b=$('toggle-'+side),open=small?mobile===side:p['show'+name];b.setAttribute('aria-pressed',String(open));b.title=(open?'Hide ':'Show ')+(side==='left'?'navigation':'inspector');
    const grip=$('resize-'+side);grip.setAttribute('aria-valuenow',String(side==='left'?left:right));grip.setAttribute('aria-valuetext',(side==='left'?left:right)+' pixels')
   }
   $('workspace-canvas').setAttribute('aria-pressed',String(small?mobile==='canvas':!p.showLeft&&!p.showRight));
  }
  function show(side){
   if(mq.matches){mobile=side;render();return}
   const p=temporary||prefs;
   if(side==='canvas'){p.showLeft=false;p.showRight=false}
   else p[side==='left'?'showLeft':'showRight']=true;
   render();if(!temporary)save()
  }
  function navigateMobile(side,focus=false){
   if(!mq.matches||document.body.classList.contains('presenting'))return;
   mobile=side;render();
   const target=$(side==='canvas'?'mobile-inspect':side==='left'?'navigation-return':'inspector-return');
   target?.scrollIntoView({block:'nearest',behavior:'instant'});if(focus)target?.focus({preventScroll:true});
  }
  $('mobile-inspect').onclick=()=>navigateMobile('right',true);
  $('navigation-return').onclick=$('inspector-return').onclick=()=>navigateMobile('canvas',true);
  function toggle(side){
   if(mq.matches){navigateMobile(mobile===side?'canvas':side);return}
   const p=temporary||prefs,key=side==='left'?'showLeft':'showRight';
   p[key]=!p[key];render();if(!temporary)save()
  }
  for(const side of ['left','right']){
   $('toggle-'+side).onclick=()=>toggle(side);
   const grip=$('resize-'+side),direction=side==='left'?1:-1,min=side==='left'?208:240,max=side==='left'?420:440;
   function resize(value){(temporary||prefs)[side]=clamp(Math.round(value),min,max);render()}
   grip.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||mq.matches)return;drag={side,id:e.pointerId,x:e.clientX,width:Number(grip.getAttribute('aria-valuenow'))};grip.setPointerCapture(e.pointerId);document.body.classList.add('workspace-resizing');e.preventDefault()});
   grip.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&drag.side===side)resize(drag.width+(e.clientX-drag.x)*direction)});
   function end(e){if(drag?.id!==e.pointerId||drag.side!==side)return;drag=null;document.body.classList.remove('workspace-resizing');if(!temporary)save()}
   for(const event of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(event,end);
   grip.addEventListener('keydown',e=>{let next=Number(grip.getAttribute('aria-valuenow'));if(e.key==='Home')next=defaults()[side];else if(e.key==='End')next=max;else if(e.key==='ArrowLeft'||e.key==='ArrowRight')next+=(e.key==='ArrowRight'?1:-1)*direction*(e.shiftKey?40:12);else return;e.preventDefault();e.stopPropagation();resize(next);if(!temporary)save()})
  }
  $('workspace-canvas').onclick=()=>{if(mq.matches){navigateMobile('canvas')}else{const p=temporary||prefs;if(p.showLeft||p.showRight){p.showLeft=false;p.showRight=false}else{p.showLeft=true;p.showRight=true}render();if(!temporary)save()}};
  $('workspace-reset').onclick=()=>{if(temporary)temporary=defaults();else prefs=defaults();mobile='canvas';render();if(!temporary)save()};
  const overflow=$('mobile-overflow'),more=$('mobile-more');
  function setMore(open,restore=false){overflow.dataset.open=String(open);more.setAttribute('aria-expanded',String(open));if(!open&&restore&&mq.matches)more.focus({preventScroll:true})}
  more.onclick=()=>setMore(overflow.dataset.open!=='true');
  document.addEventListener('click',e=>{if(mq.matches&&overflow.dataset.open==='true'&&!overflow.contains(e.target)&&!document.querySelector('dialog[open]'))setMore(false,overflow.contains(document.activeElement))});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mq.matches&&overflow.dataset.open==='true'&&!document.querySelector('dialog[open]')){e.preventDefault();setMore(false,true)}});
  const sync=()=>{if(!mq.matches)setMore(false);render()};mq.addEventListener('change',sync);window.addEventListener('resize',sync);
  // Guide temporarily reveals targets and restores the operator's chrome.
  function beginGuide(){if(temporary)return;temporary={...prefs};temporary.showLeft=true;temporary.showRight=true;return mobile}
  function endGuide(previous){temporary=null;mobile=previous||'canvas';render()}
  render();return {show,render,beginGuide,endGuide}
 }
 return {init,clean}
})();