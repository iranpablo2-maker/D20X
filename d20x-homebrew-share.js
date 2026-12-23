/* NEX Homebrews: compartilhamento independente. */
(() => {
 'use strict';
 const mount=document.getElementById('nex51AdvancedMount');
 if(!mount)return;
 const systems=window.D20XSystems?.names()||['Ordem Paranormal','Argus D20'];
 const activeSystem=()=>systems.includes(mount.dataset.homebrewSystem)?mount.dataset.homebrewSystem:systems[0];
 let shareSystem=systems[0];
 const getItems=()=>window.NEX51?.readSystemLibrary?.(shareSystem)||[];
 const encode=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
 const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 async function unpack(payload){
  if(payload.length>120000||!/^([gz])\.[A-Za-z0-9_-]+$/.test(payload))throw Error('Link inválido ou grande demais.');
  const bytes=decode(payload.slice(2));let result=bytes;
  if(payload[0]==='g'){
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();let total=0;const chunks=[];
   try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>2000000)throw Error('Pacote grande demais.');chunks.push(value);}}finally{await reader.cancel();}
   result=new Uint8Array(total);let offset=0;for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result));
 }
 const style=document.createElement('style');style.textContent='#nexHbShareAll{margin:8px 0 14px;padding:10px 13px;background:#69232e;color:#fff;border:1px solid #a94855;border-radius:7px;cursor:pointer}#nexHbShareDialog{width:min(94vw,650px);max-height:90vh;overflow:auto;background:#151116;color:#fff;border:1px solid #b34d5a;border-radius:11px;padding:18px}#nexHbShareDialog::backdrop{background:#000b}#nexHbShareDialog .hb-option{display:flex;gap:12px;padding:10px;border-bottom:1px solid #432c33}#nexHbShareDialog .hb-option small{display:block;color:#aaa}#nexHbShareDialog .hb-items{max-height:42vh;overflow:auto;border:1px solid #63414b;margin:10px 0;border-radius:5px}#nexHbShareDialog button{padding:9px 12px;border:1px solid #c55d6a;border-radius:6px;color:white;background:#862d3a;cursor:pointer}#nexHbShareDialog .hb-actions{display:flex;gap:9px;flex-wrap:wrap;margin:12px 0}#nexHbShareDialog input[type=text]{width:100%;box-sizing:border-box;padding:10px;background:#0e0d10;color:white;border:1px solid #66414a}#nexHbShareDialog [hidden]{display:none!important}#nexHbShareStatus{color:#ffbfc7;min-height:20px}';
 style.textContent+='#nexHbShareDialog .hb-option{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important}#nexHbShareDialog .hb-option input[type=checkbox]{appearance:auto!important;-webkit-appearance:checkbox!important;display:inline-block!important;flex:0 0 18px!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;margin:0!important;padding:0!important;accent-color:#b23848;transform:none!important;position:static!important}#nexHbShareDialog .hb-option div{flex:1;min-width:0}';
 style.textContent+='#nexHbShareDialog{width:min(92vw,560px);background:#121013;border-color:#a92837;border-radius:8px}#nexHbShareDialog h2{margin:0 0 8px}#nexHbShareDialog .hb-items{margin:12px 0;border-color:#44353a}#nexHbShareDialog .hb-option:last-child{border-bottom:0}#nexHbShareDialog .hb-actions{gap:8px;margin:12px 0 0}#nexHbShareDialog button{background:#24191c;border-color:#a92837;border-radius:5px}#nexHbShareDialog #nexHbShareGenerate,#nexHbShareDialog #nexHbShareImport,#nexHbShareDialog #nexHbShareCopy{background:#a92837}#nexHbShareDialog input[type=text]{margin:0;padding:10px 12px;background:#181519;border:1px solid #514449;border-radius:6px}#nexHbShareStatus{color:#e5d9db;margin:10px 0 0;min-height:0}#nexHbShareStatus:empty{display:none}#nexHbShareCountdown{margin:8px 0 0;color:#f3a8b1;font-weight:700}';
 document.head.append(style);
 const modal=document.createElement('dialog');modal.id='nexHbShareDialog';
 modal.innerHTML='<h2 id="nexHbShareHeading">Compartilhar Homebrews</h2><p id="nexHbShareExplain">Escolha o que deseja compartilhar.</p><div class="hb-items" id="nexHbShareItems"></div><div id="nexHbShareLinkBox" hidden><input type="text" id="nexHbShareLink" readonly aria-label="Link temporário de compartilhamento"></div><p id="nexHbShareCountdown" role="timer" hidden></p><p id="nexHbShareStatus" role="status"></p><div class="hb-actions"><button id="nexHbShareGenerate" type="button">Gerar link</button><button id="nexHbShareImport" type="button" hidden>Confirmar compartilhamento</button><button id="nexHbShareCopy" type="button" hidden>Copiar link</button><button id="nexHbShareClose" type="button">Fechar</button></div>';
 document.body.append(modal);
 const $=id=>document.getElementById(id);
 let mode='create',packet=null,currentShareId=null,currentRemoteCode='',expiresAt=0,countdownTimer=0,statusTimer=0,statusGeneration=0;
 let statusCleanup=()=>{};
