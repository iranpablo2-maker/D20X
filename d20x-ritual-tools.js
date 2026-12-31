/* NEX • Ferramentas de rituais v1
   Implementação independente: grimório, conjuração, efeitos ativos, histórico e combinações.
   Todos os novos dados pertencem à ficha atual (state.ritualToolkit).
*/
(function(){
'use strict';
const root=document.getElementById('casting');
const list=document.getElementById('ritualList');
if(!root||!list||typeof state==='undefined'||typeof save!=='function'||typeof nex12RenderRitualList!=='function')return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const id=()=>('rt'+Date.now().toString(36)+Math.random().toString(36).slice(2,9));
const baseCost={1:1,2:3,3:6,4:10};
const maxCost=99;
const canCast=()=>state.class==='Ocultista'||(typeof nex12HasRitualPower==='function'&&nex12HasRitualPower());
const PE_LIMIT=()=>Math.max(0,pe());
const availableTurnPE=()=>Math.max(0,pe());
const permittedCircle=()=>typeof nex12RitualAllowed==='function'?Number(nex12RitualAllowed())||0:0;
let view='conjurar',query='',element='',circle='',source='',typeFilter='Todos';
let castingId='';
let castCommitted=false;
let sealCasting=null;
let exorcPrepared=null;
let exorcReligionOwner=null;
function exorcUseReligion(){return exorcReligionOwner===state&&castPowerAvailable('revelacaoMal');}
const exorcLabels={ampliador:'Ampliador',range:'Ampliador · alcance',area:'Ampliador · área',dt:'Perturbador',damage:'Potencializador',duration:'Prolongador'};
const exorcBenefits={ampliador:'Escolha alcance ou área',range:'Aumenta o alcance',area:'Dobra a área',dt:'+2 na DT de resistência',damage:'+1 dado de dano',duration:'Dobra a duração'};
function kit(){
 if(!state.ritualToolkit||typeof state.ritualToolkit!=='object'||Array.isArray(state.ritualToolkit))state.ritualToolkit={};
 const k=state.ritualToolkit;
 for(const field of ['active','history','combos'])if(!Array.isArray(k[field]))k[field]=[];
 k.turnSpent=Math.max(0,Math.floor(Number(k.turnSpent)||0));
 k.turnNumber=Math.max(1,Math.floor(Number(k.turnNumber)||1));
 k.permanentSanLoss=Math.max(0,Math.floor(Number(k.permanentSanLoss)||0));
 if(!k.effectConfigs||typeof k.effectConfigs!=='object'||Array.isArray(k.effectConfigs))k.effectConfigs={};
 return k;
}
let gradCasting=null;
function gradRecord(){
 const g=state.graduado;
 if(!gradCasting||!g?.held||g.lost||g.ready!==gradCasting||!window.D20XGrad?.active(40))return null;
 return g.book.find(r=>r.id===gradCasting&&r.circle<=permittedCircle());
}
function exclusiveRequirement(r){return window.NEX_TRAIL_RITUAL_REQUIREMENT?.(r)||'';}
function ritualAvailable(r){return window.NEX_TRAIL_RITUAL_AVAILABLE?.(r)!==false;}
function learned(){const rs=Array.isArray(state.rituals)?state.rituals:[];const r=gradRecord();const list=r?[...rs,r]:[...rs],memory=window.d20xRecordedRitual?.();if(memory&&!list.some(x=>x.id===memory.id))list.push(memory);return list.filter(ritualAvailable);}
function castRecord(){return sealCasting?.owner===state&&String(sealCasting.ritual.id)===String(castingId)?sealCasting.ritual:learned().find(x=>String(x.id)===String(castingId));}
function sealItem(itemId){return (state.items||[]).find(i=>String(i.id)===String(itemId)&&Number(i.quantity??1)>0&&(i.d20xSeal||i.nexInfo?.d20xSeal));}
function sealContext(itemId){
 const item=sealItem(itemId),s=item?.d20xSeal||item?.nexInfo?.d20xSeal;if(!s)return null;
 const circle=Math.max(1,Math.min(4,Number(s.circle)||1)),known=learned().find(r=>r.name===s.name&&Number(r.circle)===circle&&(!s.element||r.element===s.element));
 const storedCost=Math.max(1,Number(s.cost)||baseCost[circle]),r={...s.ritual,...s,...known,id:known?.id||'seal-cast-'+String(item.id),name:s.name,circle,element:s.element||known?.element||s.ritual?.element||'',extra:Math.max(0,storedCost-baseCost[circle])};
 const trail=n=>typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Criptologista do Oculto',n);
 return {owner:state,itemId:String(item.id),ritual:r,known:!!known,storedCost,supreme:!!s.creatorSupreme||trail(99),activationDT:(s.creatorCaligrafia||trail(40)?10:20)+storedCost};
}
function sealVersions(itemId){
 const ctx=sealContext(itemId);if(!ctx?.known)return ['Normal'];
 const d=info(ctx.ritual);return ['Normal',...(['Discente','Verdadeiro'].filter(v=>{const effect=v==='Discente'?d.discente:d.verdadeiro,dice=v==='Discente'?d.discenteDice:d.verdadeiroDice;return (hasEnhance(effect)||Boolean(dice))&&enhancePrice(effect)!==null;}))];
}
function openSeal(itemId,version='Normal'){
 if(modal.open)return false;
 const ctx=sealContext(itemId);if(!ctx)return false;
 if(typeof d20xConditionActionBlocked==='function'&&d20xConditionActionBlocked()){toast('Ação indisponível pela condição ativa.');return false;}
 if(!sealVersions(itemId).includes(version)){toast('Versão indisponível para este selo.');return false;}
 openCast(ctx.ritual.id,version,'',ctx,true);
 if(!modal.open){sealCasting=null;return false;}return true;
}
function markerCastValid(ctx){return ctx?.owner===state&&window.D20X_MARKER?.validRitual?.(ctx.markerId,ctx.ritual)===true;}
function sealAvailable(ctx){if(ctx?.inventor)return ctx.owner===state&&window.d20xInventorRitual?.()?.id===ctx.ritual.id;return ctx?.marker?markerCastValid(ctx):!!ctx&&ctx.owner===state&&!!sealItem(ctx.itemId);}
function openMarker(ritual,markerId){
 if(modal.open||Number(ritual?.circle)!==1||!window.D20X_MARKER?.validRitual?.(markerId,ritual))return false;
 if(typeof d20xConditionActionBlocked==='function'&&d20xConditionActionBlocked()){toast('Ação indisponível pela condição ativa.');return false;}
 const known=learned().find(r=>r.name===ritual.name&&r.element===ritual.element&&Number(r.circle)===1),record={...ritual,...known,id:known?.id||'marker-cast-'+String(markerId||'ritual'),extra:0};
 const ctx={owner:state,marker:true,markerId,ritual:record,known:!!known,storedCost:1,supreme:false};
 openCast(record.id,'Normal','',ctx,true);if(!modal.open){sealCasting=null;return false;}return true;
}
function consumeCastSeal(ctx){
 if(ctx?.inventor)return ctx.owner===state;
 if(ctx?.marker)return markerCastValid(ctx);
 if(!ctx||ctx.owner!==state)return false;const item=sealItem(ctx.itemId);if(!item)return false;
 if(Number(item.quantity??1)>1)item.quantity=Number(item.quantity)-1;else state.items=state.items.filter(i=>i!==item);return true;
}
function sealPrice(ctx,enhance,extra,version='Normal',manualExtra=0){
 if(ctx.inventor)return {total:0,fullCost:0,manualExtra:0};
 if(ctx.marker){const normal=Math.max(0,finalPrice(ctx.ritual,version,extra)),total=Math.max(0,normal-(ctx.known?1:0));return {total,fullCost:total,manualExtra};}
 const quoted=enhancePrice(enhance),manual=version!=='Normal'&&quoted===null&&ctx.known?Math.max(0,Number(manualExtra)||0):0;
 const upgrade=ctx.known?(quoted??manual):0,adjust=ctx.known?Math.max(0,(Number(extra)||0)-manual):0;
 return {total:adjust+(ctx.known&&!ctx.supreme?upgrade:0),fullCost:ctx.storedCost+upgrade+adjust,manualExtra};
}
function rejectExclusiveCast(rid){
 const r=(state.rituals||[]).find(x=>String(x.id)===String(rid))||gradRecord();
 if(r&&!ritualAvailable(r)){toast('Ritual exclusivo de '+exclusiveRequirement(r)+' · NEX 99%.');return true;}
 return false;
}
function conduitUnlocked(n){return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Conduíte',n);}
function isFlageloFear(r){return norm(r?.name)==='medo tangivel'&&norm(r?.element)==='medo'&&Number(r?.circle)===4;}
function flageloUnlocked(n){return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Flagelador',n);}
function flageloSplit(total){
 const node=modal.querySelector('#tkFlageloConvert');
 const rate=flageloUnlocked(10)&&nexHasSheetPower('Flagelo Bem Aproveitado')?1:2;
 const max=node?Math.max(0,Math.min(total,Math.floor((Number(state.pvCurrent)||0)/rate))):0;
 if(node)node.max=String(max);
 const converted=Math.max(0,Math.min(max,Math.floor(Number(node?.value)||0)));
 if(node){node.value=String(converted);window.D20XSheetStandard?.syncRange?.(node);}
 return {paidPE:total-converted,paidPV:converted*rate};
}
function isConduitFear(r){return norm(r?.name)==='canalizar o medo'&&norm(r?.element)==='medo'&&Number(r?.circle)===4;}
function conduitTransfers(){const k=kit();if(!Array.isArray(k.conduitTransfers))k.conduitTransfers=[];return k.conduitTransfers;}
function conduitCandidates(){return learned().filter(r=>[1,2,3].includes(Number(r.circle)));}
function conduitSelection(){
 const r=conduitCandidates().find(r=>String(r.id)===modal.querySelector('#tkConduitRitual')?.value);
 const target=String(modal.querySelector('#tkConduitTarget')?.value||'').trim();
 return r&&target?{ritualId:String(r.id),name:r.name,target,cost:baseCost[Number(r.circle)]}:null;
}
function conduitTransferFields(r){
 if(!isConduitFear(r)||!conduitUnlocked(99))return '';
 return '<div class="tk-modal-fields"><label>Ritual a transferir<select id="tkConduitRitual"><option value="">Selecione</option>'+conduitCandidates().map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+x.circle+'º · '+baseCost[Number(x.circle)]+' PE máximos</option>').join('')+'</select></label><label>Destinatário<input id="tkConduitTarget" maxlength="80" placeholder="Nome do personagem"></label></div><p class="tk-sub">O destinatário pode conjurá-lo uma vez sem pagar o custo básico. Registre o uso em Conjurar para liberar os PE máximos.</p>';
}
function conduitTransferCards(){
 const rows=conduitTransfers();if(!rows.length)return '';
 return '<div class="tk-dmg-resources"><strong>Rituais transferidos</strong>'+rows.map(t=>'<div class="tk-row" style="flex-wrap:wrap;margin-top:8px"><span>'+esc(t.name)+' → '+esc(t.target)+' · −'+t.cost+' PE máximos</span><button type="button" class="tk-button" style="background:#a92837;color:white" data-tk-conduit-release="'+esc(t.id)+'">Registrar uso</button></div>').join('')+'</div>';
}
const signature=r=>[norm(r.name),norm(r.element),Number(r.circle)||1].join('|');
function catalog(){
 if(typeof window.NEX_RITUAL_CATALOG==='function')return window.NEX_RITUAL_CATALOG();
 const sah=new Set((window.NEX_SAH?.rituals||[]).map(signature));
 const official=(window.NEX_RITUAL_META||[]).map(r=>({...r,source:sah.has(signature(r))?'Sobrevivendo ao Horror':'Livro básico'}));
 const hb=(window.NEX51?.readLibrary?.()||[]).filter(x=>x&&x.type==='ritual'&&x.name)
  .map(r=>({...r,circle:Number(r.circle)||1,element:r.element||'Conhecimento',source:'Homebrew',description:r.effect||r.description||''}));
 return [...official,...hb];
}
function conciseRitualEffect(value){
 const raw=String(value||'').trim();
 if(!raw)return 'Efeito não cadastrado. Consulte o livro ou edite o ritual.';
 const specific=raw.split(/\bParâmetros\s*:/i)[0].split(/\bAnotação da ficha\s*:/i)[0].trim();
 const clean=(specific||raw).replace(/\s+/g,' ').trim();
 if(clean.length<=250)return clean;
 const cut=clean.slice(0,247);
 const boundary=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('; '));
 return boundary>85?cut.slice(0,boundary+1):cut.trimEnd()+'…';
}
function ritualCastingParams(d){
 return [['Execução',d.execution],['Alcance',d.range],['Alvo/Área',d.target],['Duração',d.duration]]
  .filter(([,v])=>String(v||'').trim()&&!/^N[aã]o especificad/i.test(String(v)))
  .map(([name,value])=>'<strong>'+esc(name)+':</strong> '+esc(value)).join('; ');
}
let infoMemo=new WeakMap(),memoScheduled=false;
function info(r){
 if(!state.d20xTestSheet||!r||typeof r!=='object')return resolveInfo(r);
 if(!memoScheduled){memoScheduled=true;queueMicrotask(()=>{infoMemo=new WeakMap();memoScheduled=false;});}
 if(!infoMemo.has(r))infoMemo.set(r,resolveInfo(r));
 return infoMemo.get(r);
}
function resolveInfo(r){
 const found=catalog().find(x=>signature(x)===signature(r)&&(!r.source||r.source==='Personalizado'||!x.source||x.source===r.source));
 const guide=window.NEX_RITUAL_GUIDES?.[signature(r)]?.description||'';
 const official=Boolean(guide)&&r.source!=='Personalizado'&&r.source!=='Homebrew';
 const customNote=String(r.note||'').trim(),sourceNote=String(found?.description||'').trim();
 const description=official?guide+(customNote&&customNote!==sourceNote&&!sourceNote.startsWith(customNote)?'\nAnotação da ficha: '+customNote:''):(customNote||r.description||sourceNote);
 return {...found,...r,execution:r.execution||found?.execution||'',range:r.range||found?.range||'',target:r.target||found?.target||'',duration:r.duration||found?.duration||'',resistance:r.resistance||found?.resistance||'',discente:r.discente||found?.discente||'',verdadeiro:r.verdadeiro||found?.verdadeiro||'',description,note:description};
}
function addHistory(type,entry={}){
 const k=kit();
 k.history.unshift({id:id(),at:new Date().toISOString(),type,...entry});
 if(k.history.length>200)k.history.length=200;
}
function update(){
 save();
 if(typeof renderStats==='function')renderStats();
 nex12RenderRitualList();
}
function pe(){return Math.max(0,Number(state.peCurrent)||0)+Math.max(0,Number(state.temporaryResources?.pe)||0);}
function spendCastPE(amount){
 const cost=Math.max(0,Math.floor(Number(amount)||0));
 if(cost>pe())return false;
 const temporary=Math.max(0,Number(state.temporaryResources?.pe)||0),used=Math.min(cost,temporary);
 state.temporaryResources={...(state.temporaryResources||{}),pe:temporary-used};
 state.peCurrent=Math.max(0,(Number(state.peCurrent)||0)-(cost-used));
 return true;
}
function requirement(text){const m=String(text||'').match(/Acesso:\s*(\d+)[º°]?\s*c[ií]rculo/i);return m?Number(m[1]):0;}
function enhancePrice(text){
 const match=String(text||'').match(/\+\s*(\d+)\s*PE/i);
 return match?Number(match[1]):null;
}
function hasEnhance(text){return Boolean(text&&!/^(Não consta|N[aã]o possui|Sem aprimoramento)/i.test(String(text).trim()));}
function finalPrice(r,version,additional){
 const d=info(r),v=version==='Discente'?d.discente:version==='Verdadeiro'?d.verdadeiro:'';
 const p=typeof nexB150Profile==='function'?nexB150Profile():null;
 const avatarDiscount=p?.active&&p.cls==='Ocultista'&&p.stage>=2&&norm(r.element)===norm(p.element)&&!(typeof nexHasSheetPower==='function'&&nexHasSheetPower('Tatuagem Ritualística')&&norm(d.range)==='pessoal')?1:0;
 const healingDiscount=p?.active&&p.cls==='Ocultista'&&p.stage>=3&&p.element==='Morte'&&norm(r.name)==='cicatrizacao'&&!r.t3AvatarGranted?1:0;
 const price=Math.max(1,(baseCost[Number(r.circle)]||1)+Math.max(0,Number(r.extra)||0)+(enhancePrice(v)||0)+Math.max(0,Number(additional)||0)-(typeof nexRitualPowerReduction==='function'?nexRitualPowerReduction(r,d):0)-avatarDiscount-healingDiscount);
 return typeof d20xConditionCost==='function'?d20xConditionCost(price):price;
}
function effectSettings(r,version){
 const d=info(r),key=signature(r),preset=window.NEX_RITUAL_EFFECTS?.[key]||{};
 const homeType=d.ritualType==='Suporte'?'Buff':d.ritualType;
 const type=homeType||preset.type||'Buff';
 const configured=kit().effectConfigs[key+'|'+version];
 const isWeaponBuff=norm(r.name)==='amaldicoar arma'&&['conhecimento','energia','morte','sangue'].includes(norm(r.element));
 const buffDice=isWeaponBuff?({Normal:'1d6',Discente:'2d6',Verdadeiro:'4d6'}[version]||'1d6'):
  String(preset.buffVersions?.[version]||preset.buffDice||d.buffDice||'');
 const baseEffect=String(d.description||d.note||d.effect||'Efeito não cadastrado. Consulte a descrição do ritual.').trim();
 const upgrade=version==='Discente'?d.discente:version==='Verdadeiro'?d.verdadeiro:'';
 const upgradeText=String(upgrade||'').trim();
 const usefulUpgrade=upgradeText&&!/^N[aã]o consta|^Sem aprimoramento/i.test(upgradeText);
 const summary=(usefulUpgrade?baseEffect+'\n'+version+': '+upgradeText:baseEffect).slice(0,900);
 let damageDice=String(preset.versions?.[version]||preset.damageDice||'');
 let healDice=String(preset.healVersions?.[version]||preset.healDice||'');
 const typedDice=version==='Discente'?d.discenteDice:version==='Verdadeiro'?d.verdadeiroDice:d.ritualDice;
 const summaryDice=String(version==='Discente'?d.discente:version==='Verdadeiro'?d.verdadeiro:'').match(/\bDados:\s*(\d+d\d+(?:[+-]\d+)?)\b/i)?.[1]||'';
 const currentDice=String(typedDice||summaryDice||'').match(/\b\d+d\d+(?:[+-]\d+)?\b/i)?.[0]||'';
 if(currentDice){
  if(type==='Cura'&&(typedDice||!preset.healVersions?.[version]))healDice=currentDice;
  else if(type==='Buff'){
   // Dados de suporte não são convertidos em dano direto na conjuração.
  }else if(typedDice||!preset.versions?.[version])damageDice=currentDice;
 }
 const defaults={type,damageDice,healDice,healFromDamage:Boolean(preset.healFromDamage),buffDice,buffText:summary};
 return {...defaults,...configured};
}
const die=faces=>{
 const out=new Uint32Array(1);
 if(typeof crypto!=='undefined'&&crypto.getRandomValues)crypto.getRandomValues(out);
 else out[0]=Math.floor(Math.random()*4294967296);
 return (out[0]%faces)+1;
};
function rollSimpleDice(expression){
 const value=String(expression||'').trim().replace(/\s+/g,'').toLowerCase();
 const matched=/^(\d{1,2})d(\d{1,3})([+-]\d{1,3})?(?:x(\d{1,3}))?$/.exec(value);
 if(!matched)return null;
 const count=Number(matched[1]),faces=Number(matched[2]),bonus=Number(matched[3]||0),multiplier=Number(matched[4]||1);
 if(count<1||count>50||faces<2||faces>1000||multiplier<1||multiplier>100)return null;
 const rolls=Array.from({length:count},()=>die(faces));
 if(state.nexAutoChoices?.luckEnabled&&typeof nexHasSheetPower==='function'&&nexHasSheetPower('Afortunado')&&(faces!==20||nexPowerAffinity('Afortunado'))){const i=rolls.indexOf(1);if(i>=0)rolls[i]=die(faces);}
 return {expression:value,rolls,faces,bonus,multiplier,total:rolls.reduce((a,b)=>a+b,bonus)*multiplier};
}
function occultismRoll(cost,bonus,skillName='Ocultismo'){
 const skill=skillName==='Profissão'?'Profissão':skillName==='Religião'&&castPowerAvailable('revelacaoMal')?'Religião':'Ocultismo';
 const sk=state.skills?.[skill]||{};
 const attr=(nexHasSheetPower('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[skill])||(skill==='Ocultismo'&&nexHasSheetPower('Olhar Sinistro')?'pre':sk.attr||(skill==='Religião'?'pre':'int'));
 const base=typeof nexB150Attribute==='function'?nexB150Attribute(attr):Math.floor(Number(state.attributes?.[attr])||0);
 const pool=Math.max(-10,Math.min(20,base+(attr==='pre'&&typeof nexItemBonuses==='function'?Number(nexItemBonuses().presence||0):0)+(typeof nexOfficialExtraSkillDie==='function'?nexOfficialExtraSkillDie(skill):0)+(skill==='Profissão'&&typeof d20xConditionDiceRows==='function'?nexSkillRowsTotal(d20xConditionDiceRows(skill,attr)):0)));
 const rolls=Array.from({length:pool<=0?2-pool:pool},()=>die(20));
 const chosen=pool<=0?Math.min(...rolls):Math.max(...rolls);
 const rawTraining=Math.floor(Number(sk.training)||0),granted=typeof nexOfficialGrantedSkillRows==='function'?nexOfficialGrantedSkillRows(skill,sk.training):[];
 const training=rawTraining+(typeof nexOfficialGrantedSkillBonus==='function'?nexOfficialGrantedSkillBonus(skill,sk.training):0);
 const manual=Number(sk.other||0),equipped=typeof nexItemBonuses==='function'?Number(nexItemBonuses().skills?.[skill]||0):0;
 const rollModifiers=[{name:'Treinamento',value:rawTraining},...granted,{name:'Bônus de conjuração',value:bonus},{name:'Bônus manual',value:manual},{name:'Equipamentos',value:equipped},...(typeof nexOfficialSkillRows==='function'?nexOfficialSkillRows(skill):[])];
 bonus+=manual+(typeof nexOfficialSkillBonus==='function'?nexOfficialSkillBonus(skill):0)+equipped;
 const paranoia=nexHasSheetPower('Paranoia Defensiva')&&state.nexAutoSceneUses?.paranoiaSkill;
 if(paranoia===true||paranoia===skill){bonus+=5;rollModifiers.push({name:'Paranoia Defensiva',value:5});state.nexAutoSceneUses.paranoiaSkill=false;}
 const unlisted=training+bonus-rollModifiers.reduce((sum,x)=>sum+x.value,0);if(unlisted)rollModifiers.push({name:'Outros modificadores',value:unlisted});
 const diceModifiers=typeof nexOfficialExtraSkillRows==='function'?nexOfficialExtraSkillRows(skill):[];
 const total=chosen+training+bonus,dt=20+cost;
 // Consume only after the test has been resolved, regardless of success.
 window.D20X_COMBATANT_EFFECTS?.consume(state,skill);
 if(skill==='Profissão')d20xConsumeCustomInterludeSkills(skill);
 return {rolls,chosen,training,bonus,total,dt,passed:total>=dt,shortfall:Math.max(0,dt-total),attr,skill,rollModifiers,diceModifiers};
}
function targetRitualDT(r,extra=0){
 if(!r&&castingId)r=castRecord();
 const p=typeof nexB150Profile==='function'?nexB150Profile():null,avatar=p?.cls==='Ocultista'&&p.active;
 const attr=avatar?p.attr:'pre',value=typeof nexB150Attribute==='function'?nexB150Attribute(attr):Number(state.attributes?.[attr])||0;
 const graduation=typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Graduado',65)?5:0;
 const elemental=avatar&&p.stage>=3&&r&&norm(r.element)===norm(p.element)?2:0;
 return 10+(Number(maxValues().peLimit)||0)+value+(Number(state.ritualDtBonus)||0)+graduation+elemental+(typeof nexRitualElementDT==='function'?nexRitualElementDT(r):0)+Math.max(0,Number(extra)||0);
}
function applyCastSanity(element,version,cost,check){
 const fear=norm(element)==='medo';
 const lost=fear?cost:check?.passed?0:cost;
 const permanent=fear?(version==='Verdadeiro'?3:version==='Discente'?2:1):check&&check.shortfall>=5?1:0;
 state.sanCurrent=Math.max(0,(Number(state.sanCurrent)||0)-lost);
 if(permanent)kit().permanentSanLoss+=permanent;
 return {lost,permanent};
}
function formEffect(){
 const el=modal.querySelector.bind(modal);
 const fields={type:el('#tkEffectType')?.value||'Buff',
  damageDice:String(el('#tkDamageDice')?.value||'').trim(),healDice:String(el('#tkHealDice')?.value||'').trim(),
  healFromDamage:Boolean(el('#tkHealHalf')?.checked),buffDice:String(el('#tkBuffDice')?.value||'').trim(),buffText:String(el('#tkBuffText')?.value||'').trim().slice(0,500)};
 if(!modal.classList.contains('tk-conduit-simple'))return fields;
 const r=castRecord();
 return conduitEffect(fields,r,el('#tkCastVersion')?.value||'Normal');
}
function conduitEffect(fields,r,version){
 const out={...fields},preset=window.NEX_RITUAL_EFFECTS?.[signature(r)]||{},d=info(r);
 const base=version==='Discente'?d.discenteDice:version==='Verdadeiro'?d.verdadeiroDice:d.ritualDice;
 const valid=x=>rollSimpleDicePattern(x);
 const first=(...xs)=>xs.find(valid)||'';
 const originalType=out.type;
 if(['Dano','Dano + Cura'].includes(originalType))out.damageDice=first(base,preset.versions?.[version],out.damageDice,preset.damageDice);
 if(['Cura','Dano + Cura'].includes(originalType)&&!out.healFromDamage)out.healDice=first(originalType==='Cura'?base:'',preset.healVersions?.[version],out.healDice,preset.healDice);
 out.buffDice=first(preset.buffVersions?.[version],out.buffDice,preset.buffDice);
 const labels=[],missing=[];
 const damage=['Dano','Dano + Cura'].includes(originalType),heal=['Cura','Dano + Cura'].includes(originalType);
 if(damage){if(out.damageDice)labels.push('Dano: '+out.damageDice);else missing.push('Dano conforme o efeito do ritual');}
 if(heal){if(out.healFromDamage&&out.damageDice)labels.push('Cura: metade do dano');else if(out.healDice)labels.push('Cura: '+out.healDice);else missing.push('Cura conforme o efeito do ritual');}
 if(out.buffDice)labels.push('Bônus: '+out.buffDice);
 if(signature(r)==='eco espiral|morte|2'){
  out.damageDice='';labels.length=0;missing.length=0;missing.push('Dano variável: repete o dano recebido pelo alvo durante a concentração.');
 }
 // Os efeitos sem uma expressão numérica cadastrada não são rolagens de dado.
 // Registra o efeito para resolução em mesa, sem inventar uma fórmula.
 const canDamage=damage&&valid(out.damageDice),canHeal=heal&&(valid(out.healDice)||(out.healFromDamage&&canDamage));
 out.type=canDamage&&canHeal?'Dano + Cura':canDamage?'Dano':canHeal?'Cura':'Buff';
 if(out.type!=='Dano + Cura')out.healFromDamage=false;
 if(missing.length){out.buffText=[out.buffText,...missing].filter(Boolean).join('\n');}
 out.displayEffect=[...labels,...missing].join(' · ')||'Efeito do ritual';
 return out;
}
function syncEffectFields(reset){
 const m=castMath();if(!m)return;
 if(reset){
  const config=effectSettings(m.r,m.v);
  for(const [id,value] of [['tkEffectType',config.type],['tkDamageDice',config.damageDice],['tkHealDice',config.healDice],['tkBuffDice',config.buffDice],['tkBuffText',config.buffText]]){
   const field=modal.querySelector('#'+id);if(field)field.value=value||'';
  }
  const half=modal.querySelector('#tkHealHalf');if(half)half.checked=Boolean(config.healFromDamage);
 }
 const type=formEffect().type;
 const damage=modal.querySelector('#tkDamageLine'),heal=modal.querySelector('#tkHealLine'),buff=modal.querySelector('#tkBuffLine'),buffDiceField=modal.querySelector('#tkBuffDiceLine');
 const half=modal.querySelector('#tkHealHalf'),halfWrapper=modal.querySelector('#tkHalfLine');
 if(damage)damage.hidden=!['Dano','Dano + Cura'].includes(type);
 if(heal)heal.hidden=!['Cura','Dano + Cura'].includes(type);
 if(buff)buff.hidden=type!=='Buff';
 if(buffDiceField)buffDiceField.hidden=type!=='Buff';
 if(halfWrapper)halfWrapper.hidden=type!=='Dano + Cura';
 if(half&&type!=='Dano + Cura')half.checked=false;
 if(modal.querySelector('#tkHealDice'))modal.querySelector('#tkHealDice').disabled=type==='Dano + Cura'&&Boolean(half?.checked);
}
function computeEffect(fields,allowPowers=true,extraDamageDice=0){
 const result={type:fields.type,buffText:fields.buffText||'',damage:null,healing:null,buff:null};
 if(fields.type==='Buff'&&fields.buffDice){
  result.buff=rollSimpleDice(fields.buffDice);
  if(!result.buff)return null;
 }
 if(['Dano','Dano + Cura'].includes(fields.type)){
  result.damage=rollSimpleDice(fields.damageDice);
  if(!result.damage)return null;
  if(extraDamageDice>0){const dice=Array.from({length:extraDamageDice},()=>die(result.damage.faces));result.damage.rolls.push(...dice);result.damage.total+=dice.reduce((a,b)=>a+b,0)*(result.damage.multiplier||1);result.damage.expression+=' + '+extraDamageDice+'d'+result.damage.faces+' (Selo Supremo)';result.damage.extraDice=extraDamageDice;}
  const bonus=allowPowers&&typeof nexRitualPotentBonus==='function'?nexRitualPotentBonus():0;
  if(bonus){result.damage.total+=bonus;const sources=window.NEX_RITUAL_PASSIVE_ROWS?.()||[];result.damage.powerModifiers=sources.length?sources:[['Bônus ritual',bonus]];result.damage.expression+=result.damage.powerModifiers.map(([name,value])=>' + '+value+' ('+name+')').join('');}
 }
 if(['Cura','Dano + Cura'].includes(fields.type)){
  if(fields.type==='Dano + Cura'&&fields.healFromDamage){
   result.healing={expression:'Metade do dano',rolls:[],bonus:0,total:Math.floor(result.damage.total/2)};
  }else{
   result.healing=fields.healDice?rollSimpleDice(fields.healDice):{expression:'Conforme efeito do ritual',rolls:[],bonus:0,total:'—'};
   if(!result.healing)return null;
   const bonus=allowPowers&&typeof nexRitualPotentBonus==='function'?nexRitualPotentBonus():0;
   if(bonus&&typeof result.healing.total==='number'){result.healing.total+=bonus;const sources=window.NEX_RITUAL_PASSIVE_ROWS?.()||[];result.healing.powerModifiers=sources.length?sources:[['Bônus ritual',bonus]];result.healing.expression+=result.healing.powerModifiers.map(([name,value])=>' + '+value+' ('+name+')').join('');}
  }
 }
 return result;
}
function applyTacticalRitualEffect(effect){
 const api=window.D20X_COMBATANT_EFFECTS;
 if(!api||!effect)return effect;
 const apply=(roll,kind)=>{
  if(!roll||typeof roll.total!=='number')return;
  const value=api.takeTactical(state,kind);
  if(value){roll.total+=value;roll.expression+=' + '+value+' (Tática de Abordagem)';(roll.powerModifiers??=[]).push(['Tática de Abordagem',value]);}
 };
 apply(effect.damage,'damage');
 if(effect.healing?.expression==='Metade do dano'&&effect.damage)effect.healing.total=Math.floor(effect.damage.total/2);
 apply(effect.healing,'heal');
 return effect;
}
function badgeInfo(){
 const n=learned().length,a=kit().active.length,h=kit().history.length,c=kit().combos.length;
 return 'PE disponíveis: '+pe();
}
const host=document.createElement('section');
host.id='nexTkPanel';
host.setAttribute('aria-label','Ferramentas de rituais');
root.append(host);
const modal=document.createElement('dialog');
modal.id='nexTkCastDialog';modal.setAttribute('aria-label','Conjurar ritual');
document.body.append(modal);
const style=document.createElement('style');
style.id='nexTkStyle';
style.textContent='#nexTkPanel{border:1px solid #4b3133;border-radius:8px;padding:13px;margin:10px 0 18px;background:#17131c;color:#f4e7e8}#nexTkPanel .tk-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 13px}#nexTkPanel .tk-tabs button{border:1px solid #5e4648;background:#281b1c;color:#edd4d6;border-radius:5px;padding:8px 10px}#nexTkPanel .tk-tabs button[aria-pressed="true"]{background:#8a3940;color:#fff;border-color:#c96b73}#nexTkPanel h3{font-size:12px;color:#f6d0d3;margin:12px 0 7px}#nexTkPanel .tk-sub{font-size:12px;color:#ba9fa1}#nexTkPanel .tk-fields{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}#nexTkPanel .tk-fields>*{flex:1 1 130px;max-width:100%}#nexTkPanel .tk-cards{display:grid;gap:8px;max-height:530px;overflow:auto;padding-right:2px}#nexTkPanel .tk-card{background:#2a1b1c;border:1px solid #553a3c;padding:10px;border-radius:6px}#nexTkPanel .tk-row{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}#nexTkPanel .tk-card details>summary{cursor:pointer;font-weight:700;margin-top:7px}#nexTkPanel .tk-card p{white-space:pre-wrap;margin:6px 0;font-size:12px}#nexTkPanel .tk-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#nexTkPanel button.tk-button,#nexTkCastDialog button{border:1px solid #715053;color:#fbe6e8;background:#4d282b;border-radius:5px;padding:7px 10px;cursor:pointer}#nexTkPanel button[disabled],#nexTkCastDialog button[disabled]{opacity:.5;cursor:not-allowed}#nexTkPanel input,#nexTkPanel select,#nexTkPanel textarea,#nexTkCastDialog input,#nexTkCastDialog select{background:#120f18;border:1px solid #6a4649;border-radius:4px;padding:8px;color:white;width:100%;font:inherit}#nexTkPanel label,#nexTkCastDialog label{display:block;color:#dec2c4;font-size:12px}#nexTkPanel .tk-select-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:5px;max-height:230px;overflow:auto}#nexTkPanel .tk-select-list label{padding:7px;border:1px solid #523638;border-radius:5px}#nexTkPanel input[type=checkbox],#nexTkCastDialog input[type=checkbox]{width:auto;margin-right:7px}#nexTkCastDialog{background:#211415;border:1px solid #9a545a;color:#faebec;border-radius:9px;width:min(480px,calc(100vw - 24px));max-height:88vh;overflow:auto;padding:18px}#nexTkCastDialog::backdrop{background:#000b}#nexTkCastDialog .tk-modal-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}#nexTkCastDialog .tk-modal-fields>label:first-child{grid-column:1/-1}#nexTkCastDialog .tk-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}#nexTkCastDialog .tk-warning{font-size:12px;color:#f0bd8c;margin-top:7px}#nexTkPanel .tk-mono{font-variant-numeric:tabular-nums}';
style.textContent+="\n#nexTkPanel{background:transparent;border:0;padding:0;margin:12px 0 24px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-resources{border:1px solid #353139;border-radius:7px;background:#17151a;padding:12px;margin-bottom:12px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-list{display:flex;flex-direction:column;gap:9px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card{background:#202022;border:1px solid #29292e;border-radius:5px;overflow:hidden}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card>summary{list-style:none;display:flex;gap:14px;align-items:center;padding:14px 16px 7px;cursor:pointer}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card>summary::-webkit-details-marker{display:none}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card .tk-dmg-chevron{font-size:23px;line-height:12px;color:#ed5461;transform:rotate(0deg);transition:transform .16s}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card:not([open]) .tk-dmg-chevron{transform:rotate(-90deg)}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card>summary strong{font-size:14px;color:#fbf9fd}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-element{margin-left:auto;font-size:11px;color:#ac999b;white-space:nowrap}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:9px 12px 15px 64px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-version{min-width:0;text-align:left}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-label{font-size:11px;color:#b8c1cb;display:block;margin-bottom:4px;letter-spacing:.02em}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-roll{display:flex;align-items:center;gap:5px;min-height:25px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-formula{font-size:14px;font-weight:650;color:#fff;white-space:nowrap}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-die{background:transparent;border:0;color:#dddce4;cursor:pointer;padding:2px;line-height:0;border-radius:4px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-die:hover:not(:disabled){color:#ef757f;background:#3e2325}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-die:focus-visible{outline:2px solid #ef6b76;outline-offset:2px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-die:disabled{opacity:.28;cursor:not-allowed}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-cost,:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-lock{font-size:10px;color:#958586}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-lock{color:#bc8085}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-disabled .tk-dmg-formula{opacity:.6}\n@media(max-width:540px){:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-card>summary{padding:13px 12px 6px;gap:8px}:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-grid{padding:10px 10px 14px 12px;gap:6px}:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-element{font-size:9px}:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-formula{font-size:12px}:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-label{font-size:10px}:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-roll{gap:2px}}\n";
style.textContent+="\n#nexTkCastDialog.nex-tk-result-compact{width:min(320px,calc(100vw - 24px));max-height:90vh;overflow:auto;padding:0;background:#202022;border:1px solid #88222a;border-radius:2px;color:#f9f9fb;box-shadow:0 18px 60px #0009}\n#nexTkCastDialog .tk-roll-result{font-family:inherit}\n#nexTkCastDialog .tk-roll-header{height:40px;display:flex;align-items:center;justify-content:center;position:relative;padding:5px 38px}\n#nexTkCastDialog .tk-roll-header strong{font-size:17px;color:#f5f3f8;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}\n#nexTkCastDialog .tk-roll-header button{position:absolute;right:6px;top:3px;border:0;padding:0 5px;background:transparent;color:#fff;font-size:29px;font-weight:200;line-height:32px}\n#nexTkCastDialog .tk-roll-content{display:grid;grid-template-columns:50px 1fr 1px 1fr;align-items:center;min-height:76px;gap:3px;padding:0 12px 0 12px}\n#nexTkCastDialog .tk-roll-symbol{display:flex;align-items:center;justify-content:center}\n#nexTkCastDialog .tk-roll-stat{display:flex;flex-direction:column;gap:8px;align-items:center;min-width:0}\n#nexTkCastDialog .tk-roll-stat strong{font-size:32px;color:#fff;font-weight:750;line-height:1}\n#nexTkCastDialog .tk-roll-stat span{font-size:12px;letter-spacing:.02em;color:#a7a7ab;font-weight:700}\n#nexTkCastDialog .tk-roll-divider{background:#68656e;height:47px;align-self:center}\n#nexTkCastDialog .tk-roll-status{font-size:11px;color:#cfa6a9;text-align:center;padding:9px 6px 11px}\n#nexTkCastDialog .tk-roll-more{border-top:1px solid #3e3132}\n#nexTkCastDialog .tk-roll-more>summary{padding:8px 13px;cursor:pointer;font-size:11px;color:#c9bbbc;text-align:center}\n#nexTkCastDialog .tk-roll-more-body{padding:2px 15px 15px;font-size:12px;line-height:1.5}\n#nexTkCastDialog .tk-roll-more-body p{margin:8px 0;overflow-wrap:anywhere}\n";
style.textContent+="\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-element{max-width:54%;overflow:hidden;text-overflow:ellipsis}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-roll .tk-dmg-formula{overflow:hidden;text-overflow:ellipsis}\n";
style.textContent+="\n#nexTkPanel .tk-type-filters{display:flex;flex-wrap:wrap;gap:7px;margin:2px 0 12px}\n#nexTkPanel .tk-type-filter{border:1px solid #563a3c;border-radius:6px;background:#281c1d;color:#d2c2c3;padding:7px 13px;font-size:12px;cursor:pointer}\n#nexTkPanel .tk-type-filter[aria-pressed=\"true\"]{background:#7a2b32;border-color:#b7545c;color:#fff}\n#nexTkPanel .tk-type-filter:focus-visible{outline:2px solid #eb7f88;outline-offset:2px}\n";
style.textContent+="\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-effect{display:block;font-size:10px;line-height:1.35;color:#c9b8b9;margin-top:7px;white-space:pre-line;overflow-wrap:anywhere;max-height:8em;overflow:hidden}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-about{border-top:1px solid #392d2e;margin:0 12px 10px;padding-top:7px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-about>summary{cursor:pointer;color:#cfa6a9;font-size:11px;padding:6px 3px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-about-content{color:#d2c0c2;font-size:11px;line-height:1.5;overflow-wrap:anywhere}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-dmg-about-content p{margin:6px 2px}\n#nexTkCastDialog .tk-roll-effect-show{padding:9px 14px 12px;margin:0;color:#eed9db;font-size:12px;line-height:1.55;white-space:pre-line;overflow-wrap:anywhere;border-top:1px solid #37303b}\n";
style.textContent+="\n#nexTkCastDialog .tk-resistance-panel{margin-top:12px;padding:10px;border:1px solid #664447;border-radius:5px}\n#nexTkCastDialog .tk-resistance-panel strong{font-size:12px}\n#nexTkCastDialog .tk-resistance-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:8px 0}\n#nexTkCastDialog .tk-resistance-controls label{font-size:11px;min-width:0}\n#nexTkCastDialog .tk-resistance-controls input{width:100%;box-sizing:border-box}\n#nexTkCastDialog #tkResistanceResult{font-size:11px;margin-top:8px;line-height:1.5}\n";
style.textContent+="\n#nexTkCastDialog .tk-seal-supreme{background:#171517;border-color:#71414a;display:grid;gap:7px;font-size:12px}\n#nexTkCastDialog .tk-seal-supreme>strong{color:#e3a2ac}\n#nexTkCastDialog .tk-seal-supreme>div:not([hidden]){display:flex;justify-content:space-between;align-items:center;gap:12px}\n#nexTkCastDialog .tk-seal-supreme b{text-align:right;color:#fff}\n";
style.textContent+=`#nexTkCastDialog .tk-conduit-card{grid-column:1/-1;display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid #39343d;border-radius:7px;background:#1b191d;margin:4px 0}
#nexTkCastDialog .tk-conduit-card strong{font-size:13px;color:#fff}
#nexTkCastDialog .tk-conduit-card small{font-size:11px;color:#aaa0a1;line-height:1.4}
#nexTkCastDialog .tk-conduit-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#nexTkCastDialog .tk-conduit-pair button{margin:0;min-height:36px;background:transparent;border:1px solid #615b65;color:#fff;font-size:12px;white-space:normal}
#nexTkCastDialog .tk-conduit-pair button[aria-pressed=true]{background:#a92837!important;border-color:#a92837;color:white}
#nexTkCastDialog .tk-conduit-primary{width:100%;background:#a92837!important;border-color:#a92837!important;color:#fff!important;font-weight:700;min-height:36px}
#nexTkCastDialog .tk-conduit-primary[aria-pressed=true]{outline:2px solid #e57c87;outline-offset:1px}
#nexTkCastDialog .tk-conduit-counter{display:flex;justify-content:space-between;align-items:center;color:#e34a58;font-size:12px}
#nexTkCastDialog .tk-conduit-counter button{background:transparent;border:0;color:#e34a58;padding:3px 8px;font-size:20px}
#nexTkCastDialog .tk-conduit-card input[hidden]{display:none!important}`;
style.textContent+=`
#nexTkCastDialog.tk-conduit-simple{width:min(340px,calc(100vw - 32px));max-height:calc(100dvh - 40px);padding:16px;background:#1c1b1e;color:#fff;border:1px solid #494148;border-radius:8px;box-sizing:border-box;overflow:auto}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-head h3{margin:0;color:#fff;font-size:16px;letter-spacing:0;text-transform:none}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-head button{background:none;border:0;color:#ccc;font-size:22px;line-height:1;padding:2px 4px}
#nexTkCastDialog.tk-conduit-simple #tkCastForm{display:flex;flex-direction:column;gap:10px}
#nexTkCastDialog.tk-conduit-simple label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#ddd}
#nexTkCastDialog.tk-conduit-simple input,#nexTkCastDialog.tk-conduit-simple select{box-sizing:border-box;background:#111;color:white;border:1px solid #484048;border-radius:5px;max-width:100%}
#nexTkCastDialog.tk-conduit-simple [hidden]{display:none!important}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-cost{text-align:center;font-size:24px;font-weight:bold;margin:4px 0 0;color:#fff}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-info{text-align:center;font-size:12px;color:#bcb5b8;margin:0;line-height:1.4}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-info:empty{display:none}
#nexTkCastDialog.tk-conduit-simple .tk-modal-fields{display:grid;grid-template-columns:1fr;gap:8px}
#nexTkCastDialog.tk-conduit-simple .tk-sub{margin:0;font-size:11px;line-height:1.4}
#nexTkCastDialog.tk-conduit-simple .tk-conduit-effect{padding:9px 10px;background:#111;border:1px solid #484048;border-radius:5px;color:#eee;font-size:12px;line-height:1.5}
`;
style.textContent+="\n#nexTkCastDialog[data-intu-result=\"1\"]{width:min(440px,calc(100vw - 24px))}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-hits{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-hit{background:#121214;border:1px solid #39393e;border-radius:6px;padding:10px 6px;text-align:center;min-width:0}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice .d20x-graphic-roll{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));justify-items:center;gap:2px;margin:6px 0 0;padding:0;max-height:none;overflow:visible}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice .d20x-graphic-die,#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice .d20x-graphic-die.is-solid{width:100%;height:auto;max-width:36px;aspect-ratio:1;flex:none}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice .d20x-graphic-die svg{width:100%;height:100%}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice-fallback{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin-top:8px}\n#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-dice-fallback span{border:1px solid #666873;border-radius:4px;padding:3px 0;color:#fff;background:#222328;font-weight:700}\n@media(max-width:375px){#nexTkCastDialog[data-intu-result=\"1\"] .tk-intu-hits{grid-template-columns:1fr}}\n";
style.textContent+='\n#nexTkCastDialog .tk-lamina-dice .d20x-graphic-roll{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));justify-items:center;gap:2px;max-height:none;overflow:visible;margin:4px 0;padding:0}#nexTkCastDialog .tk-lamina-dice .d20x-graphic-die{width:100%;height:auto;max-width:40px;aspect-ratio:1}';
style.textContent+='\n[data-lamina-inline] select{width:100%;min-width:0;background:#111;color:#fff;border:1px solid #444;border-radius:4px;padding:6px} [data-lamina-inline] .tk-lamina-controls label{font-size:12px;color:#ddd;display:block} [data-lamina-inline] .tk-dmg-die{background:transparent;border:0!important;padding:0!important;color:#fff;cursor:pointer} [data-lamina-inline] .tk-dmg-die:disabled{opacity:.4;cursor:not-allowed}';
style.textContent+='\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-controls .tk-lamina-movement{display:flex!important;align-items:center;justify-content:flex-start;gap:8px;line-height:1.4} :is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-controls input[type=checkbox]{width:16px!important;min-width:16px!important;max-width:16px!important;height:16px!important;flex:0 0 16px;margin:0!important;accent-color:#a92837}';
style.textContent+="\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell{background:#202022;border:1px solid #38383c;border-radius:6px;overflow:hidden}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell>.tk-dmg-card{background:transparent;border:0;border-radius:0}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-card>summary{gap:8px;padding:12px;min-width:0}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell summary strong{min-width:0;overflow-wrap:anywhere}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-toolbar .tk-lamina-movement{flex:1 1 150px;font-size:12px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-pick{width:auto!important;min-width:0!important;flex:0 0 auto!important;padding:6px 10px!important;min-height:30px!important;background:#a92837!important;border:1px solid #a92837!important;color:#fff!important;font-size:11px;white-space:nowrap}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-grid{padding:10px 12px;gap:6px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-version{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%!important;min-width:0!important;min-height:62px!important;padding:5px 3px!important;border:0!important;border-radius:4px;background:transparent!important;color:#fff;text-align:center;cursor:pointer;box-shadow:none;text-shadow:0 1px 4px #000}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-version:hover:not(:disabled){background:rgba(169,40,55,.16)!important;color:#fff}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-version:focus-visible{outline:2px solid #ef6b76;outline-offset:1px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-version:disabled{opacity:.45;cursor:not-allowed}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-label{margin:0;color:#c9c9ce;font-size:10px;letter-spacing:0}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-roll{min-height:22px;justify-content:center;gap:4px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-formula{font-size:15px;color:#fff}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-cost{font-size:12px;color:#ddd}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-hint{display:block;padding:0 12px 10px;font-size:11px;color:#bfbfc5;line-height:1.4}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active{display:flex;flex-direction:column;gap:8px;background:#19191c;border-top:1px solid #3e3e42;border-left:3px solid #a92837;padding:10px 12px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active>div{min-width:0}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-name{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;flex:1 1 130px;min-width:0}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;border-top:1px solid #3a3a40;padding-top:8px}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-stats:not(.has-prepared){grid-template-columns:minmax(0,1fr)}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-stat{min-width:0;display:grid;gap:3px;align-content:start}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active .tk-lamina-stat strong{font-size:16px;line-height:1.3}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-stat strong span{font-size:12px;font-weight:500;color:#d4d4da}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-meta{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 10px;padding-top:7px;border-top:1px solid #333339}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-meta small{line-height:1.3}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active-label{font-size:11px;font-weight:700;color:#ec6b78}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active strong{font-size:14px;color:#fff;overflow-wrap:anywhere}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-bonus{font-size:12px;color:#eee;line-height:1.4;overflow-wrap:anywhere}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-active small{font-size:11px;color:#c6c6cb;white-space:normal}\n:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-end{flex:0 0 auto!important;min-width:0!important;width:auto!important;min-height:30px!important;padding:6px 9px!important;margin-left:auto!important;border:1px solid #a92837!important;background:transparent!important;color:#ff8791!important;font-size:11px;white-space:nowrap;cursor:pointer}\n@media(max-width:360px){:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-grid{padding:8px;gap:4px}:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-version{padding:6px 2px!important}:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-label{font-size:9px}:is(#nexTkPanel,[data-lamina-inline]) .tk-lamina-shell .tk-dmg-formula{font-size:13px}}\n";
style.textContent+=`
/* Layout compacto do Amaldiçoar Arma, sem herdar botões de largura total da ficha. */
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card]{min-width:0;width:100%;box-sizing:border-box;background:#18181a;border:1px solid #38383c}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card]>.tk-dmg-card>summary{display:flex;align-items:center;gap:8px;padding:12px;min-width:0;border-bottom:1px solid #353237}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-element{flex:0 0 auto;max-width:none;color:#d1c9cd;font-size:11px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-toolbar:empty{display:none}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-toolbar .tk-lamina-movement{flex:1 1 150px;min-width:0}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button:is(.tk-lamina-pick,.tk-lamina-end){display:inline-flex!important;align-items:center!important;justify-content:center!important;width:auto!important;max-width:100%!important;min-width:0!important;flex:0 0 auto!important;min-height:32px!important;padding:6px 10px!important;margin:0!important;line-height:1.2!important;white-space:nowrap!important;border:1px solid #a92837!important;box-shadow:none!important;font-weight:700}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button.tk-lamina-pick{background:#a92837!important;color:#fff!important}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button.tk-lamina-end{background:transparent!important;color:#ff929c!important;margin-left:auto!important}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button:is(.tk-lamina-pick,.tk-lamina-end):hover{background:#b43242!important;color:#fff!important}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;padding:10px 12px;gap:6px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button.tk-lamina-version{min-width:0!important;width:100%!important;min-height:76px!important;padding:7px 3px!important;margin:0!important;border:1px solid #484347!important;border-radius:5px!important;background:rgba(10,10,12,.65)!important;color:#fff!important;gap:5px;box-shadow:none!important;box-sizing:border-box}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button.tk-lamina-version:hover:not(:disabled){background:#3d2027!important;border-color:#a92837!important}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] button:focus-visible{outline:2px solid #ef6b76!important;outline-offset:1px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-label{color:#ded8dc}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-cost{color:#e8a9b0;font-weight:700}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active{display:grid;gap:8px;background:#151517;padding:10px 12px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active-name{display:grid;gap:3px;flex:1 1 110px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active-label{color:#ee8590;font-size:10px;text-transform:uppercase;letter-spacing:.035em}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active-name strong{font-size:15px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active-stats{padding:0;border:0;gap:6px}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-stat{background:#202023;border:1px solid #343438;border-radius:4px;padding:8px;min-width:0}
#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active-meta{padding:0;border:0}
@media(max-width:360px){#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card]>.tk-dmg-card>summary{padding:10px 8px;gap:5px}#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-element{font-size:10px}#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-dmg-grid{padding:8px;gap:4px}#sheetScreen :is([data-lamina-inline],#nexTkPanel) [data-lamina-card] .tk-lamina-active{padding:9px}}
`;
style.textContent+=".tk-duration-active{border:1px solid #71313a;border-radius:5px;margin:7px 0 10px;background:rgba(169,40,55,.07)}.tk-duration-active>summary{padding:9px 11px;color:#ed6b78;font-size:12px;font-weight:700;cursor:pointer}.tk-duration-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-top:1px solid #71313a}.tk-duration-row strong,.tk-duration-row small{display:block;font-size:12px}.tk-duration-row small{color:var(--muted,#aaa);margin-top:4px}.tk-duration-row button{flex-shrink:0;color:#ed6b78;border:1px solid #a92837;background:transparent;font-size:11px}";
style.textContent+="#nexTkCastDialog .tk-exorc-panel{grid-column:1/-1;display:flex!important;flex-direction:column;gap:7px;padding:0!important;margin:2px 0 4px;background:transparent;border:0;min-width:0}\n#nexTkCastDialog .tk-exorc-panel>strong{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;color:#eee}\n#nexTkCastDialog .tk-exorc-panel>strong small{font-size:11px;color:#ed6b78}\n#nexTkCastDialog .tk-exorc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n#nexTkCastDialog .tk-exorc-panel button{min-width:0!important;width:100%!important;min-height:34px!important;padding:7px 8px!important;font-size:12px!important;font-weight:700!important;text-align:center;line-height:1.2!important;border-radius:3px!important;border:1px solid #a92837!important;color:#ed6b78!important;background:transparent!important;white-space:normal!important;overflow-wrap:anywhere;cursor:pointer}\n#nexTkCastDialog .tk-exorc-panel button[aria-pressed=\"true\"]{background:#a92837!important;color:white!important}\n#nexTkCastDialog .tk-exorc-panel button:not(:disabled):not([aria-pressed=\"true\"]):hover{background:rgba(169,40,55,.14)!important}\n#nexTkCastDialog .tk-exorc-panel button:disabled{opacity:.4!important;cursor:not-allowed}\n#nexTkPanel .tk-exorc-prepared{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin:7px 0 10px;border:1px solid #a92837;border-radius:4px;background:rgba(169,40,55,.08);font-size:12px}\n#nexTkPanel .tk-exorc-prepared small{display:block;color:#bdb3b6;margin-top:4px}\n#nexTkPanel .tk-exorc-prepared button{background:transparent!important;border:1px solid #a92837!important;color:#ed6b78!important;font-size:11px;padding:6px 8px;white-space:nowrap}\n";
style.textContent+="\n#nexTkPanel .tk-exorc-quick{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:5px 0 9px;color:#bdb3b6;font-size:11px}#nexTkPanel .tk-exorc-quick button{background:transparent!important;border:1px solid #a92837!important;color:#ed6b78!important;padding:5px 9px;font-size:12px}#nexTkPanel .tk-exorc-quick button[aria-pressed='true']{background:#a92837!important;color:#fff!important}#nexTkPanel .tk-exorc-prepared{flex-wrap:wrap}#nexTkPanel .tk-exorc-prepared span{flex:1;min-width:100px}";
style.textContent+=`#nexTkPanel .tk-exorc-version-note{display:block;margin-top:5px;font-size:10px;line-height:1.35;color:#f0b6bc;overflow-wrap:anywhere}#nexTkPanel .tk-exorc-version-note.incompatible{color:#c1b9bf}#nexTkPanel .tk-exorc-prepared{align-items:center}#nexTkPanel .tk-exorc-prepared span{min-width:130px}#nexTkPanel .tk-exorc-prepared button{min-height:32px;white-space:normal;flex:0 0 auto;max-width:100%}`;
style.textContent+=`
#nexTkPanel .tk-exorc-quick{background:#18181b;border:1px solid #38343a;border-radius:5px;padding:8px 10px;margin:6px 0;box-sizing:border-box;min-width:0;color:#e1dce0;gap:8px}
#nexTkPanel .tk-exorc-quick>span{font-size:12px;line-height:1.3;min-width:0}
#nexTkPanel .tk-exorc-quick button{flex:0 0 auto;width:auto!important;min-height:30px!important;padding:5px 9px!important;margin:0!important;font-weight:700;border-radius:4px!important;white-space:nowrap}
#nexTkPanel .tk-exorc-prepared{display:grid!important;grid-template-columns:minmax(0,1fr);gap:8px;margin:6px 0 10px;padding:9px 10px;background:#18181b;border:1px solid #79323c;border-radius:5px;min-width:0;box-sizing:border-box}
#nexTkPanel .tk-exorc-prepared-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
#nexTkPanel .tk-exorc-prepared-title{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;min-width:0;line-height:1.3}
#nexTkPanel .tk-exorc-prepared-title strong{color:#fff;font-size:13px;overflow-wrap:anywhere}
#nexTkPanel .tk-exorc-prepared-title small{color:#ec8792;font-size:11px;font-weight:700;margin:0;white-space:nowrap}
#nexTkPanel .tk-exorc-prepared .tk-exorc-clear{width:auto!important;flex:none;min-width:0!important;min-height:28px!important;padding:4px 8px!important;margin:0!important;border-color:#4e4449!important;color:#d9cbd0!important}
#nexTkPanel .tk-exorc-prepared-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0}
#nexTkPanel .tk-exorc-prepared-options button{width:100%!important;min-width:0!important;min-height:34px!important;padding:6px!important;margin:0!important;white-space:normal!important;border-radius:4px!important;font-weight:700}
#nexTkPanel .tk-exorc-prepared-options button[aria-pressed="true"]{background:#a92837!important;color:#fff!important}
#nexTkPanel .tk-exorc-prepared-options button:hover:not([aria-pressed="true"]){background:rgba(169,40,55,.17)!important}
#nexTkPanel .tk-exorc-prepared-effect{margin:0!important;color:#c5bdc3}
#nexTkPanel .tk-exorc-prepared button:focus-visible,#nexTkPanel .tk-exorc-quick button:focus-visible{outline:2px solid #ef8591;outline-offset:1px}
`;
style.textContent+="\n#nexTkCastDialog:has(>form.tk-cast-standard){box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:90vh;padding:16px;background:#151416;border-color:#75434a;overflow-x:hidden}\n#nexTkCastDialog>.tk-cast-head{display:flex!important;align-items:center;justify-content:space-between;gap:12px;margin:0 0 7px}\n#nexTkCastDialog>.tk-cast-head h3{flex:1;min-width:0;margin:0!important;overflow-wrap:anywhere;color:#fff;font-size:15px;line-height:1.35;letter-spacing:0;text-transform:none}\n#nexTkCastDialog>.tk-cast-head button{flex:0 0 32px;width:32px;height:32px;display:grid;place-items:center;padding:0!important;background:#251e20;border-color:#564145}\n#nexTkCastDialog:has(>form.tk-cast-standard)>.tk-sub{font-size:11px;color:#bfaeb1;margin:0 0 13px}\n#nexTkCastDialog form.tk-cast-standard{display:flex;flex-direction:column;gap:10px;margin:0}\n#nexTkCastDialog form.tk-cast-standard [hidden]{display:none!important}\n#nexTkCastDialog .tk-cast-standard .tk-modal-fields{margin:0;gap:8px;align-items:start}\n#nexTkCastDialog .tk-cast-standard .tk-modal-fields>label{min-width:0;display:grid;gap:5px;color:#ddd}\n#nexTkCastDialog .tk-cast-standard .tk-modal-fields>label[hidden]{display:none!important}\n#nexTkCastDialog .tk-cast-standard .tk-modal-fields>label:only-child{grid-column:1/-1}\n#nexTkCastDialog .tk-cast-standard .tk-cast-adjustments .tk-modal-fields>label:first-child:not(:only-child){grid-column:auto}\n#nexTkCastDialog .tk-cast-standard .tk-cast-effects:not(:has(#tkHealLine:not([hidden])))>#tkDamageLine,#nexTkCastDialog .tk-cast-standard .tk-cast-effects:not(:has(#tkDamageLine:not([hidden])))>#tkHealLine{grid-column:1/-1}\n#nexTkCastDialog .tk-cast-standard :is(input:not([type=checkbox]):not([type=hidden]),select,textarea){box-sizing:border-box;min-width:0;max-width:100%;background:#1c1b1e!important;border:1px solid #484348!important;border-radius:5px;padding:8px;color:#fff}\n#nexTkCastDialog .tk-cast-standard :is(input:not([type=checkbox]):not([type=hidden]),select){min-height:36px}\n#nexTkCastDialog .tk-cast-standard :is(#tkBuffLine,#tkBuffDiceLine){display:grid;gap:5px}\n#nexTkCastDialog .tk-cast-standard .tk-cast-check{display:flex;align-items:center;gap:7px;color:#ddd}\n#nexTkCastDialog .tk-cast-standard .tk-cast-check input{margin:0;accent-color:#a92837}\n#nexTkCastDialog .tk-cast-standard .tk-cast-effect-title{margin:3px 0 0;padding:11px 0 0;border-top:1px solid #393438;color:#fff;font-size:13px;letter-spacing:0;text-transform:none}\n#nexTkCastDialog .tk-cast-adjustments{border:1px solid #3e3539;background:#1a181b;border-radius:5px;padding:9px 10px}\n#nexTkCastDialog .tk-cast-adjustments summary{cursor:pointer;color:#dbabb1;font-size:12px;font-weight:600}\n#nexTkCastDialog .tk-cast-adjustments[open] summary{margin-bottom:10px}\n#nexTkCastDialog .tk-cast-standard .tk-foot{margin:0;padding-top:9px;border-top:1px solid #3c3438;gap:8px}\n#nexTkCastDialog .tk-cast-standard .tk-foot button{min-height:36px}\n#nexTkCastDialog .tk-cast-standard .tk-foot button[type=submit]{background:#a92837;border-color:#b3424c;flex:1;font-weight:600}\n#nexTkCastDialog .tk-cast-standard .tk-foot button[type=button]{background:#242024;border-color:#4c4145}\n#nexTkCastDialog .tk-cast-standard :is(.tk-sub,.tk-warning){margin:0;font-size:11px;line-height:1.4}\n#nexTkCastDialog .tk-cast-standard .tk-resistance-panel{margin-top:0}\n@media(max-width:380px){#nexTkCastDialog:has(>form.tk-cast-standard){padding:12px}#nexTkCastDialog .tk-cast-standard .tk-modal-fields{grid-template-columns:1fr}}\n";
document.head.append(style);
function top(){
 if(!canCast()){host.innerHTML='';if(modal.open&&typeof modal.close==='function')modal.close();return;}
 host.innerHTML='<div id="tkBody"></div>';
 renderBody();
}
function renderBody(){
 if(!host.isConnected)return;
 const el=document.getElementById('tkBody');if(!el)return;
 if(view==='conjurar'){
  el.innerHTML=(window.d20xIntuitivo?.(40)?'<p>'+intuLimit()+'</p>':'')+'<div class="tk-fields"><input id="tkLearnedSearch" type="search" placeholder="Buscar ritual…" aria-label="Buscar ritual" value="'+esc(query)+'"></div>'+
  '<nav class="tk-type-filters" aria-label="Filtrar tipos de ritual">'+['Todos','Dano','Cura','Suporte'].map(x=>'<button type="button" class="tk-type-filter" data-tk-type="'+x+'" aria-pressed="'+String(typeFilter===x)+'">'+x+'</button>').join('')+'</nav>'+
  exorcQuickOptions()+exorcPreparedHTML()+activeDurationCards()+conduitTransferCards()+'<div id="tkLearnedCards" class="tk-dmg-list"></div>';
  drawLearned();return;
 }
 if(view==='grimorio'){
  el.innerHTML='<p class="tk-sub">Consulte os rituais e adicione à ficha conforme as permissões do seu personagem. Sem símbolos ou ilustrações.</p>'+
  '<div class="tk-fields"><input aria-label="Pesquisar ritual" id="tkSearch" type="search" placeholder="Pesquisar pelo nome…" value="'+esc(query)+'">'+
  '<select aria-label="Elemento" id="tkElement"><option value="">Todos os elementos</option>'+['Sangue','Morte','Energia','Conhecimento','Medo'].map(x=>'<option '+(element===x?'selected':'')+'>'+x+'</option>').join('')+'</select>'+
  '<select aria-label="Círculo" id="tkCircle"><option value="">Todos os círculos</option>'+[1,2,3,4].map(x=>'<option value="'+x+'" '+(circle===String(x)?'selected':'')+'>'+x+'º círculo</option>').join('')+'</select>'+
  '<select aria-label="Fonte" id="tkSource"><option value="">Todas as fontes</option>'+['Livro básico','Sobrevivendo ao Horror','Homebrew'].map(x=>'<option '+(source===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'+
  '<div class="tk-sub" id="tkResultCount"></div><div class="tk-cards" id="tkResults"></div>';
  drawGrimoire();return;
 }
 if(view==='ativos'){
  const arr=kit().active;
  const sustained=arr.filter(a=>Number(a.upkeep)>0);
  const fluxo=typeof nexHasSheetPower==='function'&&nexHasSheetPower('Fluxo de Poder')&&Number(state.nex)>=60&&sustained.length>=2?'<div class="tk-modal-fields"><label>Ritual 1 <select id="tkFluxo1">'+sustained.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>').join('')+'</select></label><label>Ritual 2 <select id="tkFluxo2">'+sustained.map((a,i)=>'<option value="'+esc(a.id)+'" '+(i===1?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></label><button type="button" class="tk-button" data-tk-fluxo="1">Sustentar dois rituais (Fluxo de Poder)</button></div>':'';
  el.innerHTML=fluxo+'<p class="tk-sub">Avance uma rodada manualmente ou encerre os efeitos. A sustentação só desconta PE quando você confirmar a rodada.</p>'+
  (arr.length?'<div class="tk-cards">'+arr.map(a=>'<article class="tk-card"><div class="tk-row"><strong>'+esc(a.name)+'</strong><small>'+esc(a.version)+' · '+esc(a.duration||'Duração não indicada')+'</small></div>'+
  '<p>Rodadas acompanhadas: '+Math.max(0,Number(a.rounds)||0)+' · Sustentação configurada: '+Math.max(0,Number(a.upkeep)||0)+' PE/rodada</p>'+
  '<div class="tk-actions"><button type="button" class="tk-button" data-tk-round="'+esc(a.id)+'">Avançar 1 rodada</button><button type="button" class="tk-button" data-tk-end="'+esc(a.id)+'">Encerrar</button>'+(typeof nexHasSheetPower==='function'&&window.D20X_RETENTION_ENABLED?.()&&!/instant[aâ]ne/i.test(a.duration||'')?'<button type="button" class="tk-button" data-tk-reter="'+esc(a.id)+'">Saiu da linha de efeito · reter</button><button type="button" class="tk-button" data-tk-condition data-tk-reter="'+esc(a.id)+'">Condição · reter por 1 PE</button>':'')+'</div></article>').join('')+'</div><div class="tk-actions"><button class="tk-button" type="button" data-tk-scene-end="1">Encerrar cena (todos)</button></div>':'<p class="tk-sub">Nenhum ritual ativo. Conjure um ritual aprendido e marque “Manter ativo”.</p>');
  return;
 }
 if(view==='historico'){
  const arr=kit().history;
  el.innerHTML='<div class="tk-row"><span class="tk-sub">Últimas 200 ações desta ficha.</span><button type="button" class="tk-button" data-tk-clear="1" '+(!arr.length?'disabled':'')+'>Limpar histórico</button></div>'+
   (arr.length?'<div class="tk-cards">'+arr.map(h=>'<article class="tk-card"><div class="tk-row"><strong>'+esc(h.type)+'</strong><small>'+esc(new Date(h.at).toLocaleString('pt-BR'))+'</small></div><p>'+esc(h.name||h.note||'')+(h.version?' · '+esc(h.version):'')+'</p><p class="tk-sub">'+(Number(h.cost)>0?'-'+esc(h.cost)+' PE'+(h.peAfter!==undefined?' · Restantes: '+esc(h.peAfter)+' PE':''):'Sem gasto de PE')+'</p>'+
   (h.to?'<p>Teste de '+esc(h.to.skill||'Ocultismo')+': '+esc(h.to.total)+' / DT '+esc(h.to.dt)+' · '+(h.to.passed?'Sucesso':'Falha')+'</p>':h.type==='Conjuração'?'<p>Teste de Ocultismo: dispensado (Medo)</p>':'')+
   (h.effect?.damage?'<p>Dano: '+esc(h.effect.damage.total)+' ('+esc(h.effect.damage.expression)+')</p>':'')+
   (h.effect?.healing?'<p>Cura: '+esc(h.effect.healing.total)+' ('+esc(h.effect.healing.expression)+')</p>':'')+
   (h.effect?.type==='Buff'?'<p>Buff/Suporte: '+esc(h.effect.buffText||'Efeito registrado')+'</p>':'')+
   ((h.sanLoss||h.permanentSanLoss)?'<p>Sanidade: -'+esc(h.sanLoss||0)+' atual · -'+esc(h.permanentSanLoss||0)+' permanente</p>':'')+
   '</article>').join('')+'</div>':'<p class="tk-sub">O histórico será preenchido quando você conjurar ou sustentar rituais.</p>');
  return;
 }
 if(view==='combos'){
  const k=kit(),arr=learned();
  el.innerHTML='<p class="tk-sub">Monte sequências para consulta. Criar uma combinação não gasta PE nem conjura automaticamente.</p>'+
  '<form id="tkComboForm"><div class="tk-fields"><label>Nome da combinação<input name="name" maxlength="75" required placeholder="Ex.: Preparação para exploração"></label><label>Observações<input name="note" maxlength="240" placeholder="Ordem de uso, estratégia…"></label></div>'+
  '<div class="tk-sub">Selecione de 2 a 8 rituais aprendidos:</div><div class="tk-select-list">'+arr.map(r=>'<label><input type="checkbox" name="ritual" value="'+esc(r.id)+'">'+esc(r.name)+' <small>('+esc(r.circle)+'º)</small></label>').join('')+'</div>'+
  '<div class="tk-actions"><button type="submit" class="tk-button" '+(arr.length<2?'disabled':'')+'>Salvar combinação</button></div></form>'+
  '<h3>Combinações salvas</h3>'+(k.combos.length?'<div class="tk-cards">'+k.combos.map(c=>{
   const parts=(c.ritualIds||[]).map(rid=>arr.find(r=>String(r.id)===String(rid))).filter(Boolean);
   const total=parts.reduce((a,r)=>a+finalPrice(r,'Normal',0),0);
   return '<article class="tk-card"><div class="tk-row"><strong>'+esc(c.name)+'</strong><small>Estimativa base: '+total+' PE</small></div><p>'+esc(parts.map(r=>r.name).join(' → ')||'Rituais indisponíveis nesta ficha')+'</p><p class="tk-sub">'+esc(c.note||'')+'</p><div class="tk-actions">'+(parts.length?'<button type="button" class="tk-button" data-tk-cast="'+esc(parts[0].id)+'">Conjurar primeiro ritual</button>':'')+'<button type="button" class="tk-button" data-tk-delete-combo="'+esc(c.id)+'">Excluir combinação</button></div></article>';
  }).join('')+'</div>':'<p class="tk-sub">Nenhuma combinação salva.</p>');
 }
}
let bookFocus=null;
function fullCastCard(r,book=false){
 if(!book&&window.d20xLamina?.(10)&&laminaIs(r,'amaldicoar arma'))return laminaCard(r);
 const action=book?window.D20XGrad.bookAction(r):'';
 const ready=book&&action.includes('data-grad="cast"');
 const opened=book&&(bookFocus===r.id||ready);
 const diceIcon='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1.7 20.7 6.8v10.4L12 22.3l-8.7-5.1V6.8z"/><path d="m12 1.7-4.2 8.4 4.2 12.2 4.2-12.2L12 1.7ZM3.3 6.8l4.5 3.3h8.4l4.5-3.3m-17.4 10.4 4.5-7.1m12.9 7.1-4.5-7.1"/></svg>';
  const d=info(r),allowedCircle=permittedCircle();
  const columns=['Normal','Discente','Verdadeiro'].map(version=>{
   const enhanced=version==='Discente'?d.discente:d.verdadeiro;
   const optionAvailable=version==='Normal'||hasEnhance(enhanced)||Boolean(version==='Discente'?d.discenteDice:d.verdadeiroDice);
   const config=effectSettings(r,version),choice=exorcPreparedChoice(),para=choice?exorcCatalyst(r,d,version,config,choice):null;
   const isDamage=['Dano','Dano + Cura'].includes(config.type);
   const isHeal=config.type==='Cura';
   const formula=!optionAvailable?'':window.d20xLamina?.(99)&&laminaIs(r,'lamina do medo')?'10d8 / 0 PV':config.buffDice?'+'+config.buffDice+' bônus':isDamage?(para?.damageDice||config.damageDice||'VARIÁVEL'):isHeal?(config.healDice||'CURA'):'EFEITO';
   const effectDetails=(config.buffDice?'Bônus de dano: +'+config.buffDice+' do elemento '+r.element+'. Aplica-se nos ataques enquanto o efeito durar.\n':'')+String(config.buffText||d.note||d.description||'Efeito não cadastrado.').trim();
   const shortEffect=effectDetails.length>190?effectDetails.slice(0,187)+'…':effectDetails;
   const required=version==='Discente'?Number(d.discenteCircle)||requirement(d.discente):version==='Verdadeiro'?Number(d.verdadeiroCircle)||requirement(d.verdadeiro):0;
   const price=finalPrice(r,version,para?.valid?2:0),needsCost=version!=='Normal'&&enhancePrice(enhanced)===null;
   const blockReason=!optionAvailable?'Versão não disponível':
    false?'Dados não cadastrados':
    isHeal&&config.healDice&&!rollSimpleDicePattern(config.healDice)?'Dados não cadastrados':
    price>availableTurnPE()?'Limite de PE neste turno':
    price>pe()?'PE insuficiente':'';
   const disabled=Boolean(blockReason)||needsCost||(book&&!ready);
   return '<div class="tk-dmg-version '+(disabled?'tk-dmg-disabled':'')+'">'+
    '<span class="tk-dmg-label">'+version.toUpperCase()+'</span>'+
    '<div class="tk-dmg-roll"><span class="tk-dmg-formula">'+esc(formula||'—')+'</span>'+
    (optionAvailable?'<button type="button" class="tk-dmg-die" data-tk-cast="'+esc(r.id)+'" data-tk-version="'+version+'" aria-label="Conjurar '+esc(r.name)+' '+version+': '+esc(formula)+'" title="'+esc(blockReason||('Conjurar '+version+' · '+price+' PE'))+'" '+(disabled?'disabled':'')+'>'+diceIcon+'</button>':'')+'</div>'+
    (blockReason?'<small class="tk-dmg-lock">'+esc(blockReason)+'</small>':needsCost?'<small class="tk-dmg-lock">Custo não cadastrado</small>':'<small class="tk-dmg-cost">'+price+' PE</small>')+
   (optionAvailable&&para?'<small class="tk-exorc-version-note'+(para.valid?'':' incompatible')+'">'+esc(para.valid?para.text:choice==='ampliador'?'Escolha alcance ou área':'Incompatível com o catalisador')+'</small>':'')+
    (optionAvailable&&!isDamage?'<span class="tk-dmg-effect" title="'+esc(effectDetails)+'">'+esc(shortEffect)+'</span>':'')+'</div>';
  }).join('');
  const type=effectSettings(r,'Normal').type;
  const categories=window.NEX_RITUAL_EFFECTS?.[signature(r)]?.categories;
  const category=categories?.length>1?categories.join(' + '):type==='Cura'?'Cura':type==='Buff'?'Suporte':type==='Dano + Cura'?'Dano + Cura':'Dano';
  const summary=conciseRitualEffect(d.description||d.note);
  const parameters=ritualCastingParams(d);
  return '<details class="tk-dmg-card" '+(book?'data-book-cast="'+esc(r.id)+'" '+(opened?'open ':''):'')+'data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><summary><span class="tk-dmg-chevron">⌄</span><strong>'+esc(r.name)+(laminaIs(r,'amaldicoar arma')?' · '+esc(r.element):'')+'</strong><span class="tk-dmg-element">'+(book?'Grimório · ':'')+esc(category)+' · '+(laminaIs(r,'amaldicoar arma')?'':esc(r.element)+' · ')+esc(r.circle)+'º</span></summary>'+
  (book&&!ready?'<div style="padding:6px 12px 10px">'+action+'</div>':'')+
  '<div class="tk-dmg-grid">'+columns+'</div>'+
  '<details class="tk-dmg-about"><summary>Ver efeito e dados do ritual</summary><div class="tk-dmg-about-content"><p>'+esc(summary)+'</p>'+
  (parameters?'<p class="tk-ritual-parameters">'+parameters+'</p>':'')+
  (d.resistance?'<p><strong>Resistência:</strong> '+esc(d.resistance)+'</p>':'')+
  '</div></details></details>';

}
host.addEventListener('toggle',e=>{
 const el=e.target;if(!el.open||!el.hasAttribute('data-test-cast'))return;
 const r=learned().find(x=>String(x.id)===el.dataset.testCast);if(!r)return;
 const tmp=document.createElement('template');tmp.innerHTML=fullCastCard(r);
 const card=tmp.content.querySelector('.tk-dmg-card');card.querySelector('summary').remove();
 el.append(...Array.from(card.childNodes));el.removeAttribute('data-test-cast');
},true);
host.addEventListener('click',e=>{const b=e.target.closest('[data-book-cast] [data-grad]');if(b)bookFocus=b.closest('[data-book-cast]').dataset.bookCast;},true);
function drawLearned(){
 const container=document.getElementById('tkLearnedCards');if(!container)return;
 const book=state.graduado&&!state.graduado.lost&&window.D20XGrad?.active(40)?state.graduado.book:[];
 const matches=r=>{
  if(!ritualAvailable(r))return false;
  if(!norm(r.name+' '+r.element).includes(norm(query)))return false;
  if(typeFilter==='Todos')return true;
  const preset=window.NEX_RITUAL_EFFECTS?.[signature(r)];
  const effective=effectSettings(r,'Normal').type;
  const labels=preset?.categories|| (effective==='Dano + Cura'?['Dano','Cura']:[effective==='Buff'?'Suporte':effective]);
  return labels.includes(typeFilter);
 };
 const cards=book.filter(matches).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).map(r=>fullCastCard(r,true)).join('');
 bookFocus=null;
 const list=(state.rituals||[]).filter(matches);
 container.innerHTML=cards+(list.length?list.map(r=>{
  if(!state.d20xTestSheet)return fullCastCard(r);
  const type=effectSettings(r,'Normal').type;
  const categories=window.NEX_RITUAL_EFFECTS?.[signature(r)]?.categories;
  const category=categories?.length>1?categories.join(' + '):type==='Cura'?'Cura':type==='Buff'?'Suporte':type==='Dano + Cura'?'Dano + Cura':'Dano';
  return '<details class="tk-dmg-card" data-test-cast="'+esc(r.id)+'" data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><summary><span class="tk-dmg-chevron">⌄</span><strong>'+esc(r.name)+(laminaIs(r,'amaldicoar arma')?' · '+esc(r.element):'')+'</strong><span class="tk-dmg-element">'+esc(category)+' · '+(laminaIs(r,'amaldicoar arma')?'':esc(r.element)+' · ')+esc(r.circle)+'º</span></summary>'+'</details>';
 }).join(''):cards?'':'<p class="tk-sub">Nenhum ritual aprendido encontrado. Adicione rituais na aba Rituais.</p>');
}
function drawGrimoire(){
 const dst=document.getElementById('tkResults');if(!dst)return;
 const all=catalog();
 const opts=all.filter(x=>(!query||norm(x.name+' '+x.element+' '+x.source).includes(norm(query)))&&(!element||x.element===element)&&(!circle||String(x.circle)===circle)&&(!source||x.source===source));
 document.getElementById('tkResultCount').textContent=opts.length+' rituais encontrados';
 const accessible=typeof nex12CanShowRituals!=='function'||nex12CanShowRituals();
 const unlocked=typeof nex12RitualAllowed==='function'?nex12RitualAllowed():1;
 dst.innerHTML=opts.length?opts.slice(0,150).map((r,i)=>{
  const learnedItem=learned().find(x=>signature(x)===signature(r));
  const exclusive=exclusiveRequirement(r);
  const blocked=!accessible||!!exclusive||(state.class==='Ocultista'&&Number(r.circle)>unlocked);
  const data=info(r);
  return '<article class="tk-card" data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><div class="tk-row"><strong>'+esc(r.name)+'</strong><small>'+esc(r.element)+' · '+esc(r.circle)+'º círculo · '+esc(r.source)+'</small></div>'+
   '<details><summary style="color:#f04455;font-weight:700">Mais informações</summary>'+
   '<p>Execução: '+esc(data.execution||'Não especificada')+' · Alcance: '+esc(data.range||'Não especificado')+'</p>'+
   '<p>Alvo: '+esc(data.target||'Conferir no livro')+' · Duração: '+esc(data.duration||'Conferir no livro')+'</p>'+
   '<p>Resistência: '+esc(data.resistance||'Não consta')+'</p>'+
   (data.discente?'<p>Discente: '+esc(data.discente)+'</p>':'')+
   (data.verdadeiro?'<p>Verdadeiro: '+esc(data.verdadeiro)+'</p>':'')+
   '<p class="tk-sub">'+esc(window.NEX_RITUAL_PUBLICATION?.(data)?(window.NEX_COMPACT_ABILITY_TEXT?.(data.description||'Consulte o livro para o efeito integral e suas condições.')?.summary||(data.description||'Consulte o livro para o efeito integral e suas condições.')):(data.description||'Consulte o livro para o efeito integral e suas condições.'))+'</p>'+(window.NEX_RITUAL_PUBLICATION?.(data)?'<p class="tk-sub">Fonte: '+esc(window.NEX_RITUAL_PUBLICATION(data))+' · resumo de consulta</p><p class="tk-sub">Consulte a publicação oficial para as regras completas e limitações.</p>':'')+'</details>'+
   '<div class="tk-actions">'+(learnedItem?'<button type="button" class="tk-button" data-tk-cast="'+esc(learnedItem.id)+'">Conjurar</button>':
   '<button type="button" class="tk-button" data-tk-learn="'+esc(signature(r))+'" '+(blocked?'disabled':'')+'>'+(exclusive?'Exclusivo: '+esc(exclusive)+' · NEX 99%':blocked?'Círculo indisponível':'Adicionar à ficha')+'</button>')+'</div></article>';
 }).join(''):'<p class="tk-sub">Nenhum ritual encontrado.</p>';
}
function laminaIs(r,name){return norm(r?.name)===name&&Number(r.circle)===(name==='lamina do medo'?4:1);}
function laminaOptions(){
 const known=laminaKnown();
 return known.length?known:catalog().filter(r=>laminaIs(r,'amaldicoar arma')&&r.source==='Livro básico');
}
function laminaChoice(){
 return state.nexAutoChoices||(state.nexAutoChoices={});
}
function laminaKnown(){
 return window.NEX_LAMINA_RECORDS?.()||(Array.isArray(state.rituals)?state.rituals:[]).filter(r=>r.id&&laminaIs(r,'amaldicoar arma')&&r.source!=='Homebrew'&&r.source!=='Personalizado');
}
function laminaSelected(){
 const known=laminaKnown(),C=laminaChoice();return known.find(r=>String(r.id)===String(C.laminaLinkedRitual))||known.find(r=>String(r.id)===String(C.laminaCastRitual))||known[0];
}
function laminaPick(){
 if(!window.d20xLamina?.(10)||!window.D20XChooseRitual)return;
 const owner=state,known=laminaKnown();
 const eligible=r=>laminaIs(r,'amaldicoar arma')&&r.source==='Livro básico'&&(!known.length||known.some(x=>norm(x.element)===norm(r.element)));
 window.D20XChooseRitual({title:known.length?'Vincular Amaldiçoar Arma':'Escolher ritual · Lâmina Maldita',circles:[1],elementAction:known.length?'Vincular':'Aprender',eligible,choose(r){
  if(state!==owner||!window.d20xLamina?.(10)||!eligible(r))return;
  let record=laminaKnown().find(x=>norm(x.element)===norm(r.element));
  if(!record){
   if(laminaKnown().length||!window.NEX_LAMINA_LEARN?.(r.element))return toast('Não foi possível aprender o ritual.');
   record=laminaKnown().find(x=>norm(x.element)===norm(r.element));
  }
  if(!record)return;
  const C=laminaChoice();C.laminaLinkedRitual=String(record.id);C.laminaCastRitual=String(record.id);C.laminaCastMovement=false;
  laminaRefresh();nex12RenderRitualList();window.NEX_RITUAL_TOOLS?.refresh();
 }});
}
function laminaVersionAllowed(r,version){
 if(!r||!['Normal','Discente','Verdadeiro'].includes(version))return false;
 if(version==='Normal')return true;
 const d=info(r),enhance=version==='Discente'?d.discente:d.verdadeiro;
 return hasEnhance(enhance)&&enhancePrice(enhance)!==null&&Math.max(requirement(enhance),Number(version==='Discente'?d.discenteCircle:d.verdadeiroCircle)||0)<=permittedCircle();
}
function laminaPanelHTML(fixed='',ability=false){
 const C=laminaChoice(),opts=laminaOptions(),r=opts.find(x=>String(x.id??x.key)===String(fixed||C.laminaCastRitual))||opts[0],weapons=laminaWeapons();
 if(!r)return '<p class="tk-sub">Amaldiçoar Arma indisponível.</p>';
 const rid=String(r.id??r.key),movement=!!r.id&&!r.laminaGranted&&C.laminaCastMovement===true;
 const diceIcon='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1.7 20.7 6.8v10.4L12 22.3l-8.7-5.1V6.8z"/><path d="m12 1.7-4.2 6.8 4.2 12.2 4.2-12.2L12 1.7ZM3.3 6.8l4.5 3.3h8.4l4.5-3.3m-17.4 10.4 4.5-7.1m12.9 7.1-4.5-7.1"/></svg>';
 const cols=['Normal','Discente','Verdadeiro'].map(version=>{
  const available=laminaVersionAllowed(r,version),price=available?finalPrice(r,version,movement?1:0):0,formula=({Normal:'1d6',Discente:'2d6',Verdadeiro:'4d6'})[version],off=!available||!weapons.length||price>pe();
  const reason=!available?'Versão indisponível':!weapons.length?'Equipe uma arma':price>pe()?'PE insuficientes':'';
  const label=available?'Conjurar '+version+' · +'+formula+' de dano adicional · '+price+' PE'+(reason?' · '+reason:''):version+' indisponível';
  return '<button type="button" class="tk-lamina-version '+(off?'tk-dmg-disabled':'')+'" data-lamina-ritual-version="'+version+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" '+(off?'disabled':'')+'><span class="tk-dmg-label">'+version.toUpperCase()+'</span><span class="tk-dmg-roll"><span class="tk-dmg-formula">+'+formula+'</span>'+diceIcon+'</span><span class="'+(available?'tk-dmg-cost':'tk-dmg-lock')+'">'+(available?price+' PE':'Indisponível')+'</span></button>';
 }).join('');
 return '<div class="tk-lamina-controls" style="padding:8px 12px 0;display:grid;gap:8px">'+
 (!fixed&&opts.length>1?'<label>Elemento<select data-lamina-field="ritual" aria-label="Elemento">'+opts.map(x=>'<option value="'+esc(x.id??x.key)+'" '+(String(x.id??x.key)===rid?'selected':'')+'>'+esc(x.element)+'</option>').join('')+'</select></label>':'')+
 '<input type="hidden" data-lamina-rid value="'+esc(rid)+'">'+
 (!r.id?'<button type="button" class="tk-button" data-lamina-learn style="background:#a92837;color:#fff">Aprender Amaldiçoar Arma · '+esc(r.element)+'</button>':'')+
 '<div class="tk-lamina-toolbar">'+(!!r.id&&!r.laminaGranted?'<label class="tk-lamina-movement"><input type="checkbox" data-lamina-field="movement" '+(movement?'checked':'')+'>Ação de movimento · +1 PE</label>':'')+(ability&&laminaKnown().length>1?laminaPickButton(r):'')+'</div>'+
 '</div><div class="tk-dmg-grid">'+cols+'</div><small class="tk-lamina-hint">'+(weapons.length?'Dano adicional de '+esc(r.element)+' · Ataque com Ocultismo.':'Equipe uma arma para conjurar.')+'</small>';
}
function laminaPickButton(chosen){
 return '<button type="button" class="btn sm tk-lamina-pick" data-lamina-pick>'+(chosen?'Trocar ritual':laminaKnown().length?'Vincular ritual conhecido':'Escolher ritual')+'</button>';
}
function laminaActiveHTML(chosen,ability){
 const S=state.nexAutoSceneUses||{},buff=S.laminaBuff,active=laminaWeapons().find(w=>String(w.id)===String(S.laminaMalditaItem));
 if(!active||(!ability&&(!chosen||!buff||norm(chosen.element)!==norm(buff.element))))return '';
 const formula=/^(1|2|4)d6$/.exec(String(buff?.dice||'')),values=buff?.pendingRoll;
 const prepared=formula&&Array.isArray(values)&&values.length===Number(formula[1])&&values.every(n=>Number.isInteger(n)&&n>=1&&n<=6)?values.reduce((a,b)=>a+b,0):null;
 return '<div class="tk-lamina-active" role="group" aria-label="Efeito ativo de Amaldiçoar Arma"><div class="tk-lamina-active-head"><div class="tk-lamina-active-name"><span class="tk-lamina-active-label">Efeito ativo</span><strong>'+esc(active.name)+'</strong></div><button type="button" class="btn sm tk-lamina-end" data-lamina="end">Encerrar efeito</button></div>'+
  (buff?'<div class="tk-lamina-active-stats'+(prepared!==null?' has-prepared':'')+'"><div class="tk-lamina-stat"><small>Bônus de dano</small><strong>+'+esc(buff.dice)+' <span>'+esc(buff.element)+'</span></strong></div>'+
   (prepared!==null?'<div class="tk-lamina-stat"><small>Próximo ataque</small><strong>+'+prepared+' <span>de dano</span></strong></div>':'')+'</div>':'')+
  '<div class="tk-lamina-active-meta"><small>Perícia: Ocultismo</small><small>Até o fim da cena</small></div></div>';
}
function laminaCard(r=null){
 const ability=!r,chosen=r||laminaSelected();
 if(!chosen)return '<div class="tk-lamina-shell" data-lamina-card style="padding:10px 12px">'+laminaPickButton(null)+laminaActiveHTML(null,true)+'</div>';
 const fixed=String(chosen.id??chosen.key);
 return '<div class="tk-lamina-shell" data-lamina-card><details class="tk-dmg-card" '+(ability?'open ':'')+'data-ritual-element="'+esc(chosen.element)+'"><summary><span class="tk-dmg-chevron">⌄</span><strong>Amaldiçoar Arma</strong><span class="tk-dmg-element">'+esc(chosen.element)+' · 1º</span></summary><div data-lamina-controls data-ability="'+(ability?'1':'0')+'" data-fixed="'+esc(fixed)+'">'+laminaPanelHTML(fixed,ability)+'</div></details>'+laminaActiveHTML(chosen,ability)+'</div>';
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-lamina-pick]'))laminaPick();
});
function laminaOpen(rid=''){
 if(!window.d20xLamina?.(10))return;
 if(rid)laminaChoice().laminaCastRitual=String(rid);
 document.querySelector('[data-tab="rituals"]')?.click();document.querySelector('[data-d20x-ritual-mode="casting"]')?.click();view='conjurar';query='';typeFilter='Todos';top();
 Array.from(host.querySelectorAll('.tk-dmg-card')).find(el=>el.querySelector('[data-lamina-controls]')||el.querySelector('summary')?.textContent.includes('Amaldiçoar Arma'))?.setAttribute('open','');
}
function laminaRenderPanel(panel){
 panel.innerHTML=laminaPanelHTML(panel.dataset.fixed,panel.dataset.ability==='1');
 const card=panel.closest('.tk-dmg-card');
 if(card&&!panel.dataset.fixed){
  const selected=laminaOptions().find(x=>String(x.id??x.key)===panel.querySelector('[data-lamina-rid]')?.value);
  if(selected){card.dataset.ritualElement=selected.element;const tag=card.querySelector('.tk-dmg-element'),title=card.querySelector('summary strong');if(tag)tag.textContent=selected.element+' · 1º';if(title)title.textContent='Amaldiçoar Arma';}
 }
}
function laminaSyncPanels(){
 for(const panel of document.querySelectorAll('[data-lamina-controls]'))laminaRenderPanel(panel);
}
document.addEventListener('change',e=>{
 const field=e.target.closest('[data-lamina-field]'),panel=field?.closest('[data-lamina-controls]');if(!panel||!window.d20xLamina?.(10))return;
 const C=laminaChoice(),name=field.dataset.laminaField,focused=document.activeElement===field;
 if(name==='ritual')C.laminaCastRitual=field.value;
 else if(name==='movement')C.laminaCastMovement=field.checked;
 else return;
 // Both the ability card and the casting tab read the same saved choice.
 laminaSyncPanels();
 if(focused)panel.querySelector('[data-lamina-field="'+name+'"]')?.focus({preventScroll:true});
 save();
});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-lamina-learn],[data-lamina-ritual-version]'),panel=button?.closest('[data-lamina-controls]');if(!panel||!window.d20xLamina?.(10)||modal.open)return;
 const r=laminaOptions().find(x=>String(x.id??x.key)===panel.querySelector('[data-lamina-rid]')?.value);
 if(button.hasAttribute('data-lamina-learn')){if(r&&!r.id&&window.NEX_LAMINA_LEARN?.(r.element)){laminaRefresh();window.NEX_RITUAL_TOOLS?.refresh();toast('Amaldiçoar Arma aprendido.');}return;}
 laminaCastWeapon(r,button.dataset.laminaRitualVersion,!!r?.id&&!r.laminaGranted&&laminaChoice().laminaCastMovement===true);
});
function laminaCastWeapon(r,version,movement){
 if(!window.d20xLamina?.(10)||modal.open||!laminaVersionAllowed(r,version))return;
 const weapons=laminaWeapons();
 if(!weapons.length)return toast('Equipe uma arma para conjurar.');
 if(weapons.length===1)return laminaConfirm(r,weapons[0],version,movement);
 // Se houver mais de uma arma, a decisão continua sendo do jogador.
 const owner=state,rid=String(r.id??r.key),cost=finalPrice(r,version,r.id&&!r.laminaGranted&&movement?1:0);
 if(cost>pe())return toast('PE insuficientes.');
 modal.classList.remove('tk-conduit-simple');modal.classList.add('nex-tk-result-compact');modal.dataset.laminaDialog='weapon';
 modal.innerHTML='<div class="tk-roll-result"><header class="tk-roll-header"><strong>Escolher arma</strong><button type="button" data-tk-modal-close="1" aria-label="Fechar">×</button></header><div style="padding:12px;display:grid;gap:8px"><small>Amaldiçoar Arma · '+esc(version)+' · '+cost+' PE</small>'+weapons.map(w=>'<button type="button" class="btn sm nex-activation-red" data-lamina-weapon-pick="'+esc(w.id)+'" style="width:100%;padding:10px;background:#a92837;color:#fff">'+esc(w.name)+'</button>').join('')+'</div></div>';
 modal.querySelectorAll('[data-lamina-weapon-pick]').forEach(btn=>btn.addEventListener('click',()=>{
  if(state!==owner||!window.d20xLamina?.(10)||modal.dataset.laminaDialog!=='weapon'){modal.close();return;}
  const weapon=laminaWeapons().find(w=>String(w.id)===btn.dataset.laminaWeaponPick);
  const ritual=laminaOptions().find(x=>String(x.id??x.key)===rid);
  modal.close();
  if(!weapon)return toast('A arma não está mais equipada.');
  if(!ritual)return toast('Ritual indisponível.');
  laminaConfirm(ritual,weapon,version,movement);
 }));
 modal.showModal();
}
function laminaConfirm(r,weapon,version,requestedMovement=false){
 if(!window.d20xLamina?.(10)||modal.open||!weapon||!laminaVersionAllowed(r,version))return;
 const movement=!!r.id&&!r.laminaGranted&&requestedMovement;
 const d=info(r),enhance=version==='Discente'?d.discente:version==='Verdadeiro'?d.verdadeiro:'';
 if(version!=='Normal'&&(!hasEnhance(enhance)||enhancePrice(enhance)===null||Math.max(requirement(enhance),Number(version==='Discente'?d.discenteCircle:d.verdadeiroCircle)||0)>permittedCircle()))return toast('Versão indisponível.');
 const cost=finalPrice(r,version,movement?1:0);
 if(cost>pe())return toast('PE insuficientes.');
 if(!r.id){if(!window.NEX_LAMINA_LEARN?.(r.element))return toast('Não foi possível aprender o ritual.');}
 if(!spendCastPE(cost))return;
 const check=occultismRoll(cost,0),sanity=applyCastSanity(r.element,version,cost,check),formula=({Normal:'1d6',Discente:'2d6',Verdadeiro:'4d6'})[version];
 const buff=rollSimpleDice(formula);
 const S=state.nexAutoSceneUses||(state.nexAutoSceneUses={});S.laminaMalditaItem=String(weapon.id);S.laminaBuff={dice:formula,element:r.element,pendingRoll:buff.rolls.slice()};
 kit().turnSpent+=cost;laminaMarkRitual({execution:'padrão'},movement?['lamina']:[]);
 addHistory('Conjuração',{name:r.name,version,cost,to:check,sanLoss:sanity.lost,permanentSanLoss:sanity.permanent,note:'Arma: '+weapon.name+' · '+formula+' '+r.element+' · bônus preparado para o próximo ataque',effect:{type:'Buff',buff}});
 update();laminaRefresh();
 const effectText=weapon.name+': +'+formula+' de dano de '+r.element+' nos ataques. O bônus rolado agora será usado no próximo ataque; depois, os dados serão rolados novamente a cada ataque. A arma pode ser usada com Ocultismo.';
 modal.classList.remove('tk-conduit-simple');modal.classList.add('nex-tk-result-compact');modal.dataset.laminaDialog='result';
 modal.innerHTML=castingResultHTML({r,v:version,total:cost,paidPE:cost,executionOverride:movement?'Movimento':null,skipTargetResistance:true},check,sanity,{type:'Buff',buff,buffText:effectText,publicSummary:effectText,damageBonusFormula:'+'+formula});
 modal.showModal();
}
function laminaFear(){
 if(!window.d20xLamina?.(99)||modal.open)return;
 const r=learned().find(x=>laminaIs(x,'lamina do medo'));if(!r)return toast('Ritual indisponível.');
 const cost=10;if(!spendCastPE(cost))return toast('PE insuficientes.');
 kit().turnSpent+=cost;const sanity=applyCastSanity('Medo','Normal',cost,null),rolls=Array.from({length:10},()=>die(8)),total=rolls.reduce((a,b)=>a+b,0),dt=targetRitualDT(r);
 laminaMarkRitual({execution:'padrão'});addHistory('Conjuração',{name:r.name,cost,sanLoss:sanity.lost,permanentSanLoss:sanity.permanent,targetDT:dt,note:'Sucesso: '+total+' dano de Medo; falha: 0 PV',effect:{damage:{rolls,total,expression:'10d8',faces:8}}});
 update();laminaRefresh();
 modal.classList.remove('nex-tk-result-compact');modal.classList.add('tk-conduit-simple');modal.dataset.laminaDialog='result';
 modal.innerHTML='<div class="tk-conduit-head"><h3>Lâmina do Medo</h3><button type="button" data-tk-modal-close="1" aria-label="Fechar">×</button></div><div style="display:grid;gap:10px"><strong style="text-align:center">Fortitude · DT '+dt+'</strong><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="text-align:center;padding:9px;background:#30191c;border-radius:5px">Falha<strong style="display:block;font-size:26px">0 PV</strong>Morrendo</div><div style="text-align:center;padding:9px;background:#121214;border-radius:5px">Sucesso<strong style="display:block;font-size:26px">'+total+'</strong>Dano de Medo</div></div><div class="tk-lamina-dice">10d8'+(typeof d20xGraphicRollDice==='function'?d20xGraphicRollDice(rolls,null,8):rolls.join(' + '))+'</div><div>Sucesso: apavorado por 1 rodada. Dano ignora resistências.</div><small>−10 PE · −'+sanity.lost+' SAN · −'+sanity.permanent+' SAN máxima</small></div>';
 modal.showModal();
}
function intuFear(action){
 if(!window.d20xIntuitivo?.(99))return;
 const k=kit(),r=learned().find(x=>x.name==='Presença do Medo'&&x.element==='Medo');
 if(action==='end'){delete k.intuitivoActive;update();window.intuRedraw();return;}
 if(!r||!canCast()||modal.open)return;
 const start=action==='cast',cost=start?10:1;
 if(start===!!k.intuitivoActive)return toast(start?'Presença do Medo já está ativa.':'Conjure primeiro.');
 if(!spendCastPE(cost))return toast('PE insuficientes.');
 k.turnSpent+=cost;
 if(start)applyCastSanity('Medo','Normal',10,null);
 k.intuitivoActive=true;
 const dt=targetRitualDT(r);
 const hits=['Dano mental','Dano de Medo'].map(label=>{
  const rolls=Array.from({length:5},()=>die(8));
  return {label,rolls,total:rolls.reduce((a,b)=>a+b,0)};
 });
 addHistory(start?'Conjurar':'Sustentar',{name:r.name,cost});
 update();window.intuRedraw();
 modal.classList.remove('nex-tk-result-compact');
 modal.classList.add('tk-conduit-simple');
 modal.dataset.intuResult='1';
 modal.innerHTML=`<div class="tk-conduit-head"><h3>Presença do Medo</h3><button type="button" data-tk-modal-close="1" aria-label="Fechar">×</button></div>
 <div style="display:grid;gap:12px;font-size:13px;line-height:1.45;color:#eee">
 <div class="tk-intu-hits">
 ${hits.map(h=>`<div class="tk-intu-hit"><span style="color:#ddd">${h.label}</span><strong style="display:block;font-size:27px;line-height:1.2;color:white">${h.total}</strong><small style="color:#bbb">5d8</small><div class="tk-intu-dice" aria-label="${h.label}: ${h.rolls.join(', ')}">${typeof d20xGraphicRollDice==='function'?d20xGraphicRollDice(h.rolls,null,8):'<div class="tk-intu-dice-fallback">'+h.rolls.map(v=>'<span>'+v+'</span>').join('')+'</div>'}</div></div>`).join('')}
 </div>
 <div style="border-left:3px solid #a92837;padding-left:10px;display:grid;gap:4px">
 <strong style="font-size:15px">Vontade · DT ${dt}</strong>
 <div><b>Sucesso</b> · Metade de cada dano.</div>
 <div><b>Falha</b> · Dano completo. O alvo fica atordoado por 1 rodada, uma vez por cena.</div></div>
 <div style="border-top:1px solid #414145;padding-top:9px;color:#ccc;font-size:12px">${start?'Conjuração · −10 PE · −10 SAN · −1 SAN máxima':'Sustentação · −1 PE'}</div>
 </div>`;
 modal.showModal();
}
function intuCast(id){return window.d20xIntuitivo?.(99)&&learned().some(x=>String(x.id)===String(id)&&x.name==='Presença do Medo'&&x.element==='Medo');}

