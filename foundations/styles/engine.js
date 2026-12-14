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
    const t=tokens(PRESETS.find(p=>p.id===input.palette),theme,mode);
    const bg=t['--bg'],fg=t['--fg'],panel=t['--surface'];
    const tonal=v23SafeTint(panel,t['--brand'],.18,fg);
    const backA=v23SafeTint(bg,t['--brand'],.28,fg),backB=v23SafeTint(bg,t['--support'],.32,fg);
    const glass=input.surface==='glass'||input.surface==='acrylic';
    // Bound the backdrop to two safe tonal endpoints; both the fallback and
    // every interpolated backdrop color must remain readable. Do not put
    // this treatment over arbitrary artwork without separate contrast review.
    const opacity=input.surface==='acrylic'?.90:.82;
    const transparent=glass&&flags.backdrop&&input.transparency!=='opaque'&&!flags.reducedTransparency&&!flags.forcedColors;
    const solid=input.surface==='tonal'?tonal:input.surface==='soft'?v23SafeTint(panel,t['--support'],.09,fg):input.surface==='editorial'?bg:panel;
    const endpoints=transparent?[mix(backA,panel,opacity),mix(backB,panel,opacity),panel]:[solid];
    const text=against(fg,[...endpoints,bg],7);
    const sub=against(t['--muted'],[...endpoints,bg],4.5);
    const edge=against(t['--strong-line'],[...endpoints,bg],3);
    const action=t['--accent'],onAction=adapt(t['--on-accent'],action,4.5);
    const shadow=input.elevation==='hard'?'4px 4px 0 '+edge:input.elevation==='soft'?'0 8px 22px '+(theme==='dark'?'#00000060':'#00000018'):'none';
    const rad=shapes(profile,input.radii);
    const vars={...t,'--style-bg':bg,'--style-text':text,'--style-sub':sub,'--style-edge':edge,'--style-solid':solid,'--style-fill':transparent?'rgba('+rgb(panel).join(',')+','+opacity+')':solid,'--style-back-a':backA,'--style-back-b':backB,'--style-action':action,'--style-on-action':onAction,'--style-shadow':shadow,'--style-border':input.border==='bold'?'3px':'1px','--style-decor-edge':input.border==='quiet'?t['--line']:edge,'--style-gap':input.rhythm==='compact'?'12px':input.rhythm==='exhibition'?'28px':'18px','--style-pad':input.rhythm==='compact'?'14px':input.rhythm==='exhibition'?'28px':'20px'};
    for(const [key,value] of Object.entries(rad))vars['--radius-'+key]=value+'px';
    const pairs=[{name:'Text / backdrop',r:ratio(text,bg)},{name:'Muted / backdrop',r:ratio(sub,bg)},{name:'Primary action',r:ratio(onAction,action)},...endpoints.flatMap((c,i)=>[{name:'Text / surface '+(i+1),r:ratio(text,c)},{name:'Muted / surface '+(i+1),r:ratio(sub,c)},{name:'Control edge / surface '+(i+1),r:ratio(edge,c),target:3}])];
    return {vars,rad,pairs,transparent,glass,corner:profile.id==='continuous'&&flags.squircle?'squircle':profile.id==='chamfer'&&flags.bevel?'bevel':'round'};
  }
  return {components,shapes,resolve};
})();
