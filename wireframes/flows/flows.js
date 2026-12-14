'use strict';
const $=id=>document.getElementById(id),q=new URL(location.href).searchParams;
let catalog,flow,state,lang=q.get('lang')==='fa'?'fa':'en',trail=[];
function url(){const u=new URL(location.href);u.searchParams.set('flow',flow.id);u.searchParams.set('state',state.id);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}
function option(el,items,value){el.replaceChildren(...items.map(x=>new Option(x[lang],x.id)));el.value=value}
function render(focus=false){
  option($('flow'),catalog.flows,flow.id);$('language').value=lang;
  $('purpose').textContent=flow.description[lang==='fa'?1:0];$('purpose').dir=lang==='fa'?'rtl':'ltr';
  $('states').dir=$('preview').dir=lang==='fa'?'rtl':'ltr';$('preview').lang=lang;
  $('states').replaceChildren(...flow.states.map((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.state=s.id;b.textContent=String(i+1).padStart(2,'0')+' / '+s[lang];if(s.id===state.id)b.setAttribute('aria-current','step');b.onclick=()=>go(s.id);return b}));
  $('state-number').textContent=String(flow.states.indexOf(state)+1).padStart(2,'0')+' / '+String(flow.states.length).padStart(2,'0');
  $('state-title').textContent=state[lang];
  $('slots').replaceChildren(...state.slots.map((s,i)=>{const div=document.createElement('div');div.className='slot';const num=document.createElement('span');num.textContent=String(i+1).padStart(2,'0');const body=document.createElement('span');body.textContent=s[lang];div.append(num,body);return div}));
  $('actions').replaceChildren(...state.actions.map(a=>{const b=document.createElement('button');b.type='button';b.textContent=a[lang];b.dataset.to=a.to;b.onclick=()=>go(a.to);return b}));
  $('contract').textContent=lang==='fa'?state.bodyFa:state.body;
  const u=new URL('../../workspace/',location.href);u.searchParams.set('view',flow.view);u.searchParams.set('language',lang);$('real-view').href=u.href;
  $('back').disabled=!trail.length;$('status').textContent=catalog.flows.length+' draft flows · '+catalog.flows.reduce((n,f)=>n+f.states.length,0)+' states · no product data stored';url();if(focus)$('state-title').focus({preventScroll:true});
}
function go(id){const next=flow.states.find(s=>s.id===id);if(!next||next===state)return;trail.push(state.id);state=next;render(true)}
function choose(id){flow=catalog.flows.find(f=>f.id===id)||catalog.flows[0];state=flow.states.find(s=>s.id===flow.start);trail=[];render()}
async function main(){const r=await fetch('flows.json');if(!r.ok)throw Error('Wireflow catalog unavailable');catalog=await r.json();flow=catalog.flows.find(f=>f.id===q.get('flow'))||catalog.flows[0];state=flow.states.find(s=>s.id===q.get('state'))||flow.states.find(s=>s.id===flow.start);
$('flow').onchange=e=>choose(e.target.value);$('language').onchange=e=>{lang=e.target.value;render()};$('back').onclick=()=>{if(trail.length){const id=trail.pop();state=flow.states.find(s=>s.id===id);render(true)}};$('reset').onclick=()=>{trail=[];state=flow.states.find(s=>s.id===flow.start);render(true)};render();document.documentElement.dataset.ready='true'}
main().catch(e=>{$('status').textContent=e.message;document.documentElement.dataset.ready='error'});