/* Duração dos rituais: rodadas e cenas da ficha, sem relançar danos/bônus. */
const durationOverrides={
 'Polarização Caótica':{Discente:'Instantânea',Verdadeiro:'Instantânea'},
 'Localização':{Discente:'1 hora'},
 'Ouvir os Sussurros':{Verdadeiro:'5 rodadas'},
 'Tecer Ilusão':{Discente:'Sustentada'},
 'Terceiro Olho':{Discente:'1 dia'},
 'Corpo Adaptado':{Discente:'1 dia'},
 'Detecção de Ameaças':{Verdadeiro:'1 dia'},
 'Esconder dos Olhos':{Discente:'Sustentada',Verdadeiro:'Sustentada'},
 'Chamas do Caos':{Discente:'Sustentada',Verdadeiro:'Sustentada'},
 'Dissonância Acústica':{Verdadeiro:'Cena'},
 'Eco Espiral':{Verdadeiro:'3 rodadas'},
 'Paradoxo':{Discente:'Cena'},
 'Miasma Entrópico':{Verdadeiro:'3 rodadas'},
 'Descarnar':{Verdadeiro:'Sustentada'},
 'Flagelo de Sangue':{Verdadeiro:'1 dia'},
 'Hemofagia':{Verdadeiro:'Cena'},
 'Fim Inevitável':{Discente:'5 rodadas',Verdadeiro:'6 rodadas'},
 'Língua Morta':{Discente:'4 rodadas',Verdadeiro:'5 rodadas'},
 'Aurora da Verdade':{Verdadeiro:'Cena'}
};
function durationSpec(value){
 const d=String(value||'').trim().toLowerCase();
 const rounds=d.match(/^(\d+)\s*rodadas?$/);
 if(rounds)return {kind:'round',rounds:Math.max(1,Number(rounds[1]))};
 if(/^sustentad[ao]$/.test(d))return {kind:'sustain'};
 const scenes=d.match(/^(\d+)\s*cenas?$/);
 if(scenes)return {kind:'scene',scenes:Math.max(1,Number(scenes[1]))};
 if(d==='cena'||/^at[eé] chegar ao solo ou cena/.test(d))return {kind:'scene',scenes:1};
 if(/^instant[aâ]nea$/.test(d))return {kind:'instant'};
 if(/^\d+\s*(?:dias?|horas?)$/.test(d)||/^permanente/.test(d))return {kind:'long'};
 return {kind:'manual'};
}
function castDuration(r,d,v){
 return r.name==='Medo Tangível'&&flageloUnlocked(99)?'Cena':durationOverrides[r.name]?.[v]||d.duration||'';
}
function trackDuration(r,d,v,manual=false,upkeep=0,durationOverride=''){
 const duration=durationOverride||castDuration(r,d,v),spec=durationSpec(duration);
 if(spec.kind==='instant'||spec.kind==='manual'&&!manual)return;
 const k=kit();
 k.active.unshift({id:id(),ritualId:String(r.id),name:r.name,element:r.element,version:v,duration,upkeep:spec.kind==='sustain'?Math.max(1,Math.floor(Number(upkeep)||1)):0,rounds:0,at:new Date().toISOString()});
 if(k.active.length>60)k.active.length=60;
}
function tickDuration(a){
 const spec=durationSpec(a.duration);
 if(spec.kind==='round'){
  a.rounds=Math.max(0,Number(a.rounds)||0)+1;
  return a.rounds>=spec.rounds?'duração concluída':'';
 }
 if(spec.kind==='sustain'){
  const cost=Math.max(1,Math.floor(Number(a.upkeep)||1));
  if(!spendCastPE(cost))return 'PE insuficientes';
  kit().turnSpent+=cost;
  a.rounds=Math.max(0,Number(a.rounds)||0)+1;
  addHistory('Sustentação',{name:a.name,version:a.version,cost,peAfter:pe(),note:'Rodada '+kit().turnNumber});
 }
 return '';
}
function advanceRound(){
 const k=kit(),ended=[];
 k.turnNumber++;k.turnSpent=0;
 // Sustenta primeiro os rituais que foram conjurados antes.
 for(const a of [...k.active].reverse()){
  const reason=tickDuration(a);
  if(reason){ended.push(a.id);addHistory('Encerramento',{name:a.name,version:a.version,cost:0,note:reason});}
 }
 k.active=k.active.filter(a=>!ended.includes(a.id));
 const notes=[];
 if(k.turnSpent)notes.push(k.turnSpent+' PE de sustentação');
 if(ended.length)notes.push(ended.length+' efeito(s) encerrado(s)');
 if(k.intuitivoActive)notes.push('Presença do Medo: sustente na habilidade');
 return 'Nova rodada iniciada'+(notes.length?' · '+notes.join(' · '):'.');
}
function clearLaminaEffect(log=false){
 const S=state.nexAutoSceneUses;
 if(!S||(!S.laminaMalditaItem&&!S.laminaBuff))return false;
 const buff=S.laminaBuff;
 delete S.laminaMalditaItem;delete S.laminaBuff;
 if(log)addHistory('Encerramento',{name:'Amaldiçoar Arma',element:buff?.element,cost:0,note:'Bônus e substituição de perícia encerrados'});
 return true;
}
function endLaminaEffect(){
 if(!clearLaminaEffect(true))return false;
 update();laminaRefresh();top();return true;
}
function endScene(){
 const k=kit(),ended=k.active.filter(a=>{
  const spec=durationSpec(a.duration);
  if(a.name==='Medo Tangível'||['round','sustain'].includes(spec.kind))return true;
  if(spec.kind==='scene'){a.scenesElapsed=(Number(a.scenesElapsed)||0)+1;return a.scenesElapsed>=(spec.scenes||1);}
  return false;
 });
 const count=ended.length+(k.intuitivoActive?1:0)+(clearLaminaEffect()?1:0);
 k.active=k.active.filter(a=>!ended.includes(a));delete k.intuitivoActive;
 k.turnNumber=1;k.turnSpent=0;
 if(count)addHistory('Fim da cena',{note:count+' efeito(s) encerrado(s)',cost:0});
 return 'Nova cena iniciada'+(count?' · '+count+' ritual(is) encerrado(s)':'.');
}
function activeDurationCards(){
 const active=kit().active;
 if(!active.length)return '';
 return '<details class="tk-duration-active"><summary>Efeitos ativos ('+active.length+')</summary>'+active.map(a=>{
  const spec=durationSpec(a.duration);
  const label=spec.kind==='round'?Math.max(0,spec.rounds-(Number(a.rounds)||0))+' rodada(s) restante(s)':spec.kind==='sustain'?'Sustentado · '+Math.max(1,Math.floor(Number(a.upkeep)||1))+' PE/rodada':spec.kind==='scene'&&(spec.scenes||1)>1?Math.max(0,spec.scenes-(Number(a.scenesElapsed)||0))+' cena(s) restante(s)':spec.kind==='scene'&&String(a.duration).toLowerCase()==='cena'?'Até o fim da cena':a.duration||'Duração manual';
  return '<div class="tk-duration-row"><div><strong>'+esc(a.name)+(a.element?' · '+esc(a.element):'')+'</strong><small>'+esc(a.version||'Normal')+' · '+esc(label)+'</small></div><button type="button" class="btn sm" data-tk-end="'+esc(a.id)+'">Encerrar efeito</button></div>';
 }).join('')+'</details>';
}

