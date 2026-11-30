const status=document.getElementById('status'),open=document.getElementById('open'),retry=document.getElementById('retry');
let checking=false;
async function connect(){
  if(checking)return;checking=true;retry.disabled=true;open.hidden=true;
  status.textContent='서버 PC의 연결 상태를 확인하고 있습니다.';
  try{
    const config=await fetch('./connection.json?t='+Date.now(),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
    if(!config.ok)throw Error('config');const {url}=await config.json(),target=new URL(url);
    if(target.protocol!=='https:'||target.port||target.username||target.password||target.pathname!=='/'||target.search||target.hash||!/^[-a-z0-9]+\.trycloudflare\.com$/.test(target.hostname))throw Error('address');
    const response=await fetch(target.origin+'/api/entry-status',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error('offline');const state=await response.json();
    if(state.application!=='admin-workspace'||state.ready!==true)throw Error('ready');
    open.href=target.origin+'/';open.hidden=false;status.textContent='연결되었습니다. 업무 공간으로 이동합니다.';
    location.replace(open.href);
  }catch{status.textContent='지금은 서버 PC에 연결되지 않습니다. PC와 인터넷이 켜져 있는지 확인해 주세요. PC를 다시 켠 직후에는 연결 준비에 잠시 시간이 걸릴 수 있습니다.';}
  finally{checking=false;retry.disabled=false;}
}
retry.addEventListener('click',connect);connect();
