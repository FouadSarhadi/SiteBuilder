"use strict";
// Effects are sparse overrides. Missing fields inherit the material.
const WPDetails=(()=>{
 const ranges={opacity:[0,100],alpha:[0,100],blur:[0,24],backdrop:[0,40],glass:[0,40],
  border:[0,24],shadow:[0,100],x:[-100,100],y:[-100,100],softness:[0,120],spread:[-40,60],
  glow:[0,100],halo:[0,120],light:[0,360],shine:[0,100]};
 const colors=["edge","ink","neon"];
 const lines=["solid","dashed","dotted","double"];
 function valid(f){
  if(f===null)return true;
  return !!f&&Object.getPrototypeOf(f)===Object.prototype&&Object.entries(f).every(([k,v])=>{
   if(Object.hasOwn(ranges,k))return Number.isInteger(v)&&v>=ranges[k][0]&&v<=ranges[k][1];
   if(colors.includes(k))return typeof v==="string"&&/^#[a-f0-9]{6}$/i.test(v);
   if(k==="line")return lines.includes(v);
   if(k==="inset")return typeof v==="boolean";
   if(k==="sides"||k==="corners")return Array.isArray(v)&&v.length===4&&v.every(x=>k==="sides"?typeof x==="boolean":Number.isInteger(x)&&x>=0&&x<=9999);
   return false
  })
 }
 // One small reusable displacement texture. Moving the surface needs no JS.
 let texture;
 function map(){
  if(texture)return texture;
  const canvas=document.createElement("canvas"),size=128;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d"),pixels=ctx.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=(x+.5)/64-1,v=(y+.5)/64-1,i=4*(y*size+x);
   const bend=t=>Math.sign(t)*Math.pow(Math.abs(t),9)*Math.sqrt(1-Math.abs(t))*5;
   pixels.data.set([128-124*bend(u),128-124*bend(v),128,255],i)
  }
  ctx.putImageData(pixels,0,0);texture=canvas.toDataURL();return texture
 }
 function filters(ids){
  if(!ids.size)return "";
  return '<svg aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none"><defs>'+[...ids].map(i=>
   '<filter id="wp-lens-'+i+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="'+map()+'" preserveAspectRatio="none" result="rim"/><feDisplacementMap in="SourceGraphic" in2="rim" scale="'+i+'" xChannelSelector="R" yChannelSelector="G"/></filter>').join("")+'</defs></svg>'
 }
 const tint=(color,p)=>color+Math.round(p*2.55).toString(16).padStart(2,"0");
 function paint(s,style,ids){
  const f=s.effects;if(!f)return;
  const set=(k,v)=>style.push(k+":"+v);
  if(f.opacity!=null)set("opacity",f.opacity/100);
  if(f.blur!=null)set("filter",f.blur?"blur("+f.blur+"px)":"none");
  if(f.alpha!=null||f.glass||f.backdrop)set("background-color",tint(s.fill||"#ffffff",f.alpha??(f.glass?24:52)));
  if(f.glass||f.backdrop!=null){
   const blur="blur("+(f.backdrop??1)+"px)";
   set("-webkit-backdrop-filter",blur);set("backdrop-filter",blur);
   if(f.glass){ids.add(f.glass);set("backdrop-filter",blur+" url(#wp-lens-"+f.glass+")")}
  }
  if(f.border!=null){
   set("border",f.border+"px "+(f.line||"solid")+" "+(f.edge||s.color));
   if(f.sides)set("border-width",f.sides.map(b=>b?f.border+"px":"0").join(" "))
  }
  if(f.corners)set("border-radius",f.corners.map(x=>x+"px").join(" "));
  const shadows=[];
  if(f.shadow)shadows.push((f.inset?"inset ":"")+[f.x??0,f.y??8,f.softness??24,f.spread??0].join("px ")+"px "+tint(f.ink||"#101828",f.shadow));
  if(f.glow)shadows.push("0 0 "+(f.halo??24)+"px "+tint(f.neon||"#6366f1",f.glow));
  const shine=f.shine??(f.glass?60:0);
  if(shine){
   const a=(f.light??315)*Math.PI/180;
   shadows.push("inset "+(-2*Math.sin(a)).toFixed(2)+"px "+(2*Math.cos(a)).toFixed(2)+"px 2px "+tint("#ffffff",shine))
  }
  if(f.shadow==null){
   const prior=style.slice().reverse().find(v=>v.startsWith("box-shadow:"));
   if(prior)shadows.push(prior.slice(11))
  }
  if(shadows.length||f.shadow!=null)set("box-shadow",shadows.join(",")||"none")
 }
 const fields=["css","attributes","html","js"];
 function check(code,editing=false){
  if(!code||Object.getPrototypeOf(code)!==Object.prototype||Object.keys(code).length!==4||
   fields.some(k=>typeof code[k]!=="string"||code[k].length>16000))throw Error("Use up to 16,000 characters per code field.");
  for(const line of code.attributes.split("\n").filter(s=>s.trim())){
   if(!/^(title|aria-label|data-custom-[a-z][a-z0-9-]*)=[^\r\n]+$/.test(line))throw Error("Use title, aria-label or data-custom-name=value, one per line.")
  }
  for(const line of code.css.split(";").map(s=>s.trim()).filter(Boolean)){
   if(!/^[a-z][a-z-]*\s*:\s*[-a-zA-Z0-9#.,% ()/+]+$/.test(line)||/url\s*\(|image-set\s*\(/i.test(line))throw Error("Use plain CSS declarations without selectors, URLs or quotes.");
   const [name,value]=line.split(":");
   if(editing&&!CSS.supports(name.trim(),value.trim()))throw Error("Unsupported CSS declaration: "+name)
  }
 }
 function attributes(c,escape){
  return c.attributes.split("\n").filter(s=>s.trim()).map(s=>{
   const i=s.indexOf("=");return " "+s.slice(0,i)+'="'+escape(s.slice(i+1))+'"'
  }).join("")
 }
 function widget(c,name,nonce,escape,testing=false){
  if(!c.html&&!c.js)return "";
  const policy="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; base-uri 'none'; form-action 'none'";
  const report=testing?'<script nonce="'+nonce+'">addEventListener("error",e=>{const error=document.createElement("pre");error.textContent=e.message;document.body.prepend(error)})</script>':"";
  const body='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><style>body{margin:0;font:16px system-ui}</style><body>'+report+c.html+
   (c.js?'<script nonce="'+nonce+'">'+c.js.replace(/<\/script/gi,"<\\/script")+'</script>':"");
  return '<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="'+escape(name)+' widget" style="border:0;width:100%;height:180px" srcdoc="'+escape(body)+'"></iframe>'
 }
 const canEmbed=n=>["page","section","group","card","box","navbar","gallery","slide","tabpanel"].includes(n.kind);
 return {canEmbed,ranges,lines,valid,paint,filters,fields,check,attributes,widget}
})();