async function quickDamageRoll(rid,version='Normal',directGrad=false){
 if(rejectExclusiveCast(rid))return;
 if(window.d20xLamina?.(10)){
  const blade=learned().find(x=>String(x.id)===String(rid));
  if(laminaIs(blade,'amaldicoar arma'))return laminaOpen(rid,version);
  if(window.d20xLamina(99)&&laminaIs(blade,'lamina do medo'))return laminaFear();
 }
 if(intuCast(rid))return intuFear('cast');
 if(flageloUnlocked(99)&&isFlageloFear(learned().find(x=>String(x.id)===String(rid))))return openConduit('medo',rid,version);
 if(conduitUnlocked(99)&&isConduitFear(learned().find(x=>String(x.id)===String(rid)))){openConduit('canalizar',rid);return;}
 if(!directGrad&&((!conduitMainTrail()&&['ampliar','acelerar'].some(castPowerAvailable))||['camuflar','barreira','graoMestre','placas','catalisadores','macula','avatarReaction'].some(castPowerAvailable))){openCast(rid,version);return;}
 if(!canCast()){toast('Este personagem não tem acesso à conjuração.');return;}
 const r=learned().find(x=>String(x.id)===String(rid));
 if(!r){toast('Ritual não encontrado.');return;}
 if(castPowerAvailable('lamina')&&norm(r.name)==='amaldicoar arma'){openCast(rid,version);return;}
 const d=info(r),enhance=version==='Discente'?d.discente:version==='Verdadeiro'?d.verdadeiro:'';
 const validVersion=version==='Normal'||(version==='Discente'&&hasEnhance(d.discente))||(version==='Verdadeiro'&&hasEnhance(d.verdadeiro));
 if(!validVersion){toast('Versão indisponível.');return;}
 const required=version==='Discente'?Number(d.discenteCircle)||requirement(enhance):version==='Verdadeiro'?Number(d.verdadeiroCircle)||requirement(enhance):0;
 if(version!=='Normal'&&enhancePrice(enhance)===null){toast('Custo da versão não cadastrado.');return;}
 const fields=effectSettings(r,version);
 if(['Dano','Dano + Cura'].includes(fields.type)&&!rollSimpleDicePattern(fields.damageDice)){
  fields.type='Buff';
  fields.buffText=(fields.buffText||'')+'\nDano variável: informe a fórmula no editor do ritual para rolar os dados.';
 }
 if(fields.type==='Cura'&&fields.healDice&&!rollSimpleDicePattern(fields.healDice)){toast('Dados de cura inválidos.');return;}
 if(fields.type==='Buff'&&fields.buffDice&&!rollSimpleDicePattern(fields.buffDice)){toast('Dados de bônus inválidos.');return;}
 const choice=exorcPreparedChoice(),para=choice?exorcCatalyst(r,d,version,fields,choice):null;
 if(para&&!para.valid){toast(para.text||'Catalisador incompatível com este ritual.');return;}
 const cost=finalPrice(r,version,para?.valid?2:0),religion=exorcUseReligion();
 if(cost>pe()){toast('PE insuficiente.');return;}
 if(cost>availableTurnPE()){toast('Limite de PE por turno excedido.');return;}
 if(/Afinidade necessária/i.test(enhance)&&!(await window.d20xAsk('confirm','Esta versão exige afinidade. Confirma que o personagem possui?')))return;
 const effect=computeEffect(para?.damageDice?{...fields,damageDice:para.damageDice}:fields);
 if(!effect){toast('Fórmula de efeito inválida.');return;}
 const check=norm(r.element)==='medo'?null:occultismRoll(cost,0,religion?'Religião':'Ocultismo');
 applyTacticalRitualEffect(effect);
 const sanity=applyCastSanity(r.element,version,cost,check);
 const notes=[religion&&check?'Revelação do Mal · Religião':null,para?.text].filter(Boolean);
 const result={r,d,v:version,total:cost,targetDT:targetRitualDT(r,para?.dt||0),powerOptions:{notes,para}};
 spendCastPE(cost);
 if(gradCasting===String(r.id)){state.graduado.ready=null;gradCasting=null;}
 kit().turnSpent+=cost;
 if(window.d20xLamina?.(65))laminaMarkRitual(d);
 addHistory('Conjuração',{name:r.name,ritualId:String(r.id),version,cost,peAfter:pe(),to:check,effect,sanLoss:sanity.lost,permanentSanLoss:sanity.permanent,targetDT:result.targetDT,note:notes.join(' · ')});
 trackDuration(r,d,version,false,0,para?.duration);
 if(para)exorcPrepared=null;
 update();
 castingId='';
 modal.classList.remove('tk-conduit-simple');modal.classList.add('nex-tk-result-compact');
 modal.innerHTML=castingResultHTML(result,check,sanity,effect);
 if(!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true;}
 toast('Conjuração concluída: '+cost+' PE gastos.');
}

