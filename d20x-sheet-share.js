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
const $=id=>document.getElementById(id);let packet=null,code='',expiresAt=0,timer=0,receiving=false,reopenAfterLogin=false;
const accountReady=()=>!!window.NEX_ACCOUNT_USER&&window.NEX_ACCOUNT_SYNC_READY===true&&!!window.NEX_DUPLICATES_BRIDGE?.ready?.();
function updateReceive(){if(!packet||!code||receiving)return;const expired=Date.now()>=expiresAt,ready=accountReady();$('d20xSheetShareLogin').hidden=expired||!!window.NEX_ACCOUNT_USER;$('d20xSheetShareConfirm').disabled=expired||!ready;$('d20xSheetShareText').textContent=ready?'Confira a ficha antes de confirmar. Ela será salva somente neste dispositivo.':window.NEX_ACCOUNT_USER?'Aguarde o carregamento das fichas da sua conta.':'Entre na conta D20X que receberá a ficha para confirmar o compartilhamento.';}
const status=t=>$('d20xSheetShareStatus').textContent=t;
function countdown(){clearInterval(timer);const el=$('d20xSheetShareCountdown');el.hidden=false;const tick=()=>{const left=Math.max(0,expiresAt-Date.now()),m=Math.floor(left/60000),s=Math.floor(left%60000/1000);el.textContent=left?'Este compartilhamento expira em '+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'):'Este compartilhamento expirou.';updateReceive();if(!left){clearInterval(timer);$('d20xSheetShareConfirm').disabled=true;status('Este compartilhamento expirou.');}};tick();timer=setInterval(tick,1000);}
function showPacket(data,remoteCode,remoteExpires){
 if(data?.format!=='d20x-sheet-share-v1'||!data.agent||typeof data.agent!=='object'||!data.agent.data||typeof data.agent.data!=='object')throw Error('Esta ficha compartilhada é inválida.');
 packet=data;code=remoteCode;expiresAt=Number(remoteExpires)||0;
 const d=data.agent.data,name=String(d.name||'Personagem sem nome'),role=[d.class,d.origin].filter(Boolean).join(' · ');
 $('d20xSheetShareTitle').textContent='Ficha compartilhada';$('d20xSheetShareText').textContent='Confira a ficha antes de confirmar. Ela será salva somente neste dispositivo.';
 $('d20xSheetShareSummary').innerHTML='<strong></strong><span></span>';$('d20xSheetShareSummary').querySelector('strong').textContent=name;$('d20xSheetShareSummary').querySelector('span').textContent=role||'Ficha de personagem';$('d20xSheetShareSummary').hidden=false;
 $('d20xSheetSharePreview').hidden=false;$('d20xSheetShareConfirm').hidden=false;$('d20xSheetShareConfirm').disabled=false;$('d20xSheetShareCopy').hidden=true;status('');countdown();updateReceive();if(!dialog.open)dialog.showModal();
}
async function createShare(id){
 packet=null;code='';$('d20xSheetShareLogin').hidden=true;
 $('d20xSheetShareLink').hidden=true;$('d20xSheetShareLink').value='';$('d20xSheetShareCopy').hidden=true;$('d20xSheetShareCopy').dataset.url='';$('d20xSheetShareSummary').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;$('d20xSheetShareCountdown').hidden=true;clearInterval(timer);$('d20xSheetShareTitle').textContent='Compartilhar ficha';$('d20xSheetShareText').textContent='Criando link temporário…';status('');if(!dialog.open)dialog.showModal();
 try{
  const bridge=window.NEX_DUPLICATES_BRIDGE;if(!accountReady()||!bridge?.ready?.())throw Error('Aguarde o carregamento da sua conta D20X.');
  const agent=bridge.read().agents.find(x=>x.id===id);if(!agent)throw Error('Ficha não encontrada.');
  const clean=structuredClone(agent); // Preserve all character data, including the original portrait.
  const payload=await pack({format:'d20x-sheet-share-v1',agent:clean});
  const user=window.NEX_ACCOUNT_USER;if(!user||typeof user.getIdToken!=='function')throw Error('Entre na conta D20X para criar o link temporário.');
  $('d20xSheetShareTitle').textContent='Compartilhar ficha';$('d20xSheetShareText').textContent='Criando link temporário…';$('d20xSheetShareSummary').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;$('d20xSheetShareCopy').hidden=true;status('');if(!dialog.open)dialog.showModal();
  const token=await user.getIdToken(),res=await fetch('/api/d20x-share',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'text/plain;charset=UTF-8'},body:payload});
  const result=await res.json().catch(()=>({}));if(!res.ok)throw Error(result.error||'Não foi possível criar o compartilhamento.');if(!/^[A-Za-z0-9_-]{8}$/.test(result.code||''))throw Error('O serviço não retornou um link válido.');
  const url=new URL('/f/'+result.code,location.origin).href;$('d20xSheetShareText').textContent='O link expira em 10 minutos e será apagado depois que o destinatário confirmar.';$('d20xSheetShareLink').value=url;$('d20xSheetShareLink').hidden=false;$('d20xSheetShareCopy').dataset.url=url;$('d20xSheetShareCopy').hidden=false;$('d20xSheetShareCopy').textContent='Copiar link';status('Link temporário criado.');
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
  const result=window.NEX_DUPLICATES_BRIDGE?.add?.(packet.agent.data,code);if(!result)throw Error('Não foi possível salvar a ficha localmente.');
  const res=await fetch('/api/d20x-share?code='+encodeURIComponent(code),{method:'DELETE',cache:'no-store'});
  if(!res.ok&&res.status!==404)throw Error('A ficha foi salva, mas a confirmação online falhou.');
  clearInterval(timer);$('d20xSheetShareCountdown').hidden=true;packet=null;code='';history.replaceState(history.state,'','/ordem/personagens');const panel=document.getElementById('agentsPanelList');if(panel)panel.dataset.systemFilter='Ordem Paranormal';window.NEX17?.openAgents?.();$('d20xSheetShareLogin').hidden=true;$('d20xSheetSharePreview').hidden=true;$('d20xSheetShareConfirm').hidden=true;status('Compartilhamento recebido e salvo neste dispositivo.');
 }catch(e){status(e.message);}finally{receiving=false;updateReceive();}
}
$('d20xSheetShareLink').onclick=()=> $('d20xSheetShareLink').select();
$('d20xSheetShareClose').onclick=()=>dialog.close();
$('d20xSheetShareLogin').onclick=()=>{const login=document.getElementById('nexAccountOpen');if(!login){status('Aguarde o carregamento do login.');return;}reopenAfterLogin=true;dialog.close();login.click();};
window.addEventListener('nex-cloud-sync-state',()=>{if(packet&&code){updateReceive();if(reopenAfterLogin&&accountReady()&&!dialog.open){reopenAfterLogin=false;dialog.showModal();}}});
$('d20xSheetShareCopy').onclick=async()=>{const url=$('d20xSheetShareCopy').dataset.url;try{await navigator.clipboard.writeText(url);status('Link copiado. Válido por 10 minutos.');}catch{status(url);}};
$('d20xSheetShareConfirm').onclick=receive;
$('d20xSheetSharePreview').onclick=()=>window.NEX17?.openSharedReadOnlySheet?.(packet.agent.data,{name:packet.agent.data.name});
document.addEventListener('click',e=>{const b=e.target.closest('[data-share-agent]');if(b){e.preventDefault();createShare(b.dataset.shareAgent);}});
function addButtons(){document.querySelectorAll('[data-open-agent]').forEach(open=>{const host=open.parentElement,id=open.dataset.openAgent;if(host&&!host.querySelector('[data-share-agent="'+CSS.escape(id)+'"]')){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.shareAgent=id;b.textContent='Compartilhar';host.append(b);}});}
new MutationObserver(addButtons).observe(document.body,{subtree:true,childList:true});addButtons();
const incoming=window.D20XRoutes?.sheetShareCode||location.pathname.match(/^\/f\/([A-Za-z0-9_-]{8})\/?$/)?.[1];
if(incoming){$('d20xSheetShareTitle').textContent='Ficha compartilhada';$('d20xSheetShareText').textContent='Carregando compartilhamento…';if(!dialog.open)dialog.showModal();(async()=>{try{const res=await fetch('/api/d20x-share?code='+encodeURIComponent(incoming),{cache:'no-store'}),data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Este compartilhamento expirou ou já foi confirmado.');showPacket(await unpack(data.payload),incoming,data.expiresAt);}catch(e){status(e.message);}})();}
})();
