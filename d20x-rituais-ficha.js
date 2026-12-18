/* NEX — Rituais: catálogo de nomes/metadados, DT automática, cartões e edição.
   Os textos explicativos são resumos próprios, não transcrições dos livros. */
(function(){
'use strict';
const root=document.getElementById('rituals'),list=document.getElementById('ritualList');
if(!root||!list||typeof state==='undefined'||typeof maxValues!=='function')return;

/* NEX: símbolos originais do arquivo Rituais.zip.
   O atlas é 8x8, e a posição é escolhida a partir do nome e do elemento. */
const nexRitualArtNames=["Alterar Memória","Amaldiçoar Arma com Morte","Amaldiçoar Arma com Sangue","Amaldiçoar Tecnologia","Aprimoramento Mental","Armadura de Sangue","Chamas do Caos","Cicatrização","Cinerária","Coincidência Forçada","Compreensão Paranormal","Consumir Manacial","Contato Paranormal","Controle Mental (Absorção)","Controle Mental (Emissão)","Controle mental absorção","Controle Mental emissão","Convocação Instantânea","Corpo Adaptado","Decadência","Definhar","Desacelerar Impacto","Descarnar","Distorcer Aparência","Distorção Temporal","Eco Espiral","Eletrocussão","Enfeitiçar","Esconder dos Olhos","Espirais da Perdição","Forma Monstruosa","Fortalecimento Sensorial","Físico Aprimorado","Hemofagia","Inexistir","Invólucro de Carne","Ligação Telepática (Absorção)","Ligação Telepática (Emissão)","Localização","Luz","Mergulho Mental","Miasma Entrópico","Nuvem de Cinzas","Ouvir os Surrurros","Paradoxo","Polarização Caótica","Possessão","Rejeitar Névoa","Salto Fantasma","Sopro do Caos","Tela de Ruído","Teletransporte","Terceiro Olho","Transfigurar Água","Transfusão Vital","Velocidade Mortal","Vomitar Pestes","Vínculo de Sangue 1","Vínculo de Sangue 2","Zerar Entropia","Âncora Temporal","Ódio Incontrolável"];
const nexRitualArtNorm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
const nexRitualArtIndexes=new Map(nexRitualArtNames.map((name,i)=>[nexRitualArtNorm(name),i]));
const nexRitualArtStyle=document.createElement('link');
nexRitualArtStyle.id='nex-ritual-art-sheet-20261123';
nexRitualArtStyle.rel='stylesheet';
nexRitualArtStyle.href='./d20x-ritual-art-symbols.css?v=20261123art64';
document.head.appendChild(nexRitualArtStyle);
function nexRitualArtIndexFor(ritual){
 const name=nexRitualArtNorm(ritual?.name);
 const element=nexRitualArtNorm(ritual?.element);
 if(name==='amaldicoar arma'){
  // O ZIP tem variantes próprias para Morte e Sangue.
  // Conhecimento e Energia usam uma das imagens disponíveis, sem duplicar as duas linhas.
  return ({morte:1,sangue:2,conhecimento:1,energia:2})[element] ?? 1;
 }
 if(name==='ouvir os sussurros')return nexRitualArtIndexes.get('ouvir os surrurros');
 if(name==='controle mental')return 13;
 if(name==='ligacao telepatica')return 36;
 if(name==='vinculo de sangue')return 57;
 return nexRitualArtIndexes.get(name);
}
function nexRitualArtHTML(ritual){
 if(canonical(ritual.name)==='amaldicoar arma')return '';
 const index=nexRitualArtIndexFor(ritual);
 if(!Number.isInteger(index)||index<0||index>=nexRitualArtNames.length)return '';
 const col=index%8,row=Math.floor(index/8);
 const x=(100*col/7).toFixed(5),y=(100*row/7).toFixed(5);
 return '<span class="nex-ritual-art-symbol" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>';
}

const BASE=[{"name":"Amaldiçoar Arma","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Compreensão Paranormal","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Enfeitiçar","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Perturbação","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Ouvir os Sussurros","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Tecer Ilusão","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Terceiro Olho","circle":1,"element":"Conhecimento","source":"Livro básico"},{"name":"Amaldiçoar Arma","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Amaldiçoar Tecnologia","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Coincidência Forçada","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Eletrocussão","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Embaralhar","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Luz","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Polarização Caótica","circle":1,"element":"Energia","source":"Livro básico"},{"name":"Amaldiçoar Arma","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Cicatrização","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Consumir Manancial","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Decadência","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Definhar","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Espirais da Perdição","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Nuvem de Cinzas","circle":1,"element":"Morte","source":"Livro básico"},{"name":"Amaldiçoar Arma","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Arma Atroz","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Armadura de Sangue","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Corpo Adaptado","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Distorcer Aparência","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Fortalecimento Sensorial","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Ódio Incontrolável","circle":1,"element":"Sangue","source":"Livro básico"},{"name":"Cinerária","circle":1,"element":"Medo","source":"Livro básico"},{"name":"Aprimorar Mente","circle":2,"element":"Conhecimento","source":"Livro básico"},{"name":"Detecção de Ameaças","circle":2,"element":"Conhecimento","source":"Livro básico"},{"name":"Esconder dos Olhos","circle":2,"element":"Conhecimento","source":"Livro básico"},{"name":"Invadir Mente","circle":2,"element":"Conhecimento","source":"Livro básico"},{"name":"Localização","circle":2,"element":"Conhecimento","source":"Livro básico"},{"name":"Chamas do Caos","circle":2,"element":"Energia","source":"Livro básico"},{"name":"Contenção Fantasmagórica","circle":2,"element":"Energia","source":"Livro básico"},{"name":"Dissonância Acústica","circle":2,"element":"Energia","source":"Livro básico"},{"name":"Sopro do Caos","circle":2,"element":"Energia","source":"Livro básico"},{"name":"Tela de Ruído","circle":2,"element":"Energia","source":"Livro básico"},{"name":"Desacelerar Impacto","circle":2,"element":"Morte","source":"Livro básico"},{"name":"Eco Espiral","circle":2,"element":"Morte","source":"Livro básico"},{"name":"Paradoxo","circle":2,"element":"Morte","source":"Livro básico"},{"name":"Miasma Entrópico","circle":2,"element":"Morte","source":"Livro básico"},{"name":"Velocidade Mortal","circle":2,"element":"Morte","source":"Livro básico"},{"name":"Aprimorar Físico","circle":2,"element":"Sangue","source":"Livro básico"},{"name":"Descarnar","circle":2,"element":"Sangue","source":"Livro básico"},{"name":"Flagelo de Sangue","circle":2,"element":"Sangue","source":"Livro básico"},{"name":"Hemofagia","circle":2,"element":"Sangue","source":"Livro básico"},{"name":"Transfusão Vital","circle":2,"element":"Sangue","source":"Livro básico"},{"name":"Proteção contra Rituais","circle":2,"element":"Medo","source":"Livro básico"},{"name":"Rejeitar Névoa","circle":2,"element":"Medo","source":"Livro básico"},{"name":"Alterar Memória","circle":3,"element":"Conhecimento","source":"Livro básico"},{"name":"Contato Paranormal","circle":3,"element":"Conhecimento","source":"Livro básico"},{"name":"Mergulho Mental","circle":3,"element":"Conhecimento","source":"Livro básico"},{"name":"Vidência","circle":3,"element":"Conhecimento","source":"Livro básico"},{"name":"Convocação Instantânea","circle":3,"element":"Energia","source":"Livro básico"},{"name":"Salto Fantasma","circle":3,"element":"Energia","source":"Livro básico"},{"name":"Transfigurar Água","circle":3,"element":"Energia","source":"Livro básico"},{"name":"Transfigurar Terra","circle":3,"element":"Energia","source":"Livro básico"},{"name":"Âncora Temporal","circle":3,"element":"Morte","source":"Livro básico"},{"name":"Poeira da Podridão","circle":3,"element":"Morte","source":"Livro básico"},{"name":"Tentáculos de Lodo","circle":3,"element":"Morte","source":"Livro básico"},{"name":"Zerar Entropia","circle":3,"element":"Morte","source":"Livro básico"},{"name":"Ferver Sangue","circle":3,"element":"Sangue","source":"Livro básico"},{"name":"Forma Monstruosa","circle":3,"element":"Sangue","source":"Livro básico"},{"name":"Purgatório","circle":3,"element":"Sangue","source":"Livro básico"},{"name":"Vomitar Pestes","circle":3,"element":"Sangue","source":"Livro básico"},{"name":"Dissipar Ritual","circle":3,"element":"Medo","source":"Livro básico"},{"name":"Controle Mental","circle":4,"element":"Conhecimento","source":"Livro básico"},{"name":"Inexistir","circle":4,"element":"Conhecimento","source":"Livro básico"},{"name":"Possessão","circle":4,"element":"Conhecimento","source":"Livro básico"},{"name":"Alterar Destino","circle":4,"element":"Energia","source":"Livro básico"},{"name":"Deflagração de Energia","circle":4,"element":"Energia","source":"Livro básico"},{"name":"Teletransporte","circle":4,"element":"Energia","source":"Livro básico"},{"name":"Convocar o Algoz","circle":4,"element":"Morte","source":"Livro básico"},{"name":"Distorção Temporal","circle":4,"element":"Morte","source":"Livro básico"},{"name":"Fim Inevitável","circle":4,"element":"Morte","source":"Livro básico"},{"name":"Capturar o Coração","circle":4,"element":"Sangue","source":"Livro básico"},{"name":"Invólucro de Carne","circle":4,"element":"Sangue","source":"Livro básico"},{"name":"Vínculo de Sangue","circle":4,"element":"Sangue","source":"Livro básico"},{"name":"Canalizar o Medo","circle":4,"element":"Medo","source":"Livro básico"},{"name":"Conhecendo o Medo","circle":4,"element":"Medo","source":"Livro básico"},{"name":"Lâmina do Medo","circle":4,"element":"Medo","source":"Livro básico"},{"name":"Medo Tangível","circle":4,"element":"Medo","source":"Livro básico"},{"name":"Presença do Medo","circle":4,"element":"Medo","source":"Livro básico"}];
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const costByCircle={1:1,2:3,3:6,4:10};
// Os guias por nome, elemento e círculo são a fonte única de descrições do catálogo básico.

const circleAccess=()=>typeof nex12RitualAllowed==='function'?nex12RitualAllowed():1;
const canonical=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Os cinco rituais de Medo do livro base são recompensas exclusivas de trilha (NEX 99%).
const exclusiveTrailRituals=Object.freeze({'canalizar o medo':'Conduíte','conhecendo o medo':'Graduado','presenca do medo':'Intuitivo','medo tangivel':'Flagelador','lamina do medo':'Lâmina Paranormal'});
function trailRitualRequirement(r){
 if(canonical(r?.element).trim()!=='medo'||Number(r?.circle)!==4)return '';
 const name=canonical(r?.name).trim();
 return Object.prototype.hasOwnProperty.call(exclusiveTrailRituals,name)?exclusiveTrailRituals[name]:'';
}
function trailRitualAvailable(r){
 const trail=trailRitualRequirement(r);
 return !trail||(typeof nexTrailIs==='function'&&nexTrailIs('Ocultista',trail,99));
}
window.NEX_TRAIL_RITUAL_REQUIREMENT=trailRitualRequirement;
window.NEX_TRAIL_RITUAL_AVAILABLE=trailRitualAvailable;
const ritualMetaKey=r=>[canonical(r.name),canonical(r.element),Number(r.circle)||1].join('|');
const RITUAL_METADATA=new Map((window.NEX_RITUAL_META||[]).map(r=>[ritualMetaKey(r),r]));
const ritualMetaFor=r=>RITUAL_METADATA.get(ritualMetaKey(r))||{};
function usefulRitualText(value){
  const text=String(value||'').trim();
  return text&&!/^(?:Ritual de .+Confira os campos|Recurso ficcional de jogo|Consulte a publicação)/i.test(text)&&!/Confira os campos mecânicos/i.test(text)?text:'';
 }
 const ritualGuideFor=r=>usefulRitualText(window.NEX_RITUAL_GUIDES?.[ritualMetaKey(r)]?.description);

const special={
 'Alterar Destino':{execution:'Reação',range:'Pessoal',target:'Você',duration:'Instantânea',verdadeiro:'(+5 PE) A forma Verdadeira permite estender o benefício a um aliado em alcance curto.'},
 'Cicatrização':{},
 'Terceiro Olho':{},
 'Luz':{},
 'Embaralhar':{},
 'Tecer Ilusão':{}
};
let cachedCatalogue=null;
function catalogue(){
 if(!cachedCatalogue){
  cachedCatalogue=buildCatalogue();
  queueMicrotask(()=>{cachedCatalogue=null;});
 }
 return cachedCatalogue;
}
function buildCatalogue(){
 const result=BASE.map((b,i)=>({...b,key:'base:'+i,...special[b.name],...ritualMetaFor(b),description:ritualGuideFor(b)||'',summaryKind:'Resumo de consulta; efeitos condicionais podem exigir conferência.'}));
 for(const r of window.NEX_SAH?.rituals||[]){
   if(!r?.name)continue;
   result.push({name:r.name,circle:Number(r.circle)||1,element:r.element||'Conhecimento',source:'Sobrevivendo ao Horror',description:ritualGuideFor(r)||usefulRitualText(r.description)||'',key:'sah:'+r.name,...ritualMetaFor(r)});
 }
 for(const r of window.NEX_ARQUIVOS?.rituals||[]){
   if(!r?.name)continue;
   result.push({name:r.name,circle:Number(r.circle)||1,element:r.element||'Conhecimento',source:r.source||('Arquivos Secretos · '+r.month+'/2026 · p. '+r.page),
     description:ritualGuideFor(r)||usefulRitualText(r.description)||'',ritualType:r.ritualType||'Suporte',otherElement:r.otherElement||'',
     key:'arquivos:'+r.month+':'+r.name});
 }
 const hb=window.NEX51?.readLibrary?.()||[];
 for(const r of hb.filter(x=>x?.type==='ritual'&&x?.name)){
   result.push({...r,source:'Homebrew',key:'hb:'+r.id,description:r.effect||r.description||''});
 }
 return result;
}
function metadata(record){
 const src=record.source||'Personalizado';
 const isCustom=/^(?:Homebrew|Personalizado)$/i.test(src)&&! /^(?:base:|sah:|arquivos:)/.test(String(record.catalogKey||''));
 const catalog=catalogue();
 const match=catalog.find(x=>x.key===record.catalogKey)||(!isCustom?catalog.find(x=>x.source===src&&x.name===record.name&&x.element===record.element&&x.circle===Number(record.circle)):undefined);
 const official=!!match&&!/^(?:Homebrew|Personalizado)$/i.test(match.source||'');
 const resolved={...match,...record,source:official?match.source:(record.source||match?.source||src)};
 for(const field of ['execution','range','target','duration','resistance','discente','verdadeiro']){
  if(official&&Object.prototype.hasOwnProperty.call(match,field))resolved[field]=match[field]||'';
  else if(!String(resolved[field]??'').trim())resolved[field]=match?.[field]||'';
 }
 if(!String(resolved.note??'').trim())resolved.note=match?.description||'';
 const guide=ritualGuideFor(resolved);
 if(official){resolved.guide=guide||usefulRitualText(match.description)||'';if(!usefulRitualText(resolved.note))resolved.note=resolved.guide;}
 return resolved;
}
function ritualDT(){const limit=Math.max(0,Number(maxValues().peLimit)||0);const pre=Math.max(0,Number(state.attributes?.pre)||0);return 10+limit+pre+(Number(state.ritualDtBonus)||0)+(state.class==='Ocultista'&&state.trailByClass?.Ocultista==='Graduado'&&Number(state.nex)>=65?5:0);}
for(const child of [...root.children]){if(child!==list)child.hidden=true;}
const controls=document.createElement('div');controls.id='nexRitualsControls';
const headerStyle=document.createElement('style');
headerStyle.textContent=`
#sheetScreen .ritual-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px 16px;padding:2px 0 12px;border-bottom:1px solid #302e31;margin-bottom:10px}
#sheetScreen .ritual-toolbar :is(.ritual-buttons,.ritual-values,.ritual-value){display:flex;align-items:center;gap:7px;margin:0;min-width:0}
#sheetScreen .ritual-toolbar .ritual-values{gap:14px}
#sheetScreen .ritual-toolbar .ritual-value{font-size:12px;font-weight:600;color:#ccc6cb;white-space:nowrap;flex-direction:row}
#sheetScreen .ritual-toolbar .ritual-buttons button.btn{width:auto!important;min-width:0!important;height:34px!important;min-height:34px!important;box-sizing:border-box;margin:0!important;padding:0 12px!important;border-radius:5px!important;font-size:12px!important;white-space:nowrap}
#sheetScreen .ritual-toolbar .ritual-buttons button.primary{background:#a92837!important;color:#fff!important}
#sheetScreen .ritual-toolbar .ritual-value :is(input,output){display:grid!important;place-items:center;box-sizing:border-box!important;width:48px!important;min-width:0!important;height:34px!important;margin:0!important;padding:0 3px!important;text-align:center!important;border-radius:5px!important;border:1px solid #484449!important;background:#141316!important;color:white!important;font-size:14px!important;appearance:textfield}
#sheetScreen .ritual-toolbar input::-webkit-inner-spin-button{appearance:none}
#sheetScreen .ritual-toolbar .ritual-value output{background:#261619!important;border-color:#85313c!important;font-weight:700;font-size:16px!important}
#sheetScreen .ritual-tools-wrap{container-type:inline-size}
@container (max-width:460px){
 #sheetScreen .ritual-toolbar .ritual-buttons,#sheetScreen .ritual-toolbar .ritual-values{width:100%;justify-content:space-between}
 #sheetScreen .ritual-toolbar .ritual-buttons button.btn{flex:1}
}
`;
document.head.append(headerStyle);
controls.classList.add('ritual-tools-wrap');
controls.innerHTML='<div class="ritual-toolbar"><div class="ritual-buttons"><button class="btn primary" type="button" id="nexRitualAddButton">Adicionar</button><button type="button" class="btn" id="nexRitualNewButton">Novo ritual</button></div><div class="ritual-values"><label class="ritual-value">Bônus de DT <input type="number" id="nexRitualDTBonus" min="-50" max="50" step="1" value="0"></label><div class="ritual-value">DT <output aria-label="DT de rituais" id="nexRitualDT">—</output></div></div></div><p class="nex-ritual-hint">DT = 10 + limite de PE por turno + Presença + bônus. O teste de Custo do Paranormal usa outra DT.</p>';
root.insertBefore(controls,list);
const dialog=document.createElement('dialog');dialog.id='nexRitualDialog';dialog.setAttribute('aria-label','Selecionar ou editar ritual');
dialog.innerHTML='<header><strong id="nexRitualDialogTitle">Adicionar ritual</strong><button type="button" class="btn" id="nexRitualDialogClose">✕</button></header><div id="nexRitualSelector"><div class="nex-ritual-filter"><input type="search" id="nexRitualSearch" placeholder="Buscar ritual..." aria-label="Buscar ritual"><select id="nexRitualSource" aria-label="Livro"><option value="Todos">Todos os livros</option><option>Livro básico</option><option>Sobrevivendo ao Horror</option><option value="Arquivos Secretos">Arquivos Secretos</option><option>Homebrew</option></select><select id="nexRitualCircleFilter" aria-label="Círculo"><option value="">Todos os círculos</option><option value="1">1º círculo</option><option value="2">2º círculo</option><option value="3">3º círculo</option><option value="4">4º círculo</option></select><select id="nexRitualTypeFilter" aria-label="Tipo de ritual"><option value="">Todos os tipos</option><option value="Dano">Dano</option><option value="Cura">Cura</option><option value="Suporte">Suporte</option></select></div><div id="nexRitualChoices" class="nex-ritual-choices"></div></div><form id="nexRitualEditor" hidden><input id="nexRitualEditId" type="hidden"><label>Nome<input id="nexRitualName" required maxlength="90"></label><div class="nex-ritual-fields"><label>Elemento<select id="nexRitualElement"><option>Conhecimento</option><option>Energia</option><option>Morte</option><option>Sangue</option><option>Medo</option></select></label><label>Círculo<select id="nexRitualCircle"><option value="1">1º</option><option value="2">2º</option><option value="3">3º</option><option value="4">4º</option></select></label><label>Execução<input id="nexRitualExecution" maxlength="80" placeholder="Ex.: Padrão"></label><label>Alcance<input id="nexRitualRange" maxlength="80" placeholder="Ex.: Pessoal"></label><label>Alvo<input id="nexRitualTarget" maxlength="90"></label><label>Duração<input id="nexRitualDuration" maxlength="90"></label><label>Resistência<input id="nexRitualResistance" maxlength="100"></label></div><div class="nex-ritual-fields"><label>Tipo de efeito<select id="nexRitualType"><option value="">Automático (catálogo)</option><option value="Dano">Dano</option><option value="Cura">Cura</option><option value="Buff">Suporte/Buff</option><option value="Dano + Cura">Dano + Cura</option></select></label><label>Dados Normal<input id="nexRitualDice" maxlength="24" placeholder="Ex.: 2d8+2"></label><label>Dados Discente<input id="nexRitualDiscenteDice" maxlength="24" placeholder="Ex.: 3d8+3"></label><label>Dados Verdadeiro<input id="nexRitualVerdadeiroDice" maxlength="24" placeholder="Ex.: 8d8+8"></label></div><label>Resumo e anotações<textarea id="nexRitualDescription" rows="5" maxlength="2000"></textarea></label><label>Aprimoramento Discente<textarea id="nexRitualDiscente" rows="2" maxlength="1000"></textarea></label><label>Aprimoramento Verdadeiro<textarea id="nexRitualVerdadeiro" rows="2" maxlength="1000"></textarea></label><button class="btn primary" type="submit">Salvar ritual</button></form>';
const typeFilterStyle=document.createElement('style');
typeFilterStyle.textContent='#nexRitualSelector .nex-ritual-filter{display:flex;flex-wrap:wrap;gap:8px}#nexRitualSelector .nex-ritual-filter input{flex:2 1 180px;min-width:140px}#nexRitualSelector .nex-ritual-filter select{flex:1 1 125px;min-width:115px}';
document.head.append(typeFilterStyle);
const elementPickerStyle=document.createElement('style');
elementPickerStyle.textContent=`
#nexRitualDialog #nexRitualChoices .nex-element-picker{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(230px,46%);align-items:center!important}
#nexRitualChoices .nex-element-heading{display:flex;flex-direction:column;min-width:0}
#nexRitualDialog #nexRitualChoices .nex-element-actions{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;min-width:0}
#nexRitualDialog #nexRitualChoices .nex-element-actions select[data-r-element]{margin:0!important;width:100%!important;min-width:0!important;box-sizing:border-box;height:32px!important;min-height:32px!important;max-width:none!important;padding:0 8px!important;border-radius:5px;font-size:13px;color:#eee;cursor:pointer}
#nexRitualDialog #nexRitualChoices .nex-element-actions select:focus-visible{outline:2px solid #a92837;outline-offset:2px}
#nexRitualDialog #nexRitualChoices .nex-element-actions button[data-r-element-add]{margin:0!important;box-sizing:border-box;width:max-content!important;max-width:100%!important;height:32px!important;min-height:32px!important;min-width:92px!important;padding:0 12px!important;display:inline-flex!important;align-items:center;justify-content:center;border-radius:5px!important;white-space:nowrap;font-size:12px;font-weight:700}
@media(max-width:350px){#nexRitualDialog #nexRitualChoices .nex-element-actions{grid-template-columns:minmax(0,1fr)}#nexRitualDialog #nexRitualChoices .nex-element-actions button[data-r-element-add]{width:100%!important}}
#nexRitualChoices .nex-element-actions button:disabled{opacity:.55;cursor:not-allowed}
@media(max-width:570px){#nexRitualDialog #nexRitualChoices .nex-element-picker{grid-template-columns:minmax(0,1fr)}}
`;
document.head.append(elementPickerStyle);
document.body.append(dialog);
elementPickerStyle.textContent+=`
#nexRitualDialog:has(#nexRitualSelector:not([hidden])){width:min(720px,calc(100vw - 24px))!important;max-height:88dvh!important;box-sizing:border-box;background:#19191c!important;border:1px solid #48434a!important;border-radius:12px!important;padding:16px!important;color:#fafafa}
#nexRitualDialog::backdrop{background:rgba(0,0,0,.72)}
#nexRitualDialog #nexRitualDialogTitle{font-size:17px}
#nexRitualDialog #nexRitualSelector .nex-ritual-filter{display:grid;grid-template-columns:1.5fr repeat(3,1fr);gap:8px;margin:12px 0}
#nexRitualDialog #nexRitualSelector :is(input,select){min-width:0;width:100%;box-sizing:border-box;background:#101013;color:#eee;border:1px solid #444149;border-radius:6px;height:38px;padding:0 8px}
#nexRitualDialog #nexRitualSelector :is(input,select):focus{outline:1px solid #a92837}
#nexRitualDialog #nexRitualCircleFilter:disabled{opacity:1;color:#ddd}
#nexRitualDialog #nexRitualChoices{max-height:54dvh!important;overflow:auto;overscroll-behavior:contain}
#nexRitualDialog #nexRitualChoices .nex-ritual-option{background:#212125!important;border:1px solid #38383f!important;border-radius:8px!important;padding:12px!important;margin:0 0 7px;gap:10px}
#nexRitualDialog #nexRitualChoices .nex-ritual-option:hover{border-color:#a92837!important}
#nexRitualDialog #nexRitualChoices .nex-ritual-option strong{font-size:14px;color:#fff}
#nexRitualDialog #nexRitualChoices .nex-ritual-option small{display:block;line-height:1.45;font-size:12px;color:#c8c5cb;margin-top:3px}
#nexRitualDialog #nexRitualChoices button:not(:disabled){background:#a92837!important;color:white!important;flex-shrink:0}
@media(max-width:620px){#nexRitualDialog #nexRitualSelector .nex-ritual-filter{grid-template-columns:repeat(3,minmax(0,1fr))!important}#nexRitualSearch{grid-column:1/-1}#nexRitualDialog #nexRitualSelector select{font-size:12px;padding:0 3px}#nexRitualDialog #nexRitualChoices{max-height:48dvh!important}}
`;
function show(){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.open=true;}
function close(){if(typeof dialog.close==='function')dialog.close();else dialog.open=false;}
function ritualTypes(r){
 const key=[canonical(r.name),canonical(r.element),Number(r.circle)||1].join('|');
 const data=window.NEX_RITUAL_EFFECTS?.[key];
 if(Array.isArray(data?.categories)&&data.categories.length)return data.categories;
 const type=String(r.ritualType||data?.type||'Suporte');
 return type==='Dano + Cura'?['Dano','Cura']:[type==='Buff'?'Suporte':type];
}
let selection=null;
const circleSelect=$('nexRitualCircleFilter'),allCircles=circleSelect.innerHTML;
function resetSelection(){
 if(!selection)return;
 selection=null;circleSelect.innerHTML=allCircles;circleSelect.disabled=false;
 $('nexRitualSearch').value='';$('nexRitualSource').value='Todos';$('nexRitualTypeFilter').value='';
}
dialog.addEventListener('close',()=>{if(!dialog.open)resetSelection();});
window.D20XChooseRitual=cfg=>{
 resetSelection();selection=cfg;
 const cs=cfg.circles;
 circleSelect.innerHTML=(cs.length>1?'<option value="">Círculos disponíveis</option>':'')+cs.map(n=>'<option value="'+n+'">'+n+'º círculo</option>').join('');
 circleSelect.disabled=cs.length===1;
 $('nexRitualSearch').value='';$('nexRitualSource').value='Todos';$('nexRitualTypeFilter').value='';
 $('nexRitualEditor').hidden=true;$('nexRitualSelector').hidden=false;
 $('nexRitualDialogTitle').textContent=cfg.title;renderChoices();show();$('nexRitualSearch').focus();
};
function renderChoices(){
 const q=canonical($('nexRitualSearch').value.trim()),src=$('nexRitualSource').value,circle=$('nexRitualCircleFilter').value,kind=$('nexRitualTypeFilter').value;
 const options=catalogue().filter(r=>!trailRitualRequirement(r)&&(!selection||selection.eligible(r))&&(src==='Todos'||(src==='Arquivos Secretos'?String(r.source||'').startsWith('Arquivos Secretos'):r.source===src))&&(!circle||String(r.circle)===circle)&&(!kind||ritualTypes(r).includes(kind))&&(!q||canonical(r.name+' '+r.element+' '+r.source).includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.circle-b.circle);
 const isElementChoice=r=>r.source==='Livro básico'&&canonical(r.name)==='amaldicoar arma';
 const variants=options.filter(isElementChoice);
 const grouped=options.filter((r,i)=>!isElementChoice(r)||i===options.findIndex(isElementChoice));
 $('nexRitualChoices').innerHTML=grouped.length?grouped.map(r=>{
  if(isElementChoice(r)){
   const knownElements=laminaRitualRecords().map(x=>canonical(x.element));
   const available=selection?variants:variants.filter(v=>!knownElements.includes(canonical(v.element)));
   if(!available.length)return '<div class="nex-ritual-option"><div><strong>Amaldiçoar Arma</strong><small>1º círculo · Livro básico</small></div><button disabled class="btn sm">Adicionado</button></div>';
   return '<div class="nex-ritual-option nex-element-picker"><div class="nex-element-heading"><strong>Amaldiçoar Arma</strong><small>1º círculo · Livro básico</small>'+(!selection&&knownElements.length?'<small>Aprendido: '+esc([...new Set(laminaRitualRecords().map(x=>x.element))].join(', '))+'</small>':'')+'</div><div class="nex-element-actions"><select data-r-element aria-label="Elemento do ritual"><option value="">Selecione o elemento</option>'+available.map(v=>'<option value="'+esc(v.key)+'">'+esc(v.element)+'</option>').join('')+'</select><button type="button" aria-label="'+esc(selection?.elementAction||'Adicionar')+' Amaldiçoar Arma" data-r-element-add class="btn sm" disabled>'+(available.length?esc(selection?.elementAction||'Adicionar'):'Adicionado')+'</button></div></div>';
  }
  const locked=state.class==='Ocultista'&&r.circle>circleAccess();
  const already=!selection&&state.rituals.some(x=>x.catalogKey===r.key);
  return '<div class="nex-ritual-option"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.element)+' · '+esc(r.circle)+'º círculo · '+esc(r.source)+'</small>'+(window.NEX_RITUAL_PUBLICATION?.(r)?'<small>'+esc(window.NEX_COMPACT_ABILITY_TEXT?.(r.description||r.note||'')?.summary||r.description||r.note||'Consulte a publicação oficial.')+'</small>':'')+'</div><button type="button" data-r-key="'+esc(r.key)+'" '+(locked||already?'disabled':'')+' class="btn sm">'+(already?'Adicionado':locked?'Bloqueado':'Adicionar')+'</button></div>';
 }).join(''):'<p class="nex-ritual-hint">Nenhum ritual encontrado.</p>';
}
function openSelector(){resetSelection();$('nexRitualEditor').hidden=true;$('nexRitualSelector').hidden=false;$('nexRitualDialogTitle').textContent='Adicionar ritual';renderChoices();show();}
function openEditor(r=null){resetSelection();
 const d=r?metadata(r):null;
 $('nexRitualSelector').hidden=true;$('nexRitualEditor').hidden=false;
 $('nexRitualDialogTitle').textContent=r?'Editar ritual':'Novo ritual';
 $('nexRitualEditId').value=r?.id||'';
 $('nexRitualName').value=d?.name||'';
 $('nexRitualElement').value=d?.element||'Conhecimento';
 $('nexRitualCircle').value=String(d?.circle||1);
 for(const [id,key] of [['nexRitualExecution','execution'],['nexRitualRange','range'],['nexRitualTarget','target'],['nexRitualDuration','duration'],['nexRitualResistance','resistance'],['nexRitualDescription','note'],['nexRitualDiscente','discente'],['nexRitualVerdadeiro','verdadeiro'],['nexRitualType','ritualType'],['nexRitualDice','ritualDice'],['nexRitualDiscenteDice','discenteDice'],['nexRitualVerdadeiroDice','verdadeiroDice']])$(id).value=d?.[key]||'';
 show();
}
function addRecord(template){
 if(!trailRitualAvailable(template)){toast('Ritual exclusivo de '+trailRitualRequirement(template)+' · NEX 99%.');return;}
 if(state.class==='Ocultista'&&template.circle>circleAccess())return;
 if(template.source==='Livro básico'&&canonical(template.name)==='amaldicoar arma'&&laminaRitualRecords().some(x=>canonical(x.element)===canonical(template.element))){toast('Amaldiçoar Arma desse elemento já foi aprendido.');return;}
 if(state.rituals.filter(x=>!x.gradGrant).length>=100){toast('Limite de 100 rituais na ficha.');return;}
 state.rituals.push({id:'nr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:template.name,circle:template.circle,element:template.element,extra:0,note:template.description||'',catalogKey:template.key,source:template.source,execution:template.execution||'',range:template.range||'',target:template.target||'',duration:template.duration||'',resistance:template.resistance||'',discente:template.discente||'',verdadeiro:template.verdadeiro||'',ritualType:template.ritualType||'',ritualDice:template.ritualDice||'',discenteDice:template.discenteDice||'',verdadeiroDice:template.verdadeiroDice||''});
 save();render();if(window.d20xLamina?.(10)&&canonical(template.name)==='amaldicoar arma'&&typeof renderStats==='function')renderStats();close();
}
function lines(label,value){return value?'<p><span>'+esc(label)+':</span> '+esc(value)+'</p>':'';}
function shortRitualEffect(value){
 const raw=String(value||'').trim();
 if(!raw)return 'Efeito não cadastrado. Consulte o livro ou edite o ritual.';
 const specific=raw.split(/\bParâmetros\s*:/i)[0].split(/\bAnotação da ficha\s*:/i)[0].trim();
 const clean=(specific||raw).replace(/\s+/g,' ').trim();
 if(clean.length<=250)return clean;
 const cut=clean.slice(0,247);
 const boundary=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('; '));
 return (boundary>85?cut.slice(0,boundary+1):cut.slice(0,247).trimEnd()+'…');
}
function ritualMechanicalLine(d,cost){
 const custom=/^(?:Homebrew|Personalizado)$/i.test(String(d.source||''));
 const entry=custom?null:window.NEX_RITUAL_EFFECTS?.[ritualMetaKey(d)];
 const parts=[['PE selecionados',String(cost)],['Função',custom?d.ritualType:(entry?.categories||[]).join(' / ')||d.ritualType]];
 const add=(label,value)=>{if(value)parts.push([label,value]);};
 add('Dano (normal)',d.ritualType==='Dano'&&d.ritualDice?d.ritualDice:entry?.damageDice);
 add('Cura (normal)',d.ritualType==='Cura'&&d.ritualDice?d.ritualDice:entry?.healDice);
 for(const version of ['Discente','Verdadeiro']){
  add('Dano ('+version+')',entry?.versions?.[version]);
  add('Cura ('+version+')',entry?.healVersions?.[version]);
 }
 if(entry?.healFromDamage)add('Cura','Calculada a partir do dano na ferramenta Conjurar');
 return parts.filter(([,value])=>typeof value==='string'&&value.trim()).map(([label,value])=>'<span style="display:block"><b>'+esc(label)+':</b> '+esc(value)+'</span>').join('');
}
function ritualParamLine(d){
 return [['Execução',d.execution],['Alcance',d.range],['Alvo/Área',d.target],['Duração',d.duration]]
  .filter(([,value])=>String(value||'').trim()&&!/^N[aã]o especificad/i.test(String(value)))
  .map(([label,value])=>'<strong>'+esc(label)+':</strong> '+esc(value)).join('; ');
}
function syncConduitRitual(){
 const eligible=typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Conduíte',99);
 if(!Array.isArray(state.rituals))return;
 if(!eligible){
  const remaining=state.rituals.filter(r=>!r.conduitGranted);
  if(remaining.length!==state.rituals.length){state.rituals=remaining;save();}
  return;
 }
 if(state.rituals.some(r=>r.name==='Canalizar o Medo'&&r.element==='Medo'&&Number(r.circle)===4))return;
 const t=catalogue().find(r=>r.name==='Canalizar o Medo'&&r.element==='Medo'&&Number(r.circle)===4);
 if(!t)return;
 state.rituals.push({id:'nr-conduit-'+Date.now().toString(36),name:t.name,circle:4,element:'Medo',extra:0,note:t.description||'',catalogKey:t.key,source:t.source,execution:t.execution||'',range:t.range||'',target:t.target||'',duration:t.duration||'',resistance:t.resistance||'',discente:t.discente||'',verdadeiro:t.verdadeiro||'',ritualType:t.ritualType||'',conduitGranted:true});
 save();
}
function laminaGrant(t){if(!t)return false;state.rituals.push({id:'nr-lamina-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:t.name,circle:t.circle,element:t.element,extra:0,note:t.description||'',catalogKey:t.key,source:t.source,execution:t.execution||'',range:t.range||'',target:t.target||'',duration:t.duration||'',resistance:t.resistance||'',discente:t.discente||'',verdadeiro:t.verdadeiro||'',ritualType:t.ritualType||'',laminaGranted:true});save();return true;}
function laminaRitualRecords(){
 return (Array.isArray(state.rituals)?state.rituals:[]).filter(r=>r.id&&canonical(r.name)==='amaldicoar arma'&&Number(r.circle)===1&&!/^(?:homebrew|personalizado)$/i.test(String(r.source||''))&&['sangue','morte','energia','conhecimento'].includes(canonical(r.element)));
}
window.NEX_LAMINA_RECORDS=laminaRitualRecords;
function syncLaminaLink(){
 if(!window.d20xLamina?.(10))return false;
 const known=laminaRitualRecords(),C=state.nexAutoChoices||(state.nexAutoChoices={});
 const record=known.find(r=>String(r.id)===String(C.laminaLinkedRitual))||known.find(r=>String(r.id)===String(C.laminaCastRitual))||known[0];
 if(!record){
  if(C.laminaLinkedRitual==null&&C.laminaCastRitual==null&&!C.laminaCastMovement)return false;
  delete C.laminaLinkedRitual;delete C.laminaCastRitual;C.laminaCastMovement=false;return true;
 }
 const id=String(record.id);
 if(String(C.laminaLinkedRitual)===id&&known.some(r=>String(r.id)===String(C.laminaCastRitual)))return false;
 C.laminaLinkedRitual=id;C.laminaCastRitual=id;C.laminaCastMovement=false;return true;
}
window.NEX_LAMINA_LEARN=element=>{
 if(!window.d20xLamina?.(10)||!Array.isArray(state.rituals)||laminaRitualRecords().length)return false;
 const ok=laminaGrant(catalogue().find(r=>canonical(r.name)==='amaldicoar arma'&&canonical(r.element)===canonical(element)&&Number(r.circle)===1&&r.source==='Livro básico'));
 if(ok&&syncLaminaLink())save();
 return ok;
};
function syncLaminaRitual(){
 if(!Array.isArray(state.rituals))return;
 const active=window.d20xLamina?.(10),fear=window.d20xLamina?.(99),remaining=state.rituals.filter(r=>!r.laminaGranted||(active&&r.name==='Amaldiçoar Arma')||(fear&&r.name==='Lâmina do Medo'));
 if(remaining.length!==state.rituals.length){state.rituals=remaining;save();}
 if(active&&syncLaminaLink()){save();queueMicrotask(()=>{if(typeof renderStats==='function')renderStats();});}
 if(!active){const S=state.nexAutoSceneUses,R=state.nexAutoRoundUses;if(S&&(S.laminaMalditaItem||S.laminaBuff)){delete S.laminaMalditaItem;delete S.laminaBuff;save();}if(R&&(R.laminaReady||R.laminaUsed)){delete R.laminaReady;delete R.laminaUsed;save();}}
 if(fear&&!state.rituals.some(r=>r.name==='Lâmina do Medo'&&r.element==='Medo'&&Number(r.circle)===4))laminaGrant(catalogue().find(r=>r.name==='Lâmina do Medo'&&r.element==='Medo'&&Number(r.circle)===4));
}
function syncIntuRitual(){
 const eligible=window.d20xIntuitivo?.(99);
 if(!Array.isArray(state.rituals))return;
 if(!eligible){
  if(state.ritualToolkit?.intuitivoActive){delete state.ritualToolkit.intuitivoActive;save();}
  const remaining=state.rituals.filter(r=>!r.intuGranted);
  if(remaining.length!==state.rituals.length){state.rituals=remaining;save();}
  return;
 }
 if(state.rituals.some(r=>r.name==='Presença do Medo'&&r.element==='Medo'&&Number(r.circle)===4))return;
 const t=catalogue().find(r=>r.name==='Presença do Medo'&&r.element==='Medo'&&Number(r.circle)===4);
 if(!t)return;
 state.rituals.push({id:'nr-intu-'+Date.now().toString(36),name:t.name,circle:4,element:'Medo',extra:0,note:t.description||'',catalogKey:t.key,source:t.source,execution:t.execution||'',range:t.range||'',target:t.target||'',duration:t.duration||'',resistance:t.resistance||'',discente:t.discente||'',verdadeiro:t.verdadeiro||'',ritualType:t.ritualType||'',intuGranted:true});
 save();
}
function syncFlageloRitual(){
 const eligible=typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Flagelador',99);
 if(!Array.isArray(state.rituals))return;
 if(!eligible){
  const remaining=state.rituals.filter(r=>!r.flageloGranted);
  if(remaining.length!==state.rituals.length){state.rituals=remaining;save();}
  return;
 }
 if(state.rituals.some(r=>r.name==='Medo Tangível'&&r.element==='Medo'&&Number(r.circle)===4))return;
 const t=catalogue().find(r=>r.name==='Medo Tangível'&&r.element==='Medo'&&Number(r.circle)===4);
 if(!t)return;
 state.rituals.push({id:'nr-flagelo-'+Date.now().toString(36),name:t.name,circle:4,element:'Medo',extra:0,note:t.description||'',catalogKey:t.key,source:t.source,execution:t.execution||'',range:t.range||'',target:t.target||'',duration:t.duration||'',resistance:t.resistance||'',discente:t.discente||'',verdadeiro:t.verdadeiro||'',ritualType:t.ritualType||'',flageloGranted:true});
 save();
}
function fullRitualCard(r){
 const d=metadata(r),cost=Math.max(1,(costByCircle[Number(r.circle)]||1)+Math.max(0,Number(r.extra)||0)-(typeof nexRitualPowerReduction==='function'?nexRitualPowerReduction(r,d):0));
  const blocked=state.class==='Ocultista'&&Number(r.circle)>circleAccess();
  return '<article class="nex-ritual-card" data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><details><summary><span class="nex-ritual-arrow">⌃</span><strong>'+esc(r.name)+(canonical(r.name)==='amaldicoar arma'?' · '+esc(r.element):'')+'</strong></summary>'+
   '<div class="nex-ritual-detail"><div class="nex-ritual-pill nex-ritual-'+esc(r.element)+'">'+esc(r.element).toUpperCase()+' '+esc(r.circle)+'</div>'+
   '<p class="nex-ritual-summary">'+esc(window.NEX_RITUAL_PUBLICATION?.(d)?(window.NEX_COMPACT_ABILITY_TEXT?.(d.guide||d.note||d.description||'Efeito específico não cadastrado; os parâmetros disponíveis estão abaixo.')?.summary||(d.guide||d.note||d.description||'Efeito específico não cadastrado; os parâmetros disponíveis estão abaixo.')):(d.guide||d.note||d.description||'Efeito específico não cadastrado; os parâmetros disponíveis estão abaixo.'))+'</p>'+
   '<p class="nex-ritual-params">'+ritualParamLine(d)+'</p>'+
   '<div class="nex-ritual-params" style="margin:8px 0">'+ritualMechanicalLine(d,cost)+'<span style="display:block"><b>DT:</b> '+(ritualDT()+(typeof nexRitualElementDT==='function'?nexRitualElementDT(r):0))+'</span></div>'+
   (window.NEX_LOCAL_RULE_NOTE?.('ritual:'+String(r.catalogKey||r.id||r.name),esc)||'')+
   (d.resistance?'<p class="nex-ritual-resistance">'+lines('Resistência',d.resistance)+'</p>':'')+
   (window.NEX_RITUAL_PUBLICATION?.(d)?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'')+
    (d.summaryKind?'<small class="nex-ritual-summary-kind">'+esc(d.summaryKind)+'</small>':'')+
   (d.discente?'<p class="nex-ritual-enhance"><b>Discente:</b> '+esc(d.discente)+'</p>':'')+
   (d.verdadeiro?'<p class="nex-ritual-enhance"><b>Verdadeiro:</b> '+esc(d.verdadeiro)+'</p>':'')+
   '<div class="nex-ritual-actions"><button type="button" data-ritual-remove="'+esc(r.id)+'">Remover</button><button type="button" data-ritual-edit="'+esc(r.id)+'">Editar</button></div>'+
   '<small>'+esc(d.source||'Ritual personalizado')+' · '+esc(cost)+' PE'+(blocked?' · Círculo acima do disponível':'')+'</small>'+(window.NEX_RITUAL_PUBLICATION?.(d)?'<p class="nex-ritual-hint">Fonte: '+esc(window.NEX_RITUAL_PUBLICATION(d))+' · resumo de consulta</p>':'')+'</div></details></article>';

}
list.addEventListener('toggle',e=>{
 const el=e.target;if(!el.open||!el.hasAttribute('data-test-ritual'))return;
 const r=state.rituals?.find(x=>String(x.id)===el.dataset.testRitual);if(!r)return;
 const tmp=document.createElement('template');tmp.innerHTML=fullRitualCard(r);
 el.append(tmp.content.querySelector('.nex-ritual-detail'));el.removeAttribute('data-test-ritual');
},true);
const filterStates=new WeakMap();
function filterMatch(r,q,type){
 return (!q||canonical(r.name+' '+r.element).includes(q))&&(type==='Todos'||ritualTypes(r).includes(type));
}
headerStyle.textContent+=`
#sheetScreen .ritual-searchbar input[type=search]{width:100%!important;box-sizing:border-box;height:37px;padding:8px;background:#121019;color:white;border:1px solid #694a4e;border-radius:5px;font-size:13px}
#sheetScreen .ritual-searchbar nav{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 12px}
#sheetScreen .ritual-searchbar button{border:1px solid #563a3c;border-radius:6px;background:#281c1d;color:#d2c2c3;padding:7px 13px;font-size:12px;cursor:pointer;width:auto}
#sheetScreen .ritual-searchbar button[aria-pressed=true]{background:#7a2b32;border-color:#b7545c;color:white}
#sheetScreen .ritual-searchbar :focus-visible{outline:2px solid #eb7f88;outline-offset:2px}
#sheetScreen .nex-ritual-card[hidden],#sheetScreen .ritual-searchbar [hidden]{display:none!important}
`;
function setupSearch(parent,book){
 if(!filterStates.has(state))filterStates.set(state,{});
 const filters=filterStates.get(state),f=filters[book?'book':'known']??={q:'',type:'Todos'};
 const section=book?$('gradSection'):list;
 parent.querySelector('.ritual-searchbar')?.remove();
 const bar=document.createElement('div');bar.className='ritual-searchbar';
 bar.innerHTML='<input type="search" placeholder="Buscar ritual…" aria-label="Buscar ritual '+(book?'no grimório':'na ficha')+'"><nav aria-label="Filtrar tipos de ritual">'+['Todos','Dano','Cura','Suporte'].map(type=>'<button type="button" data-kind="'+type+'">'+type+'</button>').join('')+'</nav><p hidden role="status" class="nex-ritual-hint">Nenhum ritual encontrado.</p>';
 parent.append(bar);
 const input=bar.querySelector('input');input.value=f.q;
 function apply(){
  if(!bar.isConnected)return;
  const records=book?state.graduado.book.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')):state.rituals||[];
  const q=canonical(f.q.trim());let count=0;
  bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===f.type)));
  const cards=section.querySelectorAll('article.nex-ritual-card');
  cards.forEach((card,i)=>{const r=records[i];card.hidden=!!r&&!filterMatch(r,q,f.type);if(!card.hidden)count++;});
  bar.querySelector('p').hidden=!cards.length||count>0;
 }
 input.oninput=()=>{f.q=input.value;apply();};
 bar.querySelector('nav').onclick=e=>{const b=e.target.closest('button[data-kind]');if(b){f.type=b.dataset.kind;apply();}};
 if(book)queueMicrotask(apply);else apply();
}
window.gradRitualCard=(r,actions)=>{
 const tpl=document.createElement('template');tpl.innerHTML=fullRitualCard(r);
 const card=tpl.content.firstElementChild;
 card.querySelector('details').dataset.bookId=r.id;
 card.querySelector('.nex-ritual-actions').innerHTML=actions;
 return card.outerHTML;
};
window.gradRitualHeader=(used,limit)=>{
 const copy=document.createElement('div');
 copy.className='ritual-tools-wrap';
 copy.style.padding='10px 0';
 copy.innerHTML='<div class="ritual-toolbar"><div class="ritual-buttons"><button type="button" class="btn primary" data-grad="pick">Adicionar</button><button type="button" class="btn" data-grad="custom">Novo ritual</button></div><div class="ritual-value">Rituais <output style="width:auto!important;min-width:52px!important">'+used+'/'+limit+'</output></div></div>';
 setupSearch(copy,true);
 return copy;
};
let bookEditor=null;
window.gradNewRitual=cfg=>{openEditor();bookEditor=cfg;$('nexRitualCircle').value=String(cfg.circles[0]);$('nexRitualDialogTitle').textContent='Novo ritual no grimório';};
dialog.addEventListener('close',()=>{if(!dialog.open)bookEditor=null;});
function render(){
 syncConduitRitual();syncFlageloRitual();syncIntuRitual();syncLaminaRitual();window.D20XGrad?.sync();window.D20XGrad?.section();
 // Sincroniza a ficha com Conjurar ao adicionar, editar ou remover um ritual.
 const refreshCasting=()=>window.NEX_RITUAL_TOOLS?.refresh?.();
 const can=typeof nex12CanShowRituals==='function'?nex12CanShowRituals():true;
 if(typeof nex12UpdateTabVisibility==='function')nex12UpdateTabVisibility();
 $('nexRitualDT').textContent=ritualDT();
 $('nexRitualDTBonus').value=String(Number(state.ritualDtBonus)||0);
 if(!can){controls.querySelector('.ritual-searchbar')?.remove();list.innerHTML='<p class="nex-ritual-hint">Acesso a rituais depende de classe ou habilidade específica.</p>';refreshCasting();return;}
 const visibleRituals=(state.rituals||[]).filter(trailRitualAvailable);
 list.innerHTML=visibleRituals.length?visibleRituals.map(r=>{
  if(state.d20xTestSheet){return '<article class="nex-ritual-card" data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><details data-test-ritual="'+esc(r.id)+'"><summary><span class="nex-ritual-arrow">⌃</span><strong>'+esc(r.name)+(canonical(r.name)==='amaldicoar arma'?' · '+esc(r.element):'')+'</strong></summary>'+'</details></article>';}
 return fullRitualCard(r);
 }).join(''):'<p class="nex-ritual-hint">Nenhum ritual aprendido. Clique em Adicionar para escolher um.</p>';
 setupSearch(controls,false);
 refreshCasting();
}
$('nexRitualAddButton').addEventListener('click',openSelector);
$('nexRitualNewButton').addEventListener('click',()=>openEditor());
$('nexRitualDialogClose').addEventListener('click',close);
$('nexRitualSearch').addEventListener('input',renderChoices);
$('nexRitualSource').addEventListener('change',renderChoices);
$('nexRitualCircleFilter').addEventListener('change',renderChoices);
$('nexRitualTypeFilter').addEventListener('change',renderChoices);
$('nexRitualChoices').addEventListener('change',e=>{
 if(!e.target.matches('[data-r-element]'))return;
 const button=e.target.closest('.nex-ritual-option')?.querySelector('[data-r-element-add]');if(button)button.disabled=!e.target.value;
});
$('nexRitualChoices').addEventListener('click',e=>{
 if(selection){
  const btn=e.target.closest('[data-r-key],[data-r-element-add]');if(!btn||btn.disabled)return;
  const key=btn.dataset.rKey||btn.closest('.nex-ritual-option')?.querySelector('[data-r-element]')?.value;
  const r=catalogue().find(x=>x.key===key&&!trailRitualRequirement(x)&&selection.eligible(x));if(!r)return;
  const cfg=selection;close();resetSelection();cfg.choose(r);return;
 }
 const pick=e.target.closest('[data-r-element-add]');
 if(pick&&!pick.disabled){const key=pick.closest('.nex-ritual-option')?.querySelector('[data-r-element]')?.value;const r=catalogue().find(x=>x.key===key&&canonical(x.name)==='amaldicoar arma'&&x.source==='Livro básico');if(r&&!state.rituals.some(x=>x.catalogKey===r.key||(canonical(x.name)===canonical(r.name)&&x.element===r.element&&Number(x.circle)===Number(r.circle))))addRecord(r);return;}
 const button=e.target.closest('[data-r-key]');if(!button||button.disabled)return;
 const r=catalogue().find(x=>x.key===button.dataset.rKey);if(r)addRecord(r);
});
$('nexRitualDTBonus').addEventListener('change',e=>{state.ritualDtBonus=Math.max(-50,Math.min(50,Number(e.target.value)||0));save();render();});
list.addEventListener('click',e=>{
 const edit=e.target.closest('[data-ritual-edit]'),del=e.target.closest('[data-ritual-remove]');
 if(edit){const r=state.rituals.find(x=>String(x.id)===edit.dataset.ritualEdit);if(r)openEditor(r);}
 if(del){if(state.rituals.some(r=>r.gradGrant&&String(r.id)===del.dataset.ritualRemove))return toast('Gerencie este ritual na trilha Graduado.');const refreshLamina=window.d20xLamina?.(10)&&laminaRitualRecords().some(r=>String(r.id)===del.dataset.ritualRemove);state.rituals=state.rituals.filter(x=>String(x.id)!==del.dataset.ritualRemove);save();render();if(refreshLamina&&typeof renderStats==='function')renderStats();}
});
$('nexRitualEditor').addEventListener('submit',e=>{
 e.preventDefault();
 const id=$('nexRitualEditId').value;
 const values={name:$('nexRitualName').value.trim().slice(0,90),element:$('nexRitualElement').value,circle:Number($('nexRitualCircle').value),execution:$('nexRitualExecution').value.trim(),range:$('nexRitualRange').value.trim(),target:$('nexRitualTarget').value.trim(),duration:$('nexRitualDuration').value.trim(),resistance:$('nexRitualResistance').value.trim(),note:$('nexRitualDescription').value.trim(),discente:$('nexRitualDiscente').value.trim(),verdadeiro:$('nexRitualVerdadeiro').value.trim(),ritualType:$('nexRitualType').value,ritualDice:$('nexRitualDice').value.trim(),discenteDice:$('nexRitualDiscenteDice').value.trim(),verdadeiroDice:$('nexRitualVerdadeiroDice').value.trim()};
 if(!values.name)return;
 if(!trailRitualAvailable(values))return toast('Ritual exclusivo de '+trailRitualRequirement(values)+' · NEX 99%.');
 if(state.class==='Ocultista'&&values.circle>circleAccess()){toast('Círculo não liberado para este NEX.');return;}
 if(bookEditor){
  const x={...values,source:'Personalizado',key:'custom:'+Date.now(),description:values.note};
  if(!bookEditor.eligible(x))return toast('Verifique o círculo, o elemento e as vagas no grimório.');
  const cfg=bookEditor;bookEditor=null;close();cfg.choose(x);return;
 }
 if(id){const record=state.rituals.find(x=>String(x.id)===id);if(record)Object.assign(record,values);}
 else addRecord({...values,source:'Personalizado',key:'custom:'+Date.now(),description:values.note});
 save();render();close();
});
document.addEventListener('change',e=>{if(['nex','class'].includes(e.target?.id)||e.target?.dataset?.field==='class')queueMicrotask(render);});
document.addEventListener('input',e=>{if(e.target?.dataset?.attribute==='pre'||e.target?.id==='pre')queueMicrotask(render);});
window.NEX_RITUAL_CATALOG=()=>catalogue();
window.NEX_LEARN_POWER_RITUAL=(key,maxCircle)=>{
 const cap=Math.max(1,Math.min(3,Number(maxCircle)||1));
 const template=catalogue().find(r=>r.key===key&&Number(r.circle)<=cap&&r.source!=='Homebrew');
 if(!template||state.rituals.filter(x=>!x.gradGrant).length>=100||state.rituals.some(x=>x.catalogKey===key||(x.name===template.name&&x.element===template.element&&Number(x.circle)===Number(template.circle))))return false;
 // Aquisição concedida por poder, independente do acesso de círculo da classe.
 state.rituals.push({id:'nr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:template.name,circle:template.circle,element:template.element,extra:0,note:template.description||'',catalogKey:template.key,source:template.source,execution:template.execution||'',range:template.range||'',target:template.target||'',duration:template.duration||'',resistance:template.resistance||'',discente:template.discente||'',verdadeiro:template.verdadeiro||'',ritualType:template.ritualType||'',ritualDice:template.ritualDice||'',discenteDice:template.discenteDice||'',verdadeiroDice:template.verdadeiroDice||''});
 save();render();return true;
};
window.NEX_LEARN_TRAIL_RITUAL=name=>{
 const trail=trailRitualRequirement({name,element:'Medo',circle:4});
 if(!trail||typeof nexTrailIs!=='function'||!nexTrailIs('Ocultista',trail,99)||state.rituals.filter(x=>!x.gradGrant).length>=100||state.rituals.some(x=>x.name===name))return false;
 const template=catalogue().find(r=>r.name===name&&r.element==='Medo'&&Number(r.circle)===4);
 if(!template)return false;
 const before=state.rituals.length;addRecord(template);
 return state.rituals.length>before;
};
nex12RenderRitualList=render;
document.addEventListener('change',e=>{if(e.target.matches('#n19TrailSelect,#trailSelect,[data-field="nex"],[data-field="class"]'))queueMicrotask(()=>{syncConduitRitual();syncFlageloRitual();syncIntuRitual();syncLaminaRitual();});});
render();
})();