function avatarReactionTriggers(){
 const p=typeof nexB150Profile==='function'?nexB150Profile():null;
 if(p?.cls!=='Ocultista'||!p.active||p.stage<2)return [];
 return {Sangue:['Machucado','Fatigado','Exausto'],Morte:['Morrendo','Cego','Surdo','Perda dos sentidos'],Conhecimento:['Abalado','Apavorado','Confuso','Fascinado','Perturbado','Enlouquecendo','Efeito mental ou medo'],Energia:['Paralisado','Cego','Surdo','Perda dos sentidos']}[p.element]||[];
}
function avatarRasgadoMove(r){
 const p=typeof nexB150Profile==='function'?nexB150Profile():null,last=state.nexAutoRoundUses?.t4LastAvatarRitual;
 return p?.active&&p.cls==='Ocultista'&&p.stage>=3&&p.element==='Morte'&&norm(r?.name)==='cicatrizacao'&&last?.element==='morte'&&last?.name!=='cicatrizacao';
}
function avatarMutilado(r){
 const p=typeof nexB150Profile==='function'?nexB150Profile():null;return p?.active&&p.cls==='Ocultista'&&p.stage>=4&&norm(r?.element)===norm(p.element);
}

function castPowerAvailable(name){
 if(name==='avatarReaction'){const p=typeof nexB150Profile==='function'?nexB150Profile():null;return p?.cls==='Ocultista'&&p.active&&p.stage>=2&&!state.nexAutoSceneUses?.b150Reaction;}
 if(name==='ampliar')return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Conduíte',10);
 if(name==='acelerar')return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Conduíte',40)&&!state.nexAutoRoundUses?.acelerarRitual;
 if(name==='lamina')return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Lâmina Paranormal',10);
 if(name==='camuflar')return typeof nexHasSheetPower==='function'&&nexHasSheetPower('Camuflar Ocultismo');
 if(name==='revelacaoMal')return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Exorcista',10);
 if(name==='parareligiosidade')return typeof nexTrailIs==='function'&&nexTrailIs('Ocultista','Exorcista',65);
 if(['barreira','graoMestre','placas','catalisadores'].includes(name)&&typeof nexHasSheetPower==='function')return name==='barreira'?nexHasSheetPower('Barreira do Oculto')&&nexHasSheetPower('Especialista em Elemento')&&Number(state.nex)>=30:name==='graoMestre'?nexHasSheetPower('Grão-Mestre em Elemento')&&nexHasSheetPower('Mestre em Elemento')&&Number(state.nex)>=60:name==='placas'?nexHasSheetPower('Placas Sanguinolentas'):nexHasSheetPower('Domínio Esotérico')||nexHasSheetPower('Especialista Esotérico');
 if(name==='macula')return state.origin==='Ferido por Ritual'&&!state.nexAutoSceneUses?.maculaCast;
 return false;
}
function conduitMainTrail(){return state.class==='Ocultista'&&state.trailByClass?.Ocultista==='Conduíte';}
function conduitEligibility(r){
 const d=info(r);
 return {alcance:/^(curto|m[eé]dio|longo)$/i.test(String(d.range||'').trim()),area:/área|raio|cubo|cone|esfera|quadrado|linha/i.test(String(d.target||''))};
}
function openConduit(mode,selectedId='',version='Normal'){
 if(mode!=='book')gradCasting=null;
 const directFear=mode==='medo'&&selectedId==='';
 const flag=['flagelo','medo'].includes(mode);
 const threshold=['canalizar','medo'].includes(mode)?99:mode==='acelerar'?40:10;
 if(mode!=='book'&&(!['alcance','area','acelerar','canalizar','flagelo','medo'].includes(mode)||!(flag?flageloUnlocked(threshold):conduitUnlocked(threshold))))return;
 if(directFear&&(modal.open||kit().active.some(a=>norm(a.name)==='medo tangivel')))return toast('Medo Tangível já está ativo ou há uma janela aberta.');
 if(mode==='acelerar'&&!castPowerAvailable('acelerar'))return toast('Acelerar Ritual já utilizado nesta rodada.');
 const options=mode==='book'?[gradRecord()].filter(Boolean):learned().filter(r=>mode==='medo'?isFlageloFear(r):mode==='canalizar'?isConduitFear(r):!isConduitFear(r)&&(mode==='flagelo'?(!isFlageloFear(r)||flageloUnlocked(99)):(mode==='acelerar'||conduitEligibility(r)[mode])));
 if(!options.length)return toast('Nenhum ritual conhecido compatível.');
 const r=options.find(x=>String(x.id)===String(selectedId))||options[0],d=info(r);
 const versions=['Normal'].concat(hasEnhance(d.discente)||Boolean(d.discenteDice)?['Discente']:[],hasEnhance(d.verdadeiro)||Boolean(d.verdadeiroDice)?['Verdadeiro']:[]);
 if(!versions.includes(version))version='Normal';
 castingId=String(r.id);castCommitted=false;
 const label={book:'Grimório Ritualístico',alcance:'Ampliar alcance',area:'Ampliar área',acelerar:'Acelerar Ritual',canalizar:'Canalizar o Medo',flagelo:'Poder do Flagelo',medo:'Medo Tangível'}[mode];
 modal.classList.remove('nex-tk-result-compact');modal.classList.add('tk-conduit-simple');
 modal.innerHTML='<div class="tk-conduit-head"><h3>'+label+'</h3><button type="button" data-tk-modal-close="1" aria-label="Fechar">×</button></div>'+
 '<form id="tkCastForm" data-conduit-mode="'+mode+'">'+
 (mode==='canalizar'?conduitTransferFields(r):'<label>Ritual<select id="tkConduitPick">'+options.map(x=>'<option value="'+esc(x.id)+'" '+(String(x.id)===String(r.id)?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label><label>Versão<select id="tkCastVersion">'+versions.map(v=>'<option '+(v===version?'selected':'')+'>'+v+'</option>').join('')+'</select></label>')+
 '<input type="hidden" id="tkAmpliar" value="'+(['alcance','area'].includes(mode)?mode:'')+'"><input type="checkbox" id="tkAcelerar" hidden '+(mode==='acelerar'?'checked':'')+'>'+
 '<input type="checkbox" id="tkCastActive" hidden '+(mode!=='canalizar'&&['round','scene','sustain','long'].includes(durationSpec(d.duration).kind)?'checked':'')+'><input type="hidden" id="tkCastUpkeep" value="'+(/sustentad/i.test(d.duration||'')?'1':'0')+'">'+
 '<input type="hidden" id="tkEffectType"><input type="checkbox" id="tkHealHalf" hidden><input type="hidden" id="tkBuffText">'+
 '<label id="tkConduitExtra" hidden>PE extra da versão<input id="tkCastExtra" type="number" min="0" max="99" value="0"></label>'+
 '<input type="hidden" id="tkDamageDice"><input type="hidden" id="tkHealDice"><input type="hidden" id="tkBuffDice">'+
 '<div id="tkConduitEffect" class="tk-conduit-effect" hidden></div>'+
 (flag?'<label>PE substituídos por PV<input id="tkFlageloConvert" type="range" min="0" max="0" step="1" value="0"></label><p id="tkFlageloSplit" class="tk-conduit-info"></p>':'')+
 '<p id="tkCostPreview" hidden></p><p id="tkRulesPreview" class="tk-conduit-info"></p>'+
 '<button class="tk-conduit-primary" type="submit">Conjurar</button></form>';
 syncEffectFields(true);
 if(directFear){
  confirmCast();
  if(!castCommitted){castingId='';modal.classList.remove('tk-conduit-simple');modal.innerHTML='';return;}
 }else preview();
 if(!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true;}
}
function exorcPreparedChoice(){
 return exorcPrepared?.owner===state&&castPowerAvailable('parareligiosidade')?exorcPrepared.choice:'';
}
function prepareExorcCatalyst(choice){
 if(!castPowerAvailable('parareligiosidade')||!['ampliador','dt','damage','duration'].includes(choice))return;
 exorcPrepared={owner:state,choice};
 view='conjurar';query='';typeFilter='Todos';
 document.querySelector('#sheetScreen .tabs [data-tab="casting"]')?.click();
 top();host.scrollIntoView({block:'nearest'});
}
function exorcQuickOptions(){
 if(!castPowerAvailable('revelacaoMal'))return '';
 const religion=exorcUseReligion();
 return '<div class="tk-exorc-quick"><span>Teste de conjuração</span><button type="button" class="btn sm" data-tk-exorc-quick-religion aria-pressed="'+String(religion)+'" title="Revelação do Mal: alternar a perícia">'+(religion?'Religião':'Ocultismo')+' <span aria-hidden="true">↔</span></button></div>';
}
function exorcPreparedHTML(){
 const choice=exorcPreparedChoice();
 if(!choice)return '';
 const ampliador=['ampliador','range','area'].includes(choice);
 const title=ampliador?'Ampliador':exorcLabels[choice];
 const buttons=ampliador?'<div class="tk-exorc-prepared-options" role="group" aria-label="Efeito do Ampliador">'+[['range','Alcance'],['area','Área']].map(([key,label])=>'<button type="button" class="btn sm" data-tk-exorc-quick-catalyst="'+key+'" aria-pressed="'+String(choice===key)+'">'+label+'</button>').join('')+'</div>':'';
 return '<div class="tk-exorc-prepared"><div class="tk-exorc-prepared-head"><div class="tk-exorc-prepared-title"><strong>'+esc(title)+'</strong><small>+2 PE</small></div><button type="button" class="btn sm tk-exorc-clear" data-tk-exorc-clear>Cancelar</button></div>'+
 (ampliador?buttons:'<small class="tk-exorc-prepared-effect">'+esc(exorcBenefits[choice]||'')+'</small>')+'</div>';
}
function exorcCatalystFields(){
 const options=[['range','Ampliador · alcance'],['area','Ampliador · área'],['dt','Perturbador · +2 DT'],['damage','Potencializador · +1 dado'],['duration','Prolongador · 2× duração'],['','Sem catalisador']];
 const prepared=exorcPreparedChoice();
 return '<div class="tk-exorc-panel"><strong>Parareligiosidade <small>+2 PE</small></strong><input type="hidden" id="tkParareligiosidade" value="'+esc(prepared)+'"><div class="tk-exorc-grid">'+options.map(([key,label])=>'<button type="button" data-tk-exorc-catalyst="'+key+'" aria-pressed="'+String(prepared===key)+'">'+esc(label)+'</button>').join('')+'</div></div>';
}
function grandEffect(r,commit){
 const ally=modal.querySelector('#tkGrandTarget')?.value!=='enemy';
 const effects={sangue:['+2d4 de Sangue no dano','Debilitado'],morte:['3d8+3 PV temporários','Enjoado'],conhecimento:['+2 em perícias','Esmorecido'],energia:['+6 m de deslocamento','Desprevenido']};
 const pair=effects[norm(r.element)];
 if(!pair)return '';
 let value=pair[ally?0:1];
 if(commit&&ally&&norm(r.element)==='morte'){
  const roll=rollSimpleDice('3d8+3');
  value=roll.total+' PV temporários ('+roll.rolls.join(' + ')+' + 3)';
 }
 return value+(ally?' · até o fim da cena':' · uma rodada · ignora imunidades');
}
function castPowerFields(r){
 const out=[];
 const matching=norm(r?.element)===norm(state.nexAutoChoices?.ritualElement)&&Boolean(state.nexAutoChoices?.ritualElement);
 if(castPowerAvailable('barreira')&&matching)out.push('<label>Barreira do Oculto · PE extra<input id="tkBarreira" type="number" min="0" max="'+Math.max(0,PE_LIMIT())+'" value="0"></label>');
 if(castPowerAvailable('graoMestre')&&matching)out.push('<label><input type="checkbox" id="tkGraoMestre">Grão-Mestre em Elemento · +1 PE</label><label>Alvo do Grão-Mestre<select id="tkGrandTarget"><option value="ally">Aliado</option><option value="enemy">Inimigo</option></select></label>');
 if(castPowerAvailable('catalisadores')){const max=nexHasSheetPower('Especialista Esotérico')?3:2,options=[['','Nenhum'],['range','Ampliador · alcance'],['area','Ampliador · área'],['dt','Perturbador'],['damage','Potencializador'],['duration','Prolongador']];out.push('<div class="tk-modal-fields">'+Array.from({length:max},(_,i)=>'<label>Catalisador '+(i+1)+'<select id="tkCatalisadores'+(i||'')+'">'+options.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label>').join('')+'</div>');}
 if(castPowerAvailable('macula')&&String(state.nexAutoChoices?.maculaRitual||'')===String(r?.id))out.push('<label><input type="checkbox" id="tkMacula">Usar Mácula Ritualística · custo básico dispensado</label>');
 if(!conduitMainTrail()&&castPowerAvailable('ampliar')){
  const eligible=conduitEligibility(r);
  out.push('<div class="tk-conduit-card"><strong>Ampliar Ritual</strong><input type="hidden" id="tkAmpliar" value=""><div class="tk-conduit-pair"><button type="button" data-tk-ampliar="alcance" aria-pressed="false" '+(eligible.alcance?'':'disabled')+'>Ampliar alcance · 2 PE</button><button type="button" data-tk-ampliar="area" aria-pressed="false" '+(eligible.area?'':'disabled')+'>Ampliar área · 2 PE</button></div><small>O custo adicional será incorporado à conjuração.</small></div>');
 }
 if(castPowerAvailable('avatarReaction')&&norm(r.element)===norm(nexB150Profile().element)){
 const triggers=avatarReactionTriggers(),active=typeof d20xConditionSet==='function'?d20xConditionSet():new Set(),current=triggers.find(x=>active.has(x));
 out.push('<label><input type="checkbox" id="tkAvatarReaction"> Conjurar como reação uma vez por cena (confirme o gatilho)</label><label>Gatilho <select id="tkAvatarTrigger"><option value="">Selecione</option>'+triggers.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>');
 }
 if(avatarRasgadoMove(r))out.push('<label><input type="checkbox" id="tkAvatarHealMove" checked> Ser Rasgado: conjurar Cicatrização como movimento</label>');
 if(avatarMutilado(r))out.push('<p class="tk-sub">Ser Mutilado: dispensa fala, gestos e componentes.</p>');

 if(!conduitMainTrail()&&conduitUnlocked(40))out.push('<div class="tk-conduit-card"><strong>Acelerar Ritual</strong><div class="tk-conduit-counter"><span>Usos por rodada: '+(state.nexAutoRoundUses?.acelerarRitual?1:0)+'/1</span><button type="button" data-tk-conduit-reset title="Nova rodada" aria-label="Nova rodada">↻</button></div><input type="checkbox" id="tkAcelerar" hidden '+(castPowerAvailable('acelerar')?'':'disabled')+'><button type="button" class="tk-conduit-primary" data-tk-conduit-accelerate aria-pressed="false" '+(castPowerAvailable('acelerar')?'':'disabled')+'>Acelerar ritual · 4 PE</button></div>');
 if(castPowerAvailable('lamina')&&norm(r.name)==='amaldicoar arma')out.push('<label><input type="checkbox" id="tkLamina"> Lâmina Maldita: conjurar como ação de movimento · +1 PE</label>');
 if(castPowerAvailable('camuflar'))out.push('<label><input type="checkbox" id="tkCamuflar">Camuflar Ocultismo · +2 PE</label>');
 if(castPowerAvailable('revelacaoMal')&&norm(r.element)!=='medo')out.push('<div class="tk-exorc-panel"><input type="checkbox" id="tkExorcReligion" hidden style="display:none" '+(exorcUseReligion()?'checked':'')+'><button type="button" data-tk-exorc-religion aria-pressed="'+String(exorcUseReligion())+'">Usar Religião · Revelação do Mal</button></div>');
 if(castPowerAvailable('parareligiosidade'))out.push(exorcCatalystFields());
 return out.length?'<div class="tk-modal-fields">'+out.join('')+'</div>':'';
}
function exorcProlong(duration){
 const d=String(duration||'').trim();
 if(/^cena$/i.test(d))return '2 cenas';
 const m=d.match(/^(\d+)\s*(rodadas?|cenas?|horas?|dias?)$/i);
 if(!m)return '';
 const unit=m[2].toLowerCase().replace(/s$/,'');
 return (Number(m[1])*2)+' '+unit+'s';
}
function exorcCatalyst(r,d,v,fields,choice){
 if(!choice)return null;
 const base={choice,valid:false,dt:0};
 if(choice==='ampliador')return {...base,text:'Escolha alcance ou área para o Ampliador.'};
 if(choice==='range'){
  const steps=['curto','médio','longo','extremo'],at=steps.indexOf(String(d.range||'').trim().toLowerCase());
  if(at>=0&&at<3)return {...base,valid:true,range:steps[at+1],text:'Ampliador · alcance '+steps[at+1]};
 }
 if(choice==='area'&&/área|raio|cubo|cone|esfera|quadrado|linha/i.test(String(d.target||'')))return {...base,valid:true,target:d.target+' · área dobrada',text:'Ampliador · área dobrada'};
 if(choice==='dt'&&resistanceTestType(r))return {...base,valid:true,dt:2,text:'Perturbador · +2 na DT de resistência'};
 if(choice==='damage'&&['Dano','Dano + Cura'].includes(fields.type)){
  const m=String(fields.damageDice||'').replace(/\s+/g,'').match(/^(\d+)d(\d+)([+-]\d+)?(x\d+)?$/i);
  if(m&&Number(m[1])<50&&rollSimpleDicePattern(fields.damageDice))return {...base,valid:true,damageDice:(Number(m[1])+1)+'d'+m[2]+(m[3]||'')+(m[4]||''),text:'Potencializador · +1d'+m[2]+' de dano'};
 }
 if(choice==='duration'){
  const duration=exorcProlong(castDuration(r,d,v));
  if(duration)return {...base,valid:true,duration,text:'Prolongador · '+duration};
 }
 return {...base,text:'Catalisador incompatível com esta versão ou efeito'};
}
function castPowerOptions(r,d){
 const flags=[],notes=[];let cost=0,para=null;
 const amplify=modal.querySelector('#tkAmpliar')?.value;
 if(castPowerAvailable('ampliar')&&(amplify==='alcance'&&/^(curto|m[eé]dio|longo)$/i.test(String(d.range||'').trim())||amplify==='area'&&/área|raio|cubo|cone|esfera|quadrado|linha/i.test(String(d.target||'')))){
  cost+=2;flags.push('ampliar');
  if(amplify==='alcance'){const steps=['curto','médio','longo','extremo'];const i=steps.indexOf(String(d.range||'').toLowerCase().trim());notes.push('Ampliar: '+(i>=0&&i<3?steps[i+1]:'alcance ampliado conforme regra e mestre'));}
  else notes.push('Ampliar: área dobrada, se elegível');
 }
 if(castPowerAvailable('acelerar')&&modal.querySelector('#tkAcelerar')?.checked){cost+=4;flags.push('acelerar');notes.push('Acelerar: ação livre');}
 if(castPowerAvailable('lamina')&&norm(r.name)==='amaldicoar arma'&&modal.querySelector('#tkLamina')?.checked){cost++;flags.push('lamina');notes.push('Lâmina Maldita: ação de movimento');}
 if(castPowerAvailable('camuflar')&&modal.querySelector('#tkCamuflar')?.checked){cost+=2;flags.push('camuflar');notes.push('Camuflar: conjuração por concentração, Ocultismo DT 25 para identificar; sem gestos ou componentes');}
 if(castPowerAvailable('parareligiosidade')){
  para=exorcCatalyst(r,d,modal.querySelector('#tkCastVersion')?.value||'Normal',formEffect(),modal.querySelector('#tkParareligiosidade')?.value);
  if(para){notes.push(para.text);if(para.valid){cost+=2;flags.push('parareligiosidade');}else flags.push('missingCatalyst');}
 }
 if(castPowerAvailable('avatarReaction')&&norm(r.element)===norm(nexB150Profile().element)&&modal.querySelector('#tkAvatarReaction')?.checked){const trigger=modal.querySelector('#tkAvatarTrigger')?.value;if(!avatarReactionTriggers().includes(trigger)){flags.push('missingCatalyst');notes.push('Selecione o gatilho do elemento para conjurar como reação.');}else{flags.push('avatarReaction');notes.push('Reação da trilha: '+trigger+' · uso único nesta cena');}}
 if(avatarRasgadoMove(r)&&modal.querySelector('#tkAvatarHealMove')?.checked){flags.push('avatarHealMove');notes.push('Ser Rasgado: Cicatrização como ação de movimento');}
 if(avatarMutilado(r)){flags.push('avatarNoComponents');notes.push('Ser Mutilado: sem fala, gestos ou componentes');}
 const matching=norm(r?.element)===norm(state.nexAutoChoices?.ritualElement)&&Boolean(state.nexAutoChoices?.ritualElement);
 let barrier=0,macula=false;
 if(castPowerAvailable('barreira')&&matching){barrier=Math.max(0,Math.min(PE_LIMIT(),Math.floor(Number(modal.querySelector('#tkBarreira')?.value)||0)));if(barrier){cost+=barrier;flags.push('barreira');notes.push('Barreira: +'+(barrier*2)+' Defesa por uma rodada');}}
 if(castPowerAvailable('graoMestre')&&matching&&modal.querySelector('#tkGraoMestre')?.checked){cost++;flags.push('graoMestre');notes.push('Grão-Mestre · '+grandEffect(r,false));}
 if(castPowerAvailable('catalisadores')){
  const max=nexHasSheetPower('Especialista Esotérico')?3:2,choices=Array.from({length:max},(_,i)=>modal.querySelector('#tkCatalisadores'+(i||''))?.value).filter(Boolean),keys=choices.map(x=>['range','area'].includes(x)?'ampliador':x);
  if(new Set(keys).size!==keys.length){flags.push('missingCatalyst');notes.push('Escolha catalisadores diferentes.');}
  else for(const choice of choices){
   const effect=exorcCatalyst(r,d,modal.querySelector('#tkCastVersion')?.value||'Normal',formEffect(),choice);
   if(!effect?.valid){flags.push('missingCatalyst');notes.push(effect?.text||'Catalisador incompatível.');continue;}
   para={...(para||{}),...effect,dt:Number(para?.dt||0)+Number(effect.dt||0)};flags.push('catalisadores');notes.push(effect.text);
  }
 }
 if(castPowerAvailable('macula')&&String(state.nexAutoChoices?.maculaRitual||'')===String(r?.id)&&Number(r.circle)===1&&norm(r.element)===norm(state.nexAutoChoices?.maculaElement)&&modal.querySelector('#tkMacula')?.checked){macula=true;flags.push('macula');notes.push('Mácula: dispensa 1 PE do custo básico nesta cena');}
 return {cost,flags,notes,barrier,macula,para};
}
function openCast(rid,requestedVersion='Normal',conduitMode='',seal=null,directSeal=false){
 sealCasting=seal;
 if(!seal&&rejectExclusiveCast(rid))return;
 if(!seal&&window.d20xLamina?.(10)){
  const blade=learned().find(x=>String(x.id)===String(rid));
  if(laminaIs(blade,'amaldicoar arma'))return laminaOpen(rid,requestedVersion);
  if(window.d20xLamina(99)&&laminaIs(blade,'lamina do medo'))return laminaFear();
 }
 if(!seal&&intuCast(rid))return intuFear('cast');
 if(!seal&&conduitMode)return openConduit(conduitMode,rid,requestedVersion);
 modal.classList.remove('tk-conduit-simple');
 if(!seal&&!canCast()){toast('Este personagem não tem acesso à conjuração.');return;}
 const r=seal?.ritual||learned().find(x=>String(x.id)===String(rid));
 if(!r){toast('Ritual não encontrado nesta ficha.');return;}
 if(!seal&&flageloUnlocked(99)&&isFlageloFear(r))return openConduit('medo',r.id);
 if(!seal&&isConduitFear(r)){if(!conduitUnlocked(99))return toast('Requer Conduíte no NEX 99%.');return openConduit('canalizar',r.id);}
 castingId=String(rid);castCommitted=false;
 const d=info(r);
 const options=['Normal'].concat(!seal||seal.known?(hasEnhance(d.discente)||Boolean(d.discenteDice)?['Discente']:[]).concat(hasEnhance(d.verdadeiro)||Boolean(d.verdadeiroDice)?['Verdadeiro']:[]):[]);
 if(!options.includes(requestedVersion)){toast('Essa versão não está disponível para o ritual.');return;}
 const isActive=!isConduitFear(r)&&['round','scene','sustain','long'].includes(durationSpec(castDuration(r,d,requestedVersion)).kind);
 modal.innerHTML='<div class="tk-cast-head"><h3>'+ (seal?.inventor?'Ativar invenção: ':seal?.marker?'Conjurar marcador: ':seal?'Conjurar selo: ':'Conjurar: ')+esc(r.name)+'</h3><button type="button" data-tk-modal-close="1" aria-label="Fechar">✕</button></div>'+
 '<p class="tk-sub">Círculo '+esc(r.circle)+' · '+esc(r.element)+' · Duração: '+esc(d.duration||'não informada')+'</p>'+
 '<form id="tkCastForm" class="tk-cast-standard"><div class="tk-modal-fields tk-cast-version">'+
 '<label>Versão<select id="tkCastVersion">'+options.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label></div>'+
 '<details class="tk-cast-adjustments" id="tkCastAdjustments" '+(/sustentad/i.test(d.duration||'')?'open':'')+'><summary>Ajustes de conjuração</summary><div class="tk-modal-fields">'+
 (!seal||seal.known?'<label>'+(state.d20xNoSanity===true?'PD':'PE')+' adicional por ajustes<input id="tkCastExtra" type="number" min="0" max="99" step="1" value="0"></label>':'')+
 '<label>Bônus extra no teste de conjuração<input id="tkTOBonus" type="number" min="-99" max="99" step="1" value="0"></label>'+
 '<label>Sustentação ('+(state.d20xNoSanity===true?'PD':'PE')+'/rodada)<input id="tkCastUpkeep" type="number" min="0" max="99" step="1" value="'+(/sustentad/i.test(d.duration||'')?'1':'0')+'"></label>'+
 '</div></details>'+(!seal||seal.known?castPowerFields(r):'')+(!seal?conduitTransferFields(r):'')+'<label class="tk-cast-check"><input id="tkCastActive" type="checkbox" '+(isActive?'checked':'')+'>Manter ativo e acompanhar rodadas</label>'+
 (seal?.inventor&&norm(r.name)==='amaldicoar arma'?'<label>Arma equipada<select id="tkInventorWeapon"><option value="">Selecione a arma</option>'+laminaWeapons().map(w=>'<option value="'+esc(w.id)+'">'+esc(w.name)+'</option>').join('')+'</select></label>':'')+'<h3 class="tk-cast-effect-title">Efeito do ritual</h3>'+
 '<div class="tk-modal-fields tk-cast-effects"><label>Tipo de efeito<select id="tkEffectType"><option>Dano</option><option>Cura</option><option>Buff</option><option>Dano + Cura</option></select></label>'+
 '<label id="tkDamageLine">Dados de dano<input id="tkDamageDice" placeholder="Ex.: 3d6, 2d8+2" maxlength="24"></label>'+
 '<label id="tkHealLine">Dados de cura<input id="tkHealDice" placeholder="Ex.: 3d8+3" maxlength="24"></label></div>'+
 '<label id="tkHalfLine" class="tk-cast-check"><input type="checkbox" id="tkHealHalf">Cura igual à metade do dano rolado</label>'+ 
 '<label id="tkBuffDiceLine">Dados de bônus (opcional)<input id="tkBuffDice" placeholder="Ex.: 1d6, 2d6+2" maxlength="24"></label>'+
 '<label id="tkBuffLine">Buff / suporte (efeito para aplicar)<textarea id="tkBuffText" rows="3" maxlength="500" style="width:100%;background:#120f18;color:#fff;border:1px solid #6a4649"></textarea></label>'+
 (seal?.supreme?'<section class="tk-resistance-panel tk-seal-supreme" aria-label="Selo Supremo"><strong>Selo Supremo</strong><div id="tkSupremeDamage" hidden></div><div id="tkSupremeDT" hidden></div><div>Ativação do selo <b>Dispensada</b></div><div id="tkSupremeForms" hidden>Formas avançadas <b>Sem custo adicional</b></div></section>':'')+
 '<p id="tkToPreview" class="tk-sub"></p>'+
 '<p id="tkCostPreview" class="tk-warning"></p><p id="tkRulesPreview" class="tk-sub"></p>'+
 '<div class="tk-foot"><button type="button" data-tk-modal-close="1">Cancelar</button><button type="submit">Rolar e conjurar</button></div></form>';
 const versionField=modal.querySelector('#tkCastVersion');if(versionField)versionField.value=requestedVersion;
 if(seal){modal.querySelector('#tkMacula')?.closest('label')?.remove();const pre=modal.querySelector('#tkCastForm');if(pre)pre.dataset.sealCast='1';}
 modal.classList.remove('nex-tk-result-compact');
 syncEffectFields(true);
 if(directSeal&&seal){
  // Retain variable effects as written, rather than inventing dice or opening settings.
  const fields=formEffect(),missingDamage=['Dano','Dano + Cura'].includes(fields.type)&&!fields.damageDice;
  const missingHeal=['Cura','Dano + Cura'].includes(fields.type)&&!fields.healFromDamage&&!fields.healDice;
  if(missingDamage||missingHeal){
   const hasDamage=['Dano','Dano + Cura'].includes(fields.type)&&!missingDamage;
   const hasHeal=['Cura','Dano + Cura'].includes(fields.type)&&!missingHeal&&(!fields.healFromDamage||hasDamage);
   modal.querySelector('#tkEffectType').value=hasDamage&&hasHeal?'Dano + Cura':hasDamage?'Dano':hasHeal?'Cura':'Buff';
   const text=modal.querySelector('#tkBuffText');if(text)text.value=[fields.buffText,missingDamage?'Dano variável: resolva conforme a descrição.':'',missingHeal?'Cura variável: resolva conforme a descrição.':''].filter(Boolean).join('\n').slice(0,500);
   syncEffectFields(false);
  }
  confirmCast();
  if(!castCommitted){castingId='';sealCasting=null;modal.innerHTML='';return;}
  if(!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true;}
  return;
 }
 if(!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true;}
 preview();
}
function castMath(){
 if(modal.querySelector('#tkCastForm')?.dataset.sealCast&&sealCasting?.owner!==state)return null;
 const r=castRecord();
 if(!r)return null;
 const d=info(r),v=modal.querySelector('#tkCastVersion')?.value||'Normal';
 const seal=sealCasting?.owner===state?sealCasting:null;
 const powerOptions=seal&&!seal.known?{flags:[],notes:[],cost:0,para:null,barrier:0,macula:false}:castPowerOptions(r,d);
 const manualExtra=Math.min(maxCost,Math.max(0,Number(modal.querySelector('#tkCastExtra')?.value)||0)),extra=manualExtra+powerOptions.cost;
 const enhance=v==='Discente'?d.discente:v==='Verdadeiro'?d.verdadeiro:'';
 return {r,d,v,extra,enhance,powerOptions,seal,...(seal?sealPrice(seal,enhance,extra,v,manualExtra):{total:Math.max(0,finalPrice(r,v,extra)-(powerOptions.macula?1:0))})};
}
function preview(){
 const v=castMath();if(!v)return;
 const costNode=modal.querySelector('#tkCostPreview');
 const rulesNode=modal.querySelector('#tkRulesPreview');
 const toNode=modal.querySelector('#tkToPreview');
 const effect=formEffect();
 const selectedCatalyst=modal.querySelector('#tkParareligiosidade')?.value||'';
 const catalysts=[...modal.querySelectorAll('select[id^="tkCatalisadores"]')],key=x=>['range','area'].includes(x)?'ampliador':x;
 for(const select of catalysts)for(const opt of select.options){
   opt.disabled=!!opt.value&&opt.value!==select.value&&(!exorcCatalyst(v.r,v.d,v.v,effect,opt.value)?.valid||catalysts.some(other=>other!==select&&other.value&&key(other.value)===key(opt.value)));
 }
 modal.querySelectorAll('[data-tk-exorc-catalyst]').forEach(button=>{
  const choice=button.dataset.tkExorcCatalyst,pressed=choice===selectedCatalyst;
  button.setAttribute('aria-pressed',String(pressed));
  button.disabled=!!choice&&!pressed&&!exorcCatalyst(v.r,v.d,v.v,effect,choice)?.valid;
 });
 const religionButton=modal.querySelector('[data-tk-exorc-religion]');
 if(religionButton)religionButton.setAttribute('aria-pressed',String(!!modal.querySelector('#tkExorcReligion')?.checked));
 const hasDamage=['Dano','Dano + Cura'].includes(effect.type);
 const hasHeal=['Cura','Dano + Cura'].includes(effect.type);
 const missingDice=(hasDamage&&!rollSimpleDicePattern(effect.damageDice))||(hasHeal&&!(effect.type==='Dano + Cura'&&effect.healFromDamage)&&!rollSimpleDicePattern(effect.healDice))||(effect.type==='Buff'&&Boolean(effect.buffDice)&&!rollSimpleDicePattern(effect.buffDice));
 const toDt=20+(v.fullCost??v.total),skillName=castPowerAvailable('revelacaoMal')&&modal.querySelector('#tkExorcReligion')?.checked?'Religião':'Ocultismo',skill=state.skills?.[skillName]||{},training=Number(skill.training||0)+(typeof nexOfficialGrantedSkillBonus==='function'?nexOfficialGrantedSkillBonus(skillName,skill.training):0);
 if(toNode)toNode.textContent=v.seal?.inventor?'Profissão · DT '+(15+5*Number(state.nexAutoInterludeUses?.inventorUses||0)):v.seal?(!v.seal.marker&&!v.seal.known&&!v.seal.supreme?'Ativação do selo: Ocultismo DT '+v.seal.activationDT+' · ':'')+(norm(v.r.element)==='medo'?'Medo: teste de custo dispensado.':'Custo do Paranormal: '+skillName+' · DT '+toDt+'.'):(norm(v.r.element)==='medo'?'Medo: teste dispensado; confira a Sanidade.':'Teste de '+skillName+': '+training+' de treino · DT '+toDt+'.');
 const resource=state.d20xNoSanity===true?'PD':'PE';
 if(v.seal?.supreme){
  const damage=modal.querySelector('#tkSupremeDamage'),dt=modal.querySelector('#tkSupremeDT'),forms=modal.querySelector('#tkSupremeForms');
  const expression=String(v.powerOptions?.para?.damageDice||effect.damageDice||'').replace(/\s+/g,'');
  const dice=rollSimpleDicePattern(expression)?expression.match(/^(\d+)d(\d+)(.*)$/i):null;
  if(damage){damage.hidden=!hasDamage||!dice;if(!damage.hidden){damage.replaceChildren(document.createTextNode('Dano do ritual '));const value=document.createElement('b');value.textContent=(Number(dice[1])+3)+'d'+dice[2]+dice[3]+' (+'+3+'d'+dice[2]+')';damage.append(value);}}
  if(dt){const resistance=resistanceTestType(v.r);dt.hidden=!resistance;if(resistance){dt.replaceChildren(document.createTextNode('DT de resistência · '+resistance+' '));const value=document.createElement('b');value.textContent=targetRitualDT(v.r,(v.powerOptions?.para?.dt||0)+5)+' (+5)';dt.append(value);}}
  if(forms)forms.hidden=!v.seal.known||modal.querySelector('#tkCastVersion')?.options.length<2;
 }
 if(costNode)costNode.textContent=v.seal?.inventor?'Ativação sem PE · ação padrão ou execução do ritual, a que for mais longa.':v.seal?.marker?'Custo total: '+v.total+' '+resource+(v.seal.known?' · Redução de 1 '+resource:''):v.seal?'Custo base já pago'+(v.total?' · '+v.total+' '+resource+' adicionais':'')+(v.seal.supreme?' · Selo Supremo':''):'Custo total: '+v.total+' '+resource+' · '+resource+' atuais: '+pe()+' · Gasto livre conforme saldo disponível.';
 let note=v.enhance||'Versão básica.';if(v.powerOptions?.notes.length)note+=' · '+v.powerOptions.notes.join(' · ');
 if(!v.seal){
  const reductions=typeof nexRitualPowerReductionRows==='function'?nexRitualPowerReductionRows(v.r,v.d):[];
  if(reductions.length)note+=' · Reduções de custo: '+reductions.map(n=>n+' −1 '+resource).join(' · ')+' (mínimo normal de 1 '+resource+').';
  if(typeof nexHasSheetPower==='function'&&nexHasSheetPower('Especialista em Elemento')&&state.nexAutoChoices?.ritualElement===v.r.element)note+=' · Especialista em Elemento +2 DT.';
  if(resistanceTestType(v.r))note+=' · DT de resistência '+targetRitualDT(v.r,v.powerOptions?.para?.dt||0)+'.';
 }
 const required=Math.max(requirement(v.enhance),v.v==='Discente'?Number(v.d.discenteCircle)||0:v.v==='Verdadeiro'?Number(v.d.verdadeiroCircle)||0:0);
 const transferNeeded=!v.seal&&isConduitFear(v.r),transfer=transferNeeded?conduitSelection():null;
 const transferBlocked=transferNeeded&&(!conduitUnlocked(99)||!transfer||transfer.cost>(Number((window.NEX_RESOURCE_BASE_MAX?.()||maxValues()).pe)||0));
 if(transferNeeded)note+=transfer?' · Redução de PE máximos: '+transfer.cost:' · Escolha ritual e destinatário.';
 const split=flageloSplit(v.total),turnBlocked=split.paidPE>availableTurnPE(),peBlocked=split.paidPE>pe();
 const splitLabel=modal.querySelector('#tkFlageloSplit');if(splitLabel)splitLabel.textContent=split.paidPE+' PE + '+split.paidPV+' PV · PV vinculados ao Flagelo';
 const missingCost=v.v!=='Normal'&&enhancePrice(v.enhance)===null&&(v.seal?v.manualExtra===0:v.extra===0);
 if(turnBlocked)note+=' BLOQUEADO: excede os PE restantes neste turno.';
 if(peBlocked)note+=' PE insuficientes.';
 if(missingCost){note+=' Informe o '+resource+' adicional desta versão.';const adjustments=modal.querySelector('#tkCastAdjustments');if(adjustments)adjustments.open=true;}
 if(missingDice)note+=' Informe os dados do efeito (ex.: 2d6+2).';
 if(effect.type==='Buff')note+=' O buff será registrado para aplicar no alvo; não altera automaticamente os atributos da ficha.';
 if(modal.classList.contains('tk-conduit-simple')){
  const mode=modal.querySelector('#tkCastForm')?.dataset.conduitMode;
  const unavailable=mode==='acelerar'&&!v.powerOptions.flags.includes('acelerar')||['alcance','area'].includes(mode)&&!v.powerOptions.flags.includes('ampliar');
  const extraField=modal.querySelector('#tkConduitExtra');if(extraField)extraField.hidden=v.v==='Normal'||enhancePrice(v.enhance)!==null;
  const effectBox=modal.querySelector('#tkConduitEffect');if(effectBox){effectBox.textContent=effect.displayEffect||'Efeito do ritual';effectBox.hidden=transferNeeded;}
  const desc=modal.querySelector('#tkRulesPreview');
  if(desc)desc.textContent=[...v.powerOptions.notes,transferNeeded&&transfer?'−'+transfer.cost+' PE máximos':null,turnBlocked||peBlocked?'PE insuficientes':null,missingCost?'Informe o custo adicional':null,missingDice?'Informe os dados do efeito':null,unavailable?'Habilidade indisponível':null].filter(Boolean).join(' · ');
  if(costNode)costNode.textContent=v.total+' PE';
  const submit=modal.querySelector('#tkCastForm button[type="submit"]');if(submit){submit.textContent='Conjurar'+(split.paidPE||split.paidPV?' · '+[split.paidPE?split.paidPE+(state.d20xNoSanity===true?' PD':' PE'):'',split.paidPV?split.paidPV+' PV':''].filter(Boolean).join(' + '):'');submit.disabled=unavailable||transferBlocked||turnBlocked||peBlocked||missingDice||missingCost;}
  return;
 }
 if(rulesNode)rulesNode.textContent=note;
 const submit=modal.querySelector('#tkCastForm button[type="submit"]');
 if(submit){if(v.seal)submit.textContent='Conjurar'+(v.total?' · '+v.total+' '+resource:'');submit.disabled=transferBlocked||turnBlocked||peBlocked||missingDice||missingCost||v.powerOptions?.flags.includes('missingCatalyst')||!!v.seal&&!sealAvailable(v.seal);submit.title=submit.disabled?'Corrija os dados ou os limites de conjuração':'';}
}
function rollSimpleDicePattern(expr){
 const matched=/^(\d{1,2})d(\d{1,3})(?:[+-]\d{1,3})?(?:x(\d{1,3}))?$/.exec(String(expr||'').trim().replace(/\s+/g,'').toLowerCase());
 return Boolean(matched&&Number(matched[1])>=1&&Number(matched[1])<=50&&Number(matched[2])>=2&&Number(matched[2])<=1000&&Number(matched[3]||1)<=100);
}
function resistanceTestType(r){
 const value=String(info(r).resistance||'');
 const name=value.match(/\b(Fortitude|Reflexos|Vontade)\b/i);
 return name?name[1]:'';
}
function renderResistanceRoll(ritual,overrideDT=null){
 const type=resistanceTestType(ritual);
 if(!type)return '';
 const dt=overrideDT??targetRitualDT(ritual);
 return '<section class="tk-resistance-panel"><strong>Teste de resistência do alvo: '+esc(type)+'</strong>'+
 '<p class="tk-sub">Informe os dados do alvo; este teste não desconta PE.</p>'+
 '<div class="tk-resistance-controls"><label>Dados d20<input id="tkTargetPool" type="number" min="0" max="20" value="1"></label>'+
 '<label>Bônus da perícia<input id="tkTargetBonus" type="number" min="-99" max="99" value="0"></label></div>'+
 '<button type="button" class="tk-button" data-tk-roll-resistance="1" data-tk-target-dt="'+esc(dt)+'">Rolar resistência (DT '+dt+')</button>'+
 '<div id="tkResistanceResult" aria-live="polite"></div></section>';
}
function resolveResistanceRoll(){
 const poolNode=modal.querySelector('#tkTargetPool'),bonusNode=modal.querySelector('#tkTargetBonus');
 const output=modal.querySelector('#tkResistanceResult');if(!output||!poolNode||!bonusNode)return;
 const pool=Math.min(20,Math.max(0,Math.floor(Number(poolNode.value)||0)));
 const bonus=Math.min(99,Math.max(-99,Math.floor(Number(bonusNode.value)||0)));
 const values=Array.from({length:pool||2},()=>die(20));
 const chosen=pool===0?Math.min(...values):Math.max(...values);
 const total=chosen+bonus,dt=Number(modal.querySelector('[data-tk-roll-resistance]')?.dataset.tkTargetDt);
 if(!Number.isFinite(dt))return;
 const note='DT '+dt+' · '+(total>=dt?'Sucesso':'Falha')+' na resistência. Confira o efeito na descrição do ritual.';
 if(window.NEX_DICE_UI?.renderCard){const template=document.createElement('template');if(d20xDiceVisualEnabled())template.innerHTML=d20xGraphicRollDice(values,chosen,20);window.NEX_DICE_UI.renderCard(output,output,'Resistência',[{label:'Teste',value:total,formula:values.length+'d20 ('+(pool===0?'menor':'maior')+')',detail:'['+values.join(', ')+'] → '+chosen+' '+(bonus>=0?'+':'−')+Math.abs(bonus)+' = '+total,dice:template.content.firstElementChild,graphics:{values,chosen,faces:20},modifiers:{base:chosen,points:bonus?[{name:bonus<0?'Penalidade':'Bônus',value:bonus}]:[]}}],note);}else output.textContent=note+' · Resultado '+total;
}
function ritualVisual(label,values,faces,chosen,base,formula=''){
 if(!values?.length)return '';
 const result=base??chosen??values.reduce((sum,x)=>sum+x,0),dice=typeof d20xDiceVisualEnabled==='function'&&d20xDiceVisualEnabled()?d20xGraphicRollDice(values,chosen,faces):'<div class="dx-dice-text">'+esc(values.join(' · '))+'</div>';
 return '<div class="dx-row d20x-roll-group"><div><b>'+esc(label)+'</b><small>'+esc(formula||values.length+'d'+faces)+'</small></div>'+dice+'<strong>'+esc(result)+'</strong></div>';
}
function castingResultHTML(m,check,sanity,effect){
 const rows=[];
 if(check)rows.push('<p><strong>Teste de '+esc(check.skill||'Ocultismo')+':</strong> ['+esc(check.rolls.join(', '))+'] → '+check.chosen+' + '+check.training+' treino + '+check.bonus+' bônus = <strong>'+check.total+'</strong> · DT '+check.dt+' ('+(check.passed?'Sucesso':'Falha')+')</p>');
 else rows.push('<p><strong>Ritual de Medo:</strong> sem teste de Ocultismo.</p>');
 const resource=state.d20xNoSanity===true?'PD':'PE';
 if(m.seal?.inventor){rows.push('<p><strong>Invenção:</strong> dispositivo preservado · sem PE.</p>');}else if(m.seal?.marker){rows.push('<p><strong>Marcador:</strong> Conjuração · permanece ativo.</p>');}else if(m.seal){rows.push('<p><strong>Selo:</strong> consumido · custo base já pago.</p>');if(m.sealActivation)rows.push('<p><strong>Ativação:</strong> '+m.sealActivation.total+' / DT '+m.sealActivation.dt+' · Sucesso.</p>');}
 rows.push('<p><strong>'+resource+':</strong> '+(m.paidPE??m.total)+' gastos'+(m.paidPV?' + '+m.paidPV+' PV':'')+' · '+pe()+' restantes.</p>');
 rows.push('<p><strong>'+(sanity.pd?'PD perdidos':'Sanidade')+':</strong> -'+sanity.lost+' atual'+(sanity.permanent?' · -'+sanity.permanent+' permanente':'')+'</p>');
 if(effect.damage)rows.push('<p><strong>Dano:</strong> '+esc(effect.damage.expression)+' → ['+esc(effect.damage.rolls.join(', '))+'] = '+effect.damage.total+'</p>');
 if(effect.healing)rows.push('<p><strong>Cura:</strong> '+esc(effect.healing.expression)+' = '+effect.healing.total+' (não aplicada automaticamente ao alvo)</p>');
 if(effect.type==='Buff')rows.push('<p><strong>Suporte/Buff:</strong> '+(effect.buff?'Bônus rolado: +'+esc(effect.buff.total)+' ('+esc(effect.buff.expression)+' → ['+esc(effect.buff.rolls.join(', '))+']). ':'')+esc(effect.buffText||'Consultar ritual')+'</p>');
 if(!m.skipTargetResistance)rows.push('<p><strong>DT de resistência do alvo:</strong> '+(m.targetDT??targetRitualDT(m.r))+' (quando aplicável).</p>');
 rows.push('<p class="tk-sub">'+(m.seal?.inventor?'Profissão bem-sucedida: efeito ativado. Confira alvos externos e resistências com o mestre.':'Falhar no teste de conjuração não impede a conjuração básica, mas pode causar perda de Sanidade. Confira os efeitos e resistências com o mestre.')+'</p>');
 if(m.powerOptions?.notes?.length)rows.push('<p><strong>Poderes de conjuração:</strong> '+esc(m.powerOptions.notes.join(' · '))+'</p>');
 const infoRows=rows.join('')+(m.skipTargetResistance?'':renderResistanceRoll(m.r,m.targetDT));
 const effectVisual=(name,roll)=>ritualVisual(name,roll?.rolls,roll?.faces,undefined,roll?.rolls?.reduce((sum,x)=>sum+x,0)*(roll?.multiplier||1));
 const graphics=ritualVisual('Ativação do selo',m.sealActivation?.rolls,20,m.sealActivation?.chosen)+ritualVisual('Teste de '+(check?.skill||'Ocultismo'),check?.rolls,20,check?.chosen)+effectVisual('Dano',effect.damage)+effectVisual('Cura',effect.healing)+effectVisual('Bônus',effect.buff);
 const bonusRows=[];
 const addModifiers=(prefix,mods,unit='')=>{for(const {name,value} of mods||[]){if(!Number.isFinite(value)||!value)continue;bonusRows.push('<div class="dx-modifier'+(value<0?' is-negative':'')+'"><span>'+esc(prefix+' · '+name)+'</span><strong>'+(value<0?'−':'+')+Math.abs(value)+unit+'</strong></div>');}};
 if(m.sealActivation){const a=m.sealActivation;addModifiers('Ativação do selo',a.rollModifiers||[{name:'Treinamento',value:a.training},{name:'Bônus',value:a.bonus}]);addModifiers('Ativação do selo',a.diceModifiers,'d20');}
 if(check){addModifiers('Teste',check.rollModifiers||[{name:'Treinamento',value:check.training},{name:'Bônus',value:check.bonus}]);addModifiers('Teste',check.diceModifiers,'d20');}
 for(const [label,roll] of [['Dano',effect.damage],['Cura',effect.healing],['Efeito',effect.buff]])if(roll){addModifiers(label,[{name:'Bônus da fórmula',value:(Number(roll.bonus)||0)*(Number(roll.multiplier)||1)},...(roll.powerModifiers||[]).map(([name,value])=>({name,value}))]);}
 if(effect.damage?.extraDice)addModifiers('Dano',[{name:'Selo Supremo',value:effect.damage.extraDice}],'d'+effect.damage.faces);
 const bonusSummary=bonusRows.length?'<div class="dx-modifiers"><div class="dx-modifiers-title">Bônus e penalidades</div>'+bonusRows.join('')+'</div>':'';
 const details=info(m.r);
 const effectSummary=effect.publicSummary||conciseRitualEffect(details.description||details.note||effect.buffText);
 const params={...details,duration:m.powerOptions?.para?.duration||castDuration(m.r,details,m.v)};
 if(m.executionOverride)params.execution=m.executionOverride;
 if(m.powerOptions?.para?.range)params.range=m.powerOptions.para.range;
 if(m.powerOptions?.para?.target)params.target=m.powerOptions.para.target;
 const castingParameters=ritualCastingParams(params);
 const publicEffect='<div class="tk-roll-effect-show">'+
  (m.targetDT!=null?'<p>DT de resistência do alvo · '+esc(m.targetDT)+(state.nexAutoInterludeUses?.arcLiturgias?.includes(String(m.r.id))&&nexHasSheetPower('Liturgia de Fortalecimento Ritualístico')?' (inclui +2 de Liturgia)':'')+'</p>':'')+
  (m.powerOptions?.grandEffect?'<p><strong>Grão-Mestre · '+esc(m.powerOptions.grandEffect)+'</strong></p>':'')+
  (effect.buff?'<p><strong>Bônus: +'+esc(effect.buff.total)+'</strong></p>':'')+
  '<p>'+esc(effectSummary)+'</p>'+
  (castingParameters?'<p class="tk-roll-casting-params">'+castingParameters+'</p>':'')+
  '</div>';
 const stats=[[check?check.total:'—',check?'Teste de '+(check.skill||'Ocultismo'):'Sem teste de Ocultismo']];
 if(effect.damage)stats.push([effect.damage.total,'Dano']);if(effect.healing)stats.push([effect.healing.total,'Cura']);if(effect.buff)stats.push(['+'+effect.buff.total,effect.damageBonusFormula?'Bônus de dano':'Bônus']);if(stats.length===1)stats.push([effect.damageBonusFormula||'✓',effect.damageBonusFormula?'Bônus de dano':'Efeito']);
 return '<div class="tk-roll-result">'+
  '<header class="tk-roll-header"><strong>'+esc(m.r.name)+'</strong><button type="button" data-tk-modal-close="1" aria-label="Fechar resultado">×</button></header>'+
  '<div class="tk-roll-content dx-stats">'+stats.map(([value,label])=>'<div class="tk-roll-stat"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>').join('')+'</div>'+
  graphics+bonusSummary+publicEffect+
  '<details class="tk-roll-more"><summary>Detalhes da rolagem</summary><div class="tk-roll-more-body">'+infoRows+'</div></details></div>';
}
async function confirmCast(){
 if(castCommitted)return;
 const m=castMath();if(!m)return;
 const {r,d,v,total,enhance,extra,powerOptions,seal}=m;
 if(seal&&!sealAvailable(seal))return toast(seal.marker?'Marcador indisponível.':'Selo não disponível no inventário.');
 if(seal&&typeof d20xConditionActionBlocked==='function'&&d20xConditionActionBlocked())return toast('Ação indisponível pela condição ativa.');
 const mode=modal.querySelector('#tkCastForm')?.dataset.conduitMode;
 if(mode==='acelerar'&&!powerOptions.flags.includes('acelerar')||['alcance','area'].includes(mode)&&!powerOptions.flags.includes('ampliar'))return toast('Habilidade indisponível.');
 const split=flageloSplit(total);
 if((['flagelo','medo'].includes(mode)&&!flageloUnlocked(mode==='medo'?99:10))||(['flagelo','medo'].includes(mode)&&isFlageloFear(r)&&!flageloUnlocked(99)))return toast('Habilidade indisponível.');
 const transfer=!seal&&isConduitFear(r)?conduitSelection():null;
 if(!seal&&isConduitFear(r)&&(!conduitUnlocked(99)||!transfer||transfer.cost>(Number((window.NEX_RESOURCE_BASE_MAX?.()||maxValues()).pe)||0)))return toast('Selecione um ritual e destinatário válidos; confira os PE máximos.');
 if(!seal&&!canCast()){toast('Este personagem não tem acesso à conjuração.');return;}
 if(seal&&!seal.known&&v!=='Normal')return toast('Você precisa conhecer o ritual para usar uma versão avançada.');
 if(v!=='Normal'&&enhancePrice(enhance)===null&&(seal?m.manualExtra===0:extra===0)){toast('Informe o custo extra da versão aprimorada.');return;}
 const required=Math.max(requirement(enhance),v==='Discente'?Number(d.discenteCircle)||0:v==='Verdadeiro'?Number(d.verdadeiroCircle)||0:0);
 if(/Afinidade necessária/i.test(enhance)&&!(await window.d20xAsk('confirm','O aprimoramento exige afinidade. Confirma que seu personagem cumpre este requisito?')))return;
 if(powerOptions?.barrier&&total>Number(maxValues().peLimit)+nexRitualCastingLimitBonus())return toast('Barreira do Oculto excede o limite de PE da conjuração.');
 if(split.paidPE>pe()){toast('PE insuficientes: necessários '+split.paidPE+', disponíveis '+pe()+'.');return;}
 if(split.paidPE>availableTurnPE()){toast('Limite de PE por turno excedido. Restam '+availableTurnPE()+' PE neste turno.');return;}
 const fields=formEffect();
 const needsDamage=['Dano','Dano + Cura'].includes(fields.type);
 const needsHeal=['Cura','Dano + Cura'].includes(fields.type)&&!Boolean(fields.type==='Dano + Cura'&&fields.healFromDamage);
 const needsBuff=fields.type==='Buff'&&Boolean(fields.buffDice);
 if((needsDamage&&!rollSimpleDicePattern(fields.damageDice))||(needsHeal&&!rollSimpleDicePattern(fields.healDice))||(needsBuff&&!rollSimpleDicePattern(fields.buffDice))){
  toast('Dados inválidos: informe uma expressão como 2d6+2.');return;
 }
 if(powerOptions?.flags.includes('missingCatalyst'))return toast(powerOptions.notes.join(' · ')||'Escolha catalisadores compatíveis e diferentes.');
 
 // As verificações acontecem antes do gasto e das rolagens.
 const inventor=!!seal?.inventor,weapon=inventor&&norm(r.name)==='amaldicoar arma'?laminaWeapons().find(w=>String(w.id)===modal.querySelector('#tkInventorWeapon')?.value):null;
 if(inventor&&norm(r.name)==='amaldicoar arma'&&!weapon)return toast('Selecione uma arma equipada.');
 castCommitted=true;
 let inventorCheck=null;
 if(inventor){
  const uses=Number(state.nexAutoInterludeUses?.inventorUses||0),dt=15+5*uses;
  inventorCheck=occultismRoll(dt-20,0,'Profissão');
  state.nexAutoInterludeUses={...(state.nexAutoInterludeUses||{}),inventorUses:uses+1,inventorFail:!inventorCheck.passed};
  if(!inventorCheck.passed){
   addHistory('Invenção Paranormal · falha',{name:r.name,version:v,cost:0,to:inventorCheck,note:'Dispositivo indisponível até um interlúdio'});
   update();modal.classList.add('nex-tk-result-compact');
   modal.innerHTML='<div class="tk-roll-result"><header class="tk-roll-header"><strong>Invenção Paranormal</strong><button type="button" data-tk-modal-close="1" aria-label="Fechar resultado">×</button></header><div class="tk-roll-stat"><strong>'+inventorCheck.total+'</strong><span>Profissão · DT '+dt+' · Falha</span></div><p>Dispositivo indisponível até um interlúdio. Nenhum efeito aplicado e nenhum PE gasto.</p></div>';
   castingId='';sealCasting=null;return;
  }
 }
 if(seal&&!seal.inventor&&!seal.marker&&!seal.known&&!seal.supreme){
  const activation=occultismRoll(seal.activationDT-20,0);m.sealActivation=activation;
  if(!activation.passed){addHistory('Ativação de selo falhou',{name:r.name,version:v,cost:0,to:activation,note:'Selo preservado'});update();modal.classList.add('nex-tk-result-compact');modal.innerHTML='<button type="button" class="d20x-generic-close" data-tk-modal-close="1" aria-label="Fechar resultado">×</button><div class="tk-roll-result"></div>';const body=modal.querySelector('.tk-roll-result'),template=document.createElement('template');if(d20xDiceVisualEnabled())template.innerHTML=d20xGraphicRollDice(activation.rolls,activation.chosen,20);window.NEX_DICE_UI.renderCard(modal,body,r.name,[{label:'Ativação do selo',value:activation.total,formula:activation.rolls.length+'d20',detail:'DT '+activation.dt+' · Falha',dice:template.content.firstElementChild,graphics:{values:activation.rolls,chosen:activation.chosen,faces:20},modifiers:{base:activation.chosen,points:activation.rollModifiers,dice:activation.diceModifiers}}],'Falha na ativação · DT '+activation.dt+' · O selo permaneceu no inventário.');return;}
 }
 const effect=computeEffect(powerOptions.para?.damageDice?{...fields,damageDice:powerOptions.para.damageDice}:fields,!seal||seal.known,seal?.supreme?3:0);
 if(!effect){castCommitted=false;toast('Dados do bônus inválidos.');return;}
 const isFear=norm(r.element)==='medo';
 const toBonus=Math.max(-99,Math.min(99,Math.floor(Number(modal.querySelector('#tkTOBonus')?.value)||0)));
 const fullCost=m.fullCost??total;
 const check=inventor?inventorCheck:isFear?null:occultismRoll(fullCost,toBonus,modal.querySelector('#tkExorcReligion')?.checked?'Religião':'Ocultismo');
 m.targetDT=targetRitualDT(r,(powerOptions.para?.dt||0)+(seal?.supreme?5:0));
 if(seal&&!consumeCastSeal(seal)){castCommitted=false;return toast(seal.marker?'Marcador indisponível.':'Selo não disponível no inventário.');}
 applyTacticalRitualEffect(effect);
 const pdSeal=!!seal&&state.d20xNoSanity===true;
 const sanity=inventor?{lost:0,permanent:0}:pdSeal?{lost:!isFear&&check&&!check.passed?fullCost+(check.shortfall>=5?1:0):0,permanent:0,pd:true}:applyCastSanity(r.element,v,fullCost,check);
 const activeInput=modal.querySelector('#tkCastActive');
 const active=!transfer&&((flageloUnlocked(99)&&isFlageloFear(r))||Boolean(activeInput?.checked&&!activeInput.hidden));
 const upkeep=Math.min(99,Math.max(0,Number(modal.querySelector('#tkCastUpkeep')?.value)||0));
 spendCastPE(split.paidPE);
 if(pdSeal&&sanity.lost){sanity.lost=Math.min(pe(),sanity.lost);spendCastPE(sanity.lost);}
 m.paidPE=split.paidPE;m.paidPV=split.paidPV;
 if(split.paidPV){state.pvCurrent=Math.max(0,Number(state.pvCurrent)-split.paidPV);kit().flageloLockedPV=(Number(kit().flageloLockedPV)||0)+split.paidPV;powerOptions.notes.push('Poder do Flagelo: '+split.paidPV+' PV vinculados ao Flagelo');}
 if(flageloUnlocked(99)&&isFlageloFear(r)){kit().active=kit().active.filter(a=>norm(a.name)!=='medo tangivel');powerOptions.notes.push('Medo Tangível ativo até o fim da cena.');}
 if(transfer){conduitTransfers().push({id:id(),...transfer});powerOptions.notes.push(transfer.name+' transferido para '+transfer.target+' · −'+transfer.cost+' PE máximos até o uso');}
 if(powerOptions?.flags.includes('acelerar'))state.nexAutoRoundUses={...(state.nexAutoRoundUses||{}),acelerarRitual:true};
 if(powerOptions?.flags.includes('avatarReaction'))state.nexAutoSceneUses={...(state.nexAutoSceneUses||{}),b150Reaction:true};
 const avatar=typeof nexB150Profile==='function'?nexB150Profile():null;if(!seal&&!transfer&&avatar?.active&&avatar.cls==='Ocultista'){state.nexAutoRoundUses??={};state.nexAutoRoundUses.t4LastAvatarRitual={name:norm(r.name),element:norm(r.element),cost:split.paidPE};}
 if(powerOptions?.macula)state.nexAutoSceneUses={...(state.nexAutoSceneUses||{}),maculaCast:true};
 if(powerOptions?.flags.includes('graoMestre')){
  powerOptions.grandEffect=grandEffect(r,true);
  if(norm(r.element)==='sangue'&&modal.querySelector('#tkGrandTarget')?.value==='ally'){
   (state.nexAutoSceneUses??={}).grandBlood=true;
   powerOptions.grandEffect='Aliado · +2d4 de Sangue por dano até o fim da cena. Role no cartão Grão-Mestre em Elemento.';
  }
  powerOptions.notes=powerOptions.notes.map(x=>x.startsWith('Grão-Mestre · ')?'Grão-Mestre · '+powerOptions.grandEffect:x);
 }
 if(powerOptions?.barrier)state.nexAutoRoundUses={...(state.nexAutoRoundUses||{}),barreiraDefense:powerOptions.barrier*2};
 if((!seal||seal.known)&&castPowerAvailable('placas')&&norm(r.element)==='sangue'){const b=Number(r.circle)+(typeof nexPowerAffinity==='function'&&nexPowerAffinity('Placas Sanguinolentas')?2:0);state.nexAutoRoundUses={...(state.nexAutoRoundUses||{}),placasDefense:b};powerOptions.notes.push('Placas: +'+b+' Defesa até o próximo turno');}
 if(mode==='book'||gradCasting===String(r.id)){state.graduado.ready=null;gradCasting=null;}
 kit().turnSpent+=split.paidPE;
 if(!mode)kit().effectConfigs[signature(r)+'|'+v]=fields;
 if((!seal||seal.known)&&window.d20xLamina?.(65))laminaMarkRitual(d,powerOptions.flags);
 addHistory(inventor?'Invenção Paranormal':seal?.marker?'Conjuração por marcador':seal?'Conjuração por selo':'Conjuração',{name:r.name,ritualId:String(r.id),version:v,cost:split.paidPE,pvCost:split.paidPV,peAfter:pe(),to:check,effect,sanLoss:sanity.lost,permanentSanLoss:sanity.permanent,targetDT:m.targetDT,note:powerOptions?.notes.join(' · ')||''});
 if(!transfer){const before=kit().active[0]?.id;trackDuration(r,d,v,active,upkeep,powerOptions.para?.duration);if(seal&&kit().active[0]?.id!==before&&kit().active[0]){if(inventor){const a=kit().active[0];a.fromInventor=true;if(weapon){a.weaponId=String(weapon.id);a.weaponBuff={dice:'1d6',element:r.element,pendingRoll:effect.buff?.rolls?.slice()};a.name=r.name+' · '+weapon.name;}}else if(seal.marker)kit().active[0].fromMarker=true;else kit().active[0].fromSeal=true;}}
 if(castPowerAvailable('parareligiosidade'))exorcPrepared=null;
 update();if(seal&&typeof renderInventory==='function')renderInventory();
 if(mode==='book')window.D20XGrad?.refresh();
 if(transfer)save();
 modal.classList.remove('tk-conduit-simple');modal.classList.add('nex-tk-result-compact');
 modal.innerHTML=castingResultHTML(m,check,sanity,effect);
 castingId='';sealCasting=null;
 toast((inventor?'Invenção ativada':seal?.marker?'Conjuração do marcador registrada':seal?'Selo utilizado':'Conjuração registrada')+(split.paidPE||split.paidPV?': '+[split.paidPE?split.paidPE+(state.d20xNoSanity===true?' PD':' PE'):'',split.paidPV?split.paidPV+' PV':''].filter(Boolean).join(' + ')+' descontados.':'.'));
}
function handleRound(aid){
 const k=kit(),a=k.active.find(x=>x.id===aid);if(!a)return;
 if(!canCast()&&!a.fromSeal&&!a.fromMarker&&!a.fromInventor){toast('Este personagem não tem acesso à sustentação de rituais.');return;}
 const cost=Math.max(0,Number(a.upkeep)||0);
 if(cost>pe()){toast('PE insuficientes para sustentar este ritual.');return;}
 if(cost>availableTurnPE()){toast('Não há PE suficientes neste turno para a sustentação.');return;}
 
 if(cost){spendCastPE(cost);kit().turnSpent+=cost;}
 a.rounds=(Number(a.rounds)||0)+1;
 addHistory('Rodada acompanhada',{name:a.name,version:a.version,cost,peAfter:pe(),note:'Rodada '+a.rounds});
 update();
}
function handleLearn(key){
 const r=catalog().find(x=>signature(x)===key);if(!r)return;
 const exclusive=exclusiveRequirement(r);if(exclusive)return toast('Ritual exclusivo de '+exclusive+' · NEX 99%. Aprenda pela trilha.');
 if(typeof nex12CanShowRituals==='function'&&!nex12CanShowRituals()){toast('Este personagem ainda não tem acesso a rituais.');return;}
 if(state.class==='Ocultista'&&typeof nex12RitualAllowed==='function'&&Number(r.circle)>nex12RitualAllowed()){toast('Círculo bloqueado por NEX.');return;}
 if(learned().some(x=>signature(x)===key)){toast('Ritual já aprendido.');return;}
 if(learned().filter(x=>!x.gradGrant).length>=100){toast('Limite de 100 rituais na ficha.');return;}
 const entry={id:id(),name:r.name,element:r.element,circle:Number(r.circle),extra:0,source:r.source,catalogKey:r.source==='Homebrew'?'hb:'+r.id:undefined,
  execution:r.execution||'',range:r.range||'',target:r.target||'',duration:r.duration||'',resistance:r.resistance||'',
  discente:r.discente||'',verdadeiro:r.verdadeiro||'',note:r.description||''};
 state.rituals.push(entry);
 update();
 toast(r.name+' adicionado à ficha.');
}
host.addEventListener('click',async e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.hasAttribute('data-tk-exorc-quick-religion')){if(castPowerAvailable('revelacaoMal')){exorcReligionOwner=exorcUseReligion()?null:state;top();}return;}
 if(btn.dataset.tkExorcQuickCatalyst){if(['ampliador','range','area'].includes(exorcPreparedChoice())&&['range','area'].includes(btn.dataset.tkExorcQuickCatalyst)){exorcPrepared={owner:state,choice:btn.dataset.tkExorcQuickCatalyst};top();}return;}
 if(btn.hasAttribute('data-tk-exorc-clear')){exorcPrepared=null;top();return;}
 if(btn.dataset.tkConduitRelease){const rows=conduitTransfers(),i=rows.findIndex(t=>t.id===btn.dataset.tkConduitRelease);if(i<0)return;const [t]=rows.splice(i,1);addHistory('Canalização descarregada',{name:t.name,note:t.target+' · limite restaurado em '+t.cost+' PE',cost:0});update();save();toast('PE máximos restaurados.');return;}
 if(btn.dataset.tkTab){view=btn.dataset.tkTab;top();return;}
 if(btn.dataset.tkType){typeFilter=btn.dataset.tkType;top();return;}
 
 if(btn.dataset.tkLearn){if(canCast())handleLearn(btn.dataset.tkLearn);return;}
 if(btn.dataset.tkCast){
  const card=btn.closest('[data-book-cast]');
  gradCasting=card?btn.dataset.tkCast:null;
  if(card){const r=gradRecord();if(!r||!window.D20XGrad.bookAction(r).includes('data-grad="cast"')){gradCasting=null;return;}}
  try{await quickDamageRoll(btn.dataset.tkCast,btn.dataset.tkVersion||'Normal');}finally{if(!modal.open)gradCasting=null;}
  return;
 }
 if(btn.dataset.tkFluxo)return sustainPair(host.querySelector('#tkFluxo1')?.value,host.querySelector('#tkFluxo2')?.value);
 if(btn.dataset.tkReter)return retainCast(btn.dataset.tkReter,btn.hasAttribute('data-tk-condition'));
 if(btn.dataset.tkRound){handleRound(btn.dataset.tkRound);return;}
 if(btn.dataset.tkEnd){
  const k=kit(),a=k.active.find(x=>x.id===btn.dataset.tkEnd);if(!a)return;
  k.active=k.active.filter(x=>x.id!==a.id);addHistory('Encerramento',{name:a.name,version:a.version,cost:0});update();return;
 }
 if(btn.dataset.tkSceneEnd){
  const result=endScene();update();toast(result);return;
 }
 if(btn.dataset.tkClear){
  if(!(await window.d20xAsk('confirm','Apagar apenas o histórico de rituais desta ficha? Isso não restaura PE.')))return;
  kit().history=[];update();return;
 }
 if(btn.dataset.tkDeleteCombo){
  kit().combos=kit().combos.filter(x=>x.id!==btn.dataset.tkDeleteCombo);update();return;
 }
});
host.addEventListener('input',e=>{
 if(e.target.id==='tkSearch'){query=e.target.value;drawGrimoire();}
 if(e.target.id==='tkLearnedSearch'){query=e.target.value;drawLearned();}
});
host.addEventListener('change',e=>{
 if(e.target.id==='tkElement'){element=e.target.value;drawGrimoire();}
 if(e.target.id==='tkCircle'){circle=e.target.value;drawGrimoire();}
 if(e.target.id==='tkSource'){source=e.target.value;drawGrimoire();}
});
host.addEventListener('submit',e=>{
 if(e.target.id!=='tkComboForm')return;
 e.preventDefault();
 const form=e.target;
 const name=String(form.elements.name.value||'').trim().slice(0,75);
 const note=String(form.elements.note.value||'').trim().slice(0,240);
 const ids=[...form.querySelectorAll('input[name="ritual"]:checked')].map(x=>x.value);
 if(!name||ids.length<2||ids.length>8){toast('Informe um nome e selecione entre 2 e 8 rituais.');return;}
 if(kit().combos.length>=60){toast('Limite de 60 combinações nesta ficha.');return;}
 kit().combos.unshift({id:id(),name,note,ritualIds:ids,at:new Date().toISOString()});
 update();toast('Combinação salva nesta ficha.');
});
modal.addEventListener('click',e=>{
 const exorcReligion=e.target.closest('[data-tk-exorc-religion]');if(exorcReligion){const field=modal.querySelector('#tkExorcReligion');if(field){field.checked=!field.checked;preview();}return;}
 const exorcCatalystButton=e.target.closest('[data-tk-exorc-catalyst]');if(exorcCatalystButton){const field=modal.querySelector('#tkParareligiosidade');if(field&&!exorcCatalystButton.disabled){const choice=exorcCatalystButton.dataset.tkExorcCatalyst;field.value=field.value===choice?'':choice;preview();}return;}
 const pick=e.target.closest('[data-tk-conduit-pick]');if(pick){const rid=modal.querySelector('#tkConduitPick')?.value;if(rid)openCast(rid,'Normal',pick.dataset.tkConduitPick);return;}
 const reset=e.target.closest('[data-tk-conduit-reset]');if(reset){if(!conduitUnlocked(40))return;delete (state.nexAutoRoundUses||{}).acelerarRitual;save();const field=modal.querySelector('#tkAcelerar'),btn=modal.querySelector('[data-tk-conduit-accelerate]');if(field&&btn){field.disabled=false;field.checked=false;btn.disabled=false;btn.setAttribute('aria-pressed','false');reset.parentElement.querySelector('span').textContent='Usos por rodada: 0/1';}if(typeof renderStats==='function')renderStats();preview();return;}
 const accel=e.target.closest('[data-tk-conduit-accelerate]');if(accel){const field=modal.querySelector('#tkAcelerar');if(field&&!field.disabled){field.checked=!field.checked;accel.setAttribute('aria-pressed',String(field.checked));accel.textContent=field.checked?'Acelerar ritual · 4 PE ✓':'Acelerar ritual · 4 PE';preview();}return;}
 const expand=e.target.closest('[data-tk-ampliar]');if(expand){const input=modal.querySelector('#tkAmpliar');if(!input)return;input.value=input.value===expand.dataset.tkAmpliar?'':expand.dataset.tkAmpliar;modal.querySelectorAll('[data-tk-ampliar]').forEach(b=>{const pressed=b.dataset.tkAmpliar===input.value;b.setAttribute('aria-pressed',String(pressed));b.style.background=pressed?'#a92837':'';});preview();return;}
 if(e.target.closest('[data-tk-roll-resistance]')){resolveResistanceRoll();return;}
 if(e.target.closest('[data-tk-modal-close]')){if(typeof modal.close==='function')modal.close();else modal.open=false;castingId='';}
});
modal.addEventListener('input',e=>{if(['tkCastExtra','tkTOBonus','tkDamageDice','tkHealDice','tkBuffText','tkBarreira','tkCatalisadoresNota','tkConduitTarget','tkFlageloConvert'].includes(e.target.id))preview();});
modal.addEventListener('change',e=>{if(e.target.id==='tkConduitPick'&&modal.classList.contains('tk-conduit-simple')){openConduit(modal.querySelector('#tkCastForm')?.dataset.conduitMode,e.target.value);return;}if(e.target.id==='tkCastVersion'){if(modal.classList.contains('tk-conduit-simple')){openConduit(modal.querySelector('#tkCastForm')?.dataset.conduitMode,castingId,e.target.value);return;}syncEffectFields(true);preview();}if(['tkEffectType','tkHealHalf'].includes(e.target.id)){syncEffectFields(false);preview();}if(['tkAmpliar','tkAcelerar','tkCamuflar','tkParareligiosidade','tkExorcReligion','tkGraoMestre','tkCatalisadores','tkCatalisadores1','tkCatalisadores2','tkGrandTarget','tkMacula','tkLamina','tkAvatarReaction','tkConduitRitual'].includes(e.target.id))preview();});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 gradCasting=null;sealCasting=null;
 if(modal.dataset.laminaDialog){delete modal.dataset.laminaDialog;modal.classList.remove('tk-conduit-simple','nex-tk-result-compact');modal.innerHTML='';}
 if(modal.dataset.intuResult){
  delete modal.dataset.intuResult;
  modal.classList.remove('tk-conduit-simple');
  modal.innerHTML='';
 }
});
modal.addEventListener('submit',e=>{if(e.target.id==='tkCastForm'){e.preventDefault();confirmCast();}});
const previous=nex12RenderRitualList;
nex12RenderRitualList=function(...args){const result=previous.apply(this,args);if(!state.d20xTestSheet)top();return result;};
function sustainPair(first,second){
 if(!nexHasSheetPower('Fluxo de Poder')||Number(state.nex)<60||!first||first===second)return toast('Escolha dois rituais distintos.');
 const k=kit(),list=[first,second].map(key=>k.active.find(a=>String(a.id)===String(key)));
 if(list.some(a=>!a||!(Number(a.upkeep)>0)))return toast('Escolha dois rituais sustentados.');
 const cost=list.reduce((v,a)=>v+Number(a.upkeep),0);
 if(cost>availableTurnPE()||!spendCastPE(cost))return toast('PE insuficientes para sustentar ambos.');
 k.turnSpent+=cost;
 for(const a of list)a.rounds=(Number(a.rounds)||0)+1;
 addHistory('Fluxo de Poder',{name:list.map(a=>a.name).join(' + '),cost,peAfter:pe()});update();toast('Dois rituais sustentados · '+cost+' PE.');
}
function retainCast(key,condition){
 const a=kit().active.find(a=>String(a.id)===String(key));
 if(!window.D20X_RETENTION_ENABLED?.()||!a||a.retained||/instant[aâ]ne/i.test(a.duration||''))return;
 const cost=condition?1:0;
 if(cost>availableTurnPE()||!spendCastPE(cost))return toast('PE insuficientes.');
 kit().turnSpent+=cost;a.duration='Cena';a.upkeep=0;a.retained=true;
 addHistory('Reter Ritual de Combate',{name:a.name,cost,peAfter:pe()});update();toast('Ritual mantido até o fim da cena.');
}
function openPowerCast(rid,power){
 if(!nexHasSheetPower(power)||!learned().some(r=>String(r.id)===rid))return;
 openCast(rid);
 if(!modal.open||String(castingId)!==rid)return;
 const id={'Camuflar Ocultismo':'tkCamuflar','Barreira do Oculto':'tkBarreira','Grão-Mestre em Elemento':'tkGraoMestre','Domínio Esotérico':'tkCatalisadores'}[power];
 const node=id&&modal.querySelector('#'+id);
 if(node){if(node.type==='checkbox')node.checked=true;else if(id==='tkBarreira')node.value='1';preview();node.focus();}
}
window.NEX_RITUAL_TOOLS={openInventor(){
 const r=window.d20xInventorRitual?.();if(!r||modal.open)return false;
 if(typeof d20xConditionActionBlocked==='function'&&d20xConditionActionBlocked()){toast('Ação indisponível pela condição ativa.');return false;}
 const weapon=norm(r.name)==='amaldicoar arma';
 if(weapon&&!laminaWeapons().length){toast('Equipe uma arma antes de ativar.');return false;}
 openCast(r.id,'Normal','',{owner:state,inventor:true,ritual:r,known:false,storedCost:0,supreme:false},!weapon);
 return !!modal.open;
 },castRecording(){const spell=window.d20xRecordedRitual?.();if(spell)openCast(spell.id);},ritualInfo:info,openPowerCast,sustainPair,retainCast,openSeal,openMarker,sealVersions,laminaCard,laminaOpen,laminaFear,intuFear,advanceRound,endScene,endLaminaEffect,prepareExorcCatalyst,refresh:top,openConduit,gradBook(id){bookFocus=id;view='conjurar';query='';typeFilter='Todos';document.querySelector('[data-d20x-ritual-mode="casting"]')?.click();top();Array.from(host.querySelectorAll('[data-book-cast]')).find(x=>x.dataset.bookCast===String(id))?.scrollIntoView({block:'nearest'});},gradFear(){
 if(!window.D20XGrad?.active(99)||modal.open)return;
 const r=learned().find(x=>x.name==='Conhecendo o Medo'&&x.element==='Medo');
 if(!r)return toast('Ritual indisponível.');
 modal.classList.remove('tk-conduit-simple');quickDamageRoll(r.id,'Normal',true);
}};
top();
queueMicrotask(()=>{if(window.d20xLamina?.(10))window.intuRedraw?.();});
})();