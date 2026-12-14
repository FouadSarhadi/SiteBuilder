'use strict';
// A single accessible notice follows the most recently opened modal.
// Manual popover uses the top layer; the dialog-local fixed fallback also
// keeps notices inside the active modal's non-inert subtree.
const WPNotice=(()=>{
 function init(node){
  let stack=[],timer,visible=false;
  const isPopover=()=>typeof node.showPopover==='function'&&node.hasAttribute('popover')&&node.matches(':popover-open');
  const sync=()=>{
   stack=stack.filter(d=>d.open&&d.isConnected);
   const current=stack.at(-1)||document.activeElement?.closest('dialog[open]')||[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
   if(node.parentElement!==current){
    if(isPopover())node.hidePopover();
    current.append(node)
   }
   if(visible&&node.hasAttribute('popover')&&!isPopover()){
    try{node.showPopover()}catch{node.removeAttribute('popover')}
   }
  };
  if(typeof node.showPopover==='function')node.setAttribute('popover','manual');
  const observer=new MutationObserver(records=>{
   for(const r of records){const d=r.target;if(d.tagName!=='DIALOG')continue;stack=stack.filter(x=>x!==d);if(d.open)stack.push(d)}
   sync()
  });
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  function clear(){visible=false;clearTimeout(timer);if(isPopover())node.hidePopover();node.hidden=true;node.textContent='';sync()}
  function show(message,duration=3200){
   clearTimeout(timer);visible=true;node.hidden=false;sync();node.textContent=String(message);timer=setTimeout(clear,duration)
  }
  return {show,clear}
 }
 return {init};
})();