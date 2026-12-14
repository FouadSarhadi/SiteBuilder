;(()=>{
 const home=document.querySelector('#home'), visual=home.querySelector('.hero-visual');
 home.querySelector('.edition-line span:last-child').textContent='VOL. 20 — DIFFRACTION';
 visual.setAttribute('aria-label','A three-dimensional optical aperture constructed from thirteen curved ceramic plates, with independent palette-responsive materials.');
 const top=visual.querySelector('.v9-art-top');top.innerHTML='<span>OBJECTS OF INTENT</span><span>NO. 020 / DIFFRACTION</span>';
 const foot=visual.querySelector('.v9-art-foot');foot.querySelector('b').textContent='Diffraction / 20';foot.querySelector('small').textContent='13 PLATES / 3 MATERIALS';foot.querySelector('.v9-art-number').textContent='20';
 const grid=document.createElementNS('http://www.w3.org/2000/svg','svg');grid.setAttribute('class','v20-optical-grid');grid.setAttribute('viewBox','0 0 600 500');grid.setAttribute('preserveAspectRatio','none');grid.setAttribute('aria-hidden','true');grid.innerHTML=`<defs><pattern id="v20grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="currentColor" stroke-width=".45" opacity=".55"/></pattern></defs><rect x="12" y="12" width="576" height="476" fill="url(#v20grid)" opacity=".55"/><g fill="none" stroke="currentColor" stroke-width=".8"><path d="M12 38V12H38M562 12H588V38M12 462V488H38M562 488H588V462"/><path d="M300 12V488M12 250H588" stroke-dasharray="3 7"/><ellipse cx="300" cy="250" rx="218" ry="186" stroke-dasharray="2 7"/></g>`;visual.prepend(grid);
 const spec=document.createElement('div');spec.className='v20-spec-index';spec.dir='ltr';spec.setAttribute('aria-hidden','true');spec.innerHTML='<span>FORM STUDY / 020</span><b>APERTURE SERIES</b><span>LIGHT AS STRUCTURE</span>';visual.append(spec);
 const makeMotif=(cls)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class',cls);s.setAttribute('viewBox','0 0 650 240');s.setAttribute('preserveAspectRatio','xMidYMid slice');s.setAttribute('aria-hidden','true');s.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1.15">'+Array.from({length:13},(_,i)=>{const x=115+i*31, y=19+Math.sin(i/12*Math.PI)*-34;return `<rect x="${x}" y="${y}" width="200" height="250" rx="${34+i*.65}" transform="skewY(-7)"/><ellipse cx="${x+100}" cy="${y+132}" rx="${47+Math.sin(i/12*Math.PI)*13}" ry="${55+Math.sin(i/12*Math.PI)*14}" transform="skewY(-7)"/>`}).join('')+'</g>';return s;};
 document.querySelector('.v12-interlude')?.append(makeMotif('v20-diffraction-band'));
 // The contact section already contains the project brief and next steps.
 // Do not mount another decorative optical motif behind its content.
 Object.assign(en,{hero1:'Be seen.',hero2:'Be chosen.',heroDesc:'Search, design and technology, thoughtfully connected. We create digital experiences that earn attention and turn it into lasting value.'});
 Object.assign(fa,{hero1:'دیده شوید.',hero2:'انتخاب شوید.',heroDesc:'جست‌وجو، طراحی و فناوری در کنار هم. تجربه‌های دیجیتالی می‌سازیم که توجه مخاطب را جلب می‌کنند و به ارزشی ماندگار تبدیل می‌شوند.'});
 registerAfter('v14ApplyIdentity','diffraction-title',()=>{document.title=v14Name()+' — Palette Studio v20 | Diffraction'});
 v14ApplyIdentity();setLanguage(lang);refresh();
})();
