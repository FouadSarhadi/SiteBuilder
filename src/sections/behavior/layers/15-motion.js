// V15: non-blocking chapter motion and palette-responsive technical linework.
(()=>{
 const art=document.querySelector('#home .hero-visual');
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 720 630');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','v15-orbits');
 svg.innerHTML=`<g fill="none" stroke="currentColor" stroke-width=".8"><ellipse cx="365" cy="315" rx="268" ry="244" transform="rotate(-22 365 315)" opacity=".24"/><ellipse cx="365" cy="315" rx="308" ry="157" transform="rotate(-30 365 315)" opacity=".37" stroke-dasharray="3 7"/><ellipse cx="365" cy="315" rx="285" ry="105" transform="rotate(28 365 315)" class="orbit-faint"/><path class="orbit-faint" d="M65 315H655M365 55V575M90 95h55m-55 0v55m540 385h-55m55 0v-55"/><circle cx="365" cy="315" r="250" class="orbit-faint" stroke-dasharray="1 12"/><circle cx="177" cy="122" r="4" fill="currentColor" stroke="none"/><circle cx="573" cy="440" r="3" fill="currentColor" stroke="none"/><path d="M177 122H92v-16M573 440h48v24" opacity=".35"/></g><g fill="currentColor" font-family="Arial,sans-serif" font-size="9" letter-spacing="1.7" opacity=".68"><text x="45" y="98">01 / FORM</text><text x="559" y="482">02 / LIGHT</text></g>`;
 art.insertBefore(svg,art.firstChild);
 const mark=document.createElement('span');mark.className='v15-art-badge';mark.setAttribute('aria-hidden','true');mark.innerHTML='<span>STUDY<br><b>15</b><br>SDM / 01</span>';art.append(mark);
 document.querySelector('.edition-line span:last-child').textContent='VOL. 20 — DIFFRACTION';
 const cleanChapterLabels=()=>document.querySelectorAll('.sectionhead .eyebrow').forEach(el=>{el.textContent=el.textContent.replace(/^\s*[0-9۰-۹٠-٩]{2}\s*\/\s*/, '')});
 const oldLanguage=setLanguage;setLanguage=function(l){oldLanguage(l);cleanChapterLabels()};cleanChapterLabels();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if('IntersectionObserver' in window&&!reduced.matches){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('v15-entered');observer.unobserve(entry.target)}}},{threshold:.14,rootMargin:'0px 0px -2% 0px'});document.querySelectorAll('#services .v12-service-layout,#work .project-art,#studio .manifesto-copy,#approach .process-art,#pricing .pricing,#insights .journal-card,#contact .v12-brief').forEach(el=>observer.observe(el));}
})();
