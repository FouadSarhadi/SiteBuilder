'use strict';
// Consume the canonical palette and style resolver; save bounded, offline-safe values in the scene.
const WPBuilderDesign=(()=>{
 let catalog=null;
 async function load(){
  const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error("Design catalogue unavailable");return r.json()};
  const [config,research]=await Promise.all([json("../foundations/styles/recipes.json"),json("../foundations/style-research.json")]);
  if(!Array.isArray(PRESETS)||!config.recipes.length||!research.shapeProfiles.length)throw Error("Design catalogue incomplete");
  catalog={palettes:PRESETS,recipes:config.recipes.map(r=>({...r,name:research.styles.find(s=>s.id===r.id)?.name||r.id})),shapes:research.shapeProfiles};
  return catalog
 }
 const byPalette=id=>catalog.palettes.find(p=>p.id===id);
 function colorsFrom(p,theme,role,mode="full",tone="balanced"){
  const t=tokens(p,theme,mode,tone);
  const pair={background:["--bg","--fg"],surface:["--surface","--fg"],accent:["--accent","--on-accent"],tint:["--tint","--fg"]}[role];
  if(!pair)throw Error("Unknown color role");
  return {fill:t[pair[0]],color:adapt(t[pair[1]],t[pair[0]],4.5)}
 }
 function colors(id,theme,role){const p=byPalette(id);if(!p)throw Error("Unknown palette");return colorsFrom(p,theme,role)}
 function material(id,palette,theme,kind,transparency="opaque"){
  const r=catalog.recipes.find(x=>x.id===id),profile=catalog.shapes.find(x=>x.id===r?.shape);if(!r||!profile||!byPalette(palette))throw Error("Unknown style recipe");
  const v=StyleEngine.resolve({...r,palette,theme,mode:"full",tone:"balanced",transparency,radii:{}},profile,{backdrop:true,squircle:true,bevel:true,reducedTransparency:false,forcedColors:false});
  const t=v.vars,role=kind==="button"||kind==="link"?"control":"card",surface=r.surface;
  const opacity=v.transparent?(surface==="acrylic"?90:surface==="liquid"?84:82):100;
  const fill=kind==="button"?t["--style-action"]:t["--style-solid"],color=adapt(kind==="button"?t["--style-on-action"]:t["--style-text"],fill,4.5);
  return {recipe:"plain",fill,color,radius:v.rad[role],material:{id:r.id,palette,theme,surface,border:r.border,elevation:r.elevation,edge:t["--style-decor-edge"],shade:mix(t["--style-bg"],"#000000",theme==="dark"?.48:.18),light:mix(t["--style-bg"],"#FFFFFF",theme==="dark"?.13:.8),blur:parseInt(t["--style-blur"],10),opacity:kind==="button"?100:opacity,corner:v.corner}}
 }
 function projectFrom(p,theme,mode="full",tone="balanced"){return {palette:p.id,theme,mode,tone,roles:Object.fromEntries(["background","surface","accent","tint"].map(role=>[role,colorsFrom(p,theme,role,mode,tone)]))}}
 function project(id,theme,mode="full",tone="balanced"){const p=byPalette(id);if(!p)throw Error("Unknown palette");return projectFrom(p,theme,mode,tone)}
 return {load,colors,colorsFrom,material,project,projectFrom,get catalog(){return catalog}}
})();