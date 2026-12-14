/* Review-only style resolver. Uses production color math and token roles.
   No DOM, storage, layout or font side effects; consumes explicit inputs. */
'use strict';
let theme='light',mode='full',v14Tone='balanced';
const StyleEngine=(()=>{
  const components=['control','field','card','dialog','chip','media','icon'];
  function shapes(profile,overrides={}){
    const base={...profile.radiiPx,chip:Math.min(profile.radiiPx.control,9999),media:profile.radiiPx.card,icon:Math.min(profile.radiiPx.field,24)};
    for(const key of components){const value=overrides[key];if(value!==undefined&&value!==null&&value!==''&&Number.isInteger(Number(value))&&(Number(value)>=0&&Number(value)<=64||Number(value)===9999))base[key]=Number(value)}
    return base;
  }
  function resolve(input,profile,flags){
    theme=input.theme;mode=input.mode;v14Tone=input.tone;
    const override=input.paletteOverride;
    const palette=override&&Array.isArray(override.colors)&&override.colors.length===5&&override.colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))?override:PRESETS.find(p=>p.id===input.palette);
    const t=tokens(palette||PRESETS[0],theme,mode);
    const bg=t['--bg'],fg=t['--fg'],panel=t['--surface'];
    const tonal=v23SafeTint(panel,t['--brand'],.18,fg);
    // Different material families need different staging, not a compulsory
    // saturated frame. Presence affects the backdrop without changing palette.
    const density=input.tone==='quiet'?.42:input.tone==='bold'?1.28:1;
    const intensity={flat:0,editorial:0,relief:0,soft:.07,tonal:.20,glass:.28,acrylic:.13,liquid:.36,clay:.17,tactile:.06}[input.surface]??0;
    const backA=v23SafeTint(bg,t['--brand'],intensity*density,fg),backB=v23SafeTint(bg,t['--support'],intensity*density,fg);
    const glass=['glass','acrylic','liquid'].includes(input.surface);
    // Bound the backdrop to two safe tonal endpoints; both the fallback and
    // every interpolated backdrop color must remain readable. Do not put
    // this treatment over arbitrary artwork without separate contrast review.
    const opacity=input.surface==='acrylic'?.90:input.surface==='liquid'?.84:.82;
    const transparent=glass&&flags.backdrop&&input.transparency!=='opaque'&&!flags.reducedTransparency&&!flags.forcedColors;
    const solid=input.surface==='tonal'?tonal:input.surface==='soft'?v23SafeTint(panel,t['--support'],.09,fg):input.surface==='editorial'||input.surface==='relief'?bg:input.surface==='clay'?v23SafeTint(panel,t['--brand'],.22,fg):input.surface==='tactile'?v23SafeTint(panel,t['--support'],.12,fg):panel;
    // Limit decorative shading to same-hue-safe surfaces. Optical highlights
    // remain on the rim; the actual text-bearing surface is bounded.
    const reliefHi=v23SafeTint(solid,'#FFFFFF',.11,fg),reliefLo=v23SafeTint(solid,'#000000',.09,fg);
    const textured=['clay','tactile'].includes(input.surface);
    const endpoints=transparent?[mix(backA,panel,opacity),mix(backB,panel,opacity),panel]:textured?[solid,reliefHi,reliefLo]:[solid];
    if(input.surface==='relief')endpoints.push(bg);
    const text=against(fg,[...endpoints,bg,backA,backB],7);
    const sub=against(t['--muted'],[...endpoints,bg,backA,backB],4.5);
    const edge=against(t['--strong-line'],[...endpoints,bg,backA,backB],3);
    const action=t['--accent'],onAction=adapt(t['--on-accent'],action,4.5);
    const shade=mix(bg,'#000000',theme==='dark'?.48:.18),light=mix(bg,'#FFFFFF',theme==='dark'?.13:.8);
    const raised='6px 6px 13px '+shade+', -6px -6px 13px '+light;
    const inset='inset 3px 3px 7px '+shade+', inset -3px -3px 7px '+light;
    const shadow=input.elevation==='hard'?'4px 4px 0 '+edge:input.elevation==='soft'?'0 8px 22px '+(theme==='dark'?'#00000060':'#00000018'):input.elevation==='relief'?raised:'none';
    const rad=shapes(profile,input.radii);
    const vars={...t,'--style-bg':bg,'--style-text':text,'--style-sub':sub,'--style-edge':edge,'--style-solid':solid,'--style-fill':transparent?'rgba('+rgb(panel).join(',')+','+opacity+')':solid,'--style-back-a':backA,'--style-back-b':backB,'--style-action':action,'--style-on-action':onAction,'--style-shadow':shadow,'--style-inset':inset,'--style-relief-hi':reliefHi,'--style-relief-lo':reliefLo,'--style-blur':input.surface==='liquid'?'8px':input.surface==='acrylic'?'20px':'14px','--style-border':input.border==='bold'?'3px':'1px','--style-decor-edge':input.border==='quiet'?t['--line']:edge,'--style-gap':input.rhythm==='compact'?'12px':input.rhythm==='exhibition'?'28px':'18px','--style-pad':input.rhythm==='compact'?'14px':input.rhythm==='exhibition'?'28px':'20px'};
    for(const [key,value] of Object.entries(rad))vars['--radius-'+key]=value+'px';
    const pairs=[{name:'Text / backdrop',r:ratio(text,bg)},{name:'Muted / backdrop',r:ratio(sub,bg)},{name:'Primary action',r:ratio(onAction,action)},{name:'Text / stage A',r:ratio(text,backA)},{name:'Text / stage B',r:ratio(text,backB)},{name:'Muted / stage A',r:ratio(sub,backA)},{name:'Muted / stage B',r:ratio(sub,backB)},...endpoints.flatMap((c,i)=>[{name:'Text / surface '+(i+1),r:ratio(text,c)},{name:'Muted / surface '+(i+1),r:ratio(sub,c)},{name:'Control edge / surface '+(i+1),r:ratio(edge,c),target:3}])];
    return {vars,rad,pairs,transparent,glass,texture:textured,corner:profile.id==='continuous'&&flags.squircle?'squircle':profile.id==='chamfer'&&flags.bevel?'bevel':'round'};
  }
  return {components,shapes,resolve};
})();
