/* Shared RPG menu, reusing the existing D20X workspace and navigation. */
(()=>{
'use strict';
const registry=window.D20XSystems,app=window.NEX17;
if(!registry||!app)return;
const q=id=>document.getElementById(id),workspace=q('d20xOrdemWorkspace'),hero=workspace.querySelector('.home-hero'),title=hero.querySelector('h2'),description=hero.querySelector('p'),licence=hero.querySelector('aside'),grid=workspace.querySelector('.home-grid'),roster=q('menuAgents'),rosterHeading=q('agentsHeading');
const initialDescription=description.textContent,initialNew=grid.querySelector('[data-home="new"] small').textContent;
const params=D20XRoutes.initial,explicitSystem=params.get('system'),explicitArea=params.get('area'),savedContext=!explicitSystem&&!explicitArea&&!params.has('campaignInvite')?history.state?.d20xArgusContext:null,savedSheet=savedContext?history.state?.d20xArgusRoute:null,route=explicitArea||savedSheet?.area||savedContext||null,initial=registry.get(explicitSystem||(savedContext?'Argus D20':null));
let active=initial,sharedNavigation=false;
const areas={agents:'openAgents',campaigns:'openCampaigns',threats:'openThreats',homebrew:'openHomebrew'};
const roots={agents:'agentsPanel',campaigns:'campaignPanel',threats:'threatsPanel',homebrew:'homebrewScreen'};
const originals=Object.fromEntries(Object.values(areas).concat(['openHome','openOrdem']).map(k=>[k,app[k]]));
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
}
function syncUrl(area){try{
 if(/^\/[fs]\/[A-Za-z0-9_-]{8}\/?$/.test(location.pathname))return;
 if(area==='campaigns'&&new URLSearchParams(location.search).has('campaignInvite'))return;
 const url=new URL(location.href),wasArgus=!!history.state?.d20xArgusContext||url.searchParams.get('system')==='Argus D20';
 const hs={...history.state,d20xArgusRoute:null,d20xArgusContext:null};
 if(active?.sheet==='argus'){
  hs.d20xArgusContext=area;
  history.replaceState(hs,'',new URL(D20XRoutes.path(active.name,area),location.origin));return;
 }
 if(wasArgus){url.searchParams.delete('id');url.searchParams.delete('new');url.searchParams.delete('v');}
 url.pathname=D20XRoutes.path(active?.name,area);url.searchParams.delete('system');url.searchParams.delete('area');
 history.replaceState(hs,'',url);
 }catch(error){console.warn('D20X: URL indisponível',error);}}
function menu(entry){if(!entry)return;setActive(entry);originals.openOrdem();syncUrl('menu');window.scrollTo(0,0);}
function hub(){setActive(null);originals.openHome();syncUrl('home');}
function selectArea(area){
 if(!active)return;
 if(area==='agents'){const b=Array.from(document.querySelectorAll('[data-character-filter]')).find(x=>x.dataset.characterFilter===active.name);if(b&&b.getAttribute('aria-pressed')!=='true')b.click();return;}
 const index=registry.names().indexOf(active.name);const bar=q(roots[area])?.querySelector('.d20x-section-system-tabs');const b=bar?.querySelector('[data-section-system="'+index+'"]');if(b)b.click();
}
for(const [area,method] of Object.entries(areas)){app[method]=function(...args){if(active)q('agentsPanelList').dataset.systemFilter=active.name;const result=originals[method].apply(this,args);selectArea(area);if(active)syncUrl(area);return result;};}
app.openHome=hub;app.openOrdem=()=>menu(registry.get('ordem'));
app.openSystemAgents=system=>{const entry=registry.get(system);if(!entry)return;setActive(entry);app.openAgents();};
// Confirmed shares must adopt the content's system, not the initial share-page default.
app.openSharedArea=(system,area,keepScreen=false)=>{
 const entry=registry.get(system);
 if(!entry||!areas[area])return false;
 sharedNavigation=true;setActive(entry);
 params.set('system',entry.name);params.set('area',area);params.delete('campaignInvite');
 const destination=D20XRoutes.path(entry.name,area),url=new URL(destination,location.origin);
 if(destination==='/'){url.searchParams.set('system',entry.name);url.searchParams.set('area',area);}
 const past={...history.state,d20xArgusRoute:null,d20xArgusContext:entry.sheet==='argus'?area:null};
 history.replaceState(past,'',url);
 if(keepScreen){selectArea(area);syncUrl(area);}else app[areas[area]]();
 return true;
};
function create(){if(!active)return;if(active.sheet==='ordem'){app.createAgent();return;}if(active.sheet==='argus'){location.href='./?system=Argus%20D20&area=create';return;}const url=registry.sheetUrl(active.name,true);if(url)location.href=url;}
function stop(e){e.preventDefault();e.stopImmediatePropagation();}
document.addEventListener('click',e=>{
 const t=e.target.closest?.('button');if(!t)return;
 if(t.matches('[data-d20x-hub]')){const key=t.dataset.d20xHub;if(key==='home'){stop(e);hub();return;}const entry=registry.get(key);if(entry){stop(e);menu(entry);return;}}
 if(!active)return;
 if(t.dataset.systemMenuAction==='menu'){stop(e);menu(active);return;}
 if(t.matches('#agentsBack,#campaignBack,#homebrewBack')){stop(e);menu(active);return;}
 if(t.matches('#nexBrandHome')){stop(e);hub();return;}
 if(active.sheet!=='ordem'&&(t.matches('#menuNew,[data-home="new"],[data-n17-action="new"]')||t.id==='agentsCreate')){stop(e);create();return;}
 const area=t.dataset.home;if(areas[area]){stop(e);app[areas[area]]();return;}
},true);
function restoreInitial(){
 if(sharedNavigation||!initial||document.getElementById('d20xArgusWorkspace'))return;
 setActive(initial);
 if(route==='sheet'||route==='create'||D20XRoutes.reload&&document.body.dataset.d20xScreen==='sheet')return;
 if(route==='menu'||route==='home'){if(document.body.dataset.d20xScreen!=='ordem')menu(initial);else syncUrl('menu');}
 else if(areas[route]){if(document.body.dataset.d20xScreen!==route)app[areas[route]]();else{selectArea(route);syncUrl(route);}}
}
window.addEventListener('load',restoreInitial,{once:true});
if(initial?.sheet==='argus')document.addEventListener('nex51-ready',restoreInitial,{once:true});
window.addEventListener('popstate',()=>{const p=D20XRoutes.read(),context=!p.has('system')&&!p.has('area')?history.state?.d20xArgusContext:null,entry=registry.get(p.get('system')||(context?'Argus D20':null)),area=p.get('area')||context;setActive(entry);if(entry&&areas[area])selectArea(area);});
setActive(initial);
})();
