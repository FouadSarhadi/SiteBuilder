'use strict';
// Reusable palette-aware vector studies; all chart data is illustrative.
const WPArt=(()=>{
 const entries={
  searchConsole:{name:'Search analysis / console',category:'Interfaces',label:['Illustrative search analysis interface','نمونه رابط تحلیل جستجو']},
  brandSystem:{name:'Brand identity / specimen',category:'Identity',label:['Illustrative brand system and applications','نمونه سیستم هویت بصری']},
  responsiveStudy:{name:'Responsive website / devices',category:'Interfaces',label:['Responsive website design on desktop and phone','طراحی واکنش‌گرا در دسکتاپ و موبایل']},
  materialStudy:{name:'Architectural material study',category:'Objects',label:['Isometric architectural material and form study','مطالعه ایزومتریک فرم و متریال']},
  processMap:{name:'Delivery / process map',category:'Diagrams',label:['Four connected stages of a design project','چهار مرحله مرتبط پروژه طراحی']}
 };
 const S='var(--style-solid,#f5f2ea)',B='var(--style-bg,#ffffff)',I='var(--style-text,#293c34)',E='var(--style-decor-edge,#829289)',A='var(--style-action,#417960)',P='var(--sp-presence,#d9e7de)',M='var(--style-sub,#61736a)',ON='var(--style-on-action,#ffffff)';
 const rect=(x,y,w,h,fill=S,stroke=E,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
 const line=(d,stroke=E,width=1,extra='')=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="none" '+extra+'/>';
 const poly=(d,fill,stroke=E)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round"/>';
 const dot=(x,y,r=2,fill=I)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="none"/>';
 const text=(x,y,s,size=10,fill=M,weight=500)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" stroke="none" font-family="system-ui,Arial,sans-serif" font-weight="'+weight+'">'+s+'</text>';
 const svg=(id,body)=>'<svg class="wp-study-svg" data-study="'+id+'" viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+body+'</svg>';
 const dots=()=>Array.from({length:15},(_,j)=>line('M10 '+(10+j*20)+'H470',E,1.3,'stroke-dasharray="0 20" stroke-linecap="round"')).join('');
 const studies={
  searchConsole:()=>svg('searchConsole',
   rect(24,22,432,256,B,E,8)+rect(24,22,432,35,S,E,8)+dot(40,39,3,A)+text(51,43,'SEARCH / EXPLORER',10,I,700)+text(380,43,'DEMO DATA',8,M,600)+
   rect(24,57,88,221,S,E)+text(37,80,'Overview',10,I,700)+rect(33,91,70,21,P,'none',3)+text(40,105,'Queries',9,I)+text(40,128,'Pages',9,M)+text(40,150,'Coverage',9,M)+text(40,172,'Reports',9,M)+
   text(127,80,'Query landscape',14,I,650)+text(127,96,'Illustrative visibility trends',9,M)+
   rect(127,107,310,95,S,E,4)+[128,150,172,192].map(y=>line('M141 '+y+'H422',E,.6,'stroke-dasharray="3 4"')).join('')+
   poly('M141 189L174 175 205 179 235 151 265 159 296 138 329 145 357 119 390 131 422 115V192H141Z',P,'none')+
   line('M141 189L174 175 205 179 235 151 265 159 296 138 329 145 357 119 390 131 422 115',A,2.4)+
   text(127,223,'Topic groups',10,I,700)+text(335,223,'Relative demand',8,M)+
   ['Research','Comparison','Intent'].map((t,i)=>text(127,239+i*13,t,8,M)+rect(240,232+i*13,190,5,P,'none',2)+rect(240,232+i*13,[142,99,65][i],5,A,'none',2)).join('')
  ),
  brandSystem:()=>svg('brandSystem',
   rect(24,22,432,256,B,E,4)+text(42,43,'FORMA / IDENTITY STUDY',10,I,700)+line('M42 53H438')+
   rect(42,67,180,122,I,'none')+poly('M132 83L172 128 132 173 92 128Z',A,'none')+poly('M132 103L154 128 132 153 110 128Z',I,'none')+
   text(56,180,'F / 01',9,B,600)+rect(234,67,204,62,P,'none')+text(248,105,'forma.',30,I,700)+rect(234,137,204,52,S,E)+text(248,159,'Form follows intent.',12,I,650)+text(248,176,'A coherent visual language.',9,M)+
   text(42,210,'PALETTE',8,M,700)+[I,A,P,S,B].map((c,i)=>rect(42+i*39,219,34,37,c,E)).join('')+
   text(252,210,'TYPE / APPLICATION',8,M,700)+text(252,252,'Aa',43,I,600)+line('M316 220H432M316 230H413M316 240H425M316 250H396',M,1.3)
  ),
  responsiveStudy:()=>svg('responsiveStudy',
   rect(30,40,354,219,B,E,7)+rect(30,40,354,27,S,E,7)+[44,54,64].map(x=>dot(x,53,2,M)).join('')+text(79,57,'DESKTOP / WEBSITE',8,M,600)+
   rect(43,79,328,14,P,'none',2)+rect(52,84,38,4,I,'none',1)+[290,314,338].map(x=>rect(x,84,16,3,M,'none')).join('')+
   text(52,122,'Clear by design.',20,I,700)+line('M52 136H160M52 145H143',M,1.6)+rect(52,157,72,17,A,'none',3)+text(61,168,'Explore',8,ON,600)+
   rect(205,105,154,77,S,E,2)+poly('M247 168L282 120 318 168Z',A,'none')+poly('M268 168L294 135 328 168Z',P,E)+
   line('M52 195H359')+[52,157,262].map(x=>rect(x,207,96,35,S,E,3)+rect(x+8,215,22,7,P,'none')+line('M'+(x+8)+' 232H'+(x+82),M)).join('')+
   rect(328,86,120,190,I,'none',12)+rect(334,96,108,170,B,'none',7)+rect(370,90,36,3,M,'none',2)+rect(342,104,92,12,P,'none',2)+rect(347,108,23,3,I,'none')+
   text(342,135,'Clear by',13,I,700)+text(342,150,'design.',13,I,700)+line('M342 160H426M342 166H408',M,1)+rect(342,174,42,12,A,'none',2)+rect(342,194,92,44,S,E,2)+poly('M366 230L388 203 410 230Z',A,'none')+rect(342,245,92,10,P,'none',2)
  ),
  materialStudy:()=>svg('materialStudy',
   '<g opacity=".32">'+dots()+'</g>'+poly('M46 204L240 263 435 168 241 112Z',S,E)+
   poly('M46 204L240 263 240 277 46 218Z',P,E)+poly('M240 263L435 168 435 182 240 277Z',B,E)+
   poly('M93 177L177 201 177 104 93 80Z',S,E)+poly('M177 201L249 165 249 68 177 104Z',P,E)+poly('M93 80L177 104 249 68 166 44Z',B,E)+
   poly('M108 172L162 187 162 122 108 106Z',I,E)+poly('M189 189L237 165 237 104 189 128Z',A,E)+
   poly('M268 166L332 185 332 123 268 104Z',P,E)+poly('M332 185L386 158 386 96 332 123Z',S,E)+poly('M268 104L332 123 386 96 323 77Z',B,E)+
   poly('M286 135L312 143 312 123 286 115Z',A,E)+line('M93 72L166 35 257 61M259 70V165M257 167L178 210',M,.8,'stroke-dasharray="3 4"')+
   line('M46 233L240 291M246 291L435 197',M,.8)+text(32,32,'MATERIAL / FORM',10,I,700)+text(32,46,'Massing study · illustrative',8,M)
  ),
  processMap:()=>svg('processMap',
   '<g opacity=".25">'+dots()+'</g>'+text(28,32,'PROJECT DELIVERY',11,I,700)+text(28,48,'Four connected work stages',9,M)+
   line('M98 127H146M216 127H264M334 127H382',E,2)+[130,248,366].map(x=>poly('M'+x+' 122l9 5-9 5Z',A,'none')).join('')+
   [28,146,264,382].map((x,i)=>rect(x,87,70,80,S,E,4)+rect(x+8,96,22,20,i===0?A:P,'none',2)+text(x+13,110,'0'+(i+1),9,i===0?ON:I,700)+[0,1,2].map(j=>line('M'+(x+8)+' '+(128+j*10)+'H'+(x+[55,48,59][j]),M,1)).join('')).join('')+
   ['Discover','Define','Create','Evolve'].map((s,i)=>text(28+118*i,183,s,10,I,650)).join('')+
   line('M63 197V228H417V197',A,1.6,'stroke-dasharray="4 4"')+rect(139,214,202,42,B,E,4)+text(157,233,'Shared project outcome',12,I,650)+text(157,247,'Evidence, review and iteration',9,M)
  )
 };
 function node(doc,id){if(!Object.hasOwn(studies,id))return null;const el=doc.createElement('div');el.className='wp-study';el.innerHTML=studies[id]();return el}
 function decorate(doc,selection,lang){
  const hero={split:'brandSystem',centered:'responsiveStudy',immersive:'materialStudy',manifesto:null,asymmetric:'searchConsole'};
  const slots=[['#home .hero-art',hero[selection.home]],['#work .feature-art','brandSystem'],['#work article:has(h3[data-copy="orbit"]) .small-art','searchConsole'],['#work article:has(h3[data-copy="aperture"]) .small-art','materialStudy'],['#work .case-preview .art','brandSystem'],['#studio .composition-art','materialStudy'],['#approach .stage-art','processMap'],['#approach .process-hub','processMap'],['#services .service:has(h3[data-copy="seo"]) .composition-art','searchConsole'],['#services .service:has(h3[data-copy="web"]) .composition-art','responsiveStudy'],['#services .service:has(h3[data-copy="strategy"]) .composition-art','processMap'],['#insights article:has(h3[data-copy="note1"]) .journal-art','searchConsole'],['#insights article:has(h3[data-copy="note2"]) .journal-art','brandSystem'],['#insights article:has(h3[data-copy="note3"]) .journal-art','processMap']];
  for(const [selector,id] of slots){if(!id)continue;const host=doc.querySelector(selector);if(!host)continue;host.replaceChildren(node(doc,id));host.dataset.study=id;host.setAttribute('role','img');host.setAttribute('aria-label',entries[id].label[lang==='fa'?1:0])}
 }
 function relabel(doc,lang){for(const host of doc.querySelectorAll('.art[data-study]'))if(entries[host.dataset.study]&&(!host.dataset.wpAsset||host.dataset.wpAsset==='original'))host.setAttribute('aria-label',entries[host.dataset.study].label[lang==='fa'?1:0])}
 return {entries,node,decorate,relabel}
})();