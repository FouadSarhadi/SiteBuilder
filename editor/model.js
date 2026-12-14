'use strict';
const WPModel=(()=>{
  const KEY='web-palette-editor-v1';
  const clone=x=>JSON.parse(JSON.stringify(x));
  const artIds=['original','geometry','dashboard','diagram','photo'];
  function create(catalog,styleDefaults){
    return {schema:1,variants:clone(catalog.presets[0].choices),order:catalog.sections.filter(s=>!['header','footer'].includes(s.id)).map(s=>s.id),removed:[],design:{...styleDefaults},text:{en:{},fa:{}},components:{},photo:null};
  }
  function sanitize(raw,base,catalog,options){
    const s=clone(base);if(!raw||raw.schema!==1)return s;
    for(const region of catalog.sections)if(region.variants.some(v=>v.id===raw.variants?.[region.id]))s.variants[region.id]=raw.variants[region.id];
    if(Array.isArray(raw.order)&&raw.order.length===s.order.length&&new Set(raw.order).size===s.order.length&&raw.order.every(id=>s.order.includes(id)))s.order=[...raw.order];
    if(Array.isArray(raw.removed))s.removed=[...new Set(raw.removed.filter(id=>s.order.includes(id)))];
    for(const [key,items] of Object.entries(options))if(items.some(([v])=>v===raw.design?.[key]))s.design[key]=raw.design[key];
    for(const lang of ['en','fa'])for(const [key,value] of Object.entries(raw.text?.[lang]||{}))if(/^[a-z]+:[A-Za-z0-9]+$/.test(key)&&typeof value==='string'&&value.length<=1500)s.text[lang][key]=value;
    for(const [key,value] of Object.entries(raw.components||{})){
      if(!/^[a-z]+:[A-Za-z0-9]+$/.test(key)||!value||typeof value!=='object')continue;
      const out={};if(value.removed===true)out.removed=true;
      if(key==='home:art'){if(artIds.includes(value.asset))out.asset=value.asset;if(Number.isFinite(value.width))out.width=Math.max(35,Math.min(100,value.width));}
      s.components[key]=out;
    }
    if(typeof raw.photo==='string'&&raw.photo.length<=350000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.photo))s.photo=raw.photo;
    if(!s.photo&&s.components['home:art']?.asset==='photo')delete s.components['home:art'].asset;
    return s;
  }
  function load(base,catalog,options){try{return sanitize(JSON.parse(localStorage.getItem(KEY)),base,catalog,options)}catch{return clone(base)}}
  function persist(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
  function move(s,from,to,after=false){if(from===to||!s.order.includes(from)||!s.order.includes(to))return;const order=s.order.filter(id=>id!==from);order.splice(order.indexOf(to)+(after?1:0),0,from);s.order=order}
  function component(s,key){return s.components[key]||(s.components[key]={})}
  function history(initial,onChange){
    let current=clone(initial),undo=[],redo=[];
    return {get state(){return current},get canUndo(){return undo.length>0},get canRedo(){return redo.length>0},
      change(label,edit,reload=false){const next=clone(current);edit(next);if(JSON.stringify(next)===JSON.stringify(current))return false;undo.push({state:current,label,reload});if(undo.length>60)undo.shift();redo=[];current=next;onChange(label,reload);return true},
      undo(){if(!undo.length)return;const last=undo.pop();redo.push({state:current,label:last.label,reload:last.reload});current=last.state;onChange('Undid '+last.label,last.reload)},
      redo(){if(!redo.length)return;const next=redo.pop();undo.push({state:current,label:next.label,reload:next.reload});current=next.state;onChange('Redid '+next.label,next.reload)}
    }
  }
  return {create,sanitize,load,persist,move,component,history,clone,artIds};
})();