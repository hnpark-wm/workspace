const status=document.getElementById('status'),retry=document.getElementById('retry'),intro=document.getElementById('intro'),frame=document.getElementById('workspace');
let checking=false,backend='',timer;
// Forward only supported navigation fields; authentication stays inside the frame.
const entryQuery=new URL(location.href).searchParams;
const destination=new URL('?embedded=1',location.href).searchParams;
const task=entryQuery.get('task');
if(task&&/^[A-Za-z0-9_-]{1,200}$/.test(task)){
  destination.set('view',entryQuery.get('view')==='my-work'?'my-work':'tasks');
  destination.set('task',task);
}
window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!==backend||event.data?.type!=='workspace-ready')return;
  clearTimeout(timer);intro.hidden=true;frame.hidden=false;document.body.classList.add('workspace-open');checking=false;retry.disabled=false;
});
async function connect(){
  if(checking)return;checking=true;retry.disabled=true;clearTimeout(timer);
  status.textContent='서버 PC의 연결 상태를 확인하고 있습니다.';
  try{
    const config=await fetch('./connection.json?t='+Date.now(),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
    if(!config.ok)throw Error('config');const {url}=await config.json(),target=new URL(url);
    if(target.protocol!=='https:'||target.port||target.username||target.password||target.pathname!=='/'||target.search||target.hash||!/^[-a-z0-9]+\.trycloudflare\.com$/.test(target.hostname))throw Error('address');
    const response=await fetch(target.origin+'/api/entry-status',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error('offline');const state=await response.json();
    if(state.application!=='admin-workspace'||state.ready!==true)throw Error('ready');
    backend=target.origin;status.textContent='로그인 화면을 준비하고 있습니다.';
    timer=setTimeout(()=>{status.textContent='화면을 불러오지 못했습니다. 잠시 후 다시 확인해주세요.';checking=false;retry.disabled=false;},20000);
    frame.src=backend+'/?'+destination.toString();
  }catch{status.textContent='지금은 서버 PC에 연결되지 않습니다. PC와 인터넷이 켜져 있는지 확인해 주세요. PC를 다시 켠 직후에는 연결 준비에 잠시 시간이 걸릴 수 있습니다.';checking=false;retry.disabled=false;}
}
// Do not poll or replace a live frame: that would discard edits or recording.
retry.addEventListener('click',connect);connect();
