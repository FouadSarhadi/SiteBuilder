;(()=>{
 const qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const chips='<div class="v17-chips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
 const label=(s,n)=>`<span class="v17-evidence-label"><span>${s}</span><span>${n}</span></span>`;
 const evidence=(cls,items)=>{let p=document.querySelector('#work .'+cls);let e=document.createElement('div');e.className='v17-evidence';e.dir='ltr';e.setAttribute('aria-label','Illustrative brand design specimen');e.innerHTML=items.map(([a,b,c])=>`<div>${label(a,b)}${c}</div>`).join('');p.append(e)};
 const forma=document.querySelector('#work .project-forma .project-art');
 const poster=document.createElement('div');poster.className='v17-forma-print';poster.setAttribute('aria-hidden','true');poster.innerHTML='<div class="v17-print-head"><b>forma<i>.</i></b><small>COLLECTION 01<br>OBJECTS FOR LIVING</small></div><div class="v17-print-visual"><canvas class="v10-chair" width="520" height="440"></canvas></div><div class="v17-print-foot"><strong>Living with<br><em>intention.</em></strong><span>THE LOUNGE SERIES / F—01</span></div>';forma.append(poster);
 const chairStudy=v10Studies.find(study=>study.name==='chair');if(chairStudy){chairStudy.targets.push(poster.querySelector('canvas'));chairStudy.key='';v10Draw(chairStudy)}
 evidence('project-forma',[['Wordmark','01','<div class="v17-word-spec">forma<i>.</i></div>'],['Type specimen','02','<div class="v17-type-spec">Quiet <em>form.</em></div>'],['Material colors','03',chips]]);
 const orbit=document.querySelector('#work .project-orbit .project-art');let foot=document.createElement('div');foot.className='v17-orbit-foot';foot.setAttribute('aria-hidden','true');foot.innerHTML='<span>ORBIT / PRODUCT SYSTEM 02</span><span>1440 PX / DATA INTERFACE</span>';orbit.append(foot);
 evidence('project-orbit',[['Product identity','01','<div class="v17-word-spec">◉ orbit<i>.</i></div>'],['Metric specimen','02','<div class="v17-orbit-signal">24.8k<svg viewBox="0 0 74 30" fill="none" aria-hidden="true"><path d="M1 26 12 20 21 24 31 12 42 17 53 5 64 10 73 1" stroke="currentColor" stroke-width="2"/><path d="M1 29H73" stroke="currentColor" opacity=".3"/></svg></div>'],['Interface colors','03',chips]]);
 const aperture=document.querySelector('#work .project-aperture .project-art');const grid=document.createElement('div');grid.className='v17-architect-grid';grid.setAttribute('aria-hidden','true');aperture.prepend(grid);
 const plan='<svg class="v17-blueprint" viewBox="0 0 240 45" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1"><path d="M5 38H235M25 35V9H214V35M18 9H220V5H18ZM40 35V13H105V35M110 35V13H200V35M120 13V35M130 13V35M140 13V35M150 13V35M160 13V35M170 13V35M180 13V35M190 13V35M5 5V38M235 5V38M5 2H235"/><path d="M3 4 7 0M233 4 237 0M3 40 7 36M233 40 237 36"/><path d="M40 40H200" stroke-dasharray="3 4" opacity=".5"/></g></svg>';
 evidence('project-aperture',[['Atelier identity','01','<div class="v17-word-spec" style="font-size:clamp(21px,2.8vw,38px);letter-spacing:-.07em">APERTURE<i>®</i></div>'],['Elevation study','02',plan],['Surface colors','03',chips]]);
 const c=document.querySelector('#contact .cta-copy')||document.querySelector('#contact .cta > div:first-child');if(c){const r=document.createElement('div');r.className='v17-contact-rule';r.setAttribute('aria-hidden','true');r.innerHTML='<span>INDEPENDENT STUDIO<br>DESIGN / SEARCH / STRATEGY</span><b>↗</b>';c.append(r)}
 // Bounded scroll-linked composition: never hide text or intercept scrolling.
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let queued=false;const drifting=qa('#work .project-forma .project-art,#studio .manifesto-inner');
 function frame(){queued=false;const H=innerHeight;for(const e of drifting){if(mq.matches){e.style.removeProperty('--v17-drift');continue}const r=e.getBoundingClientRect();if(r.bottom<0||r.top>H)continue;const n=Math.max(-1,Math.min(1,(r.top+r.height/2-H/2)/(H/2+r.height/2)));e.style.setProperty('--v17-drift',`${Math.round(n*12)}px`)}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(frame)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});mq.addEventListener('change',schedule);schedule();
 // Existing material renderer paints the new canvas with the active palette.
 if(typeof refresh==='function')refresh();
})();
