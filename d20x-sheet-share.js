/* D20X: compartilhamento temporário de fichas individuais. */
(()=>{
'use strict';
const MAX_LINK=1500000, MAX_UNPACKED=4000000;
const encode=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pack(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data));
 if(bytes.length>MAX_UNPACKED)throw Error('A ficha completa ultrapassa o limite de compartilhamento. Reduza o tamanho da imagem e tente novamente.');
 let payload='z.'+encode(bytes);
 if(typeof CompressionStream==='function'){const compressed=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());const packed='g.'+encode(compressed);if(packed.length<payload.length)payload=packed;}
 if(payload.length>MAX_LINK)throw Error('A ficha completa está grande demais. Reduza o tamanho da imagem e tente novamente.');
 return payload;
}
async function unpack(payload){
 if(typeof payload!=='string'||payload.length>MAX_LINK||!/^([gz])\.[A-Za-z0-9_-]+$/.test(payload))throw Error('Compartilhamento inválido.');
 const bytes=decode(payload.slice(2));let result=bytes;
 if(payload[0]==='g'){const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>MAX_UNPACKED)throw Error('Ficha grande demais.');chunks.push(value);}}finally{await reader.cancel();}result=new Uint8Array(total);let offset=0;for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result));
}
const style=document.createElement('style');
style.textContent='#d20xSheetShare{width:min(92vw,560px);background:#121013;color:#fff;border:1px solid #a92837;border-radius:8px;padding:18px}#d20xSheetShare::backdrop{background:#000c}#d20xSheetShare h2{margin:0 0 8px}#d20xSheetShare .summary{border:1px solid #44353a;border-radius:6px;padding:13px;margin:13px 0;display:grid;gap:5px}#d20xSheetShare [hidden]{display:none!important}#d20xSheetShareLink{display:block;width:100%;box-sizing:border-box;margin:14px 0 8px;padding:10px 12px;background:#181519;color:#fff;border:1px solid #514449;border-radius:6px;font-size:13px}#d20xSheetShareStatus{margin:10px 0 0;min-height:0;color:#e5d9db}#d20xSheetShareStatus:empty{display:none}#d20xSheetShare .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#d20xSheetShare button{padding:9px 12px;border:1px solid #a92837;border-radius:5px;background:#24191c;color:#fff}#d20xSheetShare button.primary{background:#a92837}#d20xSheetShare button:disabled{opacity:.55}#d20xSheetShareCountdown{color:#f3a8b1;font-weight:700}';
style.textContent+=' .agent-card:has(>.agent-card-actions [data-share-agent]){row-gap:10px;align-items:start} .agent-card>.agent-card-actions:has([data-share-agent]){grid-column:1/-1} .agent-card-actions:has([data-share-agent]),.home-agent .actions:has([data-share-agent]){display:grid!important;grid-template-columns:minmax(0,1.2fr) minmax(0,.9fr) minmax(0,.75fr) minmax(0,1.15fr);gap:5px!important;width:100%;align-items:stretch} .agent-card-actions:has([data-share-agent]) .btn,.home-agent .actions:has([data-share-agent]) .btn{width:100%;min-width:0;box-sizing:border-box;white-space:nowrap;text-align:center;line-height:1.25;justify-content:center;padding:7px 3px;font-size:11px} @media(max-width:400px){.agent-card-actions:has([data-share-agent]) .btn,.home-agent .actions:has([data-share-agent]) .btn{font-size:10px;padding-inline:2px}}';
document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='d20xSheetShare';
dialog.innerHTML='<h2 id="d20xSheetShareTitle">Compartilhar ficha</h2><p id="d20xSheetShareText"></p><div id="d20xSheetShareSummary" class="summary" hidden></div><input id="d20xSheetShareLink" type="text" readonly aria-label="Link temporário da ficha" hidden><p id="d20xSheetShareCountdown" role="timer" hidden></p><p id="d20xSheetShareStatus" role="status"></p><div class="actions"><button type="button" id="d20xSheetShareLogin" hidden>Entrar na conta</button><button type="button" id="d20xSheetSharePreview" hidden>Visualizar ficha</button><button type="button" class="primary" id="d20xSheetShareConfirm" hidden>Confirmar compartilhamento</button><button type="button" id="d20xSheetShareCopy" hidden>Copiar link</button><button type="button" id="d20xSheetShareClose">Fechar</button></div>';
document.body.append(dialog);
const $=id=>document.getElementById(id);let packet=null,code='',expiresAt=0,timer=0,receiving=false,reopenAfterLogin=false,senderCode='',statusTimer=0,statusGeneration=0;
let statusCleanup=()=>{};
function stopStatusWatch(){clearTimeout(statusTimer);statusTimer=0;statusGeneration++;statusCleanup();statusCleanup=()=>{};}
function signalConfirmation(confirmedCode){
 try{const channel=new BroadcastChannel('d20x-share-confirmed');channel.postMessage({type:'confirmed',code:confirmedCode});channel.close();}catch{}
}
function watchConfirmation(shareCode,deadline){
 stopStatusWatch();const generation=statusGeneration;
 const current=()=>generation===statusGeneration&&dialog.open&&senderCode===shareCode;
 let inFlight=false,channel=null,controller=null;
 const finish=()=>{
  if(!current())return;
  stopStatusWatch();clearInterval(timer);senderCode='';expiresAt=0;dialog.close();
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
dialog.addEventListener('close',()=>{stopStatusWatch();if(senderCode){clearInterval(timer);senderCode='';}});
const accountReady=()=>!!window.NEX_ACCOUNT_USER&&window.NEX_ACCOUNT_SYNC_READY===true&&!!window.NEX_DUPLICATES_BRIDGE?.ready?.();
const ARGUS_KEY='d20x_argus_sheets_v1',UNIVERSAL_KEY='nex_universal_sheets_v1';
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function readRows(key){const rows=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(rows))throw Error('Armazenamento de fichas inválido.');return rows;}
function packetInfo(data){
 if(data?.format==='d20x-sheet-share-v1'&&object(data.agent)&&object(data.agent.data))return {kind:'ordem',system:'Ordem Paranormal',record:data.agent,detail:data.agent.data};
 if(data?.format!=='d20x-sheet-share-v2'||!object(data.record))throw Error('Esta ficha compartilhada é inválida.');
 const entry=window.D20XSystems?.get(data.system),record=data.record;
 if(!entry||typeof record.id!=='string')throw Error('Sistema ou ficha compartilhada inválida.');
 if(data.kind==='argus'&&entry.sheet==='argus'&&object(record.argusData))return {kind:'argus',system:entry.name,record,detail:record.argusData};
 if(data.kind==='universal'&&entry.sheet!=='ordem'&&record.systemName===entry.name&&Array.isArray(record.fields))return {kind:'universal',system:entry.name,record,detail:record};
 throw Error('Formato de ficha incompatível com o sistema.');
}
function getPacket(id,kind){
 if(kind==='ordem'){const agent=window.NEX_DUPLICATES_BRIDGE.read().agents.find(x=>x.id===id);if(!agent)throw Error('Ficha não encontrada.');return {format:'d20x-sheet-share-v1',agent:structuredClone(agent)};}
 if(!['argus','universal'].includes(kind))throw Error('Sistema inválido.');
 const record=readRows(kind==='argus'?ARGUS_KEY:UNIVERSAL_KEY).find(x=>x.id===id);
 if(!record)throw Error('Ficha não encontrada.');
 const data={format:'d20x-sheet-share-v2',kind,system:kind==='argus'?'Argus D20':record.systemName,record:structuredClone(record)};
 packetInfo(data);return data;
}
function savePacket(info,shareCode){
 if(info.kind==='ordem')return window.NEX_DUPLICATES_BRIDGE?.add?.(info.detail,shareCode);
 const key=info.kind==='argus'?ARGUS_KEY:UNIVERSAL_KEY,rows=readRows(key),id='received-'+shareCode;
 const existing=rows.find(x=>x.id===id);
 if(existing)return id;
 const record=structuredClone(info.record);record.id=id;
 if(info.kind==='argus'){record.argusData.id=id;record.argusData.systemName=info.system;}
 const serialized=JSON.stringify(rows.concat(record));localStorage.setItem(key,serialized);
 if(localStorage.getItem(key)!==serialized)throw Error('A confirmação do salvamento local falhou.');
 return id;
}
function previewPacket(info){
 if(info.kind==='ordem'){window.NEX17?.openSharedReadOnlySheet?.(info.detail,{name:info.detail.name});return;}
 const preview=document.createElement('dialog');preview.style.cssText='width:min(98vw,1500px);height:94vh;max-width:98vw;max-height:94vh;background:#121013;color:white;border:1px solid #a92837;padding:10px;border-radius:8px';
 const frame=document.createElement('iframe');frame.title='Ficha compartilhada · somente leitura';frame.style.cssText='width:100%;height:calc(100% - 44px);border:0';
 const close=document.createElement('button');close.type='button';close.className='btn sm';close.textContent='Fechar visualização';close.onclick=()=>preview.close();
 const detail=structuredClone(info.detail);if(info.kind==='argus'){detail.name=detail.name||info.record.name;detail.photo=detail.photo||info.record.portrait||info.record.photo||'';}
 frame.d20xCampaignSheet={system:info.system,data:detail,editable:false};
 const url=new URL(info.kind==='argus'?'/argus-d20.html':'/fichas-universais.html',location.origin);
 url.searchParams.set('campaignSheet','1');if(info.kind==='universal'){url.searchParams.set('central','1');url.searchParams.set('system',info.system);}
 frame.src=url.href;frame.addEventListener('load',()=>{try{frame.contentDocument.addEventListener('click',e=>{const control=e.target.closest?.('button,a,[role=button]');if(control&&!control.matches('.tab[data-tab],[data-sheet-tab],[data-u-jump],[data-u-filter]')){e.preventDefault();e.stopImmediatePropagation();}},true);}catch{}});
 preview.append(close,frame);document.body.append(preview);preview.addEventListener('close',()=>preview.remove(),{once:true});preview.showModal();
}

function updateReceive(){if(!packet||!code||receiving)return;const expired=Date.now()>=expiresAt,ready=accountReady();$('d20xSheetShareLogin').hidden=expired||!!window.NEX_ACCOUNT_USER;$('d20xSheetShareConfirm').disabled=expired||!ready;$('d20xSheetShareText').textContent=ready?'Confira a ficha antes de confirmar. Ela será salva somente neste dispositivo.':window.NEX_ACCOUNT_USER?'Aguarde o carregamento das fichas da sua conta.':'Entre na conta D20X que receberá a ficha para confirmar o compartilhamento.';}
const status=t=>$('d20xSheetShareStatus').textContent=t;
function countdown(){clearInterval(timer);const el=$('d20xSheetShareCountdown');el.hidden=false;const tick=()=>{const left=Math.max(0,expiresAt-Date.now()),m=Math.floor(left/60000),s=Math.floor(left%60000/1000);el.textContent=left?'Este compartilhamento expira em '+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'):'Este compartilhamento expirou.';updateReceive();if(!left){clearInterval(timer);$('d20xSheetShareConfirm').disabled=true;$('d20xSheetShareCopy').disabled=true;status('Este compartilhamento expirou.');}};tick();timer=setInterval(tick,1000);}
function showPacket(data,remoteCode,remoteExpires){
 const info=packetInfo(data);
 packet=data;code=remoteCode;expiresAt=Number(remoteExpires)||0;
 const d=info.detail,name=String(d.name||info.record.name||'Personagem sem nome'),role=[info.system,d.class||info.record.class,d.origin||info.record.species].filter(Boolean).join(' · ');
 $('d20xSheetShareTitle').textContent='Ficha compartilhada';$('d20xSheetShareText').textContent='Confira a ficha antes de confirmar. Ela será salva somente neste dispositivo.';
 $('d20xSheetShareSummary').innerHTML='<strong></strong><span></span>';$('d20xSheetShareSummary').querySelector('strong').textContent=name;$('d20xSheetShareSummary').querySelector('span').textContent=role||'Ficha de personagem';$('d20xSheetShareSummary').hidden=false;
 $('d20xSheetSharePreview').hidden=false;$('d20xSheetShareConfirm').hidden=false;$('d20xSheetShareConfirm').disabled=false;$('d20xSheetShareCopy').hidden=true;status('');countdown();updateReceive();if(!dialog.open)dialog.showModal();
}
async function createShare(id,kind='ordem'){
 stopStatusWatch();senderCode='';packet=null;code='';$('d20xSheetShareLogin').hidden=true;$('d20xSheetShareCopy').disabled=false;
 $('d20xSheetShareLink').hidden=true;$('d20xSheetShareLink').value='';$('d20xSheetShareCopy').hidden=true;$('d20xSheetShareCopy').dataset.url='';$('d20xSheetShareSummary').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;$('d20xSheetShareCountdown').hidden=true;clearInterval(timer);$('d20xSheetShareTitle').textContent='Compartilhar ficha';$('d20xSheetShareText').textContent='Criando link temporário…';status('');if(!dialog.open)dialog.showModal();
 try{
  const bridge=window.NEX_DUPLICATES_BRIDGE;if(!accountReady()||!bridge?.ready?.())throw Error('Aguarde o carregamento da sua conta D20X.');
  const payload=await pack(getPacket(id,kind));
  const user=window.NEX_ACCOUNT_USER;if(!user||typeof user.getIdToken!=='function')throw Error('Entre na conta D20X para criar o link temporário.');
  $('d20xSheetShareTitle').textContent='Compartilhar ficha';$('d20xSheetShareText').textContent='Criando link temporário…';$('d20xSheetShareSummary').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;$('d20xSheetShareCopy').hidden=true;status('');if(!dialog.open)dialog.showModal();
  const token=await user.getIdToken(),res=await fetch('/api/d20x-share',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'text/plain;charset=UTF-8'},body:payload});
  const result=await res.json().catch(()=>({}));if(!res.ok)throw Error(result.error||'Não foi possível criar o compartilhamento.');if(!/^[A-Za-z0-9_-]{8}$/.test(result.code||'')||!Number.isFinite(Number(result.expiresAt)))throw Error('O serviço não retornou um link válido.');
  const url=new URL('/f/'+result.code,location.origin).href;$('d20xSheetShareText').textContent='O link expira em 10 minutos e será apagado depois que o destinatário confirmar.';$('d20xSheetShareLink').value=url;$('d20xSheetShareLink').hidden=false;$('d20xSheetShareCopy').dataset.url=url;$('d20xSheetShareCopy').hidden=false;$('d20xSheetShareCopy').textContent='Copiar link';status('Link temporário criado.');senderCode=result.code;expiresAt=Number(result.expiresAt);countdown();watchConfirmation(senderCode,expiresAt);
 }catch(e){status(e.message);}
}
async function receive(){
 if(receiving||!packet||!code)return;
 if(!accountReady()){updateReceive();return;}
 if(Date.now()>=expiresAt){status('Este compartilhamento expirou.');return;}
 receiving=true;$('d20xSheetShareConfirm').disabled=true;status('Salvando a ficha neste dispositivo…');
 try{
  const check=await fetch('/api/d20x-share?code='+encodeURIComponent(code),{cache:'no-store'});if(!check.ok)throw Error('Este compartilhamento está indisponível ou expirou.');
  if(!accountReady())throw Error('Aguarde o carregamento da conta que receberá a ficha.');
  const info=packetInfo(packet),result=savePacket(info,code);if(!result)throw Error('Não foi possível salvar a ficha localmente.');
  const res=await fetch('/api/d20x-share?code='+encodeURIComponent(code),{method:'DELETE',cache:'no-store'});
  if(!res.ok&&res.status!==404)throw Error('A ficha foi salva, mas a confirmação online falhou.');
  if(res.ok)signalConfirmation(code);
  clearInterval(timer);$('d20xSheetShareCountdown').hidden=true;packet=null;code='';const destination=window.D20XRoutes?.path(info.system,'agents')||'/';history.replaceState(history.state,'',destination==='/'?'/index.html?system='+encodeURIComponent(info.system)+'&area=agents':destination);if(window.NEX17?.openSystemAgents)window.NEX17.openSystemAgents(info.system);else{const panel=document.getElementById('agentsPanelList');if(panel)panel.dataset.systemFilter=info.system;window.NEX17?.openAgents?.();}$('d20xSheetShareLogin').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;status('Compartilhamento recebido e salvo neste dispositivo.');dialog.close();if(typeof window.toast==='function')window.toast('Compartilhamento recebido e salvo neste dispositivo.');
 }catch(e){status(e.message);}finally{receiving=false;updateReceive();}
}
$('d20xSheetShareLink').onclick=()=> $('d20xSheetShareLink').select();
$('d20xSheetShareClose').onclick=()=>dialog.close();
$('d20xSheetShareLogin').onclick=()=>{const login=document.getElementById('nexAccountOpen');if(!login){status('Aguarde o carregamento do login.');return;}reopenAfterLogin=true;dialog.close();login.click();};
window.addEventListener('nex-cloud-sync-state',()=>{if(packet&&code){updateReceive();if(reopenAfterLogin&&accountReady()&&!dialog.open){reopenAfterLogin=false;dialog.showModal();}}});
$('d20xSheetShareCopy').onclick=async()=>{const url=$('d20xSheetShareCopy').dataset.url;try{await navigator.clipboard.writeText(url);status('Link copiado. Válido por 10 minutos.');}catch{status(url);}};
$('d20xSheetShareConfirm').onclick=receive;
$('d20xSheetSharePreview').onclick=()=>{try{if(packet)previewPacket(packetInfo(packet));}catch(e){status(e.message);}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-share-agent]');if(b){e.preventDefault();createShare(b.dataset.shareAgent,b.dataset.shareKind||'ordem');}});
function addButtons(){document.querySelectorAll('[data-open-agent],[data-argus-copy],[data-universal-copy]').forEach(control=>{const host=control.parentElement,kind=control.hasAttribute('data-open-agent')?'ordem':control.hasAttribute('data-argus-copy')?'argus':'universal',id=control.dataset.openAgent||control.dataset.argusCopy||control.dataset.universalCopy;if(host&&id&&!host.querySelector('[data-share-agent]')){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.shareAgent=id;b.dataset.shareKind=kind;b.textContent='Compartilhar';host.append(b);}});}
new MutationObserver(addButtons).observe(document.body,{subtree:true,childList:true});addButtons();
const incoming=window.D20XRoutes?.sheetShareCode||location.pathname.match(/^\/f\/([A-Za-z0-9_-]{8})\/?$/)?.[1];
if(incoming){$('d20xSheetShareTitle').textContent='Ficha compartilhada';$('d20xSheetShareText').textContent='Carregando compartilhamento…';if(!dialog.open)dialog.showModal();(async()=>{try{const res=await fetch('/api/d20x-share?code='+encodeURIComponent(incoming),{cache:'no-store'}),data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Este compartilhamento expirou ou já foi confirmado.');showPacket(await unpack(data.payload),incoming,data.expiresAt);}catch(e){status(e.message);}})();}
})();
