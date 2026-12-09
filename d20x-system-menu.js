/* Shared RPG menu, reusing the existing D20X workspace and navigation. */
(()=>{
'use strict';
const registry=window.D20XSystems,app=window.NEX17;
if(!registry||!app)return;
const q=id=>document.getElementById(id),workspace=q('d20xOrdemWorkspace'),hero=workspace.querySelector('.home-hero'),title=hero.querySelector('h2'),description=hero.querySelector('p'),licence=hero.querySelector('aside'),grid=workspace.querySelector('.home-grid'),roster=q('menuAgents'),rosterHeading=q('agentsHeading');
const initialDescription=description.textContent,initialNew=grid.querySelector('[data-home="new"] small').textContent;
const params=new URLSearchParams(location.search),route=params.get('area'),initial=registry.get(params.get('system'));
let active=initial;
const areas={agents:'openAgents',campaigns:'openCampaigns',threats:'openThreats',homebrew:'openHomebrew'};
const roots={agents:'agentsPanel',campaigns:'campaignPanel',threats:'threatsPanel',homebrew:'homebrewScreen'};
const originals=Object.fromEntries(Object.values(areas).concat(['openHome','openOrdem']).map(k=>[k,app[k]]));
const book=document.createElement('button');book.type='button';book.className='home-tile';book.dataset.systemMenuAction='rules';book.innerHTML='<span class="symbol" aria-hidden="true">▤</span><strong>Livro de regras</strong><small>Consulte as regras e materiais do sistema.</small>';grid.append(book);
const dialog=document.createElement('dialog');dialog.className='d20x-local-dialog';const bookTitle=document.createElement('h2'),bookNote=document.createElement('p'),close=document.createElement('button');close.type='button';close.className='btn primary';close.textContent='Fechar';close.onclick=()=>dialog.close();dialog.append(bookTitle,bookNote,close);document.body.append(dialog);
const headers={};
for(const [area,id] of Object.entries(roots)){const el=q(id),header=document.createElement('div');header.className='d20x-system-context';header.hidden=true;const back=document.createElement('button');back.type='button';back.className='btn sm';back.dataset.systemMenuAction='menu';back.textContent='← Menu do sistema';const name=document.createElement('strong');header.append(back,name);el.prepend(header);headers[area]={header,name};}
function setActive(entry){
 active=entry;document.body.dataset.d20xActiveSystem=entry?.name||'';
 if(entry)q('agentsPanelList').dataset.systemFilter=entry.name;
 for(const {header,name} of Object.values(headers)){header.hidden=!entry;name.textContent=entry?.name||'';}
 if(!entry)return;
 const ordem=entry.id==='ordem';
 title.textContent=entry.name;description.textContent=ordem?initialDescription:entry.description+' Gerencie suas fichas e aventuras neste sistema.';
 licence.hidden=!ordem;roster.hidden=!ordem;rosterHeading.hidden=!ordem;
 grid.querySelector('[data-home="new"] small').textContent=ordem?initialNew:'Crie uma ficha de '+entry.name+'.';
 book.querySelector('small').textContent=entry.rulesUrl?'Consulte o livro e materiais do sistema.':'Material de regras ainda não vinculado.';
}
function syncUrl(area){try{const url=new URL(location.href);if(active){url.searchParams.set('system',active.name);url.searchParams.set('area',area);}else{url.searchParams.delete('system');url.searchParams.delete('area');}history.replaceState(history.state,'',url);}catch(error){console.warn('D20X: URL indisponível',error);}}
function menu(entry){if(!entry)return;setActive(entry);originals.openOrdem();syncUrl('menu');window.scrollTo(0,0);}
function hub(){setActive(null);originals.openHome();syncUrl('home');}
function selectArea(area){
 if(!active)return;
 if(area==='agents'){const b=Array.from(document.querySelectorAll('[data-character-filter]')).find(x=>x.dataset.characterFilter===active.name);if(b&&b.getAttribute('aria-pressed')!=='true')b.click();return;}
 const index=registry.names().indexOf(active.name);const bar=q(roots[area])?.querySelector('.d20x-section-system-tabs');const b=bar?.querySelector('[data-section-system="'+index+'"]');if(b)b.click();
}
for(const [area,method] of Object.entries(areas)){app[method]=function(...args){if(active)q('agentsPanelList').dataset.systemFilter=active.name;const result=originals[method].apply(this,args);selectArea(area);if(active)syncUrl(area);return result;};}
app.openHome=hub;app.openOrdem=()=>menu(registry.get('ordem'));
function create(){if(!active)return;if(active.sheet==='ordem'){app.createAgent();return;}const url=registry.sheetUrl(active.name,true);if(url)location.href=url;}
function rules(){if(!active)return;if(active.rulesUrl){location.href=active.rulesUrl;return;}bookTitle.textContent='Livro de regras — '+active.name;bookNote.textContent='Nenhum livro de regras foi vinculado a este sistema. O administrador pode configurar um material autorizado no cadastro do RPG.';if(!dialog.open)dialog.showModal();}
function stop(e){e.preventDefault();e.stopImmediatePropagation();}
document.addEventListener('click',e=>{
 const t=e.target.closest?.('button');if(!t)return;
 if(t.matches('[data-d20x-hub]')){const key=t.dataset.d20xHub;if(key==='home'){stop(e);hub();return;}const entry=registry.get(key);if(entry){stop(e);menu(entry);return;}}
 if(!active)return;
 if(t.dataset.systemMenuAction){stop(e);if(t.dataset.systemMenuAction==='menu')menu(active);else rules();return;}
 if(t.matches('#agentsBack,#campaignBack,#homebrewBack')){stop(e);menu(active);return;}
 if(t.matches('#nexBrandHome')){stop(e);hub();return;}
 if(active.sheet!=='ordem'&&(t.matches('#menuNew,[data-home="new"],[data-n17-action="new"]')||t.id==='agentsCreate')){stop(e);create();return;}
 const area=t.dataset.home;if(areas[area]){stop(e);app[areas[area]]();return;}
},true);
window.addEventListener('load',()=>{
 if(initial){setActive(initial);if(route==='menu'||route==='home')menu(initial);else if(areas[route])selectArea(route);}
}, {once:true});
window.addEventListener('popstate',()=>{const p=new URLSearchParams(location.search),entry=registry.get(p.get('system'));setActive(entry);if(entry&&areas[p.get('area')])selectArea(p.get('area'));});
setActive(initial);
})();
