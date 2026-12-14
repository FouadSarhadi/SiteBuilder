'use strict';
// This development-only shell never imports or duplicates product logic.
// The preview receives the actual generated export plus a small sandbox bridge.
const fields=['view','width','height','palette','language','theme','mode','tone','hero','enType','faType'];
const $=id=>document.getElementById(id);
const frame=$('preview'), status=$('status');
let config, session=0, ready=false, revision=0, currentRevision=0;
function tell(message,error=false){status.textContent=message;status.toggleAttribute('data-error',error)}
function options(id,items,value){const select=$(id);select.replaceChildren(...items.map(([key,name])=>new Option(name,key)));if(items.some(([key])=>key===value))select.value=value}
function values(){return Object.fromEntries(fields.map(id=>[id,$(id).value]))}
function saveURL(){const url=new URL(location.href);const state=values();for(const id of fields){if(state[id]===config.defaults[id])url.searchParams.delete(id);else url.searchParams.set(id,state[id])}history.replaceState(null,'',url)}
function size(){const v=values();frame.style.width=v.width==='fit'?'100%':v.width+'px';frame.style.height=v.height+'px';$('dimensions').textContent=(v.width==='fit'?'Fit':v.width+' px')+' × '+v.height+' px';$('preview-title').textContent=$('view').selectedOptions[0]?.textContent||'Preview'}
function send(){size();saveURL();if(!ready)return;currentRevision=++revision;tell('Applying fixture…');frame.contentWindow.postMessage({kind:'palette-workspace-apply',session,revision:currentRevision,fixture:values()},'*')}
async function load(){
  const token=++session;ready=false;$('reload').disabled=true;tell('Loading generated export…');
  try{
    const [html,bridge]=await Promise.all(['../index.html','preview-bridge.js'].map(async path=>{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw new Error(path+' returned '+response.status);return response.text()}));
    if(token!==session)return;
    const close=html.toLowerCase().lastIndexOf('</body>');
    if(close<0)throw new Error('Generated export has no closing body');
    // The origin and numeric session are local configuration, not user content.
    // The bridge is appended inline so the opaque sandbox need not fetch scripts.
    const prefix='const WORKSPACE_PARENT='+JSON.stringify(location.origin)+';const WORKSPACE_SESSION='+token+';\n';
    const addition='<script>'+prefix+bridge.replace(/<\/script/gi,'<\\/script')+'</'+'script>';
    frame.srcdoc=html.slice(0,close)+addition+html.slice(close);
    setTimeout(()=>{if(token===session&&!ready){tell('Preview did not initialize. Check the generated export and reload.',true);$('reload').disabled=false}},15000);
  }catch(err){if(token===session){tell(err.message,true);$('reload').disabled=false}}
}
addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!=='null')return;
  const data=event.data;if(!data||data.session!==session)return;
  if(data.kind==='palette-workspace-ready'){
    const requested=new URL(location.href).searchParams.get('palette')||$('palette').value;
    options('palette',data.palettes,requested);$('fixture-count').textContent=data.palettes.length+' palettes';
    ready=true;$('reload').disabled=false;send();
  }else if(data.kind==='palette-workspace-result'&&data.revision===currentRevision){
    tell(data.error?'Preview error: '+data.error:'Ready · '+data.width+' px · '+data.palette,Boolean(data.error));
  }else if(data.kind==='palette-workspace-fatal'){
    tell('Preview error: '+data.error,true);$('reload').disabled=false;
  }
});
async function main(){
  const response=await fetch('fixtures.json',{cache:'no-store'});if(!response.ok)throw new Error('Fixture configuration unavailable');
  config=await response.json();const params=new URL(location.href).searchParams;
  for(const id of fields){
    if(id==='palette')continue;
    options(id,config[id==='view'?'views':id==='width'?'widths':id==='height'?'heights':id],params.get(id)||config.defaults[id]);
  }
  // Defer unknown palette resolution until the real preset inventory arrives.
  if(params.has('palette'))$('palette').append(new Option(params.get('palette'),params.get('palette'),true,true));
  for(const id of fields)$(id).addEventListener('change',send);
  $('reload').addEventListener('click',load);
  $('reset').addEventListener('click',()=>{for(const id of fields)$(id).value=config.defaults[id];send()});
  size();await load();
}
main().catch(err=>tell(err.message,true));
