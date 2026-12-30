/* NEX 2.0.55 - Editores de habilidades por categoria; origens com duas perícias treinadas. */
(()=>{
 'use strict';
 const KEY='nex_homebrew_advanced_v2051';
 const SYSTEMS=window.D20XSystems?.names()||['Ordem Paranormal','Assimilação','Sacramento','Argus D20'];
 let librarySystem=SYSTEMS[0];
 const isArgus=()=>librarySystem==='Argus D20';
 const ARGUS_ELEMENTS=['Fogo','Água','Terra','Ar','Natureza','Combinada'];
 const ARGUS_DAMAGE=['Cortante','Perfurante','Impacto',...ARGUS_ELEMENTS];
 const ARGUS_SKILLS=['Acrobacia','Adestramento','Arcanismo','Artes','Artes Marciais','Atletismo','Atuação','Atualidades','Crime','Fortitude','Furtividade','Iniciativa','Intimidação','Investigação','Lábia','Medicina','Percepção','Pilotagem','Pontaria','Reflexos','Sobrevivência','Teologia','Vontade'];
 const formItemTab=()=>isArgus()?({'Armaduras e escudos':'Proteções','Munições e acessórios':'Munições','Equipamentos':'Geral','Poções':'Geral','Itens mágicos':'Geral','Relíquias':'Geral','Materiais':'Geral'}[itemTab]||itemTab):itemTab;
 const nativeSystem=()=>['Sacramento','Assimilação'].includes(librarySystem);
 const libraryKey=(system=librarySystem)=>system===SYSTEMS[0]?KEY:'d20x_homebrew_advanced_v1:'+encodeURIComponent(system);
 const LABEL={intencao:'Poder de Intenção',aliado:'Aliado',ameaca:'Ameaça',npc:'NPC',origem:'Origem',poder_paranormal:'Poder Paranormal',poder_geral:'Poder Geral',poder:'Poder',trilha:'Trilha',habilidade:'Habilidade',ritual:'Ritual',item:'Item',melhoria:'Melhoria',maldicao:'Maldição'};
 const TABS={aliados:['aliado'],ameacas:['ameaca'],npcs:['npc'],habilidades:['origem','poder_paranormal','poder_geral','poder','habilidade','trilha','intencao'],rituais:['ritual'],itens:['item'],melhorias:['melhoria'],paranormal:['item','maldicao']};
 const SKILL_TABS={origens:['origem'],paranormais:['poder_paranormal'],gerais:['poder_geral','poder','habilidade'],trilhas:['trilha'],intencao:['intencao']};
 const TRAIL_NEX=[10,40,65,99];
 const ITEM_CATEGORIES=['Armas','Munições','Proteções','Geral','Itens Amaldiçoados'];
 const CURSED_KINDS=['Armas Amaldiçoadas','Proteções Amaldiçoadas','Munições Amaldiçoadas','Itens Paranormais'];
 const IMPROVEMENT_TARGETS=['Armas','Munições','Proteções','Geral'];
 const EFFECT_TYPES=[['','Sem bônus automático'],['pv','PV máximo'],['pe','PE máximo'],['mana','MANA máxima'],['san','SAN máxima'],['ataque','Ataque'],['dano','Dano'],['defesa','Defesa'],['resistencia','Redução de dano'],['pericia','Perícia'],['bloqueio','Bloqueio'],['esquiva','Esquiva'],['carga','Capacidade de carga'],['pv_temp','PV temporários'],['pe_temp','PE temporários'],['mana_temp','MANA temporária']];
 const parseEffects=(items,type,value,skill)=>{const src=Array.isArray(items)?items:(type?[{type,value,skill}]:[]);return src.slice(0,20).map(b=>{if(!b)return null;const legacy={iniciativa:'Iniciativa',fortitude:'Fortitude',reflexos:'Reflexos',vontade:'Vontade'}[b.type];const id=legacy?'pericia':b.type;if(![...EFFECT_TYPES,...CURSED_EXTRA_BONUSES].some(([key])=>key&&key===id))return null;return {type:id,value:Number.isFinite(Number(b.value))?Math.max(-999,Math.min(999,Number(b.value))):0,skill:id==='pericia'?cut(legacy||b.skill||'',60):'',scaling:b.scaling==='nex'?'nex':'fixed',nexInterval:[5,10,15,20].includes(Number(b.nexInterval))?Number(b.nexInterval):5};}).filter(Boolean);};
 const IMPROVEMENT_NO_SKILL=['Armas','Munições','Proteções'];
 const CURSED_NO_SKILL=['Armas Amaldiçoadas','Munições Amaldiçoadas','Proteções Amaldiçoadas'];
 const CURSED_EXTRA_BONUSES=[['critico','Margem de crítico'],['multiplicador','Multiplicador crítico'],['espacos','Espaços ocupados']];
 const isCursedEditor=()=>tab==='paranormal'&&paranormalSection==='itens'&&$('nex51Type')?.value==='item';
 const cursedNoSkill=()=>isCursedEditor()&&CURSED_NO_SKILL.includes(cursedKind);
 const parseImprovementBonuses=(items,type,value,skill)=>{
  const src=Array.isArray(items)?items:(type?[{type,value,skill}]:[]);
  return src.slice(0,20).filter(b=>b&&BONUS_TYPES.some(([id])=>id===b.type)).map(b=>({type:b.type,value:Number.isFinite(Number(b.value))?Math.max(-999,Math.min(999,Number(b.value))):0,skill:b.type==='pericia'?cut(b.skill||'',60):'',scaling:b.scaling==='nex'?'nex':'fixed',nexInterval:[5,10,15,20].includes(Number(b.nexInterval))?Number(b.nexInterval):5}));
 };
 const effectApplicable=x=>['origem','poder_paranormal','poder_geral','poder','habilidade','trilha','intencao','maldicao'].includes(x.type)||(x.type==='ritual'&&['Dano','Suporte','Cura'].includes(x.ritualType))||(x.type==='item');
 const BONUS_TYPES=[['ataque','Bônus de ataque'],['dano','Bônus de dano'],['critico','Margem de crítico'],['multiplicador','Multiplicador crítico'],['defesa','Defesa'],['resistencia','Redução de dano'],['espacos','Espaços ocupados'],['carga','Capacidade de carga'],['bloqueio','Bloqueio'],['esquiva','Esquiva'],['pericia','Testes de perícia']];
 let customItemImprovements=[];
 let effectRows=[];
 let improvementRows=[];
 const trailRows={};
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&#39;'}[c]));
 const cut=(v,max)=>String(v??'').trim().slice(0,max);
 const num=(v,min,max,def)=>{if(v===''||v===null||v===undefined)return def;const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):def;};

 const isThreatType=type=>type==='ameaca'||type==='npc';
 const THREAT_ELEMENTS=['Sangue','Morte','Conhecimento','Energia','Medo','Transmissão','Realidade'];
 const THREAT_ATTRS=[['agi','Agilidade'],['for','Força'],['int','Intelecto'],['pre','Presença'],['vig','Vigor']];
 const THREAT_NUMERIC=[['defense','Defesa'],['pv','Pontos de Vida']];
 const THREAT_TESTS=[['fortitude','Fortitude'],['reflexos','Reflexos'],['vontade','Vontade'],['iniciativa','Iniciativa'],['percepcao','Percepção']];
 const NPC_SKILLS=['Acrobacia','Adestramento','Artes','Atletismo','Atualidades','Ciências','Crime','Diplomacia','Enganação','Fortitude','Furtividade','Iniciativa','Intimidação','Intuição','Investigação','Luta','Medicina','Ocultismo','Percepção','Pilotagem','Pontaria','Profissão','Reflexos','Religião','Sobrevivência','Tática','Tecnologia','Vontade'];
 const NPC_D20_ICON='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAuCAYAAABap1twAAAIKElEQVR42r1Za4xdVRX+9j5zZ1rKVIa2YgGD5dEpUKBFfKNWkAbwD9hEWkVqAsFHKsQoCAZoK5LwqCKgiDY0CqnSwRfWpMGkoRVsIxEKxdKXdnBwanWwM512Hvee/e3PH6zTbA53Hh1GTnJzz2uv9e31XusAYzwkOUkNxXWe5/NIbhX1gqTzk/caJDm8nYekLDl/N8mf6s3HjyVNr7fm/wnMS/IA0N7ePiGE8K0CTQjhRkmbSf45hHCT3c4l3SCpqbx+vIG5ktQ+TfIfBuIxSafY/Y0kn7HzWSR/Z++0S1qQSnPc1J7aWbVanUtyvTHdkuf5vJQpyadJ/qm0mYtJbpckkhsknTcu9lliMo3kD41Jj6RrStKoAEAB0O5XCnVKykIIS0gess39SNI7x2SfqZ1I8iGEJZL6jPAKSS2p2u2/YhJ8huQmk0yj0Tqsgd7e3mkkv28bHQghXFeAG9E+y2FD0nxJLxuxdarqrOS9pnrESD5FcuMQm25Krmcn9rlD0sXDqr2kzjMk/d4W704XD7GxKZLm5Hl+OcldJP8maZGkD/f19Z1YqH+ItRe+QQjS7LLtu+RGS4zxRg9/XUTs8d7f7Jx7xJ6dCOBEADNijK3e+9YY40xJ78my7NjhNhBj7APQDmCn934bgO15nu+pVCodzrl9ABBCWOScuwfAFAAPeO/vcs79FwCcJE/yqizLbgFwCoC+GONj3nvEGN/vvT8VwMQS033GdLf3fncI4a/OuSVZll1oz9d77x8AcDaAmTHGVgAzvPdTS/h7Y4x/B/AXAJn3fiGAo2KMr0i6M8uyhx3Jjd77jyXMo/c+jzF2A9gFYKekHVmW7axWq+1NTU2dzrkDJVUdD2BPjHGNpD1Zlt3S399/0qRJk/am7x04cGDK5MmTjwcwA8BMAK0AWmOMpwFoAVDx3vvEpjfAbO01SddKukjSLEmTR+ntTaaB9SSDpOl2v4fkU8M5VB16zZJm5Xl+kaRrJO2TJJAcIFk1KbzJecyrGuzcFx5WOFae5/Mt1d1arAshXC1JeZ7PTzOH/XyZbplvd3f3MST7SNZQBE+S37GFjSNF94JRW1tbRnIHyVeSuOclOZIvS9qxdOlSn25sBJqNkjIFfcMw9YNkv1281NbWNqocWYQASV80SV2aSKoIvJ8wyX5ltNmiMAUL9iI5AJI1S1+q1WrvG4lYoqZmSd2iNtSJpZkxWkeyV9I7RpJiAW5wcPAMkpR0iGQOQ/oLkodI3lcuEIbK0STvNgebXafa8XbvNKN/9yg23mB07yA5SPKXklR48fIQQhvJrtSgh/Bc19/ff5KkKOrhoRgnG3lQEiWdUEh/GM04kp0kn5C0LAW4LM/zT5qaPzQKpr+SNCBp2lBJPnGYFkl9DGwbia6k86zMvVTSrSnAFVaN5CQfqqfmgkitVvugrfnmKMyhwcLO12zNB+qBTNT7oKRg4eeuFOAP7IW1JPcXCT5VcyK95yW9moQVNwqHarBQtKWOQxVxtZFkN8l1xud+FaqJMQIAvPcrvfctAD5u6w8XnM45hhAWee/nArjeOVcD4JxzGgqgPXPOueC9/yqAOZIWO+eYgPRWtMzz3h8TY/xJeZcieb+dT5LUK+nxUgbwHR0dE0nuI7n5SKvgRPpPi3rN+PjU+0k+TvKgpKNtzb2HVVyEF3uwStKgpOaidDcCyyRJVZ07FoDOOUg6x/jdntKWNJnkoKRVyZrv1QVYq9U+ana5MLGh6ZJykqvH2uMmknrE2tETChMLIVxhEeT8YQEmSXwfyU1J2bOaZG5A3Vh620Sl75JUI/nzpLhYb9VLmirrApxggFZIUm9v7zRJrZZTl44UVkabw0MIt5mWTpfUxNePe1IMQwFsKvrfAhTJJ0nu7+rqarbQUklKpSP9VSQ1Gq39JJ8MIVwpSdVq9ewUw1AAKwmhF81WDlcr4zyt+JRJsUfSc4l5VVKADWUjds4FABC1Fh5nxRj3e+8vIHkBAI0TPmfxt9t73xJjXJtlGRMhZeU4eG/ixR8h+WtJsRgMWTk/rgfJEGNMr39T8uIVhQSj936CpMsBLAVwDoAuADcA+DeAR733awF8DkATAL4FSToAGYBBAI865xaQXJxl2VQAN1UqlcskbQWw3DrJWEiwz6S0WdLnd+3alU4BvlS0BONlfyRvNydckvBplHSlpE0kA8m+omnaYlLeWhroNCUG+20jeH1CzB3hr9FCzNeN3x2JzR0WyMGDB48zLCK5DZKaSS6X1G8Lb9O/NCkJro12vtKef/ZI42ES/xYa41XJRj0AdHR0TAwh3Pq6Qao/hHDLG9pfSSdLWm0E9oYQriiJ3xczm2IuOBqQSYM1L5nBZMXG7dlnSL5qAlg9MDBw8nBTrfMlPVsMHGu12nvT5prkc9YJnj6KPqNIW2eahrakUpF0rqQ/GrBnS178xilX0VAn+XGxpC4DutIGSJA01fqGf0o6Lu3I6nVplr87Se6VNK0YlZB8yID9J4RwVWlYMOycMEuq3GZJdxQDcRuaN0g6XlI/yRc7OzuPKvclSWFwNMmXSA7YKK5B0s2SakVk6Orqaq43Bz/SEfCpRRtIslPSJdVq9UzrXdfVGW8UY5I/kBywOvASSZ222bZi8P6WPlHUsc8LJL1gTNaYp6Ve2ZA4xc+SgmONrXle0rxx/8hTxz6vTWY6ffb/3SQQ31l6dkjS1aO2s3H6wtRC8r40T4cQvhxC+EKScoOk+3t6eo4dk52NC9Cq5pD8bZ164AlJc9/WT2Ej2OdlkrZJ2p7n+YLxsrP/AfNfN3DWiBv0AAAAAElFTkSuQmCC';
 const NPC_SKILL_ATTR={
   'Acrobacia':'agi','Adestramento':'pre','Artes':'pre','Atletismo':'for','Atualidades':'int',
   'Ciências':'int','Crime':'agi','Diplomacia':'pre','Enganação':'pre','Fortitude':'vig',
   'Furtividade':'agi','Iniciativa':'agi','Intimidação':'pre','Intuição':'pre',
   'Investigação':'int','Luta':'for','Medicina':'int','Ocultismo':'int','Percepção':'pre',
   'Pilotagem':'agi','Pontaria':'agi','Profissão':'int','Reflexos':'agi','Religião':'pre',
   'Sobrevivência':'int','Tática':'int','Tecnologia':'int','Vontade':'pre'
 };
 const ARGUS_SKILL_ATTR={Acrobacia:'agi',Adestramento:'pre',Arcanismo:'mag',Artes:'pre','Artes Marciais':'for',Atletismo:'for',Atuação:'pre',Atualidades:'int',Crime:'agi',Fortitude:'vig',Furtividade:'agi',Iniciativa:'agi',Intimidação:'pre',Investigação:'int',Lábia:'pre',Medicina:'int',Percepção:'int',Pilotagem:'agi',Pontaria:'agi',Reflexos:'agi',Sobrevivência:'int',Teologia:'int',Vontade:'int'};
 const npcSkillsForSystem=()=>isArgus()?ARGUS_SKILLS:NPC_SKILLS;
 const npcSkillAttr=name=>(isArgus()?ARGUS_SKILL_ATTR:NPC_SKILL_ATTR)[name]||'int';
 const npcAttrLabel=k=>isArgus()?({agi:'VEL',pre:'CAR',int:'SAB',mag:'MAG',for:'FOR',vig:'VIG'}[k]||k.toUpperCase()):k.toUpperCase();
 const npcSkillDice=(row,attributes)=>{
   const attribute=npcSkillAttr(row.name);
   const value=num(attributes?.[attribute],0,6,1);
   return {attribute,value,count:value===0?2:value,keepLowest:value===0};
 };
 const currentNpcAttributes=()=>{
   const attributes={};
   THREAT_ATTRS.forEach(([key])=>{
     attributes[key]=num(mount.querySelector('[data-nex-threat-attr="'+key+'"]')?.value,0,6,1);
   });
   if(isArgus())attributes.mag=num(mount.querySelector('[data-nex-threat-attr="mag"]')?.value,0,99,1);
   return attributes;
 };
 const normalizeNpcSkills=raw=>{
   const seen=new Set();
   return (Array.isArray(raw)?raw:[]).slice(0,npcSkillsForSystem().length).map(row=>{
     const name=cut(row?.name||'',60);
     if(!npcSkillsForSystem().includes(name)||seen.has(name))return null;
     seen.add(name);
     return {name,bonus:num(row?.bonus,-99,99,5)};
   }).filter(Boolean);
 };
 const THREAT_TEXT=[['deslocamento','Deslocamento'],['presencaPerturbadora','Presença perturbadora'],['sentidos','Sentidos'],['resistencias','Resistências a dano'],['imunidades','Imunidades'],['vulnerabilidades','Vulnerabilidades'],['habilidades','Habilidades e características'],['enigma','Enigma de Medo'],['notas','Observações']];
 function normalizeThreat(x){
  const raw=x?.threatSheet&&typeof x.threatSheet==='object'?x.threatSheet:{};
  const attributes={};
  THREAT_ATTRS.forEach(([k])=>{attributes[k]=num(raw.attributes?.[k],0,6,1);});
  if(raw.attributes?.mag!=null)attributes.mag=num(raw.attributes.mag,0,99,1);
  const out={element:[...THREAT_ELEMENTS,...ARGUS_ELEMENTS,'Sem elemento'].includes(raw.element)?raw.element:'Sangue',attributes};
  THREAT_NUMERIC.forEach(([k])=>{out[k]=num(raw[k],0,99999,0);});
  THREAT_TESTS.forEach(([k])=>{out[k]=cut(raw[k]??'',90);});
  THREAT_TEXT.forEach(([k])=>{out[k]=cut(raw[k]||'',k==='habilidades'?4000:1200);});
  out.npcSkills=normalizeNpcSkills(raw.npcSkills);
  out.rituals=(Array.isArray(raw.rituals)?raw.rituals:[]).slice(0,80).map(r=>({
    name:cut(r?.name||'',100),element:cut(r?.element||'',40),circle:num(r?.circle,1,4,1),
    source:cut(r?.source||'',110),description:cut(r?.description||'',1300)
  })).filter(r=>r.name);
  out.actions=Array.isArray(raw.actions)?raw.actions.slice(0,12).map(a=>({
    name:cut(a?.name||'',90),action:cut(a?.action??'Padrão',60),
    kind:a?.kind==='ability'||a?.kind==='attack'?a.kind:(a?.damage||a?.secondaryDamage?'attack':'ability'),
    test:cut(a?.test||'',80),testSkill:npcSkillsForSystem().includes(a?.testSkill)?a.testSkill:isArgus()&&a?.testSkill==='Luta'?'Artes Marciais':isArgus()&&a?.testSkill==='Ocultismo'?'Arcanismo':'',effectDice:cut(a?.effectDice||'',80),effectKind:['Cura de PV','Dano','Bônus','Recuperar MANA','Outro'].includes(a?.effectKind)?a.effectKind:'Outro',damage:cut(a?.damage||'',80),secondaryDamage:cut(a?.secondaryDamage||'',80),secondaryType:cut(a?.secondaryType||'Normal',40),
    subtitle:cut(a?.subtitle||'',90),critical:cut(a?.critical??'20',8),damageType:cut(a?.damageType||'Corte',40),
    range:cut(a?.range||'',70),effect:cut(a?.effect||'',1000)
  })).filter(a=>a.name):[];
  return out;
 }
 const valid=x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.id==='string'&&/^[\w-]{3,100}$/.test(x.id)&&Object.hasOwn(LABEL,x.type)&&typeof x.name==='string'&&x.name.trim().length>0;
 const allyTypes=['Humano','Animal','Drone','Paranormal','Outro'],droneTypes=['Médico','Hacker','Utilitário','Atirador','Inteligente','Protetor','Espião'],allyEffects=['manual','roll','damage','pv','pe','san','allyPv','defense','skill'];
 const normalizeAlly=(a={})=>{a=a||{};const type=allyTypes.includes(a.type)?a.type:'Humano',b=a.ability||{},maxPv=a.maxPv==null||a.maxPv===''?null:num(a.maxPv,0,9999,0),seen=new Set();return {type,maxPv,pv:a.pv==null||a.pv===''?maxPv:num(a.pv,0,maxPv??9999,0),attributes:Object.fromEntries(['agi','for','int','pre','vig'].map(k=>[k,num(a.attributes?.[k],0,4,1)])),skills:(Array.isArray(a.skills)?a.skills:[]).filter(s=>NPC_SKILLS.includes(s?.name)&&!seen.has(s.name)&&seen.add(s.name)).slice(0,3).map(s=>({name:s.name,bonus:num(s.bonus,-99,99,0)})),benefits:cut(a.benefits,2000),ability:{name:cut(b.name,80),effect:allyEffects.includes(b.effect)?b.effect:'manual',value:cut(b.value,30),skill:NPC_SKILLS.includes(b.skill)?b.skill:'',cost:num(b.cost,0,99,0)},droneProfile:type==='Drone'?{type:droneTypes.includes(a.droneProfile?.type)?a.droneProfile.type:'',status:['Funcional','Danificado','Destruído'].includes(a.droneProfile?.status)?a.droneProfile.status:'Funcional',utilitySkill:NPC_SKILLS.includes(a.droneProfile?.utilitySkill)&&!['Fortitude','Luta','Pontaria','Reflexos','Vontade'].includes(a.droneProfile.utilitySkill)?a.droneProfile.utilitySkill:'',mods:[...new Set((Array.isArray(a.droneProfile?.mods)?a.droneProfile.mods:[]).filter(v=>typeof v==='string'&&(['Cirurgião','Codificador','Eficiente','Fuzilador','Genial','Guardião','Observador'].includes(v)||droneTypes.some(t=>v==='Versátil: '+t))))].slice(0,7)}:undefined};};
 const ARGUS_ITEM_CATEGORIES=['Armas','Munições e acessórios','Armaduras e escudos','Equipamentos','Poções','Itens mágicos','Relíquias','Materiais'];
 const ARGUS_CLASSES=['Paladino','Bárbaro','Clérigo','Exorcista','Bardo','Druida','Inventor','Feiticeiro','Monge','Assassino','Patrulheiro'];
 const ARGUS_ATTRIBUTES=[['mag','MAG'],['pre','CAR'],['vig','VIG'],['int','SAB'],['agi','VEL'],['for','FOR']];
 const ARGUS_HB_FIELDS=['category','quantity','compatibleWeapon','propertyName','propertyEffect','className','kind','size','element','level','levelMax','grade','cost','maintenance','activation','range','duration','test','resistance','damage','damageType','secondaryDamage','secondaryType','weaponClass','attackSkill','critical','space','price','protectionType','protectionClass','defense','pv','mana','movement','immunities','weaknesses','attacks','ability','requirements','basePv','baseMana','pvPerLevel','manaPerLevel','spellSlots','skillsText','traits'];
 function normalizeArgusData(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return undefined;
  const out=Object.fromEntries(ARGUS_HB_FIELDS.filter(k=>raw[k]!=null).map(k=>[k,cut(raw[k],['attacks','traits','skillsText'].includes(k)?4000:650)]));
  if(raw.attributes)out.attributes=Object.fromEntries(ARGUS_ATTRIBUTES.map(([k])=>[k,num(raw.attributes[k],0,99,1)]));
  if(Array.isArray(raw.skills))out.skills=raw.skills.filter(x=>ARGUS_SKILLS.includes(x?.name)).slice(0,3).map(x=>({name:x.name,bonus:num(x.bonus,0,7,0)}));
  return out;
 }
 const normalize=x=>({
   ...(x.argusData?{argusData:normalizeArgusData(x.argusData)}:{}),
   id:x.id,type:x.type,name:cut(x.name,90),description:cut(x.description,['origem','poder_paranormal','poder_geral','poder','habilidade','intencao'].includes(x.type)?4000:2000),ally:x.type==='aliado'?normalizeAlly(x.ally):undefined,nativeFields:Object.fromEntries(Object.entries(x.nativeFields&&typeof x.nativeFields==='object'?x.nativeFields:{}).filter(([k])=>['kind','cost','requirement','rank','dor','vida','defesa','acoes','teste','pool','objective','activations','skills','notes'].includes(k)).map(([k,v])=>[k,cut(v,4000)])),
   originShareId:cut(x.originShareId||'',100),originItemId:cut(x.originItemId||'',100),originalCreatorUid:cut(x.originalCreatorUid||'',150),
   intention:x.type==='intencao'?{trigger:cut(x.intention?.trigger,500),count:num(x.intention?.count,1,99,1),duration:cut(x.intention?.duration,150),sustain:num(x.intention?.sustain,0,99,0)}:undefined,
   requirements:cut(x.requirements,650),minNex:num(x.minNex,0,99,5),
   className:['Livre','Geral','Combatente','Especialista','Ocultista'].includes(x.className)?(x.className==='Livre'&&['poder_geral','poder','habilidade'].includes(x.type)?'Geral':x.className):(['poder_geral','poder','habilidade'].includes(x.type)?'Geral':'Livre'),
   ritualType:['Dano','Suporte','Cura'].includes(x.ritualType)?x.ritualType:(x.ritualDice||x.discenteDice||x.verdadeiroDice?'Dano':'Suporte'),
   discenteCircle:num(x.discenteCircle,1,4,Math.min(4,num(x.circle,1,4,1)+1)),
   verdadeiroCircle:num(x.verdadeiroCircle,1,4,Math.min(4,num(x.circle,1,4,1)+2)),
   circle:num(x.circle,1,4,1),element:['Conhecimento','Energia','Morte','Sangue','Medo','Personalizado',...ARGUS_ELEMENTS].includes(x.element)?x.element:'Conhecimento',
   execution:['Padrão','Movimento','Completa','Reação','Livre'].includes(x.execution)?x.execution:'Padrão',
   range:['Pessoal','Toque','Curto','Médio','Longo','Extremo','Ilimitado'].includes(x.range)?x.range:'Pessoal',
   area:cut(x.area,150),target:cut(x.target,150),duration:cut(x.duration,150),
   effect:cut(x.effect,700),resistance:cut(x.resistance,150),
   ritualDice:cut(x.ritualDice,120),discenteDice:cut(x.discenteDice,120),verdadeiroDice:cut(x.verdadeiroDice,120),
   image:typeof x.image==='string' && (/^https:\/\//i.test(x.image)||/^data:image\/(?:png|jpeg|webp);base64,/i.test(x.image)||(isThreatType(x.type)&&/^\.\/assets\/ameacas\/[a-z0-9/_-]+\.webp(?:\?[a-z0-9=_-]+)?$/i.test(x.image)))?x.image.slice(0,650000):'',
   cost:num(x.cost,0,99,0),vd:num(x.vd,0,9999,0),
   threatSheet:isThreatType(x.type)?normalizeThreat(x):undefined,
   size:['Minúsculo','Pequeno','Médio','Grande','Enorme','Colossal'].includes(x.size)?x.size:'Médio',
   creatureType:cut(x.creatureType||'Criatura',70),
   category:cut(x.category||'Geral',70),
   paranormalActivation:cut(x.paranormalActivation||'',120),
   paranormalEffect:cut(x.paranormalEffect||'',220),
   cursedAmmoType:cut(x.cursedAmmoType||'Balas curtas',80),
   cursedAmmoBonus:cut(x.cursedAmmoBonus||'',60),
   cursedAccessoryType:cut(x.cursedAccessoryType||'Anel',80),
   cursedAccessoryBenefit:cut(x.cursedAccessoryBenefit||'',100),
   cursedArtifactRequirement:cut(x.cursedArtifactRequirement||'',120),
    cursedKind:CURSED_KINDS.includes(x.cursedKind)?x.cursedKind:'Itens Paranormais',
   curseTarget:cut(x.curseTarget||'Armas',50),
   improvementTarget:IMPROVEMENT_TARGETS.includes(x.improvementTarget)?x.improvementTarget:'Armas',
   bonusType:BONUS_TYPES.some(([id])=>id===x.bonusType)?x.bonusType:'ataque',
   bonusValue:Number.isFinite(Number(x.bonusValue))?Math.max(0,Math.min(10,Number(x.bonusValue))):0,
   bonusSkill:cut(x.bonusSkill||'',60),
   improvementBonuses:x.type==='melhoria'?parseImprovementBonuses(x.improvementBonuses,x.bonusType,x.bonusValue,x.bonusSkill):[],
   effectBonusType:EFFECT_TYPES.some(([k])=>k===x.effectBonusType)?x.effectBonusType:'',
   effectBonusValue:Number.isFinite(Number(x.effectBonusValue))?Math.max(-999,Math.min(999,Number(x.effectBonusValue))):0,
   effectBonuses:parseEffects(x.effectBonuses,x.effectBonusType,x.effectBonusValue,x.effectBonusSkill),
   accessoryBonus:num(x.accessoryBonus,0,10,0),
   accessorySkill:cut(x.accessorySkill||'',60),
   containedRitual:x.type==='item'?window.D20XContainedRitual?.normalize(x.containedRitual)||null:null,
   itemTier:['0','I','II','III','IV'].includes(String(x.itemTier||''))?String(x.itemTier):'0',
   itemSpaces:num(x.itemSpaces,0,100,1),
   protectionDefense:num(x.protectionDefense,0,100,1),
   weaponProficiency:cut(x.weaponProficiency||'Armas Simples',70),
   weaponKind:cut(x.weaponKind||'Corpo a Corpo',70),
   weaponWield:cut(x.weaponWield||'Uma Mão',50),
   weaponDamage:cut(x.weaponDamage||'',90),
   weaponSecondary:cut(x.weaponSecondary||'',90),
   weaponSecondaryType:cut(x.weaponSecondaryType||'Normal',40),
   weaponCritical:cut(x.weaponCritical||'20',16),
   weaponMultiplier:cut(x.weaponMultiplier||'2',10),
   weaponDamageType:cut(x.weaponDamageType||'Corte',60),
   weaponRange:cut(x.weaponRange||'—',60),
   weaponQuantity:num(x.weaponQuantity,1,9999,1),
   itemTag:['Acessórios','Explosivos','Itens Operacionais','Suporte'].includes(x.itemTag)?x.itemTag:'Acessórios',
   cursedExplosiveDamage:cut(x.cursedExplosiveDamage||'',90),
   cursedExplosiveSecondary:cut(x.cursedExplosiveSecondary||'',90),
   cursedExplosiveSecondaryType:['Normal','Sangue','Morte','Energia','Conhecimento','Medo'].includes(x.cursedExplosiveSecondaryType)?x.cursedExplosiveSecondaryType:'Normal',
   cursedExplosiveMultiplier:cut(x.cursedExplosiveMultiplier||'2',10),
   cursedExplosiveRange:cut(x.cursedExplosiveRange||'',60),
   supportEffectName:cut(x.supportEffectName||'',80),
   supportRange:cut(x.supportRange||'',60),
   supportArea:cut(x.supportArea||'',80),
   supportTarget:cut(x.supportTarget||'',80),
   supportResistance:cut(x.supportResistance||'',80),
   supportDuration:cut(x.supportDuration||'',60),
   supportRoll:cut(x.supportRoll||'',60),
   supportUnit:cut(x.supportUnit||'',30),
   customImprovements:x.type==='item'&&Array.isArray(x.customImprovements)?[...new Set(x.customImprovements.filter(v=>typeof v==='string').map(v=>cut(v,80)).filter(Boolean))].slice(0,30):[],
   skills:x.type==='origem'&&Array.isArray(x.skills)?[...new Set(x.skills.filter(v=>typeof v==='string').map(v=>cut(v,60)))].slice(0,2):[],
   trailAbilities:x.type==='trilha'?TRAIL_NEX.map((n,i)=>{
     const list=Array.isArray(x.trailAbilities)?x.trailAbilities:[];
     const saved=list.find(item=>item&&Number(item.nex)===n)||list[i]||{};
     return {nex:n,name:cut(saved.name,90),description:cut(saved.description,3600),bonusType:'',bonusValue:0,bonuses:parseEffects(saved.bonuses,saved.bonusType,saved.bonusValue,saved.bonusSkill)};
   }):[]
 });
 const deletedKey=(system=librarySystem)=>libraryKey(system)+'_deleted_ids_v1';
 function readDeletedIds(system=librarySystem){
  try{const entries=JSON.parse(localStorage.getItem(deletedKey(system))||'[]');return new Set(Array.isArray(entries)?entries.filter(x=>typeof x==='string'&&/^[\w-]{3,100}$/.test(x)).slice(-2000):[]);}
  catch{return new Set();}
 }
 function markDeletedId(id,system=librarySystem){
  const deleted=readDeletedIds(system);deleted.add(id);
  const data=JSON.stringify([...deleted].slice(-2000));localStorage.setItem(deletedKey(system),data);
  if(localStorage.getItem(deletedKey(system))!==data)throw Error('Exclusão não confirmada');
 }
 function read(system=librarySystem){
   try{const list=JSON.parse(localStorage.getItem(libraryKey(system))||'[]'),deleted=readDeletedIds(system);return Array.isArray(list)?list.filter(valid).filter(x=>!deleted.has(x.id)).map(normalize):[];}
   catch(error){console.warn('NEX: falha ao ler homebrews',error);return [];}
 }
 function write(items,system=librarySystem){
   if(!Array.isArray(items)||items.length>300||!items.every(valid))throw Error('Biblioteca inválida');
   const deleted=readDeletedIds(system);
   const value=JSON.stringify(items.filter(x=>!deleted.has(x.id)).map(normalize));
   localStorage.setItem(libraryKey(system),value);
   if(localStorage.getItem(libraryKey(system))!==value)throw Error('Gravação não confirmada');
 }
 const mount=$('nex51AdvancedMount'),sheet=$('nex51SheetMount');
 if(!mount||!sheet)return;

 const threatStyle=document.createElement('style');
 threatStyle.id='nex-homebrew-threat-sheet-style';
 threatStyle.textContent=`
  .nex-hb-threat-editor{display:block;max-width:100%;grid-column:1/-1}
  .nex-hb-threat-editor .nex-hb-threat-inline-section[hidden],.nex-hb-threat-heading-info label[hidden],.nex-hb-threat-heading-badges label[hidden]{display:none!important}
  .nex-hb-threat-editor[hidden]{display:none}
  .nex-hb-threat-editor fieldset{border:1px solid #4a3338;border-radius:8px;margin:10px 0;padding:12px;min-width:0;background:rgba(20,13,16,.42)}
  .nex-hb-threat-editor legend{padding:0 7px;color:#efc0c3;font-weight:700;letter-spacing:.03em}
  .nex-hb-threat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
  .nex-hb-threat-grid label{display:flex;flex-direction:column;gap:4px;min-width:0;color:#d6c9cb}
  .nex-hb-threat-grid input,.nex-hb-threat-grid textarea,.nex-hb-threat-grid select{min-width:0;width:100%;box-sizing:border-box}
  #nexHbThreatActions>fieldset{margin-top:12px}
  .nex-hb-threat-sheet{border:1px solid #9a424c;border-radius:10px;overflow:hidden;background:#140f12;margin:10px 0 14px;padding:0 13px 12px}
  .nex-hb-threat-sheet-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:0 -13px 11px;padding:13px;background:#47191f;color:#fff}
  .nex-hb-threat-sheet-head strong{font-size:18px}
  .nex-hb-threat-sheet h4{margin:12px 0 6px;color:#f4a9b1;font-size:11px;letter-spacing:.08em}
  .nex-hb-threat-sheet p{white-space:normal;overflow-wrap:anywhere;line-height:1.5}
  .nex-hb-threat-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px}
  .nex-hb-threat-stat{border:1px solid #54373c;background:#23191d;border-radius:5px;padding:8px;display:flex;flex-direction:column;gap:4px}
  .nex-hb-threat-stat small{font-size:10px;color:#d0afb4}
  .nex-hb-threat-stat strong{font-size:17px}
  .nex-hb-threat-action{padding:10px;margin:7px 0;border:1px solid #594045;border-radius:5px;background:#22171a}

  [data-threat-editor-panel][hidden],[data-threat-preview-panel][hidden]{display:none!important}
  .nex-hb-threat-nav,.nex-hb-threat-tabs{display:flex;gap:4px;align-items:center;justify-content:center;border-bottom:1px solid #62404b;margin:8px 0 16px;grid-column:1/-1}
  .nex-hb-threat-nav button,.nex-hb-threat-tabs button{border:0;border-bottom:2px solid transparent;padding:12px 14px;background:transparent;color:#c1acb7;font-size:12px;cursor:pointer}
  .nex-hb-threat-nav button[aria-selected="true"],.nex-hb-threat-tabs button[aria-selected="true"]{color:#fff;border-bottom-color:#e43c54}
  .nex-hb-threat-editor [data-threat-editor-panel]{grid-column:1/-1;min-width:0}
  .nex-hb-threat-preview{width:130px;height:130px;object-fit:cover;display:block;margin:8px 0;border:1px solid #9c4b5a;border-radius:8px}
  .nex-hb-threat-preview[hidden]{display:none}
  .nex-hb-threat-sheet{padding:0;border-color:#71404c}
  .nex-hb-threat-sheet-head{margin:0;min-height:132px;justify-content:flex-start;background:linear-gradient(100deg,#261219,#140b0e);gap:17px}
  .nex-hb-threat-avatar{width:115px;height:115px;object-fit:cover;border:1px solid #824858;border-radius:7px;flex-shrink:0}
  .nex-hb-threat-sheet-head h2{margin:5px 0;font-size:22px;color:white}
  .nex-hb-threat-sheet-head p{margin:2px 0;color:#ddc4ca}
  .nex-hb-threat-sheet-head span{display:inline-block;margin-top:5px;padding:4px 8px;border:1px solid #a04c5b;border-radius:4px;font-size:12px}
  .nex-hb-threat-pv{background:#a52539;text-align:center;color:#fff;font-weight:800;font-size:16px;padding:10px;margin:14px 14px 0;border-radius:5px}
  .nex-hb-threat-tabs{margin:0;padding-top:10px}
  .nex-hb-threat-panel{padding:16px 18px 26px}
  .nex-hb-threat-attribute-bar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;text-align:center;margin-bottom:20px}
  .nex-hb-threat-attribute-bar .nex-hb-threat-stat{border:0;background:transparent}
  .nex-hb-threat-attribute-bar strong{font-size:24px}
  .nex-hb-threat-main-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-bottom:18px}
  .nex-hb-threat-skill-line{display:flex;align-items:center;justify-content:space-between;border:1px solid #47313d;border-radius:5px;padding:9px 12px;margin:5px 0;font-size:13px}
  .nex-hb-threat-info{margin:14px 0}
  .nex-hb-threat-info h4{font-size:14px;letter-spacing:0;color:#fff}
  .nex-hb-threat-info p{font-size:13px;margin:5px 0}
  @media(max-width:500px){.nex-hb-threat-main-stats{grid-template-columns:1fr}.nex-hb-threat-avatar{width:84px;height:84px}.nex-hb-threat-sheet-head h2{font-size:18px}.nex-hb-threat-attribute-bar strong{font-size:19px}}

  /* Edição diretamente sobre o desenho da ficha, sem os fieldsets do formulário. */
  #nex52Editor.nex-hb-editing-threat{width:100%;max-width:100%;background:#141014;border-color:#613440}
  .nex-hb-editing-threat #nex51Form{display:flex;flex-direction:column;gap:0}
  .nex-hb-editing-threat #nex52ThreatFields{width:100%;padding:0;margin:0;max-width:none;background:#120f13;border:1px solid #61313c;border-radius:8px;overflow:hidden}
  .nex-hb-editing-threat #nex52ThreatFields input,.nex-hb-editing-threat #nex52ThreatFields select,.nex-hb-editing-threat #nex52ThreatFields textarea{background:transparent;color:#fff;border:1px solid transparent;border-radius:5px;outline:none;font:inherit;box-shadow:none}
  .nex-hb-editing-threat #nex52ThreatFields input:hover,.nex-hb-editing-threat #nex52ThreatFields select:hover,.nex-hb-editing-threat #nex52ThreatFields textarea:hover{border-color:#6b3f4c;background:#ffffff08}
  .nex-hb-editing-threat #nex52ThreatFields input:focus,.nex-hb-editing-threat #nex52ThreatFields select:focus,.nex-hb-editing-threat #nex52ThreatFields textarea:focus{border-color:#d74b64;background:#24191e}
  .nex-hb-threat-edit-header{display:flex;gap:20px;min-height:168px;padding:22px;background:linear-gradient(100deg,#210e15,#351219 52%,#180c12)}
  .nex-hb-threat-photo{display:flex;position:relative;flex:0 0 145px;height:145px;border:1px solid #884656;border-radius:9px;overflow:hidden;align-items:center;justify-content:center;background:linear-gradient(135deg,#371920,#160f15)}
  .nex-hb-threat-photo img{display:block;width:100%;height:100%;object-fit:cover}
  .nex-hb-threat-photo img[hidden]{display:none}
  .nex-hb-threat-photo .nex-hb-threat-upload{position:absolute;inset:0;display:grid;place-items:center;background:#08060982;color:white;text-align:center;cursor:pointer;font-size:12px;opacity:0;transition:opacity .12s}
  .nex-hb-threat-photo:hover .nex-hb-threat-upload,.nex-hb-threat-photo:focus-within .nex-hb-threat-upload{opacity:1}
  .nex-hb-threat-photo:has(img[hidden]) .nex-hb-threat-upload{opacity:1}
  .nex-hb-threat-upload input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
  .nex-hb-threat-photo #nexHbThreatRemovePhoto{position:absolute;bottom:3px;right:3px;font-size:10px;padding:4px;background:#591c29}
  .nex-hb-threat-heading-fields{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;justify-content:center}
  .nex-hb-threat-overline{font-size:10px;letter-spacing:.16em;color:#e4a6b5;font-weight:700}
  .nex-hb-threat-heading-fields #nex53NameField{display:block;margin:0}
  .nex-hb-threat-heading-fields #nex53NameField>input{font-size:25px;font-weight:800;line-height:1.2;padding:6px 0;width:100%;height:auto;border:0;border-bottom:1px dashed #5e3a44;border-radius:0}
  .nex-hb-threat-heading-fields #nex53NameField{font-size:0}
  .nex-hb-threat-heading-info,.nex-hb-threat-heading-badges{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .nex-hb-threat-heading-info label,.nex-hb-threat-heading-badges label{display:flex;gap:5px;align-items:center;font-size:10px;color:#dabac2}
  .nex-hb-threat-heading-info select,.nex-hb-threat-heading-badges select,.nex-hb-threat-heading-badges input{width:auto;max-width:185px;padding:5px!important;font-size:12px!important;min-height:29px}
  .nex-hb-threat-heading-badges label{border:1px solid #8e3e51;border-radius:5px;padding:0 5px}
  .nex-hb-threat-heading-badges input{width:70px!important}
  .nex-hb-threat-vital-editor{margin:18px 18px 8px;background:#ae253c;border-radius:6px;text-align:center;padding:5px}
  .nex-hb-threat-vital-editor label{display:inline-flex!important;align-items:center;justify-content:center;color:#fff;font-size:17px;font-weight:800;gap:6px}
  .nex-hb-threat-vital-editor input{width:90px!important;text-align:right;font-weight:800;font-size:17px;border:0!important;background:transparent!important;padding:5px 0!important}
  .nex-hb-threat-edit-attributes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;text-align:center;padding:25px 18px}
  .nex-hb-threat-edit-attributes label{display:flex;flex-direction:column;align-items:center;font-size:12px;color:#cbb3be}
  .nex-hb-threat-edit-attributes input{text-align:center;font-size:28px!important;font-weight:800!important;max-width:90px;padding:4px!important}
  .nex-hb-threat-edit-major{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:0 18px 8px}
  .nex-hb-threat-edit-major label{display:flex;flex-direction:column;border:1px solid #503441;border-radius:7px;padding:9px 12px;color:#bfa2ad;font-size:11px}
  .nex-hb-threat-edit-major input{font-weight:800!important;font-size:17px!important;width:100%;padding:4px 0!important}
  .nex-hb-threat-inline-section{padding:12px 18px;margin:0}
  .nex-hb-threat-inline-section h4{margin:0 0 9px;font-size:16px;font-weight:700;color:#fff}
  .nex-hb-threat-inline-section textarea{display:block;width:100%;min-height:38px;resize:vertical;padding:9px!important;border:1px solid #443039!important;font-size:13px!important}
  .nex-hb-threat-edit-line{display:flex!important;align-items:center;justify-content:space-between;gap:9px;margin:5px 0;padding:5px 12px;border:1px solid #433039;border-radius:5px;font-size:13px}
  .nex-hb-threat-edit-line input{width:min(210px,55%)!important;text-align:right;font-size:13px!important;padding:5px!important}
  .nex-hb-threat-status-edit,.nex-hb-threat-combat-edit,.nex-hb-threat-description-edit{padding-bottom:20px}
  .nex-hb-editing-threat #nex55DescriptionField{margin:0!important;width:100%;display:block}
  .nex-hb-editing-threat #nex55DescriptionField textarea{width:100%;min-height:115px;border:1px solid #443039}
  .nex-hb-threat-combat-edit #nexHbThreatActions>fieldset{border:1px solid #553240;border-radius:7px;padding:12px;background:#1a1117}
  .nex-hb-threat-combat-edit #nexHbThreatActions .nex-hb-threat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}

  .nex-hb-threat-action-editor{border:1px solid #553240;border-radius:6px;margin:9px 0;background:#21161c;overflow:hidden}
  .nex-hb-threat-action-summary{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:6px 9px;min-height:45px}
  .nex-hb-threat-action-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:1;min-width:0;border:0!important;background:transparent!important;text-align:left;color:#f7edf0;cursor:pointer;padding:7px 4px;font-size:13px}
  .nex-hb-threat-action-toggle strong{overflow-wrap:anywhere}
  .nex-hb-threat-action-toggle span{font-size:17px;color:#ed627b}
  .nex-hb-threat-action-controls{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
  .nex-hb-threat-action-controls .btn{font-size:12px;padding:6px 10px}
  .nex-hb-threat-action-fields{padding:8px 12px 12px;border-top:1px solid #533640}
  .nex-hb-threat-action-fields .nex-hb-threat-action-controls{justify-content:flex-end;margin-top:12px}
  #homebrewScreen .nex52-form #nexHbThreatActions .nex-hb-threat-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
  @media(max-width:510px){#homebrewScreen .nex52-form #nexHbThreatActions .nex-hb-threat-grid{grid-template-columns:1fr!important}.nex-hb-threat-action-summary{flex-wrap:wrap}.nex-hb-threat-action-controls .btn{padding:5px 8px}}

  @media(max-width:610px){.nex-hb-threat-edit-header{padding:12px;gap:11px}.nex-hb-threat-photo{flex-basis:90px;height:100px}.nex-hb-threat-heading-fields #nex53NameField>input{font-size:19px}.nex-hb-threat-heading-info label,.nex-hb-threat-heading-badges label{font-size:9px}.nex-hb-threat-edit-major{grid-template-columns:1fr}.nex-hb-threat-edit-attributes input{font-size:21px!important}}

  /* NPC: esconder somente campos exclusivos das ameaças, incluindo em telas pequenas. */
  #homebrewScreen .nex52-form #nex52ThreatFields[data-nex-npc="true"] :is(.nex-hb-threat-heading-info,.nex-hb-threat-heading-badges) label[hidden],
  #homebrewScreen .nex52-form #nex52ThreatFields[data-nex-npc="true"] .nex-hb-threat-inline-section[hidden]{display:none!important}

  /* Sobrepõe o grid genérico de 3 colunas do editor Homebrew. */
  #homebrewScreen .nex52-form #nex52ThreatFields.nex-hb-threat-editor{display:block!important;width:100%!important;max-width:none!important;grid-template-columns:none!important;grid-column:1/-1!important;gap:0!important;overflow:hidden!important}
  #homebrewScreen .nex52-form #nex52ThreatFields[hidden]{display:none!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-header{display:flex!important;flex-direction:row!important;align-items:center!important;min-width:0!important;width:100%!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-heading-fields{display:flex!important;flex:1 1 0!important;min-width:0!important;width:auto!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-photo{flex:0 0 145px!important;width:145px!important;max-width:145px!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor{display:block!important;position:static!important;grid-column:auto!important;width:auto!important;height:auto!important;min-height:0!important;margin:16px 18px 8px!important;padding:7px!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor label{display:flex!important;flex-direction:row!important;justify-content:center!important;align-items:center!important;width:100%!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-nav{display:flex!important;width:100%!important;grid-column:auto!important}
  #homebrewScreen .nex52-form #nex52ThreatFields [data-threat-editor-panel]{display:block!important;width:100%!important;min-width:0!important}
  #homebrewScreen .nex52-form #nex52ThreatFields [data-threat-editor-panel][hidden]{display:none!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-line{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(135px,210px)!important;align-items:center!important;gap:12px!important;min-height:45px!important;padding:6px 12px!important;width:100%!important;flex-direction:row!important;text-align:left!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-line span{justify-self:start!important;text-align:left!important;font-size:13px!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-line input{justify-self:end!important;display:block!important;width:100%!important;min-width:0!important;max-width:210px!important;padding:5px 6px!important;text-align:right!important;font-size:13px!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-attributes{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-heading-info label,#homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-heading-badges label{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important;min-width:0!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-heading-info select,#homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-heading-badges select{flex:1 1 auto!important;width:auto!important;min-width:0!important}
  @media(max-width:610px){
    #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-photo{flex:0 0 90px!important;width:90px!important;max-width:90px!important;height:100px!important}
    #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major{grid-template-columns:1fr!important}
    #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-line{grid-template-columns:minmax(0,1fr) minmax(110px,48%)!important}
  }





  .nex-hb-threat-editor #nexHbNpcSkillsSection[hidden]{display:none!important}
  /* Perícias NPC: cabeçalho único, linhas compactas, dados automáticos em destaque. */
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skills-head,
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row{
    display:grid!important;grid-template-columns:minmax(0,1fr) 82px 88px 72px!important;
    gap:9px!important;align-items:center!important;box-sizing:border-box!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skills-head{
    padding:0 0 7px!important;margin:8px 0 0!important;border-bottom:1px solid #54333e;
    color:#c7b0bb;font-weight:650;font-size:11px;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row{
    padding:8px 0!important;margin:0!important;min-height:49px!important;
    border-bottom:1px solid #39262e;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row select,
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row input{
    display:block!important;width:100%!important;min-width:0!important;min-height:36px!important;
    box-sizing:border-box!important;padding:7px 10px!important;margin:0!important;
    background:#171016!important;border:1px solid #62404d!important;
    border-radius:6px!important;color:#f9edf3!important;font-size:12px!important;line-height:20px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row input{text-align:center!important}
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-dice-auto{
    display:flex!important;align-items:center!important;justify-content:center!important;
    margin:0!important;padding:0 4px!important;min-height:36px!important;
    background:#311a24!important;border:1px solid #75414f!important;border-radius:6px!important;
    color:#fff!important;font-size:13px!important;font-weight:750!important;
    font-variant-numeric:tabular-nums!important;white-space:nowrap!important;cursor:help;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row button{
    display:flex!important;justify-content:center!important;align-items:center!important;
    width:100%!important;min-width:0!important;min-height:36px!important;
    padding:6px!important;margin:0!important;font-size:11px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skills-hint,
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skills-empty{font-size:12px;color:#baa9b2}
  @media(max-width:560px){
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skills-head,
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row{
      grid-template-columns:minmax(0,1fr) 62px 60px 56px!important;gap:5px!important;
    }
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row button{font-size:10px!important;padding:4px!important}
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-row select{padding:5px!important}
  }
  /* Perícias de NPC: editor compacto, sem espaços excessivos. */
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline{
    display:grid!important;grid-template-columns:minmax(0,220px) 118px 53px!important;
    width:min(100%,405px)!important;max-width:405px!important;
    gap:5px!important;align-items:center!important;
    min-height:32px!important;padding:3px 0!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline select{
    min-height:28px!important;height:28px!important;padding:3px 7px!important;
    font-size:11px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline button[data-npc-skill-remove]{
    min-height:28px!important;height:28px!important;padding:3px!important;
    font-size:10px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-dice-formula{
    display:flex!important;align-items:center!important;gap:2px!important;
    min-height:28px!important;white-space:nowrap!important;color:#fff!important;
    font-size:11px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline .nex-hb-npc-dice-auto{
    background:none!important;border:0!important;padding:0!important;min-height:0!important;
    font-size:11px!important;cursor:default!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-bonus-sign{font-weight:800;font-size:11px}
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline input[data-npc-skill-bonus]{
    width:31px!important;min-width:31px!important;height:27px!important;min-height:27px!important;
    padding:2px!important;font-size:11px!important;
  }
  #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-dice-formula .nex-hb-npc-d20-image{
    width:15px!important;height:17px!important;display:block!important;object-fit:contain!important;
  }
  @media(max-width:560px){
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline{
      grid-template-columns:minmax(0,1fr) 111px 49px!important;gap:4px!important;width:100%!important;
    }
    #homebrewScreen #nexHbNpcSkillsSection .nex-hb-npc-skill-inline input[data-npc-skill-bonus]{
      width:29px!important;min-width:29px!important;
    }
  }
  #homebrewScreen .nex-hb-npc-test-preview{display:block;padding:4px 0;color:#e2a9b6;font-size:11px}
  #homebrewScreen .nex-hb-npc-attack-sheet{padding:12px 14px!important;background:#20161b!important}
  #homebrewScreen .nex-hb-npc-attack-title{font-size:13px;font-weight:800;letter-spacing:.035em;color:#f9e8ed}
  #homebrewScreen .nex-hb-npc-attack-subtitle{margin:4px 0 7px;padding-left:12px;font-size:12px;color:#e4cbd3}
  #homebrewScreen .nex-hb-npc-attack-stats{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:12px;padding-left:12px;color:#fff}
  #homebrewScreen .nex-hb-npc-inline-roll{display:inline-flex!important;align-items:center!important;gap:5px!important;border:0!important;border-radius:4px!important;padding:3px 5px!important;background:transparent!important;color:#f4e7eb!important;cursor:pointer!important;font-size:12px!important}
  #homebrewScreen .nex-hb-npc-inline-roll:hover{background:#522836!important}
  #homebrewScreen .nex-hb-npc-inline-roll img{width:15px;height:17px;object-fit:contain}
  #homebrewScreen .nex-hb-npc-attack-critical,#homebrewScreen .nex-hb-npc-attack-divider{font-size:12px;color:#e1ced4}
    #homebrewScreen .nex-hb-npc-ability-description{margin:9px 0 4px!important;font-size:12px!important;line-height:1.6!important;white-space:normal!important}
  #homebrewScreen .nex-hb-npc-attack-description{padding:10px 14px!important;border-top:0!important;color:#eee1e6!important}
  #homebrewScreen .nex-hb-npc-attack-description strong{display:block;font-size:12px;margin-bottom:6px;color:#f6ccd5}
  #homebrewScreen .nex-hb-npc-attack-description p{margin:0!important;font-size:12px;white-space:normal;line-height:1.6}
  #homebrewScreen .nex-hb-npc-attack-editor .nex-hb-threat-action-summary{align-items:flex-start}
  #homebrewScreen .nex-hb-npc-attack-summary{display:flex;flex-direction:column;gap:4px;align-items:flex-start;min-width:0;padding:3px 0}
  #homebrewScreen .nex-hb-npc-attack-summary strong{color:#f6e6e9;font-size:12px;letter-spacing:.025em}
  #homebrewScreen .nex-hb-npc-attack-summary span{color:#e0d4d6;font-size:12px;font-weight:650}
  #homebrewScreen .nex-hb-npc-attack-summary small{color:#c6b9be;font-size:11px;white-space:normal;line-height:1.5}
    #homebrewScreen .nex-hb-threat-ritual-picker{border:1px solid #70404b;border-radius:8px;margin:8px 0 14px;padding:10px;background:#21151b}
  #homebrewScreen .nex-hb-threat-ritual-picker[hidden]{display:none!important}
  #homebrewScreen .nex-hb-threat-ritual-search{display:flex;gap:8px;align-items:end;justify-content:space-between}
  #homebrewScreen .nex-hb-threat-ritual-search label{flex:1;font-size:12px}
  #homebrewScreen .nex-hb-threat-ritual-search input{width:100%;margin-top:6px}
  #homebrewScreen .nex-hb-threat-ritual-results{max-height:300px;overflow:auto;margin-top:9px}
  #homebrewScreen .nex-hb-threat-ritual-choice{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:9px;background:#241920;border:1px solid #4b313b;border-radius:5px;color:#f5e7ec;margin:4px 0;cursor:pointer}
  #homebrewScreen .nex-hb-threat-ritual-choice:hover{background:#44222d}
  #homebrewScreen .nex-hb-threat-ritual-choice:disabled{opacity:.55;cursor:default}
  #homebrewScreen .nex-hb-threat-ritual-choice small,.nex-hb-threat-ritual-name small{color:#c7aab4;font-size:11px}
  #homebrewScreen .nex-hb-threat-ritual-name{display:flex;flex-direction:column;gap:5px}
  #homebrewScreen .nex-hb-threat-ritual-description{padding:2px 12px 10px;font-size:12px}
  #homebrewScreen .nex-hb-npc-action-buttons{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
    #homebrewScreen .nex-hb-npc-action-group{margin:10px 0 20px;padding:12px;border:1px solid #58313f;border-radius:8px;background:#1c1218}
  #homebrewScreen .nex-hb-npc-action-group-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px}
  #homebrewScreen .nex-hb-npc-action-group h4{margin:0 0 4px;font-size:15px;color:#f5d9e1}
  #homebrewScreen .nex-hb-npc-action-group-head p{font-size:11px;color:#bfaeb6;margin:0}
  #homebrewScreen .nex-hb-npc-action-group .nex-hb-threat-action-editor{margin-top:8px}
    #homebrewScreen .nex-hb-action-roll{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;max-width:340px!important;width:100%!important;padding:7px 9px!important;margin:5px 0!important;background:#24151c!important;border:1px solid #65404a!important;border-radius:6px!important;color:#f5eaf0!important;cursor:pointer!important;text-align:left!important;font-size:12px!important}
  #homebrewScreen .nex-hb-action-roll:hover{background:#44212d!important;border-color:#c44e66!important}
  #homebrewScreen .nex-hb-action-roll .nex-hb-npc-d20-image{display:block!important;width:19px!important;height:21px!important;flex-shrink:0!important;object-fit:contain!important}
  #homebrewScreen .nex-hb-action-info{font-size:12px!important;padding:6px 2px!important}
  #homebrewScreen .nex-hb-action-roll-result{padding:8px!important;margin:8px 0!important;background:#311a24!important;border:1px solid #69414d!important;border-radius:6px!important;color:white!important;font-size:12px!important}
  #homebrewScreen .nex-hb-action-roll-result[hidden]{display:none!important}
  #homebrewScreen .nex-hb-npc-roll-row{padding:0;margin:0;border-bottom:1px solid #45343e}
  #homebrewScreen .nex-hb-npc-roll{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:39px;border:0;background:transparent;color:#f3eaf0;padding:7px 4px;cursor:pointer;text-align:left}
  #homebrewScreen .nex-hb-npc-roll:hover{background:#48222b55;color:white}
  #homebrewScreen .nex-hb-npc-roll-name{font-size:12px;font-weight:800;flex:1;letter-spacing:.025em}
  #homebrewScreen .nex-hb-npc-roll-expression{font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}
  #homebrewScreen .nex-hb-npc-roll{display:grid!important;grid-template-columns:minmax(0,1fr) auto 24px!important;gap:8px!important;align-items:center!important}
  #homebrewScreen .nex-hb-npc-roll-name{font-size:12px!important;font-weight:750!important;white-space:normal!important}
  #homebrewScreen .nex-hb-npc-roll-expression{font-size:12px!important;font-weight:800!important;white-space:nowrap!important}
  #homebrewScreen .nex-hb-npc-d20-image{display:block!important;width:20px!important;height:22px!important;object-fit:contain!important;pointer-events:none!important;justify-self:center!important}
  #homebrewScreen .nex-hb-npc-roll:focus-visible{outline:2px solid #ee8b93!important;outline-offset:2px!important}
  #homebrewScreen .nex-hb-npc-roll-result{padding:10px 12px;border:1px solid #70424a;border-radius:6px;background:#24151c;color:#fff;overflow-wrap:anywhere;font-size:12px}
  #homebrewScreen .nex-hb-npc-roll-result[hidden]{display:none!important}
  /* NPCs têm fundo neutro, sem a carta do elemento, tanto no editor como na ficha. */
  #homebrewScreen .nex52-form #nex52ThreatFields[data-nex-npc="true"],
  #homebrewScreen .nex52-form #nex52ThreatFields[data-nex-npc="true"] .nex-hb-threat-edit-header{
    --nex-threat-bg:none!important;
    background-image:none!important;
  }
  #homebrewScreen .nex-hb-npc-preview,
  #homebrewScreen .nex-hb-npc-preview .nex-hb-threat-sheet-head{
    --nex-threat-bg:none!important;
    background-image:none!important;
  }
  #homebrewScreen .nex52-card-npc{
    background:#170f15!important;
    background-image:none!important;
    border:1px solid #61404a!important;
  }
  #homebrewScreen .nex52-form #nex52ThreatFields[data-nex-npc="true"] .nex-hb-threat-inline-section[hidden]{display:none!important}

  /* Cartas da biblioteca Homebrew com o fundo do respectivo elemento. */
  #homebrewScreen .nex52-card-threat{
    background-color:#170f15!important;
    background-image:linear-gradient(100deg,rgba(12,8,13,.9) 0%,rgba(18,9,15,.78) 62%,rgba(11,9,14,.70)),var(--nex-threat-card-bg)!important;
    background-size:cover!important;background-position:center!important;
    border-color:var(--nex-threat-card-accent,#a43d51)!important;
    min-height:122px;
  }
  #homebrewScreen .nex52-card-threat::before{background:linear-gradient(90deg,rgba(10,7,11,.2),transparent)!important}
  #homebrewScreen .nex52-card-threat .nex-hb-threat-card-element{display:inline-flex;align-self:flex-start;font-size:11px;padding:3px 8px;margin-bottom:5px;border:1px solid var(--nex-threat-card-accent,#a43d51);border-radius:5px;color:#fff;background:#120e12ab}
  #homebrewScreen .nex52-card-threat .nex-hb-threat-card-portrait{position:relative;z-index:1;flex:0 0 90px;width:90px;height:90px;max-width:90px;object-fit:cover;border:1px solid var(--nex-threat-card-accent,#a43d51);border-radius:6px;align-self:center}
  #homebrewScreen .nex52-card-threat .nex52-open{background:#9b2533;border:1px solid var(--nex-threat-card-accent,#a43d51)}
  @media(max-width:550px){#homebrewScreen .nex52-card-threat .nex-hb-threat-card-portrait{flex-basis:65px;width:65px;height:65px}#homebrewScreen .nex52-card-threat{gap:8px}}

  /* O fundo do editor e da ficha é atualizado conforme o elemento escolhido. */
  #homebrewScreen .nex52-form #nex52ThreatFields.nex-hb-threat-editor{
    background-color:#130e12!important;
    background-image:linear-gradient(180deg,rgba(13,8,13,.80),rgba(13,8,13,.94) 58%),var(--nex-threat-bg)!important;
    background-size:cover!important;background-position:center top!important;
  }
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-edit-header{
    background-image:linear-gradient(90deg,rgba(12,8,13,.58),rgba(18,10,17,.82)),var(--nex-threat-bg)!important;
    background-size:cover!important;background-position:center!important;
    border-bottom:1px solid var(--nex-threat-accent,#943949)!important;
  }
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor{box-shadow:0 0 0 1px var(--nex-threat-accent,#bd3344)!important}
  #homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-nav button[aria-selected="true"]{border-bottom-color:var(--nex-threat-accent,#e43c54)!important}
  .nex-hb-threat-sheet{background-image:linear-gradient(180deg,rgba(13,9,14,.9),rgba(13,9,14,.97)),var(--nex-threat-bg)!important;background-size:cover!important;background-position:center!important}
  .nex-hb-threat-sheet .nex-hb-threat-sheet-head{background-image:linear-gradient(90deg,rgba(16,9,14,.65),rgba(19,10,16,.78)),var(--nex-threat-bg)!important;background-size:cover!important;background-position:center!important}
  .nex-hb-threat-sheet .nex-hb-threat-tabs button[aria-selected="true"]{border-color:var(--nex-threat-accent,#e43c54)!important}

  @media(max-width:600px){.nex-hb-threat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nex-hb-threat-sheet-head strong{font-size:15px}}
 `;
 document.head.appendChild(threatStyle);

 const abilityEditorStyle=document.createElement('style');abilityEditorStyle.textContent="\n/* Shared layout for the five Homebrew ability categories. */\n#homebrewScreen #nex52Editor[data-d20x-ability-editor]{width:100%;max-width:920px;box-sizing:border-box;margin:0 auto 20px;padding:18px;background:#171416;border:1px solid #a92837;border-radius:8px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex52-editor-head{padding:0 0 13px;margin:0 0 16px;border-bottom:1px solid #44353a;gap:12px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex52-editor-head strong{font-size:16px;line-height:1.3;overflow-wrap:anywhere;text-transform:none;letter-spacing:0}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52CloseEditor{width:32px;height:32px;flex:0 0 32px;display:grid;place-items:center;border:1px solid #543b41;border-radius:5px;background:#22191c;font-size:22px;line-height:1;padding:0}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:0;max-width:none;align-items:start}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form>[hidden],#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form [hidden]{display:none!important}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form>label,#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form>div:not([hidden]){min-width:0;grid-column:1/-1}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] label{min-width:0;display:flex;flex-direction:column;gap:6px;color:#ddd5d7;font-size:13px;font-weight:600;line-height:1.4}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(input:not([type=hidden]),select,textarea){box-sizing:border-box;width:100%;min-width:0;max-width:100%;padding:10px 11px;min-height:40px;color:#fff;background:#201c1f;border:1px solid #514449;border-radius:5px;font-size:14px;line-height:1.4}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] textarea{resize:vertical;min-height:88px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(input,select,textarea):focus-visible{outline:2px solid #a92837;outline-offset:1px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex53NameField{order:1}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(#nex52AbilityFields,#nex53ParanormalElementField,#nex55OriginSkills,#nexHbIntentionFields){order:2;gap:12px;min-width:0}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52AbilityFields{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nexHbIntentionFields{grid-template-columns:repeat(3,minmax(0,1fr))}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(#nex55OriginSkills,#nexHbIntentionFields){background:#1b171a;border:1px solid #44353a;border-radius:6px;padding:12px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex55DescriptionField{order:3;display:grid;gap:6px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex55RequirementsField{order:4}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nexHbEffectBonusHome{order:5;border-top:1px solid #44353a;padding-top:12px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex53TrailFields{order:5;border:0;background:transparent;padding:0;display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex53TrailFields>p{grid-column:1/-1;margin:0;color:#c0b4b8}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex53-trail-step{box-sizing:border-box;background:#1b171a;border:1px solid #44353a;border-radius:6px;min-width:0;margin:0;align-content:start;padding:12px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex53-trail-step legend{color:#e2b4ba;font-size:13px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex-hb-effect-card{min-width:0;overflow-wrap:anywhere}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52Message{order:6;grid-column:1/-1;margin:0;color:#f1b3bb;min-height:0}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52Message:empty{display:none}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex52-form-actions{order:7;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #44353a;padding-top:14px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex52-form-actions button{min-height:38px;min-width:96px;border-radius:5px}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52Save{background:#a92837;color:#fff;border:1px solid #a92837}\n#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex52Cancel{background:#24191c;color:#fff;border:1px solid #543b41}\n@media(max-width:680px){#homebrewScreen #nex52Editor[data-d20x-ability-editor]{padding:12px}#homebrewScreen #nex52Editor[data-d20x-ability-editor] #nex51Form{grid-template-columns:minmax(0,1fr);gap:12px}#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(#nex53TrailFields,#nexHbIntentionFields,#nex55OriginSkills,#nex52AbilityFields){grid-template-columns:minmax(0,1fr)}#homebrewScreen #nex52Editor[data-d20x-ability-editor] :is(input:not([type=hidden]),select,textarea){font-size:16px}#homebrewScreen #nex52Editor[data-d20x-ability-editor] .nex52-form-actions button{flex:1}}\n";abilityEditorStyle.textContent+=' .nex-hb-description-bonuses{padding:9px 10px;border:1px solid #543b41;border-radius:5px;background:#24191c;color:#f2afb9;font-size:12px;line-height:1.5;overflow-wrap:anywhere}.nex-hb-description-bonuses[hidden]{display:none!important}';document.head.append(abilityEditorStyle);
 const nativeStyle=document.createElement('style');nativeStyle.textContent='#nex51AdvancedMount[data-native-hb="1"] .nex-hb-threat-edit-attributes,#nex51AdvancedMount[data-native-hb="1"] .nex-hb-threat-edit-major,#nex51AdvancedMount[data-native-hb="1"] .nex-hb-threat-heading-badges,#nex51AdvancedMount[data-native-hb="1"] .nex-hb-threat-heading-info,#nex51AdvancedMount[data-native-hb="1"] .nex-hb-threat-vital-editor,#nex51AdvancedMount[data-native-hb="1"] [data-threat-editor-panel="status"]>.nex-hb-threat-inline-section,#nex51AdvancedMount[data-native-hb="1"] [data-threat-editor-panel="combate"]>:not(#d20xNativeHbCombat),#nex51AdvancedMount[data-native-hb="1"] [data-threat-editor-panel="descricao"] .nex-hb-threat-inline-section:has([data-nex-threat-text="enigma"]){display:none!important}#nex51AdvancedMount:not([data-native-hb="1"]) #d20xNativeHbCombat{display:none!important}#d20xNativeHbFields,#d20xNativeHbCombat{padding:10px 0}#d20xNativeHbFields label,#d20xNativeHbCombat label{display:grid;gap:6px}#d20xNativeHbCombat textarea{min-height:140px}#nex51AdvancedMount[data-native-hb="1"] [hidden]{display:none!important}';document.head.append(nativeStyle);


 let tab='ameacas',skillTab='origens',ritualFilter='Todas',itemTab='Armas',paranormalSection='itens',cursedKind='Itens Paranormais',opened=null;
 const titleFor=t=>t==='aliados'?'Aliados':t==='ameacas'?'Ameaças':t==='npcs'?'NPCs':t==='habilidades'?'Habilidades':t==='rituais'?'Rituais':t==='paranormal'?'Paranormal':'Itens';
 const currentTypes=()=>tab==='habilidades'?SKILL_TABS[skillTab]:tab==='paranormal'?(paranormalSection==='maldicoes'?['maldicao']:['item']):TABS[tab];
 const defaultType=()=>({aliados:'aliado',ameacas:'ameaca',npcs:'npc',habilidades:({origens:'origem',paranormais:'poder_paranormal',gerais:'poder_geral',trilhas:'trilha',intencao:'intencao'})[skillTab],rituais:'ritual',itens:'item',melhorias:'melhoria',paranormal:paranormalSection==='maldicoes'?'maldicao':'item'})[tab];
 const api=()=>window.NEX51_BRIDGE;
 function message(text){const box=$('nex52Message');if(box)box.textContent=text;const local=$('d20xBebesEditorMessage');if(local)local.textContent=meusBebesContext?text:'';}
 mount.innerHTML=
 '<div class="nex52-tabs" role="tablist" aria-label="Tipos de homebrew">'+
 '<button type="button" data-nex52-tab="ameacas" role="tab" aria-selected="true">AMEAÇAS</button>'+ 
 '<button type="button" data-nex52-tab="npcs" role="tab" aria-selected="false">NPC</button>'+ '<button type="button" data-nex52-tab="aliados" role="tab" aria-selected="false">ALIADOS</button>'+
 '<button type="button" data-nex52-tab="habilidades" role="tab" aria-selected="false">HABILIDADES</button>'+

 '<button type="button" data-nex52-tab="itens" role="tab" aria-selected="false">ITENS</button>'+ 
 
 '<button type="button" data-nex52-tab="paranormal" role="tab" aria-selected="false">PARANORMAL</button></div>'+
 '<div class="nex53-subtabs" id="nex53SkillTabs" role="tablist" aria-label="Categorias de habilidades" hidden>'+
 '<button type="button" data-nex53-skill="origens" role="tab" aria-selected="true">Origens</button>'+
 '<button type="button" data-nex53-skill="paranormais" role="tab" aria-selected="false">Poderes Paranormais</button>'+
 '<button type="button" data-nex53-skill="gerais" role="tab" aria-selected="false">Poderes Gerais</button>'+
 '<button type="button" data-nex53-skill="trilhas" role="tab" aria-selected="false">Trilhas</button>'+
 '<button type="button" data-nex53-skill="intencao" role="tab" aria-selected="false">Poderes de Intenção</button></div>'+
 '<div class="nex-hb-item-tabs" id="nexHbItemTabs" role="tablist" aria-label="Tipos de itens homebrew" hidden>'+ITEM_CATEGORIES.map(c=>'<button type="button" role="tab" data-nex-hb-item-tab="'+esc(c)+'" aria-selected="false">'+esc(c)+'</button>').join('')+'<button type="button" role="tab" data-nex-hb-item-tab="Melhorias" aria-selected="false">Melhorias</button></div>'+ 
 '<div id="nexHbParanormalNav" class="nex-hb-paranormal-nav" hidden><div class="nex-hb-paranormal-sections"><button type="button" data-nex-psection="itens">Itens Amaldiçoados</button><button type="button" data-nex-psection="maldicoes">Maldições</button><button type="button" data-nex-psection="rituais">Rituais</button></div><div id="nexHbCursedKinds" class="nex-hb-paranormal-kinds">'+CURSED_KINDS.map(k=>'<button type="button" data-nex-ckind="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div></div>'+ 
 '<div class="nex53-ritual-filter" id="nex53RitualFilter" hidden aria-label="Tipos de ritual"></div>'+ 

 '<div class="nex52-toolbar"><strong id="nex52Count">Homebrew 0/50</strong><button type="button" id="nex52Add">Criar +</button></div>'+
 '<label class="nex52-search" for="nex51Search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.7" cy="10.7" r="7.2"/><path d="m16 16 5 5"/></svg><input type="search" id="nex51Search" placeholder="Buscar" autocomplete="off" aria-label="Buscar homebrew"></label>'+
 '<section id="nex52Editor" class="nex52-editor" hidden><div class="nex52-editor-head"><strong id="nex52EditorTitle">Criar homebrew</strong><button type="button" id="nex52CloseEditor" aria-label="Fechar editor">×</button></div>'+
 '<form id="nex51Form" class="nex52-form"><input id="nex51Edit" type="hidden">'+
 '<label id="nex55TypeField">Categoria<select id="nex51Type"><option value="ameaca">Ameaça</option></select></label>'+
 '<label id="nex53NameField">Nome<input id="nex51Name" maxlength="90" placeholder="Nome do homebrew" required></label>'+
 '<div class="nex52-specific nex52-full" id="nexHbIntentionFields" hidden>'+
 '<label class="nex52-full">Gatilho de ativação<textarea id="nexHbIntentionTrigger" maxlength="500" rows="3"></textarea></label>'+
 '<label>Ocorrências necessárias<input id="nexHbIntentionCount" type="number" min="1" max="99" value="1"></label>'+
 '<label>Duração<input id="nexHbIntentionDuration" maxlength="150"></label>'+
 '<label>Sustentação em PE<input id="nexHbIntentionSustain" type="number" min="0" max="99" value="0"></label></div>'+
 '<div class="nex53-paranormal-fields nex52-full" id="nex53ParanormalElementField" hidden><label>Elemento<select id="nex53ParanormalElement" required><option value="Sangue">Sangue</option><option value="Morte">Morte</option><option value="Energia">Energia</option><option value="Conhecimento">Conhecimento</option><option value="Medo">Medo</option></select></label></div>'+
 '<div class="nex52-specific nex52-full nex-hb-threat-editor" id="nex52ThreatFields" hidden>'+
 '<section class="nex-hb-threat-edit-header"><div class="nex-hb-threat-photo"><img id="nexHbThreatPreview" alt="Imagem da ameaça" hidden><label class="nex-hb-threat-upload">+ Foto<input id="nexHbThreatFile" type="file" accept="image/png,image/jpeg,image/webp"></label><button id="nexHbThreatRemovePhoto" type="button" class="btn sm" hidden>Remover foto</button></div>'+
 '<div class="nex-hb-threat-heading-fields"><div class="nex-hb-threat-overline">HOMEBREW · FICHA EDITÁVEL</div><div id="nexHbThreatNameSlot"></div><div class="nex-hb-threat-heading-info"><label>Tipo de ameaça<select id="nex52CreatureType"><option>Criatura</option><option>Ameaça</option><option>Ameaça da Realidade</option><option>Humanoide</option><option>Animal</option><option>Outra</option></select></label><label>Tamanho<select id="nex52Size"><option>Minúsculo</option><option>Pequeno</option><option selected>Médio</option><option>Grande</option><option>Enorme</option><option>Colossal</option></select></label></div><div class="nex-hb-threat-heading-badges"><label>Elemento<select id="nexHbThreatElement">'+THREAT_ELEMENTS.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label><label>VD<input id="nex52VD" type="number" min="0" max="9999" value="0"></label></div></div></section>'+
 '<div class="nex-hb-threat-vital-editor"><label class="nex-hb-pv-center"><span id="nexHbThreatPvMeasure" aria-hidden="true">0 PV</span><input id="nexHbThreatPvAlias" type="number" min="0" max="99999" value="0" aria-label="PV máximos"></label></div>'+
 '<div class="nex-hb-threat-nav" role="tablist" aria-label="Editar ficha da ameaça"><button type="button" data-threat-editor-tab="status" role="tab" aria-selected="true">STATUS</button><button type="button" data-threat-editor-tab="combate" role="tab" aria-selected="false">COMBATE</button><button type="button" data-threat-editor-tab="descricao" role="tab" aria-selected="false">DESCRIÇÃO</button></div>'+
 '<div data-threat-editor-panel="status" class="nex-hb-threat-status-edit">'+
 '<div class="nex-hb-threat-edit-attributes">'+THREAT_ATTRS.map(([id,label])=>'<label><span>'+id.toUpperCase()+'</span><input type="number" data-nex-threat-attr="'+id+'" aria-label="'+label+'" min="0" max="6" value="1"></label>').join('')+'</div>'+
 '<div class="nex-hb-threat-edit-major">'+
 '<label><span>Defesa</span><input type="number" data-nex-threat-number="defense" min="0" max="99999" value="0"></label>'+
 '<label><span>Deslocamento</span><input data-nex-threat-text="deslocamento" maxlength="1200" placeholder="Ex.: 9m"></label>'+
 '<label><span>PV máximos</span><input type="number" data-nex-threat-number="pv" min="0" max="99999" value="0"></label></div>'+
 '<section class="nex-hb-threat-inline-section" id="nexHbNpcSkillsSection" hidden><h4>Perícias</h4><p class="nex-hb-npc-skills-hint">Escolha as perícias do NPC e defina o bônus de cada uma.</p><div id="nexHbNpcSkillsList"></div><button type="button" id="nexHbNpcAddSkill" class="btn sm">+ Adicionar perícia</button></section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Presença perturbadora</h4><textarea data-nex-threat-text="presencaPerturbadora" maxlength="1200" rows="2" placeholder="DT 15 · 3d6 mental · imunidade NEX 30%+"></textarea></section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Testes de resistência</h4>'+THREAT_TESTS.filter(([id])=>['fortitude','reflexos','vontade'].includes(id)).map(([id,label])=>'<label class="nex-hb-threat-edit-line"><span>'+label+'</span><input data-nex-threat-test="'+id+'" maxlength="90" placeholder="Ex.: 3d20+10"></label>').join('')+'</section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Sentidos</h4>'+THREAT_TESTS.filter(([id])=>['percepcao','iniciativa'].includes(id)).map(([id,label])=>'<label class="nex-hb-threat-edit-line"><span>'+label+'</span><input data-nex-threat-test="'+id+'" maxlength="90" placeholder="Ex.: 1d20+5"></label>').join('')+'<textarea data-nex-threat-text="sentidos" maxlength="1200" rows="2" placeholder="Sentidos especiais, ex.: percepção às cegas"></textarea></section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Resistências</h4><textarea data-nex-threat-text="resistencias" maxlength="1200" rows="2" placeholder="Ex.: Sangue 10"></textarea></section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Vulnerabilidades</h4><textarea data-nex-threat-text="vulnerabilidades" maxlength="1200" rows="2" placeholder="Ex.: Morte"></textarea></section>'+
 '<section class="nex-hb-threat-inline-section"><h4>Imunidades</h4><textarea data-nex-threat-text="imunidades" maxlength="1200" rows="2"></textarea></section>'+
 '</div>'+
 '<div data-threat-editor-panel="combate" class="nex-hb-threat-combat-edit" hidden><section class="nex-hb-threat-inline-section"><h4>Ações e ataques</h4><button type="button" class="btn sm" id="nexHbThreatAddAction">+ Adicionar ação</button><div id="nexHbThreatActions"></div></section></div>'+
 '<div data-threat-editor-panel="descricao" class="nex-hb-threat-description-edit" hidden><section class="nex-hb-threat-inline-section"><h4>Descrição da ameaça</h4><div id="nexHbThreatDescriptionSlot"></div></section>'+THREAT_TEXT.filter(([id])=>id==='enigma').map(([id,label])=>'<section class="nex-hb-threat-inline-section"><h4>'+label+'</h4><textarea data-nex-threat-text="'+id+'" maxlength="1200" rows="4"></textarea></section>').join('')+'<div hidden aria-hidden="true"><textarea data-nex-threat-text="habilidades"></textarea><textarea data-nex-threat-text="notas"></textarea></div></div>'+
 '</div>'+
 '<div class="nex52-specific" id="nex52AbilityFields" hidden><label id="nex55ClassField">Classe<select id="nex51Class"><option>Livre</option><option>Combatente</option><option>Especialista</option><option>Ocultista</option></select></label>'+
 '<label id="nex51NexField">NEX mínimo<input id="nex51Nex" type="number" min="0" max="99" value="5"></label><label id="argusPowerActivationField" hidden>Ativação<select id="argusPowerActivation"><option>Passiva</option><option>Ação</option><option>Reação</option><option>Gatilho</option><option>Ativa</option></select></label><label id="argusPowerCostField" hidden>Custo em MANA<input id="argusPowerCost" type="number" min="0" step="1" value="0"></label><label id="argusPowerDurationField" hidden>Duração<input id="argusPowerDuration" maxlength="120" placeholder="Ex.: 2 rodadas"></label></div>'+
 
 '<div class="nex52-specific nex53-ritual-fields" id="nex52RitualFields" hidden>'+
 '<label class="nex53-ritual-category">Categoria do ritual<select id="nex53RitualType"><option>Dano</option><option>Suporte</option><option>Cura</option></select></label>'+
 '<label>Elemento<select id="nex51Element"><option>Conhecimento</option><option>Energia</option><option>Medo</option><option>Morte</option><option>Sangue</option></select></label>'+
 '<label>Círculo<select id="nex51Circle"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></label>'+
 '<label id="argusSpellCostField" hidden>Custo em MANA<input id="argusSpellCost" type="number" min="0" max="999" value="1"></label><label id="argusSpellMaintenanceField" hidden>Manutenção em MANA<input id="argusSpellMaintenance" type="number" min="0" max="999" value="0"></label><label id="argusSpellTestField" hidden>Teste<input id="argusSpellTest" maxlength="150" placeholder="Ex.: MAG"></label>'+
 '<label>Execução<select id="nex53Execution"><option>Padrão</option><option>Movimento</option><option>Completa</option><option>Reação</option><option>Livre</option></select></label>'+
 '<label>Alcance<select id="nex53Range"><option>Pessoal</option><option>Toque</option><option>Curto</option><option>Médio</option><option>Longo</option><option>Extremo</option><option>Ilimitado</option></select></label>'+
 '<label>Área<input id="nex53Area" maxlength="150" placeholder="Ex.: Esfera de 3m"></label>'+
 '<label>Alvo<input id="nex53Target" maxlength="150" placeholder="Ex.: Uma criatura"></label>'+
 '<label>Duração<input id="nex53Duration" maxlength="150" placeholder="Ex.: Cena"></label>'+
 '<label>Efeito<input id="nex53Effect" maxlength="700" placeholder="Efeito do ritual"></label>'+
 '<label>Resistência<input id="nex53Resistance" maxlength="150" placeholder="Ex.: Fortitude parcial"></label>'+
 '<label class="nex53-damage-field">Dados<input id="nex53Dice" maxlength="120" placeholder="Ex.: 2d6"></label>'+
 '<label class="nex53-damage-field">Dados Discente<input id="nex53DiscenteDice" maxlength="120" placeholder="Ex.: 4d6"></label>'+
 '<label class="nex53-damage-field">Dados Verdadeiro<input id="nex53VerdadeiroDice" maxlength="120" placeholder="Ex.: 6d6"></label>'+
 '<label class="nex53-damage-field nex53-advanced-req">Círculo necessário (Discente)<select id="nex53DiscenteCircle"><option value="1">1º</option><option value="2">2º</option><option value="3">3º</option><option value="4">4º</option></select></label>'+
 '<label class="nex53-damage-field nex53-advanced-req">Círculo necessário (Verdadeiro)<select id="nex53VerdadeiroCircle"><option value="1">1º</option><option value="2">2º</option><option value="3">3º</option><option value="4">4º</option></select></label>'+
 '<div class="nex53-ritual-image"><label>Imagem (opcional)<input id="nex53RitualImage" type="url" maxlength="2000" placeholder="https://..."></label>'+
 '<label>Ou escolher imagem<input id="nex53RitualFile" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<img id="nex53RitualPreview" alt="Prévia da imagem do ritual" hidden></div>'+
 '</div>'+
 '<div class="nex52-specific nex52-full" id="nex52ItemFields" hidden>'+
 '<select id="nex52Category" hidden aria-label="Categoria definida pela aba">'+ITEM_CATEGORIES.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+'</select>'+
 '<div class="nex-hb-hidden-item-values" hidden><select id="nexHbElement"><option>Conhecimento</option><option>Energia</option><option>Medo</option><option>Morte</option><option>Sangue</option></select><select id="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select><input type="number" id="nexHbSpaces" value="1"><select id="nexHbTag"><option>Acessórios</option><option>Explosivos</option><option>Itens Operacionais</option><option>Suporte</option></select></div>'+
 '<section id="nexHbContainedRitualField" hidden><div class="d20x-item-section-title">Ritual contido</div><label>Ritual (opcional)<select id="nexHbContainedRitual"><option value="">Nenhum ritual</option></select></label></section>'+
 '<section class="nex-hb-special-form" id="nexHbCursedForm" hidden><div class="nex-hb-cursed-fields"><label>Elemento<select data-hb-sync="nexHbElement"><option>Conhecimento</option><option>Energia</option><option>Medo</option><option>Morte</option><option>Sangue</option></select></label><label>Categoria<select data-hb-sync="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select></label><label>Espaços<input type="number" min="0" max="100" data-hb-sync="nexHbSpaces" value="1"></label><label id="nexHbCursedTagField">Tag<select data-hb-sync="nexHbTag"><option>Acessórios</option><option>Explosivos</option><option>Itens Operacionais</option></select></label></div><div id="nexHbCursedExplosion" class="nex-hb-paranormal-extra-fields" hidden><label>Dano<input id="nexHbCursedExplosionDamage" maxlength="90" placeholder="Ex.: 2d6"></label><label>Dano secundário<input id="nexHbCursedExplosionSecondary" maxlength="90" placeholder="Opcional"></label><label>Tipo do dano secundário<select id="nexHbCursedExplosionType"><option>Normal</option><option>Sangue</option><option>Morte</option><option>Energia</option><option>Conhecimento</option><option>Medo</option></select></label><label>Multiplicador<input id="nexHbCursedExplosionMultiplier" type="number" min="1" max="20" value="2"></label><label>Alcance<input id="nexHbCursedExplosionRange" maxlength="60" placeholder="Curto, Médio..."></label></div></section>'+
 '<section class="nex-hb-special-form" id="nexHbGeneralForm" hidden><div class="nex-hb-general-fields"><label>Categoria<select data-hb-sync="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select></label><label>Espaços<input type="number" min="0" max="100" data-hb-sync="nexHbSpaces" value="1"></label><label><span id="nexHbGeneralTagLabel">Tag</span><select data-hb-sync="nexHbTag"><option>Acessórios</option><option value="Explosivos">Granadas</option><option>Itens Operacionais</option></select></label><label id="nexHbGrenadeTypeField" hidden>Tipo da granada<select id="nexHbGrenadeType"><option>Explosivos</option><option>Suporte</option></select></label></div><div id="nexHbSupportFields" class="nex-hb-paranormal-extra-fields" hidden><label>Nome do efeito<input id="nexHbSupportName" maxlength="80" placeholder="Ex.: Cegueira"></label><label>Alcance<input id="nexHbSupportRange" maxlength="60" placeholder="Ex.: Curto"></label><label>Área<input id="nexHbSupportArea" maxlength="80" placeholder="Ex.: raio de 3 m"></label><label>Alvos<input id="nexHbSupportTarget" maxlength="80" placeholder="Ex.: criaturas na área"></label><label>Resistência / DT<input id="nexHbSupportResistance" maxlength="80" placeholder="Ex.: Fortitude DT 20"></label><label>Duração fixa<input id="nexHbSupportDuration" maxlength="60" placeholder="Ex.: 1 cena"></label><label>Duração ou efeito em dados<input id="nexHbSupportRoll" maxlength="60" placeholder="Ex.: 1d4 (opcional)"></label><label>Unidade do resultado<input id="nexHbSupportUnit" maxlength="30" placeholder="Ex.: rodadas, PV, pontos"></label></div></section>'+
 '<section class="nex-hb-special-form" id="nexHbWeaponForm" hidden><div class="nex-hb-weapon-fields">'+
 '<div class="d20x-item-section-title">Características</div>'+
 '<label>Proficiência<select id="nexHbWeaponProficiency"><option>Armas Simples</option><option>Armas Táticas</option><option>Armas Pesadas</option></select></label>'+
 '<label>Tipo<select id="nexHbWeaponKind"><option>Corpo a Corpo</option><option>Arma de Disparo</option><option>Arma de Fogo</option><option>Arremesso</option></select></label>'+
 '<label>Empunhadura<select id="nexHbWeaponWield"><option>Uma Mão</option><option>Duas Mãos</option><option>Leve</option></select></label>'+
 '<div class="d20x-item-section-title">Combate e dano</div>'+
 '<label>Dano<input id="nexHbWeaponDamage" maxlength="90" placeholder="1d8" required></label>'+
 '<label>Dano secundário<input id="nexHbWeaponSecondary" maxlength="90" placeholder="Opcional"></label>'+
 '<label>Tipo do dano secundário<select id="nexHbWeaponSecondaryType"><option>Normal</option><option>Sangue</option><option>Morte</option><option>Energia</option><option>Conhecimento</option><option>Medo</option></select></label>'+
 '<label>Crítico<input id="nexHbWeaponCritical" maxlength="16" value="20" required></label>'+
 '<label>Multiplicador<input id="nexHbWeaponMultiplier" maxlength="10" value="2" required></label>'+
 '<label>Tipo de Dano<select id="nexHbWeaponDamageType"><option>Corte</option><option>Perfuração</option><option>Impacto</option><option>Balístico</option><option>Fogo</option><option>Energia</option><option>Morte</option><option>Sangue</option><option>Conhecimento</option><option>Medo</option></select></label>'+
 '<label>Alcance<input id="nexHbWeaponRange" maxlength="60" placeholder="Toque, Curto, Médio..."></label>'+
 '<div class="d20x-item-section-title">Inventário</div>'+
 '<label>Categoria base<select data-hb-sync="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select></label>'+
 '<label>Espaços<input type="number" min="0" max="100" data-hb-sync="nexHbSpaces" value="1"></label>'+
 '<label>Quantidade<input id="nexHbWeaponQuantity" type="number" min="1" max="9999" value="1"></label></div></section>'+
 '<section class="nex-hb-special-form" id="nexHbProtectionForm" hidden><div class="nex-hb-protection-fields">'+
 '<div class="d20x-item-section-title">Proteção e inventário</div>'+
 '<label>Defesa<input type="number" id="nexHbProtectionDefense" min="0" max="100" value="1" required></label>'+
 '<label>Categoria<select data-hb-sync="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select></label>'+
 '<label>Espaços<input type="number" min="0" max="100" data-hb-sync="nexHbSpaces" value="1"></label></div></section>'+
 '<section class="nex-hb-special-form" id="nexHbOtherForm" hidden><div class="nex-hb-general-fields"><div class="d20x-item-section-title">Inventário</div><label>Categoria<select data-hb-sync="nexHbTier"><option value="0">0</option><option>I</option><option>II</option><option>III</option><option>IV</option></select></label><label>Espaços<input type="number" min="0" max="100" data-hb-sync="nexHbSpaces" value="1"></label></div></section>'+
 '<section id="nexHbSharedImprovements" class="nex52-full nex-hb-item-improvements" hidden><div class="nex-hb-improvement-heading"><strong>Melhorias</strong><button type="button" id="nex52ImprovementAdd">Criar +</button></div><input type="text" id="nex52ImprovementName" maxlength="80" placeholder="Nome da melhoria" aria-label="Nome da melhoria"><div id="nex52ImprovementList" class="nex-hb-improvement-list" aria-live="polite"></div></section>'+
 '<section class="nex-hb-special-form" id="nexHbParanormalExtras" hidden><strong id="nexHbParanormalKindLabel">Itens Paranormais</strong>'+
 '<div id="nexHbAmmoExtras" class="nex-hb-paranormal-extra-fields" hidden><label>Tipo de munição<select id="nexHbCursedAmmoType"><option>Balas curtas</option><option>Balas longas</option><option>Cartuchos</option><option>Flechas</option><option>Foguete</option><option>Combustível</option></select></label><label>Dano ou efeito adicional<input id="nexHbCursedAmmoBonus" maxlength="60" placeholder="Ex.: 1d6 de Energia"></label></div>'+
 '<div id="nexHbAccessoryExtras" class="nex-hb-paranormal-extra-fields" hidden><label>Tipo de acessório<input id="nexHbCursedAccessoryType" maxlength="80" placeholder="Ex.: Anel"></label><label>Benefício passivo<input id="nexHbCursedAccessoryBenefit" maxlength="100" placeholder="Descreva o benefício"></label><label>Bônus de perícia (opcional)<input id="nexHbAccessoryBonus" type="text" maxlength="3" inputmode="numeric" placeholder="+1 até +10"></label><label>Perícia beneficiada<select id="nexHbAccessorySkill"><option value="">Selecione a perícia</option></select></label></div>'+
 '<div id="nexHbArtifactExtras" class="nex-hb-paranormal-extra-fields" hidden><label>Condição de uso<input id="nexHbCursedArtifactRequirement" maxlength="120" placeholder="Ex.: Apenas em uma cena"></label></div>'+
 '</section>'+ 
 '<div class="nex-hb-image-area nex52-full"><input id="nexHbImageUrl" type="hidden">'+
 '<div class="d20x-item-section-title">Imagem (opcional)</div><label>Arquivo<input id="nexHbImageFile" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<img id="nexHbImagePreview" alt="Prévia da imagem do item" hidden></div>'+
 '</div>'+
 '<div class="nex52-specific nex52-full" id="nexHbImprovementFields" hidden>'+
 '<label>Aplicável a<select id="nexHbImprovementTarget">'+IMPROVEMENT_TARGETS.map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('')+'</select></label>'+
 '<div hidden><select id="nexHbBonusType">'+BONUS_TYPES.map(([id,name])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('')+'</select><input id="nexHbBonusValue" value="+2"><select id="nexHbBonusSkill"><option value="">Selecione a perícia</option></select><span id="nexHbBonusSkillField"></span></div>'+ 
 '<div class="nex52-full"><button type="button" class="btn" data-effect-add="improvement">+ Adicionar bônus</button><div id="nexHbImprovementBonusList"></div></div></div>'+ 
 '<div id="nexHbCurseFields" class="nex52-specific nex52-full" hidden><label>Elemento<select id="nexHbCurseElement"><option>Sangue</option><option>Morte</option><option>Energia</option><option>Conhecimento</option><option>Medo</option></select></label><label>Aplicável a<select id="nexHbCurseTarget"><option>Armas</option><option>Proteções</option><option>Munições</option><option>Itens Gerais</option></select></label></div>'+ 
 '<div id="nexHbEffectBonusHome" class="nex52-full"><div id="nexHbEffectBonusFields" class="nex52-full" hidden><button type="button" class="btn" data-effect-add="main">+ Adicionar bônus</button><div id="nexHbEffectBonusList"></div></div></div>'+
 '<div id="nex53TrailFields" class="nex53-trail-fields nex52-full" hidden><p>Configure o nome e o efeito de cada marco de NEX.</p>'+
 TRAIL_NEX.map((n,i)=>'<fieldset class="nex53-trail-step"><legend>NEX '+n+'% · Habilidade '+(i+1)+'</legend>'+
 '<label>Nome da habilidade<input type="text" id="nex53TrailName'+n+'" maxlength="90" placeholder="Nome da habilidade de '+n+'%"></label>'+
 '<label>Descrição e efeitos<textarea id="nex53TrailDescription'+n+'" maxlength="1600" rows="3"></textarea></label><button type="button" class="btn" data-effect-add="'+n+'">+ Adicionar bônus</button><div id="nex53TrailBonusList'+n+'"></div></fieldset>').join('')+'</div>'+
 '<div class="nex55-origin-skills nex52-full" id="nex55OriginSkills" hidden><label>Primeira perícia<select id="nex55Skill1"><option value="">Escolha a primeira perícia</option></select></label>'+
 '<label>Segunda perícia<select id="nex55Skill2"><option value="">Escolha a segunda perícia</option></select></label>'+
 '<p>Ao aplicar esta origem, as duas perícias ficam treinadas (+5) automaticamente na ficha, sem reduzir treinamentos existentes.</p></div>'+
 '<div id="nexHbDescHome" hidden></div><div class="nex52-full" id="nex55DescriptionField"><label for="nex51Description" id="nex55DescriptionLabel">Descrição e efeitos</label><div id="nexHbDescriptionToolbar" class="nex-hb-text-toolbar" hidden><button type="button" data-hb-format="**" aria-label="Negrito"><b>B</b></button><button type="button" data-hb-format="*" aria-label="Itálico"><i>I</i></button><button type="button" data-hb-format="__" aria-label="Sublinhado"><u>U</u></button></div><textarea id="nex51Description" maxlength="2000" rows="4" placeholder="Descreva seu homebrew"></textarea></div>'+
 '<label class="nex52-full" id="nex55RequirementsField">Pré-requisitos ou observações<textarea id="nex51Requirements" maxlength="650" rows="2"></textarea></label>'+
 '<div class="nex52-form-actions"><button type="submit" class="btn primary" id="nex52Save">Salvar</button><button type="button" class="btn" id="nex52Cancel">Cancelar</button></div></form></section>'+
 '<div id="nex51List" class="nex52-list" role="tabpanel" aria-label="Lista de homebrews"></div>'+
 '<p id="nex52Message" role="status" aria-live="polite" class="nex52-message"></p>'+
 '<dialog id="nex52Detail" class="nex52-dialog" aria-label="Ficha do homebrew"><div id="nex52DetailBody"></div>'+
 '<div class="nex52-dialog-actions"><label>Personagem<select id="nex51Target"><option value="">Selecione um personagem</option></select></label>'+
 '<button type="button" class="btn primary" id="nex52Apply">Adicionar à ficha</button><button type="button" class="btn" id="nex52Close">Fechar</button></div></dialog>';
 sheet.innerHTML='<details class="nex51-sheet"><summary>Homebrews associados à ficha (<span id="nex51SheetCount">0</span>)</summary><div id="nex51SheetItems" class="nex52-sheet-list"></div></details>';
 function toggleRitualDamageFields(){
   const hasDice=$('nex51Type').value==='ritual'&&['Dano','Cura'].includes($('nex53RitualType').value);
   if(isArgus()&&$('nex51Type').value==='ritual')$('nexHbEffectBonusHome').hidden=false;
   const diceLabel=$('nex53Dice').closest('label');if(diceLabel.firstChild.nodeType===3)diceLabel.firstChild.textContent=isArgus()?($('nex53RitualType').value==='Cura'?'Cura':'Dano'):'Dados';
   mount.querySelectorAll('.nex53-damage-field').forEach(el=>{el.hidden=!hasDice||(isArgus()&&!el.contains($('nex53Dice')));});
   if($('nex51Type').value==='ritual'){
     $('nexHbEffectBonusFields').hidden=false;
     $('nexHbEffectBonusHome').hidden=false;
     renderEffects('main');
   }
 }
 const originalArgusSelects=new Map();
 function adaptArgusItemOptions(){
  const sets={nex52CreatureType:ARGUS_CARD_TYPES,nex51Element:ARGUS_ELEMENTS,nex53ParanormalElement:ARGUS_ELEMENTS,nexHbElement:ARGUS_ELEMENTS,nexHbCurseElement:ARGUS_ELEMENTS,nexHbThreatElement:['Sem elemento',...ARGUS_ELEMENTS],nex52Category:ARGUS_ITEM_CATEGORIES,nexHbWeaponDamageType:ARGUS_DAMAGE,nexHbWeaponSecondaryType:['Normal',...ARGUS_DAMAGE],nexHbCursedExplosionType:['Normal',...ARGUS_DAMAGE],nexHbWeaponProficiency:['Leve','Semipesada','Pesada']};
  for(const [id,values] of Object.entries(sets)){
   const el=$(id);if(!el)continue;
   if(!originalArgusSelects.has(id))originalArgusSelects.set(id,el.innerHTML);
   const old=el.value;
   const mapped=({Corte:'Cortante',Perfuração:'Perfurante'})[old]||old;
   el.innerHTML=isArgus()?values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join(''):originalArgusSelects.get(id);
   if([...el.options].some(o=>o.value===(isArgus()?mapped:old)))el.value=isArgus()?mapped:old;
  }
  const proficiency=$('nexHbWeaponProficiency').closest('label');if(proficiency.firstChild.nodeType===3)proficiency.firstChild.textContent=isArgus()?'Classe da arma':'Proficiência';
  for(const el of $('nex52ItemFields').querySelectorAll('[data-hb-sync="nexHbTier"],[data-hb-sync="nexHbTag"]')){if(isArgus())el.closest('label').hidden=true;else if(!el.closest('#nexHbCursedForm'))el.closest('label').hidden=false;}
  $('nexHbWeaponMultiplier').closest('label').hidden=isArgus();
  const rename=(id,label,ordem)=>{const l=$(id)?.closest('label');if(l?.firstChild?.nodeType===3)l.firstChild.textContent=isArgus()?label:ordem;};
  rename('nex51Circle','Grau','Círculo');rename('nex53RitualType','Tipo de magia','Categoria do ritual');rename('nex51Nex','Nível mínimo','NEX mínimo');rename('nex52VD','Nível','VD');rename('nexHbWeaponKind','Tipo','Tipo');
  const level=$('nex51Nex');level.min=isArgus()?'1':'0';level.max=isArgus()?'8':'99';
  const attrGrid=mount.querySelector('.nex-hb-threat-edit-attributes');
  for(const [k,n] of [['agi','VEL'],['for','FOR'],['int','SAB'],['pre','CAR'],['vig','VIG']]){const input=attrGrid.querySelector('[data-nex-threat-attr="'+k+'"]');if(input){input.previousElementSibling.textContent=isArgus()?n:k.toUpperCase();}}
  let mag=attrGrid.querySelector('[data-argus-mag]');if(!mag){mag=document.createElement('label');mag.dataset.argusMag='1';mag.innerHTML='<span>MAG</span><input type="number" data-nex-threat-attr="mag" aria-label="Magia" min="0" max="99" value="1">';attrGrid.append(mag);}mag.hidden=!isArgus();mag.style.display=isArgus()?'':'none';
  if(isArgus())attrGrid.style.setProperty('grid-template-columns','repeat(6,minmax(0,1fr))','important');else attrGrid.style.removeProperty('grid-template-columns');
  const ritualLevel=$('nex51Circle');for(const o of ritualLevel.options){o.hidden=isArgus()&&Number(o.value)>3;o.disabled=o.hidden;o.textContent=isArgus()?({1:'Básica',2:'Média',3:'Difícil',4:'4'})[o.value]:o.value;}
  if(isArgus()&&Number(ritualLevel.value)>3)ritualLevel.value='3';
  for(const id of ['argusSpellCostField','argusSpellMaintenanceField','argusSpellTestField']){$(id).hidden=!isArgus();$(id).style.display=isArgus()?'':'none';}
  for(const id of ['nex53Execution','nex53Area','nex53Target','nex53Effect','argusSpellMaintenance','argusSpellTest']){
   const field=$(id)?.closest('label');if(field){field.hidden=isArgus();field.style.display=isArgus()?'none':'';}
  }
  const range=$('nex53Range');let customRange=$('argusSpellRange');
  if(!customRange){customRange=document.createElement('input');customRange.id='argusSpellRange';customRange.maxLength=150;customRange.placeholder='Ex.: 12 m';range.after(customRange);}
  range.hidden=isArgus();range.style.display=isArgus()?'none':'';customRange.hidden=!isArgus();customRange.style.display=isArgus()?'':'none';
  $('nex53Effect').placeholder=isArgus()?'Efeito da magia':'Efeito do ritual';
  $('nex53Resistance').placeholder=isArgus()?'Teste de resistência da magia':'Ex.: Fortitude parcial';
  $('nex53RitualPreview').alt=isArgus()?'Prévia da imagem da magia':'Prévia da imagem do ritual';
  const vd=$('nex52VD');
  let levelChoice=$('nexArgusThreatLevel');
  if(!levelChoice){levelChoice=document.createElement('select');levelChoice.id='nexArgusThreatLevel';levelChoice.setAttribute('aria-label','Nível da ameaça');for(let n=1;n<=8;n++)levelChoice.append(new Option(String(n),String(n)));vd.after(levelChoice);levelChoice.addEventListener('change',()=>{vd.value=levelChoice.value;});}
  vd.hidden=isArgus();vd.style.display=isArgus()?'none':'';
  levelChoice.hidden=!isArgus();levelChoice.style.display=isArgus()?'':'none';
  if(isArgus()){vd.value=String(Math.max(1,Math.min(8,Math.trunc(Number(vd.value)||1))));levelChoice.value=vd.value;}
  const pvAlias=$('nexHbThreatPvAlias'),pvField=mount.querySelector('[data-nex-threat-number="pv"]');
  const pvBar=pvAlias.closest('.nex-hb-threat-vital-editor');pvBar.classList.toggle('argus-threat-pv',isArgus());
  pvAlias.setAttribute('aria-label',isArgus()?'Editar PV máximos da ameaça':'PV máximos');
  pvAlias.title=isArgus()?'Clique para editar os PV máximos':'';
  $('nexHbThreatPvMeasure').textContent=(pvAlias.value||'0')+' PV';
  if(pvField){const label=pvField.closest('label');if(isArgus())label.style.setProperty('display','none','important');else label.style.removeProperty('display');label.hidden=isArgus();}
  for(const [id,text,defaultText] of [['resistencias','Ex.: Fogo 5','Ex.: Sangue 10'],['vulnerabilidades','Ex.: Água','Ex.: Morte']]){const e=mount.querySelector('[data-nex-threat-text="'+id+'"]');if(e)e.placeholder=isArgus()?text:defaultText;}
  const classList=$('nex51Class');if(isArgus()&&classList.options.length&&!ARGUS_CLASSES.includes(classList.value)&&classList.value!=='Geral'&&classList.value!=='Livre')classList.selectedIndex=0;
  for(const [i,n] of TRAIL_NEX.entries()){const legend=$('nex53TrailName'+n)?.closest('fieldset')?.querySelector('legend');if(legend)legend.textContent=isArgus()?'Habilidade '+(i+1):'NEX '+n+'% · Habilidade '+(i+1);}
  if(isArgus()&&$('nex51Type').value==='ritual'){
   mount.querySelectorAll('.nex53-advanced-req,#nex53DiscenteDice,#nex53VerdadeiroDice').forEach(e=>{(e.matches('label')?e:e.closest('label')).hidden=true;});
  }
  if(isArgus()&&isThreatType($('nex51Type').value)){for(const key of ['presencaPerturbadora','enigma']){const e=mount.querySelector('[data-nex-threat-text="'+key+'"]')?.closest('section');if(e){e.hidden=true;e.style.setProperty('display','none','important');}}}
  const argusPowerEditor=isArgus()&&['poder_paranormal','poder_geral','poder','habilidade'].includes($('nex51Type').value);
  const updateArgusPowerFields=()=>{for(const id of ['argusPowerActivationField','argusPowerCostField','argusPowerDurationField']){const node=$(id),visible=argusPowerEditor&&(id==='argusPowerActivationField'||$('argusPowerActivation').value!=='Passiva');node.hidden=!visible;node.style.display=visible?'':'none';}};
  $('argusPowerActivation').onchange=updateArgusPowerFields;updateArgusPowerFields();
  if(argusPowerEditor){$('nex52AbilityFields').hidden=false;$('nex55ClassField').hidden=$('nex51Type').value!=='poder_paranormal';$('nex51NexField').hidden=false;$('nex53ParanormalElementField').hidden=true;$('nex55RequirementsField').hidden=false;}
  if(isArgus()){$('nexHbTag').value='Acessórios';$('nexHbCursedExplosion').hidden=true;}
  const argusSpell=isArgus()&&$('nex51Type').value==='ritual';
  $('nex52Editor').classList.toggle('argus-simple-spell',argusSpell);
  if(argusSpell){
   const fields=$('nex52RitualFields'),image=fields.querySelector('.nex53-ritual-image');
   for(const id of ['nex53RitualType','nex51Element','nex51Circle','argusSpellCost','argusSpellRange','nex53Duration','nex53Dice','nex53Resistance'])fields.insertBefore($(id).closest('label'),image);
   fields.insertBefore($('nexHbEffectBonusHome'),image);
   $('nexHbEffectBonusHome').hidden=false;$('nexHbEffectBonusFields').hidden=false;
   $('nex55DescriptionField').hidden=false;$('nex55DescriptionLabel').textContent='Descrição';
   $('nex51Name').placeholder='Nome da magia';$('nex51Description').placeholder='Descreva o funcionamento da magia...';
   $('nex53Resistance').closest('label').firstChild.textContent='Resistência (opcional)';
   $('nex55TypeField').hidden=true;
   if(!$('nex51Edit').value)$('nex52EditorTitle').textContent='Adicionar magia';
  }else{
   if($('nexHbEffectBonusHome').parentElement===$('nex52RitualFields'))$('nex53TrailFields').before($('nexHbEffectBonusHome'));
   $('nex53Resistance').closest('label').firstChild.textContent='Resistência';
  }
  renderArgusItemEditor();
  for(const e of $('nex52ItemFields').querySelectorAll('[data-hb-sync="nexHbSpaces"]'))e.step=isArgus()?'0.5':'1';
  
  if(isArgus())$('nexHbWeaponMultiplier').value='2';
 }
 function renderArgusItemEditor(saved){
  let host=$('argusCustomItemFields');
  if(!host){host=document.createElement('section');host.id='argusCustomItemFields';host.className='nex52-full';host.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px';$('nex52ItemFields').prepend(host);}
  const cat=itemTab,active=isArgus()&&$('nex51Type').value==='item'&&cat!=='Armas';
  host.hidden=!active;host.style.display=active?'grid':'none';if(!active)return;
  const prev=saved|| (host.dataset.category===cat?Object.fromEntries([...host.querySelectorAll('[data-argus-item]')].map(e=>[e.dataset.argusItem,e.value])):{});
  host.dataset.category=cat;
  for(const id of ['nexHbGeneralForm','nexHbOtherForm','nexHbProtectionForm','nexHbWeaponForm','nexHbCursedForm'])$(id).hidden=true;
  const fields=[];
  const add=(key,label,options,def='',wide=false)=>fields.push({key,label,options,def,wide});
  const elements=['Sem elemento',...ARGUS_ELEMENTS],classes=['Leve','Semipesada','Pesada'];
  const kind=prev.kind||({'Munições e acessórios':'Munição','Armaduras e escudos':'Armadura','Equipamentos':'Ferramenta','Poções':'Cura','Itens mágicos':'Arma','Materiais':'Mineral'}[cat]||'');
  const activation=prev.activation||'Passiva';
  if(cat==='Munições e acessórios'){add('kind','Tipo',['Munição','Acessório'],kind);add('compatibleWeapon','Arma compatível');if(kind==='Munição'){add('quantity','Quantidade','number','10');add('damage','Dano adicional');}}
  if(cat==='Armaduras e escudos'){add('kind','Tipo de proteção',['Armadura','Escudo'],kind);add('protectionClass','Classe',classes);add('defense','Bônus de Defesa','number','2');add('resistance','Resistência (opcional)');}
  if(cat==='Equipamentos')add('kind','Tipo de equipamento',['Ferramenta','Vestimenta','Utensílio','Kit','Objeto geral'],kind,true);
  if(cat==='Poções'){add('kind','Tipo de poção',['Cura','Restauração de MANA','Suporte','Dano'],kind);add('quantity','Quantidade','number','1');if(kind!=='Suporte')add('damage',kind==='Cura'?'Cura em PV':kind==='Dano'?'Dano':'Restauração de MANA');add('duration','Duração');}
  if(cat==='Itens mágicos'){add('kind','Tipo de item',['Arma','Armadura','Escudo','Acessório','Artefato'],kind);add('element','Elemento',elements);if(kind==='Arma'){add('weaponClass','Classe da arma',classes);add('damage','Dano');add('damageType','Tipo de dano',ARGUS_DAMAGE);add('critical','Crítico','number','20');add('secondaryDamage','Dano secundário');add('secondaryType','Tipo de dano secundário',['Normal',...ARGUS_DAMAGE]);add('range','Alcance');}if(['Armadura','Escudo'].includes(kind)){add('defense','Defesa','number','2');add('resistance','Resistência');}}
  if(cat==='Relíquias'){add('element','Elemento',elements);add('cost','Custo em MANA','number','0');add('requirements','Requisito para utilização',null,'',true);add('propertyEffect','Habilidade especial da relíquia','textarea','',true);}
  if(cat==='Materiais'){add('kind','Tipo de material',['Mineral','Metal','Vegetal','Animal','Mágico','Outro'],kind);add('quantity','Quantidade','number','1');add('ability','Utilização',null,'',true);}
  add('space','Espaços','number','1');add('price','Preço em moedas','number','0');
  if(cat==='Itens mágicos'){add('propertyName','Nome da propriedade mágica',null,'',true);add('activation','Ativação',['Passiva','Ativa'],activation,true);if(activation==='Ativa'){add('cost','Custo em MANA','number','1');add('duration','Duração');}add('propertyEffect','Efeito mágico','textarea','',true);}
  host.replaceChildren();
  for(const f of fields){const label=document.createElement('label');label.textContent=f.label;if(f.wide)label.style.gridColumn='1/-1';const e=document.createElement(Array.isArray(f.options)?'select':f.options==='textarea'?'textarea':'input');e.dataset.argusItem=f.key;if(Array.isArray(f.options))for(const v of f.options)e.append(new Option(v,v));else if(f.options==='number'){e.type='number';e.min='0';e.step=f.key==='space'?'0.5':'1';}else if(f.options==='textarea')e.rows=3;e.value=prev[f.key]??f.def??'';if(Array.isArray(f.options)&&!e.value)e.selectedIndex=0;label.append(e);host.append(label);if(['kind','activation'].includes(f.key))e.addEventListener('change',()=>renderArgusItemEditor());}
  $('nexHbEffectBonusHome').hidden=cat==='Materiais';$('nexHbEffectBonusFields').hidden=cat==='Materiais';
  const image=$('nexHbImageFile').closest('.nex-hb-image-area');if(image)image.before($('nexHbEffectBonusHome'));
  $('nex55DescriptionLabel').textContent='Descrição';
 }
 function populateContainedRitual(saved){const field=$('nexHbContainedRitual'),api=window.D20XContainedRitual;if(!field||!api)return;const snapshot=api.normalize(saved),key=snapshot?api.key(snapshot):'';field.replaceChildren(new Option('Nenhum ritual',''));for(const r of api.catalog(snapshot))field.add(new Option(r.name+' · '+r.circle+'º · '+r.element,api.key(r)));field.value=key;}
 function editorFields(){
   const type=$('nex51Type').value;
   $('nexHbContainedRitualField').hidden=isArgus()||type!=='item'||!(tab==='paranormal'||itemTab==='Itens Amaldiçoados');
   $('nex52Editor').toggleAttribute('data-d20x-ability-editor',tab==='habilidades');
   $('nexHbIntentionFields').hidden=type!=='intencao';
   $('nex52Editor').classList.toggle('d20x-item-form-standard',type==='item');
   const isTrail=type==='trilha',isOrigin=type==='origem',isGeneral=['poder_geral','poder','habilidade'].includes(type);
   const isParanormal=type==='poder_paranormal';
   // Ao escolher a subcategoria, não é preciso selecionar "Categoria" novamente.
   $('nex55TypeField').hidden=tab==='habilidades'||type==='item'||type==='melhoria'||type==='maldicao'||isThreatType(type);
   const classSelect=$('nex51Class'),oldClass=classSelect.value;
   const choices=isArgus()?(isTrail||isParanormal?ARGUS_CLASSES:['Geral',...ARGUS_CLASSES]):isTrail?['Combatente','Especialista','Ocultista']:isGeneral?['Geral','Combatente','Especialista','Ocultista']:['Livre','Combatente','Especialista','Ocultista'];
   classSelect.innerHTML=choices.map(name=>'<option value="'+name+'">'+name+'</option>').join('');
   classSelect.value=choices.includes(oldClass)?oldClass:choices[0];
   $('nex55ClassField').hidden=isOrigin||isParanormal;
   $('nex51NexField').hidden=isTrail||isOrigin||isGeneral||type==='poder_paranormal';
   $('nex53ParanormalElementField').hidden=type!=='poder_paranormal';
   $('nex52ThreatFields').hidden=!isThreatType(type);
   // Campos exclusivos das ameaças permanecem disponíveis nas fichas de ameaça.
   const npc=type==='npc';
   $('nex52ThreatFields').dataset.nexNpc=String(npc);
   $('nexHbNpcSkillsSection').hidden=!(npc||isArgus()&&type==='ameaca');
   $('nexHbNpcSkillsSection').querySelector('.nex-hb-npc-skills-hint').textContent=isArgus()?'Escolha as perícias da ameaça e defina os bônus.':'Escolha as perícias do NPC e defina o bônus de cada uma.';
   const abilityPanel=mount.querySelector('[data-threat-editor-panel="combate"]');
   const abilityHeading=abilityPanel?.querySelector('h4');
   if(abilityHeading)abilityHeading.textContent=standardThreatUI()?'Combate e habilidades':'Habilidades e ações';
   $('nexHbThreatAddAction').textContent='+ Adicionar ação';
   $('nexHbThreatAddAction').hidden=true;
   $('nexHbThreatAddAction').style.setProperty('display','none','important');
   renderThreatActions();
   for(const id of ['nex52CreatureType','nex52Size','nexHbThreatElement','nex52VD']){
     const label=$(id).closest('label');
     label.hidden=npc;
     // Sobrescreve os display:flex!important antigos do editor de ameaças.
     if(npc)label.style.setProperty('display','none','important');
     else label.style.removeProperty('display');
   }
   for(const id of ['presencaPerturbadora','vulnerabilidades','imunidades','resistencias']){
     const control=mount.querySelector('[data-nex-threat-text="'+id+'"]');
     const section=control?.closest('.nex-hb-threat-inline-section');
     if(section){
       section.hidden=npc;
       if(npc)section.style.setProperty('display','none','important');
       else section.style.removeProperty('display');
     }
   }
   // Remove no NPC as seções completas, e não apenas os respectivos inputs.
   for(const key of ['fortitude','percepcao']){
     const control=mount.querySelector('[data-nex-threat-test="'+key+'"]');
     const section=control?.closest('.nex-hb-threat-inline-section');
     if(section){
       section.hidden=npc;
       if(npc)section.style.setProperty('display','none','important');
       else section.style.removeProperty('display');
     }
   }
   const enigmaField=mount.querySelector('[data-nex-threat-text="enigma"]');
   const enigmaSection=enigmaField?.closest('.nex-hb-threat-inline-section');
   if(enigmaSection){
     enigmaSection.hidden=npc;
     if(npc)enigmaSection.style.setProperty('display','none','important');
     else enigmaSection.style.removeProperty('display');
   }
   const combatTab=mount.querySelector('[data-threat-editor-tab="combate"]');
   if(combatTab)combatTab.textContent='HABILIDADES/COMBATE';
   const descriptionHeading=$('nexHbThreatDescriptionSlot').parentElement.querySelector('h4');
   if(descriptionHeading)descriptionHeading.textContent=npc?'Descrição do NPC':'Descrição da ameaça';
   if(isThreatType(type)){$('nexHbThreatNameSlot').appendChild($('nex53NameField'));$('nex52Editor').classList.add('nex-hb-editing-threat');}else{$('nex55TypeField').after($('nex53NameField'));$('nex52Editor').classList.remove('nex-hb-editing-threat');}
   $('nex52AbilityFields').hidden=!['poder_geral','poder','trilha','habilidade'].includes(type);
   $('nex53TrailFields').hidden=!isTrail;
   $('nex55OriginSkills').hidden=!isOrigin;
   $('nex55DescriptionField').hidden=isTrail||type==='ritual';
   if(isThreatType(type))$('nexHbThreatDescriptionSlot').appendChild($('nex55DescriptionField'));
   else $('nexHbDescHome').after($('nex55DescriptionField'));
   if(isThreatType(type)){updateThreatBackground();showThreatEditorTab('status');}
   $('nex55DescriptionLabel').textContent=type==='item'?'Descrição (use B, I ou U para formatar)':'Descrição';
   $('nexHbDescriptionToolbar').hidden=true;
   $('nex55RequirementsField').hidden=type==='intencao'||isTrail||isOrigin||isGeneral||type==='poder_paranormal'||type==='ritual'||type==='item'||type==='melhoria'||type==='maldicao'||isThreatType(type);
   $('nex55DescriptionLabel').textContent=type==='item'||type==='melhoria'||type==='maldicao'?'Descrição':isOrigin||isGeneral||isParanormal||type==='npc'?'Descrição':'Descrição e efeitos';
   $('nex51Name').placeholder=type==='ritual'?'Novo Ritual':isParanormal||isGeneral?'Nome do homebrew':'Nome';
   $('nex51Name').parentElement.classList.toggle('nex53-ritual-name',type==='ritual');
   $('nex51Description').placeholder=isParanormal?'Descreva o poder paranormal...':isGeneral?'Descreva o poder geral...':'Descreva seu homebrew';
   $('nex51Description').required=isParanormal||type==='item'||type==='melhoria'||type==='maldicao';
   $('nex51Element').disabled=false;
   $('nex51Element').required=type==='ritual';
   $('nex53ParanormalElement').disabled=!isParanormal;
   $('nex52RitualFields').hidden=type!=='ritual';
   toggleRitualDamageFields();
   $('nex52ItemFields').hidden=type!=='item';
   $('nexHbImprovementFields').hidden=type!=='melhoria';
   $('nexHbBonusSkillField').hidden=type!=='melhoria'||$('nexHbBonusType').value!=='pericia';
   $('nexHbCurseFields').hidden=type!=='maldicao';
   $('nexHbEffectBonusFields').hidden=!effectApplicable({type,ritualType:$('nex53RitualType').value,category:tab==='paranormal'?'Itens Amaldiçoados':$('nex52Category').value})||type==='trilha'||(type==='item'&&!!meusBebesContext);
   $('nexHbEffectBonusHome').hidden=$('nexHbEffectBonusFields').hidden;
   // O botão permanece fora dos painéis que podem ser ocultados.
   if($('nexHbEffectBonusFields').parentElement!==$('nexHbEffectBonusHome'))$('nexHbEffectBonusHome').appendChild($('nexHbEffectBonusFields'));
   const itemImage=$('nexHbImageFile').closest('.nex-hb-image-area');
   if(type==='item'&&itemImage) itemImage.before($('nexHbEffectBonusHome'));
   else $('nex53TrailFields').before($('nexHbEffectBonusHome'));
   if(type==='item'||type==='maldicao')renderEffects('main');
   if(type==='item')$('nex52Category').value=tab==='paranormal'?'Itens Amaldiçoados':$('nex51Edit').value?$('nex52Category').value:itemTab;
   $('nex52Category').hidden=true;
   const cursed=type==='item'&&(tab==='paranormal'||itemTab==='Itens Amaldiçoados');
   const general=type==='item'&&tab!=='paranormal'&&formItemTab()==='Geral';
   const weapon=type==='item'&&(tab==='paranormal'?cursedKind==='Armas Amaldiçoadas':itemTab==='Armas');
   const protection=type==='item'&&(tab==='paranormal'?cursedKind==='Proteções Amaldiçoadas':formItemTab()==='Proteções');
   $('nexHbCursedForm').hidden=!cursed;
   $('nexHbCursedForm').querySelectorAll('[data-hb-sync="nexHbTier"],[data-hb-sync="nexHbSpaces"]').forEach(el=>el.closest('label').hidden=weapon||protection);
   if(type==='item'&&tab==='paranormal')$('nexHbParanormalKindLabel').textContent=cursedKind;
   $('nexHbGeneralForm').hidden=!general;
   const explosion=$('nexHbCursedExplosion');
   const explosionHost=general?$('nexHbGeneralForm'):$('nexHbCursedForm');
   if(explosion.parentElement!==explosionHost)explosionHost.appendChild(explosion);
   $('nexHbWeaponForm').hidden=!weapon;
   $('nexHbProtectionForm').hidden=!protection;
   $('nexHbOtherForm').hidden=type!=='item'||general||weapon||protection||cursed;
   $('nexHbParanormalExtras').hidden=type!=='item'||tab!=='paranormal'||weapon||protection;
   $('nexHbAmmoExtras').hidden=cursedKind!=='Munições Amaldiçoadas';
   $('nexHbAccessoryExtras').hidden=true;
   $('nexHbCursedTagField').hidden=!(cursed&&cursedKind==='Itens Paranormais');
   $('nexHbCursedExplosion').hidden=!((general||(cursed&&cursedKind==='Itens Paranormais'))&&$('nexHbTag').value==='Explosivos');
   $('nexHbCursedExplosionType').closest('label').hidden=general;
   $('nexHbArtifactExtras').hidden=cursedKind!=='Itens Paranormais';
   $('nexHbSharedImprovements').hidden=true;
   ['nexHbProtectionDefense','nexHbWeaponDamage','nexHbWeaponCritical','nexHbWeaponMultiplier'].forEach(id=>{ $(id).required=protection&&id==='nexHbProtectionDefense'||weapon&&id!=='nexHbProtectionDefense'; });
   $('nex52Editor').dataset.itemKind=type==='item'?(cursed?'cursed':general?'general':'other'):'';
   syncItemCategoryFields();
   syncCursedWeaponElement();
   syncParanormalWeaponTier();
   adaptNativeEditor(type);
   adaptArgusItemOptions();
 }
 
 function nativeEditorFields(type){
  const sac=librarySystem==='Sacramento';
  if(isThreatType(type))return sac?[['kind','Tipo (comum ou especial)'],['rank','Nível de Canalhice'],['vida','Círculos de Vida'],['dor','Círculos de Dor'],['defesa','Defesa'],['acoes','Ações por turno'],['teste','Teste (1d6 + bônus)'],['activations','Habilidades e ações','textarea']]:type==='ameaca'?[['pool','Conjunto de dados (d6, d10, d12)'],['objective','Objetivo de neutralização'],['activations','Ativações e custos em símbolos','textarea']]:[['kind','Conceito / origem'],['vida','Saúde total'],['skills','Instintos, conhecimentos e práticas','textarea'],['activations','Características e assimilações','textarea']];
  if(type==='item')return [['kind',sac?'Tipo de equipamento':'Tipo (equipamento, artefato ou recurso)'],['cost',sac?'Preço':'Custo / recursos'],['requirement','Requisitos ou condições de uso']];
  if(type==='melhoria'||type==='maldicao')return [['kind','Categoria'],['requirement','Requisitos'],['cost','Custo']];
  if(type==='poder_paranormal'||type==='ritual')return [['kind',sac?'Tipo de carta de Sina':'Tipo de assimilação'],['cost','Custo / ativação'],['requirement','Condições de uso']];
  return [['kind',sac?'Categoria de habilidade / redenção':'Tipo de característica / origem'],['requirement','Requisitos'],['cost','Custo / ativação']];
 }
 function adaptNativeEditor(type){
  let box=$('d20xNativeHbFields');
  if(!box){box=document.createElement('div');box.id='d20xNativeHbFields';box.className='nex52-full nex-hb-threat-grid';$('nexHbDescHome').before(box);}
  const previous=Object.fromEntries([...mount.querySelectorAll('[data-native-hb]')].map(x=>[x.dataset.nativeHb,x.value]));
  box.replaceChildren();$('d20xNativeHbCombat')?.replaceChildren();box.hidden=!nativeSystem();
  mount.dataset.nativeHb=nativeSystem()?'1':'0';
  if(!nativeSystem())return;
  const threat=isThreatType(type);if(!$('nex51Edit').value){const nativeName=type==='poder_paranormal'?(librarySystem==='Sacramento'?'carta de Sina':'assimilação'):type==='trilha'?(librarySystem==='Sacramento'?'redenção':'propósito'):type==='origem'?(librarySystem==='Sacramento'?'conceito':'origem'):type==='poder_geral'?(librarySystem==='Sacramento'?'habilidade':'característica'):LABEL[type].toLocaleLowerCase('pt-BR');$('nex52EditorTitle').textContent='Adicionar '+nativeName;}
  if(threat){
   const target=mount.querySelector('[data-threat-editor-panel="status"]');target.append(box);
   box.className='nex52-full nex-hb-threat-grid d20x-native-hb-threat';
   mount.querySelector('[data-threat-editor-tab="combate"]').textContent='COMBATE';
   $('nexHbThreatAddAction').hidden=true;
  }else{
   $('nexHbDescHome').before(box);box.className='nex52-full nex-hb-threat-grid';
  }
  for(const id of ['nex55ClassField','nex51NexField','nex53ParanormalElementField','nex55OriginSkills','nex53TrailFields','nex52RitualFields','nexHbEffectBonusHome','nexHbImprovementFields','nexHbCurseFields','nex52ItemFields'])$(id).hidden=true;
  $('nex55DescriptionField').hidden=false;
  $('nex55DescriptionLabel').textContent='Descrição';
  $('nex51Description').placeholder='Descreva o conteúdo e seus efeitos no jogo';
  $('nex51Description').required=false;
  for(const [key,label,typeField] of nativeEditorFields(type)){
   const l=document.createElement('label');l.textContent=label;
   const input=document.createElement(typeField==='textarea'?'textarea':'input');if(typeField==='textarea')input.rows=3;input.maxLength=4000;input.dataset.nativeHb=key;input.value=previous[key]??(librarySystem==='Sacramento'&&threat?({kind:'Comum',rank:'1',dor:'6',defesa:'5',teste:'1d6+1'}[key]||''):'');
   l.append(input);box.append(l);
  }
  if(threat){const act=box.querySelector('[data-native-hb="activations"]');const combat=mount.querySelector('[data-threat-editor-panel="combate"]');let nativeCombat=$('d20xNativeHbCombat');if(!nativeCombat){nativeCombat=document.createElement('div');nativeCombat.id='d20xNativeHbCombat';nativeCombat.className='nex-hb-threat-grid';combat.append(nativeCombat)}nativeCombat.replaceChildren();if(act)nativeCombat.append(act.closest('label'));}
 }
 function readNativeFields(){
  return Object.fromEntries([...mount.querySelectorAll('[data-native-hb]')].map(x=>[x.dataset.nativeHb,x.value]));
 }
 function fillNativeFields(item){
  if(!nativeSystem())return;
  for(const e of mount.querySelectorAll('[data-native-hb]'))if(item.nativeFields?.[e.dataset.nativeHb]!=null)e.value=item.nativeFields[e.dataset.nativeHb];
 }
 function nativeLabels(){
  const native=nativeSystem(),sac=librarySystem==='Sacramento';
  const alliesTab=mount.querySelector('[data-nex52-tab="aliados"]');if(alliesTab){alliesTab.hidden=isArgus();if(isArgus())alliesTab.style.setProperty('display','none','important');else alliesTab.style.removeProperty('display');}
  if(isArgus()&&tab==='aliados')tab='ameacas';
  for(const b of mount.querySelectorAll('[data-nex53-skill]')){
   const k=b.dataset.nex53Skill;
   if(k==='intencao'){b.hidden=librarySystem!=='Ordem Paranormal';if(b.hidden)b.style.setProperty('display','none','important');else b.style.removeProperty('display');continue;}
   const names=isArgus()?{origens:'Raças',paranormais:'Poderes de Classe',gerais:'Poderes Gerais',trilhas:'Classes'}:native?(sac?{origens:'Conceitos',paranormais:'Cartas de Sina',gerais:'Habilidades',trilhas:'Redenção'}:{origens:'Origens',paranormais:'Assimilações',gerais:'Características',trilhas:'Propósitos'}):{origens:'Origens',paranormais:'Poderes Paranormais',gerais:'Poderes Gerais',trilhas:'Trilhas'};
   b.textContent=names[k]||b.textContent;
  }
  const p=mount.querySelector('[data-nex52-tab="paranormal"]');p.textContent=isArgus()?'MAGIAS':native?'REGISTROS ANTERIORES':'PARANORMAL';
  p.hidden=native&&!read().some(x=>['ritual','maldicao'].includes(x.type)||x.type==='item'&&x.category==='Itens Amaldiçoados');
 }
 function nativeThreatDetails(item){
  const f=item.nativeFields||{},sac=librarySystem==='Sacramento';
  const labels=sac?{kind:'Tipo',rank:'NdC',vida:'Vida',dor:'Dor',defesa:'Defesa',acoes:'Ações por turno',teste:'Teste'}:{kind:'Conceito',vida:'Saúde',pool:'Conjunto de dados',objective:'Objetivo de neutralização',skills:'Aptidões'};
  const stats=Object.entries(labels).filter(([key])=>f[key]).map(([key,label])=>'<div class="nex-hb-threat-stat"><small>'+esc(label)+'</small><strong>'+esc(f[key])+'</strong></div>').join('');
  return '<section class="nex-hb-threat-sheet" data-nex-threat-preview style="--nex-threat-bg:none;--nex-threat-accent:#A92837"><div class="nex-hb-threat-sheet-head"><div><small>'+esc(librarySystem)+'</small><h2>'+esc(item.name)+'</h2></div></div>'+
  (f.vida?'<div class="nex-hb-threat-pv">'+esc(f.vida)+(sac?' VIDA':' SAÚDE')+'</div>':'')+
  '<nav class="nex-hb-threat-tabs" role="tablist"><button type="button" data-threat-preview-tab="status" aria-selected="true">STATUS</button><button type="button" data-threat-preview-tab="combate" aria-selected="false">COMBATE</button><button type="button" data-threat-preview-tab="descricao" aria-selected="false">DESCRIÇÃO</button></nav>'+
  '<div class="nex-hb-threat-panel" data-threat-preview-panel="status"><div class="nex-hb-threat-stat-grid">'+stats+'</div></div><div class="nex-hb-threat-panel" data-threat-preview-panel="combate" hidden><p style="white-space:pre-wrap">'+esc(f.activations||'Nenhuma ação cadastrada.')+'</p></div><div class="nex-hb-threat-panel" data-threat-preview-panel="descricao" hidden><p style="white-space:pre-wrap">'+esc(item.description||'')+'</p></div></section>';
 }

 const effectEditing=Object.create(null);
 function getEffects(scope){return scope==='main'?effectRows:scope==='improvement'?improvementRows:(trailRows[scope]||(trailRows[scope]=[]));}
 function compactEffectLabel(b){
  const name=({pv:'PV',pe:'PE',mana:'MANA',mana_temp:'MANA temporária',san:'SAN',pv_temp:'PV temporários',pe_temp:'PE temporários',pericia:b.skill||'Perícia',ataque:'Ataque',dano:'Dano',defesa:'Defesa',resistencia:'Redução de dano',critico:'Margem de crítico',multiplicador:'Multiplicador crítico',espacos:'Espaços',iniciativa:'Iniciativa',fortitude:'Fortitude',reflexos:'Reflexos',vontade:'Vontade',bloqueio:'Bloqueio',esquiva:'Esquiva',carga:'Carga'})[b.type]||b.type;
  return (Number(b.value)>=0?'+':'')+Number(b.value||0)+' '+name+(b.scaling==='nex'?' a cada '+(b.nexInterval||5)+'% de NEX':'');
 }
 const describeBonuses=items=>(Array.isArray(items)?items:[]).filter(b=>b&&b.type&&(b.type!=='pericia'||b.skill)).map(compactEffectLabel).join(' · ');
 const bonusLine=items=>describeBonuses(items);
 const cleanBonusDescription=(description,items)=>{const line=bonusLine(items),value=String(description||'');return line?value.split(/\r?\n/).map(s=>s==='Bônus: '+line?line:s).join('\n'):value;};
 const hasBonusLine=(description,items)=>{const line=bonusLine(items);return !!line&&cleanBonusDescription(description,items).split(/\r?\n/).some(s=>s===line);};
 function updateBonusDescription(scope){
  const target=scope==='main'?$('nex51Description'):scope==='improvement'?null:$('nex53TrailDescription'+scope);
  if(!target)return;
  const previous=target.dataset.d20xBonusLine||'',line=isAbilityBonusScope(scope)?bonusLine(getEffects(scope)):'';
  const current=line?cleanBonusDescription(target.value,getEffects(scope)):target.value,lines=current.split('\n'),index=previous?lines.lastIndexOf(previous):-1;
  if(index>=0){lines.splice(index,1);if(index>0&&lines[index-1]==='')lines.splice(index-1,1);}
  let body=lines.join('\n').trimEnd();
  if(line&&!body.split('\n').includes(line))body+=(body?'\n\n':'')+line;
  const start=target.selectionStart,end=target.selectionEnd;
  if(target.value!==body){target.value=body;if(document.activeElement===target&&start!==null)target.setSelectionRange(Math.min(start,body.length),Math.min(end,body.length));}
  target.dataset.d20xBonusLine=line;
  target.maxLength=(scope==='main'?2000:1600)+(line?line.length+2:0);
 }
 function isAbilityBonusScope(scope){
  return scope!=='improvement'&&(scope!=='main'||['origem','habilidade','poder','poder_geral','poder_paranormal','intencao'].includes($('nex51Type').value));
 }
 function isGeneralBonusScope(scope){return scope==='main'&&$('nex51Type').value==='item'&&tab==='itens'&&formItemTab()==='Geral';}
 const OFFENSIVE_BONUSES=['dano','ataque','carga','critico','multiplicador'];
 const PROTECTION_BONUSES=['bloqueio','esquiva','resistencia','defesa','espacos'];
 const STANDARD_ITEM_BONUSES=['ataque','dano','defesa','resistencia','pericia','bloqueio','esquiva','carga','critico','multiplicador','espacos'];
 const RITUAL_SUPPORT_BONUSES=['ataque','defesa','resistencia','pericia','bloqueio','esquiva','carga','critico','multiplicador'];
 const RITUAL_HEAL_BONUSES=['pv_temp','pe_temp'];
 function allowedBonusTypes(scope){
  const kind=$('nex51Type').value;
  if(scope==='improvement'){
   const target=$('nexHbImprovementTarget').value;
   if(['Armas','Munições'].includes(target))return OFFENSIVE_BONUSES;
   if(target==='Proteções')return PROTECTION_BONUSES;
   return null;
  }
  if(scope!=='main')return null;
  if(kind==='ritual'){
   const ritualType=$('nex53RitualType').value;
   if(ritualType==='Dano')return ['dano'];
   if(ritualType==='Suporte')return RITUAL_SUPPORT_BONUSES;
   if(ritualType==='Cura')return RITUAL_HEAL_BONUSES;
   return [];
  }
  if(kind==='maldicao'){
   const target=$('nexHbCurseTarget').value;
   if(['Armas','Munições'].includes(target))return OFFENSIVE_BONUSES;
   if(target==='Proteções')return PROTECTION_BONUSES;
   if(target==='Itens Gerais')return STANDARD_ITEM_BONUSES;
   return null;
  }
  if(kind!=='item')return null;
  const target=tab==='paranormal'?cursedKind:formItemTab();
  if(['Armas','Munições','Armas Amaldiçoadas','Munições Amaldiçoadas'].includes(target))return OFFENSIVE_BONUSES;
  if(['Proteções','Proteções Amaldiçoadas'].includes(target))return PROTECTION_BONUSES;
  if(target==='Geral'||target==='Itens Paranormais')return $('nexHbTag').value==='Explosivos'?OFFENSIVE_BONUSES:STANDARD_ITEM_BONUSES;
  return null;
 }
 function bonusOptions(scope){
  if(isArgus())return [['pv','PV máximo'],['mana','MANA máxima'],['ataque','Ataque'],['dano','Dano'],['defesa','Defesa'],['pericia','Perícia'],['carga','Capacidade de carga']];
  const allowed=allowedBonusTypes(scope);
  const all=scope==='improvement'?BONUS_TYPES:scope==='main'&&isCursedEditor()?[...EFFECT_TYPES,...CURSED_EXTRA_BONUSES]:EFFECT_TYPES;
  const choices=allowed?[...EFFECT_TYPES,...BONUS_TYPES,...CURSED_EXTRA_BONUSES]:all;
  const noSkill=scope==='improvement'&&IMPROVEMENT_NO_SKILL.includes($('nexHbImprovementTarget').value)||scope==='main'&&cursedNoSkill();
  const options=choices.filter(([id],i,arr)=>id&&(!allowed||allowed.includes(id))&&(!noSkill||id!=='pericia')&&arr.findIndex(([key])=>key===id)===i);
  const filtered=options.filter(([id])=>isArgus()?!['pe','san','pe_temp','bloqueio','multiplicador'].includes(id):!['mana','mana_temp'].includes(id));
  if(isArgus()&&scope==='main'&&$('nex51Type').value==='item'&&formItemTab()==='Geral')for(const id of ['pv','mana','pv_temp','mana_temp'])if(!filtered.some(x=>x[0]===id))filtered.push(EFFECT_TYPES.find(x=>x[0]===id));
  return allowed?filtered.sort((a,b)=>allowed.indexOf(a[0])-allowed.indexOf(b[0])):filtered;
 }
 const effectEditorStyle=document.createElement('style');effectEditorStyle.textContent="\n #nex51AdvancedMount .nex-hb-effect-card{box-sizing:border-box;min-width:0;margin:9px 0 0;padding:10px 12px;background:#1b171a;border:1px solid #44353a;border-radius:6px;container-type:inline-size;overflow-wrap:anywhere}\n #nex51AdvancedMount .nex-hb-effect-head{display:flex;justify-content:space-between;align-items:center;gap:8px 12px;flex-wrap:wrap}\n #nex51AdvancedMount .nex-hb-effect-head strong{flex:1 1 140px;min-width:0;font-size:13px;line-height:1.4}\n #nex51AdvancedMount .nex-hb-effect-actions{display:flex;align-items:center;gap:6px;flex:0 0 auto;margin-left:auto}\n #nex51AdvancedMount .nex-hb-effect-actions .btn{min-height:30px;border-radius:5px;padding:5px 9px;white-space:nowrap}\n #nex51AdvancedMount .nex-hb-effect-editor{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;align-items:start!important;margin-top:12px;padding:12px 0 0!important;border-top:1px solid #44353a;width:100%;box-sizing:border-box}\n #nex51AdvancedMount .nex-hb-effect-editor>label{display:flex!important;flex-direction:column!important;gap:6px!important;min-width:0;width:100%;margin:0!important;grid-column:auto!important}\n #nex51AdvancedMount .nex-hb-effect-editor>label.nex-hb-effect-wide{grid-column:1/-1!important}\n #nex51AdvancedMount .nex-hb-effect-editor>label :is(input,select){width:100%!important;min-width:0!important;box-sizing:border-box;min-height:40px;margin:0!important}\n #nex51AdvancedMount .nex-hb-effect-editor>[data-effect-done]{grid-column:1/-1!important;width:100%!important;min-height:36px;margin:0!important;border-radius:5px;background:#a92837!important;border:1px solid #a92837!important;color:#fff!important}\n @container (max-width:360px){#nex51AdvancedMount .nex-hb-effect-editor{grid-template-columns:minmax(0,1fr)!important}}\n";document.head.append(effectEditorStyle);
 function renderEffects(scope){
  const list=getEffects(scope),id=scope==='main'?'nexHbEffectBonusList':scope==='improvement'?'nexHbImprovementBonusList':'nex53TrailBonusList'+scope;
  const allowProgression=!isArgus()&&isAbilityBonusScope(scope);
  if(!allowProgression)list.forEach(b=>{b.scaling='fixed';b.nexInterval=5;});
  const skills=isArgus()?ARGUS_SKILLS:(api()?.skillNames?.()||FALLBACK_SKILLS);
  const types=bonusOptions(scope);
  $(id).innerHTML=list.map((b,i)=>{
   const editing=effectEditing[scope]===i;
   return '<div class="nex-hb-effect-card" data-effect-scope="'+esc(scope)+'" data-effect-index="'+i+'">'+
     '<div class="nex-hb-effect-head">'+
       '<strong>'+esc(compactEffectLabel(b))+'</strong>'+
       '<span class="nex-hb-effect-actions"><button type="button" class="btn sm" data-effect-edit="'+i+'">'+(editing?'Fechar':'Editar')+'</button><button type="button" class="btn sm" data-effect-remove="'+i+'">Remover</button></span></div>'+
     (editing?'<div class="nex-hb-bonus-grid nex-hb-effect-editor">'+
       '<label>Tipo de bônus<select data-effect-type>'+types.map(([t,label])=>'<option value="'+esc(t)+'"'+(t===b.type?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>'+
       '<label>Valor do bônus<input data-effect-value type="number" min="-999" max="999" step="1" value="'+esc(b.value)+'"></label>'+ 
       (allowProgression?'<label'+(b.scaling!=='nex'?' class="nex-hb-effect-wide"':'')+'>Progressão do bônus<select data-effect-scaling><option value="fixed"'+(b.scaling!=='nex'?' selected':'')+'>Fixo</option><option value="nex"'+(b.scaling==='nex'?' selected':'')+'>A cada X% de NEX</option></select></label>':'')+ 
       (allowProgression&&b.scaling==='nex'?'<label>Intervalo de NEX<select data-effect-nex-interval>'+[5,10,15,20].map(n=>'<option value="'+n+'"'+(Number(b.nexInterval||5)===n?' selected':'')+'>A cada '+n+'% de NEX</option>').join('')+'</select></label>':'')+
       (b.type==='pericia'?'<label class="nex-hb-effect-wide">Perícia beneficiada<select data-effect-skill><option value="">Escolha a perícia</option>'+skills.map(name=>'<option value="'+esc(name)+'"'+(name===b.skill?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>':'')+
       '<button type="button" class="btn primary sm" data-effect-done>Concluir</button></div>':'')+
     '</div>';
  }).join('');
  updateBonusDescription(scope);
 }
 mount.addEventListener('click',e=>{
  const add=e.target.closest('[data-effect-add]');
  if(add){
   const scope=add.dataset.effectAdd,items=getEffects(scope);
   if(items.length>=20){message('Limite de 20 bônus.');return;}
   items.push({type:bonusOptions(scope)[0]?.[0]||'pv',value:1,skill:'',scaling:'fixed',nexInterval:5});effectEditing[scope]=items.length-1;renderEffects(scope);return;
  }
  const row=e.target.closest('[data-effect-scope]');if(!row)return;
  const scope=row.dataset.effectScope,index=Number(row.dataset.effectIndex);
  if(e.target.closest('[data-effect-remove]')){
   getEffects(scope).splice(index,1);
   if(effectEditing[scope]===index)delete effectEditing[scope];
   else if(effectEditing[scope]>index)effectEditing[scope]--;
   renderEffects(scope);return;
  }
  if(e.target.closest('[data-effect-edit]')){
   effectEditing[scope]=effectEditing[scope]===index?null:index;renderEffects(scope);return;
  }
  if(e.target.closest('[data-effect-done]')){
   const item=getEffects(scope)[index];
   if(item.type==='pericia'&&!(api()?.skillNames?.()||FALLBACK_SKILLS).includes(item.skill)){message('Escolha a perícia beneficiada.');return;}
   effectEditing[scope]=null;renderEffects(scope);return;
  }
 });
 mount.addEventListener('input',e=>{
  if(!e.target.matches('[data-effect-value]'))return;
  const row=e.target.closest('[data-effect-scope]');if(!row)return;
  const scope=row.dataset.effectScope,item=getEffects(scope)[Number(row.dataset.effectIndex)];if(!item)return;
  item.value=Math.max(-999,Math.min(999,Number(e.target.value)||0));updateBonusDescription(scope);
 });
 mount.addEventListener('change',e=>{
  const row=e.target.closest('[data-effect-scope]');if(!row)return;
  const scope=row.dataset.effectScope,item=getEffects(scope)[Number(row.dataset.effectIndex)];if(!item)return;
  if(e.target.matches('[data-effect-type]')){if(!bonusOptions(scope).some(([type])=>type===e.target.value))return;if((scope==='improvement'&&IMPROVEMENT_NO_SKILL.includes($('nexHbImprovementTarget').value)||scope==='main'&&cursedNoSkill())&&e.target.value==='pericia')return;item.type=e.target.value;item.skill='';renderEffects(scope);}
  else if(e.target.matches('[data-effect-value]')){item.value=Math.max(-999,Math.min(999,Number(e.target.value)||0));e.target.value=String(item.value);const label=row.querySelector('strong');if(label)label.textContent=compactEffectLabel(item);updateBonusDescription(scope);}
  else if(e.target.matches('[data-effect-skill]')){item.skill=e.target.value;renderEffects(scope);}
  else if(e.target.matches('[data-effect-scaling]')){item.scaling=isAbilityBonusScope(scope)&&e.target.value==='nex'?'nex':'fixed';renderEffects(scope);}
  else if(e.target.matches('[data-effect-nex-interval]')&&isAbilityBonusScope(scope)){item.nexInterval=[5,10,15,20].includes(Number(e.target.value))?Number(e.target.value):5;renderEffects(scope);}
 });
 const effectsValid=items=>items.every(b=>b.type!=='pericia'||(isArgus()?ARGUS_SKILLS:(api()?.skillNames?.()||FALLBACK_SKILLS)).includes(b.skill));
 const effectsLabel=items=>items.map(b=>esc([...EFFECT_TYPES,...CURSED_EXTRA_BONUSES].find(([id])=>id===b.type)?.[1]||b.type)+(b.skill?' ('+esc(b.skill)+')':'')+': '+esc((b.value>=0?'+':'')+b.value)+(b.scaling==='nex'?' a cada '+esc(b.nexInterval||5)+'% de NEX':'')).join(' · ');
 const FALLBACK_SKILLS=['Acrobacia','Adestramento','Artes','Atletismo','Atualidades','Ciências','Crime','Diplomacia','Enganação','Fortitude','Furtividade','Iniciativa','Intimidação','Intuição','Investigação','Luta','Medicina','Ocultismo','Percepção','Pilotagem','Pontaria','Profissão','Reflexos','Religião','Sobrevivência','Tática','Tecnologia','Vontade'];
 function loadSkillChoices(){
   const skills=isArgus()?ARGUS_SKILLS:(api()?.skillNames?.()||FALLBACK_SKILLS);
   const options=skills.filter(name=>typeof name==='string').map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('');
   ['nexHbBonusSkill','nexHbAccessorySkill'].forEach(id=>{$(id).innerHTML='<option value="">Selecione a perícia</option>'+options;});
   $('nex55Skill1').innerHTML='<option value="">Escolha a primeira perícia</option>'+options;
   $('nex55Skill2').innerHTML='<option value="">Escolha a segunda perícia</option>'+options;
 }
 function isGrenadeEditor(){return !isArgus()&&$('nex51Type').value==='item'&&(!!meusBebesContext||tab==='itens'&&formItemTab()==='Geral'&&['Explosivos','Suporte'].includes($('nexHbTag').value));}
 function syncSupportFields(){const tagLabel=$('nexHbGeneralTagLabel');if(tagLabel)tagLabel.textContent=meusBebesContext?'Tipo da granada':'Tag';const grenade=isGrenadeEditor(),tag=$('nexHbTag').value;const panel=$('nexHbSupportFields');if(panel)panel.hidden=!(grenade&&tag==='Suporte');$('nexHbGrenadeTypeField').hidden=!grenade||!!meusBebesContext;$('nexHbGrenadeType').value=tag==='Suporte'?'Suporte':'Explosivos';if(grenade){$('nexHbCursedExplosion').hidden=tag!=='Explosivos';$('nexHbCursedExplosionType').closest('label').hidden=false;$('nexHbEffectBonusFields').hidden=true;$('nexHbEffectBonusHome').hidden=true;}else if($('nex51Type').value==='item'){$('nexHbEffectBonusFields').hidden=false;$('nexHbEffectBonusHome').hidden=false;}}
 $('nexHbGrenadeType').addEventListener('change',()=>{$('nexHbTag').value=$('nexHbGrenadeType').value;syncItemCategoryFields();});
 function syncItemCategoryFields(){
   syncSupportFields();
   $('nex52ItemFields').querySelectorAll('[data-hb-sync]').forEach(control=>{const hidden=$(control.dataset.hbSync);if(hidden)control.value=control.dataset.hbSync==='nexHbTag'&&!meusBebesContext&&control.closest('#nexHbGeneralForm')&&hidden.value==='Suporte'?'Explosivos':hidden.value;});
 }
 function syncParanormalWeaponTier(){
   const cursedWeapon=tab==='paranormal'&&paranormalSection==='itens'&&cursedKind==='Armas Amaldiçoadas'&&$('nex51Type').value==='item';
   $('nex52ItemFields').querySelectorAll('[data-hb-sync="nexHbTier"],#nexHbTier').forEach(select=>{
     const zero=select.querySelector('option[value="0"]');
     if(zero){zero.hidden=cursedWeapon;zero.disabled=cursedWeapon;}
   });
   if(cursedWeapon&&$('nexHbTier').value==='0'){$('nexHbTier').value='I';syncItemCategoryFields();}
 }
 function syncCursedWeaponElement(){
   const isCursedWeapon=tab==='paranormal'&&paranormalSection==='itens'&&cursedKind==='Armas Amaldiçoadas'&&$('nex51Type').value==='item';
   const secondary=$('nexHbWeaponSecondaryType');
   secondary.disabled=isCursedWeapon;
   const normal=[...secondary.options].find(option=>option.value==='Normal');
   if(normal){normal.hidden=isCursedWeapon;normal.disabled=isCursedWeapon;}
   if(isCursedWeapon)secondary.value=$('nexHbElement').value;
 }
  $('nex52ItemFields').addEventListener('input',event=>{const el=event.target.closest('[data-hb-sync]');if(el&&$(el.dataset.hbSync)){$(el.dataset.hbSync).value=el.value;if(el.dataset.hbSync==='nexHbElement')syncCursedWeaponElement();if(el.dataset.hbSync==='nexHbTag'){if($('nex51Type').value==='item'){effectRows=[];effectEditing.main=null;renderEffects('main');}$('nexHbCursedExplosion').hidden=!((isCursedEditor()&&cursedKind==='Itens Paranormais'||$('nex51Type').value==='item'&&tab==='itens'&&formItemTab()==='Geral')&&el.value==='Explosivos');$('nexHbCursedExplosionType').closest('label').hidden=$('nex51Type').value==='item'&&tab==='itens'&&formItemTab()==='Geral';syncSupportFields();}}});
  $('nex52ItemFields').addEventListener('change',event=>{const el=event.target.closest('[data-hb-sync]');if(el&&$(el.dataset.hbSync)){$(el.dataset.hbSync).value=el.value;if(el.dataset.hbSync==='nexHbElement')syncCursedWeaponElement();if(el.dataset.hbSync==='nexHbTag'){if($('nex51Type').value==='item'){effectRows=[];effectEditing.main=null;renderEffects('main');}$('nexHbCursedExplosion').hidden=!((isCursedEditor()&&cursedKind==='Itens Paranormais'||$('nex51Type').value==='item'&&tab==='itens'&&formItemTab()==='Geral')&&el.value==='Explosivos');$('nexHbCursedExplosionType').closest('label').hidden=$('nex51Type').value==='item'&&tab==='itens'&&formItemTab()==='Geral';syncSupportFields();}}});
 function renderItemImprovements(){
   const list=$('nex52ImprovementList');if(!list)return;
   list.innerHTML=customItemImprovements.length?customItemImprovements.map((name,i)=>'<span class="nex-hb-improvement-chip">'+esc(name)+' <button type="button" data-nex52-improvement-remove="'+i+'" aria-label="Remover '+esc(name)+'">×</button></span>').join(''):'<small>Nenhuma melhoria homebrew adicionada.</small>';
 }
 function canonicalCategory(value){if(isArgus())return ARGUS_ITEM_CATEGORIES.includes(value)?value:({'Arma':'Armas','Munição':'Munições e acessórios','Munições':'Munições e acessórios','Proteção':'Armaduras e escudos','Proteções':'Armaduras e escudos','Geral':'Equipamentos','Itens Gerais':'Equipamentos','Itens Amaldiçoados':'Itens mágicos','Item Amaldiçoado':'Itens mágicos'}[value]||'Equipamentos');return ITEM_CATEGORIES.includes(value)?value:({'Arma':'Armas','Munição':'Munições','Proteção':'Proteções','Item Amaldiçoado':'Itens Amaldiçoados'}[value]||'Geral');}

 const ARGUS_CARD_TYPES=['Fera-praga','Fera','Fera Mágica','Fera Mística','Fera Elemental','Humanoide','Humanoide Amaldiçoado','Aberração','Morto-vivo','Morto-vivo Guerreiro','Elemental','Predador Sombrio','Construto','Construto Mágico','Construto Ancestral','Réptil Monstruoso','Espírito','Espírito Elemental','Gigante','Gigante Elemental','Dragão Menor','Planta Predatória','Entidade Natural','Entidade Abissal','Entidade do Véu'];
 const argusCardKey=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'-');
 const argusCardType=value=>ARGUS_CARD_TYPES.find(v=>argusCardKey(v)===argusCardKey(value))||'';
 const THREAT_BG={
  Sangue:{file:'sangue-carta.webp',color:'#c43850'},
  Morte:{file:'morte-carta.webp',color:'#a4a5ae'},
  Conhecimento:{file:'conhecimento-carta.webp',color:'#d4b450'},
  Energia:{file:'energia-carta.webp',color:'#b282db'},
  Medo:{file:'medo-carta.webp',color:'#e3e3e9'},
  'Transmissão':{file:'transmissao-carta.webp',color:'#67bf94'},
  Realidade:{file:'realidade-carta.webp',color:'#c3a9a6'}
 };
 const ordemThreatCardStyle=document.createElement('style');
 ordemThreatCardStyle.textContent=`
 #nex51AdvancedMount[data-homebrew-system="Ordem Paranormal"] #nex52ThreatFields[data-nex-npc="false"] .nex-hb-threat-edit-header{background-image:linear-gradient(90deg,rgba(12,8,13,.62),rgba(18,10,17,.28)),var(--nex-threat-bg)!important;background-size:cover!important;background-position:center!important;}
 #nex51AdvancedMount[data-homebrew-system="Ordem Paranormal"] .nex52-card-threat{background-image:linear-gradient(100deg,rgba(12,8,13,.84),rgba(12,8,13,.38)),var(--nex-threat-card-bg)!important;background-size:cover!important;background-position:center!important;}
 `;
 document.head.append(ordemThreatCardStyle);
 const simpleSpellStyle=document.createElement('style');simpleSpellStyle.textContent=`
 #homebrewScreen #nex52Editor.argus-simple-spell #nex52RitualFields{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;width:100%!important;grid-column:1/-1}
 #homebrewScreen #nex52Editor.argus-simple-spell #nex52RitualFields>label{min-width:0!important;width:100%!important;margin:0!important;grid-column:auto!important}
 #homebrewScreen #nex52Editor.argus-simple-spell #nex52RitualFields>label[hidden],#homebrewScreen #nex52Editor.argus-simple-spell #nex55TypeField{display:none!important}
 #homebrewScreen #nex52Editor.argus-simple-spell :is(#nex53NameField,#nex55DescriptionField,#nexHbEffectBonusHome,.nex53-ritual-image){grid-column:1/-1!important;width:100%!important}
 #homebrewScreen #nex52Editor.argus-simple-spell #nex52RitualFields :is(input,select){max-width:100%;min-width:0}
 @media(max-width:440px){#homebrewScreen #nex52Editor.argus-simple-spell #nex52RitualFields{gap:8px!important}}
 `;document.head.append(simpleSpellStyle);
 const argusCardStyle=document.createElement('style');
 argusCardStyle.textContent=`
 #homebrewScreen .nex52-form #nex52ThreatFields.nex-hb-threat-editor[data-argus-homebrew-type],.nex-hb-threat-sheet[data-argus-homebrew-type]{background-color:#130e12!important;background-image:none!important;}
 #homebrewScreen .nex52-form #nex52ThreatFields.nex-hb-threat-editor[data-argus-homebrew-type] .nex-hb-threat-edit-header,.nex-hb-threat-sheet[data-argus-homebrew-type] .nex-hb-threat-sheet-head{background-image:linear-gradient(90deg,rgba(12,8,13,.68),rgba(18,10,17,.22)),var(--art,none)!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;}

 #homebrewScreen #nex52ThreatFields[data-argus-homebrew-type] .nex-hb-threat-edit-header{background-image:linear-gradient(90deg,rgba(12,8,13,.78),rgba(18,10,17,.36)),var(--art)!important;background-size:cover!important;background-position:center!important;}
 #homebrewScreen .nex52-card-threat[data-argus-homebrew-type]{background-image:linear-gradient(100deg,rgba(12,8,13,.84),rgba(12,8,13,.38)),var(--art)!important;background-size:cover!important;background-position:center!important;}
 .nex-hb-threat-sheet[data-argus-homebrew-type] .nex-hb-threat-sheet-head{background-image:linear-gradient(90deg,rgba(16,9,14,.7),rgba(19,10,16,.42)),var(--art)!important;background-size:cover!important;background-position:center!important;}
 `;document.head.append(argusCardStyle);
 const argusThreatVitalsStyle=document.createElement('style');
 argusThreatVitalsStyle.textContent=`
#homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor{position:relative!important;display:block!important;padding:0!important;height:42px!important;min-height:42px!important;box-sizing:border-box!important}
#homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor .nex-hb-pv-center{display:grid!important;place-items:center!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;box-sizing:border-box!important;gap:0!important;cursor:text}
#homebrewScreen #nex52ThreatFields #nexHbThreatPvMeasure{display:block!important;width:max-content!important;max-width:100%!important;margin:0!important;padding:0!important;white-space:nowrap!important;text-align:center!important;font-size:17px!important;font-weight:800!important;line-height:1!important;color:#fff!important;letter-spacing:normal!important;pointer-events:none}
#homebrewScreen .nex52-form #nex52ThreatFields .nex-hb-threat-vital-editor #nexHbThreatPvAlias{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-width:0!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important;opacity:0!important;cursor:text!important;appearance:textfield!important;-moz-appearance:textfield!important}
#homebrewScreen #nex52ThreatFields .nex-hb-pv-center:focus-within{outline:1px solid #ffffff99;outline-offset:-3px;border-radius:5px}
#nexHbThreatPvAlias::-webkit-inner-spin-button,#nexHbThreatPvAlias::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
/* Keep the existing editor, but size visible fields to the full available width.
   Match the specificity of the shared threat-form rules. */
#homebrewScreen #nex51AdvancedMount[data-homebrew-system="Argus D20"] .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
#homebrewScreen #nex51AdvancedMount[data-homebrew-system="Ordem Paranormal"] .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
#homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major>label{width:100%!important;min-width:0!important;margin:0!important;box-sizing:border-box!important;align-self:stretch!important}
#homebrewScreen #nex51AdvancedMount[data-homebrew-system="Argus D20"] #nex52ThreatFields .nex-hb-threat-edit-major>label[hidden]{display:none!important}
#homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) #nex52ThreatFields[data-nex-npc="false"] :is(.nex-hb-threat-heading-info,.nex-hb-threat-heading-badges){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:center!important;width:100%!important;box-sizing:border-box!important}
#homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) #nex52ThreatFields[data-nex-npc="false"] :is(.nex-hb-threat-heading-info,.nex-hb-threat-heading-badges)>label{width:100%!important;min-width:0!important;min-height:32px!important;box-sizing:border-box!important;margin:0!important;justify-content:space-between!important}
#homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) #nex52ThreatFields[data-nex-npc="false"] :is(.nex-hb-threat-heading-info,.nex-hb-threat-heading-badges) select{flex:1 1 0!important;max-width:none!important;min-width:0!important;text-align:right!important}
#homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) #nex52ThreatFields #nexHbThreatPvMeasure{position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;line-height:20px!important}
@media(max-width:610px){
 #homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) .nex52-form #nex52ThreatFields .nex-hb-threat-edit-major{grid-template-columns:1fr!important}
}
@media(max-width:460px){
 #homebrewScreen #nex51AdvancedMount:is([data-homebrew-system="Argus D20"],[data-homebrew-system="Ordem Paranormal"]) #nex52ThreatFields[data-nex-npc="false"] :is(.nex-hb-threat-heading-info,.nex-hb-threat-heading-badges){grid-template-columns:minmax(0,1fr)!important}
}#nexArgusThreatLevel{min-width:64px}#nexArgusThreatLevel[hidden]{display:none!important}`;
 document.head.append(argusThreatVitalsStyle);
 function ensureArgusCardStyles(){
  const id='argusThreatBackgrounds';
  if(!document.getElementById(id)){
   const link=document.createElement('link');link.id=id;link.rel='stylesheet';link.href='./argus-threat-backgrounds.css?v=20261212cards7';document.head.append(link);
  }
 }
 function updateThreatBackground(){
  if(isArgus())ensureArgusCardStyles();
  const key=$('nexHbThreatElement').value;
  const bg=THREAT_BG[key]||THREAT_BG.Medo;
  const panel=$('nex52ThreatFields');
  if(isArgus()&&$('nex51Type').value==='ameaca'){
   panel.dataset.argusHomebrewType=argusCardKey(argusCardType($('nex52CreatureType').value));
   panel.style.setProperty('--nex-threat-bg','var(--art,none)');
   panel.style.setProperty('--nex-threat-accent','#a92837');
   panel.dataset.threatElement=key;return;
  }
  delete panel.dataset.argusHomebrewType;
  panel.style.setProperty('--nex-threat-bg',isArgus()||$('nex51Type').value==='npc'?'none':'url("./assets/rituais/'+bg.file+'")');
  panel.style.setProperty('--nex-threat-accent',bg.color);
  panel.dataset.threatElement=key;
 }
 $('nexHbThreatElement').addEventListener('change',updateThreatBackground);
 $('nex52CreatureType').addEventListener('change',updateThreatBackground);
 let threatImage='';
 function showThreatEditorTab(tabId){
  mount.querySelectorAll('[data-threat-editor-tab]').forEach(btn=>btn.setAttribute('aria-selected',String(btn.dataset.threatEditorTab===tabId)));
  mount.querySelectorAll('[data-threat-editor-panel]').forEach(panel=>{panel.hidden=panel.dataset.threatEditorPanel!==tabId;});
 }
 $('nex52ThreatFields').addEventListener('click',event=>{
  const button=event.target.closest('[data-threat-editor-tab]');
  if(button)showThreatEditorTab(button.dataset.threatEditorTab);
 });
 $('nexHbThreatFile').addEventListener('change',event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>450000){message('Use uma imagem PNG, JPG ou WebP de até 450 KB.');event.target.value='';return;}
  const reader=new FileReader();
  reader.onload=()=>{const src=String(reader.result||'');if(src.length>650000){message('Imagem muito grande.');return;}threatImage=src;$('nexHbThreatPreview').src=src;$('nexHbThreatPreview').hidden=false;$('nexHbThreatRemovePhoto').hidden=false;};
  reader.readAsDataURL(file);
 });
 $('nexHbThreatRemovePhoto').addEventListener('click',()=>{threatImage='';$('nexHbThreatPreview').hidden=true;$('nexHbThreatPreview').removeAttribute('src');$('nexHbThreatFile').value='';$('nexHbThreatRemovePhoto').hidden=true;});
 let threatActions=[];
 let threatRituals=[];
 let showThreatRitualPicker=false;
 let threatRitualSearch='';
 let npcSkillRows=[];
 const argusAutoTestStyle=document.createElement('style');
 argusAutoTestStyle.textContent='#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .argus-auto-test-line{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;min-height:42px!important;padding:6px 10px!important}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .argus-auto-test-line>input[data-nex-threat-test]{display:none!important}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .argus-auto-test-line>[data-threat-auto-test]{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-end!important;gap:6px!important;flex:0 0 auto!important;margin-left:auto!important;white-space:nowrap!important}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .argus-auto-test-line>[data-threat-auto-test]>input{width:48px!important;max-width:48px!important;min-width:48px!important;flex:0 0 48px!important;border:1px solid #62404a!important;border-radius:5px!important;background:#201a1d!important;color:#fff!important;text-align:center!important;padding:6px 2px!important}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .argus-auto-test-line>[data-threat-auto-test]>strong{font-size:13px!important;white-space:nowrap!important}';
 argusAutoTestStyle.textContent+='#homebrewScreen #nex51AdvancedMount:not([data-native-hb="1"]) #nex52ThreatFields[data-nex-npc="false"] .nex-hb-threat-status-edit .nex-hb-threat-inline-section:has([data-nex-threat-test]),#homebrewScreen #nex51AdvancedMount:not([data-native-hb="1"]) #nex52ThreatFields[data-nex-npc="false"] .nex-hb-threat-status-edit .nex-hb-threat-inline-section:has([data-nex-threat-text="presencaPerturbadora"]){margin:10px 18px!important;padding:12px!important;border:1px solid #51303a!important;border-radius:7px!important;background:#191316!important;box-sizing:border-box!important}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .nex-hb-threat-status-edit .nex-hb-threat-inline-section:has([data-nex-threat-test]) h4,#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .nex-hb-threat-status-edit .nex-hb-threat-inline-section:has([data-nex-threat-text="presencaPerturbadora"]) h4{font-size:14px!important;padding-bottom:8px;border-bottom:1px solid #51303a}#homebrewScreen #nex51AdvancedMount #nex52ThreatFields .nex-hb-threat-status-edit .nex-hb-threat-inline-section:has([data-nex-threat-test]) .nex-hb-threat-edit-line{background:#110e10!important;border:1px solid #422c33!important;border-radius:5px!important}';
 document.head.append(argusAutoTestStyle);
 const usesStandardTests=()=>isArgus()||(!nativeSystem()&&$('nex51Type').value==='ameaca');
 const argusFixedTestKey=name=>THREAT_TESTS.find(([,n])=>n===name)?.[0];
 const argusEditableSkills=()=>npcSkillsForSystem().filter(name=>!isArgus()||!argusFixedTestKey(name));
 const argusTestBonus=raw=>{const m=String(raw??'').trim().match(/^(?:\d+d20)?\s*([+-]?\s*\d+)?$/i);return m?num((m[1]||'0').replace(/\s/g,''),-99,99,0):0;};
 const argusEditorSkillBonus=name=>{const key=usesStandardTests()&&argusFixedTestKey(name);return key?argusTestBonus(mount.querySelector('[data-nex-threat-test="'+key+'"]')?.value):npcSkillRows.find(r=>r.name===name)?.bonus??0;};
 function refreshThreatTestDice(){
  const attrs=currentNpcAttributes();
  for(const [key,name] of THREAT_TESTS){
   const field=mount.querySelector('[data-nex-threat-test="'+key+'"]');if(!field)continue;
   let wrap=field.parentElement.querySelector('[data-threat-auto-test]');
   if(!wrap){wrap=document.createElement('span');wrap.dataset.threatAutoTest=key;wrap.style.cssText='display:flex;align-items:center;gap:5px;justify-content:flex-end;flex:0 0 auto';const dice=document.createElement('strong');const bonus=document.createElement('input');bonus.type='number';bonus.min='-99';bonus.max='99';bonus.step='1';bonus.style.cssText='width:58px!important;min-width:0!important;text-align:center;padding:6px!important';bonus.setAttribute('aria-label','Bônus de '+name);const icon=document.createElement('img');icon.src=NPC_D20_ICON;icon.alt='';icon.style.cssText='width:24px;height:26px;object-fit:contain';wrap.append(dice,bonus,icon);field.after(wrap);
    bonus.addEventListener('input',()=>{if(!usesStandardTests())return;const value=num(bonus.value,-99,99,0),dice=npcSkillDice({name},currentNpcAttributes());field.value=dice.count+'d20'+(value>=0?'+':'')+value;wrap.children[0].textContent=dice.count+'d20'+(value>=0?' +':'');refreshNpcAttackTestPreviews();});
   }
   // Keep legacy custom test expressions editable rather than overwriting them.
   const raw=String(field.value||'').trim();
   const auto=isArgus()||(usesStandardTests()&&field.dataset.standardTestMode!=='manual'&&/^(?:\d+d20)?\s*(?:[+-]?\s*\d+)?$/i.test(raw));
   field.hidden=auto;field.type=auto?'hidden':'text';field.style.setProperty('display',auto?'none':'block','important');wrap.hidden=!auto;wrap.style.setProperty('display',auto?'flex':'none','important');field.parentElement.classList.toggle('argus-auto-test-line',auto);
   if(!auto)continue;
   const bonus=argusTestBonus(field.value),dice=npcSkillDice({name},attrs),formula=dice.count+'d20'+(bonus>=0?'+':'')+bonus;
   wrap.children[0].textContent=dice.count+'d20'+(bonus>=0?' +':'');wrap.children[0].title=dice.keepLowest?'Usar o menor dado':'Usar o maior dado';wrap.children[1].value=bonus;field.value=formula;
  }
 }
 function renderNpcSkills(){
   const root=$('nexHbNpcSkillsList');
   if(!root)return;
   const attrs=currentNpcAttributes();
   root.innerHTML=npcSkillRows.length?npcSkillRows.map((row,index)=>{
     const dice=npcSkillDice(row,attrs);
     const tip='Atributo '+npcAttrLabel(dice.attribute)+' '+dice.value+': '+dice.count+'d20'+(dice.keepLowest?' (usar o menor)':' (usar o maior)');
     return '<div class="nex-hb-npc-skill-row nex-hb-npc-skill-inline" data-npc-skill-index="'+index+'">'+
       '<select data-npc-skill-name aria-label="Perícia do NPC">'+
       argusEditableSkills().map(skill=>'<option value="'+esc(skill)+'"'+(skill===row.name?' selected':'')+'>'+esc(skill)+'('+esc(npcAttrLabel(npcSkillAttr(skill)))+')</option>').join('')+
       '</select>'+
       '<span class="nex-hb-npc-dice-formula" title="'+esc(tip)+'">'+
         '<span class="nex-hb-npc-dice-auto" data-npc-auto-dice>'+esc(dice.count)+'d20</span>'+
         '<span class="nex-hb-npc-bonus-sign">'+(row.bonus<0?'':'+')+'</span>'+
         '<input type="number" data-npc-skill-bonus min="-99" max="99" step="1" value="'+esc(row.bonus)+'" aria-label="Valor do bônus da perícia">'+
         '<img class="nex-hb-npc-d20-image" src="'+NPC_D20_ICON+'" alt="" aria-hidden="true">'+
       '</span>'+
       '<button type="button" class="btn sm" data-npc-skill-remove="'+index+'" aria-label="Excluir '+esc(row.name)+'">Excluir</button>'+
     '</div>';
   }).join(''):'<p class="nex-hb-npc-skills-empty">Nenhuma perícia selecionada.</p>';
   $('nexHbNpcAddSkill').disabled=npcSkillRows.length>=argusEditableSkills().length;
   refreshThreatTestDice();
 }
  $('nexHbNpcAddSkill').addEventListener('click',()=>{
   if(npcSkillRows.length>=argusEditableSkills().length)return;
   const name=argusEditableSkills().find(s=>!npcSkillRows.some(row=>row.name===s));
   if(!name)return;
   npcSkillRows.push({name,bonus:5});
   renderNpcSkills();
   refreshNpcAttackTestPreviews();
 });
 $('nexHbNpcSkillsList').addEventListener('change',event=>{
   const row=event.target.closest('[data-npc-skill-index]');
   if(!row)return;
   const index=Number(row.dataset.npcSkillIndex),entry=npcSkillRows[index];
   if(!entry)return;
   if(event.target.matches('[data-npc-skill-name]')){
     const name=event.target.value;
     if(!argusEditableSkills().includes(name)||npcSkillRows.some((other,i)=>i!==index&&other.name===name)){
       message('Escolha uma perícia diferente para cada linha.');
       renderNpcSkills();
       return;
     }
     entry.name=name;
   }else if(event.target.matches('[data-npc-skill-bonus]')){
     entry.bonus=num(event.target.value,-99,99,0);
     renderNpcSkills();
   }
   refreshNpcAttackTestPreviews();
 });
 // Alterações nos atributos atualizam imediatamente os dados de todas as perícias.
 $('nex52ThreatFields').querySelectorAll('[data-nex-threat-attr]').forEach(input=>{
   input.addEventListener('input',()=>{
     if(isThreatType($('nex51Type').value)){renderNpcSkills();refreshNpcAttackTestPreviews();}
   });
 });
 $('nexHbNpcSkillsList').addEventListener('click',event=>{
   const button=event.target.closest('[data-npc-skill-remove]');
   if(!button)return;
   npcSkillRows.splice(Number(button.dataset.npcSkillRemove),1);
   renderNpcSkills();
   refreshNpcAttackTestPreviews();
 });
 let openThreatActionIndex=null;
 // Shared visual standard: Argus-style cards and category tabs for homebrew threats.
 const standardThreatUI=()=>isArgus()||(!nativeSystem()&&$('nex51Type').value==='ameaca');
 let argusActiveGroup='Combate';
 let openNpcAttackDescriptionIndex=null;
 function refreshNpcAttackTestPreviews(){
  const root=$('nexHbThreatActions');
  if(!root||!isThreatType($('nex51Type').value))return;
  const attributes=currentNpcAttributes();
  root.querySelectorAll('[data-npc-attack-test-preview]').forEach(el=>{
   const index=Number(el.dataset.npcAttackTestPreview);
   const name=threatActions[index]?.testSkill;
   if(!npcSkillsForSystem().includes(name)){el.textContent='';el.hidden=true;return;}
   const trained=npcSkillRows.find(row=>row.name===name);
   const bonus=argusEditorSkillBonus(name);
   const dice=npcSkillDice({name},attributes);
   el.textContent=dice.count+'d20'+(bonus>=0?'+':'')+bonus+' · '+npcAttrLabel(dice.attribute)+' '+dice.value+' · '+(trained?'Treinado':'Não treinado');
   el.title=dice.keepLowest?'Atributo 0: role 2d20 e use o menor resultado':'Use o maior resultado dos dados';
   el.hidden=false;
  });
  if(standardThreatUI())root.querySelectorAll('[data-argus-card-test]').forEach(el=>{const name=threatActions[Number(el.dataset.argusCardTest)]?.testSkill;if(!npcSkillsForSystem().includes(name))return;const dice=npcSkillDice({name},attributes),bonus=argusEditorSkillBonus(name);el.textContent=dice.count+'d20'+(bonus>=0?'+':'')+bonus;});
 }
 function threatRitualCatalog(){
  try{
   if(isArgus()){
    const official=(window.D20X_ARGUS_SUPPLEMENTS?.spells||[]).map(m=>({name:m.name,element:m.element,circle:Number(m.level)||1,source:'Argus D20',description:[m.type,m.cost!=null?m.cost+' MANA':'',m.test,m.damage?'Resultado: '+m.damage:'',m.note,m.resistance].filter(Boolean).join(' · ')}));
    const custom=read().filter(r=>r.type==='ritual').map(r=>({name:r.name,element:r.argusData?.element||r.element,circle:Number(r.argusData?.grade||r.circle)||1,source:'Homebrew',description:[r.argusData?.cost!=null?r.argusData.cost+' MANA':'',r.description,r.argusData?.damage||r.ritualDice].filter(Boolean).join(' · ')}));
    return [...official,...custom].filter(r=>r.name);
   }
   const list=typeof window.NEX_RITUAL_CATALOG==='function'?window.NEX_RITUAL_CATALOG():[];
   return Array.isArray(list)?list.filter(r=>r&&r.name).map(r=>({
     name:String(r.name||''),element:String(r.element||''),circle:Number(r.circle)||1,
     source:String(r.source||''),description:String(r.description||'')
   })):[];
  }catch(e){return [];}
 }
 const ritualKey=r=>[r.name,r.element,r.circle].join('|');
 function renderThreatRitualPicker(){
  const root=$('nexHbThreatRitualPicker');
  if(!root)return;
  root.hidden=!showThreatRitualPicker;
  if(!showThreatRitualPicker){root.innerHTML='';return;}
  const catalog=threatRitualCatalog();
  const query=threatRitualSearch.toLocaleLowerCase('pt-BR').trim();
  const matches=catalog.filter(r=>!query||[r.name,r.element,r.source,String(r.circle)].join(' ').toLocaleLowerCase('pt-BR').includes(query));
  root.innerHTML='<div class="nex-hb-threat-ritual-search"><label>Pesquisar '+(isArgus()?'magias':'rituais')+'<input type="search" data-threat-ritual-search placeholder="Nome, elemento, '+(isArgus()?'grau':'círculo')+' ou fonte" value="'+esc(threatRitualSearch)+'"></label>'+
   '<button type="button" class="btn sm" data-threat-close-ritual>Fechar</button></div>'+
   '<div class="nex-hb-threat-ritual-results">'+(matches.length?matches.slice(0,160).map(r=>{
    const key=ritualKey(r),selected=threatRituals.some(item=>ritualKey(item)===key);
    return '<button type="button" class="nex-hb-threat-ritual-choice" data-threat-pick-ritual="'+esc(key)+'"'+(selected?' disabled':'')+'>'+
      '<strong>'+esc(r.name)+'</strong><small>'+esc(r.element)+' · '+r.circle+(isArgus()?'º grau':'º círculo')+' · '+esc(r.source)+(selected?' · Adicionado':'')+'</small></button>';
   }).join(''):'<p>Nenhuma '+(isArgus()?'magia encontrada':'opção de ritual encontrada')+' no catálogo.</p>')+'</div>';
 }
 const argusActionsStyle=document.createElement('style');
 argusActionsStyle.textContent='#nexHbThreatActions.argus-action-editor .nex-hb-npc-action-buttons{display:flex!important;gap:6px!important;flex-wrap:wrap!important}#nexHbThreatActions.argus-action-editor .nex-hb-npc-action-buttons>button{background:#a92837!important;border:1px solid #a92837!important;color:#fff!important;border-radius:4px!important;padding:7px 10px!important}#nexHbThreatActions.argus-action-editor .argus-action-wide{grid-column:1/-1!important}#nexHbThreatActions.argus-action-editor .argus-attack-dice input,#nexHbThreatActions.argus-action-editor .argus-attack-dice select{box-sizing:border-box!important;width:100%!important;min-width:0!important;border:1px solid #53333e!important;border-radius:5px!important;padding:7px!important;background:#171215!important;color:#fff!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-summary{display:flex!important;align-items:flex-start!important;gap:8px!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-toggle{flex:1!important;min-width:0!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-controls{display:flex!important;gap:6px!important;flex-wrap:wrap!important;justify-content:flex-end!important}';
 argusActionsStyle.textContent+="#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-editor:has(.argus-attack-card-content){background:#191316!important;border:1px solid #51303a!important;border-left:3px solid #a92837!important;border-radius:7px!important;margin:8px 0!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-summary:has(.argus-attack-card-content){position:relative!important;padding:12px!important;gap:8px!important;align-items:flex-start!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-toggle:has(.argus-attack-card-content){display:flex!important;align-items:flex-start!important;text-align:left!important;gap:8px!important;padding:0!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-toggle:has(.argus-attack-card-content)>span:last-child{color:#e46b7a!important;font-size:17px!important;align-self:flex-start!important;padding:0 3px!important}#nexHbThreatActions .argus-attack-card-content{display:flex!important;flex-direction:column!important;gap:7px!important;flex:1!important;min-width:0!important;text-align:left!important}#nexHbThreatActions .argus-attack-name{font-size:15px!important;font-weight:750!important;color:#fff!important;line-height:1.25!important}#nexHbThreatActions .argus-attack-meta{display:flex!important;flex-wrap:wrap!important;gap:4px 9px!important;color:#b9a8ae!important;font-size:11px!important}#nexHbThreatActions .argus-attack-meta>span:first-child{color:#edabb4!important}#nexHbThreatActions .argus-attack-stats{display:flex!important;flex-wrap:wrap!important;gap:6px!important}#nexHbThreatActions .argus-attack-stats>span{display:flex!important;flex-direction:column!important;gap:3px!important;background:#110e10!important;border:1px solid #422c33!important;border-radius:5px!important;padding:6px 10px!important;min-width:64px!important}#nexHbThreatActions .argus-attack-stats small{font-size:10px!important;color:#b9a8ae!important}#nexHbThreatActions .argus-attack-stats b{font-size:14px!important;color:#fff!important;font-weight:700!important}#nexHbThreatActions .argus-attack-stats>span:nth-child(2) b{color:#f19ca8!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-summary:has(.argus-attack-card-content) .nex-hb-threat-action-controls button{padding:5px 8px!important;font-size:11px!important;min-height:28px!important} @media(max-width:560px){#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-summary:has(.argus-attack-card-content){flex-wrap:wrap!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-toggle:has(.argus-attack-card-content){flex-basis:100%!important}#nexHbThreatActions.argus-action-editor .nex-hb-threat-action-summary:has(.argus-attack-card-content) .nex-hb-threat-action-controls{margin-left:auto!important}}";
 argusActionsStyle.textContent+="#nexHbThreatActions.argus-action-editor .argus-combat-group{margin:0 0 20px!important;padding:0!important}#nexHbThreatActions.argus-action-editor .argus-combat-group>header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:8px 0!important;border-bottom:1px solid #51303a!important;margin-bottom:9px!important}#nexHbThreatActions.argus-action-editor .argus-combat-group>header h4{margin:0!important;font-size:15px!important;color:#fff!important}#nexHbThreatActions .argus-combat-group>header h4 small{color:#bca5ac!important;font-size:11px!important;margin-left:6px!important;font-weight:400!important}#nexHbThreatActions.argus-action-editor .argus-combat-group>header button{background:#a92837!important;border:1px solid #a92837!important;color:white!important;border-radius:4px!important;padding:6px 9px!important;font-size:11px!important}#nexHbThreatActions .argus-combat-empty{color:#a9989f!important;font-size:12px!important;padding:8px 0!important}#nexHbThreatActions .argus-ability-card-content{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:5px!important;flex:1!important;min-width:0!important;text-align:left!important}#nexHbThreatActions .argus-ability-card-content strong{font-size:14px!important;color:white!important}#nexHbThreatActions .argus-ability-card-content small{color:#bca5ac!important;font-size:11px!important}#nexHbThreatActions .argus-ability-effect{border:1px solid #51303a!important;background:#110e10!important;border-radius:4px!important;padding:4px 8px!important;font-size:11px!important;color:#bca5ac!important}#nexHbThreatActions .argus-ability-effect b{color:#f19ca8!important;margin-left:5px!important}#nexHbThreatActions .nex-hb-threat-action-editor:has(.argus-ability-card-content){background:#191316!important;border-left:3px solid #a92837!important;border-radius:7px!important}#nexHbThreatActions .nex-hb-threat-action-toggle:has(.argus-ability-card-content){display:flex!important;align-items:flex-start!important;text-align:left!important;gap:8px!important}#nexHbThreatActions .nex-hb-threat-action-toggle:has(.argus-ability-card-content)>span:last-child{color:#e46b7a!important;align-self:flex-start!important}";
 argusActionsStyle.textContent+="#nexHbThreatActions.argus-action-editor .argus-combat-group{margin:0 0 8px!important;border:1px solid #51303a!important;border-radius:6px!important;overflow:hidden!important;background:#151113!important}#nexHbThreatActions .argus-group-tab{display:flex!important;align-items:center!important;gap:8px!important;width:100%!important;padding:11px 13px!important;background:#21171b!important;border:0!important;color:#fff!important;text-align:left!important;cursor:pointer!important}#nexHbThreatActions .argus-group-tab strong{font-size:14px!important}#nexHbThreatActions .argus-group-tab small{color:#c4aeb5!important;font-size:11px!important}#nexHbThreatActions .argus-group-tab>span:last-child{margin-left:auto!important;color:#e46b7a!important;font-size:17px!important}#nexHbThreatActions .argus-group-tab[aria-expanded=true]{border-bottom:1px solid #a92837!important}#nexHbThreatActions .argus-combat-group-body{padding:10px!important}#nexHbThreatActions .argus-combat-group-body[hidden]{display:none!important}#nexHbThreatActions .argus-group-add{display:flex!important;justify-content:flex-end!important;margin-bottom:8px!important}#nexHbThreatActions .argus-group-add button{background:#a92837!important;border:1px solid #a92837!important;color:#fff!important;border-radius:4px!important;padding:6px 9px!important;font-size:11px!important}";
 argusActionsStyle.textContent+="#nexHbThreatActions.argus-action-editor .argus-group-tabs{display:flex!important;flex-wrap:wrap!important;gap:8px!important;margin:0 0 12px!important}#nexHbThreatActions.argus-action-editor .argus-group-tabs button{background:#21191c!important;border:1px solid #51343d!important;color:#d7c4ca!important;border-radius:6px!important;padding:9px 15px!important;font-size:13px!important;font-weight:600!important;cursor:pointer!important}#nexHbThreatActions.argus-action-editor .argus-group-tabs button[aria-selected=true]{background:#a92837!important;border-color:#c64b59!important;color:white!important}#nexHbThreatActions.argus-action-editor .argus-combat-group[hidden]{display:none!important}#nexHbThreatActions.argus-action-editor .argus-combat-group{border:0!important;background:transparent!important}#nexHbThreatActions.argus-action-editor .argus-combat-group-body{padding:0!important}";
 argusActionsStyle.textContent+='#nex51AdvancedMount .d20x-hb-threat-buttons{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:5px!important}#nex51AdvancedMount .d20x-hb-threat-buttons .nex52-open{width:auto!important;min-width:0!important;padding:6px 9px!important;font-size:11px!important;background:#a92837!important;color:#fff!important;border-radius:4px!important}';
 argusActionsStyle.textContent+='#nex52Detail.d20x-threat-readonly .nex52-dialog-actions label,#nex52Detail.d20x-threat-readonly #nex52Apply{display:none!important}#nex52Detail.d20x-threat-readonly .nex52-dialog-actions{justify-content:flex-end!important}#nex52Detail.d20x-threat-readonly .d20x-static-roll{cursor:default!important;pointer-events:none!important}';
 document.head.append(argusActionsStyle);
 function argusAttackDiceFields(key,raw){
  const value=String(raw||'').trim(),match=value.match(/^(\d+)d(2|3|4|6|8|10|12|20|100)([+-]\d+)?$/i),flat=/^\d+$/.test(value);
  const type=match?match[2]:flat?'fixed':value?'custom':'',qty=match?match[1]:'1',bonus=match?Number(match[3]||0):flat?Number(value):0;
  const options=[['',key==='effectDice'?'Sem rolagem':'Sem dano'],...([2,3,4,6,8,10,12,20,100].map(n=>[String(n),'D'+n])),['fixed','Fixo'],['custom','Personalizado']];
  return '<span class="argus-attack-dice" data-argus-attack-dice="'+key+'" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr);gap:6px;align-items:end"><span><small>Quantidade</small><input type="number" data-dice-qty min="1" max="30" step="1" value="'+qty+'" aria-label="Quantidade de dados"></span><span><small>Dado</small><select data-dice-type aria-label="Tipo de dado">'+options.map(([v,l])=>'<option value="'+v+'"'+(v===type?' selected':'')+'>'+l+'</option>').join('')+'</select></span><span><small>Bônus</small><input type="number" data-dice-bonus min="-999" max="999" step="1" value="'+bonus+'" aria-label="Bônus da rolagem"></span><input data-dice-custom maxlength="80" value="'+esc(value)+'" aria-label="Fórmula personalizada" style="grid-column:1/-1;'+(type==='custom'?'':'display:none!important;')+'"><small data-dice-preview style="grid-column:1/-1">'+esc(value||(key==='effectDice'?'Sem rolagem':'Sem dano'))+'</small></span>';
 }
 function renderThreatActions(){
  const el=$('nexHbThreatActions');if(!el)return;
  const npc=isThreatType($('nex51Type').value);
  const kindFor=a=>a.kind==='attack'||a.kind==='ability'?a.kind:(a.damage||a.secondaryDamage?'attack':'ability');
  const row=(a,i)=>{
   const expanded=openThreatActionIndex===i;
   const kind=kindFor(a);
   const title=[a.action,a.name||'Sem nome'].filter(Boolean).join(' — ');
   const attackFields=npc?[
     ['name','Nome do ataque'],['action','Tipo de ação'],['subtitle','Arma / subtítulo'],['range','Alcance'],
     ['test','Teste (perícia)'],['critical','Crítico'],['damage','Dano'],['damageType','Tipo do dano'],
     ['secondaryDamage','Dano secundário'],['secondaryType','Tipo do dano secundário'],['effect','Descrição']
   ]:[['name','Nome'],['action','Tipo de ação'],['test','Teste (opcional)'],['damage','Dano'],['secondaryDamage','Dano secundário'],['secondaryType','Tipo do dano secundário'],['range','Alcance'],['effect','Descrição']];
   const abilityFields=npc?(standardThreatUI()?[['name','Nome da habilidade'],['action','Ativação'],['test','Teste (opcional)'],['effectKind','Tipo de efeito'],['effectDice','Dados e bônus do efeito'],['effect','Descrição']]:[['name','Nome da habilidade'],['test','Teste (perícia)'],['effect','Descrição']]):[['name','Nome da habilidade'],['action','Ativação (opcional)'],['test','Rolagem (opcional)'],['effect','Descrição']];
   const fields=npc&&kind==='ability'?abilityFields:attackFields;
   const skillOptions=isArgus()?ARGUS_SKILLS:kind==='ability'?NPC_SKILLS:['Luta','Pontaria','Ocultismo'];
   const selectField=(k,options,current)=>'<select data-threat-key="'+k+'">'+
      options.map(option=>'<option value="'+esc(option)+'"'+(option===current?' selected':'')+'>'+esc(option||'Selecionar')+'</option>').join('')+'</select>';
   const npcTestSkill=isArgus()&&a.testSkill==='Luta'?'Artes Marciais':isArgus()&&a.testSkill==='Ocultismo'?'Arcanismo':a.testSkill||'';
   const skillEntry=skillOptions.includes(npcTestSkill)?{name:npcTestSkill,bonus:argusEditorSkillBonus(npcTestSkill)}:null;
   const npcTestPreview=skillEntry?npcSkillDice(skillEntry,currentNpcAttributes()).count+'d20'+
      (skillEntry.bonus>=0?'+':'')+skillEntry.bonus:'';
   const isNpcAttack=npc&&kind==='attack';
   const isNpcAbility=npc&&kind==='ability';
   const descriptionOpen=(isNpcAttack||isNpcAbility)&&openNpcAttackDescriptionIndex===i&&!expanded;
   const compactSummary=standardThreatUI()&&isNpcAttack?
     '<span class="argus-attack-card-content"><strong class="argus-attack-name">'+esc(a.name||'Novo ataque')+'</strong><span class="argus-attack-meta"><span>'+esc(a.action||'Padrão')+'</span>'+ (a.subtitle?'<span>'+esc(a.subtitle)+'</span>':'')+(a.range?'<span>'+esc(a.range)+'</span>':'')+'</span><span class="argus-attack-stats"><span><small>'+esc(npcTestSkill||'Teste')+'</small><b data-argus-card-test="'+i+'">'+esc(npcTestPreview||'—')+'</b></span><span><small>Dano'+(a.damageType?' · '+esc(a.damageType):'')+'</small><b>'+esc(a.damage||'—')+'</b></span><span><small>Crítico</small><b>'+esc(a.critical||'20')+'</b></span>'+(a.secondaryDamage?'<span><small>'+esc(a.secondaryType||'Dano secundário')+'</small><b>'+esc(a.secondaryDamage)+'</b></span>':'')+'</span></span>':
     isNpcAttack?
     '<span class="nex-hb-npc-attack-summary"><strong>'+esc((a.action||'Padrão').toUpperCase())+' ◆ '+esc((a.name||'Novo ataque').toUpperCase())+'</strong>'+
       (a.subtitle||a.range?'<span>'+esc((a.subtitle||'').toUpperCase())+' '+esc(a.range||'')+'</span>':'')+
       '<small>'+esc(npcTestSkill||(isArgus()?'Artes Marciais':'Luta'))+' '+esc(npcTestPreview||'—')+', crítico '+esc(a.critical||'20')+
       ' | Dano '+esc(a.damage||'—')+' '+esc((a.damageType||'Corte').toLowerCase())+'</small></span>':
     standardThreatUI()&&isNpcAbility?'<span class="argus-ability-card-content"><strong>'+esc(a.name||'Nova habilidade')+'</strong><small>'+esc(a.action||(isArgus()?'Passiva':'Habilidade'))+(npcTestSkill?' · '+esc(npcTestSkill)+' '+esc(npcTestPreview):'')+'</small>'+(a.effectDice?'<span class="argus-ability-effect">'+esc(a.effectKind||'Efeito')+' <b>'+esc(a.effectDice)+'</b></span>':'')+'</span>':
     isNpcAbility?'<span class="nex-hb-npc-attack-summary"><strong>HABILIDADE ◆ '+esc((a.name||'Nova habilidade').toUpperCase())+'</strong>'+
       (isArgus()?'<small>'+esc(a.action||'Passiva')+(a.effectDice?' · '+esc(a.effectKind||'Efeito')+': '+esc(a.effectDice):'')+'</small>':'')+(npcTestSkill?'<small>'+esc(npcTestSkill)+' '+esc(npcTestPreview||'—')+'</small>':'')+'</span>':
     '<strong>'+esc(title)+'</strong>';
   return '<div class="nex-hb-threat-action-editor'+((isNpcAttack||isNpcAbility)?' nex-hb-npc-attack-editor':'')+'" data-threat-row="'+i+'">'+
    '<div class="nex-hb-threat-action-summary">'+
      '<button type="button" class="nex-hb-threat-action-toggle" data-threat-toggle="'+i+'" aria-expanded="'+((isNpcAttack||isNpcAbility)?descriptionOpen:expanded)+'">'+compactSummary+'<span aria-hidden="true">'+(((isNpcAttack||isNpcAbility)?descriptionOpen:expanded)?'⌃':'⌄')+'</span></button>'+
      (!expanded?'<div class="nex-hb-threat-action-controls"><button type="button" class="btn sm" data-threat-edit="'+i+'">Editar</button><button type="button" class="btn sm" data-threat-delete="'+i+'">Excluir</button></div>':'')+
    '</div>'+
    (descriptionOpen?'<div class="nex-hb-npc-attack-description"><strong>Descrição</strong><p>'+esc(a.effect||'Nenhuma descrição cadastrada.').replace(/\n/g,'<br>')+'</p></div>':'')+
    (expanded?'<div class="nex-hb-threat-action-fields"><div class="nex-hb-threat-grid">'+
     fields.map(([k,label])=>'<label'+(standardThreatUI()&&['effect','effectDice','damage','secondaryDamage'].includes(k)?' class="argus-action-wide"':'')+'>'+(npc&&k==='test'&&kind==='attack'?'Teste (perícia)':label)+
      (npc&&k==='test'?
        selectField('testSkill',['',...skillOptions,...(!isArgus()&&npcTestSkill&&!skillOptions.includes(npcTestSkill)?[npcTestSkill]:[])],npcTestSkill)+
        (npcTestPreview?'<small class="nex-hb-npc-test-preview" data-npc-attack-test-preview="'+i+'">'+esc(npcTestPreview)+'</small>':'<small class="nex-hb-npc-test-preview" data-npc-attack-test-preview="'+i+'" hidden></small>'):
       standardThreatUI()&&kind==='ability'&&k==='action'?selectField('action',[...new Set(['Passiva','Padrão','Movimento','Completa','Reação','Livre','Gatilho',a.action].filter(Boolean))],a.action||'Passiva'):
       standardThreatUI()&&k==='effectKind'?selectField(k,[...new Set(['Outro','Cura de PV','Dano','Bônus',...(isArgus()?['Recuperar MANA']:[]),a.effectKind].filter(Boolean))],a.effectKind||'Outro'):
       npc&&kind==='attack'&&k==='action'?
        selectField('action',['','Padrão','Movimento','Completa','Reação','Livre',...(a.action&&!['Padrão','Movimento','Completa','Reação','Livre'].includes(a.action)?[a.action]:[])],a.action||''):
       npc&&kind==='attack'&&k==='range'?
        selectField('range',['','Corpo a corpo','Pessoal','Toque','Curto','Médio','Longo','Extremo','Ilimitado',...(a.range&&!['Corpo a corpo','Pessoal','Toque','Curto','Médio','Longo','Extremo','Ilimitado'].includes(a.range)?[a.range]:[])],a.range||''):
       standardThreatUI()&&['damage','secondaryDamage','effectDice'].includes(k)?argusAttackDiceFields(k,a[k]):
       k==='effect'?'<textarea data-threat-key="'+k+'" maxlength="1000" rows="3">'+esc(a[k]||'')+'</textarea>':
       k==='damageType'?selectField('damageType',isArgus()?ARGUS_DAMAGE:['Corte','Perfuração','Impacto','Balístico','Fogo','Frio','Eletricidade','Químico','Mental','Sangue','Morte','Conhecimento','Energia','Medo','Outros',...(a.damageType&&!['Corte','Perfuração','Impacto','Balístico','Fogo','Frio','Eletricidade','Químico','Mental','Sangue','Morte','Conhecimento','Energia','Medo','Outros'].includes(a.damageType)?[a.damageType]:[])],a.damageType||'Corte'):
       k==='secondaryType'?'<select data-threat-key="secondaryType" aria-label="Tipo do dano secundário">'+
         [...new Set((isArgus()?['Normal',...ARGUS_DAMAGE]:['Normal','Corte','Perfuração','Impacto','Balístico','Fogo','Frio','Eletricidade','Químico','Mental','Sangue','Morte','Conhecimento','Energia','Medo','Outros',a.secondaryType]).filter(Boolean))].map(option=>'<option value="'+esc(option)+'"'+(option===(a.secondaryType||'Normal')?' selected':'')+'>'+esc(option)+'</option>').join('')+
         '</select>':
       '<input data-threat-key="'+k+'" maxlength="90" value="'+esc(a[k]||'')+'">')+'</label>').join('')+
     '</div><div class="nex-hb-threat-action-controls"><button type="button" class="btn primary sm" data-threat-save="'+i+'">Salvar '+(npc&&kind==='ability'?'habilidade':'ataque')+'</button><button type="button" class="btn sm" data-threat-delete="'+i+'">Excluir</button></div></div>':'')+
    '</div>';
  };
  if(npc){
   const spellCards=threatRituals.map((r,i)=>
       '<div class="nex-hb-threat-action-editor nex-hb-threat-ritual-row">'+
       '<div class="nex-hb-threat-action-summary">'+
       '<details class="nex-hb-ritual-collapse"><summary aria-label="Mostrar ou esconder descrição '+(isArgus()?'da magia':'do ritual')+' '+esc(r.name)+'"><span class="nex-hb-ritual-chevron" aria-hidden="true">▸</span><span class="nex-hb-threat-ritual-name"><strong>'+(isArgus()?'MAGIA':'RITUAL')+' ◆ '+esc(r.name.toUpperCase())+'</strong><small>'+esc(r.element)+' · '+r.circle+(isArgus()?'º grau':'º círculo')+(r.source?' · '+esc(r.source):'')+'</small></span></summary>'+
       (r.description?'<p class="nex-hb-threat-ritual-description">'+esc(r.description)+'</p>':'<p class="nex-hb-threat-ritual-description">Sem descrição cadastrada.</p>')+'</details>'+
       '<button type="button" class="btn sm" data-threat-remove-ritual="'+i+'">Excluir</button></div></div>'
     ).join('');
   if(standardThreatUI()){
    const magicLabel=isArgus()?'Magias':'Rituais';
    const group=(title,button,contents,count)=>'<section class="argus-combat-group" data-argus-panel="'+title+'" '+(argusActiveGroup===title?'':'hidden')+'><div class="argus-combat-group-body"><div class="argus-group-add">'+button+'</div>'+(contents||'<p class="argus-combat-empty">Nenhum registro adicionado.</p>')+'</div></section>';
    const attacks=threatActions.map((a,i)=>({a,i})).filter(({a})=>kindFor(a)==='attack');
    const abilities=threatActions.map((a,i)=>({a,i})).filter(({a})=>kindFor(a)==='ability');
    el.innerHTML='<nav class="argus-group-tabs" role="tablist">'+['Combate','Habilidades','Magias'].map(title=>'<button type="button" role="tab" data-argus-group="'+title+'" aria-selected="'+(argusActiveGroup===title)+'">'+(title==='Magias'?magicLabel:title)+'</button>').join('')+'</nav>'+group('Combate','<button type="button" class="btn sm" data-npc-add-kind="attack">+ Adicionar ataque</button>',attacks.map(({a,i})=>row(a,i)).join(''),attacks.length)+
     group('Habilidades','<button type="button" class="btn sm" data-npc-add-kind="ability">+ Adicionar habilidade</button>',abilities.map(({a,i})=>row(a,i)).join(''),abilities.length)+
     group('Magias','<button type="button" class="btn sm" data-threat-add-ritual>+ Adicionar '+(isArgus()?'magia':'ritual')+'</button>','<div id="nexHbThreatRitualPicker" class="nex-hb-threat-ritual-picker" hidden></div>'+spellCards+(!threatRituals.length?'<p class="argus-combat-empty">'+(isArgus()?'Nenhuma magia adicionada.':'Nenhum ritual adicionado.')+'</p>':''),threatRituals.length);
   }else{
    el.innerHTML='<div class="nex-hb-npc-action-buttons"><button type="button" class="btn sm" data-npc-add-kind="ability">+ Adicionar habilidade</button><button type="button" class="btn sm" data-npc-add-kind="attack">+ Adicionar ataque</button><button type="button" class="btn sm" data-threat-add-ritual>+ Adicionar Ritual</button></div><div id="nexHbThreatRitualPicker" class="nex-hb-threat-ritual-picker" hidden></div>'+threatActions.map((a,i)=>row(a,i)).join('')+spellCards;
   }
  }else el.innerHTML=threatActions.map(row).join('');
  el.classList.toggle('argus-action-editor',standardThreatUI());
  if(npc)refreshNpcAttackTestPreviews();
  if(npc)renderThreatRitualPicker();
 }
 function readThreatSheet(){
  const attributes={};THREAT_ATTRS.forEach(([k])=>{attributes[k]=num(mount.querySelector('[data-nex-threat-attr="'+k+'"]').value,0,6,1);});
  if(isArgus())attributes.mag=num(mount.querySelector('[data-nex-threat-attr="mag"]')?.value,0,99,1);
  const out={element:$('nexHbThreatElement').value,attributes,actions:threatActions.map(a=>({...a})),rituals:threatRituals.map(r=>({...r})),npcSkills:normalizeNpcSkills(npcSkillRows)};
  THREAT_NUMERIC.forEach(([k])=>{out[k]=Number(mount.querySelector('[data-nex-threat-number="'+k+'"]').value)||0;});
  out.pv=Number($('nexHbThreatPvAlias').value)||0;
  refreshThreatTestDice();
  THREAT_TESTS.forEach(([k])=>{out[k]=mount.querySelector('[data-nex-threat-test="'+k+'"]').value;});
  THREAT_TEXT.forEach(([k])=>{out[k]=mount.querySelector('[data-nex-threat-text="'+k+'"]').value;});
  return out;
 }
 function populateThreatSheet(x){
  const data=normalizeThreat({threatSheet:x||{}});
  $('nexHbThreatElement').value=isArgus()&&!ARGUS_ELEMENTS.includes(data.element)?'Sem elemento':data.element;
  const mag=mount.querySelector('[data-nex-threat-attr="mag"]');if(mag)mag.value=data.attributes.mag??1;
  updateThreatBackground();
  THREAT_ATTRS.forEach(([k])=>{mount.querySelector('[data-nex-threat-attr="'+k+'"]').value=data.attributes[k];});
  THREAT_NUMERIC.forEach(([k])=>{mount.querySelector('[data-nex-threat-number="'+k+'"]').value=data[k];});
  $('nexHbThreatPvAlias').value=data.pv;$('nexHbThreatPvMeasure').textContent=String(data.pv)+' PV';
  THREAT_TESTS.forEach(([k,name])=>{const field=mount.querySelector('[data-nex-threat-test="'+k+'"]');field.value=data[k];const raw=String(data[k]||'').trim(),match=raw.match(/^(\d+)d20/i);field.dataset.standardTestMode=(!raw||(/^(?:\d+d20)?\s*(?:[+-]?\s*\d+)?$/i.test(raw)&&(!match||Number(match[1])===npcSkillDice({name},data.attributes).count)))?'auto':'manual';});
  THREAT_TEXT.forEach(([k])=>{mount.querySelector('[data-nex-threat-text="'+k+'"]').value=data[k];});
  npcSkillRows=data.npcSkills.map(row=>({...row}));
  if(isArgus()){for(const [k,name] of THREAT_TESTS){const old=npcSkillRows.find(row=>row.name===name);if(old&&!String(data[k]||'').trim())mount.querySelector('[data-nex-threat-test="'+k+'"]').value=String(old.bonus);}npcSkillRows=npcSkillRows.filter(row=>!argusFixedTestKey(row.name));}
  renderNpcSkills();
  threatActions=data.actions.map(a=>({...a}));threatRituals=data.rituals.map(r=>({...r}));showThreatRitualPicker=false;threatRitualSearch='';openThreatActionIndex=null;openNpcAttackDescriptionIndex=null;renderThreatActions();
 }
 $('nexHbThreatPvAlias').addEventListener('focus',event=>{event.target.select();});
 $('nexHbThreatPvAlias').addEventListener('input',()=>{const input=$('nexHbThreatPvAlias');mount.querySelector('[data-nex-threat-number="pv"]').value=input.value;$('nexHbThreatPvMeasure').textContent=(input.value||'0')+' PV';});
 mount.querySelector('[data-nex-threat-number="pv"]').addEventListener('input',event=>{$('nexHbThreatPvAlias').value=event.target.value;$('nexHbThreatPvMeasure').textContent=(event.target.value||'0')+' PV';});
 $('nexHbThreatAddAction').addEventListener('click',()=>{
  const npc=$('nex51Type').value==='npc';
  if(threatActions.length>=12){message('Limite de 12 habilidades/ações para esta ficha.');return;}
  threatActions.push({kind:'attack',name:'Nova ação',action:'Padrão',test:'',damage:'',secondaryDamage:'',secondaryType:'Normal',range:'',effect:''});openThreatActionIndex=threatActions.length-1;renderThreatActions();
 });
 function updateArgusAttackDice(event){
  const group=event.target.closest('[data-argus-attack-dice]'),row=event.target.closest('[data-threat-row]');
  if(!group||!row||!standardThreatUI())return;
  const action=threatActions[Number(row.dataset.threatRow)];if(!action)return;
  const type=group.querySelector('[data-dice-type]').value,qty=num(group.querySelector('[data-dice-qty]').value,1,30,1),bonus=num(group.querySelector('[data-dice-bonus]').value,-999,999,0),custom=group.querySelector('[data-dice-custom]');
  const value=type==='custom'?custom.value:type==='fixed'?String(bonus):type?qty+'d'+type+(bonus>0?'+'+bonus:bonus<0?String(bonus):''):'';
  custom.style.setProperty('display',type==='custom'?'block':'none','important');
  group.querySelector('[data-dice-preview]').textContent=value||(group.dataset.argusAttackDice==='effectDice'?'Sem rolagem':'Sem dano');
  action[group.dataset.argusAttackDice]=value;
 }
 $('nexHbThreatActions').addEventListener('input',updateArgusAttackDice);
 $('nexHbThreatActions').addEventListener('change',updateArgusAttackDice);
 $('nexHbThreatActions').addEventListener('change',event=>{
  const row=event.target.closest('[data-threat-row]'),field=event.target.closest('select[data-threat-key]');
  if(row&&field&&threatActions[Number(row.dataset.threatRow)]){
   threatActions[Number(row.dataset.threatRow)][field.dataset.threatKey]=field.value;
   if(field.dataset.threatKey==='testSkill')renderThreatActions();
  }
 });
 $('nexHbThreatActions').addEventListener('input',event=>{
  const row=event.target.closest('[data-threat-row]'),field=event.target.closest('[data-threat-key]');
  if(row&&field&&threatActions[Number(row.dataset.threatRow)])threatActions[Number(row.dataset.threatRow)][field.dataset.threatKey]=field.value;
 });
 $('nexHbThreatActions').addEventListener('input',event=>{
  if(!event.target.matches('[data-threat-ritual-search]'))return;
  threatRitualSearch=event.target.value;
  const start=event.target.selectionStart;
  renderThreatRitualPicker();
  const input=$('nexHbThreatActions').querySelector('[data-threat-ritual-search]');
  if(input){input.focus();try{input.setSelectionRange(start,start);}catch(e){}}
 });
 $('nexHbThreatActions').addEventListener('click',event=>{
  const btn=event.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-argus-group')){
   argusActiveGroup=btn.dataset.argusGroup;
   $('nexHbThreatActions').querySelectorAll('[data-argus-group]').forEach(tab=>tab.setAttribute('aria-selected',String(tab.dataset.argusGroup===argusActiveGroup)));
   $('nexHbThreatActions').querySelectorAll('[data-argus-panel]').forEach(panel=>panel.hidden=panel.dataset.argusPanel!==argusActiveGroup);
   return;
  }
  if(btn.hasAttribute('data-threat-add-ritual')){
   if(!isThreatType($('nex51Type').value))return;
   showThreatRitualPicker=!showThreatRitualPicker;threatRitualSearch='';
   renderThreatRitualPicker();return;
  }
  if(btn.hasAttribute('data-threat-close-ritual')){
   showThreatRitualPicker=false;renderThreatRitualPicker();return;
  }
  if(btn.hasAttribute('data-threat-pick-ritual')){
   const picked=threatRitualCatalog().find(r=>ritualKey(r)===btn.dataset.threatPickRitual);
   if(!picked||threatRituals.some(r=>ritualKey(r)===ritualKey(picked)))return;
   if(threatRituals.length>=80){message('Limite de 80 rituais por ameaça.');return;}
   threatRituals.push({...picked});showThreatRitualPicker=false;threatRitualSearch='';
   renderThreatActions();return;
  }
  if(btn.hasAttribute('data-threat-remove-ritual')){
   threatRituals.splice(Number(btn.dataset.threatRemoveRitual),1);renderThreatActions();return;
  }
  if(btn.hasAttribute('data-npc-add-kind')){
   if(threatActions.length>=12){message('Limite de 12 habilidades e ataques para esta ficha.');return;}
   const kind=btn.dataset.npcAddKind;
   if(kind!=='ability'&&kind!=='attack')return;
   threatActions.push({kind,name:kind==='ability'?'Nova habilidade':'Agredir',action:kind==='attack'?'Padrão':standardThreatUI()?'Passiva':'',effectDice:'',effectKind:'Outro',subtitle:'',critical:'20',damageType:isArgus()?'Cortante':'Corte',test:'',testSkill:kind==='attack'?(isArgus()?'Artes Marciais':'Luta'):'',damage:'',secondaryDamage:'',secondaryType:'Normal',range:kind==='attack'?'Corpo a corpo':'',effect:''});
   openThreatActionIndex=standardThreatUI()?threatActions.length-1:null;openNpcAttackDescriptionIndex=null;renderThreatActions();return;
  }
  if(btn.hasAttribute('data-threat-delete')){
    const index=Number(btn.dataset.threatDelete);
    threatActions.splice(index,1);
    if(openThreatActionIndex===index)openThreatActionIndex=null;
    else if(openThreatActionIndex!==null&&openThreatActionIndex>index)openThreatActionIndex--;
    if(openNpcAttackDescriptionIndex===index)openNpcAttackDescriptionIndex=null;
    else if(openNpcAttackDescriptionIndex!==null&&openNpcAttackDescriptionIndex>index)openNpcAttackDescriptionIndex--;
    renderThreatActions();return;
  }
  if(btn.hasAttribute('data-threat-save')){
    const index=Number(btn.dataset.threatSave);
    const action=threatActions[index];
    if(!action||!cut(action.name,90)){message('Informe um nome para a ação.');return;}
    openThreatActionIndex=null;renderThreatActions();return;
  }
  if(btn.hasAttribute('data-threat-toggle')){
    const index=Number(btn.dataset.threatToggle);
    const action=threatActions[index];
    if(isThreatType($('nex51Type').value)&&(action?.kind==='attack'||action?.kind==='ability')){
      openNpcAttackDescriptionIndex=openNpcAttackDescriptionIndex===index?null:index;
      openThreatActionIndex=null;
    }else{
      openThreatActionIndex=openThreatActionIndex===index?null:index;
    }
    renderThreatActions();return;
  }
  if(btn.hasAttribute('data-threat-edit')){
    const index=Number(btn.dataset.threatEdit);
    openThreatActionIndex=index;
    openNpcAttackDescriptionIndex=null;
    renderThreatActions();return;
  }
 });
 function threatDetails(item){
  if(nativeSystem()&&Object.keys(item.nativeFields||{}).length)return nativeThreatDetails(item);
  const t=normalizeThreat(item);
  const threatBg=THREAT_BG[t.element]||THREAT_BG.Medo;
  const block=(label,value)=>'<div class="nex-hb-threat-stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
  const note=(label,value)=>value?'<section class="nex-hb-threat-info"><h4>'+esc(label)+'</h4><p>'+esc(value).replace(/\n/g,'<br>')+'</p></section>':'';
  const staticTest=(label,v)=>'<div class="nex-hb-threat-skill-line"><span>'+esc(label)+'</span><strong>'+esc(v||'—')+'</strong></div>';
  const statusGroup=(title,content)=>'<section class="nex-hb-threat-info d20x-standard-status-group" style="background:#191316;border:1px solid #51303a;border-radius:7px;padding:12px"><h4>'+esc(title)+'</h4>'+content+'</section>';
  const statPanel='<div class="nex-hb-threat-attribute-bar">'+THREAT_ATTRS.map(([k,label])=>block(k.toUpperCase(),t.attributes[k])).join('')+'</div>'+
    '<div class="nex-hb-threat-main-stats">'+block('Defesa',t.defense)+block('Deslocamento',t.deslocamento||'—')+block('PV máximos',t.pv)+'</div>'+
    (item.type==='npc'||isArgus()?'':statusGroup('Presença perturbadora','<p>'+esc(t.presencaPerturbadora||'—').replace(/\n/g,'<br>')+'</p>'))+
    (item.type==='npc'?'':(
      statusGroup('Testes de resistência',[['Fortitude',t.fortitude],['Reflexos',t.reflexos],['Vontade',t.vontade]].map(([label,v])=>staticTest(label,v)).join(''))+
      statusGroup('Sentidos',[['Iniciativa',t.iniciativa],['Percepção',t.percepcao]].map(([label,v])=>staticTest(label,v)).join('')+note('Sentidos especiais',t.sentidos))+note('Resistências',t.resistencias)+note('Imunidades',t.imunidades)+note('Vulnerabilidades',t.vulnerabilidades)
    ));
  const npcSkillsPanel=(item.type==='npc'||isArgus()&&item.type==='ameaca')?
    '<h4>Perícias</h4>'+(t.npcSkills.length?t.npcSkills.map((row,index)=>{
      const dice=npcSkillDice(row,t.attributes);
      const formula=dice.count+'d20'+(row.bonus>=0?'+':'')+row.bonus;
      const name=row.name+'('+npcAttrLabel(dice.attribute)+')';
      return '<div class="nex-hb-npc-roll-row">'+
        '<button type="button" class="nex-hb-npc-roll" data-npc-roll="'+index+'" aria-label="Rolar '+esc(name)+' '+esc(formula)+'">'+
          '<span class="nex-hb-npc-roll-name">'+esc(name)+'</span>'+
          '<span class="nex-hb-npc-roll-expression">'+esc(formula)+'</span>'+
          '<img class="nex-hb-npc-d20-image" src="'+NPC_D20_ICON+'" alt="" aria-hidden="true">'+
        '</button></div>';
    }).join(''):'<p>Nenhuma perícia selecionada.</p>')+'<p class="nex-hb-npc-roll-result" id="nexHbNpcRollResult" role="status" aria-live="polite" hidden></p>':'';
  const actionDiceButton=(label,source,index,field)=>{
   const formula=String(source||'').trim();
   if(!formula)return '';
   const valid=extractNpcDiceFormula(formula);
   if(!valid)return '<div class="nex-hb-action-info"><span>'+esc(label)+': </span>'+esc(formula)+'</div>';
   return '<button type="button" class="nex-hb-action-roll" data-npc-action-roll="'+index+'" data-npc-action-field="'+field+'" aria-label="Rolar '+esc(label)+' '+esc(valid)+'">'+
      '<span>'+esc(label)+': <strong>'+esc(formula)+'</strong></span>'+
      '<img class="nex-hb-npc-d20-image" src="'+NPC_D20_ICON+'" alt="" aria-hidden="true">'+
    '</button>';
  };
  const npcTestFor=a=>{
   const name=a.testSkill;
   if(!name||!npcSkillsForSystem().includes(name))return null;
   const key=(isArgus()||item.type==='ameaca')&&argusFixedTestKey(name);const skill=key?{name,bonus:argusTestBonus(t[key])}:t.npcSkills.find(row=>row.name===name)||{name,bonus:0};
   const dice=npcSkillDice(skill,t.attributes);
   return {name,dice,bonus:skill.bonus,formula:dice.count+'d20'+(skill.bonus>=0?'+':'')+skill.bonus};
  };
  const renderCombatAction=(a,index)=>'<div class="nex-hb-threat-action"><strong>'+esc(a.name)+'</strong>'+
    (a.action?'<p>'+esc(a.action)+'</p>':'')+
    (item.type==='npc'&&npcTestFor(a)?
      '<button type="button" class="nex-hb-action-roll" data-npc-action-roll="'+index+'" data-npc-action-field="skillTest"><span>'+esc(npcTestFor(a).name)+': <strong>'+esc(npcTestFor(a).formula)+'</strong></span><img class="nex-hb-npc-d20-image" src="'+NPC_D20_ICON+'" alt="" aria-hidden="true"></button>':
      actionDiceButton('Teste',a.test,index,'test'))+
    actionDiceButton('Dano',a.damage,index,'damage')+
    actionDiceButton('Dano secundário',a.secondaryDamage,index,'secondaryDamage')+
    (a.secondaryType&&a.secondaryDamage?'<p>Tipo: '+esc(a.secondaryType)+'</p>':'')+
    (a.range?'<p>Alcance: '+esc(a.range)+'</p>':'')+
    (a.effect?'<p>'+esc(a.effect)+'</p>':'')+
    (extractNpcDiceFormula(a.effect)?actionDiceButton('Rolar efeito',a.effect,index,'effect'):'')+
    '<p class="nex-hb-action-roll-result" role="status" aria-live="polite" hidden></p></div>';
  const renderNpcAbility=(a,index)=>{
   const skill=npcTestFor(a);
   const test=skill?'<button type="button" class="nex-hb-npc-inline-roll" data-npc-action-roll="'+index+'" data-npc-action-field="skillTest">'+esc(skill.name)+' '+esc(skill.formula)+' <img src="'+NPC_D20_ICON+'" alt="" aria-hidden="true"></button>':
     (a.test?actionDiceButton('Teste',a.test,index,'test'):'');
   return '<div class="nex-hb-threat-action nex-hb-npc-attack-sheet">'+
     '<div class="nex-hb-npc-attack-title">HABILIDADE ◆ '+esc((a.name||'Nova habilidade').toUpperCase())+'</div>'+
     (test?'<div class="nex-hb-npc-attack-stats">'+test+'</div>':'')+
     (a.effect?'<p class="nex-hb-npc-ability-description">'+esc(a.effect).replace(/\n/g,'<br>')+'</p>':'')+
     ((isArgus()||item.type==='ameaca')&&a.action?'<p>'+esc(a.action)+'</p>':'')+
     ((isArgus()||item.type==='ameaca')&&a.effectDice?actionDiceButton(a.effectKind==='Outro'?'Rolar efeito':a.effectKind,a.effectDice,index,'effectDice'):(extractNpcDiceFormula(a.effect)?actionDiceButton('Rolar descrição',a.effect,index,'effect'):''))+
     '<p class="nex-hb-action-roll-result" role="status" aria-live="polite" hidden></p></div>';
  };
  const renderNpcAttack=(a,index)=>{
   const skill=npcTestFor(a);
   const top='<div class="nex-hb-npc-attack-title">'+esc((a.action||'Padrão').toUpperCase())+' ◆ '+esc((a.name||'Agredir').toUpperCase())+'</div>';
   const weapon=a.subtitle||'';
   const line=weapon||a.range?'<div class="nex-hb-npc-attack-subtitle">'+(weapon?'<strong>'+esc(weapon.toUpperCase())+'</strong> ':'')+esc(a.range||'')+'</div>':'';
   const test=skill?
     '<button type="button" class="nex-hb-npc-inline-roll" data-npc-action-roll="'+index+'" data-npc-action-field="skillTest">'+esc(skill.name)+' '+esc(skill.formula)+' <img src="'+NPC_D20_ICON+'" alt="" aria-hidden="true"></button>':
     (a.test?actionDiceButton('Teste',a.test,index,'test'):'');
   const damage=a.damage?
     '<button type="button" class="nex-hb-npc-inline-roll" data-npc-action-roll="'+index+'" data-npc-action-field="damage">Dano '+esc(a.damage)+' '+esc((a.damageType||'Corte').toLowerCase())+' <img src="'+NPC_D20_ICON+'" alt="" aria-hidden="true"></button>':'';
   return '<div class="nex-hb-threat-action nex-hb-npc-attack-sheet">'+top+line+
     '<div class="nex-hb-npc-attack-stats">'+test+
     (test?'<span class="nex-hb-npc-attack-critical">, crítico '+esc(a.critical||'20')+'</span>':'')+
     (test&&damage?'<span class="nex-hb-npc-attack-divider"> | </span>':'')+damage+'</div>'+
     (a.secondaryDamage?actionDiceButton('Dano secundário',a.secondaryDamage,index,'secondaryDamage'):'')+
     (a.secondaryDamage&&a.secondaryType?'<p>'+esc(a.secondaryType)+'</p>':'')+
     (a.effect?'<p>'+esc(a.effect)+'</p>':'')+
     (extractNpcDiceFormula(a.effect)?actionDiceButton('Rolar efeito',a.effect,index,'effect'):'')+
     '<p class="nex-hb-action-roll-result" role="status" aria-live="polite" hidden></p></div>';
  };
  const ritualsPanel=isThreatType(item.type)&&t.rituals.length?
   '<section class="nex-hb-npc-action-group"><h4>'+(isArgus()?'Magias':'Rituais')+'</h4>'+
    t.rituals.map(r=>'<details class="nex-hb-threat-action nex-hb-npc-attack-sheet nex-hb-ritual-collapse"><summary aria-label="Mostrar ou esconder descrição '+(isArgus()?'da magia':'do ritual')+' '+esc(r.name)+'"><span class="nex-hb-ritual-chevron" aria-hidden="true">▸</span><span><strong class="nex-hb-npc-attack-title">'+(isArgus()?'MAGIA':'RITUAL')+' ◆ '+esc(r.name.toUpperCase())+'</strong><small>'+esc(r.element)+' · '+r.circle+(isArgus()?'º grau':'º círculo')+(r.source?' · '+esc(r.source):'')+'</small></span></summary>'+
     (r.description?'<p>'+esc(r.description)+'</p>':'<p>Sem descrição cadastrada.</p>')+'</details>').join('')+'</section>':'';
  const combatPanel=isThreatType(item.type)?
    ['ability','attack'].map(kind=>{
     const entries=t.actions.map((a,index)=>({a,index})).filter(({a})=>(a.kind==='attack'||a.kind==='ability'?a.kind:(a.damage||a.secondaryDamage?'attack':'ability'))===kind);
     return '<section class="nex-hb-npc-action-group"><h4>'+(kind==='ability'?'Habilidades':'Ataques')+'</h4>'+
        (entries.length?entries.map(({a,index})=>kind==='attack'?renderNpcAttack(a,index):renderNpcAbility(a,index)).join(''):'<p>Nenhum registro cadastrado.</p>')+'</section>';
    }).join('')+ritualsPanel:(t.actions.length?t.actions.map(renderCombatAction).join(''):'<p>Nenhuma ação cadastrada.</p>');
  const descriptionPanel=note('Descrição',item.description)+(item.type==='npc'?'':note('Enigma de Medo',t.enigma));
  const argusArt=isArgus()&&item.type==='ameaca'&&argusCardType(item.creatureType);
  return '<section class="nex-hb-threat-sheet'+(item.type==='npc'?' nex-hb-npc-preview':'')+'" data-nex-threat-preview '+(argusArt?'data-argus-homebrew-type="'+esc(argusCardKey(argusArt))+'" ':'')+'style="--nex-threat-bg:'+(argusArt?'var(--art,none)':isArgus()||item.type==='npc'?'none':'url(&quot;./assets/rituais/'+esc(threatBg.file)+'&quot;)')+';--nex-threat-accent:'+esc(isArgus()?'#a92837':threatBg.color)+'">'+
   '<div class="nex-hb-threat-sheet-head">'+(item.image?'<img class="nex-hb-threat-avatar" src="'+esc(item.image)+'" alt="Imagem de '+esc(LABEL[item.type])+'">':'')+
     '<div><small>'+esc(item.type==='npc'?'NPC HOMEBREW':'AMEAÇA HOMEBREW')+'</small><h2>'+esc(item.name)+'</h2>'+(item.type==='npc'?'':'<p>'+esc(item.creatureType)+' · '+esc(item.size)+'</p><span>'+esc(t.element)+(isArgus()?' · Nível ':' · VD ')+esc(item.vd)+'</span>')+'</div></div>'+
   '<div class="nex-hb-threat-pv">'+esc(t.pv)+' PV</div>'+
   '<nav class="nex-hb-threat-tabs" role="tablist" aria-label="Seções da ficha"><button type="button" data-threat-preview-tab="status" aria-selected="true">STATUS</button><button type="button" data-threat-preview-tab="combate" aria-selected="false">'+'HABILIDADES/COMBATE'+'</button><button type="button" data-threat-preview-tab="descricao" aria-selected="false">DESCRIÇÃO</button></nav>'+
   '<div class="nex-hb-threat-panel" data-threat-preview-panel="status">'+statPanel+npcSkillsPanel+'</div>'+
   '<div class="nex-hb-threat-panel" data-threat-preview-panel="combate" hidden>'+combatPanel+'</div>'+
   '<div class="nex-hb-threat-panel" data-threat-preview-panel="descricao" hidden>'+descriptionPanel+'</div></section>';
 }
 // Expressões simples de dados nas habilidades: 1d20, 2d6+3, 1d8+1d4, etc.
 function extractNpcDiceFormula(value){
  const text=String(value||'');
  const match=text.match(/(?:^|[^\w])((?:\d{1,2}d(?:2|3|4|6|8|10|12|20|100)(?:\s*[+-]\s*(?:\d{1,2}d(?:2|3|4|6|8|10|12|20|100)|\d{1,3}))*)|(?:d(?:2|3|4|6|8|10|12|20|100)))(?!\w)/i);
  return match?match[1].replace(/\s+/g,''):'';
 }
 function rollNpcDiceFormula(formula){
  const expression=String(formula||'').replace(/\s+/g,'').toLowerCase();
  const parts=expression.match(/[+-]?\d*d\d+|[+-]\d+/g)||[];
  if(!parts.length||parts.join('')!==expression)return null;
  let total=0;const details=[],values=[],faces=[];
  for(const part of parts){
   const dice=part.match(/^([+-]?)(\d*)d(\d+)$/);
   if(dice){
    const count=Number(dice[2]||1),sides=Number(dice[3]),sign=dice[1]==='-'?-1:1;
    if(count<1||count>30||![2,3,4,6,8,10,12,20,100].includes(sides))return null;
    const rolls=Array.from({length:count},()=>1+Math.floor(Math.random()*sides));
    values.push(...rolls);faces.push(...rolls.map(()=>sides));const subtotal=rolls.reduce((a,b)=>a+b,0)*sign;
    total+=subtotal;details.push((sign<0?'-':'')+count+'d'+sides+' ['+rolls.join(', ')+']');
   }else{
    const bonus=Number(part);
    if(!Number.isSafeInteger(bonus)||Math.abs(bonus)>999)return null;
    total+=bonus;details.push((bonus>=0?'+':'')+bonus);
   }
  }
  return {total,details:details.join(' '),values,faces};
 }
 $('nex52DetailBody').addEventListener('click',event=>{
  const actionRoll=event.target.closest('[data-npc-action-roll]');
  if(actionRoll){
   if($('nex52Detail').classList.contains('d20x-threat-readonly'))return;
   const item=read().find(record=>record.id===opened&&isThreatType(record.type));
   const action=item?.threatSheet?normalizeThreat(item).actions[Number(actionRoll.dataset.npcActionRoll)]:null;
   const field=actionRoll.dataset.npcActionField;
   if(!action||!['test','skillTest','damage','secondaryDamage','effect','effectDice'].includes(field))return;
   const sheet=normalizeThreat(item);
   let formula='',rolled=null;
   if(field==='skillTest'){
    const key=(isArgus()||item.type==='ameaca')&&argusFixedTestKey(action.testSkill);const skill=key?{name:action.testSkill,bonus:argusTestBonus(sheet[key])}:sheet.npcSkills.find(row=>row.name===action.testSkill)||(npcSkillsForSystem().includes(action.testSkill)?{name:action.testSkill,bonus:0}:null);
    if(!skill)return;
    const dice=npcSkillDice(skill,sheet.attributes);
    const rolls=Array.from({length:dice.count},()=>1+Math.floor(Math.random()*20));
    const chosen=dice.keepLowest?Math.min(...rolls):Math.max(...rolls);
    formula=dice.count+'d20'+(skill.bonus>=0?'+':'')+skill.bonus;
    rolled={total:chosen+skill.bonus,values:rolls,faces:20,chosen,details:'['+rolls.join(', ')+'] · '+(dice.keepLowest?'menor ':'maior ')+chosen+' '+(skill.bonus>=0?'+':'')+skill.bonus};
   }else{
    const raw=String(action[field]||'').trim();
    formula=extractNpcDiceFormula(raw);
    rolled=/^-?\d{1,3}$/.test(raw)?{total:Number(raw),details:'Valor fixo',values:[]}:rollNpcDiceFormula(formula);
    if(rolled&&!formula)formula=raw;
   }
   const output=actionRoll.closest('.nex-hb-threat-action')?.querySelector('.nex-hb-action-roll-result');
   if(output){output.hidden=false;output.textContent=rolled?(action.name||'Habilidade')+' · '+formula+' → '+rolled.details+' = '+rolled.total:'Fórmula de dados inválida.';if(rolled?.values?.length&&typeof d20xDiceVisualEnabled==='function'&&d20xDiceVisualEnabled())output.insertAdjacentHTML('beforeend',d20xGraphicRollDice(rolled.values,rolled.chosen,rolled.faces));}
   if(rolled)window.NEX_DICE_UI?.showResult?.({host:$('nex52Detail'),title:action.name||'Habilidade',expression:formula,detail:rolled.details,total:rolled.total,graphics:{values:rolled.values,chosen:rolled.chosen,faces:rolled.faces}});
   return;
  }

  const rollButton=event.target.closest('[data-npc-roll]');
  if(rollButton){
   if($('nex52Detail').classList.contains('d20x-threat-readonly'))return;
   const item=read().find(record=>record.id===opened&&(record.type==='npc'||isArgus()&&record.type==='ameaca'));
   const skills=item?.threatSheet?normalizeThreat(item).npcSkills:[];
   const entry=skills[Number(rollButton.dataset.npcRoll)];
   if(!entry)return;
   // A quantidade de d20 depende do atributo da perícia.
   // Atributo 0: 2d20 e usa o menor resultado.
   const dice=npcSkillDice(entry,normalizeThreat(item).attributes);
   const rolls=Array.from({length:dice.count},()=>1+Math.floor(Math.random()*20));
   const chosen=dice.keepLowest?Math.min(...rolls):Math.max(...rolls);
   const result=chosen+entry.bonus;
   const output=$('nexHbNpcRollResult');
   if(output){
    output.hidden=false;
    output.textContent=entry.name+': '+dice.count+'d20'+(entry.bonus>=0?'+':'')+entry.bonus+' → ['+rolls.join(', ')+'] · '+(dice.keepLowest?'menor ':'maior ')+chosen+' '+(entry.bonus>=0?'+':'')+entry.bonus+' = '+result;
    if(typeof d20xDiceVisualEnabled==='function'&&d20xDiceVisualEnabled())output.insertAdjacentHTML('beforeend',d20xGraphicRollDice(rolls,chosen,20));
   }
   window.NEX_DICE_UI?.showResult?.({host:$('nex52Detail'),title:entry.name,expression:dice.count+'d20 ('+(dice.keepLowest?'menor':'maior')+')',detail:'['+rolls.join(', ')+'] → '+chosen+' '+(entry.bonus>=0?'+':'−')+Math.abs(entry.bonus),total:result,graphics:{values:rolls,chosen,faces:20},modifiers:{base:chosen,points:entry.bonus?[{name:entry.bonus<0?'Penalidade':'Bônus da perícia',value:entry.bonus}]:[]}});
   return;
  }
  const button=event.target.closest('[data-threat-preview-tab]');if(!button)return;
  const root=button.closest('[data-nex-threat-preview]');if(!root)return;
  const tab=button.dataset.threatPreviewTab;
  root.querySelectorAll('[data-threat-preview-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.threatPreviewTab===tab)));
  root.querySelectorAll('[data-threat-preview-panel]').forEach(panel=>{panel.hidden=panel.dataset.threatPreviewPanel!==tab;});
 });
 function resetForm(){
   delete $('nex51Description').dataset.d20xBonusLine;TRAIL_NEX.forEach(n=>delete $('nex53TrailDescription'+n).dataset.d20xBonusLine);
   argusActiveGroup='Combate';
   if($('argusCustomItemFields')){$('argusCustomItemFields').replaceChildren();$('argusCustomItemFields').dataset.category='';}
   $('d20xNativeHbFields')?.replaceChildren();$('d20xNativeHbCombat')?.replaceChildren();$('nex51Form').reset();$('nex51Edit').value='';populateContainedRitual(null);
   populateThreatSheet(null);
   threatImage='';$('nexHbThreatFile').value='';$('nexHbThreatPreview').hidden=true;$('nexHbThreatPreview').removeAttribute('src');$('nexHbThreatRemovePhoto').hidden=true;
   customItemImprovements=[];renderItemImprovements();
   loadSkillChoices();
   $('nex51Type').innerHTML=currentTypes().map(type=>'<option value="'+type+'">'+LABEL[type]+'</option>').join('');
   $('nex51Type').value=defaultType();$('nex52EditorTitle').textContent='Criar '+LABEL[defaultType()].toLocaleLowerCase('pt-BR');
   $('nex53ParanormalElement').value='Sangue';
   $('nex53RitualType').value='Suporte';
   $('nex53DiscenteCircle').value='2';$('nex53VerdadeiroCircle').value='3';
   $('nex53RitualImage').value='';$('nex53RitualFile').value='';$('nex53RitualPreview').hidden=true;
   $('nex52Category').value=tab==='paranormal'?'Itens Amaldiçoados':itemTab;
   $('nexHbCurseElement').value='Sangue';$('nexHbCurseTarget').value='Armas';
   $('nexHbCursedAmmoType').value='Balas curtas';$('nexHbCursedAmmoBonus').value='';
   $('nexHbCursedAccessoryType').value='Anel';$('nexHbCursedAccessoryBenefit').value='';
   $('nexHbAccessoryBonus').value='';$('nexHbAccessorySkill').value='';$('nexHbBonusSkill').value='';
   $('nexHbCursedArtifactRequirement').value='';
   $('nexHbImprovementTarget').value='Armas';
   $('nexHbBonusType').value='ataque';$('nexHbBonusValue').value='+2';
   $('nexHbSupportName').value='';$('nexHbSupportRange').value='';$('nexHbSupportArea').value='';$('nexHbSupportTarget').value='';$('nexHbSupportResistance').value='';$('nexHbSupportDuration').value='';$('nexHbSupportRoll').value='';$('nexHbSupportUnit').value='';
   $('nexHbCursedExplosionDamage').value='';$('nexHbCursedExplosionSecondary').value='';$('nexHbCursedExplosionType').value='Normal';$('nexHbCursedExplosionMultiplier').value='2';$('nexHbCursedExplosionRange').value='';
   improvementRows=[];renderEffects('improvement');
   Object.keys(effectEditing).forEach(scope=>delete effectEditing[scope]);
   effectRows=[];renderEffects('main');TRAIL_NEX.forEach(n=>{trailRows[n]=[];renderEffects(String(n));});

   $('nexHbProtectionDefense').value='1';
   $('nexHbWeaponProficiency').value='Armas Simples';$('nexHbWeaponKind').value='Corpo a Corpo';$('nexHbWeaponWield').value='Uma Mão';
   $('nexHbWeaponDamage').value='';$('nexHbWeaponSecondary').value='';$('nexHbWeaponSecondaryType').value='Normal';
   $('nexHbWeaponCritical').value='20';$('nexHbWeaponMultiplier').value='2';$('nexHbWeaponDamageType').value='Corte';
   $('nexHbWeaponRange').value='';$('nexHbWeaponQuantity').value='1';
   $('nexHbTier').value='0';$('nexHbSpaces').value='1';$('nexHbElement').value='Conhecimento';$('nexHbTag').value='Acessórios';
   $('nexHbImageUrl').value='';$('nexHbImageFile').value='';$('nexHbImagePreview').hidden=true;$('nexHbImagePreview').removeAttribute('src');
   editorFields();
 }
 let campaignNpcContext=null,campaignThreatContext=null,meusBebesContext=null;
 function closeEditor(){
  if($('nexHbAllyEditor'))$('nexHbAllyEditor').hidden=true;
  const wasCampaign=!!(campaignNpcContext||campaignThreatContext),wasBebes=!!meusBebesContext;
  if(wasBebes){for(const select of [$('nexHbTag'),...document.querySelectorAll('select[data-hb-sync="nexHbTag"]')])select.innerHTML=select.closest('#nexHbGeneralForm')?'<option>Acessórios</option><option value="Explosivos">Granadas</option><option>Itens Operacionais</option>':'<option>Acessórios</option><option>Explosivos</option><option>Itens Operacionais</option>'+ (select.id==='nexHbTag'?'<option>Suporte</option>':'');}
  meusBebesContext=null;$('nexHbTag').disabled=false;$('d20xBebesEditorMessage')?.remove();
  campaignNpcContext=null;campaignThreatContext=null;
  $('nex52Save').disabled=false;
  $('nex52Save').textContent='Salvar';
  $('nex52Editor').hidden=true;
  if($('nex52Message').parentElement===$('nex51Form'))$('nex51List').after($('nex52Message'));
  resetForm();
  // Cancelar ou fechar só fecha a ficha; a tela da campanha permanece intacta.
  if(wasCampaign)window.dispatchEvent(new CustomEvent('nex:campaign-homebrew-editor-closed'));
  if(wasBebes)window.dispatchEvent(new CustomEvent('nex:meus-bebes-editor-closed'));
 }
const allySheetStyle=document.createElement('style');allySheetStyle.textContent=`#nexHbAllyEditor .hb-ally-identity{display:grid;grid-template-columns:2fr 1fr;gap:12px;border-bottom:1px solid #493137;padding-bottom:12px}#nexHbAllyEditor .hb-ally-layout:not([hidden]){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr);gap:15px;align-items:start}#nexHbAllyEditor .hb-ally-layout section{min-width:0;display:grid;gap:10px}#nexHbAllyEditor .hb-ally-art{width:100%;max-width:320px;aspect-ratio:1;position:relative;margin:auto;background:#000 url("./d20x-atributos.svg?v=20261126losangos2") center/100% 100% no-repeat}#nexHbAllyEditor .hb-attr{position:absolute;width:16%;height:10%;transform:translate(-50%,-50%);margin:0;padding:0}#nexHbAllyEditor .hb-attr input{width:100%;height:100%;min-height:0!important;padding:0!important;border:0!important;background:transparent!important;text-align:center;font:700 clamp(17px,2.5vw,28px)/1 Georgia,serif;color:#fff;appearance:textfield}#nexHbAllyEditor .hb-attr input::-webkit-inner-spin-button{appearance:none}#nexHbAllyEditor .hb-attr-int{left:50%;top:17.2%}#nexHbAllyEditor .hb-attr-agi{left:20%;top:40.1%}#nexHbAllyEditor .hb-attr-vig{left:80.1%;top:40.1%}#nexHbAllyEditor .hb-attr-for{left:30.5%;top:74.1%}#nexHbAllyEditor .hb-attr-pre{left:69.2%;top:74.1%}#nexHbAllyEditor .hb-ally-limit{text-align:center;color:#aaa}#nexHbAllyEditor .hb-ally-life{text-align:center;font-size:11px}#nexHbAllyEditor .hb-ally-life-bar{display:grid;grid-template-columns:22px 22px 1fr 22px 22px;align-items:center;background:#b52327;color:white;min-height:38px;border:1px solid #ffffff30;font-size:17px}#nexHbAllyEditor .hb-ally-skills h3{text-align:center;font-size:14px;margin:0 0 8px}#nexHbAllyEditor .hb-ally-skill-head,#nexHbAllyEditor .hb-ally-skill-row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:6px;align-items:center}#nexHbAllyEditor .hb-ally-skill-head{font-size:10px;color:#a9a4ad}#nexHbAllyEditor .hb-ally-skill-row{border-bottom:1px solid #493137;padding:7px 0}#nexHbAllyEditor .hb-ally-tabs{display:flex;border-bottom:1px solid #493137;gap:4px}#nexHbAllyEditor .hb-ally-tabs button{flex:1;background:transparent;color:#aaa;border:0;padding:10px 4px;font-size:11px}#nexHbAllyEditor .hb-ally-tabs button[aria-selected=true]{background:#a92837;color:white}#nexHbAllyEditor [data-hb-ally-panel]:not([hidden]){display:grid;gap:10px}@media(max-width:760px){#nexHbAllyEditor .hb-ally-layout:not([hidden]){grid-template-columns:1fr!important}#nexHbAllyEditor .hb-ally-identity{grid-template-columns:1fr}}`;document.head.append(allySheetStyle);
  function openAllyEditor(item){
   $('nex52Editor').hidden=true;
   if(typeof window.D20XOpenHomebrewAlly!=='function'){message('Editor de aliados indisponível. Recarregue a página.');return;}
   const system=librarySystem;
   window.D20XOpenHomebrewAlly(item,ally=>{
     const all=read(system);if(!item&&all.filter(x=>x.type==='aliado').length>=50)throw Error('Limite de 50 aliados.');
     const record=normalize({...item,id:item?.id||'hb_'+crypto.randomUUID(),type:'aliado',name:ally.name,description:ally.benefits,ally});
     write(item?all.map(x=>x.id===item.id?record:x):[record,...all],system);
     renderLibrary();document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));window.dispatchEvent(new Event('nex-auto-local-change'));message('Aliado salvo!');
   });
 }
 function openEditor(item){
   if(isArgus()&&(tab==='aliados'||item?.type==='aliado'))return;
   if(tab==='aliados'||item?.type==='aliado'){openAllyEditor(item);return;}
   resetForm();
   if(item){
     $('nex51Edit').value=item.id;$('nex51Type').value=item.type;
     $('nex51Name').value=item.name;$('nex51Description').value=item.description;populateContainedRitual(item.containedRitual);
     $('nex51Requirements').value=item.requirements;$('nex51Class').value=item.className;
     $('nex51Nex').value=item.minNex;$('nex51Circle').value=item.circle;
     $('nex51Element').value=item.element;
     $('nex53RitualType').value=item.ritualType;
     $('nex53DiscenteCircle').value=String(item.discenteCircle);
     $('nex53VerdadeiroCircle').value=String(item.verdadeiroCircle);
     $('nex53Execution').value=item.execution;
     $('nex53Range').value=item.range;
     $('nex53Area').value=item.area; $('nex53Target').value=item.target;
     $('nex53Duration').value=item.duration;$('nex53Effect').value=item.effect;
     $('nex53Resistance').value=item.resistance;$('nex53Dice').value=item.ritualDice;
     $('nex53DiscenteDice').value=item.discenteDice;$('nex53VerdadeiroDice').value=item.verdadeiroDice;
     $('nex53RitualImage').value=item.image?.startsWith('https://')?item.image:'';
     $('nex53RitualPreview').hidden=!item.image;
     if(item.image)$('nex53RitualPreview').src=item.image;
     $('nex53ParanormalElement').value=['Sangue','Morte','Energia','Conhecimento','Medo'].includes(item.element)?item.element:'Sangue';if($('nex51Cost'))$('nex51Cost').value=item.cost;
     $('nex52VD').value=item.vd;$('nex52Size').value=item.size;
     if(isThreatType(item.type)){populateThreatSheet(item.threatSheet);threatImage=item.image||'';if(threatImage){$('nexHbThreatPreview').src=threatImage;$('nexHbThreatPreview').hidden=false;$('nexHbThreatRemovePhoto').hidden=false;}}
     if(isArgus()&&item.type==='ameaca'&&!argusCardType(item.creatureType)){$('nex52CreatureType').append(new Option(item.creatureType,item.creatureType));}
     $('nex52CreatureType').value=isArgus()?(argusCardType(item.creatureType)||item.creatureType):item.creatureType;
     $('nex52Category').value=canonicalCategory(item.category);
     $('nexHbCurseElement').value=item.element||'Sangue';$('nexHbCurseTarget').value=item.curseTarget||'Armas';
     $('nexHbCursedAmmoType').value=item.cursedAmmoType||'Balas curtas';if(!$('nexHbCursedAmmoType').value){const option=document.createElement('option');option.value=item.cursedAmmoType;option.textContent=item.cursedAmmoType;$('nexHbCursedAmmoType').append(option);$('nexHbCursedAmmoType').value=item.cursedAmmoType;}$('nexHbCursedAmmoBonus').value=item.cursedAmmoBonus||'';
     $('nexHbCursedAccessoryType').value=item.cursedAccessoryType||'Anel';$('nexHbCursedAccessoryBenefit').value=item.cursedAccessoryBenefit||'';
     $('nexHbAccessoryBonus').value=item.accessoryBonus?'+'+item.accessoryBonus:'';$('nexHbAccessorySkill').value=item.accessorySkill||'';
     $('nexHbCursedArtifactRequirement').value=item.cursedArtifactRequirement||'';
     $('nexHbImprovementTarget').value=item.improvementTarget||'Armas';
     effectRows=parseEffects(item.effectBonuses,item.effectBonusType,item.effectBonusValue,item.effectBonusSkill);
     if(item.type==='item'&&item.category==='Itens Amaldiçoados'&&CURSED_NO_SKILL.includes(item.cursedKind))effectRows=effectRows.filter(b=>b.type!=='pericia');
     renderEffects('main');
     $('nexHbBonusType').value=item.bonusType||'ataque';$('nexHbBonusValue').value='+'+Math.max(1,Math.min(10,item.bonusValue||2));$('nexHbBonusSkill').value=item.bonusSkill||'';
     improvementRows=parseImprovementBonuses(item.improvementBonuses,item.bonusType,item.bonusValue,item.bonusSkill);if(IMPROVEMENT_NO_SKILL.includes($('nexHbImprovementTarget').value))improvementRows=improvementRows.filter(b=>b.type!=='pericia');renderEffects('improvement');
     customItemImprovements=Array.isArray(item.customImprovements)?[...item.customImprovements]:[];renderItemImprovements();
     $('nexHbProtectionDefense').value=String(item.protectionDefense??1);
     $('nexHbWeaponProficiency').value=item.weaponProficiency||'Armas Simples';
     $('nexHbWeaponKind').value=item.weaponKind||'Corpo a Corpo';
     $('nexHbWeaponWield').value=item.weaponWield||'Uma Mão';
     $('nexHbWeaponDamage').value=item.weaponDamage||'';
     $('nexHbWeaponSecondary').value=item.weaponSecondary||'';
     $('nexHbWeaponSecondaryType').value=item.weaponSecondaryType||'Normal';
     $('nexHbWeaponCritical').value=item.weaponCritical||'20';
     $('nexHbWeaponMultiplier').value=item.weaponMultiplier||'2';
     $('nexHbWeaponDamageType').value=item.weaponDamageType||'Corte';
     $('nexHbWeaponRange').value=item.weaponRange==='—'?'':(item.weaponRange||'');
     $('nexHbWeaponQuantity').value=String(item.weaponQuantity??1);
     $('nexHbTier').value=item.itemTier||'0';$('nexHbSpaces').value=String(item.itemSpaces??1);
     $('nexHbElement').value=['Conhecimento','Energia','Medo','Morte','Sangue'].includes(item.element)?item.element:'Conhecimento';
     $('nexHbTag').value=item.itemTag||'Acessórios';
      $('nexHbCursedExplosionDamage').value=item.cursedExplosiveDamage||'';
      $('nexHbCursedExplosionSecondary').value=item.cursedExplosiveSecondary||'';
      $('nexHbCursedExplosionType').value=item.cursedExplosiveSecondaryType||'Normal';
      $('nexHbCursedExplosionMultiplier').value=item.cursedExplosiveMultiplier||'2';
      $('nexHbCursedExplosionRange').value=item.cursedExplosiveRange||'';
      $('nexHbSupportName').value=item.supportEffectName||'';
      $('nexHbSupportRange').value=item.supportRange||'';
      $('nexHbSupportArea').value=item.supportArea||'';
      $('nexHbSupportTarget').value=item.supportTarget||'';
      $('nexHbSupportResistance').value=item.supportResistance||'';
      $('nexHbSupportDuration').value=item.supportDuration||'';
      $('nexHbSupportRoll').value=item.supportRoll||'';
      $('nexHbSupportUnit').value=item.supportUnit||'';
     syncItemCategoryFields();
     syncCursedWeaponElement();
     syncParanormalWeaponTier();
     $('nexHbImageUrl').value=item.image?.startsWith('https://')?item.image:'';
     $('nexHbImagePreview').hidden=!item.image;if(item.image)$('nexHbImagePreview').src=item.image;
     if(item.type==='intencao'){$('nexHbIntentionTrigger').value=item.intention?.trigger||'';$('nexHbIntentionCount').value=item.intention?.count??1;$('nexHbIntentionDuration').value=item.intention?.duration||'';$('nexHbIntentionSustain').value=item.intention?.sustain??0;}
     if(item.type==='origem'){$('nex55Skill1').value=item.skills?.[0]||'';$('nex55Skill2').value=item.skills?.[1]||'';}
     if(item.type==='trilha')TRAIL_NEX.forEach((n,i)=>{const step=(item.trailAbilities||[])[i]||{};$('nex53TrailName'+n).value=step.name||'';$('nex53TrailDescription'+n).value=step.description||'';trailRows[n]=parseEffects(step.bonuses,step.bonusType,step.bonusValue,step.bonusSkill);renderEffects(String(n));});
     $('nex52EditorTitle').textContent='Editar '+item.name;
   }
   editorFields();if(item)fillNativeFields(item);
   if(isArgus()&&item?.argusData){const d=item.argusData;const set=(id,v)=>{if(v!=null&&$(id))$(id).value=String(v);};
    if(item.type==='item'){set('nexHbSpaces',d.space);set('nexHbWeaponProficiency',d.weaponClass);set('nexHbWeaponDamage',d.damage);set('nexHbWeaponDamageType',d.damageType);set('nexHbWeaponSecondary',d.secondaryDamage);set('nexHbWeaponSecondaryType',d.secondaryType);set('nexHbWeaponCritical',d.critical);set('nexHbWeaponRange',d.range);set('nexHbProtectionDefense',d.defense);syncItemCategoryFields();}
    if(item.type==='item'&&itemTab!=='Armas')renderArgusItemEditor(d);
    if(item.type==='ritual'){set('nex51Element',d.element);set('nex51Circle',d.grade);set('nex53Dice',d.damage);set('nex53Resistance',d.resistance);set('nex53Duration',d.duration);set('nex53Range',d.range);set('argusSpellRange',d.range);set('argusSpellCost',d.cost??([0,1,3,5][Number(d.grade)||1]));set('argusSpellMaintenance',d.maintenance??0);set('argusSpellTest',d.test);}
    if(['poder_paranormal','poder_geral','poder','habilidade'].includes(item.type)){set('nex51Class',d.className);set('nex51Nex',d.level);set('argusPowerActivation',d.activation||'Passiva');set('argusPowerCost',d.cost??0);set('argusPowerDuration',d.duration||'');$('argusPowerActivation').onchange?.();}
    if(isThreatType(item.type)){set('nex52VD',d.level);if($('nexArgusThreatLevel')){const n=Math.max(1,Math.min(8,Number($('nex52VD').value)||1));$('nex52VD').value=String(n);$('nexArgusThreatLevel').value=String(n);}const mag=mount.querySelector('[data-nex-threat-attr="mag"]');if(mag&&d.attributes)mag.value=d.attributes.mag??1;}
   }
   if(tab==='habilidades'){
     $('nex51Form').querySelector('.nex52-form-actions').before($('nex52Message'));message('');
   }
   $('nex52Editor').hidden=false;
   $('nex52Editor').scrollIntoView({block:'start',behavior:'smooth'});
 }
 function meta(item){
   if(item.type==='intencao')return ['Poder de Intenção', (item.intention?.count||1)+' ocorrência(s)'+(item.intention?.duration?' · '+item.intention.duration:'')];
   if(isArgus()){const d=item.argusData||{};if(item.type==='item')return [canonicalCategory(item.category),[d.damage||item.weaponDamage,(d.space??item.itemSpaces)+' espaço(s)'].filter(Boolean).join(' · ')];if(item.type==='ritual')return ['Magia · '+(d.element||item.element),'Grau '+(d.grade||item.circle)+' · '+(d.cost??item.cost)+' MANA'];if(item.type==='ameaca')return ['Nível '+(d.level||item.vd),item.creatureType+' · '+item.size];if(item.type==='trilha')return ['Classe',d.className||item.className];if(item.type==='origem')return ['Raça','Homebrew'];if(['poder_paranormal','poder_geral','poder','habilidade'].includes(item.type))return [item.type==='poder_paranormal'?'Poder de classe':'Poder geral','Nível '+(d.level||item.minNex)];}
   if(item.type==='aliado')return [item.ally?.type||'Aliado',item.ally?.type==='Drone'?(item.ally.droneProfile?.type||'Tipo não definido'):(item.ally?.maxPv==null?'PV não definidos':'PV '+item.ally.maxPv)];
   if(nativeSystem()&&Object.keys(item.nativeFields||{}).length)return [item.nativeFields.kind||({'ameaca':'Ameaça','npc':'NPC','item':'Equipamento','poder_paranormal':librarySystem==='Sacramento'?'Carta de Sina':'Assimilação','trilha':librarySystem==='Sacramento'?'Redenção':'Propósito'}[item.type]||'Habilidade'),item.nativeFields.rank?'NdC '+item.nativeFields.rank:librarySystem];
   if(item.type==='npc')return ['NPC','Ficha personalizada'];
   if(item.type==='ameaca')return ['VD: '+item.vd,item.creatureType+' - '+item.size];
   if(item.type==='ritual')return [item.ritualType+' · '+item.circle+'º círculo · '+item.element,item.execution+' · '+item.range];
   if(item.type==='maldicao')return ['Elemento '+item.element,'Aplicável a '+item.curseTarget];
   if(item.type==='melhoria')return ['Aplicável a '+item.improvementTarget, ...(item.improvementBonuses?.length?[item.improvementBonuses.map(b=>(BONUS_TYPES.find(([id])=>id===b.type)?.[1]||b.type)+': '+(b.value>=0?'+':'')+b.value).join(' · ')]:[])];
   if(item.type==='item')return [item.category,(item.category==='Proteções'?'Defesa '+item.protectionDefense+' · ':item.category==='Armas'?'Dano '+(item.weaponDamage||'—')+' · ':'')+'Categoria '+item.itemTier+' · '+item.itemSpaces+' espaço(s)',item.category==='Itens Amaldiçoados'?item.element:item.category==='Geral'?(['Explosivos','Suporte'].includes(item.itemTag)?'Granadas · '+item.itemTag:item.itemTag):''];
   if(item.type==='trilha')return ['Trilha · '+item.className,'4 marcos · NEX 10%, 40%, 65% e 99%'];
   if(item.type==='origem')return ['Origem personalizada',(item.skills||[]).join(' · ')||'Duas perícias'];
   if(['poder_geral','poder','habilidade'].includes(item.type))return ['Poder Geral · '+(item.className==='Livre'?'Geral':item.className),'Homebrew'];
   if(item.type==='poder_paranormal')return ['Poder Paranormal · '+item.element,'Homebrew'];
   return [LABEL[item.type]+' · '+item.className,'NEX '+item.minNex+'%'];
 }
 function trailDetails(item){
   if(item.type!=='trilha')return '';
   const stages=Array.isArray(item.trailAbilities)?item.trailAbilities:[];
   return '<section class="nex53-trail-details"><h4>Habilidades da trilha</h4>'+
      TRAIL_NEX.map((n,i)=>{const stage=stages[i]||{};
        return '<div class="nex53-trail-detail"><strong>NEX '+n+'% · '+esc(stage.name||'Habilidade não configurada')+'</strong>'+
          '<p>'+esc(stage.description||'Sem descrição.')+'</p></div>';
      }).join('')+'</section>';
 }
 function card(item){
   const details=meta(item);
   const threat=isThreatType(item.type);
   const bg=item.type==='ameaca'&&!nativeSystem()&&!isArgus()?(THREAT_BG[item.threatSheet?.element]||THREAT_BG.Sangue):null;
   const argusArt=isArgus()&&item.type==='ameaca'&&argusCardType(item.creatureType);
   const theme=argusArt?' data-argus-homebrew-type="'+esc(argusCardKey(argusArt))+'" style="--nex-threat-card-bg:var(--art,none);--nex-threat-card-accent:#a92837"':bg?' style="--nex-threat-card-bg:url(&quot;./assets/rituais/'+esc(bg.file)+'&quot;);--nex-threat-card-accent:'+esc(bg.color)+'"':'';
   const portrait=threat&&item.image?'<img class="nex-hb-threat-card-portrait" src="'+esc(item.image)+'" alt="" loading="lazy">':'';
   const tag=item.type==='ameaca'&&!nativeSystem()&&!isArgus()?'<span class="nex-hb-threat-card-element">'+esc(item.threatSheet?.element||'Sangue')+'</span>':'';
   return '<article class="nex52-card nex52-card-'+(item.type==='npc'?'npc':threat?'threat':item.type==='ritual'?'ritual':item.type==='item'?'item':'ability')+'"'+theme+'>'+
    portrait+'<div class="nex52-card-data"><strong>'+esc(item.name)+'</strong>'+tag+'<span>'+esc(details[0])+'</span><span>'+esc(details[1])+'</span></div>'+
    '<div class="nex52-card-controls"><button type="button" data-nex52-settings="'+esc(item.id)+'" class="nex52-gear" aria-label="Opções para '+esc(item.name)+'" aria-expanded="false">⚙</button>'+
    '<div class="nex52-settings" data-nex52-menu="'+esc(item.id)+'" hidden>'+'<button type="button" data-nex52-share="'+esc(item.id)+'">Compartilhar</button>'+'<button type="button" data-nex52-delete="'+esc(item.id)+'">Excluir</button></div>'+
    (item.type==='ameaca'?'<div class="d20x-hb-threat-buttons"><button type="button" class="nex52-open" data-nex52-view="'+esc(item.id)+'">Visualizar</button><button type="button" class="nex52-open" data-nex52-edit="'+esc(item.id)+'">Editar</button><button type="button" class="nex52-open" data-nex52-duplicate="'+esc(item.id)+'">Duplicar</button></div>':'<button type="button" class="nex52-open" data-nex52-edit="'+esc(item.id)+'">Editar</button>')+'</div></article>';
 }
 function targetOptions(){
   const sel=$('nex51Target');const previous=sel.value;
   const agents=librarySystem===SYSTEMS[0]&&api()?.ready()?api().listAgents():[];
   const power=opened?read().find(x=>x.id===opened):null;
   const limited=power&&['poder_geral','poder','habilidade'].includes(power.type)&&!['Geral','Livre'].includes(power.className);
   sel.innerHTML='<option value="">Selecione um personagem</option>'+agents.map(a=>{
     const locked=limited&&a.className!==power.className;
     return '<option value="'+esc(a.id)+'"'+(locked?' disabled':'')+'>'+esc(a.name||'Personagem')+' · '+esc(a.className||'Classe não definida')+(locked?' (classe incompatível)':'')+'</option>';
   }).join('');
   const active=api()?.ready()?api().current()?.id:null;
   const chosen=agents.some(x=>x.id===previous)?previous:active;
   if(chosen&&agents.some(x=>x.id===chosen)&&![...sel.options].find(x=>x.value===chosen)?.disabled)sel.value=chosen;
 }
 let argusItemNav=false;
 function renderLibrary(){
   if(argusItemNav!==isArgus()){const cats=isArgus()?ARGUS_ITEM_CATEGORIES:[...ITEM_CATEGORIES,'Melhorias'];$('nexHbItemTabs').innerHTML=cats.map(c=>'<button type="button" role="tab" data-nex-hb-item-tab="'+esc(c)+'" aria-selected="false">'+esc(c)+'</button>').join('');argusItemNav=isArgus();}
   nativeLabels();const records=read(),types=currentTypes();
   $('nex53SkillTabs').hidden=tab!=='habilidades';
   mount.querySelectorAll('[data-nex53-skill]').forEach(button=>{const selected=tab==='habilidades'&&button.dataset.nex53Skill===skillTab;button.setAttribute('aria-selected',String(selected));button.classList.toggle('active',selected);});
   const visible=records.filter(x=>types.includes(x.type)&&(tab!=='itens'||canonicalCategory(x.category)===itemTab&&itemTab!=='Itens Amaldiçoados')&&(tab!=='paranormal'||paranormalSection==='maldicoes'||(x.category==='Itens Amaldiçoados'&&x.cursedKind===cursedKind)));
   $('nexHbItemTabs').hidden=tab!=='itens'&&tab!=='melhorias';
   $('nexHbParanormalNav').hidden=isArgus()||tab!=='paranormal'&&tab!=='rituais';
   $('nexHbCursedKinds').hidden=tab!=='paranormal'||paranormalSection!=='itens';
   mount.querySelectorAll('[data-nex-psection]').forEach(b=>b.classList.toggle('active',tab==='rituais'?b.dataset.nexPsection==='rituais':tab==='paranormal'&&b.dataset.nexPsection===paranormalSection));
   mount.querySelectorAll('[data-nex-ckind]').forEach(b=>b.classList.toggle('active',b.dataset.nexCkind===cursedKind));
   mount.querySelectorAll('[data-nex-hb-item-tab="Itens Amaldiçoados"]').forEach(b=>b.hidden=true);
   mount.querySelectorAll('[data-nex-hb-item-tab]').forEach(button=>{const active=button.dataset.nexHbItemTab==='Melhorias'?tab==='melhorias':tab==='itens'&&button.dataset.nexHbItemTab===itemTab;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
   $('nex53RitualFilter').hidden=tab!=='rituais';
   if(tab==='rituais')$('nex53RitualFilter').innerHTML=['Todas','Dano','Suporte','Cura'].map(t=>'<button type="button" data-ritual-filter="'+t+'" aria-pressed="'+String(t===ritualFilter)+'">'+t+'</button>').join('');
   const query=$('nex51Search').value.trim().toLocaleLowerCase('pt-BR');
   const filtered=visible.filter(x=>(tab!=='rituais'||ritualFilter==='Todas'||x.ritualType===ritualFilter)&&(!query||[x.name,x.description,x.intention?.trigger,x.requirements,x.className,x.creatureType,x.category,x.element,x.ritualType,x.improvementTarget].join(' ').toLocaleLowerCase('pt-BR').includes(query)));
   $('nex52Count').textContent='Homebrew '+visible.length+'/50';
   $('nex52Add').textContent='Criar +';
   $('nex52Add').setAttribute('aria-label','Criar '+LABEL[defaultType()].toLocaleLowerCase('pt-BR'));
   mount.querySelectorAll('[data-nex52-tab]').forEach(button=>{
     const selected=button.dataset.nex52Tab===(tab==='melhorias'?'itens':tab==='rituais'?'paranormal':tab);
     button.setAttribute('aria-selected',String(selected));button.classList.toggle('active',selected);
   });
   $('nex51List').innerHTML=filtered.length?filtered.map(card).join(''):
    '<div class="nex52-empty">Nenhum '+(tab==='habilidades'?({origens:'origem',paranormais:'poder paranormal',gerais:'poder geral',trilhas:'trilha',intencao:'poder de intenção'})[skillTab]:titleFor(tab).toLocaleLowerCase('pt-BR'))+' cadastrado'+(query?' para esta busca':'')+'. Use <strong>Criar +</strong> para criar um.</div>';
   renderSheet();
 }
 // NEX por círculo do Ocultista: 1º=5%, 2º=25%, 3º=55%, 4º=85%.
 // Aprimoramentos ainda exigem PE, afinidade e condições específicas do ritual.
 const nexForCircle=[0,5,25,55,85];
 function ritualUnlocked(circle,character){
   const required=nexForCircle[Number(circle)]??Infinity;
   return character?.className==='Ocultista'&&Number(character?.nex)>=required;
 }
 function sheetRitualDetails(ritual,character){
   if(ritual.type!=='ritual')return '';
   let html='<details class="nex53-attached-ritual"><summary>Ver ritual e versões disponíveis</summary><p>'+esc(ritual.ritualType)+' · '+esc(ritual.circle)+'º círculo · '+esc(ritual.element)+'</p>';
   if(['Dano','Cura'].includes(ritual.ritualType)){
     if(ritualUnlocked(ritual.circle,character)&&ritual.ritualDice)html+='<p><strong>Dados:</strong> '+esc(ritual.ritualDice)+'</p>';
     else html+='<p class="nex53-advanced-status">Forma básica: exige acesso ao '+esc(ritual.circle)+'º círculo.</p>';
     if(ritual.discenteDice&&ritualUnlocked(ritual.discenteCircle,character))html+='<p><strong>Discente:</strong> '+esc(ritual.discenteDice)+'</p>';
     if(ritual.verdadeiroDice&&ritualUnlocked(ritual.verdadeiroCircle,character))html+='<p><strong>Verdadeiro:</strong> '+esc(ritual.verdadeiroDice)+'</p>';
     if(ritual.discenteDice&&!ritualUnlocked(ritual.discenteCircle,character))html+='<p class="nex53-advanced-status">Discente: exige '+esc(ritual.discenteCircle)+'º círculo.</p>';
     if(ritual.verdadeiroDice&&!ritualUnlocked(ritual.verdadeiroCircle,character))html+='<p class="nex53-advanced-status">Verdadeiro: exige '+esc(ritual.verdadeiroCircle)+'º círculo.</p>';
   }
   html+='<p class="nex53-advanced-status">A liberação por NEX não dispensa custo de PE, afinidade ou outros pré-requisitos do ritual.</p></details>';
   return html;
 }
 function renderSheet(){
   const current=api()?.ready()?api().current():null;
   const items=Array.isArray(current?.items)?current.items.filter(valid).map(normalize):[];
   $('nex51SheetCount').textContent=String(items.length);
   $('nex51SheetItems').innerHTML=items.length?items.map(item=>
     '<div class="nex52-attached"><span><strong>'+esc(item.name)+'</strong><small>'+esc(LABEL[item.type])+'</small>'+(item.type==='trilha'?'<details class="nex53-attached-trail"><summary>Ver as 4 habilidades</summary>'+trailDetails(item)+'</details>':'')+sheetRitualDetails(item,current)+'</span>'+
     '<button type="button" class="btn sm" data-nex52-detach="'+esc(item.id)+'">Remover</button></div>').join(''):
     '<p class="nex52-empty">Nenhum homebrew associado a esta ficha.</p>';
 }
 function closeDialog(){const d=$('nex52Detail');if(typeof d.close==='function')d.close();else d.removeAttribute('open');opened=null;}
 function ritualDetails(item,character=null){
   if(item.type!=='ritual')return '';
   const fields=[['Categoria',item.ritualType],['Execução',item.execution],['Alcance',item.range],['Área',item.area],['Alvo',item.target],['Duração',item.duration],['Efeito',item.effect],['Resistência',item.resistance]];
   if(['Dano','Cura'].includes(item.ritualType)){
      if(!character||ritualUnlocked(item.circle,character))fields.push(['Dados',item.ritualDice]);
      if(!character||ritualUnlocked(item.discenteCircle,character))fields.push(['Dados Discente',item.discenteDice]);
      if(!character||ritualUnlocked(item.verdadeiroCircle,character))fields.push(['Dados Verdadeiro',item.verdadeiroDice]);
   }
   return '<div class="nex53-ritual-details">'+fields.filter(([label,value])=>value).map(([label,value])=>'<div><strong>'+esc(label)+'</strong><p>'+esc(value)+'</p></div>').join('')+'</div>';
 }
 function formattedDescription(value){
   return esc(value).replace(/\*\*([^*\n]+)\*\*/g,'<strong class="nex-hb-highlight">$1</strong>')
     .replace(/__([^_\n]+)__/g,'<u>$1</u>')
     .replace(/\*([^*\n]+)\*/g,'<em>$1</em>')
     .replace(/\n/g,'<br>');
 }
 function view(item){
   opened=item.id;const info=meta(item);
   $('nex52DetailBody').innerHTML=(isThreatType(item.type)?'':'<div class="nex52-detail-top"><span>'+esc(LABEL[item.type])+'</span><h3>'+esc(item.name)+'</h3></div>'+
     '<p class="nex52-detail-meta">'+esc(info.join(' · '))+'</p>')+
     (isThreatType(item.type)?threatDetails(item):'')+
     (isThreatType(item.type)?'':item.description?'<h4>Descrição</h4><p>'+(item.type==='item'?formattedDescription(item.description):esc(cleanBonusDescription(item.description,item.effectBonuses)))+'</p>':'<p>Sem descrição.</p>')+
     (['origem','poder_paranormal','poder_geral','poder','habilidade','intencao'] .includes(item.type)&&describeBonuses(item.effectBonuses)&&!hasBonusLine(item.description,item.effectBonuses)?'<p>'+esc(describeBonuses(item.effectBonuses))+'</p>':'')+
     (item.requirements?'<h4>Pré-requisitos</h4><p>'+esc(item.requirements)+'</p>':'')+
     (effectApplicable(item)&&!['trilha','origem','poder_paranormal','poder_geral','poder','habilidade','intencao'].includes(item.type)&&item.effectBonuses?.length?'<h4>Bônus configurados</h4><p>'+effectsLabel(item.effectBonuses)+'</p>':'')+
     (item.type==='trilha'?'<h4>Bônus por NEX</h4>'+item.trailAbilities.map(a=>'<p>NEX '+esc(a.nex)+'% · '+esc(a.name)+': '+(a.bonuses?.length?effectsLabel(a.bonuses):'Sem bônus')+'</p>').join(''):'')+
     (item.type==='melhoria'&&item.improvementBonuses?.length?'<h4>Bônus configurados</h4><p>'+item.improvementBonuses.map(b=>esc(BONUS_TYPES.find(([id])=>id===b.type)?.[1]||b.type)+(b.skill?' ('+esc(b.skill)+')':'')+': '+esc((b.value>=0?'+':'')+b.value)).join(' · ')+'</p>':'')+
     (item.type==='origem'?'<h4>Perícias treinadas</h4><p>'+esc((item.skills||[]).join(' e ')||'Não configuradas')+'</p>':'')+
     (item.type==='item'&&item.image?'<img class="nex-hb-preview-detail" src="'+esc(item.image)+'" alt="Imagem de '+esc(item.name)+'">':'')+
     (item.type==='item'&&item.category==='Proteções'?'<h4>Defesa</h4><p>'+esc(item.protectionDefense)+'</p>':'')+
     (item.type==='item'&&item.category==='Armas'?'<h4>Características da arma</h4><p>'+esc([item.weaponProficiency,item.weaponKind,item.weaponWield,'Dano '+item.weaponDamage,'Dano secundário '+(item.weaponSecondary||'—'),'Crítico '+item.weaponCritical+' ×'+item.weaponMultiplier,'Tipo de dano '+item.weaponDamageType,'Alcance '+item.weaponRange,'Quantidade '+item.weaponQuantity].join(' · '))+'</p>':'')+
     (item.type==='item'&&item.category==='Itens Amaldiçoados'?'<h4>Tipo paranormal</h4><p>'+esc(item.cursedKind)+'</p>':'')+
      (item.type==='item'&&item.category==='Itens Amaldiçoados'&&item.cursedKind==='Itens Paranormais'?'<h4>Tag</h4><p>'+esc(item.itemTag||'Acessórios')+'</p>':'')+
      (item.type==='item'&&item.category==='Geral'&&item.itemTag==='Suporte'?'<h4>Granada de suporte</h4>'+[['Efeito',item.supportEffectName],['Alcance',item.supportRange],['Área',item.supportArea],['Alvos',item.supportTarget],['Resistência / DT',item.supportResistance],['Duração',item.supportDuration],['Rolagem',item.supportRoll],['Unidade',item.supportUnit]].filter(([,v])=>v).map(([k,v])=>'<p>'+esc(k)+': '+esc(v)+'</p>').join(''):'')+
      (item.type==='item'&&(item.category==='Geral'||item.category==='Itens Amaldiçoados'&&item.cursedKind==='Itens Paranormais')&&item.itemTag==='Explosivos'?'<h4>Dados do explosivo</h4><p>'+esc('Dano '+(item.cursedExplosiveDamage||'—')+' · Dano secundário '+(item.cursedExplosiveSecondary||'—')+(' · Tipo secundário '+item.cursedExplosiveSecondaryType)+' · Multiplicador ×'+item.cursedExplosiveMultiplier+' · Alcance '+(item.cursedExplosiveRange||'—'))+'</p>':'')+
     (item.type==='item'&&item.category==='Itens Amaldiçoados'&&item.cursedKind==='Munições Amaldiçoadas'?'<p>'+esc(item.cursedAmmoType)+' · '+esc(item.cursedAmmoBonus)+'</p>':'')+
     (item.type==='item'&&item.category==='Itens Amaldiçoados'&&item.cursedKind==='Acessórios Amaldiçoados'?'<p>'+esc(item.cursedAccessoryType)+' · '+esc(item.cursedAccessoryBenefit)+'</p>':'')+
     (item.type==='item'&&item.customImprovements?.length?'<h4>Melhorias</h4><p>'+item.customImprovements.map(esc).join(' · ')+'</p>':'')+ritualDetails(item)+trailDetails(item);
   const readOnlyThreat=item.type==='ameaca';
   $('nex52Detail').classList.toggle('d20x-threat-readonly',readOnlyThreat);
   if(readOnlyThreat){
    $('nex52DetailBody').querySelectorAll('[data-npc-roll],[data-npc-action-roll]').forEach(control=>{
     const display=document.createElement('div');display.className=control.className+' d20x-static-roll';
     while(control.firstChild)display.append(control.firstChild);
     display.querySelectorAll('img').forEach(img=>img.remove());control.replaceWith(display);
    });
   }
   targetOptions();$('nex52Apply').hidden=librarySystem!==SYSTEMS[0]||item.type==='melhoria'||item.type==='maldicao'||isThreatType(item.type);$('nex51Target').closest('label').hidden=librarySystem!==SYSTEMS[0]||item.type==='melhoria'||item.type==='maldicao'||isThreatType(item.type);const d=$('nex52Detail');if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
 }
 $('nex51Type').addEventListener('change',editorFields);
  $('nexHbBonusType').addEventListener('change',()=>{$('nexHbBonusSkillField').hidden=$('nexHbBonusType').value!=='pericia';});
  $('nexHbCurseTarget').addEventListener('change',()=>{
   // Trocar o alvo apenas altera os tipos permitidos; nenhum bônus é criado automaticamente.
   effectRows=[];
   effectEditing.main=null;
   renderEffects('main');
  });
  $('nexHbImprovementTarget').addEventListener('change',()=>{
   // A categoria nova começa sem bônus; somente o botão cria um bônus.
   improvementRows=[];
   effectEditing.improvement=null;
   renderEffects('improvement');
  });
 ['nexHbBonusValue','nexHbAccessoryBonus'].forEach(id=>$(id).addEventListener('input',e=>{let digits=e.target.value.replace(/\D/g,'').slice(0,2);if(Number(digits)>10)digits='10';e.target.value=digits?'+'+digits:'';}));
 $('nex53RitualType').addEventListener('change',()=>{
  // Alterar a categoria não cria bônus e descarta os bônus da categoria anterior.
  effectRows=[];
  effectEditing.main=null;
  toggleRitualDamageFields();
 });
 $('nex51Circle').addEventListener('change',()=>{
   const circle=Number($('nex51Circle').value);
   if(isArgus()){$('argusSpellCost').value=String([0,1,3,5][Math.min(3,circle)]);return;}
   $('nex53DiscenteCircle').value=String(Math.min(4,circle+1));
   $('nex53VerdadeiroCircle').value=String(Math.min(4,circle+2));
 });
 $('nex53RitualImage').addEventListener('input',e=>{
   const src=e.target.value.trim();
   const preview=$('nex53RitualPreview');preview.hidden=!/^https:\/\//i.test(src);
   if(!preview.hidden)preview.src=src;
 });
 $('nex53RitualFile').addEventListener('change',e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>400000){
     message('Escolha PNG, JPG ou WebP com até 400 KB.');e.target.value='';return;
   }
   const reader=new FileReader();
   reader.onload=()=>{const preview=$('nex53RitualPreview');preview.src=String(reader.result||'');preview.hidden=false;$('nex53RitualImage').value='';message('Imagem carregada. Salve o ritual para manter a imagem.');};
   reader.readAsDataURL(file);
 });
 $('nexHbDescriptionToolbar').addEventListener('click',e=>{
   const button=e.target.closest('button[data-hb-format]');if(!button||$('nexHbDescriptionToolbar').hidden)return;
   e.preventDefault();e.stopPropagation();
   const box=$('nex51Description'),marker=button.dataset.hbFormat;
   let start=box.selectionStart,end=box.selectionEnd;
   if(start===end){box.focus();return;}
   const selected=box.value.slice(start,end);
   const wrapped=selected.startsWith(marker)&&selected.endsWith(marker)&&selected.length>2*marker.length;
   const surrounding=box.value.slice(Math.max(0,start-marker.length),start)===marker&&box.value.slice(end,end+marker.length)===marker;
   let replacement;
   if(wrapped){replacement=selected.slice(marker.length,-marker.length);}
   else if(surrounding){start-=marker.length;end+=marker.length;replacement=selected;}
   else{replacement=marker+selected+marker;}
   if(box.value.length+replacement.length-(end-start)>2000)return;
   box.setRangeText(replacement,start,end,'select');box.focus();
   box.dispatchEvent(new Event('input',{bubbles:true}));
 });
 $('nexHbImageUrl').addEventListener('input',e=>{
   const url=e.target.value.trim(),image=$('nexHbImagePreview');
   image.hidden=!/^https:\/\//i.test(url);if(!image.hidden)image.src=url;
 });
 $('nexHbImageFile').addEventListener('change',e=>{
   const file=e.target.files?.[0];if(!file)return;
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>400000){message('Escolha PNG, JPG ou WebP com até 400 KB.');e.target.value='';return;}
   const reader=new FileReader();
   reader.onload=()=>{const image=$('nexHbImagePreview');image.src=String(reader.result||'');image.hidden=false;$('nexHbImageUrl').value='';};
   reader.readAsDataURL(file);
 });
 window.addEventListener('nex:open-meus-bebes',event=>{
  const current=api()?.current?.();if(!current?.id){window.dispatchEvent(new CustomEvent('nex:meus-bebes-editor-closed'));return;}
  setLibrarySystem(SYSTEMS[0]);closeEditor();tab='itens';itemTab='Geral';$('nex51Search').value='';const draft=event.detail?.item;meusBebesContext={agentId:current.id,itemId: draft?.id||'',original:draft||null,improvised:event.detail?.improvised===true};for(const select of [$('nexHbTag'),...document.querySelectorAll('select[data-hb-sync="nexHbTag"]')]){select.innerHTML='<option>Explosivos</option><option>Suporte</option>';select.value='Explosivos';select.disabled=false;}openEditor(draft?normalize({...draft,type:'item',category:'Geral'}):null);$('nexHbTag').value=draft?.itemTag||'Explosivos';syncItemCategoryFields();editorFields();$('nex52EditorTitle').textContent=draft?'Editar '+draft.name:meusBebesContext.improvised?'Improvisar equipamento · 4 PE':'Criar Meus Bebês';$('nex52Save').textContent='Salvar na ficha';const msg=document.createElement('p');msg.id='d20xBebesEditorMessage';msg.setAttribute('role','status');$('nex52Save').before(msg);$('nex51Name').focus();
 });
 window.addEventListener('nex:open-homebrew-npc',()=>{
  tab='npcs';$('nex51Search').value='';closeEditor();renderLibrary();openEditor(null);
  $('nex52Editor')?.scrollIntoView({block:'start',behavior:'smooth'});
 });
 window.addEventListener('nex:create-campaign-threat-native',event=>{
  if(nativeSystem())setLibrarySystem(SYSTEMS[0]);
  const campaignId=String(event.detail?.campaignId||'');
  if(!campaignId)return;
  tab='ameacas';$('nex51Search').value='';closeEditor();renderLibrary();
  openEditor(normalize({type:'ameaca',name:'',description:'',threatSheet:{}}));
  $('nex51Edit').value='';
  campaignThreatContext={campaignId,entryId:''};
  $('nex52EditorTitle').textContent='Criar Ameaça da campanha';
  $('nex52Save').textContent='Salvar na campanha';
  $('nex52Editor')?.scrollIntoView({block:'start',behavior:'smooth'});
 });
 window.addEventListener('nex:edit-campaign-threat-native',event=>{
  if(nativeSystem())setLibrarySystem(SYSTEMS[0]);
  const {campaignId,entryId,threat}=event.detail||{};
  if(!campaignId||!entryId||!threat)return;
  tab='ameacas';$('nex51Search').value='';closeEditor();renderLibrary();
  const draft=normalize({...threat,id:'hb51_campaign_threat_draft',type:'ameaca'});
  openEditor(draft);$('nex51Edit').value='';
  campaignThreatContext={campaignId,entryId,originalImage:draft.image||''};
  $('nex52EditorTitle').textContent='Editar Ameaça da campanha';
  $('nex52Save').textContent='Salvar na campanha';
 });
 window.addEventListener('nex:campaign-threat-save-result',event=>{
  const details=event.detail||{};
  if(!campaignThreatContext||!details.ok&&details.entryId!==campaignThreatContext.entryId)return;
  $('nex52Save').disabled=false;$('nex52Save').textContent='Salvar na campanha';
  if(details.ok){closeEditor();message('Ficha de Ameaça salva na campanha.');}
  else message('Não foi possível salvar na campanha: '+String(details.error||'verifique a conexão'));
 });
 window.addEventListener('nex:create-campaign-npc-native',event=>{
  if(nativeSystem())setLibrarySystem(SYSTEMS[0]);
  const campaignId=String(event.detail?.campaignId||'');
  if(!campaignId)return;
  tab='npcs';$('nex51Search').value='';closeEditor();renderLibrary();
  openEditor(normalize({type:'npc',name:'',description:'',threatSheet:{}}));
  $('nex51Edit').value='';
  campaignNpcContext={campaignId,entryId:'',originalImage:''};
  $('nex52EditorTitle').textContent='Criar NPC da campanha';
  $('nex52Save').textContent='Salvar na campanha';
 });
 window.addEventListener('nex:edit-campaign-npc-native',event=>{
  if(nativeSystem())setLibrarySystem(SYSTEMS[0]);
  const details=event.detail||{},campaignId=String(details.campaignId||''),entryId=String(details.entryId||'');
  if(!campaignId||!entryId||!details.npc)return;
  const incoming=details.npc;
  const original=read().find(item=>item.type==='npc'&&item.id===incoming.id);
  const draft=normalize({
   ...(original||{id:'hb51_campaign_draft',type:'npc'}),
   name:String(incoming.name||original?.name||'NPC').slice(0,90),
   description:String(incoming.description||'').slice(0,2000),
   image:incoming.image||original?.image||'',
   threatSheet:{...(original?.threatSheet||{}),...(incoming.threatSheet||{})}
  });
  tab='npcs';$('nex51Search').value='';closeEditor();renderLibrary();openEditor(draft);
  // É um editor de campanha: não usar o ID original nem gravar na biblioteca.
  $('nex51Edit').value='';
  campaignNpcContext={campaignId,entryId,originalImage:draft.image||''};
  $('nex52EditorTitle').textContent='Editar NPC da campanha';
  $('nex52Save').textContent='Salvar na campanha';
  message('Edição vinculada à campanha. O Homebrew original não será alterado.');
 });
 window.addEventListener('nex:campaign-npc-save-result',event=>{
  const details=event.detail||{};
  if(!campaignNpcContext||(campaignNpcContext.entryId&&details.entryId!==campaignNpcContext.entryId))return;
  $('nex52Save').disabled=false;$('nex52Save').textContent='Salvar na campanha';
  if(details.ok){closeEditor();message('Ficha de NPC salva na campanha.');}
  else message('Não foi possível salvar na campanha: '+String(details.error||'verifique a conexão'));
 });
 window.addEventListener('nex:open-homebrew-npc-sheet',event=>{
  const npcId=String(event.detail?.npcId||'').slice(0,100);
  if(!npcId)return;
  tab='npcs';$('nex51Search').value='';closeEditor();renderLibrary();
  const npc=read().find(item=>item.type==='npc'&&String(item.id)===npcId);
  if(npc){view(npc);}
  else message('A ficha original deste NPC não está disponível nesta biblioteca.');
 });
 $('nex52Add').addEventListener('click',()=>openEditor(null));
 $('nex52CloseEditor').addEventListener('click',closeEditor);
 $('nex52Cancel').addEventListener('click',closeEditor);
 $('nex52Close').addEventListener('click',closeDialog);
 $('nex52Detail').addEventListener('close',()=>{opened=null;});
 $('nex51Search').addEventListener('input',renderLibrary);
 $('nex53RitualFilter').addEventListener('click',e=>{const t=e.target.closest('[data-ritual-filter]');if(!t)return;ritualFilter=t.dataset.ritualFilter;renderLibrary();});
 $('nexHbParanormalNav').addEventListener('click',e=>{
   const section=e.target.closest('[data-nex-psection]'),kind=e.target.closest('[data-nex-ckind]');if(!section&&!kind)return;
   if(section){
    if(section.dataset.nexPsection==='rituais')tab='rituais';
    else{tab='paranormal';paranormalSection=section.dataset.nexPsection;}
   }
   if(kind){tab='paranormal';paranormalSection='itens';cursedKind=kind.dataset.nexCkind;}
   $('nex51Search').value='';closeEditor();renderLibrary();
 });
 $('nexHbItemTabs').addEventListener('click',e=>{
   const button=e.target.closest('[data-nex-hb-item-tab]');if(!button)return;
   if(button.dataset.nexHbItemTab==='Melhorias')tab='melhorias';
   else{tab='itens';itemTab=button.dataset.nexHbItemTab;}
   $('nex51Search').value='';closeEditor();renderLibrary();
 });
 mount.querySelector('.nex52-tabs').addEventListener('click',e=>{
   const btn=e.target.closest('[data-nex52-tab]');if(!btn)return;
   tab=isArgus()&&btn.dataset.nex52Tab==='paranormal'?'rituais':btn.dataset.nex52Tab;ritualFilter='Todas';$('nex51Search').value='';closeEditor();renderLibrary();
 });
 $('nex53SkillTabs').addEventListener('click',e=>{
   const btn=e.target.closest('[data-nex53-skill]');
   if(!btn||!Object.hasOwn(SKILL_TABS,btn.dataset.nex53Skill)||(btn.dataset.nex53Skill==='intencao'&&librarySystem!=='Ordem Paranormal'))return;
   skillTab=btn.dataset.nex53Skill;$('nex51Search').value='';closeEditor();renderLibrary();
 });
 $('nex52ImprovementAdd').addEventListener('click',()=>{
   const input=$('nex52ImprovementName'),name=cut(input.value,80);
   if(!name){input.focus();return;}
   if(customItemImprovements.some(x=>x.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){message('Esta melhoria já foi adicionada.');return;}
   if(customItemImprovements.length>=30){message('Limite de 30 melhorias homebrew por item.');return;}
   customItemImprovements.push(name);input.value='';renderItemImprovements();input.focus();
 });
 $('nex52ImprovementName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('nex52ImprovementAdd').click();}});
 $('nex52ImprovementList').addEventListener('click',e=>{
   const button=e.target.closest('[data-nex52-improvement-remove]');if(!button)return;
   const index=Number(button.dataset.nex52ImprovementRemove);
   if(Number.isInteger(index)&&index>=0&&index<customItemImprovements.length){customItemImprovements.splice(index,1);renderItemImprovements();}
 });
 // Desativa bloqueios silenciosos de validação em campos escondidos; o editor valida os campos ativos.
 $('nex51Form').noValidate=true;
 $('nex51Form').addEventListener('submit',e=>{
   e.preventDefault();
   try{const type=$('nex51Type').value,name=cut($('nex51Name').value,90);
   if(!Object.hasOwn(LABEL,type)||!name){message('Informe um nome e um tipo.');return;}
   if(isAbilityBonusScope('main'))updateBonusDescription('main');if(type==='trilha')TRAIL_NEX.forEach(n=>updateBonusDescription(String(n)));
   const all=read(),editing=$('nex51Edit').value,old=meusBebesContext?.original||all.find(x=>x.id===editing);
   if(editing&&!old){message('O conteúdo original não foi encontrado.');return;}
   const count=all.filter(x=>currentTypes().includes(x.type)&&(tab!=='paranormal'||paranormalSection==='maldicoes'||x.category==='Itens Amaldiçoados')).length;
   if(!meusBebesContext&&!editing&&count>=50){message('Limite de 50 homebrews para esta categoria.');return;}
   if(type==='intencao'){
     if(librarySystem!=='Ordem Paranormal')return;
     const trigger=cut($('nexHbIntentionTrigger').value,500);
     if(!trigger){message('Informe o gatilho de ativação.');return;}
     if(!editing&&all.length>=300){message('Limite total da biblioteca atingido.');return;}
     if(!effectsValid(effectRows)){message('Escolha a perícia para todos os bônus de perícia.');return;}
     window.NEX51.saveIntention({id:editing||undefined,name,description:$('nex51Description').value,effectBonuses:effectRows,intention:{trigger,count:num($('nexHbIntentionCount').value,1,99,1),duration:cut($('nexHbIntentionDuration').value,150),sustain:num($('nexHbIntentionSustain').value,0,99,0)}});
     closeEditor();renderLibrary();message('Poder de Intenção salvo!');return;
   }
   if(!isArgus()&&!nativeSystem()&&type==='trilha'&&TRAIL_NEX.some(n=>!cut($('nex53TrailName'+n).value,90))){message('Informe o nome das quatro habilidades da trilha: 10%, 40%, 65% e 99%.');return;}
    if((type==='trilha'&&!TRAIL_NEX.every(n=>effectsValid(getEffects(String(n)))))||(type!=='trilha'&&!isGrenadeEditor()&&effectApplicable({type,ritualType:$('nex53RitualType').value,category:tab==='paranormal'?'Itens Amaldiçoados':$('nex52Category').value})&&!effectsValid(effectRows))){message('Escolha a perícia para todos os bônus de perícia.');return;}
    if(type==='item'&&isCursedEditor()&&cursedNoSkill()&&effectRows.some(b=>b.type==='pericia')){message('Armas, Munições e Proteções amaldiçoadas não podem ter bônus de perícia.');return;}
    if(type==='melhoria'&&IMPROVEMENT_NO_SKILL.includes($('nexHbImprovementTarget').value)&&improvementRows.some(b=>b.type==='pericia')){message('Armas, Munições e Proteções não podem ter bônus de perícia.');return;}
    if(type==='melhoria'&&!improvementRows.every(b=>BONUS_TYPES.some(([id])=>id===b.type))){message('Tipo de bônus inválido.');return;}
   if(type==='item'&&tab==='paranormal'&&cursedKind==='Acessórios Amaldiçoados'&&$('nexHbAccessoryBonus').value&&!/^\+(?:[1-9]|10)$/.test($('nexHbAccessoryBonus').value)){message('Digite um bônus no formato +1 até +10.');return;}
    if(type==='melhoria'&&!effectsValid(improvementRows)){message('Escolha a perícia beneficiada.');return;}
   if(type==='item'&&tab==='paranormal'&&cursedKind==='Acessórios Amaldiçoados'&&$('nexHbAccessoryBonus').value!==''&&!FALLBACK_SKILLS.includes($('nexHbAccessorySkill').value)){message('Selecione a perícia beneficiada.');return;}
   if(type==='maldicao'&&!cut($('nex51Description').value,2000)){message('Preencha a descrição da maldição.');return;}
   if(type==='melhoria'&&!cut($('nex51Description').value,2000)){message('Preencha a descrição da melhoria.');return;}
   if(!nativeSystem()&&type==='item'&&(tab==='paranormal'?cursedKind==='Armas Amaldiçoadas':itemTab==='Armas')&&(!$('nexHbWeaponDamage').value.trim()||!/^([1-9]|1\d|20)(?:[-–]20)?$/.test($('nexHbWeaponCritical').value.trim())||!/^\d+$/.test($('nexHbWeaponMultiplier').value.trim())||Number($('nexHbWeaponMultiplier').value)<1)){message('Confira dano, crítico e multiplicador da arma.');return;}
   if(!nativeSystem()&&type==='item'&&(tab==='paranormal'?cursedKind==='Proteções Amaldiçoadas':formItemTab()==='Proteções')&&(!/^\d+$/.test($('nexHbProtectionDefense').value)||Number($('nexHbProtectionDefense').value)>100)){message('Informe defesa válida entre 0 e 100.');return;}
   if(type==='item'&&!cut($('nex51Description').value,2000)){message('Preencha a descrição do item.');return;}
   if(type==='item'&&tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'&&$('nexHbTier').value==='0'){message('Escolha uma categoria entre I e IV.');return;}
    if(type==='item'&&(tab==='itens'&&formItemTab()==='Geral'||isCursedEditor()&&cursedKind==='Itens Paranormais')&&$('nexHbTag').value==='Explosivos'){
      if((!$('nexHbCursedExplosionDamage').value.trim()&&!meusBebesContext?.itemId)||!Number.isInteger(Number($('nexHbCursedExplosionMultiplier').value))||Number($('nexHbCursedExplosionMultiplier').value)<1||Number($('nexHbCursedExplosionMultiplier').value)>20){message('Confira o dano e o multiplicador do explosivo.');return;}
    }
   if(isGrenadeEditor()&&$('nexHbTag').value==='Suporte'){const expr=$('nexHbSupportRoll').value.replace(/\s/g,'');if(expr&&!/^(?:[1-9]\d?d(?:[2-9]|[1-9]\d{1,2}|1000)|\d{1,3})(?:[+-](?:[1-9]\d?d(?:[2-9]|[1-9]\d{1,2}|1000)|\d{1,3}))*$/i.test(expr)){message('Informe uma fórmula de dados válida, como 1d4 ou 2d6+2.');return;}}
   if(type==='item'&&(!['0','I','II','III','IV'].includes($('nexHbTier').value)||!(isArgus()?/^\d+(?:\.5)?$/.test($('nexHbSpaces').value):/^\d+$/.test($('nexHbSpaces').value))||Number($('nexHbSpaces').value)>100)){message('Categoria ou espaços inválidos.');return;}
   if(type==='poder_paranormal' && !cut($('nex51Description').value,2000)){message('Preencha a descrição do poder paranormal.');return;}
   if(!isArgus()&&type==='ritual'&&['Dano','Cura'].includes($('nex53RitualType').value)&&(Number($('nex53DiscenteCircle').value)<Number($('nex51Circle').value)||Number($('nex53VerdadeiroCircle').value)<Number($('nex53DiscenteCircle').value))){message('O círculo Discente deve ser igual ou superior ao básico; o Verdadeiro não pode ser menor que o Discente.');return;}
   if(!isArgus()&&!nativeSystem()&&type==='origem'){
     const first=$('nex55Skill1').value,second=$('nex55Skill2').value,available=isArgus()?ARGUS_SKILLS:(api()?.skillNames?.()||FALLBACK_SKILLS);
     if(!first||!second||first===second||!available.includes(first)||!available.includes(second)){
       message('Escolha duas perícias diferentes para a origem.');return;
     }
   }
   if(!meusBebesContext&&!editing&&all.length>=300){message('Limite total da biblioteca atingido.');return;}
   if(type==='item')$('nex52Category').value=tab==='paranormal'?'Itens Amaldiçoados':itemTab;
   const record=normalize({
     id:editing||'hb51_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9),
     type,name,nativeFields:nativeSystem()?readNativeFields():old?.nativeFields,description:$('nex51Description').value,requirements:$('nex51Requirements').value,
     className:$('nex51Class').value,minNex:['trilha','origem','poder_geral','poder','habilidade'].includes(type)?(old?.minNex??(type==='trilha'?10:5)):$('nex51Nex').value,circle:$('nex51Circle').value,
     element:type==='maldicao'?$('nexHbCurseElement').value:type==='item'&&tab==='paranormal'?$('nexHbElement').value:type==='poder_paranormal'?$('nex53ParanormalElement').value:$('nex51Element').value,cost:($('nex51Cost')?.value||old?.cost||0),vd:$('nex52VD').value,
     ritualType:type==='ritual'?$('nex53RitualType').value:(old?.ritualType||'Suporte'),
     discenteCircle:type==='ritual'?$('nex53DiscenteCircle').value:old?.discenteCircle,
     verdadeiroCircle:type==='ritual'?$('nex53VerdadeiroCircle').value:old?.verdadeiroCircle,
     execution:type==='ritual'?$('nex53Execution').value:(old?.execution||'Padrão'),
     range:type==='ritual'?$('nex53Range').value:(old?.range||'Pessoal'),
     area:type==='ritual'?$('nex53Area').value:old?.area,
     target:type==='ritual'?$('nex53Target').value:old?.target,
     duration:type==='ritual'?$('nex53Duration').value:old?.duration,
     effect:type==='ritual'?$('nex53Effect').value:old?.effect,
     resistance:type==='ritual'?$('nex53Resistance').value:old?.resistance,
     ritualDice:type==='ritual'?$('nex53Dice').value:old?.ritualDice,
     discenteDice:type==='ritual'?$('nex53DiscenteDice').value:old?.discenteDice,
     verdadeiroDice:type==='ritual'?$('nex53VerdadeiroDice').value:old?.verdadeiroDice,
     image:isThreatType(type)?threatImage:type==='item'?($('nexHbImageUrl').value.trim()||(!$('nexHbImagePreview').hidden?$('nexHbImagePreview').src:'')||old?.image||''):type==='ritual'?($('nex53RitualFile').files.length?(! $('nex53RitualPreview').hidden ?$('nex53RitualPreview').src:''):($('nex53RitualImage').value||(! $('nex53RitualPreview').hidden?$('nex53RitualPreview').src:''))):(old?.image||''),
     size:$('nex52Size').value,creatureType:$('nex52CreatureType').value,category:$('nex52Category').value,
     threatSheet:isThreatType(type)?readThreatSheet():(old?.threatSheet||undefined),
     cursedKind:type==='item'&&tab==='paranormal'?cursedKind:(old?.cursedKind||'Itens Paranormais'),
     paranormalActivation:old?.paranormalActivation||'',
     paranormalEffect:old?.paranormalEffect||'',
     cursedAmmoType:type==='item'&&tab==='paranormal'?$('nexHbCursedAmmoType').value:(old?.cursedAmmoType||'Balas curtas'),
     cursedAmmoBonus:type==='item'&&tab==='paranormal'?$('nexHbCursedAmmoBonus').value:(old?.cursedAmmoBonus||''),
     cursedAccessoryType:type==='item'&&tab==='paranormal'?$('nexHbCursedAccessoryType').value:(old?.cursedAccessoryType||'Anel'),
     cursedAccessoryBenefit:type==='item'&&tab==='paranormal'?$('nexHbCursedAccessoryBenefit').value:(old?.cursedAccessoryBenefit||''),
     accessoryBonus:type==='item'&&tab==='paranormal'?Number($('nexHbAccessoryBonus').value.slice(1)):(old?.accessoryBonus??0),
     accessorySkill:type==='item'&&tab==='paranormal'?$('nexHbAccessorySkill').value:(old?.accessorySkill||''),
     cursedArtifactRequirement:type==='item'&&tab==='paranormal'?$('nexHbCursedArtifactRequirement').value:(old?.cursedArtifactRequirement||''),
     curseTarget:type==='maldicao'?$('nexHbCurseTarget').value:(old?.curseTarget||'Armas'),
     improvementTarget:type==='melhoria'?$('nexHbImprovementTarget').value:(old?.improvementTarget||'Armas'),
     bonusType:type==='melhoria'?(improvementRows[0]?.type||'ataque'):(old?.bonusType||'ataque'),
     bonusValue:type==='melhoria'?(improvementRows[0]?.value||0):(old?.bonusValue??0),
     bonusSkill:type==='melhoria'?(improvementRows[0]?.skill||''):(old?.bonusSkill||''),
     improvementBonuses:type==='melhoria'?improvementRows:(old?.improvementBonuses||[]),
     effectBonusType:'',
     effectBonusValue:0,
     effectBonuses:isGrenadeEditor()?[]:type!=='trilha'&&effectApplicable({type,ritualType:$('nex53RitualType').value,category:tab==='paranormal'?'Itens Amaldiçoados':$('nex52Category').value})?effectRows:(old?.effectBonuses||[]),
     protectionDefense:type==='item'&&(tab==='paranormal'&&cursedKind==='Proteções Amaldiçoadas'||formItemTab()==='Proteções'&&tab!=='paranormal')?Number($('nexHbProtectionDefense').value):(old?.protectionDefense??1),
     weaponProficiency:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponProficiency').value:(old?.weaponProficiency||'Armas Simples'),
     weaponKind:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponKind').value:(old?.weaponKind||'Corpo a Corpo'),
     weaponWield:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponWield').value:(old?.weaponWield||'Uma Mão'),
     weaponDamage:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponDamage').value:(old?.weaponDamage||''),
     weaponSecondary:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponSecondary').value:(old?.weaponSecondary||''),
     weaponSecondaryType:type==='item'&&tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'?$('nexHbElement').value:type==='item'&&itemTab==='Armas'&&tab!=='paranormal'?$('nexHbWeaponSecondaryType').value:(old?.weaponSecondaryType||'Normal'),
     weaponCritical:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponCritical').value:(old?.weaponCritical||'20'),
     weaponMultiplier:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponMultiplier').value:(old?.weaponMultiplier||'2'),
     weaponDamageType:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponDamageType').value:(old?.weaponDamageType||'Corte'),
     weaponRange:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponRange').value:(old?.weaponRange||'—'),
     weaponQuantity:type==='item'&&(tab==='paranormal'&&cursedKind==='Armas Amaldiçoadas'||itemTab==='Armas'&&tab!=='paranormal')?$('nexHbWeaponQuantity').value:(old?.weaponQuantity??1),
     containedRitual:type==='item'&&!$('nexHbContainedRitualField').hidden?window.D20XContainedRitual?.get($('nexHbContainedRitual').value,old?.containedRitual)||null:null,
     itemTier:type==='item'?$('nexHbTier').value:(old?.itemTier||'0'),
     itemSpaces:type==='item'?$('nexHbSpaces').value:(old?.itemSpaces??1),
      itemTag:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?$('nexHbTag').value:(old?.itemTag||'Acessórios'),
      cursedExplosiveDamage:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?$('nexHbCursedExplosionDamage').value:(old?.cursedExplosiveDamage||''),
      cursedExplosiveSecondary:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?$('nexHbCursedExplosionSecondary').value:(old?.cursedExplosiveSecondary||''),
      cursedExplosiveSecondaryType:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?(tab==='paranormal'||isGrenadeEditor()?$('nexHbCursedExplosionType').value:'Normal'):(old?.cursedExplosiveSecondaryType||'Normal'),
      cursedExplosiveMultiplier:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?$('nexHbCursedExplosionMultiplier').value:(old?.cursedExplosiveMultiplier||'2'),
      cursedExplosiveRange:type==='item'&&(tab==='paranormal'||formItemTab()==='Geral')?$('nexHbCursedExplosionRange').value:(old?.cursedExplosiveRange||''),
      supportEffectName:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportName').value:(old?.supportEffectName||''),
      supportRange:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportRange').value:(old?.supportRange||''),
      supportArea:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportArea').value:(old?.supportArea||''),
      supportTarget:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportTarget').value:(old?.supportTarget||''),
      supportResistance:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportResistance').value:(old?.supportResistance||''),
      supportDuration:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportDuration').value:(old?.supportDuration||''),
      supportRoll:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportRoll').value:(old?.supportRoll||''),
      supportUnit:isGrenadeEditor()&&$('nexHbTag').value==='Suporte'?$('nexHbSupportUnit').value:(old?.supportUnit||''),
     customImprovements:type==='item'?customItemImprovements:(old?.customImprovements||[]),
     trailAbilities:type==='trilha'?TRAIL_NEX.map(n=>({nex:n,name:$('nex53TrailName'+n).value,description:$('nex53TrailDescription'+n).value,bonusType:'',bonusValue:0,bonuses:getEffects(String(n))})):(old?.trailAbilities||[]),
     skills:type==='origem'?[$('nex55Skill1').value,$('nex55Skill2').value]:(old?.skills||[])
   });
   if(isArgus()){
    const d={...(old?.argusData||{})};
    if(type==='item'){d.category=record.category;d.space=$('nexHbSpaces').value;if(itemTab==='Armas')Object.assign(d,{weaponClass:record.weaponProficiency,damage:record.weaponDamage,damageType:record.weaponDamageType,critical:record.weaponCritical,secondaryDamage:record.weaponSecondary,secondaryType:record.weaponSecondaryType,range:record.weaponRange});if(formItemTab()==='Proteções')d.defense=String(record.protectionDefense);}
    if(type==='item'&&itemTab!=='Armas'&&$('argusCustomItemFields')&&!$('argusCustomItemFields').hidden){Object.assign(d,Object.fromEntries([...$('argusCustomItemFields').querySelectorAll('[data-argus-item]')].map(e=>[e.dataset.argusItem,e.value])));if(['Armadura','Escudo'].includes(d.kind))d.protectionType=d.kind;record.itemSpaces=Number(d.space)||0;}
    if(type==='ritual')Object.assign(d,{element:$('nex51Element').value,grade:Math.min(3,Number($('nex51Circle').value)||1),kind:record.ritualType,damage:record.ritualDice,resistance:record.resistance,duration:record.duration,range:$('argusSpellRange').value,cost:Number($('argusSpellCost').value)||0,maintenance:d.maintenance??0,test:d.test||'',activation:d.activation||''});
    if(['poder_paranormal','poder_geral','poder','habilidade'].includes(type))Object.assign(d,{className:type==='poder_paranormal'?$('nex51Class').value:'',level:Math.max(1,Math.min(8,Number($('nex51Nex').value)||1)),requirements:record.requirements,activation:$('argusPowerActivation').value,cost:$('argusPowerActivation').value==='Passiva'?0:Math.max(0,Math.trunc(Number($('argusPowerCost').value)||0)),duration:$('argusPowerActivation').value==='Passiva'?'':$('argusPowerDuration').value});
    if(isThreatType(type))Object.assign(d,{kind:record.creatureType,level:Math.max(1,record.vd),pv:record.threatSheet.pv,defense:record.threatSheet.defense,attributes:record.threatSheet.attributes,element:record.threatSheet.element});
    record.argusData=normalizeArgusData(d);
   }
   if(isGrenadeEditor()){record.effectBonuses=[];record.effectBonusType='';record.effectBonusValue=0;record.effectBonusSkill='';}
   if(meusBebesContext){
    if(record.type!=='item'||record.category!=='Geral'||!['Explosivos','Suporte'].includes(record.itemTag))throw Error('Selecione um equipamento autoral válido.');
    record.effectBonuses=[];record.effectBonusType='';record.effectBonusValue=0;record.effectBonusSkill='';
    if(!api()?.saveMeusBebes?.(meusBebesContext.agentId,record,meusBebesContext.itemId,meusBebesContext.improvised))throw Error('Não foi possível salvar na ficha.');
    closeEditor();return;
   }
   if(campaignThreatContext&&record.type==='ameaca'){
    if(!record.image)record.image=campaignThreatContext.originalImage||'';
    const frame=document.getElementById('nexCampaignRoomFrame');
    if(!frame?.contentWindow){message('Abra novamente a campanha para salvar a ameaça.');return;}
    frame.contentWindow.postMessage({
     type:'nex-campaign-save-threat-native',
     campaignId:campaignThreatContext.campaignId,entryId:campaignThreatContext.entryId,
     threat:{type:'ameaca',name:record.name,description:record.description,image:record.image,
      vd:record.vd,size:record.size,creatureType:record.creatureType,threatSheet:record.threatSheet}
    },location.origin);
    $('nex52Save').disabled=true;$('nex52Save').textContent='Salvando…';
    message('Salvando a Ameaça na campanha…');
    return;
   }
   if(campaignNpcContext&&record.type==='npc'){
    if(!record.image)record.image=campaignNpcContext.originalImage||'';
    const frame=document.getElementById('nexCampaignRoomFrame');
    if(!frame?.contentWindow){message('A campanha não está disponível. Abra novamente a sala.');return;}
    frame.contentWindow.postMessage({
     type:'nex-campaign-save-npc-native',
     campaignId:campaignNpcContext.campaignId,
     entryId:campaignNpcContext.entryId,
     npc:{type:'npc',name:record.name,description:record.description,image:record.image,threatSheet:record.threatSheet}
    },location.origin);
    $('nex52Save').disabled=true;
    $('nex52Save').textContent='Salvando…';
    message('Salvando a ficha na campanha…');
    return;
   }
   const group=record.type==='maldicao'||record.type==='item'&&record.category==='Itens Amaldiçoados'?'paranormal':Object.keys(TABS).find(key=>TABS[key].includes(record.type))||tab;
   if(!editing&&group!==tab){message('Selecione a categoria correta antes de salvar.');return;}
   try{
     write(editing?all.map(x=>x.id===editing?record:x):[record,...all]);
     tab=group;
     if(group==='paranormal'){paranormalSection=record.type==='maldicao'?'maldicoes':'itens';cursedKind=record.cursedKind||'Itens Paranormais';}
     if(group==='habilidades'){const category=Object.keys(SKILL_TABS).find(k=>SKILL_TABS[k].includes(record.type));if(category)skillTab=category;}
     closeEditor();renderLibrary();
     if(librarySystem===SYSTEMS[0]&&record.type==='origem')document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));
     message(editing?'Homebrew atualizado. Fichas já associadas continuam com a versão anterior.':'Homebrew salvo!');
   }catch(error){console.error(error);message('Falha ao salvar o homebrew neste dispositivo.');}
   }catch(error){
     console.error('NEX: falha ao processar salvamento de homebrew',error);
     message('Não foi possível salvar: '+String(error?.message||error));
   }
 });
 $('nex51List').addEventListener('click',async e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const id=btn.dataset.nex52Settings||btn.dataset.nex52Edit||btn.dataset.nex52Delete||btn.dataset.nex52View||btn.dataset.nex52Duplicate;
   if(!id)return;const item=read().find(x=>x.id===id);if(!item)return;
   if(btn.dataset.nex52Settings){
     const menu=mount.querySelector('[data-nex52-menu="'+id+'"]');
     const show=menu?.hidden;mount.querySelectorAll('.nex52-settings').forEach(x=>x.hidden=true);
     mount.querySelectorAll('[data-nex52-settings]').forEach(x=>x.setAttribute('aria-expanded','false'));
     if(menu){menu.hidden=!show;btn.setAttribute('aria-expanded',String(show));}
     return;
   }
   if(btn.dataset.nex52Edit){if(item.type==='maldicao'){tab='paranormal';paranormalSection='maldicoes';}else if(item.type==='item'&&item.category==='Itens Amaldiçoados'){tab='paranormal';paranormalSection='itens';cursedKind=item.cursedKind||'Itens Paranormais';}else if(item.type==='item')itemTab=canonicalCategory(item.category);openEditor(item);return;}
   if(btn.dataset.nex52Duplicate&&item.type==='ameaca'){
     try{const items=read(),deleted=readDeletedIds();let newId;do{newId='hb_'+crypto.randomUUID().replace(/-/g,'');}while(deleted.has(newId)||items.some(x=>x.id===newId));const copy=normalize({...JSON.parse(JSON.stringify(item)),id:newId,name:item.name.slice(0,80)+' (Cópia)',originShareId:'',originItemId:'',originalCreatorUid:''});write([...items,copy]);renderLibrary();document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));window.dispatchEvent(new Event('nex-auto-local-change'));message('Ameaça duplicada.');}catch(error){console.error(error);message('Não foi possível duplicar a ameaça.');}return;
   }
   if(btn.dataset.nex52Delete){
     if(!(await window.d20xAsk('confirm','Excluir "'+item.name+'" da biblioteca? As fichas que já receberam este conteúdo não serão alteradas.')))return;
     try{markDeletedId(id);write(read().filter(x=>x.id!==id));if(read().some(x=>x.id===id))throw Error('Ameaça ainda presente após a exclusão');renderLibrary();document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));window.dispatchEvent(new Event('nex-auto-local-change'));message('Homebrew excluído da biblioteca.');}
     catch(error){console.error(error);message('Falha ao salvar a exclusão.');}
     return;
   }
   if(btn.dataset.nex52View)view(item);
 });
 $('nex52Apply').addEventListener('click',()=>{
   if(librarySystem!==SYSTEMS[0])return;
   const item=read().find(x=>x.id===opened),agentId=$('nex51Target').value;
   if(!item||!agentId){message('Selecione um personagem antes de adicionar.');return;}
   try{
     const result=api().attach(agentId,item);closeDialog();renderSheet();
     message(result?'Homebrew adicionado à ficha escolhida.':'Esse homebrew já está na ficha.');
   }catch(error){console.error(error);message('Falha ao adicionar homebrew: '+String(error.message||error));}
 });
 sheet.addEventListener('click',async e=>{
   const b=e.target.closest('[data-nex52-detach]');if(!b)return;
   if(!(await window.d20xAsk('confirm','Remover esse homebrew da ficha atual?')))return;
   try{api().detach(b.dataset.nex52Detach);renderSheet();message('Homebrew removido da ficha.');}
   catch(error){console.error(error);message('Não foi possível remover o homebrew.');}
 });
 
 function migrateLegacy(system){
  if(system===SYSTEMS[0])return;
  const dest=libraryKey(system),marker=dest+':legacyImported';
  if(localStorage.getItem(marker))return;
  const legacyKey=system==='Argus D20'?'d20x_argus_homebrew_v1':'d20x_universal_records:'+encodeURIComponent(system)+':homebrew';
  const raw=JSON.parse(localStorage.getItem(legacyKey)||'[]');
  if(!Array.isArray(raw))return;
  const current=read(system),seen=new Set(current.map(x=>x.id)),deleted=readDeletedIds(system);
  const types={'Ameaças':'ameaca','Criatura':'ameaca','NPC':'npc','NPCs':'npc','Habilidades':'habilidade','Origens':'origem','Poderes Gerais':'poder_geral','Poderes Paranormais':'poder_paranormal','Trilhas':'trilha','Itens':'item','Armas':'item','Munições':'item','Proteções':'item','Itens Gerais':'item','Itens Amaldiçoados':'item','Melhorias':'melhoria','Maldições':'maldicao','Magias':'ritual','Geral':'item'};
  for(const [index,x] of raw.entries()){
   if(!x||typeof x!=='object'||!String(x.name||'').trim())continue;
   const rawId=String(x.id||index),id='legacy_'+rawId.replace(/[^\w-]/g,'_').slice(0,85);
   if(seen.has(id)||deleted.has(id))continue;
   const type=types[x.category]||'habilidade';
   const attrs=typeof x.attributes==='object'&&x.attributes?x.attributes:Object.fromEntries(String(x.attributes||'').split('\n').map(v=>v.split(':')).filter(v=>v.length===2).map(([k,v])=>[k.trim(),v.trim()]));
   const attributeMap=Object.fromEntries(Object.entries(attrs).map(([k,v])=>[k.toLowerCase(),v]));
   const notes=[x.note??x.notes??x.description,x.type&&'Tipo: '+x.type,x.level&&'Nível / referência: '+x.level,x.pm!==''&&x.pm!=null?'Recurso: '+x.pm:'',x.attributes&&'Atributos anteriores: '+(typeof x.attributes==='object'?Object.entries(x.attributes).map(([k,v])=>k+': '+v).join(' · '):x.attributes),x.attacks&&'Ações: '+x.attacks,x.abilities&&'Habilidades: '+x.abilities,x.saves&&'Testes: '+x.saves,x.skills&&'Perícias: '+x.skills].filter(Boolean).join('\n\n');
   const record=normalize({id,type,name:String(x.name),description:notes,image:x.photo||x.image,category:type==='item'?canonicalCategory(x.category):'Geral',creatureType:x.type,size:x.size,threatSheet:{attributes:attributeMap,pv:x.pv,defense:x.defense,deslocamento:x.movement,resistencias:x.resistances,imunidades:x.immunities,vulnerabilidades:x.weaknesses,habilidades:x.abilities,notas:[x.attacks,x.saves,x.skills].filter(Boolean).join('\n')}});
   current.push(record);seen.add(id);
  }
  if(current.length>300)throw Error('Biblioteca anterior excede o limite; dados originais preservados.');
  if(raw.length)write(current,system);
  localStorage.setItem(marker,'1');
 }
 function setLibrarySystem(system){
  if(system==='Argus D20')ensureArgusCardStyles();
  if(!SYSTEMS.includes(system)||system===librarySystem)return;
  closeDialog();closeEditor();
  librarySystem=system;
  adaptArgusItemOptions();
  mount.dataset.homebrewSystem=system;
  tab='ameacas';skillTab='origens';itemTab='Armas';paranormalSection='itens';cursedKind='Itens Paranormais';ritualFilter='Todas';$('nex51Search').value='';
  resetForm();let warning='';try{migrateLegacy(system)}catch(error){console.warn(error);warning='Não foi possível importar a biblioteca anterior. Os registros originais foram preservados.'}
  renderLibrary();message(warning);
 }

 window.NEX51={renderLibrary,renderSheet,setLibrarySystem,describeBonuses,hasBonusLine,cleanBonusDescription,
  saveIntention:(record)=>{
   const system='Ordem Paranormal',items=read(system),old=items.find(x=>x.id===record.id);
   if(old&&old.type!=='intencao')throw Error('Registro inválido.');
   if(!record.name||!record.intention?.trigger)throw Error('Informe nome e gatilho.');
   if(!old&&items.filter(x=>x.type==='intencao').length>=50)throw Error('Limite de 50 poderes de intenção.');
   const id=old?old.id:'hb_'+crypto.randomUUID().replace(/-/g,'');
   const next=normalize({...old,...record,id,type:'intencao'});
   write(old?items.map(x=>x.id===id?next:x):[...items,next],system);
   document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));
   window.dispatchEvent(new Event('nex-auto-local-change'));return next;
  },
  deleteIntention:(id)=>{
   const system='Ordem Paranormal',items=read(system);
   if(!items.some(x=>x.id===id&&x.type==='intencao'))return;
   markDeletedId(id,system);write(items.filter(x=>x.id!==id),system);
   document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));
   window.dispatchEvent(new Event('nex-auto-local-change'));
  },
  readLibrary:()=>read(SYSTEMS[0]),readSystemLibrary:system=>read(system),
  importHomebrews:(items,shareId,authorUid,system=SYSTEMS[0])=>{
   if(!SYSTEMS.includes(system))throw Error('Sistema inválido');
   if(!Array.isArray(items)||!items.length||items.length>20||typeof shareId!=='string')throw Error('Pacote inválido');
   const current=read(system),next=current.slice(),deleted=readDeletedIds(system),added=[];
   for(const incoming of items){
    if(!incoming||!valid(incoming))throw Error('Homebrew compartilhado inválido');
    if(current.some(x=>x.originShareId===shareId&&x.originItemId===incoming.id))continue;
    let newId='';
    do{newId='hb_'+crypto.randomUUID().replace(/-/g,'');}while(deleted.has(newId)||next.some(x=>x.id===newId));
    const copy=normalize({...incoming,id:newId,originShareId:shareId,originItemId:incoming.id,originalCreatorUid:''});
    next.push(copy);added.push(copy);
   }
   if(added.length){
    write(next,system);
    renderLibrary();
    document.dispatchEvent(new Event('nex-advanced-homebrew-library-changed'));
    window.dispatchEvent(new Event('nex-auto-local-change'));
   }
   return {added:added.length,skipped:items.length-added.length};
  }
 };
 document.addEventListener('nex51-ready',renderLibrary);
 const requestedNpc=new URLSearchParams(location.search).get('viewNpc');
 if(requestedNpc){
  window.addEventListener('load',()=>{
   window.dispatchEvent(new CustomEvent('nex:open-homebrew-npc-sheet',{detail:{npcId:requestedNpc}}));
   const url=new URL(location.href);url.searchParams.delete('viewNpc');history.replaceState(history.state,'',url);
  },{once:true});
 }
 if(new URLSearchParams(window.location.search).get('createNpc')==='1'){
  window.addEventListener('load',()=>{
   window.dispatchEvent(new CustomEvent('nex:open-homebrew-npc'));
   const url=new URL(location.href);url.searchParams.delete('createNpc');history.replaceState(history.state,'',url);
  },{once:true});
 }
 mount.dataset.homebrewSystem=librarySystem;resetForm();renderLibrary();
})();