function stopStatusWatch(){clearTimeout(statusTimer);statusTimer=0;statusGeneration++;statusCleanup();statusCleanup=()=>{};}
function signalConfirmation(confirmedCode){
 try{const channel=new BroadcastChannel('d20x-share-confirmed');channel.postMessage({type:'confirmed',code:confirmedCode});channel.close();}catch{}
}
function watchConfirmation(shareCode,deadline){
 stopStatusWatch();const generation=statusGeneration;
 const current=()=>generation===statusGeneration&&modal.open&&mode==='create'&&currentRemoteCode===shareCode;
 let inFlight=false,channel=null,controller=null;
 const finish=()=>{
  if(!current())return;
  stopStatusWatch();clearInterval(countdownTimer);currentRemoteCode='';expiresAt=0;modal.close();
  if(typeof window.toast==='function')window.toast('Compartilhamento confirmado.');
 };
 const poll=async()=>{
  if(!current()||inFlight)return;
  clearTimeout(statusTimer);
  if(Date.now()>=deadline){stopStatusWatch();return;}
  inFlight=true;
  controller=new AbortController();
  const timeout=setTimeout(()=>controller?.abort(),8000);
  try{
   const res=await fetch('/api/d20x-share?status=1&code='+encodeURIComponent(shareCode)+'&_='+Date.now(),{cache:'no-store',signal:controller.signal});
   const data=await res.json().catch(()=>null);
   if(current()&&((res.ok&&data?.active===false&&Number.isFinite(data.now)&&data.now<deadline)||(res.status===404&&Date.now()<deadline&&data?.error==='Este compartilhamento expirou ou já foi confirmado.'))){finish();return;}
  }catch{}finally{clearTimeout(timeout);controller=null;inFlight=false;if(current()&&Date.now()<deadline)statusTimer=setTimeout(poll,2000);}
 };
 const wake=()=>{if(document.visibilityState!=='hidden')void poll();};
 window.addEventListener('focus',wake);
 document.addEventListener('visibilitychange',wake);
 try{channel=new BroadcastChannel('d20x-share-confirmed');channel.onmessage=event=>{if(event.data?.type==='confirmed'&&event.data.code===shareCode)finish();};}catch{}
 statusCleanup=()=>{controller?.abort();window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake);channel?.close();};
 void poll();
}
modal.addEventListener('close',()=>{stopStatusWatch();clearInterval(countdownTimer);});
 const tell=t=>{$('nexHbShareStatus').textContent=t;};
 const selected=()=>[...$('nexHbShareItems').querySelectorAll('input:checked')].map(el=>el.value);
 function startCountdown(){
  clearInterval(countdownTimer);
  const label=$('nexHbShareCountdown');
  if(!currentRemoteCode||!expiresAt){label.hidden=true;return;}
  label.hidden=false;
  const tick=()=>{
   const left=Math.max(0,expiresAt-Date.now()),minutes=Math.floor(left/60000),seconds=Math.floor(left%60000/1000);
   label.textContent=left?'Este compartilhamento expira em '+String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0'):'Este compartilhamento expirou.';
   if(!left){clearInterval(countdownTimer);$('nexHbShareImport').disabled=true;$('nexHbShareCopy').disabled=true;tell('Este compartilhamento expirou.');}
  };
  tick();countdownTimer=setInterval(tick,1000);
 }
 function present(items,locked){
  const container=$('nexHbShareItems');container.replaceChildren();
  for(const item of items){
   const label=document.createElement('label');label.className='hb-option';
   const input=document.createElement('input');input.type='checkbox';input.value=item.id;input.checked=true;input.disabled=locked;
   const div=document.createElement('div');const strong=document.createElement('strong');strong.textContent=item.name;const sub=document.createElement('small');sub.textContent=item.type+(item.type==='item'&&item.category?' · '+item.category:'');
   div.append(strong,sub);label.append(input,div);container.append(label);
  }
 }
 function beginCreate(ids){
  stopStatusWatch();mode='create';packet=null;currentShareId=null;currentRemoteCode='';expiresAt=0;clearInterval(countdownTimer);$('nexHbShareCountdown').hidden=true;shareSystem=activeSystem();
  $('nexHbShareHeading').textContent=ids?'Compartilhar Homebrew':'Compartilhar vários Homebrews';
  $('nexHbShareExplain').hidden=false;
  $('nexHbShareExplain').textContent='Selecione os homebrews que deseja compartilhar. O link será válido por 10 minutos e apagado após a confirmação. Compartilhe apenas conteúdo próprio ou autorizado.';
  const items=getItems().filter(item=>!ids||ids.includes(item.id));present(items,!!ids);
  $('nexHbShareGenerate').hidden=false;$('nexHbShareImport').hidden=true;$('nexHbShareLinkBox').hidden=true;$('nexHbShareCopy').hidden=true;$('nexHbShareCopy').disabled=false;$('nexHbShareLink').value='';
  tell(items.length?'':'Não há Homebrews disponíveis.');modal.showModal();
 }
 function beginImport(id,data,remoteCode='',remoteExpiresAt=0){
  mode='import';currentShareId=id;currentRemoteCode=remoteCode;expiresAt=Number(remoteExpiresAt)||0;packet=data;shareSystem=data.system||systems[0];
  $('nexHbShareHeading').textContent='Homebrews compartilhados';
  $('nexHbShareExplain').hidden=false;
  $('nexHbShareExplain').textContent='Selecione quais cópias deseja adicionar à biblioteca de '+shareSystem+'. Elas serão independentes do original.';
  present(data.items,false);
  if(data.format==='nex-hb-share-v1')tell('Link antigo: gere um novo compartilhamento para preservar a privacidade.');
  $('nexHbShareGenerate').hidden=true;$('nexHbShareImport').hidden=false;$('nexHbShareImport').disabled=false;$('nexHbShareLinkBox').hidden=true;$('nexHbShareCopy').hidden=true;
  tell(data.format==='nex-hb-share-v1'?'Link antigo: somente o titular pode acessá-lo com as novas regras. Gere um novo link a partir da biblioteca.':'Confira o conteúdo e confirme o compartilhamento.');startCountdown();if(!modal.open)modal.showModal();
 }
 async function openIncoming(payload,remoteCode='',remoteExpiresAt=0){
  try{
   const data=await unpack(payload);
   if(data.format!=='d20x-hb-local-v1'||!systems.includes(data.system)||!Array.isArray(data.items)||!data.items.length||data.items.length>20||!data.items.every(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.type==='string'))throw Error('Pacote inválido');
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
   const id=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
   beginImport(id,data,remoteCode,remoteExpiresAt);
  }catch(e){$('nexHbShareHeading').textContent='Link inválido';$('nexHbShareExplain').textContent='Não foi possível abrir este compartilhamento.';$('nexHbShareItems').replaceChildren();$('nexHbShareGenerate').hidden=true;$('nexHbShareImport').hidden=true;$('nexHbShareLinkBox').hidden=true;tell(e.message);if(!modal.open)modal.showModal();}
 }
 async function generate(){
  const ids=selected(),items=JSON.parse(JSON.stringify(getItems().filter(item=>ids.includes(item.id)),(key,value)=>['originalCreatorUid','ownerUid','authorUid','originShareId','originItemId'].includes(key)?undefined:value));
  if(!items.length||items.length>20)return tell('Selecione de 1 a 20 Homebrews.');
  $('nexHbShareGenerate').disabled=true;
  try{
   const bytes=new TextEncoder().encode(JSON.stringify({format:'d20x-hb-local-v1',system:shareSystem,items}));
   if(bytes.length>2000000)throw Error('Pacote grande demais.');
   let payload='z.'+encode(bytes);
   if(typeof CompressionStream==='function'){const compressed=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());const packed='g.'+encode(compressed);if(packed.length<payload.length)payload=packed;}
   if(payload.length>120000)throw Error('Pacote grande demais. Selecione menos itens ou use imagens menores.');
   const user=window.NEX_ACCOUNT_USER;
   if(!user||typeof user.getIdToken!=='function')throw Error('Entre na conta D20X para gerar o link temporário.');
   const token=await user.getIdToken(),res=await fetch('/api/d20x-share',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'text/plain;charset=UTF-8'},body:payload});
   const result=await res.json().catch(()=>({}));if(!res.ok)throw Error(result.error||'Não foi possível gerar o link temporário.');
   if(!/^[A-Za-z0-9_-]{8}$/.test(result.code||'')||!Number.isFinite(Number(result.expiresAt)))throw Error('Link inválido.');
   currentRemoteCode=result.code;expiresAt=Number(result.expiresAt);
   $('nexHbShareLink').value=new URL('/s/'+result.code,location.origin).href;$('nexHbShareLinkBox').hidden=false;$('nexHbShareGenerate').hidden=true;$('nexHbShareCopy').hidden=false;$('nexHbShareCopy').disabled=false;
   $('nexHbShareItems').querySelectorAll('input').forEach(input=>input.disabled=true);
   $('nexHbShareExplain').textContent='O link expira em 10 minutos e será apagado depois que o destinatário confirmar.';
   tell('Link temporário criado.');startCountdown();watchConfirmation(currentRemoteCode,expiresAt);
  }catch(e){tell(e.message);}finally{$('nexHbShareGenerate').disabled=false;}
 }
 async function importItems(){

  if(mode!=='import'||!packet)return;
  const ids=selected(),items=packet.items.filter(item=>ids.includes(item.id));
  if(!items.length)return tell('Selecione pelo menos um Homebrew.');
  try{
   const result=window.NEX51.importHomebrews(items,currentShareId,'',shareSystem);
   if(currentRemoteCode){const response=await fetch('/api/d20x-share?code='+encodeURIComponent(currentRemoteCode),{method:'DELETE',cache:'no-store'});if(!response.ok&&response.status!==404)throw Error('O conteúdo foi salvo, mas a confirmação online falhou.');if(response.ok)signalConfirmation(currentRemoteCode);currentRemoteCode='';expiresAt=0;clearInterval(countdownTimer);$('nexHbShareCountdown').hidden=true; }tell('Compartilhamento recebido e salvo neste dispositivo.');$('nexHbShareImport').disabled=true;modal.close();
   if(!window.NEX17?.openSharedArea?.(shareSystem,'homebrew')){const destination=window.D20XRoutes?.path(shareSystem,'homebrew')||'/';location.replace(destination==='/'?'/index.html?system='+encodeURIComponent(shareSystem)+'&area=homebrew':destination);}if(typeof window.toast==='function')window.toast('Compartilhamento recebido e salvo neste dispositivo.');
  }catch(e){tell('Falha ao importar: '+e.message);}
 }
 const shareAll=document.createElement('button');shareAll.id='d20xNormalShareAll';shareAll.type='button';shareAll.textContent='Compartilhar Homebrews';shareAll.style.cssText='margin:8px 0;padding:8px 12px;background:#a92837;color:white;border:0;border-radius:4px;cursor:pointer';mount.before(shareAll);shareAll.onclick=()=>beginCreate();
 document.addEventListener('click',e=>{const btn=e.target.closest('button[data-nex52-share]');if(btn){e.preventDefault();beginCreate([btn.dataset.nex52Share]);}});
 $('nexHbShareGenerate').onclick=generate;$('nexHbShareImport').onclick=importItems;$('nexHbShareClose').onclick=()=>modal.close();
 $('nexHbShareLink').onclick=()=>$('nexHbShareLink').select();
 $('nexHbShareCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('nexHbShareLink').value);tell('Link copiado.');}catch{tell('Copie o link do campo acima.');}};
 const shortCode=window.D20XRoutes?.homebrewShareCode||location.pathname.match(/^\/s\/([A-Za-z0-9_-]{8})\/?$/)?.[1];
 const incoming=location.hash.startsWith('#hb=')?location.hash.slice(4):'';
 if(shortCode){
  $('nexHbShareHeading').textContent='Homebrews compartilhados';
  $('nexHbShareExplain').textContent='Carregando compartilhamento…';
  $('nexHbShareGenerate').hidden=true;$('nexHbShareImport').hidden=true;
  if(!modal.open)modal.showModal();
  modal.addEventListener('close',()=>{if(location.pathname.startsWith('/s/'))history.replaceState(history.state,'','/');},{once:true});
  (async()=>{
   try{
    const res=await fetch('/api/d20x-share?code='+encodeURIComponent(shortCode),{cache:'no-store'});
    if(!res.ok)throw Error(res.status===404?'Compartilhamento não encontrado.':'Serviço de compartilhamento indisponível.');
    const data=await res.json();
    if(typeof data.payload!=='string')throw Error('Link inválido.');
    if(!modal.open)return;
    await openIncoming(data.payload,shortCode,data.expiresAt);
   }catch(e){if(!modal.open)return;$('nexHbShareHeading').textContent='Link indisponível';$('nexHbShareExplain').textContent='Não foi possível abrir este compartilhamento.';tell(e.message);}
  })();
 }
 else if(incoming){
  const url=new URL(location.href);url.hash='';url.searchParams.delete('hbShare');
  history.replaceState(history.state,'',url.pathname+url.search);
  openIncoming(incoming);
 }
 else if(new URL(location.href).searchParams.has('hbShare')){ $('nexHbShareHeading').textContent='Link antigo';$('nexHbShareExplain').textContent='Este link usava o Firebase. Peça ao criador um novo link.';$('nexHbShareGenerate').hidden=true;$('nexHbShareImport').hidden=true;modal.showModal();}
})();