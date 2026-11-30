/* NEX - seletores seguros de proteção, resistências e proficiências.
 * Sem observar a própria ficha ou substituir renderStats: evita loops de renderização.
 */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const origin={armor:$('nex20ArmorName'),resist:$('n193Resistances'),prof:$('n193Proficiencies')};
if(!origin.armor||!origin.resist||!origin.prof||typeof state==='undefined')return;
if($('nexDefChoicesRoot'))return;
const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const types=['Geral','Físico','Balístico','Corte','Impacto','Perfuração','Fogo','Frio','Eletricidade','Químico','Mental','Paranormal','Sangue','Morte','Energia','Conhecimento','Outro'];
const names=['Armas simples','Armas táticas','Armas pesadas','Proteções leves','Proteções pesadas'];
function powerSet(){
 const selected=[...(Array.isArray(state.powers)?state.powers:[]),...(Array.isArray(state.n16?.abilities)?state.n16.abilities:[])];
 return new Set(selected.map(p=>norm(p?.name||'')));
}
function profs(){
 const s=new Set(['Armas simples']),p=powerSet(),cls=String(state.class||'');
 if(cls==='Combatente'){s.add('Armas táticas');s.add('Proteções leves');}
 if(cls==='Especialista')s.add('Proteções leves');
 if(cls==='Combatente'&&p.has('protecao pesada'))s.add('Proteções pesadas');
 if(cls==='Especialista'&&p.has('ninja urbano'))s.add('Armas táticas (exceto fogo)');
 if(cls==='Especialista'&&p.has('balistica avancada'))s.add('Armas táticas de fogo');
 if(cls==='Combatente'&&p.has('armamento pesado'))s.add('Armas pesadas');
 return s;
}
function data(){
 if(!state.nexDefenseSelect||typeof state.nexDefenseSelect!=='object'||Array.isArray(state.nexDefenseSelect))state.nexDefenseSelect={};
 const d=state.nexDefenseSelect;
 if(!Array.isArray(d.resistances)){
  d.resistances=[];
  const old=String(state.resistances||'').trim();
  if(old)d.resistances.push({kind:'Outro',bonus:0,source:old});
 }
 if(!Array.isArray(d.extraProficiencies))d.extraProficiencies=[];
 if(typeof d.armor!=='string')d.armor='';
 if(typeof d.shield!=='boolean')d.shield=false;
 if(typeof d.inventoryArmorId!=='string')d.inventoryArmorId='';
 return d;
}
if(document.getElementById('nexDefArmor'))return;
const style=document.createElement('style');style.id='nexDefChoicesStyles';
style.textContent='#sheetScreen .nex-def-choice{display:grid;gap:5px;width:100%;min-width:0}#sheetScreen .nex-def-choice select,#sheetScreen .nex-def-choice input{width:100%;min-width:0;background:#171216;color:#fff;border:1px solid #705056;border-radius:4px;padding:7px;font-size:12px}#sheetScreen .nex-def-choice small{color:#bfb0b4;line-height:1.4}#sheetScreen .nex-def-choice button{border:1px solid #A92837;background:#A92837;border-radius:4px;color:#f4e6e7;padding:6px;cursor:pointer}#sheetScreen .nex-def-roles{display:flex;flex-wrap:wrap;gap:5px}#sheetScreen .nex-def-roles span{border:1px solid #A92837;padding:4px 6px;border-radius:4px;background:#25161b;font-size:11px}#sheetScreen .nex-def-resrow{display:grid;grid-template-columns:minmax(90px,1fr) 65px 31px;gap:5px;margin-bottom:5px}#sheetScreen .nex-def-resrow input[data-source]{grid-column:1/-1}';
style.textContent += '#sheetScreen .nex-def-choice{width:min(100%,310px)!important;gap:4px!important}#sheetScreen .nex-def-choice select,#sheetScreen .nex-def-choice input{height:29px!important;min-height:29px!important;padding:4px 6px!important;font-size:11px!important}#sheetScreen .nex-def-choice>button{min-height:28px!important;padding:4px 7px!important;font-size:11px!important}#sheetScreen .nex-def-resrow{grid-template-columns:minmax(105px,1fr) 50px 25px!important;gap:4px!important;margin-bottom:4px!important}#sheetScreen .nex-def-resrow button{min-width:25px!important;width:25px!important;height:29px!important;padding:0!important}#sheetScreen .nex-def-choice small{font-size:10px!important;line-height:1.25!important}#sheetScreen .nex-def-roles .nex-def-role{font-size:10px!important;padding:2px 5px!important}#sheetScreen .n193-defense-line:has(.nex-def-choice){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px!important}#sheetScreen .n193-defense-line:has(.nex-def-choice)>label{display:block!important;width:100%!important;min-width:0!important;margin:0!important;font-weight:800!important;letter-spacing:.04em}#sheetScreen .n193-defense-line:has(.nex-def-choice)>.nex-def-choice{width:100%!important;max-width:none!important}#sheetScreen .nex-def-roles{align-items:center}#sheetScreen .nex-def-roles .nex-def-role{display:inline-flex;gap:6px;align-items:center;border:1px solid #A92837;padding:4px 6px;border-radius:4px;background:#25161b;font-size:11px}#sheetScreen .nex-def-roles .nex-def-role button{border:0;background:#A92837;color:#fff;border-radius:3px;padding:0 5px;min-width:22px;min-height:22px;font-size:17px;font-weight:700;line-height:1;cursor:pointer}#sheetScreen .nex-def-roles .nex-def-role button:hover{background:#A92837}#sheetScreen .nex-def-armor-locked{color:#f0bcc2;font-size:11px}';
style.textContent += '#sheetScreen #nexDefArmorDisplay{min-height:29px;display:flex;align-items:center;padding:5px 8px;border:1px solid #705056;border-radius:4px;background:#171216;color:#f4eaf0;font-size:11px;line-height:1.3}';
style.textContent += '#sheetScreen .nex-def-resrow button[data-res-save]{grid-column:1/-1!important;justify-self:stretch!important;width:100%!important;min-width:0!important;max-width:none!important;height:34px!important;min-height:34px!important;padding:7px 12px!important;display:flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;line-height:1.2!important;font-size:12px!important;font-weight:700!important;background:#A92837!important;border:1px solid #aa5362!important;color:#fff!important;border-radius:5px!important;cursor:pointer!important}';
style.textContent += "#sheetScreen #nexDefAutoResLabels .nex-def-role,#sheetScreen #nexDefResLabels .nex-def-role{background:#25161b!important;border:1px solid #A92837!important;color:#f4e6e7!important}#sheetScreen #nexDefAutoResLabels .nex-def-role small{color:#bfb0b4!important}#sheetScreen #nexDefAddRes,#sheetScreen .nex-def-resrow button[data-res-save],#sheetScreen #nexDefResLabels .nex-def-role button{background:#a92837!important;border:1px solid #d04c58!important;color:#fff!important}#sheetScreen #nexDefAddRes:hover,#sheetScreen .nex-def-resrow button[data-res-save]:hover,#sheetScreen #nexDefResLabels .nex-def-role button:hover{background:#bd3545!important;border-color:#d04c58!important}";
style.textContent += "#sheetScreen #nexDefResLabels .nex-def-role{display:inline-flex!important;align-items:center!important;gap:5px!important;padding:2px 5px!important}#sheetScreen #nexDefResLabels .nex-def-role button{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;padding:0!important;margin:0!important;border:0!important;border-radius:3px!important;background:#A92837!important;color:#fff!important;font-size:12px!important;line-height:1!important}#sheetScreen #nexDefResLabels .nex-def-role button:hover{background:#bd3545!important}#sheetScreen #nexDefResLabels .nex-def-role button svg{width:12px;height:12px;display:block;pointer-events:none}";
style.textContent += "#sheetScreen #nexDefResLabels .nex-def-role button[data-edit-res-label],#sheetScreen #nexDefResLabels .nex-def-role button[data-remove-res-label]{background:transparent!important;border:0!important;box-shadow:none!important;color:#ddd!important;width:16px!important;min-width:16px!important;height:16px!important;min-height:16px!important;border-radius:0!important}#sheetScreen #nexDefResLabels .nex-def-role button:hover{background:transparent!important;color:#A92837!important}";
style.textContent += "#sheetScreen #nexDefArmorDisplay{border-color:#A92837!important}#sheetScreen .nex-def-choice select,#sheetScreen .nex-def-choice input{border-color:#A92837!important}";
style.textContent += "#sheetScreen .nex-reaction-bonus button,#sheetScreen .nex-reaction-bonus input{border-color:#A92837!important}#sheetScreen .nex-reaction-bonus button:hover{background:#A92837!important}";
style.textContent += "#sheetScreen .nex-reaction-bonus input{outline:none!important;box-shadow:none!important;border:1px solid #A92837!important}#sheetScreen .nex-reaction-bonus input:focus-visible{outline:none!important;box-shadow:none!important;border-color:#A92837!important}";
document.head.append(style);
function addPanel(input,html){
 const container=document.createElement('div');container.className='nex-def-choice';
 container.innerHTML=html;
 input.insertAdjacentElement('afterend',container);
 input.style.display='none';
 input.setAttribute('aria-hidden','true');
 return container;
}
addPanel(origin.armor,'<div id="nexDefArmorDisplay" role="status" aria-live="polite">Nenhuma proteção equipada</div><small id="nexDefArmorNote"></small>');
addPanel(origin.resist,'<div id="nexDefAutoResLabels" class="nex-def-roles" aria-label="RD automática" role="status"></div><div id="nexDefResLabels" class="nex-def-roles" aria-label="Resistências manuais"></div><div id="nexDefResList"></div><button type="button" id="nexDefAddRes">+ Adicionar RD</button>');
addPanel(origin.prof,'<div id="nexDefProfLabels" class="nex-def-roles"></div><select id="nexDefExtraProf" aria-label="Adicionar proficiência concedida pelo mestre ou homebrew"></select><button type="button" id="nexDefAddProf">Adicionar proficiência extra</button><small>Proficiências da classe e poderes reconhecidos são automáticas; extras são escolhas manuais.</small>');
const armorOpts=[['','Sem proteção',0]];
const heavyResistances=['Balístico','Corte','Impacto','Perfuração'];
function inventoryProtectionItems(){
 return (Array.isArray(state.items)?state.items:[]).filter(item=>item&&item.category==='Proteção'&&Number(item.quantity??1)>0).map(item=>{
  const n=norm(item.name),kind=n.includes('escudo')?'escudo':n.includes('pesad')?'pesada':'leve';
  const bonus=kind==='escudo'?2:kind==='pesada'?10:5;
  const details={...item,...(item.nexInfo||{}),category:'Proteção'};
  const improvementBonus=Number(window.NEX_ITEM_MODS?.calculate?.(details)?.defenseBonus)||0;
  return {item,id:String(item.id),name:String(item.name||'Proteção'),kind,bonus,improvementBonus};
 });
}
function inventorySelection(d){
 const inventory=inventoryProtectionItems(),armor=inventory.filter(x=>x.kind!=='escudo');
 let active=armor.find(x=>x.item.equipped&&String(x.id)===String(d.inventoryArmorId||''))||armor.find(x=>x.item.equipped);
 const shield=inventory.find(x=>x.kind==='escudo'&&x.item.equipped);
 if(active){d.inventoryArmorId=active.id;d.armor=active.kind;}
 else if(d.inventoryArmorId){d.inventoryArmorId='';d.armor='';}
 return {inventory,active,shield};
}
function allowedArmor(profs,kind){return !kind||(kind==='leve'?profs.has('Proteções leves'):profs.has('Proteções pesadas'));}
let resistanceEditorIndex=null; // null = fechado; -1 = nova; >=0 = editar
function automaticResistanceRows(){
 const rows=typeof window.NEX_OFFICIAL_RESISTANCES==='function'?[...window.NEX_OFFICIAL_RESISTANCES()]:[];
 const linked=inventorySelection(data());
 if(linked.active?.kind==='pesada')for(const kind of heavyResistances)rows.push({kind,bonus:2,source:'Proteção pesada'});
 const itemRD=Number(window.NEX_ITEM_MODS?.equippedBonuses?.(state.items)?.damageReduction)||0;
 if(itemRD>0)rows.push({kind:'Outro',bonus:itemRD,source:'Itens equipados'});
 return rows.filter(r=>Number(r.bonus)>0);
}
function renderResistanceLabels(){
 const panel=$('nexDefResLabels');
 if(!panel)return;
 const automatic=automaticResistanceRows();
 const autoPanel=$('nexDefAutoResLabels');
 const autoSignature=JSON.stringify(automatic);
 if(autoPanel&&autoPanel.dataset.resSignature!==autoSignature){
  autoPanel.dataset.resSignature=autoSignature;
  autoPanel.innerHTML=automatic.map(r=>'<span class="nex-def-role" title="'+escape(r.source)+'"><strong>RD '+Math.max(0,Number(r.bonus)||0)+' · '+escape(r.kind==='Outro'?'Geral':r.kind)+'</strong><small>· '+escape(r.source)+'</small></span>').join('');
  autoPanel.hidden=!automatic.length;
 }
 const signature=JSON.stringify(data().resistances);
 if(panel.dataset.resSignature===signature)return;
 panel.dataset.resSignature=signature;
 panel.innerHTML=data().resistances.map((r,i)=>{
  if(!r||!r.kind)return '';
  const kind=escape(r.kind==='Outro'?'Geral':r.kind),value=Math.max(0,Math.min(99,Number(r.bonus)||0));
  return '<span class="nex-def-role">'+ 'RD '+value+' · '+kind+' <button type="button" data-edit-res-label="'+i+'" aria-label="Editar RD '+kind+'" title="Editar RD"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/></svg></button> <button type="button" data-remove-res-label="'+i+'" aria-label="Remover RD '+kind+'" title="Remover RD"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></span>';
 }).join('');
}
function updateReadout(){
 const d=data(),base=profs(),all=new Set([...base,...d.extraProficiencies.filter(x=>names.includes(x))]);
 const profLabel=$('nexDefProfLabels');
 if(profLabel)profLabel.innerHTML=[...all].map(x=>'<span class="nex-def-role">'+escape(x)+(base.has(x)?'<small title="Concedida pela classe ou poder (não removível aqui)">· Automática</small>':' <button type="button" data-remove-prof="'+escape(x)+'" aria-label="Remover proficiência '+escape(x)+'" title="Remover proficiência extra">×</button>')+'</span>').join('');
 origin.prof.value=[...all].join(', ');
 state.proficiencies=origin.prof.value;
 const armor=$('nexDefArmorDisplay');
 if(armor){
  const linked=inventorySelection(d);
  const lacking=d.armor&&!allowedArmor(all,d.armor);
  const shieldUntrained=linked.shield&&!all.has('Proteções pesadas');
  const note=[];
  if(lacking||shieldUntrained)note.push('🔒 Sem proficiência: –2d20 em testes de Força e Agilidade.');
  if(linked.active?.kind==='pesada')note.push('Proteção pesada: RD 2 (balístico, corte, impacto e perfuração), –5 em perícias afetadas por carga.');
  $('nexDefArmorNote').textContent=note.join(' ')||(linked.inventory.some(i=>i.kind!=='escudo')?'Escolha uma proteção do inventário para vestir.':'Nenhuma proteção no inventário. Adicione uma na categoria Proteções.');
 }
}
function render(){
 const d=data(),base=profs(),all=new Set([...base,...d.extraProficiencies.filter(x=>names.includes(x))]);
 const armor=$('nexDefArmor');
 const linked=inventorySelection(d);
 // Recalcula ao adicionar/remover/vestir itens, sem manter defesa de proteção removida.
 const equippedName=linked.active?linked.active.name:'';
 const equippedBase=(linked.active?linked.active.bonus:0)+(linked.shield?2:0);
 if(state.protectionName!==equippedName||Number(state.protectionDefense)!==equippedBase){
  state.protectionName=equippedName;
  state.protectionDefense=equippedBase;
  origin.armor.value=equippedName;
  const defenseInput=$('nex20ArmorBonus');if(defenseInput)defenseInput.value=equippedBase;
  if(typeof save==='function')save();
 }
 const available=linked.inventory.filter(x=>x.kind!=='escudo');
 const display=$('nexDefArmorDisplay');
 display.textContent=linked.active
  ? linked.active.name+' · Defesa +'+(linked.active.bonus+linked.active.improvementBonus)
  : available.length
   ? 'Nenhuma equipada · No inventário: '+available.map(x=>x.name).join(', ')
   : 'Sem proteção';
 display.title='Proteção definida pelos itens equipados no Inventário. Não é possível alterar aqui.';
 $('nexDefExtraProf').innerHTML='<option value="">Escolha uma proficiência extra</option>'+names.filter(x=>!all.has(x)).map(x=>'<option>'+escape(x)+'</option>').join('');
 updateReadout();
 const rows=$('nexDefResList');
 renderResistanceLabels();
 const editing=resistanceEditorIndex!==null;
 const r=resistanceEditorIndex===-1?{kind:'Físico',bonus:0,source:''}:d.resistances[resistanceEditorIndex];
 rows.innerHTML=editing&&r?'<div class="nex-def-resrow" data-res-editor><select aria-label="Tipo de RD">'+types.map(t=>'<option'+(t===r.kind?' selected':'')+'>'+escape(t)+'</option>').join('')+'</select><input type="number" min="0" max="99" aria-label="Valor da RD" value="'+Math.max(0,Number(r.bonus)||0)+'"><button type="button" data-res-cancel aria-label="Cancelar resistência">×</button><input data-source type="text" maxlength="120" aria-label="Origem da RD" placeholder="Fonte: poder, item ou efeito" value="'+escape(r.source||'')+'"><button type="button" data-res-save style="grid-column:1/-1">Salvar RD</button></div>':'';
 $('nexDefAddRes').hidden=editing||d.resistances.length>=15;
}
function persist(){
 const d=data(),p=new Set([...profs(),...d.extraProficiencies.filter(x=>names.includes(x))]);
 const linked=inventorySelection(d);
 state.protectionName=linked.active?linked.active.name:'';
 state.protectionDefense=(linked.active?linked.active.bonus:0)+(linked.shield?2:0);
 origin.armor.value=state.protectionName;
 const hiddenBonus=$('nex20ArmorBonus');if(hiddenBonus)hiddenBonus.value=state.protectionDefense;
 const manualRes=d.resistances.map(r=>r.kind+(r.bonus?' '+r.bonus:'')+(r.source?' · '+r.source:'')).join('; ');
 const heavyRes=linked.active?.kind==='pesada'?heavyResistances.map(t=>t+' 2 (Proteção pesada)').join('; '):'';
 origin.resist.value=[manualRes,heavyRes].filter(Boolean).join('; ');
 state.resistances=origin.resist.value;
 origin.prof.value=[...p].join(', ');
 state.proficiencies=origin.prof.value;
 if(typeof save==='function')save();
 if(typeof renderStats==='function')renderStats();
}
$('nexDefProfLabels').addEventListener('click',event=>{
 const button=event.target.closest('button[data-remove-prof]');
 if(!button)return;
 const d=data(),name=button.dataset.removeProf;
 // A proficiência automática da classe/poder nunca é apagada.
 if(profs().has(name))return;
 d.extraProficiencies=d.extraProficiencies.filter(x=>x!==name);
 persist();render();
});
$('nexDefAddProf').addEventListener('click',()=>{
 const v=$('nexDefExtraProf').value,d=data();
 if(v&&names.includes(v)&&!d.extraProficiencies.includes(v)){d.extraProficiencies.push(v);persist();render();}
});
$('nexDefResLabels').addEventListener('click',event=>{
 const edit=event.target.closest('button[data-edit-res-label]');
 if(edit){resistanceEditorIndex=Number(edit.dataset.editResLabel);render();return;}
 const remove=event.target.closest('button[data-remove-res-label]');
 if(!remove)return;
 const index=Number(remove.dataset.removeResLabel);
 if(!Number.isInteger(index)||index<0||index>=data().resistances.length)return;
 data().resistances.splice(index,1);
 if(resistanceEditorIndex===index)resistanceEditorIndex=null;
 else if(resistanceEditorIndex!==null&&resistanceEditorIndex>index)resistanceEditorIndex--;
 persist();render();
});
$('nexDefAddRes').addEventListener('click',()=>{
 if(data().resistances.length>=15)return;
 resistanceEditorIndex=-1;render();
});
$('nexDefResList').addEventListener('click',event=>{
 if(event.target.closest('[data-res-cancel]')){resistanceEditorIndex=null;render();return;}
 if(!event.target.closest('[data-res-save]'))return;
 const row=$('nexDefResList').querySelector('[data-res-editor]');
 if(!row)return;
 const record={
  kind:row.querySelector('select').value,
  bonus:Math.max(0,Math.min(99,Math.floor(Number(row.querySelector('input[type=number]').value)||0))),
  source:row.querySelector('input[data-source]').value.slice(0,120)
 };
 if(resistanceEditorIndex===-1)data().resistances.push(record);
 else if(resistanceEditorIndex!==null&&data().resistances[resistanceEditorIndex])data().resistances[resistanceEditorIndex]=record;
 resistanceEditorIndex=null;
 persist();render();
});
document.addEventListener('change',event=>{
 if(event.target.id==='class'||event.target.id==='origin')queueMicrotask(()=>{render();});
});
const powerList=$('powerList');
if(powerList)new MutationObserver(()=>{updateReadout();renderResistanceLabels();}).observe(powerList,{childList:true});
// Atualiza apenas as opções do seletor quando o inventário é redesenhado.
if(typeof renderInventory==='function'){
 const previousRenderInventory=renderInventory;
 renderInventory=function(){
  const result=previousRenderInventory.apply(this,arguments);
  render();
  return result;
 };
}
document.addEventListener('change',event=>{
 if(!event.target.closest?.('[data-nex-item-equipped]'))return;
 queueMicrotask(()=>{
  const d=data(),linked=inventorySelection(d);
  persist();
  render();
 });
});
// Recalcula após alterações de PV, NEX, poderes e efeitos temporários.
if(typeof renderStats==='function'){
 const previousRenderStats=renderStats;
 renderStats=function(){
  const result=previousRenderStats.apply(this,arguments);
  renderResistanceLabels();
  return result;
 };
}
document.addEventListener('input',()=>queueMicrotask(renderResistanceLabels));
document.addEventListener('change',()=>queueMicrotask(renderResistanceLabels));
document.addEventListener('click',()=>queueMicrotask(renderResistanceLabels));
// Também cobre atualizações assíncronas e troca de ficha sem evento de formulário.
setInterval(()=>{const panel=$('nexDefAutoResLabels');if(panel&&panel.closest('#sheetScreen')?.getClientRects().length)renderResistanceLabels();},400);
data();
// A proteção é derivada exclusivamente dos itens do inventário; fichas antigas são mantidas.
render();
})();
