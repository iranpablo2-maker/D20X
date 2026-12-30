/* D20X: autenticação, armazenamento local e importação legada somente leitura. */
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,updateProfile} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';

const cfg=window.NEX_FIREBASE_CONFIG;
const panel=document.createElement('dialog');panel.id='nexAccountDialog';
panel.innerHTML=`<div class="nex-account-heading"><strong>Conta D20X</strong><button type="button" id="nexAccountClose" aria-label="Fechar">×</button></div><p id="nexAccountStatus">Conectando ao serviço de contas…</p><div id="nexAccountGuest"><p style="font-size:12px;line-height:1.5">O Firebase autentica a conta. Fichas pessoais são salvas neste navegador; dados antigos podem ser importados da nuvem. Use um apelido em vez de nome completo e não inclua dados pessoais nas fichas. <a href="./licenca-d20x.html#direitos-dados" style="color:inherit;text-decoration:underline">Conheça o tratamento de dados e as limitações atuais</a>.</p><button type="button" id="nexAccountGoogle" class="nex-account-google"><span aria-hidden="true">G</span> Continuar com Google</button><div class="nex-account-separator">ou usar e-mail</div><div class="nex-account-modes" role="group" aria-label="Acesso à conta"><button type="button" id="nexAccountModeLogin" aria-pressed="true">Entrar</button><button type="button" id="nexAccountModeCreate" aria-pressed="false">Criar conta</button></div><form id="nexAccountForm"><div id="nexAccountRegistration" hidden><label>Apelido para exibição<input id="nexAccountName" autocomplete="nickname" type="text" maxlength="60"></label></div><label>E-mail<input id="nexAccountEmail" autocomplete="email" type="email" required></label><label>Senha<input id="nexAccountPassword" autocomplete="current-password" type="password" minlength="6" required></label><div id="nexAccountConfirmation" hidden><label>Confirmar senha<input id="nexAccountConfirm" autocomplete="new-password" type="password" minlength="6"></label><small>Use um nome de exibição e confirme sua senha para criar a conta.</small></div><div class="nex-account-actions"><button type="submit" id="nexAccountSubmit">Entrar na conta</button><button type="button" id="nexAccountReset">Recuperar senha</button></div></form></div><div id="nexAccountConnected" hidden><p id="nexAccountWho"></p><p class="nex-account-help">Suas fichas pessoais ficam neste navegador. Faça cópias antes de limpar os dados do site. Campanhas compartilhadas e links de homebrew usam serviços remotos próprios.</p><div class="nex-account-actions"><button id="nexAccountLogout" type="button">Sair da conta</button><button id="nexAccountRecover" type="button">Importar dados antigos da nuvem</button><button id="nexAccountPrivacy" type="button">Gerenciar dados antigos</button></div></div><small id="nexAccountMessage" role="status"></small>`;
const css=document.createElement('style');css.textContent=`
#nexAccountOpen{border:1px solid #9d3543;border-radius:8px;background:#32171d;color:#fff;padding:8px 13px;font-weight:700;cursor:pointer}
#nexAccountDialog{width:min(94vw,460px);max-height:88vh;overflow:auto;border:1px solid #a34250;border-radius:12px;padding:20px;background:#141114;color:#fff;box-shadow:0 20px 70px #000a}
#nexAccountDialog::backdrop{background:#000b}
#nexAccountDialog .nex-account-heading{display:flex;justify-content:space-between;align-items:center;gap:12px}
#nexAccountDialog .nex-account-heading strong{font-size:20px}
#nexAccountDialog .nex-account-heading button{background:none;border:0;color:#fff;font-size:26px;cursor:pointer}
#nexAccountDialog label{display:block;margin:12px 0;font-size:12px;color:#e7b5bb}
#nexAccountDialog input{display:block;width:100%;margin-top:5px;background:#0d0c0e;border:1px solid #72505a;color:#fff;padding:11px;border-radius:6px;font-size:16px}
#nexAccountDialog .nex-account-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
#nexAccountDialog .nex-account-actions button{background:#a72d3e;color:#fff;border:1px solid #bd4b5a;border-radius:6px;padding:10px 12px;cursor:pointer}
#nexAccountDialog .nex-account-actions button:not(:first-child){background:#332026}
 #nexAccountDialog .nex-account-google{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;margin:12px 0;background:#fff;color:#202124;border:1px solid #dadce0;border-radius:6px;padding:11px 14px;font-weight:700;cursor:pointer}#nexAccountDialog .nex-account-google span{font-size:18px;font-weight:900;color:#4285f4}#nexAccountDialog .nex-account-separator{color:#b7a9ac;text-align:center;font-size:12px;margin:14px 0}#nexAccountMessage{display:block;color:#e6a7b2;margin-top:12px;line-height:1.5}

#nexAccountDialog .nex-account-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
#nexAccountDialog .nex-account-modes button{background:#23191c;color:#cbb6bd;border:1px solid #5b3941;border-radius:7px;min-height:42px;font-weight:700;cursor:pointer}
#nexAccountDialog .nex-account-modes button[aria-pressed="true"]{background:#a72d3e;color:#fff;border-color:#ed5666;box-shadow:inset 0 -3px #ff9eaa}
#nexAccountDialog .nex-account-modes button:focus-visible,#nexAccountDialog input:focus-visible{outline:2px solid #ff7887;outline-offset:2px}
#nexAccountDialog .nex-account-actions button[type="submit"]{background:#ad303f;color:#fff;border-color:#dd5160}
#nexAccountDialog #nexAccountConfirmation small{color:#bdaeb4;font-size:11px}
#nexAccountDialog [hidden],#nexAccountMenu[hidden]{display:none!important}`;
document.head.append(css);document.body.append(panel);
const open=document.getElementById('nexAccountOpen')||document.createElement('button');open.id='nexAccountOpen';open.type='button';open.textContent='Conta D20X';
if(!open.isConnected)(document.querySelector('.topinner')||document.body).append(open);
const menu=document.createElement('div');
menu.id='nexAccountMenu';
menu.hidden=true;
menu.innerHTML='<button type="button" id="nexAccountMenuProfile"><span class="nex-account-menu-icon">◉</span>Ver Perfil</button><button type="button" id="nexAccountMenuManage"><span class="nex-account-menu-icon">⚙</span>Conta e dados</button><button type="button" id="nexAccountMenuLogout"><span class="nex-account-menu-icon">↪</span>Desconectar</button>';
document.body.append(menu);
css.textContent+=`
#nexAccountMenu{position:fixed;z-index:100000;right:14px;top:60px;width:215px;max-width:calc(100vw - 28px);padding:6px;background:#151416;border:1px solid #8c3644;border-radius:8px;box-shadow:0 12px 28px #0009;display:flex;flex-direction:column;gap:3px}
#nexAccountMenu[hidden]{display:none!important}
#nexAccountMenu button{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:transparent;border:0;border-radius:5px;color:#f7f3f4;padding:10px 12px;font-size:13px;font-weight:650;cursor:pointer}
#nexAccountMenu button:hover,#nexAccountMenu button:focus-visible{background:#3b2029;outline:0}
#nexAccountMenu .nex-account-menu-icon{width:25px;height:25px;display:grid;place-items:center;background:#672b48;color:#fff;border-radius:50%;font-size:14px}
#nexProfileDialog{width:min(95vw,590px);max-height:90vh;overflow:auto;background:#111113;border:1px solid #80424c;border-radius:10px;color:#fff;padding:22px;box-shadow:0 20px 60px #000a}
#nexProfileDialog::backdrop{background:#000c}
#nexProfileDialog .nex-profile-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:19px}
#nexProfileDialog h2{margin:0;font-size:20px}
#nexProfileDialog .nex-profile-close{background:none;border:0;color:#f4e7ec;font-size:25px;cursor:pointer}
#nexProfileDialog .nex-profile-content{display:flex;gap:20px;align-items:flex-start}
#nexProfileDialog .nex-profile-avatar{height:105px;width:105px;flex:0 0 105px;display:grid;place-items:center;background:#a53242;border:1px solid #c55661;border-radius:8px;font-size:44px;font-weight:800;color:#fff}
#nexProfileDialog .nex-profile-avatar{position:relative;overflow:hidden;cursor:pointer;background-position:center;background-size:cover;background-repeat:no-repeat}
#nexPhotoCropDialog{width:min(95vw,450px);max-height:90vh;overflow:auto;border:1px solid #914251;border-radius:12px;background:#141114;color:#fff;padding:18px}
#nexPhotoCropDialog::backdrop{background:#000c}
#nexPhotoCropDialog .nex-crop-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
#nexPhotoCropDialog .nex-crop-top h2{font-size:19px;margin:0}
#nexPhotoCropDialog .nex-crop-close{color:#fff;background:transparent;border:0;font-size:24px;cursor:pointer}
#nexPhotoCropCanvas{display:block;max-width:100%;height:auto;margin:auto;background:#20191d;border:1px solid #5e3842;border-radius:6px;touch-action:none;cursor:grab}
#nexPhotoCropCanvas:active{cursor:grabbing}
#nexPhotoCropDialog label{display:flex;align-items:center;gap:12px;margin:14px 0;color:#f4d8df}
#nexPhotoCropZoom{flex:1;min-width:0;accent-color:#c6384c}
#nexPhotoCropDialog .nex-crop-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
#nexPhotoCropDialog .nex-crop-actions button{background:#a52f41;border:1px solid #bd4b5a;border-radius:6px;color:#fff;padding:10px 13px;font-weight:650;cursor:pointer}
#nexPhotoCropDialog .nex-crop-actions button:first-child{background:#302025}
#nexPhotoCropStatus{display:block;min-height:1.4em;color:#f4b3bf;font-size:12px;margin-top:10px}
#nexProfileDialog .nex-profile-avatar:focus-visible{outline:2px solid #ff7383;outline-offset:3px}
#nexAccountOpen.nex-header-avatar{display:grid!important;place-items:center!important;width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important;max-width:52px!important;padding:0!important;line-height:1!important;border-radius:9px!important;background-color:#a53242!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;border:2px solid #b54b5b!important;color:#fff!important;font-size:25px!important;font-weight:800!important;overflow:hidden!important;cursor:pointer!important}
#nexAccountOpen.nex-header-avatar:focus-visible{outline:2px solid #ff9eaa!important;outline-offset:3px!important}

#nexProfileDialog form{flex:1;min-width:0;display:grid;gap:12px}
#nexProfileDialog label{display:grid;gap:5px;font-weight:650;font-size:12px;color:#f5e9ed}
#nexProfileDialog input{width:100%;min-width:0;padding:10px;border:1px solid #543940;border-radius:6px;background:#1d1a1d;color:#fff;font-size:14px}
#nexProfileDialog input:focus-visible{outline:2px solid #e25365;outline-offset:1px}
#nexProfileDialog input[readonly]{opacity:.77}
#nexProfileDialog .nex-profile-actions{display:flex;gap:8px;flex-wrap:wrap}
#nexProfileDialog .nex-profile-actions button{padding:9px 12px;border:1px solid #ac4d5b;background:#a52f41;color:#fff;border-radius:6px;cursor:pointer;font-weight:650}
#nexProfileDialog .nex-profile-actions button+button{background:#302025}
#nexProfileStatus{display:block;min-height:1.5em;color:#f5bac3;font-size:12px;margin-top:12px}
@media(max-width:470px){#nexProfileDialog .nex-profile-content{flex-direction:column}#nexProfileDialog .nex-profile-avatar{width:80px;height:80px;flex-basis:80px;font-size:33px}}
`;
css.textContent+=`
@media(max-width:760px), (max-height:500px) and (pointer:coarse){
 :is(#nexAccountDialog,#nexProfileDialog,#nexPhotoCropDialog,#nexLegacyPrivacyDialog){box-sizing:border-box!important;width:min(calc(100% - 24px),460px)!important;max-width:calc(100% - 24px)!important;max-height:calc(100vh - 24px)!important;max-height:calc(100dvh - 24px)!important;padding:16px!important;margin:auto;overflow:auto!important;overscroll-behavior:contain;overflow-wrap:anywhere}
 :is(#nexAccountDialog,#nexProfileDialog,#nexPhotoCropDialog) :is(input,button){box-sizing:border-box;max-width:100%;min-width:0}
 :is(#nexAccountDialog,#nexProfileDialog,#nexPhotoCropDialog,#nexAccountMenu) button{min-height:44px;touch-action:manipulation}
 #nexAccountClose,#nexProfileClose,#nexCropClose{min-width:44px;flex:none}
 #nexAccountDialog input,#nexProfileDialog input{font-size:16px!important}
 #nexAccountDialog .nex-account-actions,#nexProfileDialog .nex-profile-actions{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;width:100%}
 #nexAccountDialog .nex-account-actions button,#nexProfileDialog .nex-profile-actions button{width:100%;white-space:normal}
 #nexProfileDialog form{width:100%;flex:auto}
 #nexProfileDialog .nex-profile-content{flex-direction:column;align-items:stretch}
 #nexProfileDialog .nex-profile-avatar{align-self:center;flex:none;width:80px;height:80px}
 #nexAccountMenu{max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain}
 #nexPhotoCropCanvas{max-width:100%;max-height:42dvh;object-fit:contain}
}
`;
const profile=document.createElement('dialog');
profile.id='nexProfileDialog';
profile.setAttribute('aria-label','Meu perfil D20X');
profile.innerHTML='<div class="nex-profile-header"><h2>Meu perfil</h2><button type="button" class="nex-profile-close" id="nexProfileClose" aria-label="Fechar perfil">×</button></div><div class="nex-profile-content"><button class="nex-profile-avatar" id="nexProfileAvatar" type="button" aria-label="Alterar foto do perfil" title="Clique para trocar sua foto">N</button><input type="file" id="nexProfilePhotoFile" accept="image/png,image/jpeg,image/webp" style="display:none" aria-label="Escolher foto do perfil"><form id="nexProfileForm"><label>Apelido<input id="nexProfileName" maxlength="60" autocomplete="nickname" required></label><label>E-mail<input id="nexProfileEmail" type="email" readonly></label><p style="font-size:12px">Use um apelido no perfil. Não inclua dados pessoais desnecessários. <a href="./licenca-d20x.html#direitos-dados" style="color:inherit;text-decoration:underline">Privacidade e seus dados</a></p><div class="nex-profile-actions"><button type="submit" id="nexProfileSave">Salvar perfil</button><button type="button" id="nexProfilePassword">Trocar senha</button><button type="button" id="nexProfileLogout">Desconectar</button></div></form></div><small id="nexProfileStatus" role="status"></small>';
document.body.append(profile);
const cropDialog=document.createElement('dialog');
cropDialog.id='nexPhotoCropDialog';
cropDialog.setAttribute('aria-label','Ajustar foto do perfil');
cropDialog.innerHTML='<div class="nex-crop-top"><h2>Ajustar foto</h2><button type="button" class="nex-crop-close" id="nexCropClose" aria-label="Fechar edição">×</button></div><p>Arraste a imagem para enquadrar antes de salvar.</p><canvas id="nexPhotoCropCanvas" width="320" height="320" aria-label="Prévia quadrada da foto; arraste para enquadrar"></canvas><label>Zoom <input id="nexPhotoCropZoom" type="range" min="1" max="3" value="1" step="0.01"></label><div class="nex-crop-actions"><button type="button" id="nexCropCancel">Cancelar</button><button type="button" id="nexCropSave">Salvar foto</button></div><small id="nexPhotoCropStatus" role="status"></small>';
document.body.append(cropDialog);
const $=id=>document.getElementById(id);
const status=t=>{$('nexAccountStatus').textContent=t;};
const message=t=>{$('nexAccountMessage').textContent=t;};
function placeAccountMenu(){
 if(menu.hidden)return;
 const rect=open.getBoundingClientRect();
 const vw=document.documentElement.clientWidth;
 const vh=window.visualViewport?.height||window.innerHeight;
 const top=window.visualViewport?.offsetTop||0;
 menu.style.maxHeight=Math.max(80,vh-16)+'px';
 const height=menu.getBoundingClientRect().height;
 menu.style.top=Math.max(top+8,Math.min(rect.bottom+8,top+vh-height-8))+'px';
 menu.style.right=Math.max(8,Math.min(vw-menu.offsetWidth-8,vw-rect.right))+'px';
}
function closeAccountMenu(){menu.hidden=true;}
open.addEventListener('click',()=>{
 if(window.NEX_ACCOUNT_USER){
  menu.hidden=!menu.hidden;
  if(!menu.hidden)placeAccountMenu();
 }else if(!panel.open)panel.showModal();
});
$('nexAccountMenuManage').onclick=()=>{closeAccountMenu();if(!panel.open)panel.showModal();};
document.addEventListener('click',event=>{if(!menu.contains(event.target)&&!open.contains(event.target))closeAccountMenu();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){closeAccountMenu();open.focus();}});
window.addEventListener('resize',placeAccountMenu);
window.visualViewport?.addEventListener('resize',placeAccountMenu);
window.visualViewport?.addEventListener('scroll',placeAccountMenu);
$('nexAccountClose').onclick=()=>panel.close();
if(!cfg?.apiKey||!cfg?.projectId){status('Configuração do Firebase não encontrada.');message('Confira firebase-config.js.');}
else{
 const app=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(cfg);
 const auth=getAuth(app);
 async function legacyStore(){
   const sdk=await import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js');
   return {db:sdk.getFirestore(app),collection:sdk.collection,getDocsFromServer:sdk.getDocsFromServer,writeBatch:sdk.writeBatch};
 }
 // Resolve the initial Firebase session before allowing a new OAuth operation.
 const googleLoginButton=$('nexAccountGoogle');
 googleLoginButton.disabled=true;
 const authInitializationTimer=setTimeout(()=>{if(googleLoginButton.disabled)message('A autenticação ainda está iniciando. Confira a conexão com o Firebase e atualize a página.');},15000);
 void auth.authStateReady().then(()=>{clearTimeout(authInitializationTimer);googleLoginButton.disabled=false;}).catch(error=>{clearTimeout(authInitializationTimer);googleLoginButton.disabled=false;message('Falha ao iniciar autenticação: '+(error?.code||'erro desconhecido'));});
 let current=null,ready=false,busy=false,generation=0;
 const getBridge=()=>window.NEX_AUTO_BRIDGE?.ready?.()?window.NEX_AUTO_BRIDGE:null;
 const OWNER='nex_account_last_uid',HIDDEN='nex_account_local_hidden_v1',ADVANCED_KEY='nex_homebrew_advanced_v2051',DELETED_ADVANCED_KEY=ADVANCED_KEY+'_deleted_ids_v1';
 const snapshotKey=uid=>'nex_account_local_snapshot_v1_'+uid;
 const migrationKey=uid=>'nex_account_local_import_v1_'+uid;
 const initializedKey=uid=>'nex_account_local_initialized_v1_'+uid;
 function readJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
 const list=v=>Array.isArray(v)?v:[];
 function writeChecked(key,value){
   localStorage.setItem(key,value);
   if(localStorage.getItem(key)!==value)throw new Error('Armazenamento local não confirmou a gravação');
 }
 function snapshot(bridge,uid){
   const data=bridge.read();
   writeChecked(snapshotKey(uid),JSON.stringify({agents:data.agents,deletedAgentIds:data.deletedAgentIds}));
 }
 function merge(local,remote,keyFn){
   const m=new Map();
   for(const x of list(remote))if(x&&keyFn(x)!=null)m.set(String(keyFn(x)),x);
   for(const x of list(local))if(x&&keyFn(x)!=null)m.set(String(keyFn(x)),x);
   return [...m.values()];
 }
 function restoreAgents(bridge,uid){
   const owner=localStorage.getItem(OWNER)||'';
   const hidden=localStorage.getItem(HIDDEN)==='1';
   if(owner===uid&&!hidden&&localStorage.getItem(initializedKey(uid)))return;
   const before=bridge.read();
   if(owner&&owner!==uid&&!hidden){
     // Never clear a previous account until its local backup has been verified.
     snapshot(bridge,owner);
   }
   if(!owner){
     writeChecked(OWNER,uid);
     writeChecked(HIDDEN,'0');
     return;
   }
   if(owner===uid&&!hidden&&list(before.agents).length)return;
   // Old versions cleared the roster at logout; recover their existing backup only
   // before the new local migration has been completed.
   const saved=readJson(snapshotKey(uid),null);
   const legacy=!localStorage.getItem(initializedKey(uid))?readJson('nex_account_recovery_'+uid,null):null;
   if(owner===uid&&!hidden&&!saved&&!legacy)return;
   if(owner===uid&&!hidden&&localStorage.getItem(initializedKey(uid)))return;
   const source=saved||legacy||{};
   const removed=new Set([...list(source.deletedAgentIds),...(owner===uid&&!hidden?list(before.deletedAgentIds):[])]);
   const agents=list(source.agents).filter(a=>a?.id&&!removed.has(a.id));
   bridge.replaceAccountAgents(agents,[...removed]);
   writeChecked(OWNER,uid);
   writeChecked(HIDDEN,'0');
 }
 function localReady(uid){
   ready=true;
   window.NEX_ACCOUNT_SYNC_READY=true;
   status('Conta D20X · armazenamento local');
   message('Fichas salvas neste navegador. Exporte suas cópias antes de limpar os dados do site.');
   window.dispatchEvent(new CustomEvent('nex-cloud-sync-state',{detail:{state:'local',uid}}));
 }
 function mergeLegacy(bridge,records,uid){
   const local=bridge.read();
   const removed=new Set(list(local.deletedAgentIds));
   const currentAgents=new Map(list(local.agents).filter(a=>a?.id).map(a=>[a.id,a]));
   for(const [key,record] of records){
     if(!key.startsWith('agent-')||record.deleted)continue;
     const a=record.payload?.item;
     if(!a?.id||key!=='agent-'+a.id||!a.data||removed.has(a.id))continue;
     const old=currentAgents.get(a.id);
     if(!old)currentAgents.set(a.id,a);
     // An existing local sheet wins; importing never overwrites newer local edits.
   }
   const patches=[];
   for(const [name,items,idFn] of [['campaigns',local.campaigns,x=>x.id],['homebrew',local.homebrew,x=>x.id||x.name]]){
     const remote=records.get(name);
     if(remote&&!remote.deleted)patches.push({id:name,entry:{type:name,deleted:false,payload:{items:merge(items,remote.payload?.items,idFn)}}});
   }
   const hb=records.get('homebrew');
   if(hb&&!hb.deleted&&hb.payload){
     const deleted=new Set([...list(readJson(DELETED_ADVANCED_KEY,[])),...list(hb.payload.advancedDeletedIds)].filter(id=>typeof id==='string'));
     const advanced=merge(readJson(ADVANCED_KEY,[]),hb.payload.advanced,x=>x.id||[x.type,x.name,x.className||''].join(':')).filter(x=>!deleted.has(String(x.id)));
     writeChecked(DELETED_ADVANCED_KEY,JSON.stringify([...deleted]));
     writeChecked(ADVANCED_KEY,JSON.stringify(advanced));
     const cloudProfile=hb.payload.profile;
     if(cloudProfile&&typeof cloudProfile==='object'&&!Array.isArray(cloudProfile)){
       const data={...cloudProfile,...currentProfile()};delete data.age;
       writeChecked('nex_account_profile_'+uid,JSON.stringify(data));
     }
   }
   bridge.replaceAccountAgents([...currentAgents.values()],[...removed]);
   if(patches.length)bridge.apply(patches);
   updateHeaderAvatar();
 }
 async function importLegacy(){
   if(!current||!ready||busy)return;
   const uid=current.uid,token=generation;
   if(localStorage.getItem(migrationKey(uid))){
     message('Os dados antigos já foram importados neste navegador.');
     return;
   }
   busy=true;
   status('Importando uma vez os dados antigos da nuvem…');
   try{
     const {db,collection,getDocsFromServer}=await legacyStore();
     if(auth.currentUser?.uid!==uid)return;
     const cloud=await getDocsFromServer(collection(db,'users',uid,'nex_v3'));
     if(current?.uid!==uid||generation!==token)return;
     const bridge=getBridge();
     if(!bridge)throw new Error('Armazenamento ainda não carregado');
     // Keep a recovery point before any import; no write is made to Firestore.
     snapshot(bridge,uid);
     mergeLegacy(bridge,new Map(cloud.docs.map(s=>[s.id,s.data()])),uid);
     writeChecked(migrationKey(uid),'1');
     localReady(uid);
     message('Dados antigos importados. Novos salvamentos são locais.');
   }catch(error){
     if(current?.uid!==uid||generation!==token)return;
     status('Conta D20X · armazenamento local');
     message('A importação dos dados antigos não terminou. Suas fichas locais continuam disponíveis. Tente Importar dados antigos no menu da conta.');
     console.warn('D20X recuperação legada',error);
   }finally{busy=false;}
 }
 function initLocal(){
   if(!current||ready)return;
   const bridge=getBridge();
   if(!bridge)return;
   const uid=current.uid;
   try{
     restoreAgents(bridge,uid);
     writeChecked(initializedKey(uid),'1');
     localReady(uid);
     if(!localStorage.getItem(migrationKey(uid)))void importLegacy();
   }catch(error){
     status('Não foi possível preparar as fichas locais');
     message('Não limpe os dados do navegador. Libere espaço ou tente novamente antes de trocar de conta.');
     console.warn('D20X armazenamento local',error);
   }
 }
 // Export and delete only the authenticated owner's legacy collections.
 const privacy=document.createElement('dialog');privacy.id='nexLegacyPrivacyDialog';
 privacy.style.cssText='width:min(92vw,470px);background:#141114;color:white;border:1px solid #a34250;border-radius:12px;padding:18px';
 privacy.innerHTML='<h2>Dados antigos na nuvem</h2><p>Esta opção trata somente das cópias antigas de personagens, homebrews, campanhas locais e perfil no banco de contas. Não exclui sua conta, campanhas compartilhadas nem dados do navegador.</p><p>Importe as fichas e baixe o backup antes de excluir. Confira o arquivo baixado e guarde-o com segurança.</p><button type="button" id="nexLegacyExport">Baixar backup dos dados antigos</button><label style="display:block;margin:14px 0"><input type="checkbox" id="nexLegacyConfirm"> Conferi e guardei o backup. Quero excluir os registros antigos.</label><button type="button" id="nexLegacyDelete" disabled>Excluir dados antigos da nuvem</button> <button type="button" id="nexLegacyClose">Fechar</button><p id="nexLegacyStatus" role="status"></p>';
 document.body.append(privacy);
 let exported=null,privacyBusy=false;
 const privacyStatus=t=>{$('nexLegacyStatus').textContent=t;};
 function updateDeleteButton(){
   $('nexLegacyDelete').disabled=privacyBusy||!exported||exported.uid!==current?.uid||!$('nexLegacyConfirm').checked||!localStorage.getItem(migrationKey(current.uid));
 }
 function openPrivacy(){
   if(!current||!ready)return;
   exported=null;$('nexLegacyConfirm').checked=false;privacyStatus('');updateDeleteButton();
   menu.hidden=true;if(panel.open)panel.close();privacy.showModal();
 }
 $('nexAccountPrivacy').onclick=openPrivacy;
 $('nexLegacyConfirm').onchange=updateDeleteButton;
 $('nexLegacyClose').onclick=()=>privacy.close();
 async function legacyRecords(uid){
   const {db,collection,getDocsFromServer}=await legacyStore();
   const collections=['nex_v3','characters'];
   const result=[];
   for(const name of collections){
     const snap=await getDocsFromServer(collection(db,'users',uid,name));
     for(const row of snap.docs)result.push({collection:name,id:row.id,ref:row.ref,data:row.data()});
   }
   return result;
 }
 const fingerprint=rows=>JSON.stringify(rows.map(x=>[x.collection,x.id,x.data]).sort((a,b)=>(a[0]+'/'+a[1]).localeCompare(b[0]+'/'+b[1])));
 $('nexLegacyExport').onclick=async()=>{
   if(!current||!ready||privacyBusy)return;
   const uid=current.uid,token=generation;
   privacyBusy=true;exported=null;updateDeleteButton();
   $('nexLegacyConfirm').checked=false;
   try{
     const records=await legacyRecords(uid);
     if(current?.uid!==uid||generation!==token)return;
     const body=JSON.stringify({format:'d20x-legacy-backup-v1',exportedAt:new Date().toISOString(),records:records.map(({collection,id,data})=>({collection,id,data}))},null,2);
     const url=URL.createObjectURL(new Blob([body],{type:'application/json'}));
     const link=document.createElement('a');link.href=url;link.download='d20x-dados-antigos.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
     exported={uid,signature:fingerprint(records)};
     privacyStatus(records.length+' registros encontrados. Confira o arquivo de backup. '+(localStorage.getItem(migrationKey(uid))?'':'Importe os dados antigos pelo menu antes de excluir.'));
   }catch(error){privacyStatus('Não foi possível baixar os dados. Nenhum registro foi excluído.');}
   finally{privacyBusy=false;updateDeleteButton();}
 };
 $('nexLegacyDelete').onclick=async()=>{
   if(!current||!exported||privacyBusy||exported.uid!==current.uid||!$('nexLegacyConfirm').checked||!localStorage.getItem(migrationKey(current.uid)))return;
   if(!(await window.d20xAsk('confirm','Excluir definitivamente os registros antigos desta conta? O backup e as fichas locais não serão apagados.')))return;
   const uid=current.uid,token=generation,signature=exported.signature;
   privacyBusy=true;updateDeleteButton();
   let deleted=0;
   try{
     const records=await legacyRecords(uid);
     if(current?.uid!==uid||generation!==token)return;
     if(fingerprint(records)!==signature)throw new Error('Os dados mudaram. Baixe um novo backup.');
     for(let i=0;i<records.length;i+=400){
       if(current?.uid!==uid||generation!==token)throw new Error('A conta foi alterada.');
       const {db,writeBatch}=await legacyStore();
       if(auth.currentUser?.uid!==uid)throw new Error('Conta alterada');
       const batch=writeBatch(db);
       for(const row of records.slice(i,i+400))batch.delete(row.ref);
       await batch.commit();deleted+=Math.min(400,records.length-i);
     }
     if(current?.uid!==uid||generation!==token)return;
     const remaining=await legacyRecords(uid);
     privacyStatus(remaining.length?'Ainda existem registros antigos. Baixe um novo backup para revisar.':deleted+' registros antigos excluídos. Nenhum registro encontrado nas duas coleções legadas.');
   }catch(error){privacyStatus('Exclusão não concluída. Registros removidos nesta tentativa: '+deleted+'. '+(error?.code==='permission-denied'?'As regras atualizadas precisam estar publicadas no Firebase.':error?.message||'Tente novamente.'));}
   finally{exported=null;privacyBusy=false;$('nexLegacyConfirm').checked=false;updateDeleteButton();}
 };
 $('nexAccountRecover').onclick=()=>void importLegacy();
 $('nexAccountLogout').onclick=async()=>{try{await signOut(auth);menu.hidden=true;}catch(e){message('Falha ao sair da conta.');}};
 $('nexAccountMenuLogout').onclick=()=>$('nexAccountLogout').click();
 $('nexProfileLogout').onclick=async()=>{
   const button=$('nexProfileLogout');
   button.disabled=true;
   try{
     await signOut(auth);
     if(profile.open)profile.close();
     menu.hidden=true;
   }catch(error){
     $('nexProfileStatus').textContent='Não foi possível desconectar. Tente novamente.';
   }finally{
     button.disabled=false;
   }
 };
 function currentProfile(){
  try{const raw=current?.uid?localStorage.getItem('nex_account_profile_'+current.uid):null;
  const profile=JSON.parse(raw||'{}');if(!profile||typeof profile!=='object'||Array.isArray(profile))return {};if(Object.prototype.hasOwnProperty.call(profile,'age')){delete profile.age;try{if(current?.uid)localStorage.setItem('nex_account_profile_'+current.uid,JSON.stringify(profile));}catch{}}return profile;}catch{return {};}
 }
 function updateHeaderAvatar(){
   const user=current;
   if(!user){
     open.textContent='Conta D20X';
    open.setAttribute('aria-label','Entrar ou criar conta D20X');
    open.classList.remove('nex-header-avatar');
     open.style.removeProperty('background-image');
     open.style.removeProperty('background-color');
     return;
   }
   const data=currentProfile();
   const name=user.displayName||data.name||user.email||'N';
   const photo=typeof data.photo==='string'&&data.photo.length<120000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.photo)?data.photo:null;
   open.classList.add('nex-header-avatar');
   open.textContent=photo?'':(String(name).trim().charAt(0).toUpperCase()||'N');
   open.style.setProperty('background-image',photo?'url("'+photo+'")':'none','important');
   open.setAttribute('aria-label','Minha conta — abrir menu do perfil');
 }
 function setProfileAvatar(name,photo){
   const avatar=$('nexProfileAvatar');
   const valid=typeof photo==='string'&&photo.length<120000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo);
   avatar.style.backgroundImage=valid?'url("'+photo+'")':'none';
   avatar.textContent=valid?'':(String(name||'N').trim().charAt(0).toUpperCase()||'N');
 }

 const cropCanvas=$('nexPhotoCropCanvas'),cropContext=cropCanvas.getContext('2d');
 let cropImage=null,cropOwner=null,cropUrl=null,cropZoom=1,cropX=0,cropY=0,cropPointer=null;
 function cropBase(){
   if(!cropImage)return 1;
   return Math.max(320/cropImage.naturalWidth,320/cropImage.naturalHeight);
 }
 function clampCrop(){
   if(!cropImage)return;
   const w=cropImage.naturalWidth*cropBase()*cropZoom;
   const h=cropImage.naturalHeight*cropBase()*cropZoom;
   cropX=Math.min((w-320)/2,Math.max(-(w-320)/2,cropX));
   cropY=Math.min((h-320)/2,Math.max(-(h-320)/2,cropY));
 }
 function drawCrop(){
   if(!cropImage||!cropContext)return;
   clampCrop();
   cropContext.fillStyle='#20191d';
   cropContext.fillRect(0,0,320,320);
   const w=cropImage.naturalWidth*cropBase()*cropZoom;
   const h=cropImage.naturalHeight*cropBase()*cropZoom;
   cropContext.drawImage(cropImage,(320-w)/2+cropX,(320-h)/2+cropY,w,h);
 }
 function closeCrop(){
   if(cropDialog.open)cropDialog.close();
   cropImage=null;cropOwner=null;cropPointer=null;
   if(cropUrl){URL.revokeObjectURL(cropUrl);cropUrl=null;}
 }
 $('nexCropClose').onclick=closeCrop;
 $('nexCropCancel').onclick=closeCrop;
 cropDialog.addEventListener('close',()=>{
   cropImage=null;cropOwner=null;cropPointer=null;
   if(cropUrl){URL.revokeObjectURL(cropUrl);cropUrl=null;}
 });
 cropCanvas.addEventListener('pointerdown',event=>{
   if(!cropImage)return;
   cropPointer={id:event.pointerId,x:event.clientX,y:event.clientY,ox:cropX,oy:cropY};
   cropCanvas.setPointerCapture(event.pointerId);
 });
 cropCanvas.addEventListener('pointermove',event=>{
   if(!cropPointer||cropPointer.id!==event.pointerId)return;
   const rect=cropCanvas.getBoundingClientRect();
   cropX=cropPointer.ox+(event.clientX-cropPointer.x)*(320/rect.width);
   cropY=cropPointer.oy+(event.clientY-cropPointer.y)*(320/rect.height);
   drawCrop();
 });
 function endCropDrag(event){if(cropPointer?.id===event.pointerId)cropPointer=null;}
 cropCanvas.addEventListener('pointerup',endCropDrag);
 cropCanvas.addEventListener('pointercancel',endCropDrag);
 $('nexPhotoCropZoom').oninput=event=>{cropZoom=Number(event.target.value)||1;drawCrop();};
 $('nexProfileAvatar').onclick=()=>{if(current)$('nexProfilePhotoFile').click();};
 $('nexProfilePhotoFile').addEventListener('change',async event=>{
   const file=event.target.files?.[0];
   event.target.value='';
   if(!file||!current)return;
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)){profileStatus('Escolha uma imagem JPG, PNG ou WebP.');return;}
   if(file.size>5*1024*1024){profileStatus('Escolha uma foto de até 5 MB.');return;}
   closeCrop();
   cropOwner=current.uid;
   const owner=cropOwner;
   const url=URL.createObjectURL(file);
   cropUrl=url;
   const img=new Image();
   img.onload=()=>{
     if(cropOwner!==owner||cropUrl!==url||current?.uid!==owner)return;
     cropImage=img;cropX=0;cropY=0;
     const zoomInput=$('nexPhotoCropZoom');
     cropZoom=Number(zoomInput.max)||3;
     zoomInput.value=String(cropZoom);
     $('nexPhotoCropStatus').textContent='';
     drawCrop();cropDialog.showModal();
   };
   img.onerror=()=>{
     if(cropUrl===url){closeCrop();profileStatus('Não foi possível abrir a imagem.');}
   };
   img.src=url;
 });
 $('nexCropSave').onclick=async()=>{
   if(!cropImage||!cropOwner||!current||current.uid!==cropOwner)return;
   const owner=cropOwner,button=$('nexCropSave');
   button.disabled=true;
   try{
     drawCrop();
     const output=document.createElement('canvas');
     output.width=output.height=180;
     const ctx=output.getContext('2d');
     if(!ctx)throw new Error('Editor indisponível');
     ctx.drawImage(cropCanvas,0,0,180,180);
     const photo=output.toDataURL('image/jpeg',0.75);
     if(photo.length>110000)throw new Error('Imagem muito grande');
     const updated={...currentProfile(),photo,updatedAt:new Date().toISOString()};
     if(current?.uid!==owner)throw new Error('A conta foi alterada');
     localStorage.setItem('nex_account_profile_'+owner,JSON.stringify(updated));
     setProfileAvatar($('nexProfileName').value,photo);
     updateHeaderAvatar();
     profileStatus('Foto salva neste navegador.');
     closeCrop();
   }catch(err){$('nexPhotoCropStatus').textContent='Não foi possível salvar: '+(err?.message||'tente novamente');}
   finally{button.disabled=false;}
 };
 function updateProfileDisplay(){
   if(!current)return;
   const saved=currentProfile();
   const name=current.displayName||saved.name||'Usuário D20X';
   $('nexProfileName').value=name;
   $('nexProfileEmail').value=current.email||'';
   setProfileAvatar(name,saved.photo);
   updateHeaderAvatar();
 }
 $('nexAccountMenuProfile').onclick=()=>{
   if(!current)return;
   closeAccountMenu();
    updateProfileDisplay();
   $('nexProfileStatus').textContent='';
   if(!profile.open)profile.showModal();
 };
 $('nexProfileClose').onclick=()=>profile.close();
 const profileStatus=text=>{$('nexProfileStatus').textContent=text;};
 $('nexProfileForm').onsubmit=async event=>{
   event.preventDefault();
   if(!current)return;
   const name=$('nexProfileName').value.trim();
   if(name.length<2){profileStatus('Informe um nome com pelo menos 2 letras.');return;}
   const button=$('nexProfileSave');button.disabled=true;
   try{
    await updateProfile(current,{displayName:name.slice(0,60)});
    const updated={...currentProfile(),name:name.slice(0,60),updatedAt:new Date().toISOString()};
    localStorage.setItem('nex_account_profile_'+current.uid,JSON.stringify(updated));
    setProfileAvatar(name,updated.photo);
    updateHeaderAvatar();
    profileStatus('Apelido salvo na conta; foto e preferências neste navegador.');
   }catch(error){profileStatus('Não foi possível salvar o perfil: '+(error?.code||'tente novamente'));}
   finally{button.disabled=false;}
 };
 $('nexProfilePassword').onclick=async()=>{
   if(!current?.email){profileStatus('Esta conta não possui e-mail para recuperação.');return;}
   if(current.providerData?.some(p=>p.providerId==='google.com')&&!current.providerData?.some(p=>p.providerId==='password')){
    profileStatus('Sua conta utiliza o Google. Altere sua senha nas configurações da Conta Google.');return;
   }
   try{await sendPasswordResetEmail(auth,current.email);profileStatus('Se o e-mail estiver habilitado para senha, você receberá um link para alterá-la.');}
   catch(error){profileStatus('Não foi possível enviar o link: '+(error?.code||'tente novamente'));}
 };
 $('nexAccountGoogle').onclick=async()=>{
  const button=$('nexAccountGoogle');
  button.disabled=true;
  message('Abrindo login do Google…');
  const timeout=setTimeout(()=>{if(!auth.currentUser)message('O Google ainda não respondeu. Se a janela permanecer vazia, feche-a e confira o código de erro mostrado aqui.');},15000);
  try{
   const provider=new GoogleAuthProvider();
   provider.setCustomParameters({prompt:'select_account'});
   await signInWithPopup(auth,provider);
   message('Login Google realizado. Preparando armazenamento local…');
  }catch(error){
   const msg={
    'auth/popup-closed-by-user':'A janela de login foi fechada. Tente novamente.',
    'auth/cancelled-popup-request':'A tentativa anterior foi cancelada. Tente novamente.',
    'auth/popup-blocked':'O navegador bloqueou a janela do Google. Abra o D20X diretamente no navegador e tente novamente.',
    'auth/web-storage-unsupported':'O navegador não disponibilizou armazenamento para o login. Abra o D20X em uma aba normal do navegador, sem apagar os dados do site.',
    'auth/operation-not-supported-in-this-environment':'Este navegador não suporta a janela de login. Abra o site diretamente no navegador do celular.',
    'auth/unauthorized-domain':'O domínio deste site não foi autorizado no Firebase. Adicione d20x.pages.dev em Authentication → Configurações → Domínios autorizados.',
    'auth/account-exists-with-different-credential':'Este e-mail já está associado a outro método de login. Entre pelo método original.',
    'auth/network-request-failed':'Erro de conexão. Confira sua internet.'
   };
   const code=error?.code||'erro desconhecido';
   message((msg[code]||'Falha no login Google')+' ['+code+']');
   console.warn('D20X Google Auth:',code);
  }finally{clearTimeout(timeout);button.disabled=false;}
 };
 let accountMode='login';
 function selectAccountMode(mode){
   accountMode=mode==='create'?'create':'login';
   const isCreate=accountMode==='create';
   $('nexAccountModeLogin').setAttribute('aria-pressed',String(!isCreate));
   $('nexAccountModeCreate').setAttribute('aria-pressed',String(isCreate));
   $('nexAccountRegistration').hidden=!isCreate;
   $('nexAccountConfirmation').hidden=!isCreate;
   $('nexAccountName').required=isCreate;
   $('nexAccountConfirm').required=isCreate;
   $('nexAccountPassword').autocomplete=isCreate?'new-password':'current-password';
   $('nexAccountSubmit').textContent=isCreate?'Criar minha conta':'Entrar na conta';
   $('nexAccountReset').hidden=isCreate;
   message('');
 }
 $('nexAccountModeLogin').onclick=()=>selectAccountMode('login');
 $('nexAccountModeCreate').onclick=()=>selectAccountMode('create');
 $('nexAccountForm').onsubmit=async e=>{
   e.preventDefault();
   const email=$('nexAccountEmail').value.trim();
   const password=$('nexAccountPassword').value;
   if(!$('nexAccountEmail').validity.valid||!email){message('Digite um e-mail válido.');$('nexAccountEmail').focus();return;}
   if(password.length<6){message('A senha precisa ter pelo menos 6 caracteres.');$('nexAccountPassword').focus();return;}
   const submit=$('nexAccountSubmit');
   submit.disabled=true;
   try{
     if(accountMode==='create'){
       const name=$('nexAccountName').value.trim();
       if(name.length<2){message('Digite um nome de exibição com pelo menos 2 caracteres.');$('nexAccountName').focus();return;}
       if(password!==$('nexAccountConfirm').value){message('As senhas não coincidem.');$('nexAccountConfirm').focus();return;}
       message('Criando sua conta…');
       const result=await createUserWithEmailAndPassword(auth,email,password);
       try{await updateProfile(result.user,{displayName:name.slice(0,60)});}
       catch(profileError){console.warn('Nome de perfil não salvo',profileError);message('Conta criada, mas não foi possível salvar o nome do perfil.');}
     }else{
       message('Entrando na conta…');
       await signInWithEmailAndPassword(auth,email,password);
     }
   }catch(error){
     const code=error?.code||'';
     const friendly={
       'auth/email-already-in-use':'Este e-mail já possui uma conta. Selecione Entrar ou Recuperar senha.',
       'auth/invalid-email':'Digite um endereço de e-mail válido.',
       'auth/weak-password':'Escolha uma senha mais forte.',
       'auth/invalid-credential':'E-mail ou senha incorretos.',
       'auth/wrong-password':'E-mail ou senha incorretos.',
       'auth/network-request-failed':'Não foi possível conectar. Verifique sua internet.',
       'auth/operation-not-allowed':'Ative E-mail/senha no Firebase Authentication.'
     };
     message(friendly[code]||'Não foi possível concluir: '+(code||'tente novamente'));
   }finally{submit.disabled=false;}
 };
 $('nexAccountReset').onclick=async()=>{const email=$('nexAccountEmail').value.trim();if(!email){message('Digite seu e-mail antes de recuperar a senha.');return;}try{await sendPasswordResetEmail(auth,email);message('Se a conta existir, você receberá instruções de recuperação.');}catch(error){message('Não foi possível enviar a recuperação: '+(error.code||'erro'));}};
 onAuthStateChanged(auth,user=>{
  const previousUser=current?.uid||null;
  generation++;
  exported=null;if(privacy.open)privacy.close();
  ready=false;
  window.NEX_ACCOUNT_SYNC_READY=false;
  const bridge=getBridge();
  if(previousUser&&previousUser!==user?.uid&&bridge){
    try{
      if(localStorage.getItem(OWNER)===previousUser&&localStorage.getItem(HIDDEN)!=='1'){
        snapshot(bridge,previousUser);
        bridge.replaceAccountAgents([],[]);
        writeChecked(HIDDEN,'1');
      }
    }catch(error){console.warn('D20X: cópia local não confirmada; dados preservados',error);}
  }
  current=user;
  window.NEX_ACCOUNT_USER=user||null;
  $('nexAccountGuest').hidden=!!user;$('nexAccountConnected').hidden=!user;
  updateHeaderAvatar();
  open.title=user?(user.email||'Conta D20X conectada'):'Entrar ou criar conta';
  if(user)$('nexProfileEmail').value=user.email||'';
  closeAccountMenu();
  if(user){
   $('nexAccountWho').textContent=user.email||'Conta conectada';
   if(panel.open)panel.close();
   status('Preparando fichas locais…');
   initLocal();
  }else{
   status('Entre na conta D20X para abrir suas fichas locais.');
   message('As fichas ficam neste navegador; sair da conta não apaga os dados.');
  }
 });
 document.addEventListener('nex51-ready',initLocal);

}
