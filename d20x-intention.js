/* D20X — official and custom optional Intention powers. */
(()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 const settings=by('d20xSettingsRules'),abilities=by('n16AbilityList'),mount=by('nex51AdvancedMount');
 if(!settings||!abilities||!mount)return;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 const button=(txt,fn)=>{const b=el('button','btn sm d20x-intention-btn',txt);b.type='button';b.addEventListener('click',fn);return b;};
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.trunc(Number(v)||0)));
 const copy=x=>JSON.parse(JSON.stringify(x));
 const style=el('style');style.textContent=`
 #d20xIntentionSection{margin:12px 0;background:#151113;border:1px solid #51303a;border-radius:7px;padding:12px}
#d20xAbilityFilters [data-d20x-ability-filter="intention"][hidden],#d20xIntentionSection[hidden],#d20xIntentionLibraryButton[hidden],#d20xIntentionDialog [hidden]{display:none!important}
 #d20xIntentionRule input{appearance:auto!important;accent-color:#a92837;width:17px!important;height:17px!important;flex:0 0 17px!important}
 .d20x-intention-head,.d20x-intention-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 .d20x-intention-head{justify-content:space-between}
 .d20x-intention-actions{width:100%;justify-content:flex-start!important}
 .d20x-intention-head h3{margin:0;font-size:15px;color:#fff}
 .d20x-intention-btn{background:#a92837!important;color:#fff!important;border:1px solid #a92837!important;border-radius:4px!important;padding:6px 10px!important;font-size:12px!important;cursor:pointer}
 .d20x-intention-btn:disabled{opacity:.55;cursor:default}
 .d20x-intention-card{background:#191316;border:1px solid #51303a;border-left:3px solid #a92837;border-radius:6px;margin:9px 0;padding:10px;color:#eee}
 .d20x-intention-card summary{cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:7px}
 .d20x-intention-card summary::-webkit-details-marker{display:none}
 .d20x-intention-card summary:after{content:'⌄';color:#e46b7a}
 .d20x-intention-card[open] summary:after{content:'⌃'}
 .d20x-intention-card p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin:8px 0}
 .d20x-intention-lock{color:#ed6d7d;font-size:12px}
 .d20x-intention-progress{height:6px;background:#33252b;border-radius:4px;overflow:hidden;margin:8px 0}
 .d20x-intention-progress span{display:block;background:#a92837;height:100%}
 #d20xIntentionDialog{width:min(92vw,640px);max-height:85vh;overflow:auto;background:#151113;color:#fff;border:1px solid #a92837;border-radius:9px;padding:16px}
 #d20xIntentionDialog::backdrop{background:#000b}
 #d20xIntentionDialog label{display:block;margin:9px 0;font-size:12px}
 #d20xIntentionDialog input,#d20xIntentionDialog textarea{width:100%;box-sizing:border-box;background:#100d0f;color:#fff;border:1px solid #51303a;border-radius:5px;padding:8px}
 #d20xIntentionDialog h3{margin:0}
 #d20xIntentionLibraryButton{margin:0}
 `;document.head.append(style);
 const rule=el('section','d20x-settings-rules');rule.id='d20xIntentionRule';
 rule.append(el('h3','','Arquivos Secretos'));
 const label=el('label','d20x-rest-check');const toggle=el('input');toggle.type='checkbox';label.append(toggle,el('span','','Poderes de Intenção'));rule.append(label,el('small','hint','Regra opcional da ficha. Desativar preserva os poderes e o progresso.'));settings.append(rule);
 const list=abilities;
 const libraryButton=button('Poderes de Intenção',()=>openDialog('library'));libraryButton.id='d20xIntentionLibraryButton';libraryButton.className='';libraryButton.setAttribute('aria-haspopup','dialog');by('nex53SkillTabs')?.append(libraryButton);
 const dialog=el('dialog');dialog.id='d20xIntentionDialog';document.body.append(dialog);
 const official=[{"id":"official-intention:desejo-diabolico","name":"Desejo Diabólico","type":"intencao","official":true,"source":"Arquivos Secretos — Fevereiro, p. 94","description":"Na cena do gatilho, uma reação substitui a rolagem por um resultado de 20 natural. Apenas uma utilização por cena.","intention":{"trigger":"Registre uma ordem cumprida em nome da entidade.","count":1,"duration":"Mesma cena","mode":"instant","sustain":0}},{"id":"official-intention:filho-da-dor","name":"Filho da Dor","type":"intencao","official":true,"source":"Arquivos Secretos — Fevereiro, p. 95","description":"Ao reagir, habilite RD 25. O efeito custa 5 PV a cada início de turno e pode ser encerrado com outra reação.","intention":{"trigger":"Registre separadamente 3 ocorrências de dano de 5 ou mais pontos.","count":3,"duration":"Até desativar","mode":"toggle","sustain":0}},{"id":"official-intention:novo-caminho","name":"Novo Caminho","type":"intencao","official":true,"source":"Arquivos Secretos — Fevereiro, p. 95","description":"Ação padrão: escolha um cadáver de pessoa e um beneficiário, ambos em alcance curto. A cura corresponde a 50% dos PV máximos do cadáver.","intention":{"trigger":"Registre uma morte humana presenciada.","count":1,"duration":"Instantânea","mode":"instant","sustain":0}},{"id":"official-intention:sabor-do-silencio","name":"Sabor do Silêncio","type":"intencao","official":true,"source":"Arquivos Secretos — Fevereiro, p. 95","description":"Durante a cena: dano adicional de 1d8 e margem de ameaça +2. Em crítico, o alvo não pode falar nem usar poderes ou rituais durante 1d4 rodadas.","intention":{"trigger":"Ação padrão: contato com o sangue de um alvo adjacente que esteja machucado.","count":1,"duration":"Até o fim da cena","mode":"toggle","sustain":0}},{"id":"official-intention:sede-de-vinganca","name":"Sede de Vingança","type":"intencao","official":true,"source":"Arquivos Secretos — Fevereiro, p. 95","description":"Reação: ataque o agressor responsável pelo gatilho. Se o gatilho for o próprio personagem, resolva a reação antes da inconsciência.","intention":{"trigger":"Registre quando você ou um aliado protegido entra em morrendo. Para o aliado, é preciso vê-lo ou ouvir seu grito.","count":1,"duration":"Instantânea","mode":"instant","sustain":0}}];
 const library=()=> (window.NEX51?.readLibrary?.()||[]).filter(x=>x.type==='intencao');
 const catalog=()=>[...official,...library()];
 const enabled=()=>state.d20xIntentionEnabled===true;
 const entries=()=>Array.isArray(state.d20xIntentions)?state.d20xIntentions.filter(x=>x&&typeof x.id==='string'&&x.definition?.intention):[];
 const editable=()=>!window.NEX_SHARED_PREVIEW_RENDERING&&enabled();
 const saveRender=()=>{save();renderStats();refresh(true);};
 let owner=null,last='',openIds=new Set();
 function updateEntry(id,fn){if(!editable())return;const next=entries().map(x=>x.id===id?fn(copy(x)):x);state.d20xIntentions=next;saveRender();}
 function refresh(force=false){
  toggle.checked=enabled();
  const filter=by('d20xAbilityFilters');
  const choice=filter?.querySelector('[data-d20x-ability-filter="intention"]');
  if(choice){choice.hidden=!enabled();if(!enabled()&&choice.getAttribute('aria-pressed')==='true')filter.querySelector('[data-d20x-ability-filter="all"]')?.click();}
  const selected=filter?.querySelector('[data-d20x-ability-filter][aria-pressed="true"]')?.dataset.d20xAbilityFilter||'all';
  const show=enabled()&&['all','intention'].includes(selected);
  libraryButton.hidden=mount.dataset.homebrewSystem!=='Ordem Paranormal';
  const sig=JSON.stringify([enabled(),entries(),Number(state.peCurrent)||0]);
  if(!force&&owner===state&&last===sig&&list.querySelectorAll('[data-d20x-intention-entry]').length===(enabled()?entries().length:0))return;
  if(owner!==state){openIds=new Set();owner=state;}
  last=sig;
  list.querySelectorAll('[data-d20x-intention-entry]').forEach(n=>n.remove());
  if(!enabled())return;
  const rows=entries();
  if(!rows.length)return;
  for(const item of rows){
   const def=item.definition,meta=def.intention,target=clamp(meta.count,1,99),progress=clamp(item.progress,0,target),active=item.active===true;
   const card=el('details','nexv16-entry nex-sheet-ability-entry');card.dataset.d20xIntentionEntry='true';card.dataset.nexAbilityId='intention:'+item.id;card.dataset.d20xAbilityCategories='intention';card.hidden=!show;card.open=openIds.has(item.id);
   card.addEventListener('toggle',()=>{if(card.open)openIds.add(item.id);else openIds.delete(item.id);});
   const summary=el('summary');summary.setAttribute('data-d20x-arrow-only','');summary.tabIndex=-1;const arrow=el('span','d20x-new-arrow d20x-toggle-arrow');arrow.setAttribute('role','button');arrow.tabIndex=0;arrow.setAttribute('aria-label','Expandir ou recolher');summary.append(arrow,el('span','nexv16-name',def.name),el('span',active?'hint':'d20x-intention-lock',active?'Ativo':progress>=target?'Disponível':'🔒 '+progress+'/'+target));card.append(summary);const detail=el('div','nexv16-detail');detail.append(el('small','hint','Categoria: Intenção'+(def.source?' · '+def.source:'')));if(def.official)detail.append(el('p','hint','Pré-requisito: contato com a Coroa de Espinhos (confirme com o mestre).'));card.append(detail);
   detail.append(el('p','','Gatilho: '+meta.trigger),el('p','',def.description||'Sem descrição.'));
   if(meta.duration)detail.append(el('p','','Duração: '+meta.duration));
   detail.append(el('p','','Progresso: '+progress+'/'+target));
   const bar=el('div','d20x-intention-progress'),fill=el('span');fill.style.width=(progress/target*100)+'%';bar.append(fill);detail.append(bar);
   const actions=el('div','d20x-intention-actions');
   const plus=button('+ Gatilho',()=>updateEntry(item.id,x=>({...x,progress:Math.min(target,progress+1)})));plus.disabled=active||progress>=target;
   actions.append(plus);
   if(meta.mode!=='instant'){const activate=button(active?'Desativar':'Ativar',()=>updateEntry(item.id,x=>({...x,active:!active,progress:active?0:progress})));activate.disabled=!active&&progress<target;actions.append(activate);}
   if(def.id==='official-intention:filho-da-dor'&&active)detail.append(el('p','hint','RD 25 e perda de 5 PV por turno: aplique manualmente.'));
   const cost=clamp(meta.sustain,0,99);
   if(cost){const sustain=button('Sustentar · '+cost+' PE',()=>{if(!editable()||!active||Number(state.peCurrent)<cost)return;state.peCurrent=Number(state.peCurrent)-cost;saveRender();});sustain.disabled=!active||Number(state.peCurrent)<cost;actions.append(sustain);}
   actions.append(button('↻ Resetar',()=>updateEntry(item.id,x=>({...x,active:false,progress:0}))));
   const remove=button('Remover',()=>{if(!editable())return;state.d20xIntentions=entries().filter(x=>x.id!==item.id);saveRender();});remove.style.setProperty('margin-left','auto','important');actions.append(remove);
   detail.append(actions);list.append(card);
  }
  if(typeof d20xApplyAbilityFilter==='function')d20xApplyAbilityFilter();
 }
 toggle.addEventListener('change',()=>{if(window.NEX_SHARED_PREVIEW_RENDERING)return;state.d20xIntentionEnabled=toggle.checked;saveRender();});
 function openDialog(mode){
  if(mode==='sheet'&&!editable())return;
  if(mode==='library'&&mount.dataset.homebrewSystem!=='Ordem Paranormal')return;
  renderDialog(mode);if(!dialog.open)dialog.showModal();
 }
 function renderDialog(mode,editing=null){
  dialog.replaceChildren();
  const head=el('div','d20x-intention-head');head.append(el('h3','',mode==='sheet'?'Adicionar poder de intenção':'Homebrew · Poderes de Intenção'),button('Fechar',()=>dialog.close()));dialog.append(head);
  const note=el('p','hint','Definições personalizadas. Gatilhos são registrados manualmente; os efeitos narrativos devem ser aplicados pelo jogador ou mestre.');dialog.append(note);
  if(mode==='sheet'){
   const selected=new Set(entries().map(x=>x.definition.id));
   for(const def of library()){
    const card=el('div','d20x-intention-card');card.append(el('strong','',def.name),el('p','',def.intention.trigger));
    const add=button('Adicionar',()=>{if(!editable()||entries().length>=50||entries().some(x=>x.definition.id===def.id))return;state.d20xIntentions=[...entries(),{id:crypto.randomUUID(),definition:copy(def),progress:0,active:false}];saveRender();dialog.close();});add.disabled=selected.has(def.id);card.append(add);dialog.append(card);
   }
   if(!library().length)dialog.append(el('p','hint','Crie um poder na biblioteca Homebrew de Ordem Paranormal.'));
   return;
  }
  const form=el('form');const fields={};
  function field(key,title,type,value,limit){const l=el('label','',title),input=el(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;if(type==='number'){input.min=key==='count'?'1':'0';input.max='99';input.step='1';}else input.maxLength=limit;input.value=value??'';input.required=['name','trigger','count'].includes(key);l.append(input);form.append(l);fields[key]=input;}
  field('name','Nome','text',editing?.name,90);
  field('trigger','Gatilho de ativação','textarea',editing?.intention?.trigger,500);
  field('count','Ocorrências necessárias','number',editing?.intention?.count??1);
  field('description','Descrição e efeito','textarea',editing?.description,2000);
  field('duration','Duração','text',editing?.intention?.duration,150);
  field('sustain','Sustentação em PE (0 = sem custo)','number',editing?.intention?.sustain??0);
  const submit=el('button','btn sm d20x-intention-btn',editing?'Salvar edição':'Salvar poder');submit.type='submit';form.append(submit);
  const status=el('p','hint');status.setAttribute('role','status');form.append(status);
  form.addEventListener('submit',e=>{e.preventDefault();try{window.NEX51.saveIntention({id:editing?.id,name:fields.name.value.trim(),description:fields.description.value,intention:{trigger:fields.trigger.value.trim(),count:clamp(fields.count.value,1,99),duration:fields.duration.value,sustain:clamp(fields.sustain.value,0,99)}});renderDialog('library');}catch(err){status.textContent=err.message;}});
  dialog.append(form);
  for(const def of library()){const card=el('div','d20x-intention-card');card.append(el('strong','',def.name),el('p','',def.intention.trigger));const actions=el('div','d20x-intention-actions');actions.append(button('Editar',()=>renderDialog('library',def)),button('Excluir',()=>{try{window.NEX51.deleteIntention(def.id);renderDialog('library');}catch(err){status.textContent=err.message;}}));card.append(actions);dialog.append(card);}
 }
 window.D20XIntentionCatalog={list:catalog,enabled,owned:def=>entries().some(x=>x.definition.id===def.id),add:def=>{if(!editable()||entries().length>=50||entries().some(x=>x.definition.id===def.id))return false;state.d20xIntentions=[...entries(),{id:crypto.randomUUID(),definition:copy(def),progress:0,active:false}];saveRender();return true;}};
 const oldRender=renderStats;renderStats=function(...args){const result=oldRender.apply(this,args);refresh();return result;};
 document.addEventListener('click',e=>{if(e.target.closest('[data-d20x-settings-tab="rules"]'))refresh(true);});
 new MutationObserver(()=>{libraryButton.hidden=mount.dataset.homebrewSystem!=='Ordem Paranormal';}).observe(mount,{attributes:true,attributeFilter:['data-homebrew-system']});
 refresh(true);
})();
