/* Controles opcionais por personagem. Os dados acompanham a ficha. */
(()=>{
 'use strict';
 const by=id=>document.getElementById(id),rules=by('d20xSettingsRules'),resources=document.querySelector('#sheetScreen .n193-resources');
 if(!rules||!resources)return;
 const basic=rules.querySelector('.d20x-settings-rules');
 const makeSwitch=(id,label,disabled=false)=>{const row=document.createElement('label');row.className='d20x-rest-check';const input=document.createElement('input');input.type='checkbox';input.id=id;input.disabled=disabled;const text=document.createElement('span');text.textContent=label;row.append(input,text);return row;};
 const xpSwitch=makeSwitch('d20xXpToggle','NEX & Experiência'),rankSwitch=makeSwitch('d20xRankToggle','Evolução por Patentes 🔒',true);
 rankSwitch.title='Disponível futuramente';
 const sanity=by('d20xNoSanity').closest('label');basic.insertBefore(xpSwitch,sanity);basic.insertBefore(rankSwitch,sanity);
 const xpPanel=document.createElement('div');xpPanel.className='d20x-xp-panel';xpPanel.id='d20xExperiencePanel';xpPanel.hidden=true;xpPanel.innerHTML='<strong>NEX & Experiência</strong><label>XP acumulado<input type="number" min="0" max="999999999" id="d20xExperienceCurrent" inputmode="numeric"></label><label>XP necessário para o próximo NEX<input type="number" min="1" max="999999999" id="d20xExperienceTarget" inputmode="numeric" placeholder="Definir manualmente"></label><small>O XP é acumulado. Defina o próximo limite após cada avanço.</small>';
 const nex=by('nex');nex.closest('.n193-topline').after(xpPanel);
 const readXp=()=>state.d20xExperience&&typeof state.d20xExperience==='object'?state.d20xExperience:{};
 const xpValue=x=>Math.max(0,Math.min(999999999,Math.trunc(Number(x)||0)));
 function renderExperience(){const xp=readXp(),enabled=state.d20xXpEnabled===true;xpSwitch.querySelector('input').checked=enabled;xpPanel.hidden=!enabled;const current=by('d20xExperienceCurrent'),target=by('d20xExperienceTarget');if(document.activeElement!==current)current.value=String(xpValue(xp.current));if(document.activeElement!==target)target.value=xpValue(xp.target)?String(xpValue(xp.target)):'';target.disabled=Number(state.nex)===99;}
 function updateExperience(){const current=xpValue(by('d20xExperienceCurrent').value),target=xpValue(by('d20xExperienceTarget').value);state.d20xExperience={...readXp(),current,target};const i=LEVELS.indexOf(Number(state.nex));if(target>0&&current>=target&&i>=0&&i<LEVELS.length-1){state.d20xExperience.target=0;by('d20xExperienceTarget').value='';nex.value=String(LEVELS[i+1]);nex.dispatchEvent(new Event('change',{bubbles:true}));toast(state.d20xNoSanity===true?'Experiência atingida: nível avançado para '+(i+1)+'.':'Experiência atingida: NEX avançado para '+LEVELS[i+1]+'%.');}save();renderStats();}
 xpSwitch.querySelector('input').addEventListener('change',event=>{state.d20xXpEnabled=event.target.checked;save();renderStats();});
 by('d20xExperienceCurrent').addEventListener('change',updateExperience);by('d20xExperienceTarget').addEventListener('change',updateExperience);
 let lastOptionsState=state;
 function renderOptions(){if(lastOptionsState!==state){lastOptionsState=state;const toggle=by('d20xCustomBarToggle'),form=by('d20xCustomBarForm');toggle.checked=false;form.hidden=true;form.reset();}renderExperience();}
 const section=document.createElement('section');section.className='d20x-optional-custom';section.innerHTML='<h3>Nova Barra de Status</h3><label class="d20x-rest-check"><input type="checkbox" id="d20xCustomBarToggle"><span>Adicionar nova Barra</span></label><form id="d20xCustomBarForm" hidden><label>Nome<input id="d20xCustomBarName" maxlength="40" required></label><label>Valor atual<input id="d20xCustomBarCurrent" type="number" min="0" max="99999" value="0" required></label><label>Valor máximo<input id="d20xCustomBarMax" type="number" min="1" max="99999" value="10" required></label><button type="submit" class="btn sm">Adicionar barra</button></form>';
 rules.append(section);
 const box=document.createElement('div');box.id='d20xCustomBars';resources.append(box);
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.trunc(Number(v)||0)));
 const rows=()=>Array.isArray(state.d20xCustomBars)?state.d20xCustomBars:[];
 let signature='';
 function renderCustomBars(){
  const data=rows(),next=JSON.stringify(data);if(signature===next)return;signature=next;box.replaceChildren();
  for(const entry of data){if(!entry||!entry.id)continue;
   const max=clamp(entry.max,1,99999),current=clamp(entry.current,0,max);
   const card=document.createElement('div');card.className='d20x-custom-bar';card.dataset.customBarId=String(entry.id);
   const title=document.createElement('div');title.className='d20x-custom-bar-title';
   const name=document.createElement('input');name.value=String(entry.name||'Barra').slice(0,40);name.maxLength=40;name.setAttribute('aria-label','Nome da barra');name.dataset.customBarField='name';title.append(name);
   const remove=document.createElement('button');remove.type='button';remove.dataset.customBarRemove='';remove.setAttribute('aria-label','Remover barra '+name.value);remove.title='Remover barra';remove.textContent='×';title.append(remove);card.append(title);
   const row=document.createElement('div');row.className='d20x-custom-bar-values';row.style.setProperty('--d20x-custom-fill',String(max?Math.round(current*100/max):0)+'%');
   const minus=document.createElement('button');minus.type='button';minus.dataset.customBarDelta='-1';minus.setAttribute('aria-label','Diminuir '+name.value);minus.textContent='−';row.append(minus);
   for(const [key,val] of [['current',current],['max',max]]){if(key==='max'){const slash=document.createElement('span');slash.textContent='/';row.append(slash);}const input=document.createElement('input');input.type='number';input.min=key==='max'?'1':'0';input.max='99999';input.value=String(val);input.dataset.customBarField=key;input.setAttribute('aria-label',(key==='max'?'Máximo de ':'Valor atual de ')+name.value);row.append(input);}
   const plus=document.createElement('button');plus.type='button';plus.dataset.customBarDelta='1';plus.setAttribute('aria-label','Aumentar '+name.value);plus.textContent='+';row.append(plus);card.append(row);box.append(card);
  }
 }
 const toggle=by('d20xCustomBarToggle'),form=by('d20xCustomBarForm');
 toggle.addEventListener('change',()=>{form.hidden=!toggle.checked;if(toggle.checked)by('d20xCustomBarName').focus();});
 form.addEventListener('submit',event=>{event.preventDefault();const name=by('d20xCustomBarName').value.trim().slice(0,40),max=clamp(by('d20xCustomBarMax').value,1,99999),current=clamp(by('d20xCustomBarCurrent').value,0,max);if(!name)return;const all=rows().slice();if(all.length>=20){toast('Limite de 20 barras personalizadas.');return;}all.push({id:'bar_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9),name,current,max});state.d20xCustomBars=all;save();form.reset();toggle.checked=false;form.hidden=true;renderCustomBars();});
 box.addEventListener('change',event=>{const field=event.target.dataset.customBarField,card=event.target.closest('[data-custom-bar-id]');if(!field||!card)return;const bar=rows().find(x=>x.id===card.dataset.customBarId);if(!bar)return;if(field==='name')bar.name=String(event.target.value||'').trim().slice(0,40)||bar.name||'Barra';else if(field==='max'){bar.max=clamp(event.target.value,1,99999);bar.current=clamp(bar.current,0,bar.max);}else if(field==='current')bar.current=clamp(event.target.value,0,clamp(bar.max,1,99999));save();renderCustomBars();});
 box.addEventListener('click',async event=>{const b=event.target.closest('button'),card=b?.closest('[data-custom-bar-id]');if(!b||!card)return;const bar=rows().find(x=>x.id===card.dataset.customBarId);if(!bar)return;if(b.hasAttribute('data-custom-bar-remove')){const oldState=state,ok=await window.d20xAsk('confirm','Remover a barra '+bar.name+'?');if(!ok||state!==oldState)return;state.d20xCustomBars=rows().filter(x=>x.id!==bar.id);}else if(b.dataset.customBarDelta){bar.current=clamp(Number(bar.current)+Number(b.dataset.customBarDelta),0,clamp(bar.max,1,99999));}else return;save();renderCustomBars();});
 const previous=renderStats;renderStats=function(...args){const result=previous.apply(this,args);renderOptions();renderCustomBars();return result;};renderOptions();renderCustomBars();
})();
