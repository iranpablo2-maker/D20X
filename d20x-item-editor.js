/* NEX: detalhes dos itens e editor visual. Mantém os dados originais de inventário. */
(function(){
'use strict';
const by=id=>document.getElementById(id);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const cats=['Arma','Munição','Proteção','Geral','Item Amaldiçoado'];
const sec={'Arma':'Armas','Munição':'Munições','Proteção':'Proteções','Geral':'Geral','Item Amaldiçoado':'Itens Amaldiçoados'};
const models=[...(window.NEX_ITEM_CATALOG?.items||[]),...(window.NEX_BASE_WEAPONS||[]),...(window.NEX_ITEM_BOOKS||[]),...(window.NEX_ITEM_COMPLEMENTS?.items||[]),...(window.NEX_ITEM_VARIANTS||[]),...(window.NEX_MISSING_EQUIPMENT||[]),...(window.NEX_BASE_CURSED||[])];
const unarmedId='d20x-virtual-unarmed';
const unarmedItem={id:unarmedId,name:'Ataque desarmado',category:'Arma',quantity:1,spaces:0,equipped:true};
const isCrowbar=item=>item?.category==='Geral'&&norm(item.name).trim()==='pe de cabra';
const isSoqueira=item=>item?.category==='Geral'&&/^(soqueira|soco ingles)( \(soqueira\)| \(soco ingles\))?$/.test(norm(item.name).trim());
const isOldCoronhada=item=>norm(item?.name).trim()==='coronhada';
const equippedSoqueira=()=> (state.items||[]).find(i=>isSoqueira(i)&&i.equipped&&Number(i.quantity??1)>0);
const equippedFirearms=()=> (state.items||[]).filter(i=>i.equipped&&Number(i.quantity??1)>0&&i.category==='Arma'&&/fogo/i.test(detail(i).kind));
const coronhadas=()=>{const guns=equippedFirearms(),i=guns.find(g=>String(g.id)===String(state.d20xCoronhadaGun))||guns[0];return i?[{id:'d20x-coronhada:single',name:'Coronhada',category:'Arma',quantity:1,spaces:0,equipped:true,firearm:i}]:[];};
const brassId='d20x-virtual-soqueira';
const isUnarmedDamage=(item,d={})=>[unarmedId,brassId].includes(String(item?.id))||/^(?:desarmado|ataque desarmado|golpe desarmado|soco(?: \(ataque desarmado\)| \(soco ingl[eê]s\))?)$/i.test(String(d.name||item?.name||'').trim())||/desarmad/i.test(String(d.wield||d.kind||''));
const brassAttack=()=>{const sq=equippedSoqueira();return sq?{id:brassId,name:'Ataque desarmado',category:'Arma',quantity:1,spaces:0,equipped:true,soqueira:sq}:null;};
const find=id=>String(id)===unarmedId?unarmedItem:String(id)===brassId?brassAttack():String(id).startsWith('d20x-coronhada:')?coronhadas().find(i=>i.id===String(id)):(state.items||[]).find(it=>String(it.id)===String(id));
const number=(x,def=0)=>Number.isFinite(Number(x))?Number(x):def;
const stock=i=>Math.max(0,Math.min(9999,Math.trunc(number(i?.quantity??1,1))));
const baseSpaces=x=>Math.max(0,Math.min(100,Math.round(number(x,1)*2)/2));
const ammoKind=x=>norm(x).trim().replace(/\s+/g,' ').replace(/s\b/g,'');
function compatibleAmmo(d,i){
 if(!i||i.category!=='Munição'||stock(i)===0)return false;
 const required=ammoKind(d.ammo||d.ammunition);
 if(!required||/^(?:—|-|nao informado|nenhuma)$/.test(required))return !/corpo a corpo|desarmado/i.test(d.kind||'');
 const actual=ammoKind(i.nexInfo?.ammoType||i.name);
 return actual===required||actual.startsWith(required+' ')||actual.startsWith(required+'(');
}
function clearAmmoLink(id){
 for(const i of state.items||[])if(String(i.nexInfo?.ammoItemId||'')===String(id))i.nexInfo.ammoItemId='';
}
const lookup=item=>isSoqueira(item)?models.find(x=>norm(x.name)==='soqueira'&&x.section==='Geral'):models.find(x=>norm(x.name)===norm(item.name)&&x.section===sec[item.category])||models.find(x=>norm(x.name)===norm(item.name));
const stat=(obj,name)=>(obj?.stats||[]).find(r=>norm(r[0])===norm(name))?.[1]||'';
function detail(item){
 if(item.ppBlood)return {name:'Arma de Sangue',category:'Arma',kind:'Corpo a corpo',proficiency:'Armas Simples',wield:'Leve',damage:nexPowerAffinity('Arma de Sangue')?'1d10':'1d6',damageType:'Sangue',critical:'20',multiplier:'2',range:'Corpo a corpo',secondary:'—'};
 if(item.firearm)return {name:'Coronhada',category:'Arma',quantity:1,spaces:0,kind:'Corpo a corpo',wield:'Leve',damage:/duas m[aã]os/i.test(detail(item.firearm).wield)?'1d6':'1d4',critical:'20',multiplier:'2',damageType:'Impacto',range:'Corpo a corpo',secondary:'—'};
 if(item.id===unarmedId||item.id===brassId){const sq=item.soqueira,d=sq?detail(sq):{};return {...d,name:'Ataque desarmado',category:'Arma',quantity:1,spaces:0,kind:'Corpo a corpo',wield:'Desarmado',damage:'1d3',critical:'20',multiplier:'2',damageType:'Impacto (não letal)',range:'Corpo a corpo',secondary:'—',damageBonus:sq?1+(Number(d.damageBonus)||0):0,description:'Soco, chute ou outro ataque desarmado.'};}
 const model=lookup(item)||{},pairs={};
 for(const fragment of String(item.detail||'').split(/\s*·\s*/)){
  const match=fragment.trim().match(/^([^:]+):\s*(.+)$/);
  if(match)pairs[norm(match[1])]=match[2].trim();
 }
 const getStat=(...labels)=>labels.map(label=>
  String(stat(model,label)||'').trim()).find(Boolean)||'';
 const rawCrit=String(pairs['critico']||getStat('Crítico')||'').replace(/\s/g,'');
 const fromCrit=rawCrit.match(/^(\d{2})(?:[\/x×](?:[x×])?(\d+))?$/i);
 const critNumber=rawCrit.match(/^(\d{2})/);
 const critMulti=rawCrit.match(/[x×](\d+)/i);
 const weaponSources=[
  ...(window.NEX_ITEM_CATALOG?.items||[]),
  ...(window.NEX_BASE_WEAPONS||[]),
  ...(window.NEX_ITEM_BOOKS||[]),
  ...(window.NEX_ITEM_COMPLEMENTS?.items||[]),
  model
 ].filter(x=>x&&norm(x.name)===norm(item.name) && (x.section==='Armas'||item.category==='Arma'));
 const metadata=weaponSources.map(x=>String(x.subtitle||'').trim())
  .find(x=>/^\s*(?:Arma\s+)?(?:simples|t[aá]tica|pesada)\s*·\s*[^·]+\s*·\s*[^·]+/i.test(x))
  ||weaponSources.map(x=>String(x.description||'').trim())
  .find(x=>/^\s*Arma\s+(?:simples|t[aá]tica|pesada)\s*·\s*[^·]+\s*·\s*[^·]+/i.test(x))
  ||model.subtitle||'';
 const sub=String(metadata).split('·').map(x=>x.trim());
 const proficiency=(function(){
  const value=norm(sub[0]||'');
  if(/(?:^|\s)(?:tatica|taticas)(?:$|\s)/.test(value))return 'Armas Táticas';
  if(/(?:^|\s)(?:simples)(?:$|\s)/.test(value))return 'Armas Simples';
  if(/(?:^|\s)(?:pesada|pesadas)(?:$|\s)/.test(value))return 'Armas Pesadas';
  return String(sub[0]||'').trim();
 })();
 const isWeapon=(item.category==='Arma'||sec[item.category]==='Armas');
 const unavailable=isWeapon?'Não informado':'—';
 const archiveItem=(window.NEX_ARQUIVOS?.items||[]).find(x=>norm(x.name)===norm(item.name)&&x.section===sec[item.category]);
 const fallback={
  name:item.name||model.name||'',
  category:cats.includes(item.category)?item.category:(model.section==='Armas'?'Arma':'Geral'),
  quantity:number(item.quantity,1),
  spaces:Number.isFinite(Number(item.spaces))?Number(item.spaces):number(model.spaces,1),
  proficiency:proficiency||unavailable,
  kind:sub[1]||unavailable,
  wield:sub[2]||unavailable,
  ammo:pairs['municao']||getStat('Munição')||weaponSources.map(x=>stat(x,'Munição')||x.ammo||x.ammunition||'').find(Boolean)||'',
  damage:pairs.dano||getStat('Dano')||unavailable,
  secondary:pairs['dano secundario']||getStat('Dano secundário')||'—',
  secondaryType:pairs['tipo do dano secundario']||'Normal',
  critical:critNumber?.[1]||'20',
  multiplier:critMulti?.[1]||'2',
  damageType:pairs['tipo de dano']||pairs.tipo||getStat('Tipo de dano','Tipo')||unavailable,
  range:pairs.alcance||getStat('Alcance')||'—',
  tier:pairs.categoria||getStat('Categoria')||'Não informado',
  upgrades:'',
  image:'',
  description:(()=>{
   const existing=String(item.description||'').trim();
   if(existing && !/detalhes a conferir|consulte (o livro|as regras|os valores|o mestre)|equipamento listado na tabela|estatísticas de jogo conforme|dados de jogo da tabela|munição listada na tabela|item amaldiçoado listado na tabela|é um equipamento geral de|é um artefato paranormal/i.test(existing))return existing;
   const replacement=model.name?window.NEX_ITEM_DESCRIBE?.(model):'';
   if(archiveItem?.description)return archiveItem.description+' Fonte: '+archiveItem.source+'.';
   if(replacement)return replacement;
   const saved=String(item.detail||'').split(/\s*·\s*/)[0].trim();
   const auto=/^(?:Estatísticas de jogo conforme|Dados de jogo da tabela|Equipamento listado na tabela|Item amaldiçoado listado na tabela|Detalhes a conferir|Arma [·:]|Equipamento [·:]|Proteção [·:])/i;
   return saved && !auto.test(saved) && !/^(?:dano|categoria|crítico|espaços|tipo|alcance)\s*:/i.test(saved)
      ?saved:(model.description||saved||'Descrição não cadastrada.');
  })()
 };
 const saved=item.nexInfo&&typeof item.nexInfo==='object'?item.nexInfo:{};
 const merged={...fallback};
 for(const [key,value] of Object.entries(saved)){
  // Campos vazios salvos em fichas antigas não podem apagar os dados do catálogo.
  if(value===null || value===undefined || (typeof value==='string' && !value.trim()))continue;
  if(['proficiency','kind','wield'].includes(key)
    && /^(?:n[aã]o informado|n[aã]o cadastrad[oa]|—|-|arma|suplemento|arquivos secretos)$/i.test(String(value).trim())
    && fallback[key] && !/^(?:n[aã]o informado|—|-)$/i.test(String(fallback[key]).trim()))continue;
  merged[key]=value;
 }
 // Nome, tipo e estoque pertencem ao registro atual, não à cópia do editor.
 if(typeof item.name==='string'&&item.name.trim())merged.name=item.name;
 if(cats.includes(item.category))merged.category=item.category;
 if(item.quantity!==null&&item.quantity!==undefined&&Number.isFinite(Number(item.quantity)))merged.quantity=Math.max(0,Math.trunc(Number(item.quantity)));
 // Migra apenas a classificação antiga dos itens de catálogo já corrigidos.
 if(['Espingarda Serrada','Rifle de Atirador Designado'].includes(item.name)&&fallback.kind==='Fogo'&&merged.kind==='Disparo'&&!/homebrew|personalizado/i.test(saved.catalogSource||''))merged.kind='Fogo';
 // Caso a ficha seja antiga, preenche com os metadados disponíveis sem
 // sobrescrever alterações feitas pelo jogador.
 for(const key of ['proficiency','kind','wield','damage','secondary','critical','multiplier','damageType','range','tier','description']){
  if(merged[key]===null || merged[key]===undefined || String(merged[key]).trim()==='')merged[key]=fallback[key];
 }
 // Atualiza somente descrições oficiais antigas destes dois itens, sem alterar textos personalizados.
 if(model.name&&['granada de gas sonifero','granada de pem'].includes(norm(model.name))){
  const old=String(merged.description||'').trim();
  if(!old||/^(?:Granada fictícia com efeitos de sono e fadiga determinados pelo sistema\.|Granada que interfere em eletrônicos e criaturas de Energia no cenário\.|Equipamento listado na tabela|.*Efeito especial não cadastrado separadamente)/i.test(old)){
   merged.description=window.NEX_ITEM_DESCRIBE?.(model)||model.description||old;
  }
 }
 if(Number.isFinite(item.arcItemPV))merged.description+=' · Integridade do item: '+item.arcItemPV+(item.arcItemPVMax?' / '+item.arcItemPVMax:'')+' PV.';
 if(item.arcQuaseMod)merged.description+=' · Quase Novo: modificação temporária até o próximo interlúdio.';
 if(isSoqueira(item))Object.assign(merged,{description:'Soco inglês (soqueira): +1 no dano desarmado. Aceita modificações e maldições de armas corpo a corpo.'});
 if(isCrowbar(item))Object.assign(merged,{proficiency:'Armas Simples',kind:'Corpo a corpo',wield:'Uma ou duas mãos',damage:item.d20xCrowbarGrip==='2'?'1d8':'1d6',critical:'20',multiplier:'2',damageType:'Impacto',range:'Corpo a corpo',tier:'0',description:'Ferramenta que funciona como bastão em combate: 1d6 com uma mão ou 1d8 com duas mãos.'});
 const rules=window.NEX_ITEM_MODS;
 if(!rules)return merged;
 const baseTier=String(saved.baseTier||merged.tier||'0');
 const calculated=rules.calculate({...merged,baseTier});
 return {...merged,...calculated,baseTier,tier:calculated.effectiveTier,
  baseAttackBonus:Number(merged.baseAttackBonus??merged.attackBonus)||0,
  baseDamageBonus:Number(merged.baseDamageBonus??merged.damageBonus)||0,
  attackBonus:(Number(merged.baseAttackBonus??merged.attackBonus)||0)+calculated.attackBonus,
  damageBonus:(Number(merged.baseDamageBonus??merged.damageBonus)||0)+calculated.damageBonus};
}
const style=document.createElement('style');style.id='nex-item-details-style';
style.textContent=[
'#sheetScreen .nex-curse-description{display:block;margin-top:5px;line-height:1.5;font-size:12px;color:#e1dde3;white-space:normal}',
'#sheetScreen .nex-item-card-new{background:#1e1d20;border:1px solid #3e3031;border-radius:5px;margin:7px 0;overflow:hidden;color:#fff}',
'#sheetScreen .nex-item-card-new>summary{cursor:pointer;list-style:none;padding:12px 10px;display:flex;align-items:center;gap:13px}',
'#sheetScreen .nex-item-card-new>summary::-webkit-details-marker{display:none}',
'#sheetScreen .nex-item-chevron{color:#fa3a4a;font-size:23px;flex:none}',
'#sheetScreen .nex-item-card-new[open] .nex-item-chevron{transform:rotate(180deg)}',
'#sheetScreen .nex-item-main{min-width:0;flex:1}',
'#sheetScreen .nex-item-main strong{display:block;font-size:15px}',
'#sheetScreen .nex-item-short{display:flex;gap:12px;flex-wrap:wrap;color:#f64453;font-size:12px;margin-top:4px}',
'#sheetScreen .nex-item-short b{color:#fff}',
'#sheetScreen .nex-item-card-body{padding:12px;border-top:1px solid #ca323f}',
'#sheetScreen .nex-item-subtitle{font-size:11px;font-weight:700;font-style:italic;color:#edd9db}',
'#sheetScreen .nex-item-card-stats{color:#ff3c4c;font-size:12px;line-height:1.8;margin-top:5px}',
'#sheetScreen .nex-item-card-stats b{color:#fff}',
'#sheetScreen .nex-item-card-description{color:#fff;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;margin:12px 0}',
'#sheetScreen .nex-item-card-image{width:auto;max-width:100%;max-height:190px;object-fit:contain}',
'#sheetScreen .nex-item-card-buttons{display:flex;justify-content:space-between;gap:10px}',
'#sheetScreen .nex-item-card-buttons button{border:0;background:transparent;font-size:12px;padding:8px}',
'#sheetScreen .nex-item-remove{color:#f05562!important}',
'#sheetScreen .nex-item-edit{color:#49b96b!important}',
'#sheetScreen .nex-item-card-new{background:#1c1c1e!important;border:1px solid #303035!important;border-radius:5px!important;margin:8px 0!important;box-shadow:none!important}',
'#sheetScreen .nex-item-card-new{position:relative!important}',
'#sheetScreen .nex-item-card-new>summary{padding-right:56px!important}',
'#sheetScreen .nex-combat-equipped{background:#000!important;border:1px solid #38252b!important}',
'#sheetScreen .nex-combat-weapon{position:relative;border-bottom:1px solid #A92837;padding:10px 8px;background:#000!important;color:#fff;display:flex;align-items:center;gap:10px;min-width:0}',
'#sheetScreen .nex-combat-weapon-main{flex:1;min-width:0}',
'#sheetScreen .nex-combat-weapon-name{font-size:14px;font-weight:800;line-height:1.5;display:block}',
'#sheetScreen .nex-combat-weapon-summary{font-size:12px;color:#da4b5b;margin-top:2px;line-height:1.5}',
'#sheetScreen .nex-grenade-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0}',
'#sheetScreen .nex-grenade-facts>div{display:flex;flex-direction:column;gap:2px;background:#211b20;border:1px solid #4f3038;border-radius:4px;padding:5px 7px;min-width:0}',
'#sheetScreen .nex-grenade-facts small{font-size:10px;color:#bbaab2;line-height:1.2}',
'#sheetScreen .nex-grenade-facts b{font-size:12px;color:#f5f0f2;line-height:1.25;overflow-wrap:anywhere}',
'#sheetScreen .nex-grenade-effect{font-size:11px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;border-left:2px solid #a92837;padding:5px 7px;margin-top:7px;color:#d7c8ce}',
'#sheetScreen .nex-grenade-effect strong{display:block;color:#e44855;margin-bottom:3px}',
'#sheetScreen .nex-grenade-tag{display:block;font-size:10px;color:#c6a5ae;margin-top:2px}',
'#nexWeaponRollPopup .nex-grenade-roll-total{display:flex;justify-content:space-between;align-items:center;margin-top:6px;padding:4px 7px;border:1px solid #63404a;border-radius:4px;color:#e6d8df;font-size:11px}',
'#nexWeaponRollPopup .nex-grenade-roll-total b{font-size:16px;color:#fff}',
'#sheetScreen .nex-combat-weapon-details{padding:11px 9px 12px;background:#000!important;font-size:12px;line-height:1.85;color:#e6dfe3}',
'#sheetScreen .nex-combat-weapon-details b{color:#fff}',
'#sheetScreen .nex-combat-weapon-details .nex-combat-stat-label{color:#dd4b58}',
'#sheetScreen .nex-combat-die-button{border:0!important;background:transparent!important;padding:7px!important;cursor:pointer!important;flex:none;color:#f1eded!important;display:grid!important;place-items:center!important;border-radius:5px!important}',
'#sheetScreen .nex-combat-die-button:hover{color:#e34a58!important;background:#A92837!important}',
'#sheetScreen .nex-combat-die-button .nex-combat-d20-image{width:29px!important;height:33px!important;object-fit:contain!important;display:block!important;border:0!important;pointer-events:none;background:#000!important;border-radius:4px}',
'#sheetScreen .nex-combat-die-button{padding:1px 3px!important;min-width:34px!important;min-height:35px!important}',
'#sheetScreen .nex-combat-weapon-toggle{background:none!important;border:0!important;padding:7px 8px!important;color:#da4754!important;font-size:19px!important;line-height:1!important;cursor:pointer!important;flex:none!important;align-self:center!important}',
'#sheetScreen .nex-combat-weapon-toggle:hover{color:#ff7883!important}',
'#sheetScreen .nex-combat-weapon-toggle:focus-visible{outline:2px solid #db4c59!important}',
'#sheetScreen .nex-combat-weapon-details[hidden]{display:none!important}',
'#sheetScreen .nex-combat-weapon-remove{border:0!important;background:transparent!important;color:#ef5d65!important;font-size:12px!important;padding:7px 5px!important;margin-top:9px!important;cursor:pointer!important}',
'#sheetScreen .nex-combat-weapon-remove:hover{text-decoration:underline!important;color:#ff8a90!important}',
'#sheetScreen .nex-secondary-damage-line{display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:6px!important}',
'#sheetScreen .nex-secondary-roll-button{font:inherit!important;font-size:11px!important;cursor:pointer!important;border:1px solid #9d46ea!important;background:#251b30!important;color:#dfb4ff!important;border-radius:4px!important;padding:4px 7px!important;margin-left:8px!important}',
'#sheetScreen .nex-secondary-roll-button:hover{background:#3c2851!important}',

'#nexWeaponRollPopup[hidden]{display:none!important}',
'#nexWeaponRollPopup:has(.weapon-results){width:min(394px,calc(100vw - 24px));background:#19181c;border-radius:10px;padding:10px 14px 12px;overscroll-behavior:contain}',
'#nexWeaponRollPopup:has(.weapon-results) .nex-weapon-roll-head strong{overflow-wrap:anywhere}',
'#nexWeaponRollPopup:has(.weapon-results) .nex-weapon-roll-head button{width:32px;height:32px;flex:none}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-stats{grid-template-columns:1fr 1fr;background:#27252b;border-radius:7px;padding:9px 0;margin-bottom:6px}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-column{border-color:#49454d}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-column:last-child{border:0}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-label{color:#e4dfe5;letter-spacing:.5px;margin-top:3px}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-value{font-size:28px;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .weapon-line{display:grid;grid-template-columns:minmax(94px,31%) minmax(0,1fr) auto;gap:6px;align-items:center;padding:7px 0;font-size:13px;line-height:1.3;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .weapon-line+.weapon-line{border-top:1px solid #35333a}',
'#nexWeaponRollPopup .weapon-line small{display:block;font-size:11px;color:#ccc5cf;margin-top:2px}',
'#nexWeaponRollPopup .weapon-line strong{font-size:16px;text-align:right;min-width:26px}',
'#nexWeaponRollPopup .weapon-line .d20x-graphic-roll .d20x-graphic-die:not(.is-d100){width:36px!important;height:36px!important;flex:0 0 36px!important}',
'#nexWeaponRollPopup .weapon-line .d20x-graphic-roll{justify-content:flex-start}',
'#nexWeaponRollPopup .weapon-results details{border-top:1px solid #464149;font-size:12px;color:#ddd6df;line-height:1.5;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .weapon-results summary{cursor:pointer;padding-top:8px;font-weight:700;color:#f6b3bc}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-detail{font-size:12px;color:#e4dfe5;margin:5px 0}',
'#nexWeaponRollPopup .weapon-results .nex-weapon-roll-detail:empty{display:none}',
'#nexWeaponRollPopup{position:fixed;z-index:110010;width:min(310px,calc(100vw - 20px));background:#211e22;color:#fff;border:1px solid #ae3444;border-radius:4px;box-shadow:0 14px 50px #000c;padding:9px 10px;box-sizing:border-box}',
'#nexWeaponRollPopup .nex-weapon-roll-head{display:flex;gap:9px;align-items:center;justify-content:space-between;font-size:15px;font-weight:800;padding-bottom:7px}',
'#nexWeaponRollPopup .nex-weapon-roll-head button{background:transparent;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}',
'#nexWeaponRollPopup .nex-weapon-roll-stats{display:grid;grid-template-columns:32px minmax(0,1fr) minmax(0,1fr);align-items:center;gap:5px}',
'#nexWeaponRollPopup .nex-weapon-roll-hex{width:30px;height:30px;background:#ae253c;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)}',
'#nexWeaponRollPopup .nex-weapon-roll-column{text-align:center;min-width:0;border-right:1px solid #777}',
'#nexWeaponRollPopup .nex-weapon-roll-column:last-child{border-right:0}',
'#nexWeaponRollPopup .nex-weapon-roll-value{font-size:26px;font-weight:900;line-height:1.1;color:#fff}',
'#nexWeaponRollPopup .nex-weapon-roll-label{font-size:11px;color:#bbb2b7;font-weight:800;text-transform:uppercase}',
'#nexWeaponRollPopup:has(.nex-weapon-roll-stats.has-secondary){width:min(320px,calc(100vw - 24px))}',
'#nexWeaponRollPopup .nex-weapon-roll-stats.has-secondary{grid-template-columns: minmax(20px,30px) repeat(3,minmax(0,1fr));gap:4px}',
'#nexWeaponRollPopup .has-secondary .nex-weapon-roll-hex{width:100%;max-width:30px}',
'#nexWeaponRollPopup .has-secondary .nex-weapon-roll-column{padding:0 3px}',
'#nexWeaponRollPopup .has-secondary .nex-weapon-roll-label{font-size:10px;line-height:1.2;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .has-secondary .nex-weapon-roll-value{font-size:clamp(20px,6vw,26px);overflow-wrap:anywhere}',
'#nexWeaponRollPopup .nex-weapon-roll-detail{margin-top:5px;font-size:11px;color:#d3b8be;line-height:1.42;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .nex-weapon-roll-type{font-size:11px;font-weight:650;color:#e3b8bf;text-align:center;margin-top:3px}',
'#nexWeaponRollPopup .nex-weapon-roll-detail:empty{display:none}',
'#nexWeaponRollPopup .nex-weapon-roll-visuals{display:grid;gap:2px;margin-top:7px;padding-top:4px;border-top:1px solid #4a383e}',
'#nexWeaponRollPopup .d20x-roll-group{display:grid!important;grid-template-columns:70px minmax(0,1fr);align-items:center;gap:4px;margin:0!important;padding:0!important;min-width:0;min-height:0}',
'#nexWeaponRollPopup .d20x-roll-group>small{font-size:10px;line-height:1.2;color:#c8bdc2;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .d20x-graphic-roll{display:flex!important;align-items:center;flex-wrap:wrap;gap:2px!important;margin:0!important;padding:0!important;max-height:none!important;height:auto!important;min-height:0!important;overflow:visible!important;min-width:0}',
'#nexWeaponRollPopup .d20x-graphic-roll .d20x-graphic-die{width:32px!important;height:32px!important;flex:0 0 32px!important}',
'#nexWeaponRollPopup .d20x-graphic-roll .d20x-graphic-die.is-solid{width:38px!important;height:38px!important;flex:0 0 38px!important}',
'#nexWeaponRollPopup .d20x-graphic-roll .d20x-graphic-die.is-solid.is-d100{width:70px!important;height:70px!important;flex:0 0 70px!important}',
'#nexWeaponRollPopup .d20x-roll-group.is-damage .d20x-graphic-die{width:40px!important;height:40px!important;flex:0 0 40px!important}',
'#nexWeaponRollPopup .d20x-roll-group.is-damage .d20x-graphic-die.is-solid{width:46px!important;height:46px!important;flex:0 0 46px!important}',
'#nexWeaponRollPopup .d20x-roll-group.is-damage .d20x-graphic-die.is-solid.is-d100{width:70px!important;height:70px!important;flex:0 0 70px!important}',
'#nexWeaponRollPopup .nex-weapon-roll-effect{margin-top:6px;font-size:10px;color:#d3b8be;line-height:1.35;overflow-wrap:anywhere}',
'#nexWeaponRollPopup .nex-weapon-roll-effect summary{cursor:pointer;color:#f0dfe3;font-weight:700}',
'#nexWeaponRollPopup .nex-weapon-roll-effect[open] summary{margin-bottom:3px}',

'#sheetScreen .nex-item-card-new>summary{padding:11px 12px!important;gap:13px!important;min-height:62px!important}',
'#sheetScreen .nex-item-card-new[open]>summary{border-bottom:1px solid #A92837!important}',
'#sheetScreen .nex-item-chevron{font-size:19px!important;color:#d03a4a!important;transition:transform .18s ease!important}',
'#sheetScreen .nex-item-card-new[open] .nex-item-chevron{transform:rotate(180deg)!important}',
'#sheetScreen .nex-item-main strong{font-size:14px!important;font-weight:750!important;line-height:1.4}',
'#sheetScreen .nex-item-short{font-size:12px!important;gap:14px!important;margin-top:4px!important;color:#e64f5d!important}',
'#sheetScreen .nex-item-short b{color:#f7f7fa!important}',
'#sheetScreen .nex-item-card-body{padding:14px 10px 9px!important;border-top:0!important}',
'#sheetScreen .nex-item-subtitle{font-size:11px!important;color:#f1f1f5!important;font-weight:700!important;margin-bottom:8px!important}',
'#sheetScreen .nex-item-card-stats{font-size:12px!important;color:#da4351!important;line-height:1.9!important}',
'#sheetScreen .nex-item-card-stats b{font-weight:700!important;color:#fff!important}',
'#sheetScreen .nex-item-card-description{font-size:13px!important;margin:16px 0 10px!important;line-height:1.6!important}',
'#sheetScreen .nex-item-card-buttons{margin-top:6px!important;padding-top:4px!important;align-items:center!important}',
'#sheetScreen .nex-item-card-buttons button{font-size:12px!important;border:0!important;background:transparent!important;min-height:32px!important}',
'#sheetScreen .nex-item-equipped-label{position:absolute;right:11px;top:15px;display:flex;align-items:center;justify-content:center;width:34px;height:34px;cursor:pointer;z-index:3}',
'#sheetScreen .nex-item-equipped-label input{appearance:none;-webkit-appearance:none;width:31px!important;height:31px!important;min-width:31px!important;margin:0!important;border:1px solid #ddd!important;border-radius:4px!important;background:#19191c!important;cursor:pointer;display:grid;place-items:center}',
'#sheetScreen .nex-item-equipped-label input:checked{background:#a72c39!important;border-color:#d74d59!important}',
'#sheetScreen .nex-item-equipped-label input:checked::after{content:"✓";font-size:19px;font-weight:800;color:#fff}',
'#sheetScreen .nex-item-equipped-label input:focus-visible{outline:2px solid #dc525c!important;outline-offset:3px}',
'#sheetScreen .nex-item-remove{color:#f25d66!important}',
'#sheetScreen .nex-item-edit{color:#4fc779!important}',

'#nexItemEditor[hidden]{display:none!important}',
'#nexItemEditor{position:fixed;inset:0;z-index:100050;display:grid;place-items:center;background:#000c;padding:10px;color:white}',
'#nexItemEditor *{box-sizing:border-box}',
'#nexItemEditor .nex-editor-dialog{width:min(940px,100%);height:min(680px,calc(100dvh - 20px));background:#202021;display:flex;flex-direction:column;border-radius:4px;overflow:hidden}',
'#nexItemEditor .nex-editor-head{display:flex;justify-content:space-between;align-items:center;padding:17px 18px;flex:none}',
'#nexItemEditor h2{font-size:24px;color:white;margin:0;text-transform:none}',
'#nexItemEditor .nex-editor-close{background:transparent;border:0;font-size:28px;color:white}',
'#nexItemEditor #nexEditorForm{padding:12px 18px;flex:1;overflow-y:auto;min-height:0}',
'#nexItemEditor .nex-editor-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}',
'#nexItemEditor .nex-editor-weapon-grid{row-gap:14px}',
'#nexItemEditor .nex-editor-field{display:flex;flex-direction:column;gap:6px;font-size:13px;color:white}',
'#nexItemEditor .nex-editor-field input,#nexItemEditor .nex-editor-field textarea,#nexItemEditor .nex-editor-field select{background:#111;color:white;border:1px solid #484049;padding:9px;min-width:0;width:100%;font:inherit;border-radius:3px}',
'#nexItemEditor textarea{min-height:110px;resize:vertical;line-height:1.6}',
'#nexItemEditor .span-2{grid-column:span 2}',
'#nexItemEditor .span-4{grid-column:1/-1}',
'#nexItemEditor h3{font-size:15px;padding-top:15px;border-top:1px solid #484049;color:#e5cacc;margin:18px 0 12px}',
'#nexItemEditor .nex-editor-inline{display:flex;gap:8px;align-items:center;margin-bottom:8px}',
'#nexItemEditor .nex-editor-inline input{flex:1;min-width:0;background:#111;border:1px solid #484049;color:#fff;padding:8px}',
'#nexItemEditor .nex-editor-inline button{border:0;background:#e03a48;color:white;border-radius:3px;padding:8px 12px}',
'#nexItemEditor .nex-editor-upgrade-list{display:flex;gap:7px;flex-wrap:wrap;min-height:5px;margin-bottom:8px}',
'#nexItemEditor .nex-editor-upgrade{background:#A92837;border:1px solid #A92837;padding:5px 7px;border-radius:4px;color:#fff;font-size:12px}',
'#nexItemEditor .nex-editor-upgrade button{border:0;background:transparent;color:#f5a0a7;margin-left:5px}',
'#nexItemEditor .nex-editor-rich{display:flex;gap:4px;margin-bottom:8px}',
'#nexItemEditor .nex-editor-rich button{border:1px solid #534445;background:transparent;color:white;min-width:35px;padding:5px}',
'#nexItemEditor .nex-editor-buttons{padding:12px 18px;display:flex;gap:14px;justify-content:flex-end;border-top:1px solid #484049;flex:none}',
'#nexItemEditor .nex-editor-buttons button{padding:10px 18px;border:0;border-radius:3px}',
'#nexItemEditor .nex-editor-save{background:#e53b49;color:white;font-weight:700}',
'#nexItemEditor .nex-editor-cancel{background:transparent;color:white}',
'#sheetScreen .nex-item-card-weapon{border:1px solid #27242b!important;background:#1e1e1e!important;border-radius:3px!important}',
'#sheetScreen .nex-item-card-weapon>summary{border-bottom:1px solid #e44855!important;padding:10px 52px 12px 8px!important;gap:13px!important;align-items:flex-start!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-chevron{color:#e44855!important;font-size:24px!important;line-height:24px!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-main strong{font-size:14px!important;color:#fff!important;line-height:1.3!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-short{color:#e44855!important;font-size:12px!important;gap:17px!important;margin-top:4px!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-short b{color:#fff!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-body{padding:13px 8px 11px!important;border-top:0!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-subtitle{font-size:11px!important;color:#fff!important;font-weight:700!important;font-style:italic!important;margin-bottom:5px!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-stats{font-size:13px!important;line-height:1.75!important;color:#e44855!important;margin-top:0!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-stats span{color:#e44855!important;font-weight:700!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-stats b{color:#fff!important;font-weight:500!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-description{color:#fff!important;margin:15px 0 11px!important;font-size:12px!important;line-height:1.6!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-buttons{margin-top:9px!important;justify-content:space-between!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-card-buttons button{font-size:12px!important;padding:3px 0!important;min-height:20px!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-remove{color:#ec404e!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-edit{color:#38bd55!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-equipped-label{right:9px!important;top:7px!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-equipped-label input:checked{background:#202022!important;border-color:#eee!important}',
'#sheetScreen .nex-item-card-weapon .nex-item-equipped-label input:checked::after{color:#e44855!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon{margin:7px 0!important;padding:0!important;background:#1e1e1e!important;border:1px solid #262329!important;border-radius:3px!important;box-shadow:none!important;color:white!important;overflow:hidden!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon>summary{min-height:55px!important;box-sizing:border-box!important;display:flex!important;align-items:flex-start!important;gap:20px!important;padding:6px 53px 11px 13px!important;background:#1e1e1e!important;border:0!important;border-bottom:1px solid #e44855!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-chevron{font-size:23px!important;line-height:24px!important;color:#e44855!important;flex:none!important;width:21px!important;display:block!important;transform:rotate(0deg)!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon[open] .nex-item-chevron{transform:rotate(180deg)!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-main{min-width:0!important;flex:1!important;display:block!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-main strong{color:white!important;font-weight:800!important;font-size:13px!important;line-height:1.3!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-short{display:flex!important;margin-top:4px!important;gap:16px!important;flex-wrap:wrap!important;color:#e44855!important;font-size:12px!important;line-height:1.35!important;font-weight:500!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-short b{color:white!important;font-weight:700!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-equipped-label{right:14px!important;top:8px!important;width:34px!important;height:34px!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-equipped-label input{width:32px!important;height:32px!important;min-width:32px!important;background:#1e1e1e!important;border:1px solid #dedede!important;border-radius:4px!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-equipped-label input:checked{background:#1e1e1e!important;border-color:#dcdcdc!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-equipped-label input:checked::after{color:#e44855!important;font-size:21px!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-body{padding:18px 8px 10px!important;border:0!important;background:#1e1e1e!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-subtitle{color:white!important;font-size:10px!important;line-height:1.4!important;margin:0 0 3px!important;font-style:normal!important;font-weight:800!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-subtitle em{font-style:italic!important;font-weight:500!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-stats{margin:0!important;color:#e44855!important;font-size:13px!important;line-height:1.7!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-stats span{color:#e44855!important;font-weight:600!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-stats b{color:white!important;font-weight:500!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-description{font-size:12px!important;color:#fff!important;line-height:1.55!important;margin:18px 0 12px!important;white-space:pre-wrap!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-buttons{margin:0!important;padding:0!important;display:flex!important;align-items:center!important;justify-content:space-between!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-card-buttons button{background:transparent!important;border:0!important;padding:0!important;min-height:20px!important;font-size:12px!important;font-weight:500!important;box-shadow:none!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-remove{color:#f14953!important}',
'#sheetScreen #inventoryList .nex-item-card-weapon .nex-item-edit{color:#32b957!important}',
"#sheetScreen #inventoryList details.nex-ref-weapon{display:block!important;position:relative!important;box-sizing:border-box!important;width:100%!important;margin:7px 0!important;padding:0!important;border:1px solid #252329!important;border-radius:3px!important;background:#1e1e1e!important;color:#fff!important;box-shadow:none!important;overflow:hidden!important;font-family:Arial,Helvetica,sans-serif!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon>.nex-ref-heading{display:flex!important;align-items:flex-start!important;justify-content:flex-start!important;gap:21px!important;position:relative!important;min-height:55px!important;box-sizing:border-box!important;padding:6px 54px 11px 13px!important;margin:0!important;border:0!important;border-bottom:1px solid #e44855!important;border-radius:0!important;background:#1e1e1e!important;cursor:pointer!important;list-style:none!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon>.nex-ref-heading::-webkit-details-marker{display:none!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-item-chevron{font-size:24px!important;line-height:24px!important;font-weight:600!important;color:#e44855!important;display:block!important;width:21px!important;margin:0!important;padding:0!important;flex:none!important;transform:none!important;transition:none!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon[open] .nex-item-chevron{transform:rotate(180deg)!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-titleblock{display:block!important;flex:1!important;min-width:0!important;padding:0!important;margin:0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-name{display:block!important;color:#fff!important;font-size:13px!important;line-height:17px!important;font-weight:700!important;padding:0!important;margin:0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-damage{display:flex!important;gap:16px!important;flex-wrap:wrap!important;margin-top:4px!important;padding:0!important;color:#e44855!important;font-size:12px!important;line-height:15px!important;font-weight:400!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-damage b{color:#fff!important;font-size:12px!important;font-weight:700!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-equip{top:8px!important;right:16px!important;width:33px!important;height:33px!important;margin:0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-equip input{box-sizing:border-box!important;width:32px!important;height:32px!important;min-width:32px!important;border-radius:4px!important;border:1px solid #e0e0e0!important;background:#1e1e1e!important;margin:0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-equip input:checked{background:#1e1e1e!important;border-color:#e0e0e0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-equip input:checked::after{color:#e44855!important;font-size:21px!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-body{display:block!important;padding:18px 8px 10px!important;margin:0!important;border:0!important;background:#1e1e1e!important;box-sizing:border-box!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-subtitle{font-size:10px!important;line-height:14px!important;font-weight:700!important;color:#fff!important;margin:0 0 2px!important;padding:0!important;font-style:normal!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-subtitle em{font-weight:500!important;font-style:italic!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-fields{display:block!important;font-size:13px!important;line-height:23px!important;margin:0!important;padding:0!important;color:#e44855!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-fields div{display:block!important;min-height:23px!important;padding:0!important;margin:0!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-fields span{font-weight:500!important;color:#e44855!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-fields b{color:#fff!important;font-weight:500!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-description{color:#fff!important;font-size:12px!important;line-height:18px!important;margin:17px 0 13px!important;padding:0!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-actions{display:flex!important;justify-content:space-between!important;align-items:center!important;margin:0!important;padding:0!important;gap:12px!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-actions button{display:inline-block!important;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;min-height:18px!important;margin:0!important;padding:0!important;line-height:18px!important;font-size:12px!important;font-weight:400!important;cursor:pointer!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-actions .nex-item-remove{color:#f34a56!important}",
"#sheetScreen #inventoryList details.nex-ref-weapon .nex-ref-actions .nex-item-edit{color:#30b74e!important}",
'body.nex-editor-open{overflow:hidden}',
'@media(max-width:620px){#nexItemEditor{padding:3px}#nexItemEditor .nex-editor-dialog{height:calc(100dvh - 6px)}#nexItemEditor .nex-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#nexItemEditor .span-4{grid-column:1/-1}}'
].join('\n');
style.textContent += "\n#sheetScreen #inventoryList details.nex-item-card-new:has(>summary .nex-item-equipped-label)>summary{position:relative!important;padding-right:58px!important;min-height:48px!important;box-sizing:border-box!important}\n#sheetScreen #inventoryList details.nex-item-card-new>summary .nex-item-equipped-label{position:absolute!important;right:14px!important;top:50%!important;transform:translateY(-50%)!important;width:34px!important;height:34px!important;margin:0!important;display:flex!important;align-items:center!important;justify-content:center!important}\n#sheetScreen #inventoryList details.nex-item-card-new>summary .nex-item-equipped-label input{appearance:none!important;-webkit-appearance:none!important;box-sizing:border-box!important;width:32px!important;height:32px!important;min-width:32px!important;margin:0!important;padding:0!important;position:relative!important;display:block!important;background:#1e1e1e!important;border:1px solid #dedede!important;border-radius:4px!important;cursor:pointer!important}\n#sheetScreen #inventoryList details.nex-item-card-new>summary .nex-item-equipped-label input:checked::after{content:\"\"!important;position:absolute!important;left:50%!important;top:50%!important;width:8px!important;height:15px!important;border:solid #e44855!important;border-width:0 3px 3px 0!important;transform:translate(-50%,-58%) rotate(40deg)!important;box-sizing:border-box!important;margin:0!important;padding:0!important}\n";
document.head.appendChild(style);
const modal=document.createElement('div');modal.id='nexItemEditor';modal.classList.add('d20x-item-form-standard');modal.hidden=true;
modal.innerHTML='<section class="nex-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="nexEditorTitle">'+
'<header class="nex-editor-head"><h2 id="nexEditorTitle">Editar item</h2><button class="nex-editor-close" type="button" aria-label="Fechar">×</button></header>'+
'<form id="nexEditorForm"><div id="nexEditorFields"></div></form>'+
'<footer class="nex-editor-buttons"><button class="nex-editor-cancel" type="button">Cancelar</button><button type="submit" form="nexEditorForm" class="nex-editor-save">Salvar alterações</button></footer></section>';
document.body.appendChild(modal);
function field(key,label,value,type='text',span=1){
 const attrs=type==='number'?'step="any"':'maxlength="2500"';
 const control=type==='textarea'?'<textarea data-edit="'+safe(key)+'" maxlength="2500">'+safe(value)+'</textarea>':
 '<input type="'+safe(type)+'" '+attrs+' data-edit="'+safe(key)+'" value="'+safe(value)+'">';
 return '<label class="nex-editor-field span-'+span+'"><span>'+safe(label)+'</span>'+control+'</label>';
}
function select(key,label,value,opts){
 return '<label class="nex-editor-field"><span>'+safe(label)+'</span><select data-edit="'+safe(key)+'">'+opts.map(x=>'<option value="'+safe(x)+'"'+(x===value?' selected':'')+'>'+safe(x)+'</option>').join('')+'</select></label>';
}
let current=null,lastFocus=null;
function containedRitualField(d){const api=window.D20XContainedRitual;if(!api)return '';const saved=api.normalize(d.containedRitual),key=saved?api.key(saved):'';return '<div id="nexEditorContainedRitual" '+(d.d20xSeal||!(d.category==='Item Amaldiçoado'||d.curses?.length)?'hidden':'')+'><h3>Ritual contido</h3><label class="nex-editor-field span-4"><span>Ritual (opcional)</span><select data-edit="containedRitualKey"><option value="">Nenhum ritual</option>'+api.catalog(saved).map(r=>'<option value="'+safe(api.key(r))+'" '+(key===api.key(r)?'selected':'')+'>'+safe(r.name+' · '+r.circle+'º · '+r.element)+'</option>').join('')+'</select></label></div>';}
function editorFields(d,allowCategoryChange=false){
 let html;
 if(d.category==='Arma'){
  // Mesma ordem da janela de edição de armas: os campos de combate vêm antes das melhorias.
  // A categoria de inventário fica preservada sem ocupar espaço na interface.
  html=(allowCategoryChange?'<div class="nex-editor-grid">'+select('category','Tipo de item',d.category,cats)+'</div>':'<input type="hidden" data-edit="category" value="Arma">')+'<div class="nex-editor-grid nex-editor-weapon-grid">'+
   field('name','Nome*',d.name,'text',4)+'<div class="d20x-item-section-title">Características</div>'+
   field('proficiency','Proficiência',d.proficiency)+field('kind','Tipo',d.kind)+
   field('wield','Empunhadura',d.wield)+'<div class="d20x-item-section-title">Combate e dano</div>'+
   field('damage','Dano*',d.damage)+field('secondary','Dano secundário',d.secondary)+
   '<label class="nex-editor-field"><span>Munição vinculada (bônus no Combate)</span><select data-edit="ammoItemId"><option value="">Nenhuma</option>'+
   (state.items||[]).filter(x=>compatibleAmmo(d,x)).map(x=>'<option value="'+safe(x.id)+'"'+(String(d.ammoItemId||'')===String(x.id)?' selected':'')+'>'+safe(x.name)+'</option>').join('')+
   '</select></label>'+
   select('secondaryType','Tipo do dano secundário',d.secondaryType||'Normal',['Normal','Sangue','Morte','Energia','Conhecimento','Medo'])+
   field('critical','Crítico*',d.critical)+field('multiplier','Multiplicador*',d.multiplier)+
   field('damageType','Tipo de Dano',d.damageType)+field('range','Alcance',d.range)+'<div class="d20x-item-section-title">Inventário</div>'+
   select('baseTier','Categoria base',d.baseTier||d.tier,['0','I','II','III','IV'])+field('spaces','Espaços*',d.spaces,'number')+
   field('quantity','Quantidade',d.quantity,'number')+'</div>';
 }else{
  html='<div class="nex-editor-grid">'+field('name','Nome*',d.name,'text',4)+'<div class="d20x-item-section-title">Inventário</div>'+
   select('category','Tipo de item',d.category,cats)+field('quantity','Quantidade',d.quantity,'number')+
   select('baseTier','Categoria base',d.baseTier||d.tier,['0','I','II','III','IV'])+field('spaces','Espaços*',d.spaces,'number')+'</div>';
 }
 const catalog=window.NEX_ITEM_MODS;
 const compatible=catalog?.options(d).improvements||[];
 const curseOptions=catalog?.options(d).curses||[];
 html+='<h3>Melhorias (regras do livro)</h3>'+
  '<div class="nex-editor-inline"><select id="nexEditorModifierChoice" aria-label="Escolher melhoria"><option value="" selected>Nenhuma Melhoria</option>'+compatible.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+'</option>').join('')+'</select><button type="button" data-nex-add-modifier>Adicionar melhoria</button></div>'+
  '<input type="hidden" data-edit="modifiers" value="'+safe(JSON.stringify(d.modifiers||[]))+'"><div id="nexEditorModifiersList" class="nex-editor-upgrade-list"></div>'+ 
   
  '<div class="nex-editor-inline"><input id="nexEditorCustomImprovementName" type="text" maxlength="80" placeholder="Nome da melhoria homebrew" aria-label="Nome da melhoria personalizada"><button type="button" data-nex-add-custom-improvement>Adicionar homebrew</button></div>'+ 
  '<input type="hidden" data-edit="customImprovements" value="'+safe(JSON.stringify(d.customImprovements||[]))+'"><div id="nexEditorCustomImprovementsList" class="nex-editor-upgrade-list"></div>'+
  '<h3>Maldições</h3><div class="nex-editor-inline"><select id="nexEditorCurseChoice" aria-label="Maldições compatíveis"><option value="" selected>Nenhuma Maldição</option>'+curseOptions.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+' · '+safe(x.element)+'</option>').join('')+'</select>'+ 
  '<button type="button" data-nex-add-curse>Adicionar maldição</button></div>'+
  '<input type="hidden" data-edit="curses" value="'+safe(JSON.stringify(d.curses||[]))+'"><div id="nexEditorCursesList" class="nex-editor-upgrade-list"></div><p id="nexEditorCurseDescription" class="nex-modifier-category-note" aria-live="polite"></p>'+
  '<p id="nexEditorCategoryPreview" class="nex-modifier-category-note"></p>'+
  '<input type="hidden" data-edit="upgrades" value="'+safe(d.upgrades)+'">'+
 containedRitualField(d)+'<h3>Descrição</h3>'+field('description','Descrição',d.description,'textarea',4);
 return html;
}
function readEditorJson(key){
 const input=by('nexEditorFields')?.querySelector('[data-edit="'+key+'"]');
 if(!input)return [];
 try{const v=JSON.parse(input.value);return Array.isArray(v)?v:[]}catch{return []}
}
function writeEditorJson(key,data){
 const input=by('nexEditorFields')?.querySelector('[data-edit="'+key+'"]');
 if(input)input.value=JSON.stringify(data);
 showModifierChoices();
}
function currentEditorItem(){
 const orig=detail(find(current)),area=by('nexEditorFields');
 const val=k=>area?.querySelector('[data-edit="'+k+'"]')?.value;
 return {...orig,name:val('name')||orig.name,kind:val('kind')||orig.kind,
  category:val('category')||orig.category,baseTier:val('baseTier')||orig.baseTier||orig.tier,spaces:baseSpaces(val('spaces')??orig.spaces),
  modifiers:readEditorJson('modifiers'),customImprovements:readEditorJson('customImprovements'),curses:readEditorJson('curses')};
}
function showModifierChoices(){
 const rules=window.NEX_ITEM_MODS;if(!rules)return;
 const item=currentEditorItem(),eligible=rules.options(item),picked=item.modifiers,custom=item.customImprovements,curses=item.curses;
 const ritualField=by('nexEditorContainedRitual');if(ritualField)ritualField.hidden=!!item.d20xSeal||!(item.category==='Item Amaldiçoado'||curses.length);
 const modMenu=by('nexEditorModifierChoice');
 if(modMenu){
  const old=modMenu.value;
  const modChoices=eligible.improvements.filter(x=>!picked.includes(x.id));
  modMenu.innerHTML='<option value="">Nenhuma Melhoria</option>'+modChoices.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+' — '+safe(window.NEX_ITEM_MODIFIER_SUMMARY?.(x,'improvement')||x.note)+'</option>').join('');
  if([...modMenu.options].some(x=>x.value===old))modMenu.value=old;
  modMenu.disabled=!modChoices.length;
  const add=by('nexEditorFields').querySelector('[data-nex-add-modifier]');if(add)add.disabled=modMenu.disabled||!modMenu.value;
 }
 const curseMenu=by('nexEditorCurseChoice');
 if(curseMenu){
  const old=curseMenu.value;
  const choices=eligible.curses.filter(x=>!curses.some(c=>c.id===x.id||c.name===x.name)&&!curses.some(c=>rules.oppressive(c.element,x.element)));
  curseMenu.innerHTML='<option value="">Nenhuma Maldição</option>'+choices.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+' · '+safe(x.element)+'</option>').join('');
  if([...curseMenu.options].some(x=>x.value===old))curseMenu.value=old;
  curseMenu.disabled=!choices.length;
  const add=by('nexEditorFields').querySelector('[data-nex-add-curse]');if(add)add.disabled=curseMenu.disabled||!curseMenu.value;
 }
 const list=by('nexEditorModifiersList');
 if(list)list.innerHTML=picked.map(id=>{const x=rules.improvements.find(y=>y.id===id);
  return '<span class="nex-editor-upgrade">'+safe(x?.name||id)+' · '+safe(window.NEX_ITEM_MODIFIER_SUMMARY?.(x,'improvement')||x?.note||'Remover opção antiga')+' <button type="button" data-nex-remove-modifier="'+safe(id)+'">×</button></span>';
 }).join('');
 const customList=by('nexEditorCustomImprovementsList');
 if(customList)customList.innerHTML=custom.map((x,i)=>'<span class="nex-editor-upgrade">'+safe(x)+' (Homebrew) <button type="button" data-nex-remove-custom-improvement="'+i+'">×</button></span>').join('');
 const curseList=by('nexEditorCursesList');
 if(curseList)curseList.innerHTML=curses.map((x,i)=>{const entry=rules.curses.find(y=>y.id===x.id||y.name===x.name);return '<div class="nex-editor-upgrade"><b>'+safe(x.name)+' · '+safe(x.element)+'</b> <button type="button" data-nex-remove-curse="'+i+'" aria-label="Remover '+safe(x.name)+'">×</button><div class="nex-curse-description">'+safe(entry?(window.NEX_ITEM_MODIFIER_SUMMARY?.(entry,'curse')||window.NEX_COMPACT_ABILITY_TEXT?.(entry.description||'Descrição indisponível para esta maldição.')?.summary||(entry.description||'Descrição indisponível para esta maldição.')):'Descrição indisponível para esta maldição.')+'</div>'+(entry?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'')+'</div>'}).join('');
 const info=by('nexEditorCurseDescription');
 if(info){const choice=rules.curses.find(x=>x.id===curseMenu?.value);info.textContent=choice?(window.NEX_ITEM_MODIFIER_SUMMARY?.(choice,'curse')||window.NEX_COMPACT_ABILITY_TEXT?.(choice.description)?.summary||choice.description)+' · Consulte o livro oficial para as condições completas.':'Selecione uma maldição compatível para consultar sua descrição.';}
 const calc=rules.calculate(item),target=by('nexEditorCategoryPreview');
 const names={melee:'Arma corpo a corpo',ranged:'Arma de disparo',firearm:'Arma de fogo',ammo:'Munição',armorLight:'Proteção leve',armorHeavy:'Proteção pesada',accessory:'Acessório',unsupported:'Sem modificações oficiais nessa categoria'};
 if(target){
  const details=[
   'Categoria automática: '+calc.baseTier+' + '+calc.categoryIncrease+' = '+(calc.overLimit?'acima de IV':calc.effectiveTier),
   ...(calc.attackBonus?['Ataque: +'+calc.attackBonus]:[]),
   ...(calc.damageBonus?['Dano: +'+calc.damageBonus]:[]),
   ...(calc.criticalRangeBonus?['Margem de crítico: +'+calc.criticalRangeBonus]:[]),
   ...(calc.effectiveSpaces!==Number(item.spaces||0)?['Espaços: '+calc.effectiveSpaces]:[])
  ];
  target.textContent=(names[eligible.kind]||'Item')+' · '+details.join(' · ')+
   (calc.invalidCurses.length||calc.invalidModifiers.length||calc.conflicting?' · Remova opções incompatíveis antes de salvar.':'');
 }
}
function open(id){
 const item=find(id);if(!item)return;
 const consumable=combatConsumable(item);
 if(item.nexMeusBebes||item.nexSheetExplosive||consumable||item.nexInfo?.tag==='Explosivos'){
  const d=detail(item),saved=item.nexMeusBebesDefinition||{},info=item.nexInfo||{};
  const draft={...saved,id:String(item.id),name:item.name,type:'item',category:'Geral',itemTier:String(info.baseTier||info.tier||d.tier||'0'),itemSpaces:Number(item.spaces??d.spaces??1),itemTag:saved.itemTag||info.tag||(consumable&&!consumable.damage?'Suporte':'Explosivos'),description:item.description||d.description||'',image:info.image||item.image||d.image||'',cursedExplosiveDamage:saved.cursedExplosiveDamage??(consumable?.damage||info.damage||''),cursedExplosiveSecondary:saved.cursedExplosiveSecondary??(info.secondaryDamage||info.secondary||''),cursedExplosiveSecondaryType:saved.cursedExplosiveSecondaryType||info.secondaryType||'Normal',cursedExplosiveMultiplier:saved.cursedExplosiveMultiplier||info.multiplier||'2',cursedExplosiveRange:saved.cursedExplosiveRange||info.range||'',effectBonuses:saved.effectBonuses||info.effectBonuses||[]};
  window.dispatchEvent(new CustomEvent('nex:open-meus-bebes',{detail:{item:draft}}));return;
 }
 current=String(id);lastFocus=document.activeElement;
 by('nexEditorTitle').textContent='Editar';
 by('nexEditorFields').innerHTML=editorFields(detail(item));
 showModifierChoices();
 modal.hidden=false;document.body.classList.add('nex-editor-open');
 by('nexEditorFields').querySelector('[data-edit="name"]')?.focus();
}
function close(){
 modal.hidden=true;current=null;document.body.classList.remove('nex-editor-open');
 lastFocus?.focus?.();
}
function descriptionText(s){
 return safe(s).replace(/\*\*(.+?)\*\*/gs,'<strong style="color:#e44855">$1</strong>').replace(/__(.+?)__/gs,'<u>$1</u>').replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g,'<em>$1</em>');
}
// Consumíveis de combate: usa os valores do catálogo de RPG mesmo em fichas antigas.
const combatConsumableNames=new Set(['granada de fragmentacao','granada incendiaria','granada de atordoamento','granada de fumaca','granada de gas sonifero','granada de pem']);
function combatConsumable(item){
 if((item?.nexMeusBebes||item?.nexSheetExplosive)&&Number(item.quantity??1)>0){
  const d=item.nexMeusBebesDefinition||{},info=item.nexInfo||{},tag=d.itemTag||info.tag||'Explosivos',support=tag==='Suporte';
  const expr=String(d.cursedExplosiveDamage||info.damage||'').replace(/\s+/g,'');
  const secondary=String(d.cursedExplosiveSecondary||info.secondaryDamage||'').replace(/\s+/g,'');
  const valid=x=>/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/i.test(x);
  const legacy=item.nexSheetExplosive&&!item.nexMeusBebes;
  const sleep=legacy&&norm(item.name).trim()==='granada de gas sonifero';
  return {name:item.name,damage:!support&&valid(expr)?expr:'',secondary:!support&&valid(secondary)?secondary:'',type:legacy?String(info.damageType||''):'',secondaryType:String(d.cursedExplosiveSecondaryType||info.secondaryType||'Normal'),range:String((support&&d.supportRange)||d.cursedExplosiveRange||info.range||''),supportName:support?String(d.supportEffectName||''):'',supportArea:support?String(d.supportArea||''):'',supportTarget:support?String(d.supportTarget||''):'',supportResistance:support?String(d.supportResistance||''):'',supportDuration:support?String(d.supportDuration||''):'',tier:String(info.tier||d.itemTier||''),quantity:Number(item.quantity??1),effect:String(item.description||d.description||''),support,authorial:!!item.nexMeusBebes,effectDice:support&&d.supportRoll?String(d.supportRoll):sleep?'1d4':'',effectLabel:support&&d.supportRoll?(d.supportEffectName||'Resultado do efeito'):sleep?'Duração de Fatigado (se passar em Fortitude)':'',effectUnit:support&&d.supportRoll?String(d.supportUnit||''):sleep?'rodada(s)':''};
 }
 if(!item||!combatConsumableNames.has(norm(item.name).trim()))return null;
 const model=lookup(item);
 if(!model||Number(item.quantity??1)<=0)return null;
 const isPem=norm(item.name).trim()==='granada de pem';
 const isSleep=norm(item.name).trim()==='granada de gas sonifero';
 const expression=isPem?'6d6':String(stat(model,'Dano')||'').trim();
 const damage=/^\d+d\d+$/i.test(expression)?expression:'';
 return {damage,effectDice:isSleep?'1d4':'',effectLabel:isSleep?'Duração de Fatigado (se passar em Fortitude)':'',effectUnit:isSleep?'rodada(s)':'',type:isPem?'Impacto (somente criaturas de Energia)':String(stat(model,'Tipo')||''),range:String(stat(model,'Alcance')||''),tier:String(stat(model,'Categoria')||''),quantity:Number(item.quantity??1),effect:String(window.NEX_ITEM_DESCRIBE?.(model)||model.description||''),name:item.name};
}
function specialistExplosiveBonus(c){
 if(!c||c.support||!nexHasSheetPower('Perito em Explosivos')||/fuma[cç]a/i.test(c.name))return 0;
 const factor=nexHasUnlockedTrailAbility('Fogo Amigo')&&nexHasDirectPower('Perito em Explosivos')?2:1;
 return Math.max(0,nexB150Attribute('int'))*factor;
}
function explosiveBonusText(c){
 const value=specialistExplosiveBonus(c);
 return value?'Perito em Explosivos · +'+value+' na DT de resistência · até '+value+' alvos excluídos'+(nexTrailIs('Especialista','Granadeiro Blaster',40)?' · área +6 m':''):'';
}
function grenadeFacts(c){
 const entries=[['Dano',c.damage],['Tipo de dano',c.type],['Dano secundário',c.secondary?c.secondary+' ('+(c.secondaryType||'Normal')+')':''],['Teste','Agilidade'],['Alcance',c.range],['Categoria',c.tier],['Efeito',c.supportName],['Área',c.supportArea],['Alvos',c.supportTarget],['Resistência / DT',c.supportResistance],['Duração',c.supportDuration],['Bônus passivo',explosiveBonusText(c)],['Rolagem de efeito',c.effectDice?c.effectDice+' '+c.effectUnit:'']];
 return entries.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!==''&&String(v).trim()!=='—').map(([label,value])=>'<div><span class="nex-combat-stat-label">'+safe(label)+':</span> <b>'+safe(value)+'</b></div>').join('');
}
const inventoryQty=item=>'<span class="d20x-inventory-quantity" title="Quantidade: '+safe(stock(item))+'">×'+safe(stock(item))+'</span>';
function card(item,expanded=false){
 const d=detail(item),weapon=d.category==='Arma',id=safe(item.id);
 const contained=!item.d20xSeal&&!d.d20xSeal?window.D20XContainedRitual?.itemRitual(item):null;
 const ritualLabel=contained?'<div class="nex-ref-description"><b>Ritual contido:</b> '+safe(contained.name+' · '+contained.circle+'º círculo · '+contained.element)+'</div>':'';
 const registered=lookup(item);
 const catalogText=registered?String(window.NEX_ITEM_DESCRIBE?.(registered)||registered.description||'').trim():'';
 const displayText=String(d.description||'Sem descrição cadastrada.');
 const isOfficial=!!catalogText&&catalogText===displayText.trim()&&!/homebrew|personalizado/i.test(String(registered.source||''));
 const savedSource=String(item.nexInfo?.catalogSource||'');
 const possibleSources=new Set(models.filter(x=>norm(x.name)===norm(item.name)&&x.section===sec[item.category]).map(x=>String(x.source||'')));
 const eligibleBasicSource=savedSource?savedSource==='Ordem Paranormal RPG v1.3':possibleSources.size===1&&possibleSources.has('Ordem Paranormal RPG v1.3');
 const legacySource='Ordem Paranormal RPG (referência v1.2)';
 const eligibleLegacy=savedSource?savedSource===legacySource:possibleSources.size===1&&possibleSources.has(legacySource);
 const summaryItem={name:item.name,section:item.nexInfo?.catalogSection||sec[item.category],source:eligibleBasicSource?'Ordem Paranormal RPG v1.3':eligibleLegacy?legacySource:'',isHomebrew:/homebrew|personalizado/i.test(savedSource)};
 const basicSummary=isOfficial?window.NEX_BASIC_ITEM_SUMMARY?.(summaryItem)||'':'';
 const shownDescription=descriptionText(isOfficial?(basicSummary||window.NEX_COMPACT_ABILITY_TEXT?.(displayText)?.summary||displayText):displayText);
 const consultation=isOfficial?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'';

 const reduction=typeof nexItemCategoryReduction==='function'?nexItemCategoryReduction({...item,category:d.category}):0;
 const tiers=['0','I','II','III','IV'];
 const rawTier=String(d.tier??'').trim().toUpperCase();
 const baseIndex=tiers.includes(rawTier)?tiers.indexOf(rawTier):/^[0-4]$/.test(rawTier)?Number(rawTier):-1;
 const displayedTier=baseIndex<0?d.tier:tiers[Math.max(0,baseIndex-reduction)];
 const favorite=weapon&&typeof nexTrailIs==='function'&&nexTrailIs('Combatente','Aniquilador',10)&&String(state.nexAutoChoices?.favoriteItem||'')===String(item.id);
 const consumable=combatConsumable(item);
 if(consumable){
  const short=consumable.damage?'<span>Dano: <b>'+safe(consumable.damage)+' '+safe(consumable.type)+'</b></span>':'<span>Efeito: <b>'+safe(consumable.effectDice?consumable.effectDice+' rodada(s) de Fatigado':'Sem dano direto')+'</b></span>';
  return '<details class="nex-item-card-new nex-ref-weapon" data-item-id="'+id+'"'+(expanded?' open':'')+'>'+
    '<summary class="nex-ref-heading"><span class="nex-item-chevron" aria-hidden="true">⌄</span><span class="nex-ref-titleblock"><strong class="nex-ref-name">'+safe(d.name)+'</strong><span class="nex-ref-damage">'+short+inventoryQty(item)+'</span></span>'+
    '<span class="nex-item-equipped-label nex-ref-equip" title="Exibir no Combate"><input type="checkbox" data-nex-item-equipped="'+id+'" aria-label="Exibir '+safe(d.name)+' no Combate" '+(item.equipped&&stock(item)>0?'checked':'')+(stock(item)===0?' disabled':'')+'></span></summary>'+
    '<div class="nex-ref-body"><div class="nex-ref-subtitle">'+(consumable.authorial?'Meus Bebês · '+(consumable.support?'Suporte':'Explosivos'):'Consumível de combate · RPG')+'</div><div class="nex-ref-fields">'+[['Categoria',d.tier],['Espaços',d.spaces],['Quantidade',d.quantity]].map(x=>'<div><span>'+safe(x[0])+':</span> <b>'+safe(x[1])+'</b></div>').join('')+'</div>'+
    '<p class="nex-ref-description">'+descriptionText((eligibleBasicSource?window.NEX_BASIC_ITEM_SUMMARY?.(summaryItem):'')||window.NEX_COMPACT_ABILITY_TEXT?.(consumable.effect)?.summary||consumable.effect)+'</p><details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details><div class="nex-ref-actions"><button type="button" data-nex-item-remove="'+id+'" class="nex-item-remove">Remover</button><button type="button" data-nex-item-edit="'+id+'" class="nex-item-edit">Editar</button></div></div></details>';
 }
 const critical=String(d.critical||'').trim(),multi=String(d.multiplier||'').trim();
 const critText=critical+(multi?' ×'+multi:'');
 const quick=weapon?[['Dano',d.damage||'—'],['Crítico',critText||'—']]:[['Categoria',displayedTier||'—'],['Espaços',d.effectiveSpaces??d.spaces]];
 const subtitle=weapon?[d.proficiency,d.kind,d.wield].filter(Boolean).join(' - '):(d.category==='Item Amaldiçoado'?'Item Amaldiçoado':d.category);
 const stats=weapon?[
  ['Categoria',displayedTier],['Tipo',d.damageType],['Espaços',d.spaces],
  ['Alcance',d.range==='—'?'':d.range],['Dano secundário',d.secondary+' ('+(d.secondaryType||'Normal')+')'],
  ...(Number(d.quantity)!==1?[['Quantidade',d.quantity]]:[])
 ]:[
  ['Categoria',displayedTier],['Tipo',d.category],['Espaços',d.effectiveSpaces??d.spaces],...(d.accessorySkill?[['Perícia',d.accessorySkill],['Bônus',d.modifiers?.includes('aprimorado')?'+5':'+2']]:[]),
  ...(Number(d.quantity)!==1?[['Quantidade',d.quantity]]:[])
 ];
 if(weapon){
  const displayCrit=safe(critText||'—');
  const weaponInfo=[['Categoria',displayedTier],['Tipo',d.damageType],['Espaços',d.effectiveSpaces??d.spaces],...(Number(d.quantity)!==1?[['Quantidade',d.quantity]]:[]),...(String(d.secondary||'').trim()&&!/^(?:—|-)$/i.test(String(d.secondary).trim())?[['Dano secundário',d.secondary]]:[])];
  return '<details class="nex-item-card-new nex-ref-weapon" data-item-id="'+id+'"'+(expanded?' open':'')+'>'+
    '<summary class="nex-ref-heading"><span class="nex-item-chevron" aria-hidden="true">⌄</span>'+
      '<span class="nex-ref-titleblock"><strong class="nex-ref-name">'+safe(d.name||'Arma')+(favorite?' <span style="color:#e44855;font-size:11px">★ Favorita</span>':'')+'</strong>'+
      '<span class="nex-ref-damage"><span>Dano: <b>'+safe(d.damage||'—')+'</b></span><span>Crítico: <b>'+displayCrit+'</b></span>'+inventoryQty(item)+'</span></span>'+
    '<span class="nex-item-equipped-label nex-ref-equip" title="Equipar arma"><input type="checkbox" data-nex-item-equipped="'+id+'" aria-label="Equipar '+safe(d.name||'arma')+'" '+(item.equipped&&stock(item)>0?'checked':'')+(stock(item)===0?' disabled':'')+'></span></summary>'+
    '<div class="nex-ref-body">'+
     '<div class="nex-ref-subtitle">'+safe(d.proficiency||'')+
       (d.kind?' <em>- '+safe(d.kind)+'</em>':'')+(d.wield?' <em>- '+safe(d.wield)+'</em>':'')+'</div>'+
     '<div class="nex-ref-fields">'+weaponInfo.filter(x=>x[1]!==undefined&&x[1]!==null&&String(x[1]).trim()!=='').map(x=>'<div><span>'+safe(x[0])+':</span> <b>'+safe(x[1])+'</b></div>').join('')+'</div>'+
     '<p class="nex-ref-description">'+shownDescription+'</p>'+ritualLabel+consultation+ 
     (d.modifiers?.length||d.customImprovements?.length?'<div class="nex-ref-description">Melhorias: '+safe([...(d.modifiers||[]).map(id=>window.NEX_ITEM_MODS?.improvements.find(x=>x.id===id)?.name||id),...(d.customImprovements||[])].join(', '))+'</div>':'')+
     (d.curses?.length?'<div class="nex-ref-description"><b>Maldições</b>'+d.curses.map(c=>{const entry=window.NEX_ITEM_MODS?.curses.find(x=>x.id===c.id||x.name===c.name);return '<div><b>'+safe(c.name)+' ('+safe(c.element)+'):</b> '+safe(entry?(window.NEX_ITEM_MODIFIER_SUMMARY?.(entry,'curse')||window.NEX_COMPACT_ABILITY_TEXT?.(entry.description||'Descrição não disponível.')?.summary||(entry.description||'Descrição não disponível.')):'Descrição não disponível.')+(entry?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'')+'</div>'}).join('')+'</div>':'')+
     '<div class="nex-ref-actions"><button type="button" data-nex-item-remove="'+id+'" class="nex-item-remove">Remover</button>'+
     '<button type="button" data-nex-item-edit="'+id+'" class="nex-item-edit">Editar</button></div>'+
    '</div></details>';
 }
 const img=/^https:\/\//i.test(d.image)?'<img loading="lazy" class="nex-item-card-image" src="'+safe(d.image)+'" alt="Imagem de '+safe(d.name)+'">':'';
 return '<details class="nex-item-card-new" data-item-id="'+id+'"'+(expanded?' open':'')+'>'+
 '<summary><span class="nex-item-chevron" aria-hidden="true">⌄</span>'+
 '<span class="nex-item-main"><strong>'+safe(d.name||'Item')+'</strong>'+
 '<span class="nex-item-short">'+quick.filter(x=>x[1]!==undefined&&x[1]!==null&&String(x[1])!=='').map(x=>'<span>'+safe(x[0])+': <b>'+safe(x[1])+'</b></span>').join('')+inventoryQty(item)+'</span></span>'+
 (weapon||isCrowbar(item)||isSoqueira(item)||d.category==='Proteção'||window.NEX_ITEM_MODS?.typeOf(d)==='accessory'?'<span class="nex-item-equipped-label nex-ref-equip" title="Equipar ou vestir item" aria-label="Equipar item: '+safe(d.name)+'"><input type="checkbox" data-nex-item-equipped="'+id+'" aria-label="Equipar '+safe(d.name)+'" '+(item.equipped&&stock(item)>0?'checked':'')+(stock(item)===0?' disabled':'')+'></span>':'')+'</summary>'+
 '<div class="nex-item-card-body"><div class="nex-item-subtitle">'+safe(subtitle)+'</div>'+
 '<div class="nex-item-card-stats">'+stats.filter(x=>x[1]!==undefined&&x[1]!==null&&String(x[1]).trim()!=='').map(x=>'<div>'+safe(x[0])+': <b>'+safe(x[1])+'</b></div>').join('')+'</div>'+
 (d.upgrades?'<div class="nex-item-card-description"><b>Anotações:</b> '+descriptionText(d.upgrades)+'</div>':'')+img+
 (d.modifiers?.length||d.customImprovements?.length?'<div class="nex-item-card-description">Melhorias: '+safe([...(d.modifiers||[]),...(d.customImprovements||[])].join(', '))+'</div>':'')+
 (d.curses?.length?'<div class="nex-item-card-description"><b>Maldições</b>'+d.curses.map(c=>{const entry=window.NEX_ITEM_MODS?.curses.find(x=>x.id===c.id||x.name===c.name);return '<div><b>'+safe(c.name)+' ('+safe(c.element)+'):</b> '+safe(entry?(window.NEX_ITEM_MODIFIER_SUMMARY?.(entry,'curse')||window.NEX_COMPACT_ABILITY_TEXT?.(entry.description||'Descrição não disponível.')?.summary||(entry.description||'Descrição não disponível.')):'Descrição não disponível.')+(entry?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'')+'</div>'}).join('')+'</div>':'')+
 '<div class="nex-item-card-description">'+shownDescription+'</div>'+ritualLabel+consultation+
 '<div class="nex-item-card-buttons"><button type="button" data-nex-item-remove="'+id+'" class="nex-item-remove">Remover</button>'+
 '<button type="button" data-nex-item-edit="'+id+'" class="nex-item-edit">Editar</button></div></div></details>';
}
// Usa o renderizador de inventário existente para preservar filtros, busca e contadores.
let lastExpandedIds=new Set(), inventoryExpansionInitialized=false;
function enhance(){
 const list=by('inventoryList');if(!list)return;
 const entries=[...list.querySelectorAll('.nexv16-entry[data-item-id]')];
 if(!entries.length)return;
 // Renderizar cada item isoladamente: um registro antigo incompleto não invalida os demais.
 for(const entry of entries){
  const item=find(entry.dataset.itemId);if(!item)continue;
  try{
   const opened=entry.open||lastExpandedIds.has(String(item.id));
   entry.outerHTML=card(item,opened);
  }catch(error){console.warn('D20X: item em modo de compatibilidade',error);}
 }
}
const priorRender=renderInventory;
renderInventory=function(){
 const list=by('inventoryList');
 if(list){
  const existing=[...list.querySelectorAll('.nex-item-card-new[data-item-id]')];
  if(existing.length){inventoryExpansionInitialized=true;lastExpandedIds=new Set(existing.filter(el=>el.open).map(el=>String(el.dataset.itemId)));}
 }
 if((state.items||[]).some(isOldCoronhada)){state.items=state.items.filter(i=>!isOldCoronhada(i));save();}
 let cleaned=false;
 for(const item of state.items||[]){
  if(stock(item)===0&&item.equipped){item.equipped=false;cleaned=true;}
 }
 if(cleaned)save();
 const result=priorRender.apply(this,arguments);
 enhance();queueMicrotask(refreshCombatCards);return result;
};
window.NEX_ITEM_EDITOR={open,enhance,weaponDetails:detail,equipItem};
document.addEventListener('toggle',event=>{
 const details=event.target;
 if(!details?.matches?.('#inventoryList .nex-item-card-new'))return;
 const id=String(details.dataset.itemId||'');
 if(details.open)lastExpandedIds.add(id);else lastExpandedIds.delete(id);
},true);

document.addEventListener('click',event=>{
 const control=event.target.closest?.('.nex-ref-equip');
 if(!control)return;
 if(event.target.matches('[data-nex-item-equipped]')){event.stopPropagation();return;}
 event.preventDefault();event.stopPropagation();control.querySelector('input')?.click();
},true);
function equipItem(id,checked){
 const item=find(id);if(!item)return false;
 if(checked&&stock(item)===0){toast('Não é possível equipar um item sem estoque.');return false;}
 const info=detail(item);
 const category=info.category;
 if((category==='Arma'||isCrowbar(item))&&checked&&window.NEX_WEAPON_PROFICIENCY&&!window.NEX_WEAPON_PROFICIENCY({...info,section:'Armas'}).allowed){
  const check=window.NEX_WEAPON_PROFICIENCY({...info,section:'Armas'});
  toast(check.required?'Exige proficiência: '+check.required+'.':'Proficiência da arma não cadastrada.');
  return false;
 }
 if(!combatConsumable(item)&&!isCrowbar(item)&&!isSoqueira(item)&&category!=='Arma'&&category!=='Proteção'&&window.NEX_ITEM_MODS?.typeOf(detail(item))!=='accessory'){return false;}
 if(category==='Proteção'&&checked){
  for(const other of (state.items||[])){
   if(String(other.id)===String(item.id)||detail(other).category!=='Proteção')continue;
   other.equipped=false;
   for(const control of document.querySelectorAll('[data-nex-item-equipped]'))if(String(control.dataset.nexItemEquipped)===String(other.id))control.checked=false;
  }
 }
 if(isSoqueira(item)&&checked)for(const other of state.items||[])if(other!==item&&isSoqueira(other))other.equipped=false;
 item.equipped=checked;
 for(const control of document.querySelectorAll('[data-nex-item-equipped]')){const current=find(control.dataset.nexItemEquipped);if(current)control.checked=!!current.equipped;}
 window.D20X_MARKER?.refreshEquipment?.();
 renderAttacks();
 if(typeof renderStats==='function')renderStats();
 save();
 toast(checked?'Item equipado. Seus bônus ativos foram atualizados.':'Item desequipado.');
 return true;
}
document.addEventListener('change',event=>{
 const gun=event.target.closest?.('[data-d20x-coronhada-gun]');
 if(gun){if(equippedFirearms().some(i=>String(i.id)===gun.value)){state.d20xCoronhadaGun=gun.value;save();renderAttacks();}return;}
 const grip=event.target.closest?.('[data-d20x-crowbar-grip]');
 if(grip){const item=find(grip.closest('[data-equipped-weapon]')?.dataset.equippedWeapon);if(isCrowbar(item)){item.d20xCrowbarGrip=grip.value==='2'?'2':'1';save();renderAttacks();}return;}
 const checkbox=event.target.closest?.('[data-nex-item-equipped]');
 if(!checkbox)return;
 if(!equipItem(checkbox.dataset.nexItemEquipped,checkbox.checked))checkbox.checked=!!find(checkbox.dataset.nexItemEquipped)?.equipped;
});
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-nex-item-edit],[data-nex-item-remove]');
 if(!button)return;
 if(button.dataset.nexItemEdit!==undefined){open(button.dataset.nexItemEdit);return}
 if(button.dataset.nexItemRemove!==undefined){
  event.preventDefault();
  const item=find(button.dataset.nexItemRemove);
  if(item){
   state.items=state.items.filter(x=>String(x.id)!==String(item.id));
   clearAmmoLink(item.id);
   window.D20X_MARKER?.refreshEquipment?.();
   for(const attack of (state.attacks||[]))if(String(attack.linkedItemId||'')===String(item.id))delete attack.linkedItemId;
   save();renderInventory();renderAttacks();if(typeof renderStats==='function')renderStats();toast('Item removido.');
  }
 }
});

// Armas equipadas aparecem automaticamente na aba Combate, sem duplicar
// registros manuais e sem alterar o inventário.
const weaponRollPanel=document.createElement('div');
weaponRollPanel.id='nexWeaponRollPopup';
weaponRollPanel.hidden=true;
weaponRollPanel.setAttribute('role','dialog');
weaponRollPanel.setAttribute('aria-label','Resultado da rolagem de arma');
document.body.appendChild(weaponRollPanel);
const weaponD20=()=>{const n=new Uint32Array(1);crypto.getRandomValues(n);return n[0]%20+1};
function preparedLaminaRoll(buff){
 const formula=/^(1|2|4)d6$/.exec(String(buff?.dice||'')),values=buff?.pendingRoll;
 if(!formula||!Array.isArray(values)||values.length!==Number(formula[1])||!values.every(n=>Number.isInteger(n)&&n>=1&&n<=6))return null;
 return {total:values.reduce((sum,n)=>sum+n,0),detail:'['+values.join(', ')+']',expression:buff.dice,values:values.slice(),faces:values.map(()=>6)};
}
function weaponFlat(roll){
 return (String(roll?.expression||'').match(/[+-]?\d*d\d+|[+-]?\d+/gi)||[]).filter(x=>!x.includes('d')).reduce((sum,x)=>sum+Number(x),0);
}
function weaponGraphic(g){
 if(!g?.values?.length||typeof d20xDiceVisualEnabled!=='function'||!d20xDiceVisualEnabled())return null;
 const t=document.createElement('template');t.innerHTML=d20xGraphicRollDice(g.values,g.chosen,g.faces);return t.content.firstElementChild;
}
function weaponCardRow(label,g,formula=g?.expression,options={}){
 if(!g)return null;
 const flat=weaponFlat(g),points=flat?[{name:'Bônus da fórmula',value:flat}]:[];
 return {label,value:g.total,formula,detail:g.detail,graphics:g,dice:weaponGraphic(g),modifiers:{base:g.total-flat,points},...options};
}
function weaponStandardCard(title,rows,note,button,details=[]){
 weaponRollPanel.innerHTML='<button type="button" data-close-weapon-popup aria-label="Fechar resultado">×</button><div class="weapon-results"></div>';
 const body=weaponRollPanel.querySelector('.weapon-results');
 window.NEX_DICE_UI.renderCard(weaponRollPanel,body,title,rows.filter(Boolean),note);
 if(details.length){const d=body.querySelector('details')||document.createElement('details');if(!d.firstElementChild){const summary=document.createElement('summary');summary.textContent='Detalhes da rolagem';d.append(summary);}for(const text of details.filter(Boolean)){const n=document.createElement('div');n.textContent=text;d.append(n);}if(!body.contains(d))body.append(d);}
 weaponRollPanel.hidden=false;weaponRollPanel.scrollTop=0;
 body.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>positionWeaponRoll(button)));positionWeaponRoll(button);
}
function weaponBonusRows(points,dice){
 const valid=x=>Number.isFinite(x.value)&&x.value!==0,section=window.NEX_DICE_UI?.modifierSection?.({points:points.filter(valid),dice:dice.filter(valid)});
 return section?.outerHTML||'';
}
function weaponDice(expression,criticalMultiplier=1,maximize=false){
 let luckUsed=false;
 const expr=String(expression||'').replace(/\s+/g,'').toLowerCase().split('/')[0];
 if(!/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/.test(expr)||expr.length>75)return null;
 let total=0;const parts=[],values=[],sides=[];let countAll=0;
 for(const token of expr.match(/[+-]?(?:\d*d\d+|\d+)/g)||[]){
  const sign=token[0]==='-'?-1:1,core=token.replace(/^[+-]/,'');
  if(!core.includes('d')){const constant=Number(core);if(!Number.isSafeInteger(constant))return null;total+=sign*constant;parts.push(token);continue;}
  let [count,faces]=core.split('d').map(Number);if(!count)count=1;
  count*=criticalMultiplier;countAll+=count;
  if(count<1||count>100||countAll>140||faces<2||faces>1000||!Number.isInteger(count)||!Number.isInteger(faces))return null;
  const diceValues=[];for(let i=0;i<count;i++){const v=new Uint32Array(1);crypto.getRandomValues(v);let rolled=maximize?faces:v[0]%faces+1;
   if(rolled===1&&!luckUsed&&state.nexAutoChoices?.luckEnabled&&nexHasSheetPower('Afortunado')&&(faces!==20||nexPowerAffinity('Afortunado'))){
    crypto.getRandomValues(v);rolled=v[0]%faces+1;luckUsed=true;
   }
   diceValues.push(rolled);values.push(rolled);sides.push(faces);total+=sign*rolled;}
  parts.push((sign<0?'-':'')+'['+diceValues.join(', ')+']');
 }
 return {total,detail:parts.join(' + ')+(luckUsed?' · Afortunado repetiu um 1':''),expression:expr,values,faces:sides};
}
// Interpreta "18", "18-20", "18/×3" e multiplicadores "3", "x3" ou "×3".
function weaponCriticalSettings(d){
 const raw=String(d.critical??'20').trim();
 const thresholdMatch=raw.match(/(?:^|[^\d])([1-9]|1\d|20)(?=\D|$)/);
 const threshold=thresholdMatch?Number(thresholdMatch[1]):20;
 const multiplierRaw=String(d.multiplier??'').trim();
 const multiMatch=multiplierRaw.match(/^[x×]?\s*(\d+)$/i);
 const inlineMatch=raw.match(/[x×]\s*(\d+)/i);
 const multiplier=multiMatch?Number(multiMatch[1]):inlineMatch?Number(inlineMatch[1]):2;
 return {threshold,multiplier};
}
// Pacotes em uso continuam no inventário até a última cena ou unidade.
const ammoTurns=i=>/balas? curtas?/.test(norm(i.name))?4:/flecha|foguete/.test(norm(i.name))?0:2;
const rainStock=()=>state.items.filter(i=>i.category==='Munição'&&Number(i.quantity)>0&&!/flecha|foguete|virote/.test(norm(i.name)));
function rainMatches(d,i){
 const kind=x=>norm(x).match(/balas? curtas?|balas? longas?|cartuchos?|combustivel|flechas?|foguetes?/)?.[0]?.replace(/s\b/g,'');
 const required=kind(d.ammo||d.ammunition);
 return i&&Number(i.quantity)>0&&(!required||kind(i.name)===required||!kind(i.name)&&String(i.id)===String(d.ammoItemId));
}
function rainClear(i){
 const c=state.nexAutoChoices;
 if(c?.b189InventoryDuration)delete c.b189InventoryDuration[i.id];
 if(c?.rainUnits)delete c.rainUnits[i.id];
}
function rainSpend(i,count,tracked=false){
 const left=Number(i.quantity)-count;
 if(tracked||left===0)rainClear(i);
 if(left===0&&state.nexAutoChoices?.cfAmmoRemaining)delete state.nexAutoChoices.cfAmmoRemaining[String(i.id)];
 if(left>0){i.quantity=left;if(i.nexInfo)i.nexInfo.quantity=left;return;}
 state.items=state.items.filter(x=>x!==i);
 for(const x of state.items)if(String(x.nexInfo?.ammoItemId)===String(i.id))x.nexInfo.ammoItemId='';
}
function rainUpdate(box,reset=false){
 const field=k=>box.querySelector('[data-cf-field="'+k+'"]'),ammo=field('ammo');
 if(!ammo)return;
 const gun=find(field('weapon')?.value),d=gun&&detail(gun);
 const items=rainStock().filter(i=>!d||rainMatches(d,i));
 const previous=reset?null:ammo.value;
 ammo.replaceChildren(...items.map(i=>new Option(i.name+' · '+i.quantity+' pct.',i.id)));
 const preferred=items.find(i=>String(i.id)===previous)||items.find(i=>String(i.id)===String(d?.ammoItemId))||items[0];
 const hint=box.querySelector('[data-rain-status]'),btn=key=>box.querySelector('[data-cf="'+key+'"]');
 for(const key of ['rain','track','untrack','units'])if(btn(key))btn(key).hidden=true;
 field('packs').parentElement.hidden=true;
 ammo.parentElement.hidden=!preferred;
 let fixedAmmo=ammo.parentElement.querySelector('[data-cf-fixed-ammo]');
 if(!fixedAmmo){fixedAmmo=document.createElement('small');fixedAmmo.dataset.cfFixedAmmo='1';ammo.before(fixedAmmo);}
 const single=items.length===1;
 fixedAmmo.hidden=!single;fixedAmmo.textContent=single?items[0].name+' · '+items[0].quantity+' pct.':'';
 ammo.hidden=single;
 if(single)ammo.style.setProperty('display','none','important');else ammo.style.removeProperty('display');
 btn('rainAmmo').hidden=!!preferred;
 if(!preferred){hint.textContent='Adicione '+(d?.ammo||'munição compatível')+' ao inventário.';return;}
 ammo.value=String(preferred.id);
 const c=state.nexAutoChoices||{},remaining=c.b189InventoryDuration?.[ammo.value],units=c.rainUnits?.[ammo.value],duration=ammoTurns(preferred);
 const active=remaining||units;
 const available=Number(preferred.quantity);
 hint.textContent=remaining?'Pacote em uso · '+remaining+' de '+duration+' cenas restantes':units?'Pacote em uso · '+units+' de 30 unidades':duration+' cenas por pacote · 30 unidades na contagem opcional';
 btn('track').hidden=!!active;btn('untrack').hidden=!active;btn('units').hidden=!!remaining;
 btn('track').textContent='Iniciar pacote · '+duration+' cenas';
 btn('units').textContent=units?'Gastar 1 unidade':'Contar por unidade';
 if(!d||!btn('rain'))return;
 const faces=weaponData(gun).damageExpression.match(/^\s*\d*d(\d+)/i)?.[1];
 if(!faces||available<1){hint.textContent+=' · Sem pacote extra para descartar.';return;}
 const packs=field('packs');
 packs.max=String(Math.min(25,available));packs.parentElement.hidden=false;
 if(reset||+packs.value>+packs.max)packs.value='1';
 btn('rain').hidden=false;
 const current=active&&Number(packs.value)===available;
 btn('rain').textContent=(current?'Descartar pacote em uso e atacar · +':'Atacar com +')+2*Number(packs.value)+'d'+faces;
}
const investigationEvents=['','','Indício traumático','Atenção inesperada','Lembrança opressiva','Momento de tensão','Sem evento','Sem evento','Sem evento','Distração','Ferimento','Complicação','Auxílio inesperado'];
// Ninja Urbano has distinct proficiencies and damage benefits in the sheet rules.
const ninjaDamageEligible=(d,effects)=>!/(?:^|\b)fogo(?:\b|$)|arremesso/i.test(String(d.kind||''))&&
 !/^(?:desarmado|ataque desarmado|golpe desarmado)$/i.test(String(d.name||'').trim())&&
 (effects.melee||/disparo/i.test(String(d.kind||'')));
const hasFlashbackOrigin=origin=>state.origin!==origin&&state.nexAutoChoices?.flashbackOrigin===origin&&nexHasSheetPower('Flashback');
const hasOriginEffect=origin=>state.origin===origin||hasFlashbackOrigin(origin);
const flashbackProficiency=window.NEX_WEAPON_PROFICIENCY;
if(typeof flashbackProficiency==='function')window.NEX_WEAPON_PROFICIENCY=function(item){
 const result=flashbackProficiency.apply(this,arguments);
 if(nexHellHunterProfs().includes(result.required))return {...result,allowed:true};
 if(hasFlashbackOrigin('Operário')&&result.required==='Armas táticas'&&item?.name===state.nexAutoChoices?.workWeapon)return {...result,allowed:true};
 return result;
};
const flashbackMaxValues=maxValues;
maxValues=function(...args){
 const result=flashbackMaxValues.apply(this,args);
 return hasFlashbackOrigin('Universitário')?{...result,peLimit:Number(result.peLimit||0)+1}:result;
};
const oldOriginPassive=nexOfficialPassiveBonuses;
nexOfficialPassiveBonuses=function(){
 const b=oldOriginPassive.apply(this,arguments),nex=Math.max(0,Number(state.nex)||0);
 b.bonusLoad=nexHasSheetPower('Inventário Organizado')?Math.max(0,nexB150Attribute('int')):0;
 if(nexHasSheetPower('Observador'))b.bonusIntuicao=nexB150Attribute('int');
 if(hasFlashbackOrigin('Desgarrado'))b.originPv+=Math.floor(nex/5);
 if(hasFlashbackOrigin('Universitário'))b.originPe+=1+(nex>=15?Math.floor((nex-15)/10)+1:0);
 if(hasFlashbackOrigin('Vítima'))b.originSan+=Math.floor(nex/5);
 if(hasFlashbackOrigin('Policial'))b.originDefense+=2;
 if(hasFlashbackOrigin('Mergulhador'))b.originMergulhadorPv+=5;
 if(hasFlashbackOrigin('Diplomata'))b.originDiplomata+=2;
 if(hasFlashbackOrigin('Profetizado'))b.originProfetizado+=2;
 return b;
};
window.NEX_RITUAL_PASSIVE_ROWS=()=>[
 ['Ritual Potente',nexHasSheetPower('Ritual Potente')?nexB150Attribute('int'):0],
 ['Ritual Intenso',nexHasSheetPower('Ritual Intenso')?nexB150Attribute('pre'):0]
].filter(([,bonus])=>bonus>0);
nexRitualPotentBonus=()=>window.NEX_RITUAL_PASSIVE_ROWS().reduce((sum,[,bonus])=>sum+bonus,0);
const oldOriginDamage=nexOfficialAttackDamageBonus;
nexOfficialAttackDamageBonus=function(a){
 return oldOriginDamage.apply(this,arguments)+(hasFlashbackOrigin('Lutador')&&a?.attackKind==='melee'?2:0)+(hasFlashbackOrigin('Militar')&&['firearm','longFirearm'].includes(a?.attackKind)?2:0);
};
const oldOriginResistance=nexOfficialResistances;
nexOfficialResistances=function(){
 const rows=oldOriginResistance.apply(this,arguments);
 if(state.origin==='Transtornado Arrependido'){
  const blood=new Set(['Anatomia Insana','Arma de Sangue','Sangue de Ferro','Sangue Fervente','Sangue Vivo','Ferro Maculado','Placas Sanguinolentas','Ácido Corrosivo','Sangue Corrosivo','Sangue Prazeroso',
   ...(window.NEX_SAH?.paranormal||[]).filter(x=>x.element==='Sangue').map(x=>x.name)]);
  const known=[...(state.powers||[]),...(state.n16?.abilities||[])].filter(x=>!x.homebrew&&!String(x.catalogKey||'').startsWith('homebrew:')&&(norm(x.element)==='sangue'||blood.has(x.name)));
  const count=new Set(known.map(x=>x.name)).size+(state.rituals||[]).filter(x=>norm(x.element)==='sangue').length;
  const row=rows.find(x=>x.source==='Origem: Transtornado Arrependido'&&x.kind==='Mental');
  if(row)row.bonus=2+Math.floor(count/2);
 }
 if(hasFlashbackOrigin('Teórico da Conspiração'))rows.push({kind:'Mental',bonus:Math.max(0,Number(state.attributes.int)||0),source:'Flashback: Eu Já Sabia'});
 if(hasFlashbackOrigin('Experimento'))rows.push({kind:'Outro',bonus:2,source:'Flashback: Mutação'});
 return rows;
};
window.NEX_OFFICIAL_RESISTANCES=nexOfficialResistances;
const oldOriginCategory=nexItemCategoryReduction;
nexItemCategoryReduction=function(i){
 const base=oldOriginCategory.apply(this,arguments);
 if(hasFlashbackOrigin('Criminoso')&&nexItemSelected('crimeItem',i))return 4;
 return base+(hasFlashbackOrigin('Engenheiro')&&nexItemSelected('engenheiroItem',i)?1:0);
};
const oldB100Weapon=window.NEX_B100_WEAPON;
if(typeof oldB100Weapon==='function'){
 const corrected=(item,d)=>{
  const e=oldB100Weapon(item,d),kind=String(d.kind||'');
  if(nexHasSheetPower('Ninja Urbano')){
   const oldEligible=!/fogo/i.test(kind)&&/t[aá]tic/i.test(d.proficiency)&&(e.melee||/disparo|dist[aâ]ncia|arremesso/i.test(kind));
   e.flatDamage=(Number(e.flatDamage)||0)-(oldEligible?2:0)+(ninjaDamageEligible({...d,name:d.name||item.name},e)?2:0);
  }
  const ranged=!e.melee&&/disparo|fogo|dist[aâ]ncia|arremesso/i.test(kind);
  if(e.melee&&isUnarmedDamage(item,d)&&nexHasSheetPower('Golpe Pesado'))e.extraDice=Math.max(0,Number(e.extraDice||0)-1);
  if(ranged&&nexHasSheetPower('Tiro Certeiro')){
   const raw=Math.max(0,Number(state.attributes.agi)||0),effective=/arremesso/i.test(kind)?0:nexB150Attribute('agi');
   e.flatDamage+=effective-raw;
  }
  // Ordinary unaimed ranged attacks receive the passive bonus without pressing a power button.
  if(ranged&&nexHasSheetPower('Tiro Intuitivo')&&!e.aimed&&!e.intuitive){e.margin+=2;e.intuitive=true;}
  return e;
 };
 window.NEX_B100_WEAPON=corrected;nexB100WeaponEffects=corrected;
}
// The combat engine already includes these in flatDamage. Only identify their source here.
function passiveDamageRows(d,effects){
 const rows=[],kind=String(d.kind||''),fire=/fogo/i.test(kind);
 const ranged=!effects.melee&&/disparo|fogo|dist[aâ]ncia|arremesso/i.test(kind);
 if(fire&&nexHasSheetPower('Balística Avançada'))rows.push(['Balística Avançada',2]);
 if(ninjaDamageEligible(d,effects)&&nexHasSheetPower('Ninja Urbano'))rows.push(['Ninja Urbano',2]);
 if(ranged&&!/arremesso/i.test(kind)&&nexHasSheetPower('Tiro Certeiro')&&nexB150Attribute('agi')>0)rows.push(['Tiro Certeiro',nexB150Attribute('agi')]);
 return rows;
}
const bestAttribute=(a,b,preferred=a)=>nexB150Attribute(a)===nexB150Attribute(b)?(preferred===b?b:a):nexB150Attribute(a)>nexB150Attribute(b)?a:b;
const martialAttribute=()=>bestAttribute('for','agi',state.skills?.Luta?.attr);
const intimidationAttribute=()=>nexB150Attribute('for')>nexB150Attribute('pre')+Math.max(0,Number(nexItemBonuses().presence)||0)?'for':'pre';
function weaponData(item,ammoOverride){
 const d=detail(item),marker=window.D20X_MARKER?.weapon?.(item.id)||null;
 const distance=/disparo|fogo|dist[aâ]ncia|arremesso/i.test(String(d.kind||''));
 const effects=typeof window.NEX_B100_WEAPON==='function'?window.NEX_B100_WEAPON(item,d):{};
 if(hasOriginEffect('Operário')&&item.category==='Arma'&&state.nexAutoChoices?.workWeapon===item.name&&
    ['Armas simples','Armas táticas'].includes(window.NEX_WEAPON_PROFICIENCY?.({...d,section:'Armas'})?.required)){
  effects.workWeapon=true;
  for(const k of ['attackBonus','flatDamage','margin'])effects[k]=(Number(effects[k])||0)+1;
 }
 const scene=state.nexAutoSceneUses||{};
 if(scene['b189:Ácido Corrosivo']&&nexHasSheetPower('Ácido Corrosivo')){
  const hand=item.id===unarmedId||item.id===brassId,acid=scene.ppAcid===String(item.id);
  if(hand&&scene.ppAcid||acid){
   const scale=(nexPowerAffinity('Ácido Corrosivo')?2:1)*(acid?1:-1);
   effects.attackBonus=(effects.attackBonus||0)+2*scale;effects.flatDamage=(effects.flatDamage||0)+5*scale;
  }
  if(acid||hand&&!scene.ppAcid)d.damageType='Químico';
 }
 if(item.id===brassId)d.name='Soco (Soco Inglês)';
 const skillName=effects.skillOverride||(effects.melee?'Luta':distance?'Pontaria':'Luta');
 const skill=state.skills?.[skillName]||{};
 const martial=(item.id===unarmedId||item.id===brassId)&&skillName==='Luta'&&nexHasSheetPower('Artista Marcial');
 const attribute=(nexHasSheetPower('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[skillName])||(martial?martialAttribute():['agi','for','int','pre','vig'].includes(skill.attr)?skill.attr:(skillName==='Artes'?'pre':distance?'agi':'for'));
 const value=Math.max(0,Math.min(20,typeof nexB150Attribute==='function'?nexB150Attribute(attribute):Math.trunc(Number(state.attributes?.[attribute])||0)));
 const bonus=(Number(skill.training)||0)+(Number(skill.other)||0)+(Number(d.attackBonus)||0)+(Number(effects.attackBonus)||0)+(typeof nexOfficialGrantedSkillBonus==='function'?nexOfficialGrantedSkillBonus(skillName,skill.training):0)+(typeof nexOfficialSkillBonus==='function'?nexOfficialSkillBonus(skillName):0)+(typeof nexItemBonuses==='function'?Number(nexItemBonuses().skills?.[skillName]||0):0);
 const hb=typeof nexHomebrewBonuses==='function'?nexHomebrewBonuses():{};
 const skillDice=typeof nexOfficialExtraSkillDie==='function'?nexOfficialExtraSkillDie(skillName):0;
 const pairPenalty=typeof nexB189PairPenalty==='function'?nexB189PairPenalty():0;
 const pool=value+(attribute==='pre'?(Number(nexItemBonuses().presence)||0):0)+skillDice+pairPenalty-(Number(effects.penalty)||0);
 const dieCount=pool<=0?2-pool:pool;
 const {threshold:baseThreshold,multiplier:baseMultiplier}=weaponCriticalSettings(d);
 const threshold=Math.max(2,Math.min(20,baseThreshold-(Number(d.criticalRangeBonus)||0)-(Number(effects.margin)||0)));
 const loadedAmmo=state.d20xAmmoCounting===true&&Number(cfLoaded(item.id)?.loaded)>0?cfLoaded(item.id)?.ammoSnapshot:null;
 const ammo=ammoOverride||loadedAmmo||(state.items||[]).find(x=>String(x.id)===String(d.ammoItemId||'')&&compatibleAmmo(d,x))||(state.d20xAmmoCounting===true&&!d20xIsShuriken(item,d)&&d20xUsesAmmo(item,d)?d20xLooseAmmo(item,d):null);
 const ammoInfo=ammo?detail(ammo):null;
 const multiplier=Math.max(1,Math.trunc(baseMultiplier+(Number(ammoInfo?.criticalMultiplierBonus)||0)+(Number(effects.multiplier)||0)));
 const extraDamage=[d.extraDamage,ammoInfo?.extraDamage].filter(Boolean).join('+');
 let damageExpression=String(effects.unarmedDice||d.damage||'');
 const extraDice=(Number(d.extraDamageDice)||0)+(Number(effects.extraDice)||0);
 // Bônus de dado: ajusta somente a fórmula de jogo, sem alterar o valor-base salvo.
 if(extraDice>0)damageExpression=damageExpression.replace(/^(\d*)d(\d+)/i,(full,count,faces)=>(Number(count||1)+extraDice)+'d'+faces);
 return {d,marker,skillName,attribute,bonus:bonus+(Number(hb.pericia)||0)+(Number(hb.ataque)||0),dieCount,value:pool,threshold,multiplier,ammo,ammoInfo,extraDamage,damageExpression,effects,hb};
}
const weaponDieSvg='<img class="nex-combat-d20-image" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADcAAAA/BAMAAAC2pk0YAAAAGFBMVEX///////////////8AAAD////////////kTvUTAAAACHRSTlNgr80uAAaR9j1hXVIAAAWXSURBVHjaZZX7b1THHcXPd+7dl73eO7MYDMbx+oF5OFDWNpTi0HpNHEV5gYEoUaIWDGpSIbUhv0T5Ixo1qaCVKFKw2rQSTSiOEiVKYmdtTAJJwDHmESky3l0bFjDrvXPXa3z3Of1hF6dNzi8jnY/mpdGcQz14IGGezTItZMgHRp4tMTJT2ZpXKGwtOViCpPzBmt7FikMmLUGtqcwMfWhjnJKF2hXMY5e8YhmSkbiQmmz1O7WJFm1WlGixvKxhNlo+S4Cq6yv7vzV5ydUBANxqPtHy8NobAC2PND6mIlwuQSEHHS1d7453QFFuPM7/qIe4LB9ImEMqEBk7vPquZ6AmN/77sMuMreI2iloTaDG14LlXeOyUN7B6i4OtrMd5w+sioMhAyt/qmn9GN6hNP/kPeqjhDdnzfLbdEIDWbOhDrRt4PDG7d24mozsWPFsGAvIX+Y/84r7WnriwaCnvWX8gay+/INtTqdjCVnbr8h2L+7RVDWNV25ePWdvcwsN5cw25VO2H6a1Vd5/13SYnKmTjTksSl7whivGg5CYMXzheG88SXj+xa8EkriQVmiT8EQUBkyqF05jVXLG6bEa4pA3+cRNo4dOg7Sl8EkzNf391SPvtyHqxaNsAeRYq7cwCW5lxzT8173Gxid+wnBDKO0gCsHQDqjpvKWvENaAssRpM59Jc9zo3wUUMAE1z78Srd3slkjqIPxepupJK7mLKH1EAUSBVe6yLDItqB5iz33BEQgfODeQNDgAGzxztgrK4tx/0cqxKq59+78jM3NleCYCffhTeFaaCpioYKgcyb2ENmcPdBICoe0TcHrlUh3clGNJ9ehd6/yzquUkgJX0BGMmoi6oBhsL7JLLZbktXQnGDDD0hi79+7W0YAAMrSqm/w0VbvumilZ+oo8e513lqswTAoPZBqaAKq/P43bCrzxVW3IWbgiSgg/p3mxbyB77p+5P/yFFf6vC1QHJyDypNgEHtUFzx1JvO3G5J3Ox0qjcsy1TOXkDryM2F19vuj3cii05X2/pC1b3ASJsbVdlMFYNsPQiiV7gyE/wtnJSArxGSihJgWPhi2AKlFYnvsr2lX9AtSQ6HAYYdU0lwssDzfUclaAVACc5zVh3Acu//YR7qWynVl6f2GPIAATJtwEnbOLS2meu/qkikGjLppzcKfvyRD9ttm59brTuHJ6LszORWKH9EwQkAna6+N5VS06az9gj1avsfYvqZbX4bWDRN6TnxdbeNTGBky2z1V0Ed6eLnL1XyB8nQAw4g16jEKIcOuuZ4bz70Q4SYADCJhqrl0JF74Wqzwo/UfDpYvA8G/S+M4yc6ZBKHDhGa/GxZ8EfsklXfIqDDHN0fvSHK+5XHQnVHczFWoXUUblbAWGVL284sDrZC2rbtNkhMjzc5tM0Xt+t13v8sAyAcu33TACgd/vksW3Y1wP45RS4xQmEOqI+OKw7AOB+qiQz6bvVrmggUwHY8MgO4Oz11SbdN6d6ZePrQZEFq2ny8+ux2cWwqaLv/Hd2SkuBDo1M7+TdTT13SQl1fpdouVvO9MXg2PKFioMyTXV+G/v74F9FtWkdcyhClRs+1uyl/uuMOhP5O8/iivWlTpY9Z1SFfIXzl1c3DpBzzBFLXum/2XN+VTQupNWWyGx3BluOdP5v15Ow1OXfSarDncg9fpsUig6Lk5ZOOIMkI0j3HlIo2KP9mOSYUwAAlljmRMLW8VFPdVkIzEuPOojBKrwsIOYKKnsIHe6Bwel/iulQhQwJ5HQBM/stmnAnWSUW5NebatYVYqVxKGS/Fjexcw7owN87z0b8VYqUUL2c8LBH15T95bRyH/9qXjQnz/3sl41/jiA+2Of71YiHtKbNieSaUpaLZg6OFF51jQv2krpTw3S/uTTrf/oGVrvKgBQdB+v+24H8BUGR/q4ddXOIAAAAASUVORK5CYII=" alt="Dado d20" draggable="false">';
// O combate usa a mesma exigência de equipamento do inventário; ataques virtuais não exigem nova validação.
function combatProficiencyIssue(item,d=detail(item)){
 if(!(state.items||[]).includes(item)||(!isCrowbar(item)&&d.category!=='Arma')||!window.NEX_WEAPON_PROFICIENCY)return '';
 const check=window.NEX_WEAPON_PROFICIENCY({...d,section:'Armas'});
 return check.allowed?'':check.required?'Exige proficiência: '+check.required+'.':'Proficiência da arma não cadastrada.';
}
// Fórmula efetivamente lançada: multiplica os dados e preserva os modificadores fixos.
function combatRolledExpression(roll,mult=1){
 return String(roll?.expression||'').replace(/(\d*)d(\d+)/gi,(_,count,faces)=>(Number(count||1)*mult)+'d'+faces);
}
// Bônus de aliados e penalidades de condições já definidos pela ficha.
function combatWeaponData(item,ammoOverride){
 const w=weaponData(item,ammoOverride);
 w.conditionRows=typeof d20xConditionDiceRows==='function'?d20xConditionDiceRows(w.skillName,w.attribute):[];
 w.allyRows=typeof d20xAllyBonusRows==='function'?d20xAllyBonusRows('skill',w.skillName).map(([name,value])=>({name,value})):[];
 w.value+=w.conditionRows.reduce((sum,row)=>sum+Number(row.value||0),0);
 w.bonus+=w.allyRows.reduce((sum,row)=>sum+Number(row.value||0),0);
 w.dieCount=w.value<=0?2-w.value:w.value;
 return w;
}
function combatConditionIssue(){
 const s=d20xConditionSet(),t=state.d20xConditionTurn||{};
 return d20xConditionActionBlocked()||(s.has('Paralisado')&&t.actionMode!=='mental'?'Paralisado':s.has('Enjoado')&&t.actionMode==='movement'?'Enjoado':s.has('Confuso')&&[1,2,3].includes(t.confusion)?'Confuso':'');
}
const collapsedWeapons=new Set();
const previousRenderAttacks=renderAttacks;
renderAttacks=function(){
 refreshLinkedAttacks();
 const result=previousRenderAttacks.apply(this,arguments);
 const list=by('attacksList');
 if(!list)return result;
 const items=[brassAttack()||unarmedItem,...coronhadas(),...(state.items||[]).filter(item=>!isOldCoronhada(item)&&item.equipped===true && Number(item.quantity??1)>0 && (combatConsumable(item)||isCrowbar(item)||detail(item).category==='Arma'))];
 if(!items.length)return result;
 const cards=items.map(item=>{
  const c=combatConsumable(item);
  if(c){
   const id=safe(item.id),collapsed=!collapsedWeapons.has(String(item.id)),action=c.damage?'Rolar Agilidade e dano':c.effectDice?'Rolar Agilidade e duração do efeito':'Rolar Agilidade e exibir efeito';
   return '<article class="nex-combat-equipped" data-equipped-weapon="'+id+'"><div class="nex-combat-weapon">'+
    '<button type="button" class="nex-combat-weapon-toggle" data-nex-weapon-toggle="'+id+'" aria-expanded="'+(!collapsed)+'" aria-label="Detalhes de '+safe(c.name)+'">'+(collapsed?'⌄':'⌃')+'</button>'+
    '<div class="nex-combat-weapon-main"><strong class="nex-combat-weapon-name">'+safe(c.name)+'</strong><small class="nex-grenade-tag">'+safe(c.authorial?'Meus Bebês':c.support||!c.damage?'Suporte':'Explosivo')+' · '+safe(c.quantity)+' un.'+(c.damage?' · '+safe(c.damage)+(c.secondary?' + '+safe(c.secondary):''):'')+'</small>'+(explosiveBonusText(c)?'<small class="passive-damage">'+safe(explosiveBonusText(c))+'</small>':'')+'</div>'+
    '<button type="button" class="nex-combat-die-button" data-nex-weapon-roll="'+id+'" aria-label="'+action+' de '+safe(c.name)+'" title="'+action+'">'+weaponDieSvg+'</button></div>'+
    '<div class="nex-combat-weapon-details" '+(collapsed?'hidden':'')+'>'+grenadeFacts(c)+(String(c.effect||'').trim()?'<div class="nex-grenade-effect"><strong>Efeito</strong>'+descriptionText(c.effect)+'</div>':'')+
    '<button type="button" class="nex-combat-weapon-remove" data-nex-weapon-remove="'+id+'">Remover</button></div></article>';
  }
  const w=combatWeaponData(item),d=w.d,id=safe(item.id),bonus=w.bonus,damage=String(d.damage||'').trim();
  const proficiencyIssue=combatProficiencyIssue(item,d);
  const pendingPreview=typeof nexAutoAttackPreview==='function'?nexAutoAttackPreview('equipped:'+String(item.id),w.skillName,w.effects.melee):null;
  const collapsed=!collapsedWeapons.has(String(item.id));
  return '<article class="nex-combat-equipped" data-equipped-weapon="'+id+'">'+
   '<div class="nex-combat-weapon">'+
    '<button type="button" class="nex-combat-weapon-toggle" data-nex-weapon-toggle="'+id+'" aria-expanded="'+(!collapsed)+'" aria-label="'+(collapsed?'Mostrar':'Esconder')+' detalhes de '+safe(d.name||item.name)+'">'+(collapsed?'⌄':'⌃')+'</button>'+
    '<div class="nex-combat-weapon-main"><strong class="nex-combat-weapon-name">'+safe(item.id===brassId?'Soco (Soco Inglês)':item.id===unarmedId?'Ataque desarmado':d.name||item.name)+'</strong>'+
    (proficiencyIssue?'<small class="nex-grenade-tag" style="color:#ffabb4">'+safe(proficiencyIssue)+'</small>':'')+'</div>'+
    '<button type="button" class="nex-combat-die-button" data-nex-weapon-roll="'+id+'" aria-label="Rolar ataque e dano de '+safe(d.name||item.name)+'" title="Rolar ataque e dano">'+weaponDieSvg+'</button>'+
   '</div>'+
   '<div class="nex-combat-weapon-details" '+(collapsed?'hidden':'')+'>'+
     '<div class="nex-combat-weapon-summary">Dano: <b>'+safe(w.damageExpression||damage||'—')+'</b>　Crítico: <b>'+safe(w.threshold<20?w.threshold+'–20':w.threshold)+' ×'+safe(w.multiplier)+'</b></div>'+
    d20xAmmoUI(item,d)+
    passiveDamageRows(d,w.effects).map(([name,v])=>'<div class="passive-damage">'+safe(name)+' · +'+v+' no dano</div>').join('')+
    (!w.effects.melee&&/disparo|fogo/i.test(d.kind||'')?'<label class="nex-energy-option"><input type="checkbox" data-cf-melee-target> Alvo em combate corpo a corpo'+(nexHasSheetPower('Tiro Certeiro')?' · sem penalidade':' · −5')+'</label>':'')+
    (nexHasSheetPower('Saque Rápido')&&cfLoaded(item.id)?'<small>Carregada · '+cfLoaded(item.id).loaded+'/'+cfLoaded(item.id).capacity+'</small>':'')+
    (w.ammoInfo?'<div><span class="nex-combat-stat-label">Munição:</span> <b>'+safe(w.ammoInfo.name)+(w.extraDamage?' · +'+safe(w.extraDamage):'')+'</b></div>':'')+
    (w.ammo&&typeof nexHasSheetPower==='function'&&nexHasSheetPower('Chuva de Balas')&&Number(w.ammo.quantity)>0&&/fogo/i.test(String(d.kind||''))?'<label class="nex-energy-option">Chuva de Balas · pacotes a descartar <input type="number" min="0" max="'+Math.min(25,Math.trunc(Number(w.ammo.quantity)))+'" value="0" step="1" data-nex-ability-pack-count></label><small>Pacotes no inventário · '+safe(w.ammo.quantity)+' · +2 dados por pacote descartado</small>':'')+
    '<div><span class="nex-combat-stat-label">Ataque Bônus:</span> <b>'+safe((bonus>=0?'+':'')+bonus)+'</b> ('+safe(w.skillName)+')</div>'+
    (pendingPreview&&(pendingPreview.attack||pendingPreview.damage)?'<div><span class="nex-combat-stat-label">'+(pendingPreview.scale===2?'Potência Máxima':'Ataque Especial')+':</span> <b>+'+safe(pendingPreview.attack)+' ataque / +'+safe(pendingPreview.damage)+' dano</b></div>':'')+
    (d.modifiers?.length?'<div><span class="nex-combat-stat-label">Melhorias:</span> '+safe(d.modifiers.map(id=>window.NEX_ITEM_MODS?.improvements.find(x=>x.id===id)?.name||id).join(', '))+'</div>':'')+
    (d.curses?.length?'<div><span class="nex-combat-stat-label">Maldições:</span> '+safe(d.curses.map(c=>c.name+' ('+c.element+')').join(', '))+'</div>':'')+
    (w.marker?'<div class="nex-energy-option"><strong>Marcador · '+safe(w.marker.name)+'</strong>'+(w.marker.extraDamage||w.marker.criticalExtra?' · +'+safe(w.marker.extraDamage||w.marker.criticalExtra):'')+(w.marker.pending?' · próximo ataque preparado':'')+'</div>':'')+
    (window.D20X_MARKER_ENERGY?.pending?.()===String(item.id)?'':d.curses?.some(c=>c.id==='energetica')?'<label class="nex-energy-option"><input type="checkbox" data-nex-energy-active> Ativar Energética no próximo ataque (2 PE, +5 ataque, dano Energia)</label>':'')+
    (d.damageBonus?'<div><span class="nex-combat-stat-label">Bônus de dano:</span> +'+safe(d.damageBonus)+'</div>':'')+
    (d.specialNotes?.length?'<div><span class="nex-combat-stat-label">Efeitos:</span> '+safe(d.specialNotes.join(' · '))+'</div>':'')+
    (String(d.secondary||'').trim()&&!/^(?:—|-)$/i.test(String(d.secondary).trim())?'<div class="nex-secondary-damage-line"><span class="nex-combat-stat-label">Dano secundário:</span> <b>'+safe(d.secondary)+' ('+safe(d.secondaryType||'Normal')+')</b> <button type="button" class="nex-secondary-roll-button" data-nex-secondary-roll="'+id+'" aria-label="Rolar dano secundário de '+safe(d.name||item.name)+'">Rolar dano secundário</button></div>':'')+
    '<div><span class="nex-combat-stat-label">Tipo de Dano:</span> <b>'+safe(d.damageType||'—')+'</b></div>'+
    '<div><span class="nex-combat-stat-label">Alcance:</span> <b>'+safe(d.range||'—')+'</b></div>'+
    '<div><span class="nex-combat-stat-label">Perícia:</span> <b>'+safe(w.skillName)+'</b></div>'+
    '<div><span class="nex-combat-stat-label">Atributo do ataque:</span> <b>'+safe(({agi:'Agilidade',for:'Força',int:'Intelecto',pre:'Presença',vig:'Vigor'})[w.attribute])+'</b></div>'+
    (item.firearm?'<label>Arma de fogo <select data-d20x-coronhada-gun>'+equippedFirearms().map(g=>'<option value="'+safe(g.id)+'"'+(String(g.id)===String(item.firearm.id)?' selected':'')+'>'+safe(g.name)+'</option>').join('')+'</select></label>':'')+
    (isCrowbar(item)?'<label>Empunhadura <select data-d20x-crowbar-grip><option value="1">Uma mão · 1d6</option><option value="2"'+(item.d20xCrowbarGrip==='2'?' selected':'')+'>Duas mãos · 1d8</option></select></label>':'')+
    ((item.id===unarmedId||item.id===brassId||item.firearm)?'':'<button type="button" class="nex-combat-weapon-remove" data-nex-weapon-remove="'+id+'" aria-label="Remover ataque de '+safe(d.name||item.name)+' do combate">Remover</button>')+
   '</div></article>';
 }).join('');
 const container=document.createElement('section');
 container.className='nex-equipped-weapons-list';
 container.setAttribute('aria-label','Armas equipadas');
 container.innerHTML=cards;
 list.prepend(container);
};
// Reabertura da aba e ajustes de perícia precisam atualizar a prévia, sem perder escolhas ainda não usadas.
function refreshOrdinaryCombatTab(){
 const list=by('attacksList');if(!list)return;
 const choices=new Map([...list.querySelectorAll('[data-equipped-weapon]')].map(card=>[card.dataset.equippedWeapon,{energy:card.querySelector('[data-nex-energy-active]')?.checked,packs:card.querySelector('[data-nex-ability-pack-count]')?.value}]));
 renderAttacks();
 for(const card of list.querySelectorAll('[data-equipped-weapon]')){
  const old=choices.get(card.dataset.equippedWeapon);if(!old)continue;
  const energy=card.querySelector('[data-nex-energy-active]'),packs=card.querySelector('[data-nex-ability-pack-count]');
  if(energy&&old.energy!==undefined)energy.checked=old.energy;
  if(packs&&old.packs!==undefined)packs.value=old.packs;
 }
}
for(const type of ['change','input'])document.addEventListener(type,e=>{
 if(by('attacks')?.classList.contains('active')&&e.target.matches('#skillsList input,#skillsList select,#attributes input,[data-n16-train],[data-n16-other],[data-nex-skill-attr],[data-field="class"],[data-field="nex"],#trailSelect'))queueMicrotask(refreshOrdinaryCombatTab);
},true);
// Ability buttons may trigger a weapon button inside the hidden Combat tab.
let weaponTrigger=null,weaponOrigin=null;
window.addEventListener('click',event=>{
 const button=event.target.closest?.('button,[role="button"]');
 if(!button||weaponRollPanel.contains(button))return;
 const rect=button.getBoundingClientRect();
 if(rect.width&&rect.height&&rect.bottom>0&&rect.top<innerHeight)
  weaponTrigger={rect,time:performance.now(),event};
},true);
function positionWeaponRoll(anchor){
 const gap=12,source=anchor.getBoundingClientRect();
 if(weaponOrigin?.anchor!==anchor||weaponOrigin.content!==weaponRollPanel.firstElementChild){
  const visible=source.width&&source.height&&source.bottom>0&&source.top<innerHeight;
  const trigger=weaponTrigger&&performance.now()-weaponTrigger.time<600?weaponTrigger:null;
  weaponOrigin={anchor,content:weaponRollPanel.firstElementChild,rect:visible?source:trigger?.rect,event:trigger?.event};
 }
 const rect=weaponOrigin.rect;
 const vw=document.documentElement.clientWidth, vh=document.documentElement.clientHeight;
 weaponRollPanel.style.maxWidth=Math.max(0,vw-gap*2)+'px';
 weaponRollPanel.style.maxHeight=Math.max(0,Math.min(vh-gap*2,Math.max(250,Math.round(vh*.72))))+'px';
 weaponRollPanel.style.overflowY='auto';
 weaponRollPanel.style.right='auto';
 const width=weaponRollPanel.getBoundingClientRect().width;
 const height=weaponRollPanel.getBoundingClientRect().height;
 const right=vw-width-gap,bottom=vh-height-gap;
 let x=right,y=bottom;
 if(rect){
  x=rect.right-width;
  if(rect.bottom+9<=bottom)y=rect.bottom+9;
  else if(rect.top-height-9>=gap)y=rect.top-height-9;
  else if(rect.left-width-9>=gap){x=rect.left-width-9;y=rect.top;}
  else if(rect.right+9<=right){x=rect.right+9;y=rect.top;}
 }
 weaponRollPanel.style.left=Math.max(gap,Math.min(right,x))+'px';
 weaponRollPanel.style.top=Math.max(gap,Math.min(bottom,y))+'px';
}
function weaponVisual(label,g,isDamage=false){if(!g?.values?.length||typeof d20xDiceVisualEnabled!=='function'||!d20xDiceVisualEnabled())return;let visuals=weaponRollPanel.querySelector('.nex-weapon-roll-visuals');if(!visuals){visuals=document.createElement('div');visuals.className='nex-weapon-roll-visuals';weaponRollPanel.appendChild(visuals);}visuals.insertAdjacentHTML('beforeend','<div class="d20x-roll-group'+(isDamage?' is-damage':'')+'"><small>'+safe(label)+'</small>'+d20xGraphicRollDice(g.values,g.chosen,g.faces)+'</div>');}
function hideWeaponRoll(){weaponRollPanel.hidden=true;}
document.addEventListener('change',e=>{
 const select=e.target.closest?.('[data-d20x-ammo-select]');if(!select)return;
 const item=find(select.closest('[data-equipped-weapon]')?.dataset.equippedWeapon),ammo=find(select.value);if(!item||!ammo||d20xIsShuriken(item,detail(item)))return;
 item.nexInfo??={};item.nexInfo.ammoItemId=String(ammo.id);save();
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-tab="attacks"]')){hideWeaponRoll();refreshOrdinaryCombatTab();return;}
 const reload=e.target.closest('[data-d20x-reload]');
 if(reload){
  e.preventDefault();const item=find(reload.dataset.d20xReload),card=reload.closest('.nex-combat-equipped');if(!item||!card)return;
  const d=detail(item),ammo=find(card.querySelector('[data-d20x-ammo-select]')?.value),input=card.querySelector('[data-d20x-ammo-capacity]');
  if(input){item.d20xAmmoCapacity=Math.max(0,Math.min(999,Math.trunc(Number(input.value)||0)));}
  const capacity=d20xAmmoCapacity(item,d),pack=/foguete/i.test(norm(ammo?.name))?1:20;
  if(!capacity||!ammo)return toast('Informe a capacidade e selecione munição compatível.');
  const loaded=cfReloadWeapon(item,ammo,capacity,pack);
  if(!loaded)return toast('Sem munição disponível, capacidade completa ou tipo de munição incompatível.');
  save();renderInventory();renderAttacks();toast('Arma recarregada · '+loaded.loaded+'/'+loaded.capacity+'. A recarga usa uma ação de movimento.');return;
 }
 const toggle=e.target.closest('[data-nex-weapon-toggle]');
 if(toggle){
  e.preventDefault();
  const id=String(toggle.dataset.nexWeaponToggle||'');
  const card=toggle.closest('.nex-combat-equipped'),details=card?.querySelector('.nex-combat-weapon-details');
  if(!details)return;
  const collapsed=!details.hidden;
  details.hidden=collapsed;
  toggle.textContent=collapsed?'⌄':'⌃';
  toggle.setAttribute('aria-expanded',String(!collapsed));
  toggle.setAttribute('aria-label',(collapsed?'Mostrar':'Esconder')+' detalhes da arma');
  if(collapsed)collapsedWeapons.delete(id);else collapsedWeapons.add(id);
  return;
 }
 const remove=e.target.closest('[data-nex-weapon-remove]');
 if(remove){
  e.preventDefault();
  const id=String(remove.dataset.nexWeaponRemove||''),item=find(id);
  if(!item||!item.equipped)return;
  item.equipped=false;
  window.D20X_MARKER?.refreshEquipment?.();
  collapsedWeapons.delete(id);
  hideWeaponRoll();
  renderInventory();
  renderAttacks();
  if(typeof renderStats==='function')renderStats();
  save();
  toast('Item removido do Combate. Permanece no inventário.');
  return;
 }
 const secondaryButton=e.target.closest('[data-nex-secondary-roll]');
 if(secondaryButton){
  e.preventDefault();
  const secondaryItem=find(secondaryButton.dataset.nexSecondaryRoll);
  hideWeaponRoll();
  if(!secondaryItem||!secondaryItem.equipped||stock(secondaryItem)===0)return;
  const issue=combatProficiencyIssue(secondaryItem);
  if(issue){toast(issue);return;}
  const secondaryWeapon=weaponData(secondaryItem);
  const expression=String(secondaryWeapon.d.secondary||'').trim();
  const secondaryRoll=weaponDice(expression,1);
  if(!secondaryRoll){toast('Dano secundário inválido. Use 1d6, 2d4+2 etc.');return;}
  weaponStandardCard(secondaryWeapon.d.name||secondaryItem.name,[weaponCardRow('Dano secundário',secondaryRoll,(secondaryWeapon.d.secondaryType||'Normal')+' · '+secondaryRoll.expression)],'',secondaryButton);
  if(typeof logResult==='function')logResult(secondaryWeapon.d.name+' — dano secundário ('+(secondaryWeapon.d.secondaryType||'Normal')+')',secondaryRoll.expression,secondaryRoll.detail,secondaryRoll.total);
  return;
 }
 const button=e.target.closest('[data-nex-weapon-roll]');
 if(!button){
  if(!weaponRollPanel.hidden&&weaponOrigin?.event!==e&&!e.target.closest('#nexWeaponRollPopup'))hideWeaponRoll();
  return;
 }
 e.preventDefault();
 hideWeaponRoll();
 rollEquippedWeapon(button);
});
function rollEquippedWeapon(button,power=null){
 const item=power?.item||power?.blade||find(button.dataset.nexWeaponRoll);
 if(!item||!item.equipped)return;
 if(tfBrokenItem(item))return toast('Equipamento quebrado. Repare antes de usar.');
 // Poderes que realizam ataques também respeitam estoque, proficiência e condições da ficha.
 if(!power||['arcMatar','arcArena','opportunity','break','begin','repeat','arcPredadorStrike'].includes(power.action)){
  const issue=stock(item)===0?'Item sem estoque.':combatProficiencyIssue(item);
  if(issue){toast(issue);return;}
  const blocked=combatConditionIssue();if(blocked){toast('Condição ativa · '+blocked);return;}
 }
 const c=combatConsumable(item);
 if(c){
  const conditionRows=power?[]:d20xConditionDiceRows(null,'agi');
  const agi=Math.max(0,Math.min(20,Math.trunc(Number(state.attributes?.agi)||0)))+conditionRows.reduce((sum,row)=>sum+row.value,0);
  const agiRolls=Array.from({length:Math.max(1,Math.min(40,agi<=0?2-agi:agi))},weaponD20);
  const agiResult=agi<=0?Math.min(...agiRolls):Math.max(...agiRolls);
  const doubled=!!item.nexMeusBebes&&typeof nexTrailIs==='function'&&nexTrailIs('Especialista','Granadeiro Blaster',99),factor=doubled?2:1;
  const roll=c.damage?weaponDice(c.damage,factor):null;
  const secondaryRoll=c.secondary?weaponDice(c.secondary,factor):null;
  const effectRoll=c.effectDice?weaponDice(c.effectDice,1):null;
  if((c.damage&&!roll)||(c.secondary&&!secondaryRoll)||(c.effectDice&&!effectRoll)){toast('Fórmula de dados de RPG inválida.');return;}
  const tacticalDamage=(roll||secondaryRoll)?cfTakeTactical(state,'damage'):0;
  if(tacticalDamage){const main=roll||secondaryRoll;main.total+=tacticalDamage;main.detail+=' + '+tacticalDamage+' (Tática de Abordagem)';main.expression+=' + '+tacticalDamage;save();queueMicrotask(()=>renderStats());}
  const failure=item.nexBlasterImprovised?weaponDice('1d100',1):null;
  const arcExercise=(roll||secondaryRoll)&&arcExerciseReady()?weaponDice('1d8'):null;
  const consumableRows=[weaponCardRow('Agilidade',{values:agiRolls,faces:20,chosen:agiResult,total:agiResult,detail:'['+agiRolls.join(', ')+'] → '+agiResult},agiRolls.length+'d20 ('+(agi<=0?'menor':'maior')+')',{modifiers:{base:agiResult,points:[],dice:conditionRows}}),weaponCardRow('Dano',roll,(c.type?c.type+' · ':'')+(roll?.expression||'')),weaponCardRow('Dano secundário',secondaryRoll,(c.secondaryType||'Normal')+' · '+(secondaryRoll?.expression||'')),weaponCardRow(c.effectLabel||'Efeito',effectRoll,effectRoll?.expression),weaponCardRow('Falha do improviso',failure,failure?.expression,{rowOnly:true}),weaponCardRow('Treinamento Militarizado',arcExercise,'1d8 · dano extra')];
  const note=[failure?(failure.total<=25?'Falha do improviso: efeito no personagem.':'Sucesso do improviso: uso normal.'):'',explosiveBonusText(c),doubled&&(roll||secondaryRoll)?'Memória Muscular: dados de dano ×2.':'',(roll&&secondaryRoll||arcExercise)?'Dano total (antes das resistências): '+((roll?.total||0)+(secondaryRoll?.total||0)+(arcExercise?.total||0)):''].filter(Boolean).join(' · ');
  const notes=[...(c.support?[['Efeito',c.supportName],['Alcance',c.range],['Área',c.supportArea],['Alvos',c.supportTarget],['Resistência / DT',c.supportResistance],['Duração',c.supportDuration]].filter(([,v])=>v).map(([k,v])=>k+': '+v):[]),String(c.effect||'').trim()];
  weaponStandardCard(c.name,consumableRows,note,button,notes);
  if(arcExercise){arcConsumeExercise();logResult('Treinamento Militarizado',arcExercise.expression,arcExercise.detail,arcExercise.total);save();queueMicrotask(()=>{renderStats();window.d20xGradRest?.();});}
  if(typeof logResult==='function'){
   if(failure)logResult('O Calor do Momento','1d100',failure.total<=25?'Falha: efeito no personagem':'Sucesso: uso normal',failure.total);
   logResult(c.name+' — Agilidade',agiRolls.length+'d20',agiRolls.join(', ')+' → '+agiResult,agiResult);
   if(roll)logResult(c.name+' — dano de RPG',roll.expression,roll.detail,roll.total);
   if(secondaryRoll)logResult(c.name+' — dano secundário',secondaryRoll.expression,secondaryRoll.detail,secondaryRoll.total);
   if(effectRoll)logResult(c.name+' — '+c.effectLabel,effectRoll.expression,effectRoll.detail+' → '+effectRoll.total+' '+c.effectUnit,effectRoll.total);
  }
  if(item.nexMeusBebes){
    item.quantity=Math.max(0,Number(item.quantity)-1);if(item.quantity===0)item.equipped=false;
    if(failure&&failure.total<=25)tfFailedExplosion(c,(roll?.total||0)+(secondaryRoll?.total||0));
    save();queueMicrotask(()=>{renderInventory();renderStats();renderAttacks();});
  }
  tfExplosionResult(c,(roll?.total||0)+(secondaryRoll?.total||0),failure);
  return;
 }
 if(detail(item).category!=='Arma'&&!isCrowbar(item))return;
 const w=combatWeaponData(item,power?.ammoOverride);
 const loaded=cfLoaded(item.id), ammoTracked=d20xUsesAmmo(item,w.d),ammoGun=ammoTracked&&/fogo/i.test(w.d.kind||'');
 const ammoCard=button.closest('.nex-combat-equipped'),burst=ammoGun&&!!ammoCard?.querySelector('[data-d20x-burst]')?.checked,shots=burst?10:1;
 const selectedAmmo=ammoCard?.querySelector('[data-d20x-ammo-select]')?.value;
 const selectedItem=selectedAmmo?find(selectedAmmo):null;
 const looseAmmo=ammoTracked&&!ammoGun?(compatibleAmmo(w.d,selectedItem)?selectedItem:d20xLooseAmmo(item,w.d)):null;
 if(ammoGun&&(!loaded||loaded.loaded<shots))return toast('Munição carregada insuficiente. Recarregue antes de atacar.');
 if(ammoTracked&&!ammoGun&&(!looseAmmo||d20xAvailableLoose(looseAmmo)<1))return toast('Adicione munição compatível ao inventário.');
 if(!ammoTracked&&loaded&&cfHas('Saque Rápido')&&!w.effects.melee&&loaded.loaded<=0)return toast('Arma sem munição carregada. Recarregue antes de atacar.');
 if(burst){w.damageExpression=w.damageExpression.replace(/^(\d*)d(\d+)/i,(_,n,f)=>(Number(n||1)+2)+'d'+f);if(!/compensador/i.test(norm(JSON.stringify(w.d.modifiers||[]))))w.bonus-=5;}
 const targetMelee=Boolean(button.closest('.nex-combat-equipped')?.querySelector('[data-cf-melee-target]')?.checked),meleePenalty=!w.effects.melee&&/fogo|disparo/i.test(w.d.kind||'')&&targetMelee&&!cfHas('Tiro Certeiro')&&!nexTrailIs('Combatente','Incursor',10)?-5:0;
 w.bonus+=meleePenalty;
 if(power?.action==='break'){
  if(!/^\d*d\d+/i.test(w.damageExpression))return toast('A arma precisa de um dado de dano.');
  w.damageExpression=w.damageExpression.replace(/^(\d*)d/i,(_,count)=>(Number(count||1)+2)+'d');
 }
 if(power?.action==='riposte')w.bonus+=5;
 if(power?.action==='analysisStrike')w.bonus+=2;
 if((item.id===unarmedId||item.id===brassId)&&w.d.damageType!=='Químico'&&cfHas('Artista Marcial'))w.d.damageType='Impacto';
 const packInput=button.closest('.nex-combat-equipped')?.querySelector('[data-nex-ability-pack-count]');
 const packCount=power?.action==="rain"?power.packs:packInput?Number(packInput.value):0;
 if(!Number.isInteger(packCount)||packCount<0||packCount>25||(packCount>0&&(!w.ammo||!nexHasSheetPower('Chuva de Balas')||!/fogo/i.test(String(w.d.kind||''))||!rainStock().includes(w.ammo)||!rainMatches(w.d,w.ammo)||packCount>Number(w.ammo.quantity)))){toast('Confira a munição compatível e os pacotes disponíveis para descarte.');return;}
 const packFaces=String(w.damageExpression||'').match(/^\s*\d*d(\d+)/i)?.[1];
 const packRoll=packCount>0&&packFaces?weaponDice((packCount*2)+'d'+packFaces,1):null;
 if(packCount>0&&!packRoll){toast('Fórmula de dados adicionais do RPG inválida.');return;}
 const energyOwner=power?.item?[...document.querySelectorAll('[data-equipped-weapon]')].find(x=>x.dataset.equippedWeapon===String(item.id)):button.closest('.nex-combat-equipped');
 const energyRequested=!!energyOwner?.querySelector('[data-nex-energy-active]')?.checked;
 const markerApi=window.D20X_MARKER_ENERGY,markerEnergy=markerApi?.pending?.()===String(item.id);
 const hasEnergy=markerEnergy||w.d.curses?.some(x=>x.id==='energetica')&&energyRequested;
 const markerOptional=!!w.marker?.pending&&['antielemento','consumidora','erosiva'].includes(w.marker.id),markerCost=markerOptional?Number(w.marker.cost)||0:0,markerCore=window.D20X_MARKER;
 if(markerOptional&&(!markerCore||markerCore.available()<markerCost)){toast('Recurso insuficiente para a maldição do marcador.');return;}
 const energyCost=markerEnergy?markerApi.cost():2,energyResource=state.d20xNoSanity===true&&state.autoRules!==false?'PD':'PE';
 if(hasEnergy&&(markerEnergy?markerApi.available()<energyCost:Number(state.peCurrent||0)<energyCost)){toast('Energética exige '+energyCost+' '+energyResource+' disponíveis.');return;}
 function consumeEnergy(){if(!hasEnergy)return;if(markerEnergy){markerApi.spend(energyCost);markerApi.consume();}else state.peCurrent=Math.max(0,Number(state.peCurrent||0)-energyCost);const box=button.closest('.nex-combat-equipped')?.querySelector('[data-nex-energy-active]');if(box)box.checked=false;}
 const pending=state.nexAutoPending,rollId='equipped:'+String(item.id);
 const prepared=nexAutoAttackPreview(rollId,w.skillName,w.effects.melee);
 const pendingMatches=!!prepared&&(prepared.attack>0||prepared.damage>0);
 const pendingSkillMatches=pending?.kind==='skill'&&pending.equipmentEligible===true&&pending.skill===w.skillName&&!pending.replaceWith;
 if(pendingSkillMatches&&pending.name==='Full Metal Jacket'){const offset=d20xJacket(w.skillName,w.conditionRows);if(!offset)return toast('Penalidade encerrada. Cancele a preparação para recuperar os PE.');Object.assign(pending,offset);}
 const pool=w.value+(pendingSkillMatches?Number(pending.extraDice||0):0);
 const rolls=Array.from({length:Math.max(1,Math.min(40,pool<=0?2-pool:pool))},weaponD20);
 if(state.nexAutoChoices?.luckEnabled&&typeof nexPowerAffinity==='function'&&nexPowerAffinity('Afortunado')){const i=rolls.indexOf(1);if(i>=0)rolls[i]=weaponD20();}
 const natural=pool<=0?Math.min(...rolls):Math.max(...rolls);
 const bonusDie=pendingSkillMatches&&Number(pending.bonusDie)>1?weaponDice('1d'+Number(pending.bonusDie)):null;
 const preparedSkill=pendingSkillMatches?Number(pending.bonus||0)+(bonusDie?.total||0):0;
 const arcAttack=Number(power?.arcAttack)||0,arcDamage=Number(power?.arcDamage)||0;
 const preparedAttack=prepared?.attack||0,preparedDamage=prepared?.damage||0;
 const t4AttackRoll=t4AttackBonus();w.bonus+=arcAttack+(t4AttackRoll?.total||0);
 const namedSkillRows=typeof nexSkillNamedModifiers==='function'?nexSkillNamedModifiers(w.skillName,Number(state.skills?.[w.skillName]?.training)||0,false):[];
 const namedSkillDice=typeof nexOfficialExtraSkillRows==='function'?nexOfficialExtraSkillRows(w.skillName):[];
 const namedSkillText=[...namedSkillRows.map(x=>x.name+': '+(x.value>=0?'+':'−')+Math.abs(x.value)),...namedSkillDice.map(x=>x.name+': '+(x.value>=0?'+':'−')+Math.abs(x.value)+'d20')];
 const paranoiaAttack=cfHas('Paranoia Defensiva')&&state.nexAutoSceneUses?.paranoiaSkill&&power?.action!=='hammer';
 if(paranoiaAttack)w.bonus+=5;
 const attack=natural+w.bonus+(hasEnergy?5:0)+preparedAttack+preparedSkill;
 const attackSkill=state.skills?.[w.skillName]||{},attackPoints=[{name:'Treinamento',value:Number(attackSkill.training)||0},{name:'Bônus manual',value:Number(attackSkill.other)||0},{name:'Arma',value:Number(w.d.attackBonus)||0},{name:'Efeito da arma',value:Number(w.effects.attackBonus)||0},...(typeof nexOfficialGrantedSkillRows==='function'?nexOfficialGrantedSkillRows(w.skillName,attackSkill.training):[]),...(typeof nexOfficialSkillRows==='function'?nexOfficialSkillRows(w.skillName):[]),...(w.allyRows||[]),{name:'Equipamentos',value:Number(nexItemBonuses().skills?.[w.skillName])||0},{name:'Homebrew',value:(Number(w.hb?.pericia)||0)+(Number(w.hb?.ataque)||0)},{name:'Energética',value:hasEnergy?5:0},{name:prepared?.p?.name||'Ataque Especial',value:preparedAttack},{name:pending?.name||'Bônus preparado',value:preparedSkill},{name:'Ripostar Ousado',value:power?.action==='riposte'?5:0},{name:'Paranoia Defensiva',value:paranoiaAttack?5:0},{name:'Análise Combativa',value:power?.action==='analysisStrike'?2:0},{name:'Especialista em Matar',value:arcAttack}];
 if(t4AttackRoll)attackPoints.push({name:'Ser Testado · Energia',value:t4AttackRoll.total});
 if(meleePenalty)attackPoints.push({name:'Alvo em combate corpo a corpo',value:meleePenalty});
 const unlistedAttack=attack-natural-attackPoints.reduce((sum,x)=>sum+x.value,0);if(unlistedAttack)attackPoints.push({name:'Outros modificadores',value:unlistedAttack});
 const attackDice=[...namedSkillDice,...(w.conditionRows||[]),{name:pending?.name||'Bônus preparado',value:pendingSkillMatches?Number(pending.extraDice||0):0},{name:'Combate Defensivo',value:-(Number(w.effects.penalty)||0)+(typeof nexB189PairPenalty==='function'?nexB189PairPenalty():0)}];
 const impact=state.nexAutoRoundUses?.b100Impact;
 if(impact?.item===String(item.id)&&nexTrailIs('Especialista','Atirador de Elite',65)){
  if(Number(state.peCurrent)<2+(hasEnergy?(markerEnergy?Math.max(0,energyCost-Number(state.temporaryResources?.pe||0)):energyCost):0)){toast('Recurso insuficiente para resolver o efeito de RPG.');return;}
  const success=natural!==1&&attack>impact.opposed;
  consumeHunter();if(paranoiaAttack)state.nexAutoSceneUses.paranoiaSkill=false;
  state.peCurrent-=2;consumeEnergy();
  delete state.nexAutoRoundUses.b100Impact;if(w.effects.aimed)delete state.nexAutoRoundUses.b100Aim;
  if(pendingMatches)nexAutoAttackCommit(prepared,'attack');
  if(pendingSkillMatches){if(pending.onceScene)state.nexAutoSceneUses={...(state.nexAutoSceneUses||{}),[pending.id]:true};if(pending.onceSession)state.nexAutoSessionUses={...(state.nexAutoSessionUses||{}),[pending.id]:true};state.nexAutoPending=null;}
  if(typeof d20xConsumeCustomInterludeSkills==='function')d20xConsumeCustomInterludeSkills(w.skillName);
  const result=success?'Sucesso':natural===1?'Falha natural':attack===impact.opposed?'Empate · mestre resolve':'Falha';
  const info=rolls.join(', ')+' → '+attack+' · Oposto '+impact.opposed+' · '+result+' · 2 PE · Sem dano';
  weaponStandardCard('Disparo Impactante',[weaponCardRow('Ataque',{values:rolls,chosen:natural,faces:20,total:attack,detail:info},w.skillName,{modifiers:{base:natural,points:attackPoints,dice:attackDice},color:natural===20?'#4ade80':natural===1?'#ff5252':''})],impact.maneuver+' · '+result+' · Oposto '+impact.opposed+' · Sem dano',button,w.effects.aimed?['Disparo Letal: +2 margem (consumido)']:[]);logResult('Disparo Impactante',impact.maneuver,info,attack);if(ammoTracked){if(ammoGun)for(let i=0;i<shots;i++)cfConsumeShot(item.id);else d20xSpendLoose(looseAmmo);}else if(cfHas('Saque Rápido'))cfConsumeShot(item.id);cfConsumeEffect(state,w.skillName);save();queueMicrotask(()=>{if(typeof renderStats==='function')renderStats();if(typeof renderAttacks==='function')renderAttacks();});return;
 }
 const critical=natural!==1&&natural>=w.threshold;
 const rollColor=natural===1?'#ff5252':critical?'#4ade80':'';
 const secondaryExpression=String(w.d.secondary||'').trim().replace(/\s+/g,'');
 const hasSecondary=secondaryExpression!==''&&!/^(?:—|-)$/i.test(secondaryExpression);
 // Crítico multiplica apenas os dados do dano principal, mantendo o secundário independente.
 const damage=weaponDice(w.damageExpression,critical?w.multiplier:1,critical&&!!w.effects.maxCritical);
 if(!damage){toast('Configure um dano principal válido para esta arma no inventário.');return;}
 const rolledMainExpression=combatRolledExpression(damage,critical?w.multiplier:1);
 const secondary=hasSecondary?weaponDice(secondaryExpression,1):null;
 const extra=String(w.extraDamage||'').trim()?weaponDice(w.extraDamage,1):null;
 const laminaPrepared=preparedLaminaRoll(w.effects.laminaBuff);
 const laminaExtra=laminaPrepared||(w.effects.laminaBuff?weaponDice(w.effects.laminaBuff.dice,1):null);
 const curseExtra=String(w.d.criticalExtraDamage||'').trim()?weaponDice(w.d.criticalExtraDamage,critical?w.multiplier:1):null;
 const marked=state.nexAutoChoices?.ppAmmo;
 const ironRoll=marked?.id===String(item.id)&&cfHas('Ferro Maculado')&&/fogo/i.test(w.d.kind)?weaponDice(marked.die==='1d8'?'1d8':'1d6'):null;
 const scarRoll=scarsActive()?weaponDice("1d8"):null;
 const markerDice=w.marker?.extraDamage||w.marker?.criticalExtra,markerDamage=markerDice?weaponDice(markerDice,w.marker.criticalExtra&&critical?w.multiplier:1):null;
 if(w.extraDamage&&!extra){toast('Dano extra do item inválido. Confira a melhoria da munição.');return;}
 if(w.d.criticalExtraDamage&&!curseExtra){toast('Dano de maldição inválido. Confira a configuração do item.');return;}
 if(hasSecondary&&!secondary){toast('Dano secundário inválido. Use, por exemplo, 1d6 ou 2d4+2.');return;}
 if(ironRoll){delete state.nexAutoChoices.ppAmmo;save();queueMicrotask(()=>renderStats());}
 if(laminaPrepared){delete w.effects.laminaBuff.pendingRoll;save();}
 const longAmmo=/longa/i.test(String(w.d.ammo||w.d.ammunition||''));
 const eliteActive=nexTrailIs('Especialista','Atirador de Elite',10),eliteEligible=longAmmo&&/fogo/i.test(String(w.d.kind||''));
 const eliteBonus=eliteActive&&eliteEligible?Math.max(0,Number(state.attributes?.int)||0):0;
 const eliteLabel=eliteActive&&eliteEligible?'Mira de Elite: +'+eliteBonus+' (Intelecto)':'';
 const originBonus=(typeof nexOfficialAttackDamageBonus==='function'?nexOfficialAttackDamageBonus({attackKind:w.effects.melee?'melee':/fogo/i.test(String(w.d.kind||''))?(longAmmo?'longFirearm':'firearm'):''}):0)+(state.origin==='Ex-Militar'&&typeof nex12Orig==='function'?Number(nex12Orig()?.damage)||0:0);
 const arcExercise=arcExerciseReady()?weaponDice('1d8'):null;
 const itemBonus=(Number(w.d.damageBonus)||0)+(Number(w.effects.flatDamage)||0)+(Number(w.hb?.dano)||0)+preparedDamage+arcDamage;
 const arcSneak=cfHas('Assassinato Furtivo')&&w.effects.sneakDice;
 const arcSneakExtra=arcSneak?(state.nexAutoSceneUses?.b189Prepared&&nexTrailIs('Especialista','Infiltrador',65)?2:1):0;
 const sneak=w.effects.sneakDice?weaponDice((w.effects.sneakDice+arcSneakExtra)+'d6',1):null;
  const sneakAbilityName=sneak&&state.nexAutoSceneUses?.b189Prepared&&nexTrailIs('Especialista','Infiltrador',65)?'Ataque Furtivo · Assassinar':'Ataque Furtivo';
 if(sneak){damage.total+=sneak.total;damage.detail+=' + '+sneak.detail;}
 const primaryDamageType=hasEnergy?'Energia':String(w.d.damageType||'Normal'),secondaryDamageType=hasEnergy?'Energia':String(w.d.secondaryType||'Normal');
 const tacticDamage=natural===1?0:cfTacticalValue(state,'damage');
 const t4BloodRoll=t4AttackDamage(w.effects.melee);
 const totalDamage=tacticDamage+(t4BloodRoll?.total||0)+damage.total+(ironRoll?.total||0)+(scarRoll?.total||0)+(secondary?secondary.total:0)+(extra?extra.total:0)+(curseExtra?curseExtra.total:0)+(markerDamage?markerDamage.total:0)+(packRoll?packRoll.total:0)+(laminaExtra?laminaExtra.total:0)+(arcExercise?.total||0)+originBonus+itemBonus;
 if(power?.action!=='hammer'&&typeof window.NEX_TRAIL_LAST_MELEE==='function')window.NEX_TRAIL_LAST_MELEE(w.effects.melee,totalDamage);
 const tfPriority=tfS().tfPriority;
 if(tfHas('Combatente','Incursor',99)&&tfPriority&&tfAlly(tfPriority.id)&&natural!==1&&totalDamage>0){
  tfS().tfLastAttack={id:tfPriority.id,natural,damage:totalDamage};save();
  queueMicrotask(()=>{if(!weaponRollPanel.hidden&&tfS().tfLastAttack){const btn=document.createElement('button');btn.type='button';btn.className='btn sm';btn.dataset.tfConfirmHit='1';btn.textContent='Confirmar acerto em '+tfAlly(tfPriority.id)?.name;weaponRollPanel.append(btn);}});
 }
 if(sneak&&tfHas('Especialista','Infiltrador',65)&&tfS().b189Prepared&&tfS().tfAssassinTarget&&natural!==1&&totalDamage>0)tfR().tfAssassinHit={id:tfS().tfAssassinTarget,damage:totalDamage};
 const attackBonus=w.bonus+(hasEnergy?5:0)+preparedAttack+preparedSkill;
 if(tfHas('Combatente','Aniquilador',40))tfFavoriteResult(w,natural,totalDamage,attack);t4RefensAttack(natural,totalDamage);
 const detailAttack=rolls.join(', ')+' → '+natural+' '+(attackBonus>=0?'+ ':'− ')+Math.abs(attackBonus);
 const passives=passiveDamageRows(w.d,w.effects);
 const improvementBonus=itemBonus-preparedDamage-arcDamage-(w.effects.workWeapon?1:0)-passives.reduce((total,[,v])=>total+v,0);
 const otherOriginBonus=originBonus-eliteBonus;
 const damageDetail=damage.detail+(tacticDamage?' + '+tacticDamage+' ('+cfTacticalRows(state,'damage').map(x=>x.name).join(' + ')+')':'')+passives.map(([name,v])=>' + '+v+' ('+name+')').join('')+(eliteBonus?' + '+eliteBonus+' (Mira de Elite)':'')+(w.effects.workWeapon?' + 1 (Ferramenta de Trabalho)':'')+(otherOriginBonus?' + '+otherOriginBonus+' ('+(state.origin==='Militar'?'Para Bellum':state.origin==='Lutador'?'Mão Pesada':'Origem')+')':'')+(improvementBonus?' + melhoria '+improvementBonus:'')+(preparedDamage?' + '+prepared.p.name+' '+preparedDamage:'');
 const secondaryDetail=secondary?secondary.detail:'';
 if(power?.action!=='hammer')consumeHunter();
 if(paranoiaAttack){state.nexAutoSceneUses.paranoiaSkill=false;save();queueMicrotask(()=>renderStats());}
 if(packRoll){rainSpend(w.ammo,packCount);if(packInput)packInput.value='0';}
 if(pendingMatches)nexAutoAttackCommit(prepared,'both');
 if(pendingSkillMatches){
  if(pending.id==='anteciparVitalidade')state.nexAutoChoices={...(state.nexAutoChoices||{}),vitalityCharges:Number(state.nexAutoChoices?.vitalityCharges||0)+1};
  if(pending.onceScene)state.nexAutoSceneUses={...(state.nexAutoSceneUses||{}),[pending.id]:true};
  if(pending.onceSession)state.nexAutoSessionUses={...(state.nexAutoSessionUses||{}),[pending.id]:true};
  state.nexAutoPending=null;
 }
 if(w.effects.aimed||w.effects.favoriteChoice||w.effects.sneak||w.effects.intuitive){
  const r={...(state.nexAutoRoundUses||{})};
  if(w.effects.aimed)delete r.b100Aim;
  if(w.effects.favoriteChoice)delete r.b100FavoriteOptions;
  if(w.effects.sneak){delete r.arcFurtivo;delete r.b100Sneak;r['b100:Ataque Furtivo']=true;if(state.nexAutoSceneUses?.b189Prepared){state.nexAutoSceneUses={...state.nexAutoSceneUses,b189Prepared:false};}}
  if(w.effects.intuitive)delete r['b189:Tiro Intuitivo'];
  state.nexAutoRoundUses=r;
 }
 if(laminaPrepared||packRoll||pendingMatches||pendingSkillMatches||w.effects.aimed||w.effects.favoriteChoice||w.effects.sneak||w.effects.intuitive){save();queueMicrotask(()=>{if(typeof renderStats==='function')renderStats();if(packRoll&&typeof renderInventory==='function')renderInventory();if(typeof renderAttacks==='function')renderAttacks();});}
 if(hasEnergy){consumeEnergy();}
 if(markerOptional)markerCore.spend(markerCost);
 if(w.marker){markerCore?.attack?.(item.id,{prepared:markerOptional||markerEnergy,natural,critical,attack});}
 if(hasEnergy||w.marker){save();if(typeof renderStats==='function')renderStats();queueMicrotask(()=>renderAttacks());}
 const damagePoints=[...(tacticDamage?cfTacticalRows(state,'damage'):[]),{name:'Bônus da fórmula',value:weaponFlat(damage)},...passives.map(([name,value])=>({name,value})),{name:'Mira de Elite',value:eliteBonus},{name:'Ferramenta de Trabalho',value:w.effects.workWeapon?1:0},{name:state.origin==='Militar'?'Para Bellum':state.origin==='Lutador'?'Mão Pesada':state.origin,value:otherOriginBonus},{name:'Outros modificadores',value:improvementBonus},{name:prepared?.p?.name||'Ataque Especial',value:preparedDamage},{name:'Especialista em Matar',value:arcDamage}];
 const additionalDamageRows=[[t4BloodRoll,'Monstruoso · Sangue'],[arcExercise,'Treinamento Militarizado'],[secondary,'Dano secundário'],[extra,'Adicional'],[curseExtra,'Maldição'],[ironRoll,'Ferro Maculado'],[scarRoll,'Cicatrizes Expostas'],[markerDamage,w.marker?.name],[laminaExtra,'Amaldiçoar Arma'],[packRoll,'Chuva de Balas'],[sneak,sneakAbilityName]];
 const damageMods=[...damagePoints.map(x=>({...x,name:'Dano · '+x.name})),...additionalDamageRows.filter(([r])=>r&&weaponFlat(r)).map(([r,name])=>({name:name+' · Bônus da fórmula',value:weaponFlat(r)}))];
 const damageDice=[],damageFaces=w.damageExpression.match(/^\d*d(\d+)/i)?.[1],unit=damageFaces?'d'+damageFaces:'';
 if(unit){
  let remaining=Math.max(0,Number(w.effects.extraDice)||0);
  const add=(name,active)=>{if(active&&remaining>0){damageDice.push({name:'Dano · '+name,value:1,unit});remaining--;}};
   add('Golpe Pesado',w.effects.melee&&nexHasSheetPower('Golpe Pesado')&&!isUnarmedDamage(item,w.d));
  add('Especialista em Armas Improvisadas',nexHasSheetPower('Especialista em Armas Improvisadas')&&/improvisad/i.test(String(w.d.kind||'')+' '+String(w.d.name||item.name||'')));
  add('Aniquilador',nexTrailIs('Combatente','Aniquilador',99)&&String(state.nexAutoChoices?.favoriteItem)===String(item.id));
  if(remaining)damageDice.push({name:'Dano · Outros dados adicionais',value:remaining,unit});
  if(Number(w.d.extraDamageDice)>0)damageDice.push({name:'Dano · Arma',value:Number(w.d.extraDamageDice),unit});
  if(power?.action==='break')damageDice.push({name:'Dano · Golpe Demolidor',value:2,unit});
 }
 const weaponModifiers=weaponBonusRows([...(power?.action==='hammer'?[]:attackPoints.map(x=>({...x,name:'Ataque · '+x.name}))),...damageMods],[...(power?.action==='hammer'?[]:attackDice.map(x=>({...x,name:'Ataque · '+x.name}))),...damageDice]);
 const showDice=typeof d20xDiceVisualEnabled==='function'&&d20xDiceVisualEnabled();
 function resultRow(label,subtitle,g,value){
  if(!g)return '';
  const dice=showDice&&g.values?.length?d20xGraphicRollDice(g.values,g.chosen,g.faces):safe(g.values?.join(' · ')||'');
  return '<div class="weapon-line"><div><b>'+safe(label)+'</b><small>'+safe(subtitle)+'</small></div><div>'+dice+'</div><strong>'+safe(value)+'</strong></div>';
 }
 weaponRollPanel.innerHTML='<div class="nex-weapon-roll-head"><strong>'+safe(w.d.name||item.name)+'</strong><button type="button" data-close-weapon-popup aria-label="Fechar resultado">×</button></div>'+
 '<div class="weapon-results"><div class="nex-weapon-roll-stats">'+
 '<div class="nex-weapon-roll-column"><div class="nex-weapon-roll-value" style="'+(rollColor?'color:'+rollColor:'')+'">'+safe(attack)+'</div><div class="nex-weapon-roll-label">Ataque</div></div>'+
 '<div class="nex-weapon-roll-column"><div class="nex-weapon-roll-value">'+safe(totalDamage)+'</div><div class="nex-weapon-roll-label">Dano total</div></div></div>'+
 '<div class="nex-weapon-roll-detail">'+
 (power?'<div>'+safe(power.name)+''+'</div>':'')+
 (natural===1?'<div style="font-weight:800">FALHA NATURAL · 1</div>':critical?'<div style="font-weight:800">'+(natural===20?'20 NATURAL · ':'')+'CRÍTICO ×'+safe(w.multiplier)+'</div>':'')+
 (hasEnergy?'<div>Energética'+(markerEnergy?' · Marcador paranormal':'')+': '+(energyCost?'−'+safe(energyCost)+' '+safe(energyResource)+' · ':'')+'dano Energia · ignora RD</div>':'')+
 (w.effects.aimed?'<div>Disparo Letal: +2 margem de ameaça</div>':'')+
 (critical&&w.effects.maxCritical?'<div>Atirar para Matar: dados principais maximizados</div>':'')+
 (w.effects.ignoreRD?'<div>Modificador de RD do RPG: '+safe(w.effects.ignoreRD)+'</div>':'')+
 (w.effects.wide?'<div>Efeito adicional registrado para resolução pelo mestre.</div>':'')+
 (w.marker&&['antielemento','consumidora','sanguinaria','erosiva'].includes(w.marker.id)&&natural!==1&&(w.marker.id==='consumidora'||w.marker.id==='sanguinaria'||markerOptional)?'<div>Marcador · '+safe(w.marker.name)+': confirme o acerto na aba Habilidades.</div>':'')+
 '</div>'+
 resultRow(w.skillName,rolls.length+'d20 ('+(pool<=0?'menor':'maior')+')',{values:rolls,chosen:natural,faces:20},natural)+
 resultRow('Dado de bônus','Incluído no ataque',bonusDie,bonusDie?.total)+resultRow('Ser Testado · Energia','Bônus de ataque',t4AttackRoll,t4AttackRoll?.total)+resultRow('Monstruoso · Sangue','Dano adicional',t4BloodRoll,t4BloodRoll?.total)+
 resultRow('Dano principal',primaryDamageType+' · '+rolledMainExpression,damage,damage.total-(sneak?.total||0)-weaponFlat(damage))+
 resultRow('Secundário',secondaryDamageType+' · '+(secondary?.expression||''),secondary,secondary?secondary.total-weaponFlat(secondary):undefined)+
 resultRow('Adicional',extra?.expression,extra,extra?extra.total-weaponFlat(extra):undefined)+
 resultRow('Maldição',combatRolledExpression(curseExtra,critical?w.multiplier:1),curseExtra,curseExtra?curseExtra.total-weaponFlat(curseExtra):undefined)+
 (ironRoll?resultRow('Ferro Maculado','Sangue · '+ironRoll.expression,ironRoll,ironRoll.total-weaponFlat(ironRoll)):'')+
 (scarRoll?resultRow('Cicatrizes Expostas','1d8 · mesmo tipo',scarRoll,scarRoll.total-weaponFlat(scarRoll)):'')+
 (markerDamage?resultRow(w.marker.name,(w.marker.id==='lancinante'?'Sangue':'Morte')+' · '+markerDamage.expression,markerDamage,markerDamage.total-weaponFlat(markerDamage)):'')+
 (laminaExtra?resultRow('Amaldiçoar Arma',w.effects.laminaBuff.element,laminaExtra,laminaExtra.total-weaponFlat(laminaExtra)):'')+
 resultRow(sneakAbilityName,'Dano adicional',sneak,sneak?sneak.total-weaponFlat(sneak):undefined)+
 resultRow('Treinamento Militarizado','1d8 · dano extra',arcExercise,arcExercise?.total)+
 resultRow('Chuva de Balas',packCount+' pct. · '+packRoll?.expression,packRoll,packRoll?packRoll.total-weaponFlat(packRoll):undefined)+
 weaponModifiers+
 '<details><summary>Detalhes da rolagem</summary><div>'+safe(w.skillName)+': '+safe(detailAttack)+'</div>'+
 (sneak?'<div>'+safe(sneakAbilityName)+': '+safe(sneak.detail)+'</div>':'')+
 (packRoll?'<div>Chuva de Balas: '+safe(packRoll.detail)+' · '+safe(packRoll.total)+'</div>':'')+
 '<div>Dano principal · '+safe(primaryDamageType)+' ('+safe(rolledMainExpression)+'): '+safe(damageDetail)+' = '+safe(damage.total+originBonus+itemBonus+tacticDamage)+(critical?' · '+safe(w.multiplier)+'× dados':'')+'</div>'+
 (extra?'<div>Dano adicional ('+safe(extra.expression)+'): '+safe(extra.detail)+' = '+safe(extra.total)+'</div>':'')+
 (laminaExtra?'<div>Amaldiçoar Arma · '+safe(w.effects.laminaBuff.element)+': '+safe(laminaExtra.expression)+' · '+safe(laminaExtra.detail)+' = '+safe(laminaExtra.total)+'</div>':'')+
 (curseExtra?'<div>Dano de maldição ('+safe(curseExtra.expression)+'): '+safe(curseExtra.detail)+' = '+safe(curseExtra.total)+(critical?' · crítico':'')+'</div>':'')+
 (ironRoll?'<div>Ferro Maculado · '+ironRoll.expression+' = '+ironRoll.total+'</div>':'')+
 (scarRoll?'<div>Cicatrizes Expostas · 1d8 = '+scarRoll.total+'</div>':'')+
 (markerDamage?'<div>Marcador · '+safe(w.marker.name)+' ('+(w.marker.id==='lancinante'?'Sangue':'Morte')+'): '+safe(markerDamage.detail)+' = '+safe(markerDamage.total)+'</div>':'')+
 (secondary?'<div>Dano secundário '+safe(secondaryDamageType)+' ('+safe(secondary.expression)+'): '+safe(secondaryDetail)+' = '+safe(secondary.total)+'</div>':'')+
 '</details></div>';
 weaponRollPanel.hidden=false;
 weaponRollPanel.style.removeProperty('border-color');
 weaponRollPanel.scrollTop=0;
 weaponRollPanel.querySelector('details').addEventListener('toggle',()=>positionWeaponRoll(button));
 positionWeaponRoll(button);
 if(power?.action!=='hammer'&&typeof logResult==='function'){
  logResult(w.d.name+' — ataque','d20 ('+w.skillName+')',detailAttack+(namedSkillText.length?' · '+namedSkillText.join(' · '):'')+(pendingSkillMatches?' · '+pending.name+': '+preparedSkill+(pending.extraDice?' · +'+pending.extraDice+'d20':''):'')+(preparedAttack?' · '+prepared.p.name+' +'+preparedAttack:'')+(w.effects.aimed?' · Disparo Letal: +2 margem de ameaça':''),attack);
  logResult(w.d.name+' — dano principal ('+primaryDamageType+')',rolledMainExpression,damageDetail+(eliteLabel?' · '+eliteLabel:'')+(critical&&w.effects.maxCritical?' · Atirar para Matar: dados principais maximizados':''),damage.total+originBonus+itemBonus+tacticDamage);
  if(secondary)logResult(w.d.name+' — dano secundário ('+secondaryDamageType+')',secondary.expression,secondaryDetail,secondary.total);
  if(sneak)logResult(sneakAbilityName,sneak.expression,sneak.detail,sneak.total);
   if(packRoll)logResult('Chuva de Balas',packRoll.expression,packRoll.detail,packRoll.total);
  if(markerDamage)logResult(w.d.name+' — '+w.marker.name,markerDamage.expression,markerDamage.detail,markerDamage.total);
  if(t4AttackRoll)logResult('Ser Testado · Energia',t4AttackRoll.expression,t4AttackRoll.detail,t4AttackRoll.total);
  if(t4BloodRoll)logResult('Monstruoso · Sangue',t4BloodRoll.expression,t4BloodRoll.detail,t4BloodRoll.total);
  if(t4BloodRoll||ironRoll||scarRoll||secondary||extra||curseExtra||markerDamage||packRoll||laminaExtra)logResult(w.d.name+' — dano total',[rolledMainExpression,t4BloodRoll?.expression,secondary?.expression,extra?.expression,curseExtra?.expression,markerDamage?.expression,ironRoll?.expression,scarRoll?.expression,packRoll?.expression,laminaExtra?.expression].filter(Boolean).join(' + '),[damageDetail,t4BloodRoll?.detail,secondaryDetail,extra?.detail,curseExtra?.detail,markerDamage?.detail,ironRoll?.detail,scarRoll?.detail,packRoll?.detail,laminaExtra?.detail].filter(Boolean).join(' + '),totalDamage);
  if(extra)logResult(w.d.name+' — dano adicional',extra.expression,extra.detail,extra.total);
  if(laminaExtra)logResult(w.d.name+' — Amaldiçoar Arma ('+w.effects.laminaBuff.element+')',laminaExtra.expression,laminaExtra.detail,laminaExtra.total);
  if(curseExtra)logResult(w.d.name+' — dano de maldição',curseExtra.expression,curseExtra.detail,curseExtra.total);
 }
 if(arcExercise){arcConsumeExercise();logResult('Treinamento Militarizado',arcExercise.expression,arcExercise.detail,arcExercise.total);save();queueMicrotask(()=>{renderStats();window.d20xGradRest?.();});}
 if(cfHas('Golpes de Arena')&&w.effects.melee&&power?.action!=='hammer'){
  (state.nexAutoRoundUses??={}).arcLastMelee={name:w.d.name||item.name,natural,attack,target:power?.arcTarget||'',used:false};save();queueMicrotask(()=>renderStats());
 }
 if(arcSneak&&sneak&&natural!==1){
  const panel=weaponRollPanel,body=panel.querySelector('.weapon-results'),row=[...body.querySelectorAll('.weapon-line')].find(x=>x.querySelector('b')?.textContent===sneakAbilityName);
  const upgrade=document.createElement('button');upgrade.type='button';upgrade.className='btn primary sm';upgrade.textContent='Confirmar acerto · dados furtivos d8 · '+cfCost(2)+' '+cfUnit();
  upgrade.dataset.arcSneakUpgrade='1';body.append(upgrade);
  upgrade.addEventListener('click',()=>{if(!cfHas('Assassinato Furtivo')||upgrade.disabled)return;
   const cost=cfCost(2);if(cfAvailable()<cost)return toast(cfUnit()+' insuficientes.');
   const temp=Math.min(Number(state.temporaryResources?.pe||0),cost);if(temp)state.temporaryResources.pe-=temp;state.peCurrent-=cost-temp;
   const revised=weaponDice((w.effects.sneakDice+arcSneakExtra)+'d8'),total=totalDamage-sneak.total+revised.total;
   const value=body.querySelector('.nex-weapon-roll-column:nth-child(2) .nex-weapon-roll-value');if(value)value.textContent=total;
   if(row){const sub=row.querySelector('small');if(sub)sub.textContent=revised.expression;const faces=row.children[1];if(faces)faces.innerHTML=showDice?d20xGraphicRollDice(revised.values,revised.chosen,revised.faces):safe(revised.values.join(' · '));const strong=row.querySelector('strong');if(strong)strong.textContent=revised.total;}
   upgrade.disabled=true;upgrade.textContent='Assassinato Furtivo · '+revised.expression+' · dano total '+total;
   const details=body.querySelector('details');if(details){const corrected=document.createElement('div');corrected.textContent='Assassinato Furtivo: '+revised.expression+' '+revised.detail+' · dano total corrigido '+total;details.append(corrected);}
   logResult('Assassinato Furtivo',revised.expression,'Substituição do dano furtivo · '+revised.detail+' · dano total corrigido',total);save();renderStats();positionWeaponRoll(button);
  });
 }
 if(nexHasSheetPower('Segurar o Gatilho')&&power?.action!=='hammer'){
  const round=state.nexAutoRoundUses??={};round.cfAttackCount=Math.max(0,Number(round.cfAttackCount)||0)+1;
  if(!power&&/fogo/i.test(String(w.d.kind||''))&&!w.effects.melee)round.cfLastFirearm={id:String(item.id),name:w.d.name||item.name,natural,attack,count:round.cfAttackCount};
  else delete round.cfLastFirearm;
  if(round.cfChain&&!['begin','repeat'].includes(power?.action))round.cfChain={...round.cfChain,ended:true,reason:'Outro ataque realizado.'};
  save();queueMicrotask(()=>renderStats());
 }
 let spentShot=false;if(ammoTracked){if(ammoGun){for(let i=0;i<shots;i++)spentShot=cfConsumeShot(item.id)||spentShot;}else spentShot=d20xSpendLoose(looseAmmo);}else spentShot=cfHas('Saque Rápido')&&!w.effects.melee&&cfConsumeShot(item.id);
 const usedEffect=cfConsumeEffect(state,w.skillName);
 const usedTactics=tacticDamage?cfTakeTactical(state,'damage'):0;
 if(spentShot||usedEffect||usedTactics){save();queueMicrotask(()=>{renderStats();renderAttacks();});}
 return {name:w.d.name||item.name,natural,attack,critical,multiplier:w.multiplier,damageExpr:damage.expression,total:totalDamage,body:weaponRollPanel.querySelector('.weapon-results')};
}
weaponRollPanel.addEventListener('click',e=>{
 if(e.target.closest('[data-close-weapon-popup]'))hideWeaponRoll();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideWeaponRoll()});

modal.addEventListener('click',event=>{
 if(event.target===modal||event.target.closest('.nex-editor-close,.nex-editor-cancel')){close();return;}
 const addMod=event.target.closest('[data-nex-add-modifier]');
 if(addMod){
  const id=by('nexEditorModifierChoice')?.value,existing=readEditorJson('modifiers');
  if(id&&!existing.includes(id)&&window.NEX_ITEM_MODS?.options(currentEditorItem()).improvements.some(x=>x.id===id)){by('nexEditorModifierChoice').value='';writeEditorJson('modifiers',[...existing,id]);}
  return;
 }
 const removeMod=event.target.closest('[data-nex-remove-modifier]');
 if(removeMod){writeEditorJson('modifiers',readEditorJson('modifiers').filter(x=>x!==removeMod.dataset.nexRemoveModifier));return;}
 const customAdd=event.target.closest('[data-nex-add-custom-improvement]');
 if(customAdd){
  const name=by('nexEditorCustomImprovementName')?.value.trim();
  if(!name)return;
  const current=readEditorJson('customImprovements');
  if(current.some(x=>norm(x)===norm(name))){toast('Melhoria já adicionada.');return;}
  writeEditorJson('customImprovements',[...current,name.slice(0,80)]);
  by('nexEditorCustomImprovementName').value='';
  return;
 }
 const customRemove=event.target.closest('[data-nex-remove-custom-improvement]');
 if(customRemove){
  writeEditorJson('customImprovements',readEditorJson('customImprovements').filter((_,i)=>i!==Number(customRemove.dataset.nexRemoveCustomImprovement)));
  return;
 }
 const addCurse=event.target.closest('[data-nex-add-curse]');
 if(addCurse){
  const id=by('nexEditorCurseChoice')?.value,rules=window.NEX_ITEM_MODS;
  const selected=rules?.options(currentEditorItem()).curses.find(x=>x.id===id);
  const existing=readEditorJson('curses');
  if(!selected){toast('Não existe maldição compatível com este item.');return;}
  if(existing.some(x=>x.id===selected.id)){toast('Maldição já aplicada.');return;}
  if(existing.some(x=>rules.oppressive(x.element,selected.element))){toast('Elementos opressores não podem coexistir no mesmo item.');return;}
  by('nexEditorCurseChoice').value='';
  writeEditorJson('curses',[...existing,{id:selected.id,name:selected.name,element:selected.element}]);
  return;
 }
 const removeCurse=event.target.closest('[data-nex-remove-curse]');
 if(removeCurse){writeEditorJson('curses',readEditorJson('curses').filter((_,i)=>i!==Number(removeCurse.dataset.nexRemoveCurse)));return;}

});
// Ataques antigos criados manualmente com o mesmo nome acompanham a arma equipada.
// Vinculação por ID evita misturar duas armas diferentes com nomes iguais.
function syncAttackFromWeapon(item,previousName){
 const d=detail(item),allWeapons=(state.items||[]).filter(x=>detail(x).category==='Arma');
 const uniqueName=allWeapons.filter(x=>String(x.id)===String(item.id)||norm(x.name)===norm(previousName||item.name)).length===1;
 for(const attack of (state.attacks||[])){
  const linked=String(attack.linkedItemId||'')===String(item.id);
  const sameName=uniqueName&&!attack.linkedItemId&&norm(attack.name)===norm(previousName||item.name);
  if(!linked&&!sameName)continue;
  attack.linkedItemId=String(item.id);
  attack.name=d.name;
  attack.damage=String(d.damage||'');
  attack.secondary=String(d.secondary||'').trim()==='—'?'':String(d.secondary||'');
  attack.secondaryType=d.secondaryType||'Normal';
  attack.critical=String(d.critical||'20');
  attack.multiplier=String(d.multiplier||'2');
  attack.damageType=String(d.damageType||'');
  attack.range=String(d.range||'');
 }
}
// Ao renderizar o Combate, valores ligados ao inventário sempre prevalecem.
function refreshLinkedAttacks(){
 for(const attack of (state.attacks||[])){
  if(!attack.linkedItemId)continue;
  const item=find(attack.linkedItemId);
  if(item&&detail(item).category==='Arma')syncAttackFromWeapon(item,item.name);
 }
}
by('nexEditorForm').addEventListener('change',event=>{
 if(event.target.matches('[data-edit="category"]')){
  const area=by('nexEditorFields'),values=Object.fromEntries([...area.querySelectorAll('[data-edit]')].map(el=>[el.dataset.edit,el.value]));
  const weaponFields=!!area.querySelector('[data-edit="damage"]');
  if((values.category==='Arma')!==weaponFields){
   const draft={...detail(find(current)),...values,modifiers:readEditorJson('modifiers'),customImprovements:readEditorJson('customImprovements'),curses:readEditorJson('curses')};
   if(values.category==='Arma'){
    for(const key of ['damage','proficiency','kind','wield','damageType','range'])if(!draft[key]||/^(?:—|-|não informado|equipamento|livro básico)$/i.test(draft[key]))draft[key]='';
   }
   area.innerHTML=editorFields(draft,true);
  }
 }
 if(event.target.matches('[data-edit="baseTier"],[data-edit="category"],[data-edit="kind"],[data-edit="spaces"],#nexEditorModifierChoice,#nexEditorCurseChoice'))showModifierChoices();
});
by('nexEditorForm').addEventListener('submit',event=>{
 event.preventDefault();const item=find(current);if(!item)return;
 const values=Object.fromEntries([...by('nexEditorFields').querySelectorAll('[data-edit]')].map(el=>[el.dataset.edit,el.value]));
 if(!values.name?.trim()){toast('Informe o nome do item.');return}
 if(!cats.includes(values.category)){toast('Categoria inválida.');return}
 if(values.image&&!/^https:\/\//i.test(values.image)){toast('A imagem precisa de um endereço HTTPS.');return}
 const previousName=item.name;
 const d={...detail(item),...values};
 d.name=String(d.name).trim().slice(0,100);
 d.quantity=stock(d);
 d.spaces=baseSpaces(d.spaces);
 const rules=window.NEX_ITEM_MODS;
 if(rules){
  try{d.modifiers=JSON.parse(values.modifiers||'[]');d.customImprovements=JSON.parse(values.customImprovements||'[]');d.curses=JSON.parse(values.curses||'[]');}catch{toast('Falha ao ler melhorias e maldições.');return;}
  const calc=rules.calculate({...d,baseTier:values.baseTier||d.baseTier||'0'});
  if(calc.invalidCurses.length||calc.invalidModifiers.length||calc.conflicting){toast('Remova melhorias ou maldições incompatíveis com o tipo deste item.');return;}
  if(calc.overLimit){toast('Melhorias e maldições ultrapassam a categoria IV.');return;}
  d.baseTier=calc.baseTier;d.tier=calc.effectiveTier;
  d.modifiers=calc.modifiers;d.customImprovements=calc.customImprovements;d.curses=calc.curses;
  d.effectiveSpaces=calc.effectiveSpaces;
 }
 if(d.category==='Arma' && (!String(d.damage||'').trim() || /^(?:—|-|não informado)$/i.test(String(d.damage).trim()) || !String(d.critical||'').trim() || !String(d.multiplier||'').trim())){toast('Preencha dano, crítico e multiplicador.');return;}
 if(d.category==='Arma'){
  const crit=weaponCriticalSettings(d);
  if(!/^(?:[1-9]|1\d|20)(?:\s*[-–]\s*20)?$/.test(String(d.critical).trim())||crit.threshold<1||crit.threshold>20){toast('Crítico inválido. Use 18, 19 ou 20 (ou 18-20).');return;}
  if(!/^[x×]?\s*\d+$/i.test(String(d.multiplier).trim())||crit.multiplier<1||crit.multiplier>10){toast('Multiplicador inválido. Use 2, 3, x3 etc. (até x10).');return;}
  d.critical=String(crit.threshold);
  d.multiplier=String(crit.multiplier);
 }
 const ritualApi=window.D20XContainedRitual;
 if(ritualApi&&Object.prototype.hasOwnProperty.call(values,'containedRitualKey')&&!d.d20xSeal){const eligible=d.category==='Item Amaldiçoado'||d.curses?.length;d.containedRitual=eligible?ritualApi.get(values.containedRitualKey,detail(item).containedRitual):null;}
 delete d.containedRitualKey;
 if(d.category!=='Arma'||!compatibleAmmo(d,find(d.ammoItemId)))d.ammoItemId='';
 if(!window.NEX_CARRY?.canUpdate(item,d.effectiveSpaces??d.spaces,d.quantity,window.NEX_CARRY.tier({...item,category:d.category,nexInfo:{tier:d.tier}}),d.name)){toast('Limite de carga ou de itens dessa categoria atingido.');return;}
 d.description=String(d.description||'').slice(0,2500);
 d.upgrades=String(d.upgrades||'').slice(0,2500);
 d.attackBonus=d.baseAttackBonus??0;
 d.damageBonus=d.baseDamageBonus??0;
 // O campo de imagem foi retirado do editor, preservando imagens eventualmente já salvas.
 d.image=detail(item).image;
 item.name=d.name;item.category=d.category;item.quantity=d.quantity;item.spaces=d.effectiveSpaces??d.spaces;item.nexInfo=d;
 if(!d.quantity||(!combatConsumable(item)&&!isCrowbar(item)&&!isSoqueira(item)&&d.category!=='Arma'&&d.category!=='Proteção'&&rules?.typeOf(d)!=='accessory'))item.equipped=false;
 if(d.category!=='Munição'||!d.quantity)clearAmmoLink(item.id);
 window.D20X_MARKER?.refreshEquipment?.();
 item.description=d.description;
 item.detail=[d.description,d.category==='Arma'?'Dano: '+d.damage:'',d.category==='Arma'&&d.secondary&&d.secondary!=='—'?'Dano secundário: '+d.secondary:'',d.category==='Arma'&&d.secondary&&d.secondary!=='—'?'Tipo do dano secundário: '+(d.secondaryType||'Normal'):'',d.category==='Arma'?'Crítico: '+d.critical+' ×'+d.multiplier:'',d.category==='Arma'?'Tipo: '+d.damageType:'','Categoria: '+d.tier].filter(Boolean).join(' · ').slice(0,2500);
 if(d.category==='Arma')syncAttackFromWeapon(item,previousName);
 save();
 close();renderInventory();refreshLinkedAttacks();renderAttacks();if(typeof renderStats==='function')renderStats();
 toast('Item atualizado no inventário e no combate.');
});
document.addEventListener('keydown',event=>{if(!modal.hidden&&event.key==='Escape'){event.preventDefault();close();}});
renderInventory();
renderAttacks();
// Combatente: controls for learned powers. Keep the native catalog, grants,
// skill training, scene resets and inventory records as the source of truth.
const cfSelections=new WeakMap();
const fighterList=by('n16AbilityList');
const fighterStyle=document.createElement('style');
fighterStyle.textContent=`
#n16AbilityList .cf-tools [hidden],#n16AbilityList .cf-tools .cf-pair:not(:has(button:not([hidden]))):has(button[hidden]){display:none!important}
#sheetScreen #n16AbilityList .d20x-simple-power button[hidden],
#sheetScreen #n16AbilityList .d20x-simple-power .d20x-fixed-skill,
#sheetScreen #n16AbilityList .d20x-simple-power .cf-fixed-choice select,
#sheetScreen #n16AbilityList .d20x-simple-power:not(.d20x-expanded-tools) .d20x-secondary-action,
#sheetScreen #n16AbilityList .d20x-simple-power:not(.d20x-expanded-tools) .cf-pair:has(.d20x-secondary-action):not(:has(button:not(.d20x-secondary-action),input,select)){display:none!important}
#sheetScreen #n16AbilityList .d20x-simple-power .cf-tools{gap:6px;margin:6px 0 2px}
#sheetScreen #n16AbilityList .d20x-simple-power .cf-tools button{min-height:32px;width:fit-content;max-width:100%;text-align:left}
#sheetScreen #n16AbilityList .d20x-simple-power .cf-tools strong{color:#9ddab1;font-weight:600}
#sheetScreen #n16AbilityList .d20x-simple-power .d20x-more-tools{display:block;background:transparent;border:none;color:#ff8592;font-size:12px;font-weight:600;cursor:pointer;padding:6px 0}
#sheetScreen #n16AbilityList .d20x-simple-power .origin-buttons{display:flex;flex-wrap:wrap}
#sheetScreen #n16AbilityList .d20x-simple-power .origin-buttons button{width:auto}
#n16AbilityList .cf-tools{display:grid;gap:8px;margin:10px 0 4px;min-width:0;font-size:12px}
#n16AbilityList .cf-tools small{font-size:12px;line-height:1.5;color:#d2cbd0}
#n16AbilityList .cf-tools strong{font-size:12px;color:#ffabb4}
#n16AbilityList .cf-tools label{display:grid;gap:4px;font-weight:600;font-size:12px;color:#ede7ea;min-width:0}
#n16AbilityList .cf-tools :is(select,input){width:100%;max-width:100%;min-width:0;background:#151417;color:white;border:1px solid #53474b;border-radius:5px;padding:7px;height:34px;font-size:12px}
#n16AbilityList .cf-tools button{background:#a92837;color:white;border:0;border-radius:5px;min-height:33px;height:auto;white-space:normal;padding:7px 9px;font-size:12px;font-weight:700;cursor:pointer;width:100%}
#n16AbilityList .cf-tools button.cf-alt{background:#302b31}
#n16AbilityList .cf-tools button:disabled{opacity:.58;cursor:default}
#n16AbilityList .cf-tools .cf-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(128px,100%),1fr));gap:7px}
#n16AbilityList .origin-actions{min-width:0;gap:8px!important}
#sheetScreen #n16AbilityList .nex-auto-effect.origin-skill{display:grid!important;grid-template-columns:minmax(0,1fr)!important}
#sheetScreen #n16AbilityList .origin-skill .actions{display:block!important;width:100%!important}
#n16AbilityList .origin-actions :is(input,select){max-width:100%;min-width:0}
#n16AbilityList .origin-actions .origin-buttons{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;width:100%;grid-column:1/-1}
#n16AbilityList .origin-actions .origin-buttons button{height:auto!important;min-height:34px;white-space:normal!important;padding:7px 10px!important;font:700 12px Arial;color:white!important;background:#a92837!important;border:0!important;border-radius:5px;cursor:pointer;width:100%}
#n16AbilityList .origin-actions .origin-buttons button.origin-prepare{background:#302b31!important}
#n16AbilityList .origin-actions .origin-buttons button:disabled{opacity:.55}
#nexWeaponRollPopup .cf-hit{padding:8px 0;border-top:1px solid #433940}
#nexWeaponRollPopup .cf-hit h4{margin:0 0 5px;font-size:13px;color:#ffadb5}
`;
document.head.append(fighterStyle);
const cfPowers=new Set(["Armamento Pesado", "Artista Marcial", "Ataque de Oportunidade", "Combater com Duas Armas", "Combate Defensivo", "Golpe Demolidor", "Golpe Pesado", "Incansável", "Presteza Atlética", "Proteção Pesada", "Reflexos Defensivos", "Saque Rápido", "Segurar o Gatilho", "Sentido Tático", "Tanque de Guerra", "Tiro Certeiro", "Tiro de Cobertura", "Transcender", "Treinamento em Perícia", "Apego Angustiado", "Caminho para Forca", "Ciente das Cicatrizes", "Correria Desesperada", "Engolir o Choro", "Instinto de Fuga", "Mochileiro", "Paranoia Defensiva", "Sacrificar os Joelhos", "Sem Tempo, Irmão", "Valentão", "Marteladas", "Guardião da Tropa", "Vitalidade Sofrida", "Chuva de Balas", "Combatente Esforçado", "Aura de Confiança", "Fôlego de Emergência", "Parede de Carne", "Análise Combativa", "Especialista em Proteção Leve", "Municiador Ambulante", "Ripostar Ousado", "Tiro Intuitivo", "Tática de Abordagem", "Predador Perfeito", "Golpes de Arena", "Treinamento Militarizado"]);
const cfCost=n=>n>0?d20xConditionCost(n):0;
const cfUnit=()=>state.d20xNoSanity&&state.autoRules!==false?'PD':'PE';
const cfAvailable=()=>Number(state.peCurrent||0)+Number(state.temporaryResources?.pe||0);
const cfHas=n=>nexHasSheetPower(n);
const arcBaseRitualDT=nexEnhancedRitualDT;
const arcLiturgias=()=>state.nexAutoInterludeUses?.arcLiturgias||[];
nexEnhancedRitualDT=function(ritual){return arcBaseRitualDT(ritual)+(cfHas('Liturgia de Fortalecimento Ritualístico')&&ritual?.id&&arcLiturgias().includes(String(ritual.id))?2:0);};
const arcPrep=()=>state.nexAutoMissionUses??={};
const arcExerciseReady=()=>cfHas('Treinamento Militarizado')&&Number(arcPrep().d20xExercise)>0&&arcPrep().d20xExerciseArmed===true;
function arcConsumeExercise(){const p=arcPrep();p.d20xExercise=Math.max(0,Number(p.d20xExercise||0)-1);p.d20xExerciseArmed=false;}
function arcAction(label,kind='other',extra={}){const r=state.d20xInterlude??={actions:[],quality:'1'};(r.actions??=[]).push({kind,label,...extra});}
const arcTier=value=>({'0':0,'I':1,'II':2,'III':3,'IV':4,'1':1,'2':2,'3':3,'4':4})[String(value??'').trim().toUpperCase()];
const arcOperational=()=> (window.NEX_ITEM_CATALOG?.items||[]).filter(x=>['Armas','Munições','Proteções','Geral'].includes(x.section)&&!x.missingParameters&&!/paranormal|amaldiçoad|homebrew/i.test([x.section,x.subtitle,x.source].join(' '))&&Number.isFinite(Number(x.spaces))&&x.spaces!==null&&arcTier(stat(x,'Categoria'))!==undefined);
const arcMeds=()=>arcOperational().filter(x=>['cicatrizante','antibiotico','antidoto','antiemetico','antihistaminico','anti-inflamatorio','antitermico','broncodilatador','coagulante'].includes(norm(x.name)));
const arcCatalogId=x=>String((window.NEX_ITEM_CATALOG?.items||[]).indexOf(x));
const arcItemLabel=x=>x.name+' · cat. '+stat(x,'Categoria')+' · '+x.spaces+' espaço(s)';
const arcKits=()=>state.items.filter(i=>stock(i)>0&&(/^kit (de |para )?medicina$|^kit de per[ií]cia.*medicina/i.test(String(i.name).trim())||/^kit de per[ií]cia/i.test(i.name)&&norm(i.nexInfo?.accessorySkill||detail(i).accessorySkill)==='medicina'));
const arcRecords=()=>state.items.filter(i=>stock(i)>0&&!i.nexMeusBebes&&!i.ppBlood);
const arcExchangeItems=()=>arcRecords().filter(i=>arcTier(detail(i).tier)!==undefined);
function arcCompatibleExchange(old,model){const d=detail(old);return arcTier(stat(model,'Categoria'))<=arcTier(d.tier)&&Number(model.spaces)<=Number(d.effectiveSpaces??d.spaces);}
function arcMakeItem(model){
 const category=Object.keys(sec).find(k=>sec[k]===model.section)||'Geral',id='arcitem_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
 return {id,name:model.name,category,quantity:1,spaces:Number(model.spaces),equipped:false,description:model.description||'',detail:(model.stats||[]).map(x=>x.join(': ')).join(' · '),nexInfo:{tier:stat(model,'Categoria'),baseTier:stat(model,'Categoria'),spaces:Number(model.spaces),catalogSource:model.source||'',catalogSection:model.section}};
}
function arcRemoveUnit(item){if(stock(item)>1){item.quantity=stock(item)-1;return;}state.items=state.items.filter(x=>x!==item);clearAmmoLink(item.id);}
function arcModOptions(item){
 if(!item||item.arcQuaseMod)return [];
 const d=detail(item),rules=window.NEX_ITEM_MODS,max=arcTier(d.tier);
 if(!rules||max===undefined||max>=4)return [];
 return rules.options(d).improvements.filter(m=>!d.modifiers?.includes(m.id)&&!m.incompatible?.some(id=>d.modifiers?.includes(id))&&!rules.improvements.some(t=>d.modifiers?.includes(t.id)&&t.incompatible?.includes(m.id))).filter(m=>{
  const draft={...d,baseTier:d.baseTier||d.tier,modifiers:[...(d.modifiers||[]),m.id]},calc=rules.calculate(draft);
  return !calc.conflicting&&!calc.overLimit&&arcTier(calc.effectiveTier)!==undefined&&window.NEX_CARRY?.canUpdate(item,calc.effectiveSpaces??d.spaces,stock(item),arcTier(calc.effectiveTier),item.name);
 });
}
function arcApplyMod(item,id){
 if(!id)return true;if(!arcModOptions(item).some(x=>x.id===id))return false;
 const d=detail(item);item.nexInfo={...item.nexInfo,baseTier:d.baseTier||d.tier,spaces:d.spaces,modifiers:[...(d.modifiers||[]),id]};item.arcQuaseMod=id;const next=detail(item);item.nexInfo.tier=next.tier;item.spaces=next.effectiveSpaces??next.spaces;return true;
}
function arcExpireMods(){let changed=false;for(const item of state.items||[])if(item.arcQuaseMod){if(item.nexInfo){item.nexInfo.modifiers=(item.nexInfo.modifiers||[]).filter(x=>x!==item.arcQuaseMod);}delete item.arcQuaseMod;const d=detail(item);item.nexInfo.tier=d.tier;item.spaces=d.effectiveSpaces??d.spaces;changed=true;}return changed;}
const arcNight=()=>state.nexAutoInterludeUses?.arcNightmare;
const arcNightPowerList=()=>[...ppPowers].filter(name=>{const sah=(window.NEX_SAH?.paranormal||[]).find(x=>x.name===name),arc=(window.NEX_ARQUIVOS?.powers||[]).find(x=>x.name===name&&x.category==='Paranormal'),desc=arc?.description||window.NEX_POWER_DETAILS?.[name]||sah?.description||'';return !window.D20X_POWER_REQUIREMENT_TEXT?.(desc+(sah?.prerequisite?' Requisito: '+sah.prerequisite+'.':''));}).sort((a,b)=>a.localeCompare(b,'pt-BR'));
const arcNightRituals=()=> (window.NEX_RITUAL_CATALOG?.()||[]).filter(x=>x.source!=='Homebrew'&&Number(x.circle)<= (Number(state.nex)>=85?4:Number(state.nex)>=55?3:Number(state.nex)>=25?2:1)&&!window.NEX_TRAIL_RITUAL_REQUIREMENT?.(x));
function arcNightRoll(){
 const roll=weaponDice('1d100'),bad=roll.total<=50,loss=bad?weaponDice('1d4'):null;
 if(loss)state.sanCurrent=Math.max(0,Number(state.sanCurrent||0)-loss.total);
 const night={result:roll.total,bad,loss:loss?.total||0,used:false},inter=state.nexAutoInterludeUses??={};
 const old=inter.arcNightmare;if(old?.bad&&!old.used){if(bad)(inter.arcNightmares??=[]).push(night);}else inter.arcNightmare=night;
 cfResult('Terrores Noturnos',roll.expression,bad?'Pesadelo · descanso precário · −'+loss.total+' SAN':'Bons sonhos · descanso conforme o conforto',roll.total,roll);return night;
}
function arcRemoveNightRitual(){if(!(state.rituals||[]).some(r=>r.arcNightmare))return false;state.rituals=state.rituals.filter(r=>!r.arcNightmare);return true;}
function arcFinishNight(night){
 night.used=true;arcRemoveNightRitual();const inter=state.nexAutoInterludeUses;
 if(inter?.arcNightmares?.length)inter.arcNightmare=inter.arcNightmares.shift();
}
function arcCheckNightRitual(){
 const night=arcNight();if(!night?.ritualId||night.used)return false;
 const history=state.ritualToolkit?.history||[],fresh=history.filter(h=>!(night.historyBeforeIds||[]).includes(h.id));
 if(!fresh.some(h=>/^Conjura/.test(h.type)&&String(h.ritualId)===String(night.ritualId)))return false;
 arcFinishNight(night);save();return true;
}
let arcSkillExercise=null;

const cfKey=n=>'b189:'+n;
const cfItems=()=>[...(state.items||[]).filter(i=>i.equipped&&Number(i.quantity??1)>0&&detail(i).category==='Arma'&&!combatConsumable(i)),brassAttack()||unarmedItem];
const cfIsFirearm=w=>w?.fire&&!w.hand&&!w.melee;
const cfCanReload=w=>Boolean(w&&!w.hand&&!w.melee&&(w.fire||w.discharge));
const cfShotHit=(shot,defense)=>Boolean(shot&&Number.isFinite(shot.attack)&&Number.isInteger(defense)&&defense>=0&&shot.natural!==1&&(shot.natural===20||shot.attack>=defense));
const cfSkillTotal=result=>result?.rolls?.length?(result.lower?Math.min(...result.rolls):Math.max(...result.rolls))+Number(result.bonus||0):null;
const cfSequenceCost=(seq,round)=>2*Math.max(1,Number(seq?.count)||0,Number(round?.cfAttackCount)||0);
function cfWeapons(){
 return cfItems().map(i=>{
  const d=detail(i),id=String(i.id),hand=id===unarmedId||id===brassId;
  return {id,hand,label:hand?(id===brassId?'Soco inglês':'Ataque desarmado'):d.name||i.name,melee:nexGuerreiroMelee(i,d),light:/leve/i.test(d.wield)||d.name==='Cajado da Cruz de Sangue',two:/^duas m/i.test(d.wield)&&d.name!=='Cajado da Cruz de Sangue',fire:/fogo/i.test(d.kind),discharge:/disparo/i.test(d.kind)};
 });
}
const generalPowers=new Set(["Acrobático", "Ás do Volante", "Atlético", "Atraente", "Dedos Ágeis", "Detector de Mentiras", "Especialista em Emergências", "Estigmado", "Foco em Perícia", "Inventário Organizado", "Informado", "Interrogador", "Mentiroso Nato", "Observador", "Pai de Pet", "Palavras de Devoção", "Parceiro", "Pensamento Tático", "Personalidade Esotérica", "Persuasivo", "Pesquisador Científico", "Proativo", "Provisões de Emergência", "Racionalidade Inflexível", "Rato de Computador", "Resposta Rápida", "Talentoso", "Teimosia Obstinada", "Tenacidade", "Sentidos Aguçados", "Sobrevivencialista", "Sorrateiro", "Vitalidade Reforçada", "Vontade Inabalável", "<Habilidade> Aprimorada", "Instintos Urbanos", "Esquiva Tática", "Tratamento de Emergência", "Arte da Música Macabra", "Movimentação Tática", "Sentido Tático", "Ambidestria", "Entrada Triunfal", "Apaixonado por Veículos", "Adaptação Climática", "Cicatrizes Expostas", "Especialista em Armas Improvisadas", "Muito Sorrateiro", "Curiosidade Oculta", "Especialista Esotérico", "Uma Última Olhada"]);
const arcClassSharedControls=new Set(["Adepto do Escuro", "Saudosista Hi-Tech", "Treinado nas Telas", "Doutor em Emergências", "Catálogo de Criaturas Ambulante", "Meditação Ocultista", "Ruído de Comunicação"]);
const generalTests={
 'Atraente':[['Artes','Diplomacia','Enganação','Intimidação'],5,0,'Interagir com +5'],
 'Informado':[['Atualidades'],0,0,'Buscar informação'],
 'Mentiroso Nato':[['Enganação'],0,0,'Mentira implausível · −1d20',-1],
 'Pesquisador Científico':[['Ciências'],0,0,'Identificar criatura ou animal'],
 'Resposta Rápida':[['Reflexos'],0,2,'Repetir após falhar em Percepção'],
 'Teimosia Obstinada':[['Vontade'],5,2,'Resistir com +5'],
 'Sobrevivencialista':[['Fortitude','Reflexos','Vontade'],2,0,'Resistir ao clima com +2'],
 'Catálogo de Criaturas Ambulante':[['Ocultismo'],5,0,'Identificar criatura com +5'],
 'Adepto do Escuro':[['Investigação'],2,0,'Investigar na penumbra com +2'],
 'Saudosista Hi-Tech':[['Tecnologia'],5,0,'Usar eletrônico anterior a 2000 · +5'],
 'Treinado nas Telas':[['Iniciativa','Reflexos'],0,2,'Rolar com Intelecto',0,'int'],
 'Curiosidade Oculta':[['Ocultismo'],0,2,'Usar no lugar de Vontade'],
 'Doutor em Emergências':[['Medicina'],5,0,'Tratar com +5'],
 'Apaixonado por Veículos':[[],0,0,'Preservar veículo · +1d20',1]
};
const arcBaseSkillRows=nexOfficialSkillRows;
nexOfficialSkillRows=function(name,...args){
 const rows=[...arcBaseSkillRows(name,...args)],pending=state.nexAutoPending;
 const attr=((pending?.skill===name||pending?.replaceWith===name)?pending.attributeOverride:'')||(cfHas('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[name])||(name==='Ocultismo'&&cfHas('Olhar Sinistro')?'pre':name==='Vontade'&&nexOfficialPassiveBonuses().rational?'int':state.skills?.[name]?.attr)||SKILL_DATA.find(x=>x[0]===name)?.[1];
 const value=Number(state.nexAutoSceneUses?.arcAnalise||0);
 if(value&&cfHas('Análise Conturbada')&&['int','pre'].includes(attr))rows.push({name:'Análise Conturbada',value});
 if(arcSkillExercise?.owner===state&&arcSkillExercise.name===name)rows.push({name:'Treinamento Militarizado · 1d8',value:arcSkillExercise.roll});
 return rows;
};
const tacticalRecords=()=>[...(state.n16?.abilities||[]),...(state.powers||[])].filter(p=>p.name==='Sentido Tático'&&!p.homebrew&&!/^homebrew:/.test(p.catalogKey||''));
const isGeneralTactical=p=>!/^power:Combatente:/.test(p.catalogKey||'')&&!/^Poder de Combatente/.test(p.source||'')&&(/^(arquivos:|general:)/.test(p.catalogKey||'')||/Arquivos Secretos|Poder Geral/i.test(p.source||'')||/Furtividade contra o personagem/.test(p.note||p.description||''));
const generalTactical=()=>tacticalRecords().some(isGeneralTactical);
const classTactical=()=>tacticalRecords().some(p=>!isGeneralTactical(p))||nexGrantedClassPowers().some(p=>p.name==='Sentido Tático'&&!isGeneralTactical(p));
const tacticalCardGeneral=(source,id)=>{const p=tacticalRecords().find(p=>String(p.id)===String(id));return p?isGeneralTactical(p):/Arquivos Secretos|Poder Geral/i.test(source||'');};
window.D20X_CLASS_TACTICAL=classTactical;
const tacticalBonusOriginal=nexSceneTacticalBonus;
nexSceneTacticalBonus=function(){return classTactical()?tacticalBonusOriginal():0;};

const baseConditions=d20xConditionSet;
d20xConditionSet=function(...args){
 const set=baseConditions(...args);
 if(set.has('Desprevenido')&&generalTactical())set.delete('Desprevenido');
 return set;
};
const scarsActive=()=>state.nexAutoSceneUses?.generalScars&&cfHas('Cicatrizes Expostas');
function hunterReady(){return state.origin==='Caçador de Recompensas'&&state.nexAutoSceneUses?.hunterDie;}
function consumeHunter(){if(hunterReady()){delete state.nexAutoSceneUses.hunterDie;save();}}
const baseSkillDice=nexOfficialExtraSkillRows;
nexOfficialExtraSkillRows=function(name){
 const rows=baseSkillDice(name);
 if(hunterReady())rows.push({name:'Quem Não Arrisca, Não Petisca',value:1});
 if(name==='Vontade'&&scarsActive())rows.push({name:'Cicatrizes Expostas',value:-1});
 if(!Number(state.skills[name]?.training)&&!['Luta','Pontaria'].includes(name)&&nexFocusSelectedSkills().includes(name)&&generalTrained(name))rows.push({name:'Foco em Perícia',value:1});
 return rows;
};
const oldAgeSpeed=d20xAgeSpeed;
d20xAgeSpeed=function(n){
 return Math.max(0,oldAgeSpeed(n)+(cfHas('Atlético')?3:0)+(cfHas('Correria Desesperada')?3:0));
};
const generalSpeed=()=>d20xConditionSpeed(d20xAgeSpeed(Math.max(0,Number(state.speed)||0)));
// A third equipped outfit grants benefits only with Mochileiro. Keep inventory intact.
const oldItemBonuses=nexItemBonuses;
nexItemBonuses=function(){
 const items=state.items||[],limit=cfHas('Mochileiro')?3:2;
 let outfits=0;
 const eligible=items.filter(i=>!i.equipped||norm(i.name).trim()!=='vestimenta'||++outfits<=limit);
 if(eligible.length===items.length)return oldItemBonuses.apply(this,arguments);
 return window.NEX_ITEM_MODS?.equippedBonuses?.(eligible)||oldItemBonuses.apply(this,arguments);
};
const oldConditionDice=d20xConditionDiceRows;
d20xConditionDiceRows=function(name,attr){
 if(name==='Furtividade'&&cfHas('Engolir o Choro'))return oldConditionDice.apply(this,arguments).filter(x=>x.value>=0);
 return oldConditionDice.apply(this,arguments);
};
const generalId=entry=>entry.querySelector('[data-n16-remove-ability]')?.dataset.n16RemoveAbility||entry.querySelector('[data-n16-remove-power]')?.dataset.n16RemovePower;
const generalEnhancement=(choice,except)=>[...(state.n16?.abilities||[]),...(state.powers||[])].filter(x=>x.id&&x.id!==except&&x.name==='<Habilidade> Aprimorada'&&norm(state.nexAutoEnhancements?.[x.id])===norm(choice)).length>=2?5:2;
const generalTrained=name=>state.skills[name]&&(Number(state.skills[name].training)>0||nexOfficialGrantedSkillBonus(name,0)>=5);
// Uma só graduação por perícia. Cada poder adicional concede o bônus de treinado.
const baseGrantedRows=nexOfficialGrantedSkillRows;
nexOfficialGrantedSkillRows=function(name,raw){
 const rows=baseGrantedRows(name,raw);
 const grants=Object.keys(NEX_OFFICIAL_GRANTED_SKILLS).filter(x=>NEX_OFFICIAL_GRANTED_SKILLS[x]===name);
 if(name==='Pilotagem')grants.push('Apaixonado por Veículos');
 if(grants.length<2||!grants.every(cfHas))return rows;
 const kept=rows.filter(row=>!row.name.split(' / ').some(x=>grants.includes(x)));
 return [...kept,...grants.map((power,i)=>({name:power,value:i||Number(raw)>0?2:5}))];
};
const ppPowers=new Set(["Aprender Ritual", "Resistir a Elemento", "Expansão de Conhecimento", "Percepção Paranormal", "Precognição", "Visão do Oculto", "Afortunado", "Campo Protetor", "Causalidade Fortuita", "Golpe de Sorte", "Manipular Entropia", "Encarar a Morte", "Escapar da Morte", "Potencial Aprimorado", "Potencial Reaproveitado", "Surto Temporal", "Anatomia Insana", "Arma de Sangue", "Sangue de Ferro", "Sangue Fervente", "Sangue Vivo", "Espreitar da Besta", "Instintos Sanguinários", "Antecipar Vitalidade", "Aura de Pavor", "Absorver Conhecimento", "Apatia Herege", "Conexão Empática", "Valer-se do Caos", "Ferro Maculado", "Placas Sanguinolentas", "Foco Gravitacional", "Ácido Corrosivo", "Conexão Comunicativa", "Transmissão de Perícia", "Transmissão de Poder", "Escudo Espiral Temporal", "Sangue Corrosivo", "Sangue Prazeroso", "Instrumento Elétrico de Combate", "Sobrepor Imprevisível", "Traço de Inconsistência", "Dead Man Switch", "Grilhões de Lodo", "Salto de Dados"]);
const ppAffinities=new Set(["Resistir a Elemento", "Expansão de Conhecimento", "Percepção Paranormal", "Precognição", "Visão do Oculto", "Afortunado", "Campo Protetor", "Causalidade Fortuita", "Golpe de Sorte", "Manipular Entropia", "Encarar a Morte", "Escapar da Morte", "Potencial Aprimorado", "Potencial Reaproveitado", "Surto Temporal", "Anatomia Insana", "Arma de Sangue", "Sangue de Ferro", "Sangue Fervente", "Sangue Vivo", "Espreitar da Besta", "Instintos Sanguinários", "Antecipar Vitalidade", "Aura de Pavor", "Absorver Conhecimento", "Apatia Herege", "Conexão Empática", "Valer-se do Caos", "Ferro Maculado", "Placas Sanguinolentas", "Foco Gravitacional", "Ácido Corrosivo", "Escudo Espiral Temporal", "Sangue Corrosivo", "Sangue Prazeroso", "Instrumento Elétrico de Combate", "Sobrepor Imprevisível", "Traço de Inconsistência", "Dead Man Switch", "Grilhões de Lodo", "Salto de Dados"]);
window.d20xSyncLivingBlood=function(){
 if(!cfHas('Sangue Vivo'))return;
 const scene=state.nexAutoSceneUses??={};
 if(!ppWounded()){delete scene.sangueVivo;return;}
 if(!scene.sangueVivoUsed)scene.sangueVivo=scene.sangueVivoUsed=true;
};
window.d20xLivingBloodRound=function(){
 if(!cfHas('Sangue Vivo')||!ppWounded()||typeof window.NEX_TEMP_RESOURCE_CHANGE!=='function')return 0;
 const scene=state.nexAutoSceneUses??={},round=state.nexAutoRoundUses??={};
 if(round.sangueVivo||scene.sangueVivoUsed&&!scene.sangueVivo)return 0;
 const before=Number(state.pvCurrent);
 const gain=Math.min(ppAffinity('Sangue Vivo')?5:2,ppLimit()-before);
 scene.sangueVivo=scene.sangueVivoUsed=round.sangueVivo=true;
 if(gain>0)window.NEX_TEMP_RESOURCE_CHANGE('pv',gain);
 return Math.max(0,Number(state.pvCurrent)-before);
};
const ppWounded=()=>Number(state.pvCurrent)>0&&Number(state.pvCurrent)<=ppLimit();
const ppAffinity=n=>nexPowerAffinity(n);
const ppGravity=()=>[state.nexAutoChoices?.gravidadeItem,...(ppAffinity('Foco Gravitacional')?state.nexAutoChoices?.ppGravity||[]:[])].filter(Boolean);
const ppSpaces=nexItemEffectiveSpaces;
nexItemEffectiveSpaces=function(i){
 if(i&&!i.equipped&&cfHas('Foco Gravitacional')&&ppGravity().includes(String(i.id)))return 0;
 return ppSpaces(i);
};
const ppBaseCondition=d20xConditionSet;
d20xConditionSet=function(){
 const result=ppBaseCondition();
 if((result.has('Desprevenido')||result.has('Flanqueado'))&&ppAffinity('Instintos Sanguinários')){result.delete('Desprevenido');result.delete('Flanqueado');}
 if(result.has('Envenenado')&&ppAffinity('Sangue de Ferro'))result.delete('Envenenado');
 if(result.has('Doente')&&ppAffinity('Sangue de Ferro'))result.delete('Doente');
 const s=state.nexAutoSceneUses;
 if(s?.ppJump&&cfHas('Salto de Dados')){result.add('Alquebrado');result.add('Frustrado');if(s.ppStun>0)result.add('Pasmo');}
 return result;
};
const ppBaseAttr=nexB150Attribute;
let checkingBlood=false;
nexB150Attribute=function(attr){
 const base=ppBaseAttr(attr);
 if(checkingBlood||!['for','agi'].includes(attr)||attr!==state.nexAutoChoices?.ppBloodAttr||!cfHas('Sangue Fervente'))return base;
 checkingBlood=true;
 try{return base+(ppWounded()?(ppAffinity('Sangue Fervente')?2:1):0);}finally{checkingBlood=false;}
};
const ppAffLabel=(n,on)=>'<label class="pp-aff"><input type="checkbox" data-pp-aff '+(on?'checked':'')+'> Afinidade adquirida</label>';
const ppCharges=()=>Math.max(0,Number(state.attributes?.vig)||0)+(ppAffinity('Antecipar Vitalidade')?2:0);
const ppDt=attr=>10+Number(maxValues().peLimit||0)+nexB150Attribute(attr);
const ppWeapons=()=>cfWeapons().filter(w=>w.fire&&!w.melee);
const ppUsed=(list,name)=>list?.some(x=>norm(x)===norm(name));
const ppLast=()=>state.nexLastSkillRoll;
const ppLimit=()=>Math.max(0,Math.floor((window.NEX_RESOURCE_BASE_MAX?.()||maxValues()).pv/2));
const ppDaily=a=>a?365:1;
const ppStyles=document.createElement('style');
ppStyles.textContent='.cf-tools label.pp-aff{display:flex!important;flex-direction:row!important;align-items:center;gap:7px;color:#eee;font-size:12px}.cf-tools label.pp-aff input{width:15px!important;height:15px!important;min-height:0!important;margin:0;accent-color:#a92837}';
document.head.append(ppStyles);
const ppCap=()=>Number(state.nex)>=75?3:Number(state.nex)>=45?2:1;
const ppLearnList=()=>(window.NEX_RITUAL_CATALOG?.()||[]).filter(x=>x.source!=='Homebrew'&&x.circle>=1&&x.circle<=ppCap()&&!(state.rituals||[]).some(r=>r.name===x.name&&r.element===x.element));
const ppGrants=()=>(window.NEX_B50_CLASS_CATALOG?.()||[]).filter(x=>x.classPower&&x.cat!==state.class);
const ppSkills=nexOfficialSkillRows;
nexOfficialSkillRows=function(name){
 const rows=ppSkills(name);
 if(name==='Iniciativa'&&state.nexAutoRoundUses?.ppInit&&cfHas('Sobrepor Imprevisível'))rows.push({name:'Sobrepor Imprevisível',value:state.nexAutoRoundUses.ppInit});
 return rows;
};
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-nex-auto-new-scene]')&&state.nexAutoChoices){state.nexAutoChoices.actionScene=false;state.nexAutoChoices.chaseScene=false;}
 if(!e.target.closest?.('[data-nex-auto-new-round]'))return;
 const s=state.nexAutoSceneUses;
 if(s?.ppStun>0)s.ppStun--;
 if(s?.premonitorio&&s.predictionAuto&&cfHas('Sentido Premonitório')){
  const owner=state,oldRound=state.nexAutoRoundUses;
  queueMicrotask(()=>{
   if(state!==owner||state.nexAutoSceneUses!==s||state.nexAutoRoundUses===oldRound||!s.premonitorio||!cfHas('Sentido Premonitório'))return;
   const r=state.nexAutoRoundUses??={},cost=cfCost(1);
   if(cfAvailable()<cost){cfPredictionEnd(s,r);toast('Sentido Premonitório encerrado: '+cfUnit()+' insuficientes.');}
   else{
    const tmp=Math.min(Number(state.temporaryResources?.pe||0),cost);if(tmp)state.temporaryResources.pe-=tmp;state.peCurrent-=cost-tmp;r.ocPrediction=true;
    logResult('Sentido Premonitório','Manutenção automática','Nova rodada · '+s.predictionMode,cost);
   }
   save();renderStats();
  });
 }
},true);

// Requisitos verificáveis dos poderes de Especialista (sem alterar outras classes).
const specTraining=(name)=>Math.max(Number(state.skills?.[name]?.training||0),Number(nexOfficialGrantedSkillBonus(name,0)||0));
function specRequirement(n){
 const r={ 'Conhecimento Aplicado':['int',2], 'Mãos Rápidas':['agi',3], 'Disfarce Sutil':['pre',2], 'Remoer Memórias':['int',1] }[n];
 if(r&&Number(state.attributes?.[r[0]]||0)<r[1])return r[0].toUpperCase()+' '+r[1];
 const skill={ 'Hacker':'Tecnologia','Mãos Rápidas':'Crime','Movimento Tático':'Atletismo','Contatos Oportunos':'Crime','Disfarce Sutil':'Enganação','Leitura Fria':'Intuição','Mãos Firmes':'Furtividade','Resistir à Pressão':'Investigação','Resgatar da Morte':'Medicina' }[n];
 if(skill&&specTraining(skill)<(n==='Resgatar da Morte'?10:5))return skill+(n==='Resgatar da Morte'?' veterana':' treinada');
 if(n==='Assassinato Furtivo'&&!nexTrailIs('Especialista','Infiltrador',10))return 'Ataque Furtivo';
 if(n==='Especialista em Matar'&&(Math.max(nexB150Attribute('agi'),nexB150Attribute('for'))<2||Math.max(specTraining('Luta'),specTraining('Pontaria'))<5))return 'AGI 2 ou FOR 2 e Luta ou Pontaria treinada';
 if(n==='Farmacêutico de Campo'&&(specTraining('Medicina')<5||specTraining('Profissão')<5))return 'Medicina e Profissão treinadas';
 if(n==='Doutor em Emergências'&&!cfHas('Especialista em Emergências'))return 'Especialista em Emergências';
 if(n==='Especialista Diletante'&&Number(state.nex)<30)return 'NEX 30%';
 if(n==='Médico da Salvação'&&!nexTrailIs('Especialista','Médico de Campo',10))return 'Paramédico';
 if(n==='Veterano da Equipe de Trauma'&&!nexTrailIs('Especialista','Médico de Campo',40))return 'Paramédico e Equipe de Trauma';
 return '';
}
window.D20X_SPECIALIST_REQUIREMENT=specRequirement;
// Poderes de Combatente: exigências específicas de aquisição e uso.
function combatRequirement(n){
 const attr=state.attributes||{},trained=(k,v=5)=>specTraining(k)>=v;
 const one={ 'Armamento Pesado':['for',2], 'Combate Defensivo':['int',2], 'Combater com Duas Armas':['agi',3], 'Golpe Demolidor':['for',2], 'Reflexos Defensivos':['agi',2], 'Sentido Tático':['int',2], 'Mochileiro':['vig',2], 'Marteladas':['for',2], 'Municiador Ambulante':['int',2], 'Ripostar Ousado':['agi',2], 'Tática de Abordagem':['int',1]}[n];
 if(one&&Number(attr[one[0]]||0)<one[1])return one[0].toUpperCase()+' '+one[1];
 const skill={'Golpe Demolidor':'Luta','Saque Rápido':'Iniciativa','Tiro Certeiro':'Pontaria','Instinto de Fuga':'Intuição','Sacrificar os Joelhos':'Atletismo','Marteladas':'Luta','Ripostar Ousado':'Luta','Tiro Intuitivo':'Pontaria','Tática de Abordagem':'Tática'}[n],rank=['Tiro Intuitivo','Tática de Abordagem'].includes(n)?10:5;
 if(skill&&!trained(skill,rank))return skill+(rank===10?' veterana':' treinada');
 if(['Ciente das Cicatrizes','Combater com Duas Armas'].includes(n)&&!trained('Luta')&&!trained('Pontaria'))return 'Luta ou Pontaria treinada';
 if(n==='Sentido Tático'&&(!trained('Percepção')||!trained('Tática')))return 'Percepção e Tática treinadas';
 if(n==='Predador Perfeito'&&(!trained('Sobrevivência',10)||!(trained('Luta',10)||trained('Pontaria',10))))return 'Sobrevivência veterana e Luta ou Pontaria veterana';
 if(n==='Golpes de Arena'&&!trained('Luta'))return 'Luta treinada';
 if(n==='Proteção Pesada'&&Number(state.nex)<30)return 'NEX 30%';
 if(n==='Segurar o Gatilho'&&Number(state.nex)<60)return 'NEX 60%';
 if(n==='Tanque de Guerra'&&!cfHas('Proteção Pesada'))return 'Proteção Pesada';
 if(n==='Marteladas'&&!cfHas('Artista Marcial'))return 'Artista Marcial';
 if(n==='Análise Combativa'&&!cfHas('Ciente das Cicatrizes'))return 'Ciente das Cicatrizes';
 if(['Combatente Esforçado','Parede de Carne'].includes(n)&&Math.max(Number(attr.for)||0,Number(attr.vig)||0)<3)return 'FOR 3 ou VIG 3';
 if(n==='Guardião da Tropa'&&!nexHasUnlockedTrailAbility('Casca Grossa'))return 'Ataque Especial e Casca Grossa';
 return '';
}
window.D20X_COMBATANT_REQUIREMENT=combatRequirement;
const combatPassive=new Set(['Armamento Pesado','Proteção Pesada','Reflexos Defensivos','Golpe Pesado','Tanque de Guerra','Tiro Certeiro','Mochileiro','Vitalidade Sofrida','Combatente Esforçado','Especialista em Proteção Leve']);
const combatCardRequirement=(n,source,id)=>state.class==='Combatente'&&cfPowers.has(n)&&!combatPassive.has(n)&&!(n==='Sentido Tático'&&tacticalCardGeneral(source,id))&&!state.d20xTestSheet?combatRequirement(n):'';
const guardCount=window.D20X_GUARD_COUNT=()=>new Set([...(state.n16?.abilities||[]),...(state.powers||[])].filter(p=>p.name==='Guardião da Tropa'&&!p.homebrew).map((p,i)=>p.id||i)).size;

// Ocultista: requisitos de aquisição, escolhas vinculadas e efeitos locais.
const ocRecords=n=>[...new Map([...(state.n16?.abilities||[]),...(state.powers||[])].filter(p=>p.name===n&&!p.homebrew).map((p,i)=>[String(p.id||i),p])).values()];
window.D20X_OCCULT_COUNT=n=>ocRecords(n).length;
const ocElements=['Sangue','Morte','Conhecimento','Energia'];
const ocCurseElements=()=>ocElements.filter(e=>(state.rituals||[]).some(r=>r.element===e&&Number(r.circle)>=2));
function occultRequirement(n){
 const req={'Ritual Potente':{int:2},'Domínio Esotérico':{int:3},'Minha Dor me Impulsiona':{vig:2},'Olhar Sinistro':{pre:1},'Sincronia Paranormal':{pre:2},'Ritual Intenso':{pre:2},'Saúde Sobrenatural':{int:2,pre:2},'Acostumado à Maldição de Elemento':{int:2},'Dominar Habilidade Ritualística':{int:3},'Reter Ritual de Combate':{int:2},'Liturgia de Fortalecimento Ritualístico':{int:2,pre:2}}[n]||{};
 for(const [k,v] of Object.entries(req))if(Number(state.attributes?.[k]||0)<v)return k.toUpperCase()+' '+v;
 const level={'Fluxo de Poder':60,'Mestre em Elemento':45,'Barreira do Oculto':30,'Grão-Mestre em Elemento':60}[n];
 if(level&&Number(state.nex)<level)return 'NEX '+level+'%';
 if(['Mestre em Elemento','Barreira do Oculto','Grão-Mestre em Elemento'].includes(n)&&!cfHas('Especialista em Elemento'))return 'Especialista em Elemento';
 if(n==='Grão-Mestre em Elemento'&&!cfHas('Mestre em Elemento'))return 'Mestre em Elemento';
 if(['Flagelo Bem Aproveitado','Recuperação Flagelante'].includes(n)&&!nexTrailIs('Ocultista','Flagelador',10))return 'Poder do Flagelo';
 if(n==='Dominar Habilidade Ritualística'&&specTraining('Ocultismo')<5)return 'Ocultismo treinado';
 if(n==='Acostumado à Maldição de Elemento'&&(nex12RitualAllowed()<2||!ocCurseElements().length))return 'Acesso e ritual de 2º círculo do elemento';
 if(['Dominar Habilidade Ritualística','Reter Ritual de Combate','Saúde Sobrenatural'].includes(n)&&nex12RitualAllowed()<1)return 'Acesso ao 1º círculo';
 return '';
}
window.D20X_OCCULT_REQUIREMENT=occultRequirement;
const ocStages=[10,40,65,99];
function ocGrantOptions(){
 const grants=state.nexAutoChoices?.b100TrailGrants||[];
 return Object.entries(N19_TRAIL_ABILITIES.Ocultista||{}).filter(([t])=>t!==state.trailByClass?.Ocultista).flatMap(([t,arr])=>arr.flatMap(([name],i)=>Number(state.nex)>=ocStages[i]&&!grants.some(g=>g.trail===t&&g.nex===ocStages[i])&&(i===0||grants.some(g=>g.trail===t&&g.nex===ocStages[i-1]))?[{id:t+'|'+ocStages[i],label:t+' · '+name}]:[]));
}
function ocReconcile(){
 const c=state.nexAutoChoices;if(!c)return;
 if(!cfHas('Sinestesia Paranormal'))delete c.sinestesiaAttrs;
 if(!cfHas('Reter Ritual de Combate'))delete c.ocRetentionRule;
 if(!cfHas('Dominar Habilidade Ritualística')){delete c.b100TrailGrants;return;}
 const rows=ocRecords('Dominar Habilidade Ritualística'),ids=rows.map(x=>String(x.id)),used=new Set();
 const grants=(c.b100TrailGrants||[]).filter(g=>!g.owner||ids.includes(g.owner));
 for(const g of grants)if(g.owner)used.add(g.owner);
 for(const g of grants)if(!g.owner){const id=ids.find(x=>!used.has(x));if(id){g.owner=id;used.add(id);}}
 // Preserve older unbound choices rather than delete existing character data.
 c.b100TrailGrants=grants;
}
const ocItemEligibleBefore=nexItemChoiceEligible;
nexItemChoiceEligible=function(key,i){
 if(key!=='paranormalItem')return ocItemEligibleBefore.apply(this,arguments);
 if(!i||stock(i)<=0||['Arma','Proteção','Munição'].includes(i.category))return false;
 const m=lookup(i)||{};
 return ocItemEligibleBefore(key,i)||i.category==='Item Amaldiçoado'||/item paranormal|item amaldiçoado/i.test(m.subtitle||'');
};
window.D20X_RETENTION_ENABLED=()=>cfHas('Reter Ritual de Combate')&&!!state.nexAutoChoices?.ocRetentionRule;
// Contatos Oportunos usa o cadastro normal de Extras > Aliados.
const contactRows=()=>Array.isArray(state.d20xAllies)?state.d20xAllies:[];
const contactRecord=()=>contactRows().find(a=>String(a.id)===String(state.nexAutoChoices?.contatosAllyId||''));
const contactOwned=()=>state.class==='Especialista'&&cfHas('Contatos Oportunos');
let contactDraft=null;
function contactClear(){
 const c=state.nexAutoChoices??={},id=c.contatosAllyId;
 const removed=contactRows().filter(a=>a.d20xOpportunisticContact||id&&String(a.id)===String(id));
 if(removed.length){
  const ids=new Set(removed.map(a=>String(a.id)));state.d20xAllies=contactRows().filter(a=>!ids.has(String(a.id)));
  const scene=state.nexAutoSceneUses;
  if(scene)for(const a of removed){delete scene['allyUse_'+a.id];if(scene.allyBonuses)delete scene.allyBonuses[a.id];}
 }
 const changed=removed.length>0||Boolean(c.contatos)||Boolean(id);
 delete c.contatosAllyId;if(Object.hasOwn(c,'contatos'))c.contatos='';
 if(contactDraft?.owner===state)contactDraft=null;
 return changed;
}
window.D20X_CLEAR_OPPORTUNISTIC_CONTACT=contactClear;
function contactReconcile(){
 const c=state.nexAutoChoices;
 if(!c&&!contactRows().some(a=>a.d20xOpportunisticContact))return false;
 if(!contactOwned()||c?.contatosAllyId&&!c.contatos)return contactClear();
 if(c?.contatosAllyId){
  const ally=contactRecord();if(!ally)return contactClear();
  let changed=false;
  if(!ally.d20xOpportunisticContact){ally.d20xOpportunisticContact=true;changed=true;}
  if(c.contatos!==ally.name){c.contatos=ally.name;changed=true;}
  return changed;
 }
 // Fichas antigas guardavam apenas o nome. Migre sem cobrar outra ação.
 if(c?.contatos&&contactRows().length<50){
  const ally={id:'contact_'+crypto.randomUUID(),name:String(c.contatos).slice(0,80),type:'Humano',status:'Disponível',pv:null,maxPv:null,attributes:{agi:1,for:1,int:1,pre:1,vig:1},skills:[],ability:{name:'',effect:'manual',value:'',skill:'',cost:0},benefits:'',sceneLimit:0,d20xOpportunisticContact:true};
  state.d20xAllies=[...contactRows(),ally];c.contatosAllyId=ally.id;return true;
 }
 return false;
}
function contactShow(id){
 by('d20x-rest-and-conditions')&&document.querySelector('[data-tab="d20x-rest-and-conditions"]')?.click();
 document.querySelector('#d20xRestModes [data-d20x-rest-mode="allies"]')?.click();
 if(id){
  const card=[...document.querySelectorAll('#d20x-allies [data-ally-key]')].find(el=>String(el.dataset.allyKey)===String(id));
  if(card){card.open=true;card.scrollIntoView({block:'nearest'});}
 }
}
function contactRecruit(){
 if(!contactOwned()||specRequirement('Contatos Oportunos'))return toast('Requer Crime treinado.');
 if(contactRecord())return contactShow(contactRecord().id);
 if(contactRows().length>=50)return toast('Limite de 50 aliados.');
 const dialog=by('d20xAllyDialog'),add=by('d20xAddAlly');if(!dialog||!add)return toast('Cadastro de aliados indisponível.');
 contactShow();add.click();
 if(!dialog.open)return;
 contactDraft={owner:state,ids:new Set(contactRows().map(a=>String(a.id)))};
 by('d20xAllyFormTitle').textContent='Recrutar aliado';
 const hint=by('d20xAllyFormTitle').nextElementSibling;if(hint)hint.textContent='Contatos Oportunos · 1 ação de interlúdio';
 if(state.nexAutoChoices?.contatos)by('d20xAllyForm').elements.name.value=state.nexAutoChoices.contatos;
}
function contactAfterNative(){
 const draft=contactDraft,owner=state;
 setTimeout(()=>{
  if(owner!==state)return;
  if(draft&&(!contactDraft||draft===contactDraft)&&draft.owner===state&&contactOwned()&&!contactRecord()){
   const added=contactRows().filter(a=>!draft.ids.has(String(a.id)));
   if(added.length===1&&!by('d20xAllyDialog')?.open){
    const ally=added[0],c=state.nexAutoChoices??={};
    contactDraft=null;ally.d20xOpportunisticContact=true;c.contatosAllyId=ally.id;c.contatos=ally.name;
    const inter=state.d20xInterlude??={actions:[],quality:'1'};if(!Array.isArray(inter.actions))inter.actions=[];
    inter.actions.push({kind:'other',label:'Contatos Oportunos · '+ally.name,contactAllyId:ally.id});
    logResult('Contatos Oportunos','Interlúdio','Aliado recrutado: '+ally.name,1);
    save();renderStats();contactShow(ally.id);toast('Aliado recrutado para esta missão.');return;
   }
  }
  if(contactReconcile()){save();renderStats();}
 },0);
}
// Observe apenas as operações já validadas pelo editor de aliados (manual ou homebrew).
document.addEventListener('submit',e=>{if(e.target.id==='d20xAllyForm')contactAfterNative();},true);
document.addEventListener('click',e=>{
 if(e.target.closest('#d20xAllyHomebrewAdd,[data-d20x-ally-delete]'))contactAfterNative();
},true);
const contactDialog=by('d20xAllyDialog');
contactDialog?.addEventListener('close',()=>{
 if(!contactDialog.open){contactDraft=null;const hint=by('d20xAllyFormTitle')?.nextElementSibling;if(hint)hint.textContent='Informações do companheiro';}
});
function contactDecorate(){
 const id=state.nexAutoChoices?.contatosAllyId;
 for(const card of document.querySelectorAll('#d20x-allies [data-ally-key]')){
  const summary=card.querySelector(':scope>summary');if(!summary)continue;
  const label=summary.querySelector('[data-opportunistic-contact]');
  if(String(card.dataset.allyKey)===String(id)&&contactOwned()){
   if(!label){const tag=document.createElement('small');tag.dataset.opportunisticContact='1';tag.className='hint';tag.textContent=' · Contatos Oportunos';summary.append(tag);}
  }else label?.remove();
 }
}
const contactPanel=by('d20x-allies');
if(contactPanel)new MutationObserver(contactDecorate).observe(contactPanel,{childList:true,subtree:true});

// Effects exchanged with a registered local sheet or with an ally controlled by this sheet.
// No campaign permission is bypassed; an unrelated or remote sheet is never edited.
const cfEffectKinds=new Set(['aura-condition','music-hit','music-range','music-crit','stealth-block','initiative','fear','defense','skill','dice','cover','visibility','tactic-roll','tactic-damage','tactic-heal']);
const cfIncoming=(actor=state)=>Array.isArray(actor?.d20xCombatantEffects)?actor.d20xCombatantEffects.filter(e=>e&&cfEffectKinds.has(e.kind)&&typeof e.id==='string'):[];
const cfRecipientList=()=>[
 ...(state.d20xAllies||[]).filter(a=>a.id&&a.type!=='Drone').map(a=>({id:'ally:'+a.id,label:a.name,actor:a})),
 ...(window.NEX_AUTO_BRIDGE?.combatantRecipients?.()||[]).map(a=>({id:'sheet:'+a.id,label:a.name+' · Ficha local',effects:a.effects}))
];
const cfRecipient=id=>cfRecipientList().find(a=>a.id===String(id||''));
const cfTacticalRecipient=id=>id==='self'?{id:'self',label:'Eu',actor:state}:cfRecipient(id);
const cfTacticalKind=k=>['tactic-roll','tactic-damage','tactic-heal'].includes(k);
const cfTacticalRows=(actor,kind)=>cfIncoming(actor).filter(e=>e.kind==='tactic-'+kind&&Number.isFinite(e.value)&&e.value>0).map(e=>({name:e.name,value:e.value}));
const cfTacticalValue=(actor,kind)=>cfTacticalRows(actor,kind).reduce((sum,e)=>sum+e.value,0);
function cfTakeTactical(actor,kind){
 const value=cfTacticalValue(actor,kind);
 if(value)actor.d20xCombatantEffects=cfIncoming(actor).filter(e=>e.kind!=='tactic-'+kind);
 return value;
}
// Explicit formula for allies and effects without a dedicated roll control.
function cfTacticalMarkup(actor,id='self'){
 return cfIncoming(actor).filter(e=>e.kind.startsWith('music-')).map(e=>'<div class="cf-pair"><label>'+({'music-hit':'Total do ataque','music-range':'Alcance em metros','music-crit':'Crítico a partir de'})[e.kind]+'<input type="number" required data-music-base></label><button type="button" data-music-apply="'+safe(e.id)+'" data-music-id="'+safe(id)+'">Aplicar bônus</button></div>').join('')+['roll','damage','heal'].filter(k=>cfTacticalValue(actor,k)>0).map(k=>'<div class="cf-pair cf-tactical-form"><label>Dados de '+({roll:'teste',damage:'dano',heal:'cura'})[k]+'<input type="text" data-cf-tactic-formula placeholder="Ex.: 2d6+3" maxlength="90"></label><button type="button" data-cf-tactic-roll="'+k+'" data-cf-tactic-actor="'+safe(id)+'">Rolar com +'+cfTacticalValue(actor,k)+'</button></div>').join('');
}
const cfRecipientEffects=a=>a?.actor?cfIncoming(a.actor):a?.effects||[];
const cfEffectId=(name,kind)=>name+'|'+kind;
function cfSendEffect(recipient,name,kind,value,{period='scene',skill='',once=false}={}){
 if(!recipient||!cfEffectKinds.has(kind))return false;
 const effect={id:cfEffectId(name,kind),name,kind,value,period,skill,once};
 if(recipient.actor){
  recipient.actor.d20xCombatantEffects=[...cfIncoming(recipient.actor).filter(e=>e.id!==effect.id),effect];
  return true;
 }
 return window.NEX_AUTO_BRIDGE?.applyCombatantEffect?.(recipient.id.slice(6),effect)===true;
}
function cfRemoveEffect(recipient,id){
 if(!recipient)return false;
 if(recipient.actor){recipient.actor.d20xCombatantEffects=cfIncoming(recipient.actor).filter(e=>e.id!==id);return true;}
 return window.NEX_AUTO_BRIDGE?.applyCombatantEffect?.(recipient.id.slice(6),{id,remove:true})===true;
}
const cfSkillMatches=(e,name)=>!e.skill||e.skill===name;
function cfEffectPoints(actor,name,fear=false){
 return cfIncoming(actor).filter(e=>(e.kind==='skill'||e.kind==='tactic-roll')&&cfSkillMatches(e,name)||e.kind==='initiative'&&name==='Iniciativa'||e.kind==='cover'&&['Luta','Pontaria'].includes(name)||e.kind==='fear'&&fear).map(e=>({name:e.name,value:Number(e.value)||0}));
}
const cfEffectDice=(actor,name)=>{
 const all=cfIncoming(actor),rows=all.filter(e=>e.kind==='dice'&&cfSkillMatches(e,name)).map(e=>({name:e.name,value:Number(e.value)||0}));
 const fear=all.find(e=>e.kind==='aura-condition');
 if(fear)rows.push({name:'Aura de Pavor · '+(fear.value===-2?'Apavorado':'Abalado'),value:fear.value});
 return rows;
};
const cfEffectDefense=actor=>cfIncoming(actor).filter(e=>e.kind==='defense').reduce((sum,e)=>sum+(Number(e.value)||0),0);
const cfEffectImmobile=actor=>cfIncoming(actor).some(e=>e.kind==='cover');
const cfVisibility=actor=>cfIncoming(actor).filter(e=>e.kind==='visibility').reduce((sum,e)=>sum+(Number(e.value)||0),0);
function cfVisibilityMarkup(actor,id='self'){
 if(!cfVisibility(actor))return '';
 const base=actor.d20xCombatantVisibilityBase,value=Number.isFinite(base)?Math.max(0,base+cfVisibility(actor)):null;
 return '<label>Visibilidade base <input type="number" min="0" max="99" step="1" data-cf-visibility-base="'+safe(id)+'" value="'+(Number.isFinite(base)?base:'')+'"></label><small>Visibilidade final: '+(value===null?'informe o valor base':value)+'</small>';
}
document.addEventListener('change',e=>{
 const el=e.target.closest?.('[data-cf-visibility-base]');if(!el)return;
 const a=el.dataset.cfVisibilityBase==='self'?state:(state.d20xAllies||[]).find(x=>x.id===el.dataset.cfVisibilityBase);
 if(!a||el.value===''||!Number.isInteger(Number(el.value))||Number(el.value)<0||Number(el.value)>99)return;
 a.d20xCombatantVisibilityBase=Number(el.value);save();renderStats();cfIncomingPanelStamp='';cfRenderIncoming();
});
function cfConsumeEffect(actor,name,defense=false){
 const all=cfIncoming(actor),keep=all.filter(e=>!e.once||!(defense?e.kind==='defense':(e.kind==='skill'||e.kind==='dice'||e.kind==='tactic-roll')&&cfSkillMatches(e,name)));
 if(keep.length===all.length)return false;
 actor.d20xCombatantEffects=keep;return true;
}
function cfExpireEffects(period){
 for(const a of [state,...(state.d20xAllies||[])])a.d20xCombatantEffects=cfIncoming(a).filter(e=>period==='round'?e.period!=='round':false);
 window.NEX_AUTO_BRIDGE?.expireCombatantEffects?.(period);
}
const cfEffectText=e=>e.kind==='aura-condition'?(e.value===-2?'Apavorado (−2d20)':'Abalado (−1d20)'):({'music-hit':'+5 no ataque','music-crit':'+2 na margem de ameaça','music-range':'+9 m de alcance','stealth-block':'Furtividade impedida contra quem marcou até a próxima rodada'})[e.kind]||(cfTacticalKind(e.kind)?'+'+e.value+' · próximo '+({'tactic-roll':'teste','tactic-damage':'dano','tactic-heal':'cura'})[e.kind]:e.kind==='cover'?'Sem deslocamento · −5 em ataques':e.kind==='visibility'?'Visibilidade '+e.value:e.kind==='fear'?'+5 contra Presença Perturbadora':e.kind==='initiative'?'+5 Iniciativa':e.kind==='defense'?'+'+e.value+' Defesa':(e.value>=0?'+':'')+e.value+(e.kind==='dice'?'d20':'')+(e.skill?' · '+e.skill:!e.once&&e.period==='round'?' · testes da rodada':' · próximo teste'));
function cfAllyEffectMarkup(a){
 const effects=cfIncoming(a);
 if(!effects.length)return '';
 return '<div class="cf-tools cf-target-effects">'+effects.map(e=>'<small><b>'+safe(e.name)+'</b> · '+safe(cfEffectText(e))+'</small>').join('')+
 cfVisibilityMarkup(a,a.id)+cfTacticalMarkup(a,a.id)+(cfEffectDefense(a)?'<small>Defesa: '+(10+Math.max(0,Number(a.attributes?.agi)||0)+cfEffectDefense(a))+' · base 10 + AGI + efeitos</small>':'')+
 (effects.some(e=>e.kind==='defense'&&e.once)?'<button type="button" class="btn sm" data-cf-ally-received="'+safe(a.id)+'">Ataque recebido</button>':'')+
 (effects.some(e=>e.kind==='fear')?'<button type="button" class="btn sm" data-cf-ally-fear="'+safe(a.id)+'">Vontade · Presença Perturbadora</button>':'')+'</div>';
}
let cfIncomingPanelStamp='';
function cfRenderIncoming(){
 if(!fighterList)return;
 const effects=cfIncoming(),id='d20xCombatantIncomingPanel';let panel=by(id);
 if(!effects.length){if(panel)panel.remove();cfIncomingPanelStamp='';return;}
 const stamp=JSON.stringify([effects,state.d20xCombatantVisibilityBase]);
 if(panel&&stamp===cfIncomingPanelStamp)return;
 if(!panel){panel=document.createElement('div');panel.id=id;panel.className='cf-tools cf-target-effects';fighterList.before(panel);}
 cfIncomingPanelStamp=stamp;
 panel.innerHTML='<strong>Efeitos de Combatente</strong>'+effects.map(e=>'<small><b>'+safe(e.name)+'</b> · '+safe(cfEffectText(e))+' <button type="button" class="btn sm" data-cf-incoming-remove="'+safe(e.id)+'" aria-label="Encerrar efeito">×</button></small>').join('')+
 cfVisibilityMarkup(state)+cfTacticalMarkup(state)+(effects.some(e=>e.kind==='defense'&&e.once)?'<button type="button" data-cf-incoming-defense>Ataque recebido</button>':'')+
 (effects.some(e=>e.kind==='fear')?'<button type="button" data-cf-incoming-fear>Rolar Vontade · Presença Perturbadora</button>':'');
}
window.D20X_COMBATANT_EFFECTS={points:cfEffectPoints,dice:cfEffectDice,defense:cfEffectDefense,immobile:cfEffectImmobile,consume:cfConsumeEffect,tacticalValue:cfTacticalValue,takeTactical:cfTakeTactical,expire:cfExpireEffects,allyMarkup:cfAllyEffectMarkup,render:cfRenderIncoming};
const cfOriginalSkillRows=nexOfficialSkillRows;
nexOfficialSkillRows=function(name){return [...cfOriginalSkillRows.apply(this,arguments),...cfEffectPoints(state,name)];};
const cfOriginalExtraRows=nexOfficialExtraSkillRows;
nexOfficialExtraSkillRows=function(name){return [...cfOriginalExtraRows.apply(this,arguments),...cfEffectDice(state,name)];};
const cfOriginalDefense=nexB100Defense;
nexB100Defense=function(){return cfOriginalDefense.apply(this,arguments)+cfEffectDefense(state);};
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-music-apply]');if(!b)return;
 const a=b.dataset.musicId==='self'?state:state.d20xAllies?.find(x=>String(x.id)===b.dataset.musicId),e=a&&cfIncoming(a).find(x=>x.id===b.dataset.musicApply);
 const base=b.parentElement.querySelector('[data-music-base]').valueAsNumber;
 if(!e||!Number.isFinite(base)||e.kind==='music-crit'&&(base<1||base>20)||e.kind==='music-range'&&base<0)return toast('Confira o valor base.');
 const total=e.kind==='music-crit'?Math.max(1,base-e.value):base+e.value;
 a.d20xCombatantEffects=cfIncoming(a).filter(x=>x.id!==e.id);save();window.D20X_REFRESH_ALLIES?.();cfRenderIncoming();cfResult(e.name,cfEffectText(e),'Base '+base+' · '+cfEffectText(e),total);
});
const cfOriginalSpeed=d20xConditionSpeed;
d20xConditionSpeed=function(n){return cfEffectImmobile(state)?0:cfOriginalSpeed.apply(this,arguments);};
const cfOriginalItemSpaces=nexItemEffectiveSpaces;
nexItemEffectiveSpaces=function(item){return item?.nexMuniciadorReserve?0:cfOriginalItemSpaces.apply(this,arguments);};
document.addEventListener('click',e=>{
 const btn=e.target.closest?.('[data-cf-incoming-remove],[data-cf-incoming-defense],[data-cf-incoming-fear],[data-cf-ally-received],[data-cf-tactic-roll]');
 if(!btn)return;
 if(btn.hasAttribute('data-cf-tactic-roll')){
  const actor=btn.dataset.cfTacticActor==='self'?state:(state.d20xAllies||[]).find(a=>a.id===btn.dataset.cfTacticActor);
  const kind=btn.dataset.cfTacticRoll,bonus=actor&&cfTacticalValue(actor,kind);
  const formula=btn.closest('.cf-tactical-form')?.querySelector('[data-cf-tactic-formula]')?.value;
  if(!bonus||!String(formula||'').trim())return toast('Informe uma fórmula de dados.');
  const roll=weaponDice(formula);if(!roll)return toast('Fórmula de dados inválida.');
  const source=cfTacticalRows(actor,kind).map(row=>row.name).join(' + ');
  cfTakeTactical(actor,kind);
  cfResult((actor===state?'':actor.name+' · ')+source+' · '+({roll:'Teste',damage:'Dano',heal:'Cura'})[kind],roll.expression+' + '+bonus,roll.detail+' + '+bonus+' ('+source+')',roll.total+bonus,roll);
  if(actor!==state)window.D20X_REFRESH_ALLIES?.();
 }
 else if(btn.hasAttribute('data-cf-incoming-remove'))state.d20xCombatantEffects=cfIncoming().filter(x=>x.id!==btn.dataset.cfIncomingRemove);
 else if(btn.hasAttribute('data-cf-incoming-defense'))cfConsumeEffect(state,'',true);
 else if(btn.hasAttribute('data-cf-ally-received')){const a=(state.d20xAllies||[]).find(x=>x.id===btn.dataset.cfAllyReceived);if(a)cfConsumeEffect(a,'',true);}
 else if(btn.hasAttribute('data-cf-incoming-fear')){const points=cfEffectPoints(state,'Vontade',true).filter(x=>x.name==='Aura de Confiança').reduce((sum,x)=>sum+x.value,0);if(points&&state.skills?.Vontade)cfTest('Presença Perturbadora','Vontade',null,points);}
 save();renderStats();cfRenderIncoming();
});
const cfReloadMap=()=>((state.nexAutoChoices??={}).cfReloads??={});
const cfAmmoMap=()=>((state.nexAutoChoices??={}).cfAmmoRemaining??={});
function d20xAmmoCapacity(item,d){
 const name=norm(d.name||item.name);
 const preset=[[/espingarda de cano duplo/,2],[/pistola pesada/,10],[/revolver compacto/,5],[/fuzil de precisao/,1],[/fuzil de caca/,4],[/fuzil de assalto/,30],[/submetralhadora/,20],[/metralhadora/,50],[/espingarda/,6],[/revolver/,6],[/pistola/,12],[/bazuca/,1]];
 const hit=preset.find(([re])=>re.test(name));return hit?hit[1]:Math.max(0,Math.min(999,Math.trunc(Number(item.d20xAmmoCapacity)||0)));
}
function d20xIsShuriken(item,d){return /^shuriken$/.test(norm(d.name||item.name).trim());}
function d20xUsesAmmo(item,d){if(state.d20xAmmoCounting===true&&d20xIsShuriken(item,d))return true;const required=norm(d.ammo||d.ammunition);return state.d20xAmmoCounting===true&&!item.firearm&&(/fogo|disparo/i.test(d.kind||''))&&!/nao precisa de municao|sem municao/.test(norm(d.description||''))&&!!required&&!/^(?:—|-|nenhuma|nao informado)$/.test(required);}
function d20xAmmoUI(item,d){
 if(!d20xUsesAmmo(item,d))return '';
 const id=safe(item.id),gun=/fogo/i.test(d.kind||''),rec=cfLoaded(item.id),capacity=d20xAmmoCapacity(item,d);
 const candidates=d20xIsShuriken(item,d)?[item]:(state.items||[]).filter(a=>compatibleAmmo(d,a));
 const choices=candidates.map(a=>'<option value="'+safe(a.id)+'"'+(String(a.id)===String(d.ammoItemId||'')?' selected':'')+'>'+safe(a.name)+' · '+stock(a)+' pacote(s)</option>').join('');
 const reserve='<label>Munição <select data-d20x-ammo-select>'+choices+'</select></label>';
 const capacityInput=gun&&!capacity?'<label>Capacidade <input data-d20x-ammo-capacity type="number" min="1" max="999" value="'+safe(item.d20xAmmoCapacity||'')+'"></label>':'';
 const burst=gun&&(/submetralhadora|fuzil de assalto|metralhadora/.test(norm(d.name||item.name))||/ferrolho[ -]automatico/.test(norm(JSON.stringify(d.modifiers||[]))))?'<label><input type="checkbox" data-d20x-burst> Rajada · 10 tiros</label>':'';
 return '<div class="d20x-ammo-controls"><strong>Contagem de munição</strong>'+reserve+capacityInput+(gun?'<span>Carregada: '+safe(rec?.loaded||0)+'/'+safe(capacity||'?')+'</span><button type="button" data-d20x-reload="'+id+'">Recarregar</button>':'<small>Um disparo por ataque.</small>')+burst+(!candidates.length&&!rec?.loaded?'<small>Adicione munição compatível no inventário.</small>':'')+'</div>';
}
function d20xLooseAmmo(item,d){
 if(d20xIsShuriken(item,d))return item;
 const list=(state.items||[]).filter(a=>compatibleAmmo(d,a));
 return list.find(a=>String(a.id)===String(d.ammoItemId||''))||list[0]||null;
}
function d20xAvailableLoose(ammo){if(!ammo)return 0;const size=/foguete/i.test(norm(ammo.name))?1:/^shuriken$/i.test(norm(ammo.name).trim())?10:20,map=state.nexAutoChoices?.cfAmmoRemaining||{},rec=map[String(ammo.id)],available=stock(ammo)*size;if(rec&&rec.packSize!==size)return 0;return rec?Math.max(0,Math.min(available,rec.remaining+(stock(ammo)-rec.stock)*size)):available;}
function d20xSpendLoose(ammo){
 if(!ammo)return false;
 const size=/foguete/i.test(norm(ammo.name))?1:/^shuriken$/i.test(norm(ammo.name).trim())?10:20,map=cfAmmoMap(),id=String(ammo.id),available=stock(ammo)*size;
 let remaining=map[id]?Math.max(0,Math.min(available,map[id].remaining+(stock(ammo)-map[id].stock)*size)):available;
 if(remaining<1)return false;
 const before=Math.ceil(remaining/size);remaining--;const used=before-Math.ceil(remaining/size);
 if(used)rainSpend(ammo,used);
 if(remaining>0)map[id]={remaining,packSize:size,stock:stock(ammo)};else delete map[id];
 return true;
}
function cfLoaded(id){return state.nexAutoChoices?.cfReloads?.[String(id)];}
function cfReloadWeapon(weapon,ammo,capacity,packSize){
 const item=find(weapon.id);
 if(!item||!ammo||!compatibleAmmo(detail(item),ammo)||!Number.isInteger(capacity)||capacity<1||capacity>999||!Number.isInteger(packSize)||packSize<1||packSize>999)return null;
 const prev=cfLoaded(weapon.id),loaded=Math.max(0,Number(prev?.loaded)||0);
 if(loaded>capacity||state.nexAutoChoices?.rainUnits?.[ammo.id]||state.nexAutoChoices?.b189InventoryDuration?.[ammo.id])return null;
 if(prev&&prev.ammoId!==String(ammo.id)&&loaded>0)return null;
 const map=cfAmmoMap(),id=String(ammo.id),available=Math.max(0,stock(ammo))*packSize;
 let remaining=available;
 if(map[id]){
  if(map[id].packSize!==packSize)return null;
  remaining=Math.max(0,Math.min(available,map[id].remaining+(stock(ammo)-map[id].stock)*packSize));
 }
 const transfer=Math.min(capacity-loaded,remaining);
 if(!transfer)return null;
 const beforePacks=Math.ceil(remaining/packSize);remaining-=transfer;
 const packsUsed=beforePacks-Math.ceil(remaining/packSize);
 if(packsUsed>0)rainSpend(ammo,packsUsed);
 if(remaining>0)map[id]={remaining,packSize,stock:stock(ammo)};else delete map[id];
 const record={capacity,loaded:loaded+transfer,ammoId:id,ammoName:ammo.name,ammoSnapshot:{...ammo,nexInfo:ammo.nexInfo?{...ammo.nexInfo}:undefined}};
 cfReloadMap()[weapon.id]=record;return record;
}
function cfConsumeShot(id){const r=cfLoaded(id);if(r&&r.loaded>0){r.loaded--;return true;}return false;}
const cfAmmoTypes=()=>[...new Set([...models.filter(i=>i.section==='Munições'&&!i.missingParameters).map(i=>i.name),...(state.items||[]).filter(i=>i.category==='Munição').map(i=>i.name)])];
function cfAddReserveAmmo(name){
 if(!cfAmmoTypes().includes(name))return false;
 const existing=(state.items||[]).find(i=>i.nexMuniciadorReserve&&i.category==='Munição'&&i.name===name);
 if(existing){existing.quantity=stock(existing)+1;if(existing.nexInfo)existing.nexInfo.quantity=existing.quantity;return true;}
 const model=models.find(i=>i.name===name&&i.section==='Munições'),stored=(state.items||[]).find(i=>i.name===name&&i.category==='Munição'),tier=model?stat(model,'Categoria'):stored?detail(stored).tier:'0';
 (state.items??=[]).push({id:'cf-ammo-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name,category:'Munição',quantity:1,spaces:0,equipped:false,nexMuniciadorReserve:true,nexInfo:{quantity:1,spaces:0,tier:tier||'0',baseTier:tier||'0',ammoType:name}});
 return true;
}

// Registros de jogo integrados aos documentos já existentes na mesa de investigação.
const cfPredictionModes=['Investigação','Perseguição','Furtividade'];
function cfNarrativePage(title,caption,body,src){
 const docs=state.d20xDocuments??=[];
 if(!Array.isArray(docs))return;
 let doc=docs.find(d=>d.type===0&&d.cfJournal===title&&Array.isArray(d.pages)&&d.pages.length<100);
 if(!doc){doc={type:0,name:title,cfJournal:title,pages:[],at:0};docs.push(doc);}
 const i=doc.pages.length;doc.pages.push([caption,body]);
 if(src){doc.pageImages??=[];doc.pageImages[i]=[{src,x:50,y:70,w:65}];}
 return doc;
}
function cfRecordingPhotos(){
 return (Array.isArray(state.d20xDocuments)?state.d20xDocuments:[]).flatMap((d,i)=>d.type===7&&Array.isArray(d.desktopPhotos)?d.desktopPhotos.filter(p=>p?.id&&typeof p.src==='string'&&/^data:image\/(?:webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(p.src)).map(p=>({id:i+':'+p.id,label:(d.name||'Notebook')+' · '+(p.name||'Imagem'),photo:p})):[]);
}
function cfDistortedCopy(src){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{try{
   const scale=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
   const tiny=document.createElement('canvas'),canvas=document.createElement('canvas');
   tiny.width=Math.max(1,Math.round(w/25));tiny.height=Math.max(1,Math.round(h/25));canvas.width=w;canvas.height=h;
   tiny.getContext('2d').drawImage(img,0,0,tiny.width,tiny.height);
   const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(tiny,0,0,w,h);
   // Deslocamento de faixas: efeito visual fictício, não ferramenta de anonimização.
   for(let y=0;y<h;y+=16){const d=(Math.floor(y/16)%3-1)*Math.round(w*.08);if(d){ctx.drawImage(canvas,0,y,w,Math.min(16,h-y),d,y,w,Math.min(16,h-y));}}
   resolve(canvas.toDataURL('image/webp',.75));
  }catch(err){reject(err);}};
  img.onerror=reject;img.src=src;
 });
}
function cfPredictionEnd(s,r){delete s.premonitorio;delete s.predictionMode;delete s.predictionAuto;delete r.ocPrediction;delete r.predictionRecord;delete r.predictionReady;delete r.predictionChosen;}
function cfDeviceSkill(name){
 const attr=(cfHas('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[name])||(name==='Ocultismo'&&cfHas('Olhar Sinistro')?'pre':name==='Vontade'&&nexOfficialPassiveBonuses().rational?'int':state.skills?.[name]?.attr)||SKILL_DATA.find(x=>x[0]===name)?.[1];
 return ['int','pre'].includes(attr);
}
function cfControls(n,weapons,originSource,recordId){
 const r=state.nexAutoRoundUses||{},s=state.nexAutoSceneUses||{},k=cfKey(n),unit=cfUnit();
 const note=t=>'<small>'+safe(t)+'</small>',status=t=>'<strong>'+safe(t)+'</strong>';
 if(state.class==='Especialista'&&specRequirement(n))return note('Requer '+specRequirement(n)+'.');
 const req=combatCardRequirement(n,originSource,recordId);if(req)return note('Requer '+req+'.');
 const act=(key,label,cost=0,off=false,alt=false)=>'<button type="button" data-cf="'+key+'"'+(alt?' class="cf-alt"':'')+(off?' disabled':'')+'>'+safe(label+(cost?' · '+cfCost(cost)+' '+unit:''))+'</button>';
 const classCard=(cfPowers.has(n)||specialistPowers.has(n)||occultPowers.has(n))&&!(n==='Sentido Tático'&&tacticalCardGeneral(originSource,recordId));
 const pick=(key,label,list,index=0)=>{
  const fixed=key!=='ammo'&&list.length===1&&(classCard||key==='skill')&&String(list[0]?.id??list[0])!=='';
  return '<label'+(fixed?' class="cf-fixed-choice"':'')+'>'+safe(label)+(fixed?'<small>'+safe(list[0].label??list[0])+'</small>':'')+'<select data-cf-field="'+key+'"'+(fixed?' hidden aria-hidden="true" style="display:none!important"':'')+'>'+list.map((x,i)=>'<option value="'+safe(x.id??x)+'"'+(i===(fixed?0:index)?' selected':'')+'>'+safe(x.label??x)+'</option>').join('')+'</select></label>';
 };
 const pair=(a,b)=>'<div class="cf-pair">'+a+b+'</div>';
 const weapon=(list,buttons)=>list.length?pick('weapon','Arma',list)+buttons:note('Equipe uma arma compatível no inventário.');
 const skill=(label='Perícia',preferred='Atletismo')=>{
  const list=Object.keys(state.skills||{}).sort((a,b)=>a.localeCompare(b,'pt-BR'));
  return pick('skill',label,list,list.indexOf(preferred));
 };
 const physical=()=>bestAttribute('for','agi');
 const recipients=cfRecipientList(),recipient=(label='Aliado')=>pick('recipient',label,[{id:'',label:'Sem ficha vinculada'},...recipients]);
 const groupRecipients=()=>recipients.length?'<div class="cf-target-effects"><small>Aliados beneficiados</small>'+recipients.map(a=>'<label><input type="checkbox" data-cf-recipient value="'+safe(a.id)+'"> '+safe(a.label)+'</label>').join('')+'</div>':note('Cadastre os aliados ou selecione fichas locais para aplicar os benefícios.');
 const received=n=>recipients.flatMap(a=>cfRecipientEffects(a).filter(e=>e.name===n).map(e=>note(a.label+' · '+cfEffectText(e)))).join('');
 const activeRecipients=n=>recipients.filter(a=>cfRecipientEffects(a).some(e=>e.name===n));
 const manage=n=>activeRecipients(n).length?pick('removeRecipient','Encerrar no alvo',activeRecipients(n))+act('cfRemoveTarget','Encerrar efeito',0,false,true):'';
 const numberField=(key,label,value,min=0,max=999)=>'<label>'+safe(label)+'<input type="number" data-cf-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+safe(value)+'"></label>';

 const used=()=>status('Usado nesta cena');
 const melee=weapons.filter(w=>w.melee),range=weapons.filter(w=>!w.melee);
 const C=state.nexAutoChoices||{},int=nexB150Attribute('int');
 const field=(key,label,placeholder='Nome')=>'<label>'+safe(label)+'<input type="text" maxlength="80" data-cf-field="'+key+'" placeholder="'+safe(placeholder)+'"></label>';
 const automatic=(action,key,label,opts,selected)=>choices(key,label,[{id:'',label:'Selecione'},...opts],selected).replace('<select ','<select data-passive-choice="'+action+'" ');
 const choices=(key,label,opts,selected)=>pick(key,label,opts,opts.findIndex(x=>String(x.id??x)===String(selected)));
 const skills=Object.keys(state.skills||{}).sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const roundUsed=()=>status('Usado nesta rodada');
 const elements=['Sangue','Morte','Conhecimento','Energia'];
 const elemental=()=>choices('element','Elemento',elements,C.ritualElement);
 const rituals=(state.rituals||[]).filter(x=>x.id&&window.NEX_TRAIL_RITUAL_AVAILABLE?.(x)!==false);
 const active=state.ritualToolkit?.active||[];
 const opts=list=>list.map(x=>({id:x.id,label:x.name+(x.version&&x.version!=='Normal'?' · '+x.version:'')}));
 const cast=(list=rituals,label='Conjurar')=>list.length?pick('ritual','Ritual',opts(list))+act('ocCast',label):note('Nenhum ritual compatível aprendido.');
 const match=rituals.filter(x=>x.element===C.ritualElement);
 const pre=nexB150Attribute('pre');
 const mental=()=>bestAttribute('int','pre');
 const nonattack=skills.filter(x=>!['Luta','Pontaria'].includes(x));
 const locked=Math.max(0,Number(state.ritualToolkit?.flageloLockedPV)||0);
 switch(n){
 case 'Predador Perfeito':return r[k]?(r.cfPredatorReady?status('Ação adicional disponível')+weapon(weapons,act('arcPredadorStrike','Usar ação extra · atacar'))+act('arcPredadorOther','Consumir em outra ação de dano',0,false,true):roundUsed()):act('arcPredador','Ativar ação padrão adicional',5)+note('Use apenas para causar dano.');
 case 'Golpes de Arena':{
  const last=r.arcLastMelee;
  if(!last||last.natural===1||last.used)return note('Realize um ataque corpo a corpo e confirme o acerto no resultado.');
  return status('Último ataque: '+last.name+' · '+last.attack)+field('target','Mesmo alvo','Nome do alvo atingido')+note('Confirme que o ataque acertou antes de usar.')+weapon(melee,act('arcArena','Confirmar acerto e atacar',2))+pick('maneuver','Manobra',['Agarrar','Derrubar','Desarmar','Empurrar','Quebrar'])+act('arcManobra','Confirmar acerto e rolar manobra',2);
 }
 case 'Treinamento Militarizado':{
  const count=Number(arcPrep().d20xExercise||0);
  return status('Reserva · '+count+' × 1d8')+note('Exercitar-se no interlúdio: d8 em vez de d6. Ative uma reserva para o próximo teste físico ou dano.')+(count?act('arcExerciseArm',arcPrep().d20xExerciseArmed?'Desativar próximo bônus':'Ativar próximo bônus')+act('arcExercicio','Gastar 1 reserva e rolar dano extra · 1d8',0,false,true):'');
 }
 case 'Assassinato Furtivo':return status('Ativo · +1 dado de Ataque Furtivo')+note('No resultado de um Ataque Furtivo que acertou, confirme o acerto para trocar os dados furtivos por d8 pagando 2 '+unit+'.');
 case 'Especialista em Matar':{
  const max=Number(state.nex)>=85?4:Number(state.nex)>=55?3:Number(state.nex)>=25?2:1;
  const splits=[];for(let i=1;i<=max;i++)for(let a=0;a<=i;a++)splits.push({id:a+':'+(i-a),label:'Ataque +'+4*a+' · Dano +'+4*(i-a)+' · '+cfCost(i+1)+' '+unit});
  return pick('split','Distribuir bônus',splits)+weapon(weapons,act('arcMatar','Rolar ataque'));
 }
 case 'Análise Conturbada':return (s.arcAnalise?status('Ativo · +'+s.arcAnalise+' em testes de INT e PRE · até o fim da cena'):act('arcAnalise','Rolar 1d6 e aplicar na ficha'))+field('target','Aliado voluntário')+act('arcAnaliseAlly','Rolar efeito para aliado',0,false,true)+(s.arcAnaliseAllies||[]).map(x=>note(x.name+' · +'+x.value+' em INT/PRE · −'+x.value+' SAN')).join('');
 case 'Profissão Perigo':{
  if(state.nexAutoMissionUses?.arcProfissao)return status('Usado nesta missão');
  const items=arcExchangeItems(),old=items[0],list=old?arcOperational().filter(x=>arcCompatibleExchange(old,x)):[];
  return items.length?pick('arcOld','Sacrificar 1 unidade',items.map(x=>({id:x.id,label:x.name+' · '+detail(x).tier+' · '+(detail(x).effectiveSpaces??detail(x).spaces)+' espaço(s)'})))+pick('arcNew','Novo item',list.map(x=>({id:arcCatalogId(x),label:arcItemLabel(x)})))+act('arcProfissao','Trocar item',4):note('Adicione equipamento ao inventário.');
 }
 case 'Quase Novo':{
  const items=arcRecords(),item=items[0];
  return items.length?pick('arcRepair','Equipamento',items.map(x=>({id:x.id,label:x.name})))+
  '<label>PV após reparo normal<input data-cf-field="arcPV" type="number" min="0" max="9999" value="'+(item?.arcItemPV??0)+'"></label><label>PV máximos do item (0 = não informado)<input data-cf-field="arcMaxPV" type="number" min="0" max="9999" value="'+(item?.arcItemPVMax??0)+'"></label>'+
  pick('arcMod','Modificação temporária',[{id:'',label:'Nenhuma'},...arcModOptions(item).map(x=>({id:x.id,label:x.name}))])+act('arcQuase','Realizar manutenção · +10 PV')+(items.filter(x=>x.arcQuaseMod||Number.isFinite(x.arcItemPV)).map(x=>note(x.name+' · '+(x.arcItemPV??'—')+' PV'+(x.arcQuaseMod?' · '+(window.NEX_ITEM_MODS.improvements.find(m=>m.id===x.arcQuaseMod)?.name||x.arcQuaseMod)+' até o próximo interlúdio':''))).join('')):note('Adicione equipamento ao inventário.');
 }
 case 'Farmacêutico de Campo':{
  const kits=arcKits(),meds=arcMeds(),count=Number(state.nexAutoInterludeUses?.arcPharma||0);
  if(!kits.length)return note('É necessário um kit de Medicina no inventário.');
  return pick('arcKit','Kit de Medicina',kits.map(x=>({id:x.id,label:x.name+' · '+(x.arcKitUses||0)+'/3 usos'})))+pick('arcMed','Medicamento',meds.map(x=>({id:arcCatalogId(x),label:arcItemLabel(x)+' · '+cfCost(2+2*arcTier(stat(x,'Categoria')))+' '+unit})))+note(count?'Fabricação adicional: gasta uma ação de interlúdio.':'Primeira fabricação deste interlúdio: sem gastar ação.')+act('arcPharma','Fabricar medicamento');
 }
 case 'Liturgia de Fortalecimento Ritualístico':{
  if(int<2||pre<2)return note('Requer INT 2 e PRE 2.');
  const selected=rituals.filter(x=>arcLiturgias().includes(String(x.id))),available=rituals.filter(x=>!arcLiturgias().includes(String(x.id)));
  return selected.map(x=>status(x.name+' · +2 na DT até o próximo interlúdio')).join('')+(available.length?pick('ritual','Ritual',opts(available))+act('arcLiturgia','Fortalecer ritual',2):!rituals.length?note('Aprenda um ritual.'):'');
 }
 case 'Terrores Noturnos':{
  const night=arcNight();if(!night)return note('O teste de 1d100 acontece ao dormir no interlúdio.');
  if(!night.bad)return status('Bons sonhos · '+night.result);
  if(night.used)return status('Uso do pesadelo consumido · −'+night.loss+' SAN');
  if(night.ritualId)return status('Ritual escolhido: '+night.name+' · conjure uma vez até o próximo interlúdio')+act('arcNightCast','Conjurar ritual');
  if(night.power){
   const desc=window.NEX_POWER_DESCRIPTION_BY_NAME?.[night.power.toLocaleLowerCase('pt-BR')]||'';
   if(night.power==='Surto Temporal')return status(night.power)+note(desc)+act('arcNightUsePower','Ganhar ação padrão adicional',3);
   if(night.power==='Potencial Reaproveitado')return status(night.power)+note(desc)+act('arcNightUsePower','Confirme sucesso na resistência · +2 '+unit+' temporários');
   if(night.power==='Anatomia Insana')return status(night.power)+note(desc)+act('arcNightUsePower','Rolar proteção contra crítico ou ataque furtivo · 1d4');
   return status('Poder escolhido: '+night.power)+note(desc)+'<label>Custo desta ativação conforme a regra (PE/PD)<input type="number" data-cf-field="arcNightCost" min="0" max="99" value="0"></label>'+act('arcNightUsePower','Registrar uso único e descontar custo')+note('Efeitos contextuais são resolvidos com o mestre.');
  }
  return status('Pesadelo · −'+night.loss+' SAN · descanso precário')+pick('arcNightRitual','Ritual elegível',arcNightRituals().map(x=>({id:x.key,label:x.name+' · '+x.element+' · '+x.circle+'º círculo'})))+act('arcNightRitual','Escolher ritual')+pick('arcNightPower','Ou poder paranormal',arcNightPowerList())+note('Confira os pré-requisitos do poder antes de confirmar a escolha.')+act('arcNightPower','Escolher poder');
 }
 }
 if(ppPowers.has(n)){
  const aff=ppAffinity(n),last=ppLast(),resists=['Fortitude','Reflexos','Vontade'];
  const num=(key,label,v=15,min=0,max=999)=>'<label>'+safe(label)+'<input type="number" data-cf-field="'+key+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
  const resist=()=>pick('skill','Resistência',resists);
  const charges=Number(C.vitalityCharges||0);
  const reroll=last?.rolls?.map((x,i)=>({id:String(i),label:'Dado '+(i+1)+' · '+x})).filter((x,i)=>last.rolls[i]<10)||[];
  const dt=ppDt('pre')+(aff?5:0);
  const fixed=()=>status('Ativo · +'+(aff?2:1)*Math.floor(state.nex/5)+' '+unit+' máximos');
  switch(n){
   case 'Aprender Ritual':{
    const learned=state.nexAutoLearnedPower?.[recordId];
    if(learned){const ritual=rituals.find(x=>x.catalogKey===learned);return ritual?status(ritual.name+' · '+ritual.circle+'º círculo')+cast([ritual]):status('Aprendizado utilizado');}
    if(!recordId)return;
    const list=ppLearnList().map(x=>({id:x.key,label:x.name+' · '+x.element+' · '+x.circle+'º'}));
    return list.length?pick('learn','Ritual até o '+ppCap()+'º círculo',list)+act('ppLearn','Aprender ritual'):note('Nenhum ritual elegível disponível.');
   }
   case 'Expansão de Conhecimento':{
    const picks=C.b50ClassGrants?.[n]||[],limit=aff?2:1,rows=ppGrants();
    const list=rows.filter(x=>!picks.includes(x.key)&&!cfHas(x.name)).map(x=>({id:x.key,label:x.name+' · '+x.cat}));
    return picks.slice(0,limit).map(key=>status(rows.find(x=>x.key===key)?.name||'Poder concedido')).join('')+(picks.length<limit&&list.length?pick('grant','Poder de outra classe',list)+act('ppGrant','Adquirir poder')+note('Confira os requisitos da escolha.'):'');
   }
   case 'Resistir a Elemento':return automatic('ppRes','element','Elemento protegido',elements,C.resistElement)+(C.resistElement?status('Ativo · RD '+(aff?20:10)+' · '+C.resistElement):'');
   case 'Percepção Paranormal':return !reroll.length||last?.used?.percepcaoParanormal?note('Faça um teste de busca de pistas com algum dado abaixo de 10.'):status(last.name+' · '+last.rolls.join(', '))+pick('die','Dado abaixo de 10',reroll)+(aff&&reroll.length>1?pick('other','Segundo dado',[{id:'',label:'Não repetir'},...reroll]):'')+act('ppRepeat','Repetir seleção');
   case 'Precognição':return status('Ativo · +2 Defesa e resistências'+(aff?' · Imune a Desprevenido':''));
   case 'Visão do Oculto':return status('Ativo · +5 Percepção · Visão no escuro'+(aff?' · Ignora camuflagem':''));
   case 'Afortunado':return status('Ativo · Repete um resultado 1'+(aff?' · inclui d20':' · exceto d20'));
   case 'Campo Protetor':return (r.ppShield?status('Esquiva +5 nesta rodada'):act('ppShield','Esquivar com +5',1))+(aff&&r.ppShield?act('ppReflex','Reflexos com +5')+note('Se o sucesso reduziria o dano à metade, ignore o dano.'):'');
   case 'Causalidade Fortuita':return !aff&&s.causalidadeFound?status('Pista encontrada nesta cena'):pair(skill('Buscar pista','Investigação'),num('dt','DT original'))+act('ppClue','Rolar com DT −5')+(!aff?act('ppFound','Registrar pista encontrada',0,false,true):'');
   case 'Golpe de Sorte':return status('Ativo · +1 na margem de ameaça'+(aff?' · +1 no multiplicador':''));
   case 'Manipular Entropia':return field('pool','Dados do outro ser','Ex. 8 13 17')+field('indices',aff?'Posições a repetir':'Posição a repetir',aff?'Ex. 1 3':'Ex. 1')+act('ppEntropy','Repetir dados',2);
   case 'Encarar a Morte':return status(C.actionScene?'Limite de ação · +'+(aff?3:1)+' '+unit:'Fora de cena de ação')+act('ppAction',C.actionScene?'Encerrar cena de ação':'Iniciar cena de ação');
   case 'Escapar da Morte':return s.escaparPV?used():Number(state.pvCurrent)>0?(aff?act('ppAvoid','Evitar dano letal antes de aplicá-lo')+note('Para dano massivo, aplique o dano e use o poder com 0 PV.'):note('Disponível ao chegar a 0 PV sem dano massivo.')):act('ppEscape',aff?'Ficar com 1 PV · dano massivo':'Ficar com 1 PV');
   case 'Potencial Aprimorado':return fixed();
   case 'Potencial Reaproveitado':return r.reaproveitado?roundUsed():act('ppTemp','Passei na resistência · +'+(aff?3:2)+' '+unit+' temporários');
   case 'Surto Temporal':return (aff?r:s).surtoTemporal?(aff?roundUsed():used()):act('ppSurge','Ganhar ação padrão',3);
   case 'Anatomia Insana':return aff?status('Imune aos efeitos de críticos e ataques furtivos'):act('ppAnatomy','Verificar proteção · 1d4');
   case 'Arma de Sangue':return aff||s.ppBlade?status((aff?'Permanente · 1d10':'Até o fim da cena · 1d6')+' de Sangue')+act('ppBladeHit','Rolar ataque e dano')+(r.ppExtra?roundUsed():act('ppExtra','Ataque adicional',1)):act('ppBlade','Manifestar arma · 1d6',2);
   case 'Sangue de Ferro':return status('Ativo · +'+2*Math.floor(state.nex/5)+' PV máximos'+(aff?' · +5 Fortitude · Imune a doenças e venenos':''));
   case 'Sangue Fervente':return automatic('ppFever','blood','Atributo',[{id:'for',label:'Força'},{id:'agi',label:'Agilidade'}],C.ppBloodAttr)+status(ppWounded()&&C.ppBloodAttr?'+'+(aff?2:1)+' em '+C.ppBloodAttr.toUpperCase():'Ativa enquanto estiver machucado.');
   case 'Sangue Vivo':return s.sangueVivoUsed&&!s.sangueVivo?used():!ppWounded()?note('Começa quando você fica machucado pela primeira vez na cena, com pelo menos 1 PV.'):status('Automático · +'+(aff?5:2)+' PV por rodada, até '+ppLimit()+' PV');
   case 'Espreitar da Besta':return status('Ativo · +'+(aff?10:5)+' Furtividade');
   case 'Instintos Sanguinários':return status('Faro e visão no escuro')+(aff?note('Imune a Flanqueado e Desprevenido.')+resist()+act('ppTrap','Resistir a armadilha com +5'):'');
   case 'Antecipar Vitalidade':return status('Cargas · '+charges+'/'+ppCharges())+(charges<ppCharges()?skill()+act('ppVital','Rolar com +1d20'):'')+(charges?act('ppSleep','Dormir · remover até '+(aff?2:1)+' carga(s)',0,false,true):'');
   case 'Aura de Pavor':return status('Vontade · DT '+dt)+(s.ppFear?note('Alvo · '+s.ppFear)+pick('fearTarget','Alvo da resistência',String(s.ppFear).split(',').map(x=>x.trim()))+'<label>Resultado de Vontade (opcional para aliado local)<input type="number" data-cf-field="will" min="-99" max="999"></label>'+act('fearCheck','Resolver resistência')+act('ppEndFear','Encerrar efeito',0,false,true):'')+recipient('Alvo local')+field('target',aff?'Outros alvos separados por vírgulas':'Alvo externo')+act('ppFear','Ativar aura',2)+(state.nexAutoDayUses?.b50AuraTargets?.length?act('ppDay','Novo dia',0,false,true):'');
   case 'Absorver Conhecimento':return field('question','Pergunta à fonte escrita')+act('ppRead','Consultar fonte',1)+(C.ppResearch?note(C.ppResearch.question)+(C.ppResearch.answer?note(C.ppResearch.answer):field('answer','Resposta da fonte','Resposta')+act('ppAnswer','Guardar resposta')):'')+(aff?act('ppOther',C.absorverOutro?'Alvo atual · outra pessoa (−1 '+unit+')':'Aplicar desconto de toque em outra pessoa',0,false,true):'');
   case 'Apatia Herege':return last&&resists.includes(last.name)&&!last.used?.b50Apatia?act('ppRetry','Repetir '+last.name+' contra medo',2):note('Faça uma resistência contra medo primeiro.');
   case 'Conexão Empática':return s.conexaoEmpatica?status('Conectado · '+(s.ppDevice||'Dispositivo'))+(aff?pick('skill','Teste relacionado ao dispositivo',skills.filter(cfDeviceSkill))+act('ppDeviceTest','Rolar com +5'):'')+(s.devicePending?note('Mensagem enviada: '+s.devicePending)+field('answer','Resposta do mestre','Resposta recebida')+act('deviceNote','Receber resposta'):field('question','Mensagem ao dispositivo','Pergunta ou mensagem')+act('deviceAsk','Enviar mensagem'))+(s.deviceNotes||[]).slice(-2).map(note).join('')+act('ppDisconnect','Desconectar',0,false,true):field('device','Dispositivo elétrico ligado em contato')+act('ppConnect','Conectar na cena',2);
   case 'Valer-se do Caos':return pair(skill(),num('dt','DT do teste'))+act('ppChaos','Rolar com dado do caos')+note('Falha ou dado do caos até '+(aff?2:5)+' custa 1d4 SAN.');
   case 'Ferro Maculado':return C.ppAmmo?status('Próximo disparo · +'+C.ppAmmo.die+' de Sangue')+weapon(ppWeapons().filter(w=>w.id===C.ppAmmo.id),act('attack','Disparar'))+act('ppDiscard','Descartar munição preparada',0,false,true):weapon(ppWeapons(),act('ppAmmo','Preparar munição · 2 PV'));
   case 'Placas Sanguinolentas':return (r.placasDefense?status('Defesa +'+r.placasDefense+' nesta rodada'):note('Bônus igual ao círculo'+(aff?' + 2':'')+'.'))+cast(rituals.filter(x=>x.element==='Sangue'),'Conjurar ritual de Sangue');
   case 'Foco Gravitacional':{
    const list=(state.items||[]).filter(i=>nexItemChoiceEligible('gravidadeItem',i)).map(x=>({id:String(x.id),label:x.name}));
    if(!list.length)return note('Adicione um equipamento ao inventário.');
    return Array.from({length:aff?3:1},(_,i)=>choices('gravity'+i,'Equipamento '+(i+1),[{id:'',label:'Nenhum'},...list],ppGravity()[i]||'').replace('<select ','<select data-passive-choice="ppGravity" ')).join('')+(ppGravity().length?status('Ativo · 0 espaços enquanto guardado'):'')+(ppGravity().length?act('ppShift','Verificar deslocamento ao empunhar · 1d4'):'');
   }
   case 'Ácido Corrosivo':{
    const list=melee.filter(x=>!x.hand);
    return s[k]?status('+'+(aff?4:2)+' ataque · +'+(aff?10:5)+' dano químico')+weapon(melee.filter(x=>s.ppAcid?x.id===s.ppAcid:x.hand),act('attack','Atacar'))+(s.ppAcid?note('Se a arma não for amaldiçoada, retire-a do inventário ao fim da cena.'):''):pick('acid','Aplicar em',[{id:'hand',label:'Ataque desarmado'},...list])+act('ppAcid','Ativar até o fim da cena',1);
   }
   case 'Conexão Comunicativa':return choices('count','Outros portadores em até 90 m',Array.from({length:100},(_,i)=>({id:String(i),label:i+' · +'+(2*i)})),String(C.comunicativaCount||0)).replace('<select ','<select data-passive-choice="ppNetworkCount" ')+status('Resistência à comunicação dos Alheios: +'+(2*(Number(C.comunicativaCount)||0)))+resist()+act('ppNetwork','Rolar resistência');
   case 'Transmissão de Perícia':return s.transmissaoSkill?status(s.transmissaoSkill.skill+' · atributo '+s.transmissaoSkill.attr+' · treino +'+s.transmissaoSkill.training+' · até o fim da cena')+act('ppBorrowRoll','Rolar perícia recebida'):skill('Perícia do portador')+pair(num('value','Atributo',3,0,9),pick('rank','Treinamento',['0','5','10','15']))+act('ppBorrow','Receber perícia',2);
   case 'Transmissão de Poder':{
    const list=[...ppPowers].filter(x=>x!==n&&!cfHas(x)&&x!=='Aprender Ritual'&&x!=='Expansão de Conhecimento');
    return s.transmittedPower?status('Até o fim da cena · '+s.transmittedPower+(s.transmittedDonor?' · '+s.transmittedDonor:'')):list.length?field('donor','Portador conectado ao Sino')+pick('gift','Poder do portador',list)+act('ppReceive','Receber até o fim da cena',3)+note('Confirme os requisitos e o alcance na mesa.'):note('Nenhum poder disponível para receber.');
   }
   case 'Escudo Espiral Temporal':return !aff&&r[k]?roundUsed():pick('shield','Ataque recebido',['Munição · RD 20','Corpo a corpo · RD 10'])+num('damage','Dano recebido',10,1)+act('ppBlock','Calcular dano restante',2)+note('Não se aplica a Energia. Dano ao item de ataque corpo a corpo · '+(aff?20:10)+' químico.');
   case 'Sangue Corrosivo':return s[k]?act('ppCorrode','Reagir · '+(aff?2:1)+'d10 de Sangue'):act('ppCorrosive','Ativar até o fim da cena',1);
   case 'Sangue Prazeroso':return !ppWounded()?note('RD 5 ao ficar machucado.'):status('Ativo · RD 5 geral')+(aff?(s.prazerosoTemp?used():act('ppPleasure','Receber 20 PV temporários')):'');
   case 'Instrumento Elétrico de Combate':{
    const i=(state.items||[]).find(x=>x.nexB189Instrument);
    return !i?act('ppBind','Vincular instrumento ao inventário'):i.equipped?status('Artes · 2d8 + '+pre+' de Energia')+weapon(weapons.filter(x=>x.id===String(i.id)),act('attack','Atacar'))+(aff?note('Escolha os alvos em alcance curto.'):''):(window.NEX_WEAPON_PROFICIENCY?.({...detail(i),section:'Armas'})?.allowed===false?note('Vinculado · requer proficiência em armas táticas para equipar.'):act('ppEquip','Equipar instrumento'));
   }
   case 'Sobrepor Imprevisível':return r.ppRolls?r.ppRolls.map((v,i)=>act('ppChoose'+i,'Dado '+(i+1)+' · '+(v%2?'−':'+')+v)).join(''):r.sobrepor?status('Iniciativa · '+(r.ppInit>0?'+':'')+(r.ppInit||0)+' nesta rodada'):act('ppInitiative','Rolar '+(aff?2:1)+'d20',2);
   case 'Traço de Inconsistência':{const photos=cfRecordingPhotos();return (aff?status('Automático · identidade e voz irreconhecíveis nas gravações de jogo'):note('Reação: distorce a identidade registrada em imagem digital.'))+field('recording','Nome do registro fictício','Ex.: câmera do corredor')+(photos.length?pick('recordingPhoto','Imagem do Notebook (opcional)',[{id:'',label:'Somente registro de jogo'},...photos]):'')+act('ppDistort',aff?'Salvar registro afetado':'Distorcer registro',aff?0:2)+(state.nexAutoMissionUses?.traceRecords||[]).slice(-3).map(x=>note(x)).join('')+note('Registros vão para a mesa de investigação. Imagem selecionada gera uma cópia com efeito visual; o original é preservado.');}
   case 'Dead Man Switch':{
    const list=skills.filter(x=>Number(state.skills[x].training)>=5);
    return !ppWounded()?note('Disponível enquanto estiver machucado.'):!list.length?note('Treine uma perícia para emprestar.'):pick('recipient','Aliado em alcance médio',[{id:'',label:'Outro participante na mesa'},...recipients.filter(x=>x.actor)])+field('target','Ou nome na mesa')+pick('skill','Perícia treinada',list)+act('ppShare','Registrar empréstimo')+(s.ppLoans||[]).map(x=>note(x.target+' · '+x.skill+' +'+x.rank)).join('');
   }
   case 'Grilhões de Lodo':return status('Raio 9 m · Fortitude DT '+Math.max(...['for','agi','int','vig','pre'].map(ppDt)))+(s.ppMud?act('ppMudHit','Rolar dano novamente'):act('ppMud','Ativar área e rolar dano',2));
   case 'Salto de Dados':return (s.ppJump?status('Alquebrado e Frustrado nesta cena'+(s.ppStun?' · Pasmo por '+s.ppStun+' rodada(s)':'')):'')+(C.b150Checkpoint?status('PV '+C.b150Checkpoint.pv+' · '+unit+' '+C.b150Checkpoint.pe+' · SAN '+C.b150Checkpoint.san)+act('ppRestore','Restaurar recursos',3)+act('ppClear','Excluir marcador',0,false,true):act('ppSave','Criar marcador · '+(aff?'1 ano':'1 dia'),2));
  }
 }
 if(generalPowers.has(n)||arcClassSharedControls.has(n)){
  const numberField=(key,label,base=0,min=0,max=999)=>'<label>'+safe(label)+'<input data-cf-field="'+key+'" type="number" min="'+min+'" max="'+max+'" value="'+base+'"></label>';
  const grant=NEX_OFFICIAL_GRANTED_SKILLS[n]||(n==='Apaixonado por Veículos'?'Pilotagem':'');
  const trained=grant?status('Ativo · '+grant+' · '+(Number(state.skills[grant]?.training)>0||nexOfficialGrantedSkillRows(grant,0).some(x=>x.name===n&&x.value===2)?'+2':'Treinado')):'';
  
  const rule=generalTests[n];
  if(rule){
   const [list,,cost,label]=rule;
   return trained+(list.length>1?pick('skill','Perícia',list):!list.length?skill('Perícia','Pilotagem'):'')+act('generalTest',label,cost)+
    (n==='Doutor em Emergências'?numberField('amount','Cura ou PV temporários do item')+act('doctor','Somar 1d8 ao item'):'');
  }
  switch(n){
   case 'Detector de Mentiras':return trained+numberField('lieTotal','Enganação de quem está mentindo', '',-999,999)+'<output data-lie-result aria-live="polite">Penalidade de −10</output>';
   case 'Pai de Pet':return trained+pair(automatic('pet','pet1','1ª perícia',nonattack,C.petSkill1),automatic('pet','pet2','2ª perícia',nonattack,C.petSkill2))+(C.petSkill1&&C.petSkill2?status('Ativo · +2 nas duas perícias'):'');
   case 'Parceiro':return C.parceiro?status(contactRows().find(x=>x.id===C.partnerId)?.name||C.parceiro)+act('partner',contactRows().some(x=>x.id===C.partnerId)?'Ver aliado':'Vincular em Extras')+act('partnerOff','Desvincular',0,false,true):field('ally','Aliado aprovado pelo mestre','Nome do aliado')+pick('partnerType','Tipo de aliado',['Humano','Animal','Paranormal','Outro'])+act('partner','Registrar aliado');
   case 'Provisões de Emergência':return state.nexAutoMissionUses?.provisoes?status('Usado nesta missão')+'<button type="button" class="btn sm" data-nex-auto-resource="novaMissao">Nova missão</button>':pick('supply','Suprimento no interlúdio',[{id:'',label:'Selecione'},...nexUtilityCatalog(true).map(i=>({id:i.key,label:i.name+' · '+['0','I','II','III','IV'][i.tier]}))])+act('supplies','Repor no inventário');
   case 'Meditação Ocultista':{
    const limit=maxValues().peLimit;
    return state.nexAutoInterludeUses?.meditacao?status('Usado neste interlúdio')+act('meditateReset','Novo interlúdio',0,false,true):pick('factor','Condição de descanso',['Precária','Normal','Confortável','Luxuosa'].map((label,i)=>({id:[1,2,6,8][i],label:label+' · +'+limit*[1,2,6,8][i]+' '+unit})),1)+act('meditate','Meditar');
   }
   case 'Foco em Perícia':{
    const selected=C.focoPericiaById?.[recordId]??(nexFocusRecords()[0]?.key===recordId?C.focoPericia:'');
    const list=nonattack.filter(x=>generalTrained(x)&&(x===selected||!nexFocusSelectedSkills().includes(x)));
    if(!recordId)return;
    return list.length?automatic('focus','focus','Perícia treinada',list,selected)+(list.includes(selected)?status('Ativo · +1d20 em '+selected):''):note('Treine uma perícia diferente de Luta e Pontaria.');
   }
   case '<Habilidade> Aprimorada':{
    if(!recordId)return;
    const id=state.nexAutoEnhancements?.[recordId],list=rituals.filter(x=>/Reflexos|Fortitude|Vontade/i.test(window.NEX_RITUAL_TOOLS?.ritualInfo?.(x)?.resistance||x.resistance||''));
    const chosen=rituals.find(x=>String(x.id)===id);
    return (chosen?status(chosen.name+' · +'+nexEnhancedRitualDT(chosen)+' na DT'):'')+(list.length?automatic('improve','ritual','Ritual com resistência',opts(list),id):'')+field('ability','Ou habilidade com resistência')+numberField('baseDT','DT atual sem o bônus',15)+act('improveAbility','Calcular DT da habilidade')+(String(id||'').startsWith('ability:')?note(id.slice(8)+' · +'+generalEnhancement(id)+' na DT'):'');
   }
   case 'Atlético':return trained+status('Deslocamento · '+generalSpeed()+' m');
   case 'Dedos Ágeis':return trained+(r[k]?roundUsed():act('steal','Furtar · ação livre'));
   case 'Especialista em Emergências':return trained+(r[k]?roundUsed():act('drawMed','Sacar medicamento · ação livre'));
   case 'Interrogador':return trained+field('target','NPC')+act('question','Coagir · ação padrão')+(s[k]||[]).map(note).join('');
   case 'Estigmado':return numberField('amount','Dano mental de medo',1,1)+act('stigma','Receber em PV');
   case 'Inventário Organizado':{const saved=(state.items||[]).filter(i=>Number(i.spaces)===0.5).reduce((sum,i)=>sum+Math.max(0,Number(i.quantity??1))*0.25,0);return status('Ativo · +'+int+' espaços de carga · '+saved.toLocaleString('pt-BR')+' espaço(s) economizado(s) em itens pequenos')+note('Carga: '+(window.NEX_CARRY?.used()??0)+' / '+(window.NEX_CARRY?.capacity()??0)+'. Itens de 0,5 ocupam 0,25.');}
   case 'Observador':return trained+status('Ativo · +'+int+' Intuição');
   case 'Palavras de Devoção':return trained+note('Até '+(2*pre)+' participantes na cena.')+(s.palavrasDevocao?status('RD 5 · Mental até o fim da cena'):act('devote','Ativar RD mental 5',3));
   case 'Personalidade Esotérica':return trained+status('Ativo · +3 '+unit+' máximos');
   case 'Persuasivo':return trained+numberField('penalty','Penalidade do pedido (valor absoluto)',5,1)+act('persuade','Persuadir com penalidade reduzida');
   case 'Proativo':return trained+(s.proativoExtra?status('Ação padrão extra no primeiro turno')+act('spendProactive','Usar ação extra'):note('19 ou 20 em qualquer dado de Iniciativa concede uma ação padrão extra no primeiro turno.'));
   case 'Racionalidade Inflexível':return status('Ativo · INT '+nexB150Attribute('int')+' em Vontade'+(nexB150PeAttr()?' · recurso definido pela trilha':' e no cálculo de '+unit+' · Total '+maxValues().pe));
   case 'Talentoso':return trained+numberField('dt','DT para impressionar',15)+act('impress','Impressionar com Artes');
   case 'Vitalidade Reforçada':return status('Ativo · +'+Math.floor(state.nex/5)+' PV máximos · +2 Fortitude');
   case 'Vontade Inabalável':return status('Ativo · +'+Math.floor(state.nex/10)+' '+unit+' máximos · +2 Vontade');
   case 'Adaptação Climática':return status('Ativo · +2 Fortitude · Calor ou frio extremo · dano final 0 PV')+numberField('weatherDamage','Dano por calor ou frio extremo',0)+act('climate','Resolver dano climático');
   case 'Esquiva Tática':return r.esquivaTatica?roundUsed():act('dodge','Usar segunda esquiva');
   case 'Sentido Tático':if(tacticalCardGeneral(originSource,recordId))return status('Imune a Desprevenido')+(recipients.length?recipient('Alvo vinculado'):'')+field('target','Alvo que sofreu dano')+act('markTarget','Impedir Furtividade',2)+(r.generalTargets||[]).map(x=>status(x+' · não pode se esconder de você nesta rodada')).join('');break;
   case 'Tratamento de Emergência':return note('Ação de NPC · Maria. O alvo fica fraco ao perder os PV temporários.')+(recipients.some(a=>a.actor)?pick('recipient','Aliado local',[{id:'',label:'Outro alvo'},...recipients.filter(a=>a.actor)]):'')+field('target','Nome para alvo externo')+act('npcTreatment','Rolar 2d10+10 PV temporários')+(s[k]||[]).map(note).join('');
   case 'Arte da Música Macabra':return (recipients.length?recipient('Aliado vinculado'):'')+field('target',recipients.length?'Ou beneficiário na mesa':'Beneficiário')+pick('benefit','Próxima ação',['+5 no dano','+2 na margem de ameaça','+5 no ataque','+9 m de alcance'])+act('music','Conceder efeito',2)+(s.generalMusic?note(s.generalMusic)+act('endMusic','Limpar registro',0,false,true):'');
   case 'Movimentação Tática':return status(generalSpeed()+' m → '+2*generalSpeed()+' m')+act('doubleMove','Mover até cobertura ou inimigo',1);
   case 'Entrada Triunfal':return state.nexAutoSessionUses?.entradaTriunfal?status('Usado nesta sessão'):pick('skill','Primeiro teste',skills.filter(x=>x!=='Furtividade'))+act('entryTest','Rolar com +1d20')+field('ally','Ou transferir a um aliado')+act('entryAlly','Transferir +1d20',0,false,true);
   case 'Cicatrizes Expostas':return s.generalScars?status('+1d8 no dano do mesmo tipo · −1d20 em Vontade e calma')+act('scarAlert','Rolar teste de calma com Vontade')+act('scarDie','Rolar 1d8 para outro dano')+act('scarOff','Encerrar',0,false,true):act('scarOn','Ativar até o fim da cena');
   case 'Ruído de Comunicação':return recipient('Alvo local')+field('target','Alvo externo (se necessário)')+skill('Perícia afetada','Vontade')+numberField('modifier','Modificador original em dados',1,-20,20)+pick('noiseMode','Aplicação',[{id:'new',label:'Efeito ainda não aplicado'},{id:'existing',label:'Efeito já incluído na rolagem'}])+act('noise','Inverter sinal',4)+(s.generalNoise||[]).map(note).join('')+received(n)+manage(n);
   case 'Muito Sorrateiro':return status('Ativo · +3 Furtividade')+(s[k]!=null?status('Visibilidade inicial · −'+s[k]):act('visibility','Reduzir visibilidade · 1d4'));
   case 'Especialista Esotérico':return cfHas('Domínio Esotérico')?cast(rituals,'Conjurar com até 3 catalisadores'):note('Requer Domínio Esotérico.');
   case 'Especialista em Armas Improvisadas':return status('Ativo · +1 dado de dano com armas improvisadas');
   default:if(grant&&!['Pai de Pet'].includes(n))return trained;
  }
 }
 switch(n){
 case 'Camuflar Ocultismo':return act('sigil',s.ocHidden?'Revelar sigilos':'Ocultar sigilos · ação livre',0,false,true)+cast(rituals,'Conjurar camuflado · +2 '+unit);
 case 'Envolto em Mistério':return pick('skill','Perícia',['Enganação','Intimidação'])+act('mystery','Rolar com +5')+note('Contra pessoas sem treinamento em Ocultismo.');
 case 'Especialista em Elemento':return automatic('element','element','Elemento',elements,C.ritualElement)+(C.ritualElement?status('Ativo · '+C.ritualElement+' · +2 na DT de resistência'):'');
 case 'Mestre em Elemento':return cfHas('Especialista em Elemento')&&C.ritualElement?status('Ativo · '+C.ritualElement+' · −1 '+unit):note('Escolha o elemento em Especialista em Elemento.');
 case 'Ritual Predileto':return rituals.length?automatic('favorite','ritual','Ritual',opts(rituals),C.favoriteRitual)+(rituals.some(x=>String(x.id)===C.favoriteRitual)?status('Ativo · '+rituals.find(x=>String(x.id)===C.favoriteRitual).name+' · −1 '+unit):''):note('Aprenda um ritual para escolher seu predileto.');
 case 'Ritual Potente':case 'Ritual Intenso':return status('Ativo · +'+(n==='Ritual Potente'?nexB150Attribute('int'):nexB150Attribute('pre'))+' em dano e cura');
 case 'Tatuagem Ritualística':return status('Ativo · −1 '+unit+' nos rituais pessoais que têm você como alvo');
 case 'Domínio Esotérico':return cast(rituals,'Conjurar com catalisadores');
 case 'Barreira do Oculto':case 'Grão-Mestre em Elemento':{
  const barrier=n==='Barreira do Oculto';
  if(!cfHas('Especialista em Elemento')||!C.ritualElement)return note('Escolha o elemento em Especialista em Elemento.');
  if(!barrier&&!cfHas('Mestre em Elemento'))return note('Requer Mestre em Elemento.');
  if(state.nex<(barrier?30:60))return note('Requer NEX '+(barrier?30:60)+'%.');
  return (!barrier&&s.grandBlood?act("grandBlood","Dano do aliado · +2d4 de Sangue"):"")+status(C.ritualElement+(barrier&&r.barreiraDefense?' · +'+r.barreiraDefense+' Defesa nesta rodada':''))+cast(match,barrier?'Conjurar com barreira':'Conjurar com efeito adicional');
 }
 case 'Fluxo de Poder':{
  if(Number(state.nex)<60)return note('Requer NEX 60%.');
  const list=opts(active.filter(x=>Number(x.upkeep)>0));
  return list.length<2?note('Mantenha dois rituais sustentados para usar este poder.'):pair(pick('a','Primeiro ritual',list.length===2?[list[0]]:list),pick('b','Segundo ritual',list.length===2?[list[1]]:list,1))+act('flux','Avançar 1 rodada dos dois');
 }
 case 'Reter Ritual de Combate':{
  const list=opts(active.filter(x=>!x.retained&&!/instant[aâ]ne/i.test(x.duration||'')));
  return act('retentionRule',C.ocRetentionRule?'Desativar regra opcional':'Ativar regra opcional de retenção',0,false,true)+(C.ocRetentionRule?(list.length?pick('active','Ritual ativo',list)+pair(act('line','Saiu da linha de efeito'),act('condition','Condição',1)):note('Nenhum ritual ativo para reter.')):'');
 }
 case 'Guiado pelo Paranormal':return s.guiadoParanormal?used():skill('Busca de pistas','Investigação')+act('guide','Investigar',2);
 case 'Identificação Paranormal':return act('identify','Rolar Ocultismo com +10');
 case 'Improvisar Componentes':return s.improvisarComponentes?used()+(s.ocImprovised?.success&&!s.ocImprovised.claimed?act('claimComponents','Registrar componentes encontrados · '+s.ocImprovised.element)+note('Confirme a disponibilidade com o mestre.'):s.ocImprovised?.success?status('Componentes registrados'):note('Falha no teste.')):pick('element','Elemento',elements)+act('improvise','Rolar Investigação · DT 15');
 case 'Intuição Paranormal':return note('Bônus automático · +'+nexB150Attribute(mental())+' ('+mental().toUpperCase()+')')+skill('Perícia','Investigação')+act('intuition','Facilitar investigação');
 case 'Deixe os Sussurros Guiarem':return s.sussurros?status('Ativo · +2 em investigação')+pair(skill('Perícia','Investigação'),'<label>DT do teste<input type="number" data-cf-field="dt" min="0" max="150" value="15"></label>')+act('whisperTest','Investigar com +2')+act('whisperOther','Outro teste (sem +2)')+act('whisperFail','Registrar falha externa · −1 SAN',0,false,true)+note('Qualquer falha durante a cena custa 1 SAN.'):act('whispers','Ativar na cena',2);
 case 'Estalos Macabros':return pick('target','Alvo',['Pessoa ou animal','Outro'])+act('snapOcc','Rolar Ocultismo',1);
 case 'Minha Dor me Impulsiona':return cfWounded()?pick('skill','Perícia',['Acrobacia','Atletismo','Furtividade'])+act('pain','Rolar com +1d6',1):note('Disponível após perder pelo menos 5 PV.');
 case 'Nos Olhos do Monstro':return s.b50Olhos?status(s.ocMonster||'Criatura observada')+choices('skill','Teste contra a criatura',nonattack,'Ocultismo')+act('monsterTest','Rolar com +5'):field('monster','Criatura observada')+act('monster','Observar',3);
 case 'Olhar Sinistro':return status('Ocultismo · Presença')+act('coerce','Coagir com Ocultismo');
 case 'Sentido Premonitório':{
  const mode=s.predictionMode||'Investigação',delayed=mode!=='Investigação';
  if(!s.premonitorio)return pick('predictionMode','Tipo de cena',cfPredictionModes)+act('predict','Antecipar a rodada',3);
  return status(mode+' · '+(r.ocPrediction?'Ativo nesta rodada':'Inativo nesta rodada'))+(r.ocPrediction?(mode==='Investigação'&&Number.isInteger(s.investigationRounds)?status('Urgência · '+s.investigationRounds+' rodadas restantes'):'')+(r.predictionRecord?note(r.predictionRecord):field('event','Evento / resultados revelados pelo mestre')+(mode==='Investigação'?numberField('urgency','Rodadas restantes reveladas',Number.isInteger(s.investigationRounds)?s.investigationRounds:1,0,99):'')+act('predictionRecord',delayed?'Confirmar resultados dos demais':'Revelar previsão'))+(delayed?(r.predictionChosen?status('Ação escolhida · '+r.predictionChosen):r.predictionReady?skill('Escolher perícia após os demais','Furtividade')+act('predictionAct','Rolar ação escolhida'):note('Aguarde os resultados dos demais antes de escolher sua ação.')):''):act('keepPrediction','Manter nesta rodada',1))+note('Manutenção automática de 1 '+unit+' ao avançar a rodada; encerre antes para não gastar.')+act('endPrediction','Encerrar',0,false,true);
 }
 case 'Sincronia Paranormal':{
  const missing=occultRequirement(n);
  if(missing)return note('Requer '+missing+'.')+(s.b50Sincronia?act('unsync','Encerrar vínculo',0,false,true):'');
  const left=Number(r.b50SincroniaLeft||0);
  if(!s.b50Sincronia)return act('sync','Vincular aliados',2);
  return (!r.b50SincroniaPaid?act('maintain','Manter nesta rodada',1):left?pair(pick('syncTarget','Aliado',[{id:'',label:'Outro participante na mesa'},...recipients.filter(x=>x.actor)]),pick('qty','Dados disponíveis',Array.from({length:left},(_,i)=>String(i+1))))+act('give','Destinar dados'):status('Dados distribuídos nesta rodada'))+status('Dados ainda não distribuídos: '+left)+(r.ocGiven||[]).map(x=>note('Destinado nesta rodada: '+x)).join('')+act('unsync','Encerrar vínculo',0,false,true);
 }
 case 'Traçado Conjuratório':return !s.tracado?act('trace','Traçar e entrar no símbolo',1):(C.insideTrace?status('+2 Ocultismo, resistências e DT dos rituais'):status('Fora do símbolo'))+act('step',C.insideTrace?'Sair do símbolo':'Entrar no símbolo');
 case 'Saúde Sobrenatural':return s.saude?used():act('health','Receber '+10*pre+' PV temporários',3);
 case 'Acostumado à Maldição de Elemento':{
  const eligible=ocCurseElements();
  return (eligible.length?automatic('curse','element','Elemento protegido',eligible,C.maldicaoElemento):note('Aprenda um ritual de 2º círculo do elemento.'))+(C.maldicaoElemento?status('Ativo · '+C.maldicaoElemento+' · 0 SAN por falha no preço da maldição')+pick('failedElement','Elemento da maldição',elements)+'<label>Perda de SAN da falha<input type="number" min="0" max="100" value="1" data-cf-field="amount"></label>'+act('curseFailure','Registrar falha no preço da maldição')+note('Outros efeitos da maldição permanecem.'):'' );
 }
 case 'Ferramentas Paranormais':{
  const items=(state.items||[]).filter(i=>nexItemChoiceEligible('paranormalItem',i)),selected=items.find(i=>String(i.id)===C.paranormalItem);
  return status('Ativo · 0 PE para ativar itens paranormais')+(items.length?automatic('paranormalItem','item','Item com categoria −I',opts(items),C.paranormalItem)+(selected?status(selected.name+' · categoria −I'):'')+pick('activateItem','Item para ativar',opts(items))+act('activateParanormal','Registrar ativação · 0 '+unit):note('Adicione um item paranormal ao inventário.'));
 }
 case 'Dominar Habilidade Ritualística':{
  const grants=C.b100TrailGrants||[],owned=grants.find(g=>g.owner===String(recordId)),options=ocGrantOptions();
  if(owned)return status('Habilidade concedida · '+N19_TRAIL_ABILITIES.Ocultista?.[owned.trail]?.[ocStages.indexOf(owned.nex)]?.[0])+note('Aquisições · '+ocRecords(n).length+'/3');
  return grants.length>=Math.min(3,ocRecords(n).length)?note('Todas as aquisições já foram utilizadas.'):options.length?pick('grant','Habilidade de outra trilha',options)+act('grantTrail','Adicionar habilidade'):note('Não há habilidades elegíveis.');
 }
 case 'Sinestesia Paranormal':{
  const day=state.nexAutoDayUses?.sinestesia,swaps=C.sinestesiaAttrs||{};
  if(day)return (Object.keys(swaps).length?status(Object.entries(swaps).map(([k,v])=>k+' → '+v.toUpperCase()).join(' · '))+act('sinExit','Sair da Membrana'):used())+act('sinDay','Novo dia',0,false,true);
  return pair(pick('skill1','1ª perícia',skills,0),pick('skill2','Trocar com',skills,1))+pair(pick('skill3','2ª perícia',skills,2),pick('skill4','Trocar com',skills,3))+act('sinStart','Ativar na Membrana danificada · 1d6 SAN');
 }
 case 'Flagelo Bem Aproveitado':return nexTrailIs('Ocultista','Flagelador',10)?status('Ativo · 1 PV por '+unit+' substituído em Poder do Flagelo'):note('Requer Poder do Flagelo.');
 case 'Recuperação Flagelante':{
  const uses=Number(state.nexAutoInterludeUses?.ocRecovery||0),limit=cfRecoveryLimit();
  return status('Usos no interlúdio · '+uses+'/'+limit+' · '+locked+' PV vinculados')+(locked&&uses<limit?'<label>Cura recebida de outra fonte<input type="number" min="1" max="'+locked+'" value="1" data-cf-field="amount"></label>'+act('recoverLocked','Aplicar cura recebida'):'')+(uses?act('refreshRecovery','Novo interlúdio',0,false,true):'');
 }
 case 'Explorador da Névoa':return s.nevoa?status(s.nevoaDiscount?'Ativo · −1 '+unit+' nos rituais': 'Membrana normal · usado nesta cena'):pick('membrane','Estado informado pelo mestre',['Normal','Danificada ou pior'])+act('mist','Examinar a Membrana',2);
 case 'Balística Avançada':return status('Ativo · +2 no dano com armas de fogo')+note('Proficiência em armas de fogo táticas.');
 case 'Ninja Urbano':return status('Ativo · +2 no dano com armas corpo a corpo e de disparo (exceto fogo)')+note('Proficiência em armas táticas dessas modalidades.');
 case 'Conhecimento Aplicado':return choices('skill','Perícia',skills.filter(x=>!['Luta','Pontaria'].includes(x)),'Investigação')+act('intSkill','Rolar com Intelecto',cfKnowledgeCost());
 case 'Hacker':return status('Ativo · +5 em invasão de sistemas')+act('tech','Rolar Tecnologia com +5');
 case 'Mãos Rápidas':return act('crime','Rolar Crime como ação livre',1);
 case 'Mochila de Utilidades':{
  const items=(state.items||[]).filter(i=>nexItemChoiceEligible('utilidadesItem',i)&&Number(i.quantity??1)>0);
  const current=items.find(i=>nexItemSelected('utilidadesItem',i));
  return items.length?automatic('bag','item','Item beneficiado',items.map(i=>({id:i.id,label:i.name})),C.utilidadesItem)+
    (current?status('Ativo · '+current.name+' · '+nexItemEffectiveSpaces(current)+' espaço(s) por unidade · categoria −I'):''):note('Adicione um item que não seja uma arma ao inventário.');
 }
 case 'Movimento Tático':return r.movimentoTatico?status('Ativo até o fim do turno · sem penalidade de escalada ou terreno difícil')+numberField('distance','Distância do trecho (m)',3,1,150)+act('tacticalDistance','Calcular deslocamento')+ (r.tacticalDistance?note(r.tacticalDistance):''):act('move','Ativar até o fim do turno',1);
 case 'Na Trilha Certa':return pair(skill('Próximo teste','Investigação'),pick('steps','Pistas consecutivas',Array.from({length:20},(_,i)=>String(i+1))))+act('clueDice','Rolar com +1d20',1);
 case 'Nerd':return s.nerd?used():act('nerd','Rolar Atualidades · DT 20',2);
 case 'Pensamento Ágil':return r.pensamentoAgil?roundUsed():skill('Perícia de busca','Investigação')+act('search','Procurar outra pista',2);
 case 'Perito em Explosivos':{const bonus=int*(nexHasUnlockedTrailAbility('Fogo Amigo')&&nexHasDirectPower('Perito em Explosivos')?2:1);return status('Ativo · +'+bonus+' na DT · até '+bonus+' alvo(s) excluído(s)');}
 case 'Primeira Impressão':return s.firstImpression?used():status('Ativo · +2d20 no primeiro teste social da cena');
 case 'Flashback':{
  const list=Object.keys(NEX12_ORIGIN_MAP||{}).filter(x=>x!==state.origin);
  const current=C.flashbackOrigin,selected=list.includes(current);
  return automatic('flashback','origin','Origem adicional',list,selected?current:'')+(selected?status('Ativo · '+NEX12_ORIGIN_MAP[current].ability)+note('Use a habilidade concedida na própria lista de Habilidades. Nenhuma perícia de origem adicional é concedida.'):'');
 }
 case 'Acolher o Terror':return status('Ativo · +1 uso por sessão')+(state.nexAutoSessionUses?.acolherTerror?status('Uso extra registrado nesta sessão'):act('fear','Usar Entregar-se ao Medo · uso extra'));
 case 'Contatos Oportunos':{const ally=contactRecord();return ally?status('Aliado da missão · '+ally.name)+act('viewContact','Ver aliado em Extras')+pair(act('dismiss','Dispensar aliado',0,false,true),act('specMission','Nova missão',0,false,true)):act('recruit','Recrutar aliado · 1 ação de interlúdio')+note('Confirme a disponibilidade com o mestre.');}
 case 'Disfarce Sutil':return pair(act('disguise','Sem kit',1),act('kit','Com kit · +5',1));
 case 'Esconderijo Desesperado':return status('Ativo · sem penalidade de Furtividade por movimento normal')+
  pair('<label>DT para esconder-se<input type="number" min="0" max="150" data-cf-field="dt" placeholder="DT"></label>','<label>Visibilidade atual<input type="number" min="0" max="150" data-cf-field="visibility" value="'+safe(s.specVisibility??'')+'" placeholder="Opcional"></label>')+
  act('hide','Rolar Furtividade')+(s.specHideResult?status(s.specHideResult):'')+note('Informe DT e visibilidade da cena para calcular a redução de 2 no sucesso.');
 case 'Leitura Fria':return (state.nexAutoInterludeUses?.leituraFria?status('Usado neste interlúdio')+act('readReset','Novo interlúdio',0,false,true):
  pair(field('npc','NPC observado'),pick('omissions','Respostas omitidas',['0','1','2','3']))+act('read','Registrar leitura')+note('Faça três perguntas. Cada resposta omitida concede 2 '+unit+' temporários até o fim da missão.'))+
  ((state.nexAutoReadNPCs||[]).length?act('specMission','Nova missão',0,false,true):'');
 case 'Mãos Firmes':return act('steady','Rolar Furtividade com +1d20',2);
 case 'Plano de Fuga':return status('Ativo · Intelecto em Criar Obstáculos')+act('obstacle','Criar obstáculos com INT')+(s.b50PlanoAuto?status('Sucesso automático já usado na cena'):act('autoEscape','Sucesso automático',2));
 case 'Remoer Memórias':return s.remoerMemorias?used():act('memory','Rolar Intelecto · DT 15',2);
 case 'Resistir à Pressão':return C.cfPressure||s.pressao?status(r.pressaoBonus?'Rodada extra · +2 nas perícias':'Usado nesta investigação')+act('newCase','Nova investigação',0,false,true):act('pressure','Adicionar rodada com +2',5);
 case 'Uma Última Olhada':{
  const left=s.investigationRounds;
  if(!Number.isInteger(left))return '<label>Rodadas restantes da investigação<input data-cf-field="rounds" type="number" min="1" max="99" value="1"></label>'+act('investigationClock','Iniciar contagem');
  return status('Rodadas restantes · '+left)+(s.ultimaOlhada?note('Rodada adicional já concedida nesta cena.'):left===1?act('last','Adicionar última rodada',2):note('Disponível na última rodada.'))+note('Use Nova rodada para avançar a contagem.');
 }
 case 'Resgatar da Morte':{
  const treated=s.resgatarTargets||[];
  return (treated.length?note('Atendidos nesta cena · '+treated.join(', ')):'')+(Number(state.skills?.Medicina?.training||0)<10?note('Requer Medicina veterana.'):recipient('Aliado morrendo')+field('target','Outro personagem (se necessário)')+act('aid','Primeiros socorros · sucesso automático',2));
 }
 case 'Médico da Salvação':return nexTrailIs('Especialista','Médico de Campo',10)?status('Ativo · Paramédico usa d12 de cura')+
  pair(pick('dice','Cura',Array.from({length:state.nex>=99?4:state.nex>=65?3:state.nex>=40?2:1},(_,i)=>({id:i+2,label:(i+2)+'d12'}))),pick('patient','Alvo',['Aliado','Eu',...recipients.filter(x=>x.actor&&x.actor.pv!=null)]))+
  act('heal','Curar',2)+(r.medicoSalvacao?status('Ação de movimento já usada'):act('healMove','Curar como movimento',5)):note('Requer Paramédico.');
 case 'Veterano da Equipe de Trauma':return nexTrailIs('Especialista','Médico de Campo',40)?status('Até 3 condições por atendimento')+act('trauma','Abrir Equipe de Trauma'):note('Requer Equipe de Trauma.');
 case 'Armamento Pesado':return status('Ativo · Proficiência em Armas pesadas');
 case 'Proteção Pesada':return status('Ativo · Proficiência em Proteções pesadas');
 case 'Artista Marcial':return status('Ativo · Ataque desarmado · '+(state.nex>=70?'1d10':state.nex>=35?'1d8':'1d6')+' · '+martialAttribute().toUpperCase()+' automático')+act('unarmed','Rolar ataque desarmado');
 case 'Ataque de Oportunidade':return weapon(melee,act('opportunity','Reagir e atacar',1,cfAvailable()<cfCost(1)))+note('Use quando um alvo sair voluntariamente de uma posição adjacente.');
 case 'Ambidestria':case 'Combater com Duas Armas':{
  const opts=weapons.filter(w=>!w.hand&&!w.two),light=opts.filter(w=>w.light);
  const other=opts.filter(w=>w.id!==light[0]?.id);
  const active=r[k]?status(nexB189PairPenalty()?'−1d20 até a próxima rodada':'Ambidestria · sem penalidade')+act('endPair','Encerrar',0,false,true):'';
  return (light.length&&other.length?status(cfHas('Ambidestria')&&cfHas('Combater com Duas Armas')?'Dupla sem penalidade':'−1d20 em cada teste até a próxima rodada')+pair(pick('first','Arma leve',opts.length===2?[light[0]]:light),pick('second','Outra arma',opts.length===2?other:opts,opts.indexOf(other[0])))+act('dual','Atacar com as duas'):note('Equipe duas armas de uma mão, sendo pelo menos uma leve.'))+active;
 }
 case 'Combate Defensivo':return (r.b100Defensive?status('Ativo · +5 Defesa e −1d20 nos ataques'):note('Até a próxima rodada.'))+act('defend',r.b100Defensive?'Encerrar postura':'Ativar postura');
 case 'Golpe Demolidor':return note('Somente contra objetos ou na manobra quebrar.')+weapon(weapons,act('break','Rolar ataque e dano · +2 dados',1,cfAvailable()<cfCost(1)));
 case 'Golpe Pesado':return status('Ativo · +1 dado de dano com armas corpo a corpo empunhadas');
 case 'Incansável':return s.incansavel?used():note('Atributo automático · '+physical().toUpperCase())+skill()+act('investigate','Investigar',2,cfAvailable()<cfCost(2));
 case 'Presteza Atlética':return note('Atributo automático · '+physical().toUpperCase())+pair(skill(),'<label>DT do teste<input type="number" min="0" max="999" step="1" data-cf-field="dt" placeholder="DT"></label>')+recipient('Próximo aliado')+act('assist','Facilitar investigação',1,cfAvailable()<cfCost(1))+(s.cfAssistResult?status(s.cfAssistResult):note('Em caso de sucesso, o próximo aliado recebe também +1d20.'));
 case 'Reflexos Defensivos':return status('Ativo · +2 Defesa, Fortitude, Reflexos e Vontade');
 case 'Saque Rápido':{
  const guns=weapons.filter(cfCanReload),ammo=(state.items||[]).filter(a=>a.category==='Munição'&&stock(a)>0);
  const loaded=guns.map(g=>{const x=cfLoaded(g.id);return x?note(g.label+' · '+x.loaded+'/'+x.capacity+' unidades carregadas'):'';}).join('');
  return note('Sacar ou guardar itens é uma ação livre.')+loaded+(r['b100:Saque Rápido']?status('Recarga usada nesta rodada'+(r.cfReloadWeapon?' · '+r.cfReloadWeapon:'')):guns.length?pick('weapon','Arma',guns)+(ammo.length?pick('ammo','Munição',ammo.map(a=>({id:a.id,label:a.name+' · '+stock(a)+' pct.'})))+pair(numberField('capacity','Capacidade da arma',cfLoaded(guns[0].id)?.capacity||1,1),numberField('packSize','Unidades por pacote',cfHas('Chuva de Balas')?30:20,1))+act('reload','Recarregar como ação livre'):note('Adicione munição compatível no inventário.')):note('Equipe uma arma de disparo.'));
 }
 case 'Segurar o Gatilho':{
  const seq=r.cfChain;
  if(seq?.ended)return status('Sequência encerrada · '+(seq.reason||'fim da rodada'));
  const guns=weapons.filter(cfIsFirearm);
  if(!seq)return guns.length?pick('weapon','Arma de fogo',guns)+pair(field('target','Alvo da sequência'),'<label>Defesa do alvo<input type="number" min="0" max="999" step="1" data-cf-field="defense" placeholder="Defesa"></label>')+act('begin','Rolar primeiro ataque')+(Number.isFinite(r.cfLastFirearm?.attack)&&guns.some(w=>w.id===r.cfLastFirearm.id)?act('fromLast','Usar último ataque · '+r.cfLastFirearm.name):''):note('Equipe uma arma de fogo para usar Segurar o Gatilho.');
  if(!guns.some(w=>w.id===seq.id))return note('A arma de fogo da sequência não está equipada.')+act('stop','Encerrar sequência',0,false,true);
  if(!Number.isInteger(seq.defense))return note('A sequência anterior não possui Defesa registrada.')+act('stop','Encerrar sequência',0,false,true);
  const cost=cfSequenceCost(seq,r),over=Number(seq.spent||0)+cfCost(cost)>maxValues().peLimit;
  return status(seq.name+' · '+seq.target+' · Defesa '+seq.defense+' · '+seq.count+' ataque(s) no turno')+(over?note('Limite de '+unit+' atingido para esta sequência.'):act('repeat','Atacar novamente',cost,cfAvailable()<cfCost(cost)))+act('stop','Encerrar sequência',0,false,true);
 }
 case 'Sentido Tático':return s.sentidoTatico?status('Ativo · +'+nexSceneTacticalBonus()+' na Defesa e resistências até o fim da cena'):act('tactical','Ativar até o fim da cena',2);
 case 'Tanque de Guerra':return nexB100HeavyProtection()?status('Ativo · +2 Defesa e RD 2'):note('Equipe uma proteção pesada para receber o bônus.');
 case 'Tiro Certeiro':return status('Ativo · +'+nexB150Attribute('agi')+' no dano com armas de disparo')+note('A opção Alvo em combate corpo a corpo na arma de disparo ignora a penalidade de −5.');
 case 'Tiro de Cobertura':return recipient('Alvo')+pair('<label>Vontade do alvo<input type="number" min="0" max="999" step="1" data-cf-field="opposed" placeholder="Resultado"></label>',pick('danger','Situação do alvo',[{id:'0',label:'Normal'},{id:'5',label:'Ambiente perigoso (+5)'}]))+act('cover','Resolver Tiro de Cobertura',1,cfAvailable()<cfCost(1))+(r.cfCoverResult?status(r.cfCoverResult):note('Se vencer, o alvo não se desloca e recebe −5 nos ataques até seu próximo turno.'));
 case 'Caminho para Forca':return groupRecipients()+pair(act('sacrifice','Sacrifício · +2d20',1),act('draw','Chamar atenção · −2 visibilidade',1))+received(n)+manage(n);
 case 'Ciente das Cicatrizes':return pick('skill','Buscar pistas',['Luta','Pontaria'].filter(k=>specTraining(k)>=5))+(cfHas('Análise Combativa')?status('Análise Combativa · +5')+field('target','Ameaça (opcional)')+'<label>DT da investigação<input data-cf-field="dc" type="number" min="1" max="150" value="15"></label>': '')+act('clues','Investigar');
 case 'Correria Desesperada':return status('+3 m de deslocamento · +1d20 em fuga')+skill()+act('escape','Rolar fuga');
 case 'Engolir o Choro':return skill('Fuga ou Furtividade','Furtividade')+act('ignore','Rolar sem penalidades de condição');
 case 'Instinto de Fuga':return act('chase',state.nexAutoChoices?.chaseScene?'Encerrar perseguição':'Ativar perseguição · +2');
 case 'Mochileiro':return status('Ativo · +5 espaços de carga')+note('Pode receber o benefício de uma vestimenta adicional.');
 case 'Sem Tempo, Irmão':{
  const event=s.cfInvestigation;
  return event?status('Sucesso automático · '+event.total+' · '+event.name)+note('Usado nesta cena de investigação.')+act('resetInvestigation','Nova investigação',0,false,true):
   ((s.cfOccurredEvents||[]).length?note('Já ocorreram: '+s.cfOccurredEvents.join(', ')):'')+
   pick('event','Evento já ocorrido nesta cena',[{id:'',label:'Selecione'},...new Set(investigationEvents.filter(x=>x&&x!=='Sem evento'))])+act('registerEvent','Registrar evento ocorrido',0,false,true)+act('automatic','Facilitar investigação · evento extra 2d6');
 }
 case 'Valentão':return status('Intimidação · '+intimidationAttribute().toUpperCase()+' automático')+(s.cfScare?used():act('scare','Assustar como ação livre',1));
 case 'Marteladas':{
  const missing=hammerMissing();
  const dt=10+Number(maxValues().peLimit)+nexB150Attribute('for');
  return (missing.length?note('Requisitos pendentes · '+missing.join(', ')):status('Fortitude DT '+dt+' · metade do dano em caso de sucesso'))+
   act('hammer','Rolar três golpes',3);
 }
 case 'Vitalidade Sofrida':return status('Ativo · +'+nexSufferedVitalityBonus()+' PV máximos · Total '+maxValues().pv);
 case 'Combatente Esforçado':return status('Ativo · +'+nexCombatEffortBonus()+' '+unit+' máximos · Total '+maxValues().pe);
 case 'Aura de Confiança':case 'Parede de Carne':return status(n==='Aura de Confiança'?'Aliados a até 18 m · +5 em Iniciativa e contra Presença Perturbadora':'Aliados adjacentes · cobertura leve (+5 Defesa)')+recipient('Aliado no alcance')+act('cfApplyAura','Aplicar ao aliado')+received(n)+manage(n);
 case 'Guardião da Tropa':return status('Alcance: '+(guardCount()>=2?'curto':'aliado adjacente'))+recipient('Aliado protegido')+pick('redirectKind','Efeito antes de aplicar ao aliado',[{id:'pv',label:'Dano final (PV)'},...(state.d20xNoSanity?[]:[{id:'san',label:'Perda de SAN'}]),{id:'condition',label:'Condição'},{id:'none',label:'Nenhum (falhou)'}])+numberField('redirectValue','Quantidade final',0)+pick('redirectCondition','Condição (se aplicável)',['Abalado','Apavorado','Atordoado','Caído','Cego','Debilitado','Desprevenido','Enjoado','Enredado','Esmorecido','Exausto','Fatigado','Fraco','Frustrado','Imóvel','Inconsciente','Indefeso','Lento','Ofuscado','Paralisado','Pasmo','Surdo','Vulnerável'])+pick('outcome','Resultado',[{id:'full',label:'Completo'},{id:'partial',label:state.d20xNoSanity?'Falhou ou foi parcial':'Falhou ou foi parcial · recuperar 1 SAN'}])+act('redirect','Redirecionar para mim',2)+note('Aplique antes de descontar o efeito do aliado.');
 case 'Sacrificar os Joelhos':return s.b50Sucesso?status('Esforço Extra · sucesso automático'+(s.cfEffort?' · resolvido':'')):act('knees','Resolver Esforço Extra',2);
 case 'Paranoia Defensiva':return (s.paranoiaUsed?(s.paranoiaDefense?act('endDefense','Ataque recebido · encerrar +5 Defesa'):s.paranoiaSkill?status('+5 no próximo teste'):used())+recipient('Aliado presente')+pair(act('cfParanoiaDefense','+5 Defesa ao aliado'),act('cfParanoiaSkill','+5 no próximo teste do aliado'))+received(n):pair(act('defense','+5 Defesa',3),act('check','+5 em perícia',3))+note('Gaste uma rodada; depois escolha o benefício de cada aliado presente.'));
 case 'Apego Angustiado':return '<strong data-d20x-apego-status>'+safe(d20xApegoStatus())+'</strong><small data-d20x-apego-note>'+safe(d20xApegoInstruction())+'</small>';
 case 'Chuva de Balas':{
  const guns=weapons.filter(cfIsFirearm);
  const stored=state.items.filter(i=>!i.equipped&&i.category==='Arma'&&Number(i.quantity??1)>0&&/fogo/i.test(detail(i).kind)).map(i=>({id:String(i.id),label:i.name}));
  if(!rainStock().length)return note('Adicione munição de arma de fogo ao inventário.')+act('rainAmmo','Adicionar munição');
  return (guns.length?pick('weapon','Arma de fogo',guns):stored.length?pick('storedGun','Arma guardada',stored)+act('rainEquip','Equipar arma de fogo'):note('Equipe uma arma de fogo para atacar.')+act('rainGun','Adicionar arma'))+
   pick('ammo','Munição',rainStock().map(i=>({id:i.id,label:i.name})))+'<small data-rain-status></small>'+act('rainAmmo','Adicionar munição',0,false,true)+
   pair(act('track','Iniciar pacote',0,false,true),act('units','Contar por unidade',0,false,true))+act('untrack','Cancelar contagem',0,false,true)+
   '<label hidden>Pacotes a descartar<input data-cf-field="packs" type="number" min="1" step="1" value="1"></label>'+(guns.length?act('rain','Atacar'):'');
 }
 case 'Especialista em Proteção Leve':return nexLightProtectionBonus()?status('Ativo · +2 Defesa e Reflexos'):note('Equipe uma proteção leve para receber o bônus.');
 case 'Fôlego de Emergência':return s.folego?used():note('Ação de movimento · somente com ameaça presente.')+pair(act('recoverPV','Recuperar PV'),act('recoverPE','Recuperar '+unit));
 case 'Análise Combativa':{
  const targets=C.cfAnalyzedTargets||[];
  return status('+5 em Ciente das Cicatrizes')+(targets.length?pick('target','Ameaça investigada com sucesso',targets)+skill('Teste contra a ameaça')+act('analysis','Rolar com +2')+weapon(weapons,act('analysisStrike','Atacar a ameaça com +2')):note('Investigue uma ameaça com sucesso em Ciente das Cicatrizes para liberar +2 contra ela.'));
 }
 case 'Municiador Ambulante':{
  const reserve=state.nexAutoInterludeUses?.[k];
  return reserve==null?act('stock','Rolar pacotes de munição'):status('Reserva sem peso · '+reserve+' pacote(s)')+pick('ammoType','Tipo de munição',cfAmmoTypes())+act('consumePack','Transferir pacote ao inventário',0,!reserve||!cfAmmoTypes().length)+act('interlude','Novo interlúdio',0,false,true);
 }
 case 'Ripostar Ousado':return r[k]?status('+5 Defesa contra o ataque recebido')+weapon(melee,act('riposte','Inimigo errou · contra-atacar com +5'))+act('hit','Inimigo acertou',0,false,true):act('guard','Reagir · +5 Defesa',2);
 case 'Tiro Intuitivo':return status('Ativo · +2 na margem sem mirar')+weapon(range,act('enhanced','Potencializar e atirar',2));
 case 'Tática de Abordagem':{
  const pool=Number(state.nexAutoTaticaReserve||0);
  if(!pool)return state.nexAutoInterludeUses?.cfTacticalPlan?status('Reserva esgotada ou teste sem sucesso')+act('endPlan','Novo interlúdio',0,false,true):act('plan','Rolar Tática · DT 25');
  return status('Reserva · '+pool+'d6')+pick('qty','Dados a gastar',Array.from({length:Math.min(50,pool)},(_,i)=>String(i+1)))+pick('tacticRecipient','Participante',[{id:'self',label:'Eu'},...recipients])+pick('tacticType','Aplicar em',[{id:'roll',label:'Teste / ataque'},{id:'damage',label:'Dano'},{id:'heal',label:'Cura'}])+act('spend','Conceder bônus')+received(n)+act('endPlan','Novo interlúdio · encerrar reserva',0,false,true);
 }
 default:return null;
 }
}
const occultPowers=new Set(["Camuflar Ocultismo", "Criar Selo", "Envolto em Mistério", "Especialista em Elemento", "Ferramentas Paranormais", "Fluxo de Poder", "Guiado pelo Paranormal", "Identificação Paranormal", "Improvisar Componentes", "Intuição Paranormal", "Mestre em Elemento", "Ritual Potente", "Ritual Predileto", "Tatuagem Ritualística", "Transcender", "Treinamento em Perícia", "Deixe os Sussurros Guiarem", "Domínio Esotérico", "Estalos Macabros", "Minha Dor me Impulsiona", "Nos Olhos do Monstro", "Olhar Sinistro", "Sentido Premonitório", "Sincronia Paranormal", "Traçado Conjuratório", "Ritual Intenso", "Saúde Sobrenatural", "Acostumado à Maldição de Elemento", "Dominar Habilidade Ritualística", "Flagelo Bem Aproveitado", "Recuperação Flagelante", "Explorador da Névoa", "Sinestesia Paranormal", "Barreira do Oculto", "Reter Ritual de Combate", "Grão-Mestre em Elemento", "Liturgia de Fortalecimento Ritualístico", "Terrores Noturnos", "Catálogo de Criaturas Ambulante", "Meditação Ocultista", "Ruído de Comunicação"]);
const cfWounded=()=>Number(maxValues().pv)-Number(state.temporaryResources?.pv||0)-Number(state.pvCurrent)>=5;
function cfRecoveryLimit(){
 const rows=[...(state.powers||[]),...(state.n16?.abilities||[])].filter(x=>x.name==='Recuperação Flagelante'&&!x.homebrew);
 return Math.min(3,Math.max(1,new Set(rows.map((x,i)=>x.id||i)).size));
}
const specialistPowers=new Set(["Artista Marcial", "Balística Avançada", "Conhecimento Aplicado", "Hacker", "Mãos Rápidas", "Mochila de Utilidades", "Movimento Tático", "Na Trilha Certa", "Nerd", "Ninja Urbano", "Pensamento Ágil", "Perito em Explosivos", "Primeira Impressão", "Transcender", "Treinamento em Perícia", "Acolher o Terror", "Contatos Oportunos", "Disfarce Sutil", "Esconderijo Desesperado", "Especialista Diletante", "Flashback", "Leitura Fria", "Mãos Firmes", "Plano de Fuga", "Remoer Memórias", "Resistir à Pressão", "Médico da Salvação", "Resgatar da Morte", "Veterano da Equipe de Trauma", "Assassinato Furtivo", "Especialista em Matar", "Análise Conturbada", "Profissão Perigo", "Quase Novo", "Farmacêutico de Campo", "Adepto do Escuro", "Saudosista Hi-Tech", "Treinado nas Telas", "Doutor em Emergências"]);
const cfKnowledgeCost=()=>nexTrailIs('Especialista','Bibliotecário',10)?1:2;
const cfEligible=n=>nexGrantedClassPowers().some(p=>p.name===n)||['Chuva de Balas','Sem Tempo, Irmão','Marteladas'].includes(n)||ppPowers.has(n)||generalPowers.has(n)?true:state.class==='Ocultista'?occultPowers.has(n):state.class==='Combatente'?cfPowers.has(n):state.class==='Especialista'&&(specialistPowers.has(n)||cfPowers.has(n));
function updateLieTotal(box){
 const input=box?.querySelector('[data-cf-field="lieTotal"]'),out=box?.querySelector('[data-lie-result]');
 if(input&&out)out.textContent=input.value!==''&&input.validity.valid?'Enganação final · '+(Number(input.value)-10):'Penalidade de −10';
}
function cfUpdateCost(box){
 updateLieTotal(box);
 const update=(key,rows)=>{const e=box.querySelector('[data-cf-field="'+key+'"]');if(!e)return;const current=e.value; e.replaceChildren(...rows.map(x=>new Option(x.label,x.id)));if(rows.some(x=>String(x.id)===current))e.value=current;};
 const old=find(box.querySelector('[data-cf-field="arcOld"]')?.value);
 if(old)update('arcNew',arcOperational().filter(x=>arcCompatibleExchange(old,x)).map(x=>({id:arcCatalogId(x),label:arcItemLabel(x)})));
 const repair=find(box.querySelector('[data-cf-field="arcRepair"]')?.value);
 if(repair)update('arcMod',[{id:'',label:'Nenhuma'},...arcModOptions(repair).map(x=>({id:x.id,label:x.name}))]);
 if(box.querySelector('[data-rain-status]'))rainUpdate(box);
 if(box.querySelector('[data-cf="reload"]')){
  const gun=find(box.querySelector('[data-cf-field="weapon"]')?.value),sel=box.querySelector('[data-cf-field="ammo"]');
  if(gun&&sel){const old=sel.value;const list=(state.items||[]).filter(i=>compatibleAmmo(detail(gun),i));sel.replaceChildren(...list.map(a=>new Option(a.name+' · '+stock(a)+' pct.',a.id)));if(list.some(a=>String(a.id)===old))sel.value=old;box.querySelector('[data-cf="reload"]').disabled=!list.length;}
 }
 const steps=Number(box.querySelector('[data-cf-field="steps"]')?.value);
 const dice=Number(box.querySelector('[data-cf-field="dice"]')?.value);
 const label=(key,text,base)=>{
  const button=box.querySelector('[data-cf="'+key+'"]');
  if(button)button.textContent=text+' · '+cfCost(base)+' '+cfUnit();
 };
 if(steps)label('clueDice','Rolar com +'+steps+'d20',steps);
 if(dice){label('heal','Curar',dice);label('healMove','Curar como movimento',dice+3);}
}
function refreshCombatCards(){
 if(!fighterList)return;
 let changed=false;
 for(const card of fighterList.querySelectorAll('details[data-nex-ability-id]')){
  const n=card.dataset.nexAbilityId.split('|')[0];
  if(n!=='Chuva de Balas'&&n!=='Marteladas')continue;
  const panel=card.querySelector('.cf-tools');
  if(panel){panel.remove();changed=true;}
 }
 if(changed)cfRender();
}
function hammerMissing(){
 if(state.d20xTestSheet)return [];
 return [nexB150Attribute('for')<2?'FOR 2':'',!generalTrained('Luta')?'Luta treinada':'',!cfHas('Artista Marcial')?'Artista Marcial':''].filter(Boolean);
}
function workWeapons(){
 return [...new Set([...(window.NEX_ITEM_CATALOG?.items||[]).filter(i=>i.section==='Armas'&&!i.missingParameters),
  ...(state.items||[]).filter(i=>i.category==='Arma').map(i=>({...detail(i),section:'Armas'}))]
  .filter(i=>['Armas simples','Armas táticas'].includes(window.NEX_WEAPON_PROFICIENCY?.(i)?.required))
  .map(i=>i.name).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
}
function quickTestCost(activate){
 const die=activate.closest('.nex-auto-effect')?.querySelector('[data-nex-perito-die]');
 if(die)return cfCost((Number(die.value)||6)/2-1)+' '+cfUnit();
 const label=(activate.dataset.originalTestLabel??=activate.textContent).match(/\d+\s*(?:PE|PD|SAN)/i)?.[0];
 if(!label||!parseInt(label,10))return '';
 return /SAN/i.test(label)?label:cfCost(parseInt(label,10))+' '+cfUnit();
}
function originPanel(entry,n){
 const body=entry.querySelector(':scope>.nexv16-detail');
 if(!body||body.dataset.originReady)return;
 body.dataset.originReady='1';
 const origin=state.origin,desc=body.querySelector('.nex-ability-description');

 const panel=document.createElement('div');panel.className='cf-tools';
 const status=text=>{const el=document.createElement('strong');el.textContent=text;panel.append(el)};
 const select=(label,values,current)=>{
  const row=document.createElement('label'),field=document.createElement('select');
  row.textContent=label;field.add(new Option('Selecione',''));
  for(const v of values)field.add(new Option(v,v,false,v===current));
  row.append(field);panel.append(row);return field;
 };
 const refresh=()=>{renderStats();renderAttacks();save();window.NEX_REFRESH_RESISTANCES?.()};
 if(['Artista','Astronauta','Chef do Outro Lado'].includes(origin)){
  body.querySelectorAll(':scope>.nex-auto-effect').forEach(el=>el.remove());
  const field=(label,type='text',value='')=>{const row=document.createElement('label'),f=document.createElement('input');row.textContent=label;f.type=type;f.value=value;f.maxLength=80;if(type==='number'){f.min=0;f.max=999;}row.append(f);panel.append(row);return f;};
  const action=(key,label,fn)=>{const b=document.createElement('button');b.type='button';b.dataset.originTest=key;b.textContent=label;b.onclick=()=>{if(state.origin===origin)fn();};panel.append(b);};
  const num=f=>f.value!==''&&Number.isInteger(Number(f.value))&&Number(f.value)>=0&&Number(f.value)<=999;
  const spend=cost=>{const amount=cfCost(cost);if(cfAvailable()<amount)return false;const tmp=Math.min(Number(state.temporaryResources?.pe||0),amount);if(tmp)state.temporaryResources.pe-=tmp;state.peCurrent-=amount-tmp;return true;};
  const result=(label,value)=>{logResult(n,'Efeito',label,value);refresh();toast(label);};
  if(origin==='Artista'){
   const m=state.nexAutoMissionUses??={};
   if(!m.b50Magnum){const target=field('Pessoa que reconheceu a obra');action('recognize','Registrar reconhecimento',()=>{const v=target.value.trim();if(!v||state.nexAutoMissionUses?.b50Magnum)return;(state.nexAutoMissionUses??={}).b50Magnum=v;result('Reconhecimento: '+v,1);});}
   else{
    status('Reconheceu a obra: '+m.b50Magnum);
    const skill=select('Interação',['Artes','Diplomacia','Enganação','Intimidação','Intuição'],'Diplomacia');
    action('social','Rolar contra '+m.b50Magnum+' (+5)',()=>{if(!state.nexAutoMissionUses?.b50Magnum||!skill.value||state.nexAutoPending)return;const p={id:'magnumOpus',name:n+' · '+m.b50Magnum,kind:'skill',skill:skill.value,bonus:5,cost:0,attributeOverride:'pre'};state.nexAutoPending=p;try{rollOriginSkill(p);}finally{if(state.nexAutoPending===p)state.nexAutoPending=null;}refresh();});
   }
   const mission=document.createElement('div');mission.className='nex-auto-effect';
   const reset=document.createElement('button');reset.type='button';reset.className='cf-alt';reset.dataset.nexAutoResource='novaMissao';reset.textContent='Nova missão';mission.append(reset);panel.append(mission);
  }else if(origin==='Astronauta'){
   const type=select('Dano recebido',['Mental','Frio','Fogo'],'Mental'),damage=field('Dano final antes da redução','number','5');
   action('reduce','Reduzir e aplicar · '+(1+Number(state.nexAutoSceneUses?.extremo||0))+' '+cfUnit(),()=>{
    if(!num(damage)||!Number(damage.value)||!type.value)return;
    const cost=1+Number(state.nexAutoSceneUses?.extremo||0);
    if(!spend(cost))return toast('PE insuficientes.');
    (state.nexAutoSceneUses??={}).extremo=cost;
    const final=Math.max(0,Number(damage.value)-5);
    window.NEX_TEMP_RESOURCE_CHANGE(type.value==='Mental'?'san':'pv',-final);
    result(type.value+' · '+damage.value+' → '+final,final);
   });
  }else{
   const C=state.nexAutoChoices??={},active=C.b100Chef;
   const element=select('Elemento',['Sangue','Morte','Conhecimento','Energia'],'Sangue');
   const ingredients=(state.items||[]).filter(i=>stock(i)>0&&/ingrediente paranormal/i.test(i.name));
   const row=document.createElement('label'),ing=document.createElement('select');row.textContent='Ingrediente do inventário';ing.add(new Option('Selecione',''));for(const i of ingredients)ing.add(new Option(i.name+' ×'+stock(i),i.id));row.append(ing);panel.append(row);
   const die=field('Dado secreto informado pelo mestre','number','');die.min=1;die.max=20;
   action('cook','Rolar Profissão e preparar refeição',()=>{
    const item=state.items.find(i=>String(i.id)===ing.value&&stock(i)>0&&/ingrediente paranormal/i.test(i.name));
    if(!item||!element.value||!num(die)||+die.value<1||+die.value>20||state.nexAutoPending)return toast('Selecione um ingrediente e informe o dado secreto.');
    const prev=state.nexLastSkillRoll,p={id:'chefCook',name:n,kind:'skill',skill:'Profissão',bonus:0,cost:0};state.nexAutoPending=p;try{rollOriginSkill(p);}finally{if(state.nexAutoPending===p)state.nexAutoPending=null;}
    const t=state.nexLastSkillRoll;if(!t||t===prev||t.name!=='Profissão')return;
    const total=(t.lower?Math.min(...t.rolls):Math.max(...t.rolls))+Number(t.bonus),dt=15+Number(die.value),passed=total>=dt;
    arcRemoveUnit(item);const c=state.nexAutoChoices??={};c.b100Chef={element:element.value,passed,remaining:2};c.chefMeals=Number(c.chefMeals||0)+1;arcAction(n+' · '+element.value);
    state.sanCurrent=Math.min(state.sanCurrent,maxValues().san);renderInventory();result('DT '+dt+' · '+(passed?'RD 10':'Vulnerabilidade')+' · '+element.value,total);
   });
   if(active?.remaining>0){
    status((active.passed?'RD 10':'Vulnerabilidade')+' · '+active.element);
    const damage=field('Dano recebido de '+active.element+' (antes deste efeito)','number','10');
    action('chefDamage','Aplicar efeito ao dano',()=>{const a=state.nexAutoChoices?.b100Chef;if(!a?.remaining||!num(damage))return;const v=Number(damage.value),final=a.passed?Math.max(0,v-10):v*2;window.NEX_TEMP_RESOURCE_CHANGE('pv',-final);result(v+' → '+final+' PV',final);});
   }
  }
  if(desc)desc.after(panel);else body.prepend(panel);return;
 }
 if(origin==='Caçador de Recompensas'||origin==='Fanático por Criaturas'){
  const hunter=origin==='Caçador de Recompensas';
  body.querySelectorAll(':scope>.nex-auto-effect').forEach(el=>el.remove());
  const target=document.createElement('input'),dt=document.createElement('input');
  dt.type='number';dt.min='0';dt.max='999';dt.placeholder='DT';dt.setAttribute('aria-label','DT do teste');
  if(!hunter){target.maxLength=80;target.placeholder='Nome da criatura';target.setAttribute('aria-label',target.placeholder);panel.append(target);}
  const resist=hunter?select('Resistência mental ou de medo',['Vontade','Fortitude','Reflexos'],'Vontade'):null;
  panel.append(dt);
  function action(key,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.originTest=key;b.onclick=fn;panel.append(b);}
  function check(skill,bonus,label){
   if(state.origin!==origin||state.nexAutoPending)return toast('Conclua o teste preparado primeiro.');
   const prev=state.nexLastSkillRoll;
   const effect={id:'originCheck',skill,kind:'skill',name:label,cost:0,bonus};
   state.nexAutoPending=effect;
   try{rollOriginSkill(effect);}finally{if(state.nexAutoPending===effect)state.nexAutoPending=null;}
   const t=state.nexLastSkillRoll;if(!t||t===prev||t.name!==skill)return;
   return (t.lower?Math.min(...t.rolls):Math.max(...t.rolls))+Number(t.bonus);
  }
  action('check',hunter?'Resistir (+2)':'Identificar com Ocultismo',()=>{
   const label=target.value.trim(),threshold=Number(dt.value);
   if(!dt.value||!Number.isInteger(threshold)||threshold<0||threshold>999||(!hunter&&!label)||hunter&&!resist.value)return toast('Preencha os campos e a DT.');
   const total=check(hunter?resist.value:'Ocultismo',hunter?2:0,n);if(total==null)return;
   const success=total>=threshold;
   if(hunter){const scene=state.nexAutoSceneUses??{};state.nexAutoSceneUses={...scene,hunterDie:success?false:crypto.randomUUID()};}
   else if(success){
    const m=state.nexAutoMissionUses??={};
    m.identifiedCreatures=[...new Set([...(m.identifiedCreatures||[]),label])];
   }
   const msg=(success?'Sucesso':'Falha')+' · DT '+threshold+(hunter?'':' · '+label);
   logResult(n,'Teste',msg,total);refresh();toast(msg);
  });
  if(hunter&&state.nexAutoSceneUses?.hunterDie)status('+1d20 no próximo teste desta cena');
  const targets=state.nexAutoMissionUses?.identifiedCreatures||[];
  if(!hunter&&targets.length){
   const chosen=select('Criatura identificada',targets,targets[0]),skill=select('Perícia',Object.keys(state.skills),'Ocultismo');
   action('against','Testar contra a criatura (+2)',()=>{
    if(state.nexAutoMissionUses?.identifiedCreatures?.includes(chosen.value)&&skill.value)check(skill.value,2,n+' · '+chosen.value);
   });
   action('missionEnd','Encerrar missão',()=>{delete state.nexAutoMissionUses.identifiedCreatures;refresh();});
  }
  if(desc)desc.after(panel);else body.prepend(panel);
  return;
 }
 const passive=body.querySelector(':scope>p.hint');
 if(passive?.textContent.startsWith('Origem automática:')){
  const choices=state.nexAutoChoices||{};
  if(origin==='Exorcizado')status(choices.exorcizadoElement?'Ativo · RD 10 · '+choices.exorcizadoElement:'Escolha um elemento para receber RD 10');
  else if(origin==='Experimento')status('Ativo · RD 2'+(choices.experimentoSkill?' · +2 em '+choices.experimentoSkill:' · escolha uma perícia física para receber +2'));
  else status(passive.textContent.replace('Origem automática:','Ativo ·'));
  passive.remove();
 }
 if(origin==='Teórico da Conspiração')status('Ativo · RD mental · '+Math.max(0,Number(state.attributes.int)||0));
 const c=state.nexAutoChoices||{};
 if(origin==='Amigo dos Animais'&&c.animalSkill&&!c.animalLost)status('Ativo · +2 em '+c.animalSkill);
 if(origin==='Colegial'&&c.colegialNear===true)status('Ativo · +2 nos testes de perícia');
 if(origin==='Treinado pela Hell Hunters'&&nexB100Arsenal().length)status('Ativo · '+nexB100Arsenal().join(' e '));
 if(origin==='Operário'){
  const current=state.nexAutoChoices?.workWeapon;
  const field=select('Arma de trabalho',workWeapons(),current);
  if(field.value)status('Ativo · Proficiência · +1 no ataque, no dano e na margem de ameaça');
  field.onchange=()=>{
   if(state.origin!==origin)return;
   (state.nexAutoChoices??={}).workWeapon=field.value;refresh();
  };
  const add=document.createElement('button');add.type='button';add.textContent='Abrir catálogo de armas';
  add.onclick=()=>window.NEX_ITEM_CATALOG.open({section:'Armas'});panel.append(add);
 }
 if(origin==='Cultista Arrependido'){
  const granted=state.powers?.find(p=>p.source==='origin-cultista');
  if(granted){status('Poder escolhido · '+granted.name);const detail=window.NEX_POWER_DETAILS?.[granted.name]||window.NEX_SAH?.paranormal?.find(p=>p.name===granted.name)?.description;if(detail)status(detail);}
  else if(Number(state.nex)>0){
   const available=()=>arcNightPowerList().filter(x=>!cfHas(x));if(!available().length)status('Todos os poderes sem pré-requisitos já constam na ficha.');else{
   const field=select('Poder paranormal sem pré-requisitos',available());
   const add=document.createElement('button');add.type='button';add.textContent='Aprender poder';
   add.onclick=()=>{
    if(state.origin!==origin||state.powers?.some(p=>p.source==='origin-cultista'))return;
    if(!field.value||!available().includes(field.value))return toast('Escolha um poder paranormal disponível.');
    (state.powers??=[]).push({id:crypto.randomUUID(),name:field.value,nex:5,source:'origin-cultista'});refresh();
   };panel.append(add);}
  }
 }
 for(const box of body.querySelectorAll(':scope>.nex-auto-effect')){
  box.classList.add('origin-actions');
  const savedKey=origin==='Experimento'?'experimentoSkill':origin==='Treinado pela Hell Hunters'?'b100Arsenal':'';
  if(savedKey){
   const choice=box.querySelector('select[data-nex-auto-resource-kind]'),button=box.querySelector('button[data-nex-auto-resource]');
   if(choice&&button){
    choice.add(new Option('Selecione',''),0);choice.value=c[savedKey]||'';
    button.hidden=true;
    choice.addEventListener('change',()=>{if(choice.value)button.click();else choice.value=c[savedKey]||''});
   }
  }
  const activate=box.querySelector('[data-nex-auto-activate]'),field=box.querySelector('[data-nex-auto-skill]');
  if(!activate||!field)continue;
  box.classList.add('origin-skill');
  const cost=quickTestCost(activate);
  const roll=document.createElement('button');roll.type='button';roll.className='origin-roll';
  roll.disabled=activate.disabled;
  const label=()=>{roll.textContent='Rolar '+field.value+(parseInt(cost,10)>0?' · '+cost:'')};
  label();field.addEventListener('change',label);
  if(!cost)activate.hidden=true;
  activate.textContent='Preparar para depois';activate.title='Aplicar no próximo teste da perícia selecionada';activate.classList.add('origin-prepare');
  const row=document.createElement('div');row.className='origin-buttons';activate.before(row);row.append(roll,activate);
  if(field.options.length===1&&field.value)field.closest('label')?.classList.add('d20x-fixed-skill');
  const note=box.querySelector(':scope>small');
  if(note&&/^O efeito ser[aá] usado/i.test(note.textContent))note.remove();
  roll.onclick=()=>{
   if(state.origin!==origin||state.nexAutoPending)return;
   const skill=field.value,id=activate.dataset.nexAutoActivate;
   activate.click();
   const pending=state.nexAutoPending;
   if(pending?.id===id&&pending.kind==='skill'&&pending.skill===skill)rollOriginSkill(pending);
  };
 }
 const pending=state.nexAutoPending;
 if(pending?.kind==='skill'&&pending.name===n){
  const btn=document.createElement('button');btn.type='button';btn.textContent='Rolar '+pending.skill;
  btn.onclick=()=>rollOriginSkill(pending);panel.append(btn);
 }
 if(panel.childElementCount){if(desc)desc.after(panel);else body.prepend(panel)}
}
// A origem de Flashback não é a origem principal; seus testes precisam de controles próprios.
function flashbackSkillPanel(entry,n,origin){
 if(!hasFlashbackOrigin(origin))return;
 const itemKey={Engenheiro:'engenheiroItem',Criminoso:'crimeItem',Operário:'workWeapon'}[origin];
 if(itemKey){
  const body=entry.querySelector(':scope>.nexv16-detail');if(!body||body.querySelector('[data-flashback-item]'))return;
  const box=document.createElement('div');box.className='cf-tools';box.dataset.flashbackItem='1';
  const select=document.createElement('select');select.add(new Option('Selecione',''));
  const items=itemKey==='workWeapon'?workWeapons().map(n=>({id:n,name:n})):(state.items||[]).filter(i=>nexItemChoiceEligible(itemKey,i));
  for(const item of items)select.add(new Option(item.name,String(item.id)));
  select.value=state.nexAutoChoices?.[itemKey]||'';
  const label=document.createElement('label');label.textContent=itemKey==='workWeapon'?'Arma de trabalho':'Item beneficiado';label.append(select);box.append(label);
  if(select.value){const status=document.createElement('strong');status.textContent=itemKey==='workWeapon'?'Ativo · Proficiência e +1 ataque, dano e margem':itemKey==='crimeItem'?'Ativo · Não ocupa limite de patente':'Ativo · Categoria −I';box.append(status);}
  select.onchange=()=>{if(!hasFlashbackOrigin(origin))return;(state.nexAutoChoices??={})[itemKey]=select.value;renderInventory();renderStats();renderAttacks();save();};
  const desc=body.querySelector('.nex-ability-description');if(desc)desc.after(box);else body.prepend(box);
  return;
 }
 const attrs=name=>state.skills?.[name]?.attr||SKILL_DATA.find(x=>x[0]===name)?.[1];
 const all=Object.keys(state.skills||{});
 const spec={
  'Acadêmico':{cost:2,bonus:5,skills:all.filter(k=>attrs(k)==='int')},
  'Atleta':{cost:2,bonus:5,skills:all.filter(k=>['agi','for'].includes(attrs(k))&&!['Luta','Pontaria'].includes(k))},
  'Executivo':{cost:2,bonus:5,skills:all,note:'Somente revisão de documentos ou testes estendidos.'},
  'Investigador':{cost:1,bonus:5,skills:all,onceScene:true,note:'Somente na busca de pistas.'},
  'Trabalhador Rural':{cost:2,bonus:5,skills:['Adestramento','Sobrevivência']},
  'Religioso':{cost:0,bonus:5,skills:['Religião'],note:'Somente para acalmar alguém.'},
  'T.I.':{cost:2,bonus:0,skills:all,replaceWith:'Tecnologia',note:'Com internet e autorização do mestre.'},
  'Trambiqueiro':{cost:2,bonus:0,skills:all,replaceWith:'Enganação',onceScene:true}
 }[origin];
 if(!spec)return;
 const body=entry.querySelector(':scope>.nexv16-detail');
 if(!body||body.querySelector('[data-flashback-skill]'))return;
 const box=document.createElement('div');box.className='cf-tools';box.dataset.flashbackSkill='1';
 const id='flashbackSkill:'+origin,used=()=>spec.onceScene&&state.nexAutoSceneUses?.[id];
 const label=document.createElement('label');label.textContent='Perícia';
 const select=document.createElement('select');for(const skill of spec.skills.sort((a,b)=>a.localeCompare(b,'pt-BR')))select.add(new Option(skill,skill));
 label.append(select);
 const button=document.createElement('button');button.type='button';button.textContent=used()?'Usado nesta cena':'Rolar com '+(spec.bonus?'+'+spec.bonus:spec.replaceWith)+(spec.cost?' · '+cfCost(spec.cost)+' '+cfUnit():'');
 button.disabled=!!used()||!spec.skills.length;
 box.append(label,button);
 if(spec.note){const note=document.createElement('small');note.textContent=spec.note;box.append(note);}
 button.onclick=()=>{
  if(!hasFlashbackOrigin(origin)||used()||!spec.skills.includes(select.value)||state.nexAutoPending)return;
  const cost=cfCost(spec.cost);if(cfAvailable()<cost)return toast(cfUnit()+' insuficientes.');
  const trigger=[...document.querySelectorAll('.nex-skill-dice-button[data-nex-skill-roll]')].find(b=>b.dataset.nexSkillRoll===select.value);
  if(!trigger)return;
  const before=state.nexLastSkillRoll,pe=state.peCurrent,tmp=Number(state.temporaryResources?.pe||0),fromTemp=Math.min(cost,tmp);
  if(fromTemp)state.temporaryResources.pe-=fromTemp;
  state.peCurrent-=cost-fromTemp;
  const pending={id,kind:'skill',name:n,skill:select.value,cost:0,bonus:spec.bonus,extraDice:0,replaceWith:spec.replaceWith,onceScene:!!spec.onceScene};
  state.nexAutoPending=pending;trigger.click();
  if(state.nexLastSkillRoll===before){state.peCurrent=pe;if(state.temporaryResources)state.temporaryResources.pe=tmp;if(state.nexAutoPending===pending)state.nexAutoPending=null;toast('Teste indisponível. Recurso devolvido.');}
  save();renderStats();
 };
 if(origin==='Religioso'){
  const heal=document.createElement('button');heal.type='button';heal.textContent='Recuperar SAN após sucesso';
  heal.onclick=()=>{if(!hasFlashbackOrigin(origin))return;const result=weaponDice('1d6+'+nexB150Attribute('pre'));cfResult(n,'Recuperação de SAN',result.detail,result.total,result);};
  box.append(heal);
 }
 const desc=body.querySelector('.nex-ability-description');if(desc)desc.after(box);else body.prepend(box);
}
function rollOriginSkill(effect){
 if(state.nexAutoPending!==effect)return;
 const die=[...document.querySelectorAll('.nex-skill-dice-button[data-nex-skill-roll]')].find(b=>b.dataset.nexSkillRoll===effect.skill);
 if(!die)return toast('Teste preparado para '+effect.skill+'.');
 die.click();
}

// Record only the ranks this control granted. Preserve later manual edits.
function trainingControl(entry){
 const box=entry.querySelector('.nex-auto-effect'),btn=box?.querySelector('[data-nex-auto-resource="treinamento"]');
 if(!btn)return;
 if(box.dataset.autoTraining&&state.nexAutoTrainingApplied?.[btn.dataset.abilityKey]){
  const line=document.createElement('strong');line.textContent='Ativo · +5 em '+state.nexAutoTrainingApplied[btn.dataset.abilityKey].join(' e ');box.replaceChildren(line);return;
 }
 if(box.dataset.autoTraining)return;
 const id=btn.dataset.abilityKey;
 if(!id)return;
 box.dataset.autoTraining='1';
 const done=state.nexAutoTrainingApplied?.[id];
 if(done){
  const line=document.createElement('strong');line.textContent='Ativo · +5 em '+done.join(' e ');
  box.replaceChildren(line);return;
 }
 const fields=[...box.querySelectorAll('[data-nex-auto-training]')];
 if(fields.length!==2||btn.disabled)return;
 btn.hidden=true;
 for(const el of fields){
  el.add(new Option('Selecione',''),0);el.value='';
  el.addEventListener('change',()=>{
   const names=fields.map(x=>x.value);
   if(!names.every(Boolean))return;
   if(names[0]===names[1]){el.value='';toast('Escolha duas perícias diferentes.');return}
   const prior=Object.fromEntries(names.map(k=>[k,Number(state.skills[k].training)||0]));
   btn.click();
   if(state.nexAutoTrainingApplied?.[id]){
    (state.d20xTrainingSources??={})[id]=prior;save();
   }
  });
 }
}
function reconcileTraining(){
 if(!state.d20xTrainingSources&&!state.d20xTrainingSuspended)return;
 const all=[...(state.n16?.abilities||[]),...(state.powers||[])];
 const active=new Set(all.map(p=>String(p.id)));
 const parked=new Set(Object.values(state.d20xClassLoadouts||{}).flatMap(x=>[...(x.abilities||[]),...(x.powers||[])]).map(p=>String(p.id)));
 const sources=state.d20xTrainingSources??={},suspended=state.d20xTrainingSuspended??={};
 let changed=false;
 for(const [id,prior] of Object.entries(sources)){
  if(active.has(id))continue;
  if(parked.has(id))suspended[id]=state.nexAutoTrainingApplied?.[id]||Object.keys(prior);
  for(const [skill,old] of Object.entries(prior)){
   const row=state.skills?.[skill];
   if(!row)continue;
   const later=Object.values(sources).find(x=>x[skill]===old+5);
   if(later)later[skill]=old;
   const floor=(state.originSkillGrants||[]).includes(skill)?5:0;
   if(later||Number(row.training)===old+5)row.training=Math.max(floor,Number(row.training)-5);
  }
  delete sources[id];
  if(state.nexAutoTrainingApplied)delete state.nexAutoTrainingApplied[id];
  changed=true;
 }
 for(const [id,names] of Object.entries(suspended)){
  if(active.has(id)){
   const cap=Number(state.nex)>=70?15:Number(state.nex)>=35?10:5,prior={};
   for(const name of names){
    const row=state.skills?.[name],old=Number(row?.training)||0;
    if(row&&old+5<=cap){prior[name]=old;row.training=old+5;}
   }
   sources[id]=prior;
   (state.nexAutoTrainingApplied??={})[id]=names;
   delete suspended[id];changed=true;
  }else if(!parked.has(id)){delete suspended[id];changed=true;}
 }
 if(changed){renderSkills();renderAttacks();save()}
}

// Mantém o painel nativo da Técnica Sublime; o motor já aceita Letal duas vezes.
function trailRepeatLethal(entry){
 const effects=entry.querySelector('.nex-favorite-effects');
 const lethal=effects?.querySelector('input[data-b100-effect][value="letal"]');
 if(!lethal||effects.querySelector('[data-d20x-letal-repeat]'))return;
 const label=lethal.closest('label').cloneNode(true),input=label.querySelector('input');
 input.checked=false;input.removeAttribute('checked');
 label.dataset.d20xLetalRepeat='1';
 label.title='Selecione as duas opções de Letal para +5 na margem de ameaça.';
 label.replaceChildren(input,document.createTextNode('Letal (repetir) · 2 PE'));
 lethal.closest('label').after(label);
}
let passiveStamp='';
function syncValentao(){
 if(cfHas('Valentão'))(state.nexAutoChoices??={}).valentaoForce=intimidationAttribute()==='for';
 else if(state.nexAutoChoices)delete state.nexAutoChoices.valentaoForce;
}
function arcRestDisplay(){
 const enabled=cfHas('Treinamento Militarizado'),ex=by('d20xRestExerciseText'),section=document.querySelector('[data-rest-section="exercise"]'),benefit=section?.querySelector('summary .d20x-rest-benefit'),desc=section?.querySelector('.d20x-interlude-action-body p'),checkbox=by('d20xRestExerciseUse');
 if(ex){const text='Exercitar-se · '+Number(arcPrep().d20xExercise||0)+' × 1d'+(enabled?8:6);if(ex.textContent!==text)ex.textContent=text;}
 if(benefit&&benefit.textContent!=='+1d'+(enabled?8:6))benefit.textContent='+1d'+(enabled?8:6);
 const text=enabled?'Prepare 1d8 para um teste físico ou uma rolagem de dano.':'Prepare um bônus de 1d6 para um teste físico elegível. Ative a reserva quando quiser utilizá-la.';
 if(desc&&desc.textContent!==text)desc.textContent=text;
 if(checkbox?.nextSibling?.nodeType===3){const label=enabled?' Usar no próximo teste físico ou dano':' Usar no próximo teste físico elegível';if(checkbox.nextSibling.textContent!==label)checkbox.nextSibling.textContent=label;}
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('button');if(!b)return;
 if(b.dataset.d20xRest==='reset'){
  arcExpireMods();arcRemoveNightRitual();delete (state.nexAutoChoices??={}).arcLiturgia;
  queueMicrotask(()=>{renderInventory();window.NEX_RITUAL_TOOLS?.refresh?.();arcRestDisplay();});
 }
 if(b.dataset.d20xRest==='sleep'&&cfHas('Terrores Noturnos')){
  const rest=state.d20xInterlude??={actions:[],quality:'1'},quality=rest.quality,night=arcNightRoll();
  if(night.bad)rest.quality='0.5';
  queueMicrotask(()=>{rest.quality=quality;save();window.d20xGradRest?.();renderStats();});
 }
 if(b.dataset.d20xRest==='maintenanceConfirm'&&cfHas('Quase Novo')){
  // Native maintenance remains available; register the bonus on the selected item.
  const item=find(by('d20xRestMaintenanceItem')?.value);
  if(item){const current=Number(item.arcItemPV||0),max=Number(item.arcItemPVMax||0);item.arcItemPV=max?Math.min(max,current+10):current+10;
   queueMicrotask(()=>{renderInventory();save();});}
 }
 if(b.dataset.d20xRest==='exercise')queueMicrotask(arcRestDisplay);
 const name=b.dataset.nexSkillRoll;if(!name||!arcExerciseReady()||arcSkillExercise)return;
 const pending=state.nexAutoPending,calculation=pending?.skill===name&&pending.replaceWith||name;
 const a=(pending?.skill===name?pending.attributeOverride:'')||(cfHas('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[calculation])||(calculation==='Ocultismo'&&cfHas('Olhar Sinistro')?'pre':calculation==='Vontade'&&nexOfficialPassiveBonuses().rational?'int':state.skills?.[calculation]?.attr)||SKILL_DATA.find(x=>x[0]===calculation)?.[1];
 if(!['agi','for','vig'].includes(a))return;
 const prev=state.nexLastSkillRoll,owner=state;arcSkillExercise={owner,name:calculation,roll:weaponDice('1d8').total};arcPrep().d20xExerciseArmed=false;
 queueMicrotask(()=>{if(state===owner){if(state.nexLastSkillRoll!==prev&&state.nexLastSkillRoll?.name===name)arcConsumeExercise();else arcPrep().d20xExerciseArmed=true;save();window.d20xGradRest?.();arcRestDisplay();}arcSkillExercise=null;});
},true);
const arcRestNode=by('d20xRestExerciseText');
if(arcRestNode)new MutationObserver(arcRestDisplay).observe(arcRestNode,{childList:true,characterData:true,subtree:true});
function simplifyPowerCards(){
 for(const card of fighterList.querySelectorAll('details.d20x-simple-power')){
  const body=card.querySelector(':scope>.nexv16-detail');
  if(!body)continue;
  const panel=body.querySelector(':scope>.cf-tools');
  if(body.dataset.simpleReady&&(!panel||panel.dataset.simpleReady))continue;
  body.dataset.simpleReady='1';
  if(panel)panel.dataset.simpleReady='1';
  // Retain the original controls and their validation, including resource and target checks.
  for(const activate of body.querySelectorAll('.nex-auto-effect [data-nex-auto-activate]:not(.origin-prepare)')){
   const box=activate.closest('.nex-auto-effect'),field=box.querySelector('select[data-nex-auto-skill]');
   if(!field||box.querySelectorAll('[data-nex-auto-activate]').length!==1||box.querySelector('.d20x-direct-test'))continue;
   const roll=document.createElement('button');
   roll.type='button';roll.className='btn sm nex-activation-red d20x-direct-test';
   const update=()=>{
    const cost=quickTestCost(activate);
    roll.textContent='Rolar '+field.value+(parseInt(cost,10)>0?' · '+cost:'');
    roll.disabled=activate.disabled||!field.value;
   };
   activate.before(roll);field.addEventListener('change',update);box.querySelector('[data-nex-perito-die]')?.addEventListener('change',update);update();
   if(field.options.length===1&&field.value)field.closest('label')?.classList.add('d20x-fixed-skill');
   activate.classList.add('d20x-secondary-action');
   if(!quickTestCost(activate))activate.hidden=true;
   else activate.textContent='Preparar para depois';
   roll.onclick=()=>{
    if(state.nexAutoPending||activate.disabled)return;
    const target=field.value,id=activate.dataset.nexAutoActivate;
    activate.click();
    const p=state.nexAutoPending;
    if(p?.kind==='skill'&&p.id===id&&p.skill===target)rollOriginSkill(p);
   };
  }
  const controls=[...body.querySelectorAll(':is(.cf-tools,.nex-auto-effect) button:not([hidden])')];
  const optional=b=>b.matches('.origin-prepare,.d20x-secondary-action,.cf-alt,.d20x-auto-reset')||/^(Nova (missão|rodada|cena|sessão)|Novo interlúdio|Reiniciar|Resetar|Limpar seleção|Abrir catálogo)/i.test(b.textContent.trim());
  const protectedAction=b=>b.matches('[data-nex-auto-cancel]')||/^(Cancelar|Encerrar|Desativar|Devolver)/i.test(b.textContent.trim());
  const primary=controls.find(b=>!optional(b)&&!b.disabled)||controls.find(b=>!optional(b))||controls[0];
  let secondary=false;
  for(const b of controls){
   const hide=b!==primary&&!protectedAction(b)&&(optional(b)||controls.length>2);
   b.classList.toggle('d20x-secondary-action',hide);
   secondary||=hide;
  }
  let toggle=body.querySelector(':scope>.d20x-more-tools');
  if(!secondary){toggle?.remove();continue}
  if(!toggle){
   toggle=document.createElement('button');toggle.type='button';toggle.className='d20x-more-tools';
   const sync=()=>{const open=card.classList.contains('d20x-expanded-tools');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Menos opções':'Mais opções'};
   toggle.onclick=()=>{card.classList.toggle('d20x-expanded-tools');sync()};sync();
   body.insertBefore(toggle,body.querySelector(':scope>.nex-ability-extra'));
  }
 }
}
function cfRender(){
 cfRenderIncoming();
 arcCheckNightRitual();arcRestDisplay();
 if(!cfHas('Quase Novo')&&arcExpireMods())save();
 if(!cfHas('Terrores Noturnos')){if(arcRemoveNightRitual())save();if(state.nexAutoInterludeUses){delete state.nexAutoInterludeUses.arcNightmare;delete state.nexAutoInterludeUses.arcNightmares;}}
 if(!cfHas('Liturgia de Fortalecimento Ritualístico')&&state.nexAutoInterludeUses)delete state.nexAutoInterludeUses.arcLiturgias;
 if(!cfHas('Análise Conturbada')&&state.nexAutoSceneUses){delete state.nexAutoSceneUses.arcAnalise;delete state.nexAutoSceneUses.arcAnaliseAllies;}
 syncValentao();
 if(state.nexAutoSceneUses?.premonitorio&&!cfHas('Sentido Premonitório'))cfPredictionEnd(state.nexAutoSceneUses,state.nexAutoRoundUses??={});
 if(state.nexAutoSceneUses?.conexaoEmpatica&&!cfHas('Conexão Empática')){const s=state.nexAutoSceneUses;delete s.conexaoEmpatica;delete s.ppDevice;delete s.devicePending;delete s.deviceNotes;}
 if(contactReconcile())save();
 if(state.nexAutoSceneUses&&!classTactical())delete state.nexAutoSceneUses.sentidoTatico;
 if(state.nexAutoChoices&&!cfHas('Análise Combativa'))delete state.nexAutoChoices.cfAnalyzedTargets;

 if(!fighterList)return;
 reconcileTraining();
 if(cfHas('Afortunado'))(state.nexAutoChoices??={}).luckEnabled=true;
 else if(state.nexAutoChoices?.luckEnabled)delete state.nexAutoChoices.luckEnabled;
 const current=['Artista Marcial','Balística Avançada','Ninja Urbano','Golpe Pesado','Golpe de Sorte','Especialista em Armas Improvisadas','Tiro Certeiro','Tiro Intuitivo','Perito em Explosivos','Flashback','Mochileiro'].map(n=>Number(cfHas(n))).join('')+'|'+state.attributes.for+'|'+state.attributes.agi+'|'+state.attributes.int+'|'+state.class+'|'+state.trailByClass?.[state.class]+'|'+state.nex+'|'+ppAffinity('Golpe de Sorte');
 if(current!==passiveStamp){
  passiveStamp=current;
  renderAttacks();
 }
 if(cfHas('Sangue Vivo')&&ppWounded()&&!state.nexAutoSceneUses?.sangueVivoUsed){
  const active=state.nexAutoSceneUses??={};
  active.sangueVivo=active.sangueVivoUsed=true;
 }
 const scene=state.nexAutoSceneUses;
 if((scene?.sangueVivo||scene?.ppLoans?.length)&&!ppWounded()){
  if(scene.sangueVivo)delete scene.sangueVivo;
  if(scene.ppLoans&&!ppAffinity('Dead Man Switch'))delete scene.ppLoans;
 }
 if(state.class==='Ocultista'&&cfHas('Recuperação Flagelante')){
  const text=fighterList.querySelector('.d20x-flagelo-lock small');
  if(text)text.textContent='Recuperação por descanso ou Recuperação Flagelante.';
 }
 const loan=state.nexAutoSceneUses?.transmittedPower;
 if(loan&&ppPowers.has(loan)&&cfHas(loan)&&![...fighterList.querySelectorAll('[data-nex-ability-id]')].some(e=>e.dataset.nexAbilityId.split('|')[0]===loan)){
  const card=document.createElement('details');card.className='nexv16-entry nex-sheet-ability-entry';card.dataset.nexAbilityId=loan+'|Transmissão de Poder';card.dataset.ppLoan='true';
  card.innerHTML='<summary>'+safe(loan)+'</summary><div class="nexv16-detail"><small>Transmissão de Poder · até o fim da cena</small></div>';fighterList.append(card);
 }
 let weapons;
 for(const entry of fighterList.querySelectorAll('details[data-nex-ability-id]')){
  const [n,source]=entry.dataset.nexAbilityId.split('|');
  // As trilhas (inclusive habilidades concedidas por outras trilhas) têm painéis nativos próprios.
  // Nunca substituir seus textos, ações, seletores ou bônus durante a automação dos poderes.
  if(source?.startsWith('Trilha: ')||/^Trilha Homebrew\b/i.test(source||'')){
   if(n==='Técnica Sublime'&&source.startsWith('Trilha: Aniquilador'))trailRepeatLethal(entry);
   continue;
  }
  if(n==='Treinamento em Perícia'){trainingControl(entry);continue}
  const nativePassive=entry.querySelector(':scope>.nexv16-detail>p.hint');
  if(nativePassive&&n==='Sensitivo'&&cfHas(n))nativePassive.textContent='Ativo · +5 Diplomacia, Intimidação e Intuição';
  if(source?.startsWith('Origem adicional (Flashback): ')){
   const body=entry.querySelector(':scope>.nexv16-detail');
   if(body&&!body.querySelector('.flashback-passive')){
    const origin=source.slice('Origem adicional (Flashback): '.length),labels={
     Desgarrado:'+'+Math.floor(Number(state.nex)/5)+' PV máximos',Vítima:'+'+Math.floor(Number(state.nex)/5)+' SAN máxima',
     Policial:'+2 Defesa',Militar:'+2 no dano de armas de fogo',Lutador:'+2 no dano corpo a corpo',
     Universitário:'PE máximos adicionais', 'Teórico da Conspiração':'RD Mental '+Math.max(0,Number(state.attributes.int)||0),
     Mergulhador:'+5 PV máximos',Diplomata:'+2 Diplomacia',Profetizado:'+2 Vontade',Experimento:'RD geral 2'
    },label=labels[origin];
    if(label){const el=document.createElement('div');el.className='cf-tools flashback-passive';el.textContent='Ativo · '+label;body.querySelector('.nex-ability-description')?.after(el);}
   }
   flashbackSkillPanel(entry,n,source.slice('Origem adicional (Flashback): '.length));
   continue;
  }
  if(source==='Origem: '+state.origin){
   const official=NEX12_ORIGIN_MAP[state.origin]||Object.values(NEX_EXTRA_ORIGINS).flat().find(x=>x.name===state.origin);
   if(official&&official.ability===n)originPanel(entry,n);
   continue;
  }
  if(!cfEligible(n)||/homebrew|^Trilha:/i.test(source)||(/^Origem:/i.test(source)&&source!=='Origem: Cultista Arrependido · Poder Paranormal')||!cfHas(n))continue;
  const body=entry.querySelector(':scope>.nexv16-detail');
  if(!body||body.querySelector('.cf-tools'))continue;
  if(state.nexAutoPending?.name===n&&body.querySelector('[data-nex-auto-cancel]'))continue;
  const html=cfControls(n,weapons??=cfWeapons(),source,generalId(entry));
  if(html==null)continue; // Native acquisition, resource and inventory controls.
  if(n==='Sentido Tático'){
   const label=tacticalCardGeneral(source,generalId(entry))?'Poder geral · impedir Furtividade':'Combatente · Defesa e resistências';
   entry.setAttribute('aria-label',n+' · '+label);
   const title=entry.querySelector('summary');
   if(title&&!title.querySelector('[data-tactical-kind]')){const tag=document.createElement('small');tag.dataset.tacticalKind='1';tag.textContent=' · '+label;title.append(tag);}
  }
  const box=document.createElement('div');box.className='cf-tools';box.innerHTML=(ppAffinities.has(n)&&state.nex>=50&&!entry.dataset.ppLoan?ppAffLabel(n,ppAffinity(n)):'')+html;
  body.querySelectorAll(':scope>.nex-auto-effect').forEach(node=>node.remove());
  const saved=cfSelections.get(state)?.get(entry.dataset.nexAbilityId);
  if(saved)for(const field of box.querySelectorAll('input[data-cf-field]')){if(Object.hasOwn(saved,field.dataset.cfField))field.value=saved[field.dataset.cfField];}
  if(saved)for(const sel of box.querySelectorAll('select[data-cf-field]')){
   const id=saved[sel.dataset.cfField];
   if([...sel.options].some(o=>o.value===id))sel.value=id;
  }
  cfUpdateCost(box);
  const desc=body.querySelector('.nex-ability-description');
  if(ppPowers.has(n)&&desc){
   const blurb=window.NEX_POWER_DESCRIPTION_BY_NAME?.[n.toLocaleLowerCase('pt-BR')];
   if(blurb&&blurb.includes('Afinidade:')&&!desc.textContent.includes('Afinidade:'))desc.textContent=blurb;
   const hint=body.querySelector(':scope>.hint');
   if(hint?.textContent.includes('publicação específica a conferir')&&Object.hasOwn(NEX_POWER_DETAILS,n))hint.textContent='Fonte: Livro básico · resumo de consulta';
  }
  if(n==='Sem Tempo, Irmão'&&desc)desc.textContent='Uma vez por cena de investigação, ajude seus aliados sem fazer o teste. Role um evento extra. Se ele já ocorreu na cena, nada acontece.';
  if(n==='Chuva de Balas'&&desc)desc.textContent='A munição dura o dobro de cenas. Cada pacote descartado acrescenta dois dados do mesmo tipo ao dano da arma de fogo.';
  if(n==='Marteladas'&&desc)desc.textContent='Ação completa. Faça três golpes desarmados no mesmo alvo. Os d20 determinam apenas os críticos. Some os danos antes de aplicar a resistência.';
  if(n==='Segurar o Gatilho'&&desc)desc.textContent='Após acertar um ataque com uma arma de fogo, você pode atacar novamente com a mesma arma e contra o mesmo alvo. Cada ataque extra custa 2 PE por ataque já realizado no turno. A sequência termina quando você erra ou atinge o limite de PE. Requisito: NEX 60%.'.replace(/\bPE\b/g,cfUnit());
  if(box.querySelector('strong'))body.querySelectorAll(':scope > p.hint').forEach(p=>{if(/^(Bônus aplicado automaticamente|Poder automático):/.test(p.textContent.trim()))p.remove()});
  if(desc)desc.after(box);else body.prepend(box);
 }
 simplifyPowerCards();
}
function cfResult(title,expression,detail,total,graphics,natural,modifiers){
 logResult(title,expression,detail,total);
 if(!document.body.classList.contains('nex-vtt-sheet-overlay'))
  window.NEX_DICE_UI.showResult({title,expression,detail,total,graphics,natural,modifiers});
}
function cfTest(title,skill,attr,bonus=0,extra=0,ignore=false){
 const rec=state.skills[skill],key=attr||(cfHas('Sinestesia Paranormal')&&state.nexAutoChoices?.sinestesiaAttrs?.[skill])||(skill==='Ocultismo'&&cfHas('Olhar Sinistro')?'pre':rec.attr)||SKILL_DATA.find(x=>x[0]===skill)?.[1];
 const cond=d20xConditionDiceRows(skill,key).filter(x=>!ignore||x.value>0),namedDice=nexOfficialExtraSkillRows(skill);
 const diceMods=[...namedDice,...cond,{name:title,value:extra}];
 const pool=nexB150Attribute(key)+(key==='pre'?Number(nexItemBonuses().presence||0):0)+nexSkillRowsTotal(diceMods);
 const dice=Array.from({length:Math.min(40,pool<=0?2-pool:pool)},weaponD20);
 if(nexPowerAffinity('Afortunado')){const i=dice.indexOf(1);if(i>=0)dice[i]=weaponD20();}
 const chosen=pool<=0?Math.min(...dice):Math.max(...dice);
 const hb=nexHomebrewBonuses(),trained=Number(rec.training||0);
 const paranoia=state.nexAutoSceneUses?.paranoiaSkill&&cfHas('Paranoia Defensiva');
 if(paranoia)state.nexAutoSceneUses.paranoiaSkill=false;
 const points=[{name:'Paranoia Defensiva',value:paranoia?5:0},{name:'Treinamento',value:trained},
  {name:'Bônus manual',value:Number(rec.other||0)},{name:'Equipamentos',value:Number(nexItemBonuses().skills[skill]||0)},
  ...nexSkillNamedModifiers(skill,trained),{name:'Homebrew',value:Number(hb.pericia||0)+Number(hb[({Iniciativa:'iniciativa',Fortitude:'fortitude',Reflexos:'reflexos',Vontade:'vontade'})[skill]]||0)},
  {name:title,value:bonus}];
 if(arcExerciseReady()&&['agi','for','vig'].includes(key)){const roll=weaponDice('1d8');points.push({name:'Treinamento Militarizado · 1d8',value:roll.total});arcConsumeExercise();save();window.d20xGradRest?.();}
 const mod=nexSkillRowsTotal(points),total=chosen+mod;
 const breakdown=nexSkillRowsText(points.filter(x=>x.value));
 const diceBreakdown=nexSkillRowsText(diceMods.filter(x=>x.value),'d20');
 cfResult(title+' · '+skill,dice.length+'d20 ('+(pool<=0?'menor':'maior')+')',chosen+(mod<0?' − ':' + ')+Math.abs(mod)+' = '+total+[breakdown,diceBreakdown].filter(Boolean).map(x=>' · '+x).join(''),total,{values:dice,faces:20,chosen},chosen,{base:chosen,points,dice:diceMods});
 if(cfConsumeEffect(state,skill)){save();renderStats();}
 return total;
}
function cfSequence(title,hits,hammer,anchor){
 const panel=weaponRollPanel;
 const head=panel.querySelector('.nex-weapon-roll-head');
 head.querySelector('strong').textContent=title;
 const content=document.createElement('div');content.className='weapon-results';
 if(hammer){
  const sum=hits.reduce((v,x)=>v+x.total,0),dt=10+Number(maxValues().peLimit)+nexB150Attribute('for');
  content.innerHTML='<div class="nex-weapon-roll-stats">'+[[Math.floor(sum/2),'Sucesso · Fortitude&nbsp;DT&nbsp;'+dt],[sum,'Dano total']].map(([v,l])=>'<div class="nex-weapon-roll-column"><div class="nex-weapon-roll-value">'+v+'</div><div class="nex-weapon-roll-label">'+l+'</div></div>').join('')+'</div>';
  window.NEX_TRAIL_LAST_MELEE?.(true,sum);
  logResult(title,'Dano combinado',hits.map(x=>x.total).join(' + '),sum);
 }
 hits.forEach((hit,i)=>{
  const block=document.createElement('div');block.className='cf-hit';
  if(hammer){
   const rows=hit.body.querySelectorAll('.weapon-line'),roll=rows[0];
   roll.querySelector('b').textContent='Golpe '+(i+1);
   roll.querySelector('small').textContent=hit.critical?'Crítico ×'+hit.multiplier:'Normal';
   roll.querySelector('strong').textContent=hit.total;
   const details=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent='Dano do golpe · '+hit.damageExpr;
   details.append(summary,...[...rows].slice(1));
   block.append(roll);const mods=hit.body.querySelector('.dx-modifiers');if(mods)block.append(mods);block.append(details);
   details.addEventListener('toggle',()=>positionWeaponRoll(anchor));
  }else{
   const h=document.createElement('h4');h.textContent=(i+1)+' · '+hit.name;
   block.append(h,...hit.body.childNodes);
  }
  content.append(block);
 });
 panel.replaceChildren(head,content);panel.scrollTop=0;positionWeaponRoll(anchor);
}
function cfAction(e){
 const btn=e.type==='change'?e.target.closest('select[data-passive-choice]'):e.target.closest?.('button[data-cf]'),box=btn?.closest('.cf-tools'),entry=box?.closest('[data-nex-ability-id]');
 if(!entry||!fighterList.contains(entry)||btn.disabled)return;
 const n=entry.dataset.nexAbilityId.split('|')[0],action=btn.dataset.passiveChoice||btn.dataset.cf;
 if(!cfEligible(n)||!cfHas(n))return;
 if(n==='Sincronia Paranormal'&&action!=='unsync'&&occultRequirement(n)){
  e.preventDefault();e.stopImmediatePropagation();return toast('Requer '+occultRequirement(n)+'.');
 }
 if(state.class==='Especialista'&&specRequirement(n))return toast('Requer '+specRequirement(n)+'.');
 const req=combatCardRequirement(n,entry.dataset.nexAbilityId.split('|')[1],generalId(entry));if(req)return toast('Requer '+req+'.');
 e.preventDefault();e.stopImmediatePropagation();
 hideWeaponRoll();
 const val=key=>box.querySelector('[data-cf-field="'+key+'"]')?.value;
 const r=state.nexAutoRoundUses??={},s=state.nexAutoSceneUses??={},c=state.nexAutoChoices??={},k=cfKey(n);
 const finish=()=>{renderStats();renderAttacks();save();if(state.class==='Ocultista')window.NEX_RITUAL_TOOLS?.refresh?.();};
 const pay=cost=>{
  const amount=cfCost(cost);
  if(!amount)return true;
  if(cfAvailable()<amount){toast(cfUnit()+' insuficientes.');return false;}
  const tmp=Number(state.temporaryResources?.pe||0),fromTemp=Math.min(tmp,amount);
  if(fromTemp)state.temporaryResources.pe-=fromTemp;
  state.peCurrent-=amount-fromTemp;return true;
 };
 const record=(text,v=1)=>{logResult(n,ppPowers.has(n)?'Poder paranormal':generalPowers.has(n)?'Poder geral':'Poder de '+state.class,text,v);toast(text);};
 const skill=val('skill'),attr=val('attr');
 const input=key=>String(val(key)||'').trim().replace(/\s+/g,' ').slice(0,80);
 const test=(name,cost=0,bonus=0,extraDice=0,attributeOverride='',onceScene='')=>{
  const trigger=[...document.querySelectorAll('button[data-nex-skill-roll]')].find(b=>b.dataset.nexSkillRoll===name&&b.classList.contains('nex-skill-dice-button'));
  if(!trigger||!state.skills[name])return toast('Perícia indisponível.');
  const prev=state.nexAutoPending,old=state.nexLastSkillRoll,pe=state.peCurrent,temp=state.temporaryResources?.pe;
  if(prev&&prev.skill===name&&prev.kind==='skill')return toast('Use ou cancele o teste preparado de '+name+' antes de ativar este poder.');
  if(!pay(cost))return;
  const effect={id:onceScene||'specialistTest',kind:'skill',name:n,skill:name,bonus,extraDice,attributeOverride,onceScene:!!onceScene,cost:0};
  if(action==='ppVital')effect.id='anteciparVitalidade';
  if(action==='pain')effect.bonusDie=6;
  if(['whisperTest','whisperOther'].includes(action)){effect.id='b50SussurrosTeste';effect.b50DT=Number(val('dt'));}
  if(action==='improvise')effect.name+=' · '+val('element');
  state.nexAutoPending=effect;
  try{trigger.click();}
  finally{
   if(state.nexAutoPending===effect||!state.nexAutoPending)state.nexAutoPending=prev;
   if(state.nexLastSkillRoll===old){state.peCurrent=pe;if(temp!=null)state.temporaryResources.pe=temp;}
   save();
  }
  const result=state.nexLastSkillRoll;
  if(!result||result===old||result.name!==name)return;
  const total=(result.lower?Math.min(...result.rolls):Math.max(...result.rolls))+result.bonus;
  const popup=by('nex25RollBody')?.querySelector('.nex25-roll-title');
  if(popup)popup.textContent=effect.name+' · '+name+(action==='nerd'?(total>=20?' · Sucesso':' · Falha'):'');
  if(action==='ppClue'){const dt=Math.max(0,Number(val('dt'))-5),outcome='DT '+dt+(total>=dt?' · Sucesso':' · Falha');if(popup)popup.textContent+=' · '+outcome;result.causalidadeDT=dt;result.causalidadeSucesso=total>=dt;record(name+' · '+outcome,total);}
  if(popup&&action==='ppChaos')popup.textContent+=' · Caos '+result.rolls.at(-1)+' · DT '+val('dt');
  if(popup&&action==='impress')popup.textContent+=total>=+val('dt')?' · +'+Math.floor((total-Number(val('dt')))/5)+' em perícias':' · Falha';
  if(popup&&name==='Iniciativa'&&cfHas('Proativo')&&result.rolls.some(x=>x>=19))popup.textContent+=' · Ação padrão extra';
  return true;
 };
 const integer=(key,min=0,max=999)=>val(key)!==''&&Number.isInteger(+val(key))&&+val(key)>=min&&+val(key)<=max;
 const selectedRecipient=cfRecipient(val('recipient'));
 const requireRecipient=()=>{if(selectedRecipient)return true;toast('Selecione uma ficha local ou um aliado cadastrado.');return false;};
 const target=(['npcTreatment','ppShare'].includes(action)&&selectedRecipient?.actor?selectedRecipient.label:input('target')),already=list=>(list||[]).some(x=>norm(x)===norm(target));
 const affinity=ppPowers.has(n)&&ppAffinity(n),last=ppLast();
 const ppShow=(expr,detail,value,roll)=>cfResult(n,expr,detail,value,roll);
 const ppDice=(expr,label)=>{const roll=weaponDice(expr);ppShow(expr,label+' · '+roll.detail,roll.total,roll);return roll;};
 const ppReroll=()=>{
  const old=last.rolls.slice(),dice=old.slice(),best=xs=>last.lower?Math.min(...xs):Math.max(...xs),retry=action==='ppRetry',key=retry?'b50Apatia':'percepcaoParanormal';
  if(last.used?.[key])return;
  if(retry){
   if(!['Reflexos','Fortitude','Vontade'].includes(last.name)||!pay(2))return;
   for(let i=0;i<dice.length;i++)dice[i]=weaponD20();
  }else{
   const positions=[Number(val('die')),...(affinity&&val('other')?[Number(val('other'))]:[])];
   if(new Set(positions).size!==positions.length||positions.some(i=>!(old[i]<10)))return toast('Escolha dados diferentes abaixo de 10.');
   for(const i of positions)dice[i]=weaponD20();
  }
  last.rolls=retry&&affinity&&best(old)>best(dice)?old:dice;
  (last.used??={})[key]=true;
  const chosen=best(last.rolls);
  ppShow(last.name,old.join(', ')+' → '+dice.join(', ')+(last.rolls===old?' · mantido o anterior':''),chosen+Number(last.bonus||0),{values:last.rolls,faces:20,chosen});
 };
 switch(action){
 case 'ppLearn':{
  const id=generalId(entry);
  if(!id||state.nexAutoLearnedPower?.[id]||!ppLearnList().some(x=>x.key===val('learn')))return;
  const key=val('learn');
  if(!window.NEX_LEARN_POWER_RITUAL?.(key,ppCap()))return toast('Ritual indisponível.');
  (state.nexAutoLearnedPower??={})[id]=key;break;
 }
 case 'ppGrant':{
  const pick=ppGrants().find(x=>x.key===val('grant')),list=(c.b50ClassGrants??={})[n]??=[];
  if(!pick||cfHas(pick.name)||list.length>=(affinity?2:1)||list.includes(pick.key))return;
  list.push(pick.key);break;
 }
 case 'ppRes':if(['Sangue','Morte','Conhecimento','Energia'].includes(val('element')))c.resistElement=val('element');break;
 case 'ppRepeat':case 'ppRetry':if(last?.rolls?.length)ppReroll();break;
 
 
 
 case 'ppShield':{
  const dodge=Number(by('nex20Dodge')?.textContent);
  if(!dodge)return toast('Esquiva indisponível. Confira a condição e o treinamento em Reflexos.');if(r.ppShield||!pay(1))return;
  r.ppShield=true;ppShow('Esquiva',dodge+' + 5',dodge+5);break;
 }
 case 'ppReflex':if(affinity&&r.ppShield)test('Reflexos',0,5);break;
 case 'ppClue':if(!integer('dt'))return toast('Informe a DT.');if(!s.causalidadeFound||affinity)test(skill);break;
 case 'ppFound':s.causalidadeFound=true;break;
 case 'ppEntropy':{
  const parse=x=>input(x).split(/[ ,;]+/).map(Number),dice=parse('pool'),indices=[...new Set(parse('indices').map(x=>x-1))];
  if(dice.some(x=>!Number.isInteger(x)||x<1||x>20)||!indices.length||!affinity&&indices.length!==1||indices.some(i=>!Number.isInteger(i)||!dice[i]))return toast('Confira os dados e as posições a repetir.');
  if(!pay(2))return;
  const before=dice.join(', ');for(const i of indices)dice[i]=weaponD20();
  ppShow('Repetição de d20',before+' → '+dice.join(', '),dice[indices[0]],{values:dice,faces:20});break;
 }
 case 'ppAction':c.actionScene=!c.actionScene;break;
 case 'ppAvoid':case 'ppEscape':{
  if(s.escaparPV)return;
  if(action==='ppAvoid'){if(!affinity||state.pvCurrent<=0)return;record('Dano evitado · PV mantidos.');}
  else{if(state.pvCurrent>0)return;state.pvCurrent=1;}
  s.escaparPV=true;break;
 }
 case 'ppTemp':if(!r.reaproveitado){nexAbilityTempGrant('pe',affinity?3:2,true);r.reaproveitado=true;}break;
 case 'ppSurge':if(!(affinity?r:s).surtoTemporal&&pay(3)){s.surtoTemporal=r.surtoTemporal=true;record('Ação padrão adicional neste turno.');}break;
 case 'ppAnatomy':case 'ppShift':{
  const roll=weaponDice('1d4'),value=roll.total;
  ppShow('1d4',action==='ppShift'?(value===1?'Deslocamento paranormal':'Permanece no lugar'):(value%2?'Dano adicional mantido':'Dano adicional ignorado'),value,roll);break;
 }
 case 'ppBlade':if(!affinity&&!s.ppBlade&&pay(2))s.ppBlade=true;break;
 case 'ppBladeHit':case 'ppExtra':{
  const extra=action==='ppExtra',pe=state.peCurrent,tmp=state.temporaryResources?.pe;
  if(!affinity&&!s.ppBlade||extra&&(r.ppExtra||!pay(1)))return;
  const blade={id:'pp-blood',name:n,category:'Arma',equipped:true,quantity:1,ppBlood:true};
  if(!rollEquippedWeapon(btn,{blade})){state.peCurrent=pe;if(tmp!=null)state.temporaryResources.pe=tmp;return;}
  if(extra)r.ppExtra=true;break;
 }
 case 'ppFever':if(['for','agi'].includes(val('blood')))c.ppBloodAttr=val('blood');break;
 case 'ppRegen':{
  if(!ppWounded()||r.sangueVivo||s.sangueVivoUsed&&!s.sangueVivo)return;
  const amount=Math.min(affinity?5:2,ppLimit()-state.pvCurrent);
  if(amount<1)return;
  window.NEX_TEMP_RESOURCE_CHANGE('pv',amount);s.sangueVivo=s.sangueVivoUsed=r.sangueVivo=true;break;
 }
 case 'ppTrap':if(affinity)test(skill,0,5);break;
 case 'ppVital':if(Number(c.vitalityCharges||0)<ppCharges())test(skill,0,0,1);break;
 case 'ppSleep':c.vitalityCharges=Math.max(0,Number(c.vitalityCharges||0)-(affinity?2:1));break;
 case 'ppFear':{
  const names=[...new Set([...(selectedRecipient?.actor?[selectedRecipient.label]:[]),...target.split(',').map(x=>x.trim()).filter(Boolean)])],day=state.nexAutoDayUses??={},used=day.b50AuraTargets||[];
  if(!names.length||!affinity&&names.length>1||names.some(x=>ppUsed(used,x)))return toast('Confira os alvos e os usos de hoje.');
  if(!pay(2))return;
  day.b50AuraTargets=[...used,...names];
  for(const a of cfRecipientList())if(a.actor)cfRemoveEffect(a,cfEffectId(n,'aura-condition'));
  s.ppFear=names.join(', ');s.ppFearResolved={};s.ppFearDT=ppDt('pre')+(affinity?5:0);
  ppShow('Vontade · DT',s.ppFear+' · Apavorado ou Abalado em sucesso',ppDt('pre')+(affinity?5:0));break;
 }
 case 'ppEndFear':case 'ppDay':
  if(action==='ppDay')delete (state.nexAutoDayUses??={}).b50AuraTargets;
  delete s.ppFear;delete s.ppFearResolved;
  for(const a of cfRecipientList())if(a.actor)cfRemoveEffect(a,cfEffectId(n,'aura-condition'));
  window.D20X_REFRESH_ALLIES?.();break;
 case 'ppRead':if(!input('question'))return toast('Informe a pergunta.');if(pay(1)){c.ppResearch={question:input('question')};record(c.ppResearch.question);}break;
 case 'ppAnswer':if(!c.ppResearch||c.ppResearch.answer||!input('answer'))return toast('Informe a resposta da fonte.');c.ppResearch.answer=input('answer');record(c.ppResearch.answer);break;
 case 'ppOther':if(affinity)c.absorverOutro=!c.absorverOutro;break;
 case 'ppConnect':if(!input('device'))return toast('Informe o dispositivo ligado em contato.');if(!s.conexaoEmpatica&&pay(2)){s.ppDevice=input('device');s.conexaoEmpatica=true;delete s.devicePending;record('Contato estabelecido com '+s.ppDevice+' durante a cena.');}break;
 case 'deviceAsk':if(!s.conexaoEmpatica||s.devicePending||!input('question'))return toast('Informe uma mensagem.');s.devicePending=input('question');record('Mensagem enviada a '+s.ppDevice+'; aguardando o mestre.');break;
 case 'deviceNote':{if(!s.conexaoEmpatica||!s.devicePending||!input('answer'))return toast('Envie uma mensagem e informe a resposta do mestre.');
  const text=s.ppDevice+' · '+s.devicePending+' → '+input('answer');(s.deviceNotes??=[]).push(text);s.deviceNotes=s.deviceNotes.slice(-20);
  cfNarrativePage('Comunicações paranormais',s.ppDevice,'Mensagem: '+s.devicePending+'\nResposta da mesa: '+input('answer'));delete s.devicePending;record(text);break;}
 case 'ppDisconnect':delete s.conexaoEmpatica;delete s.ppDevice;delete s.devicePending;delete s.deviceNotes;break;
 case 'ppDeviceTest':if(s.conexaoEmpatica&&affinity&&cfDeviceSkill(skill))test(skill,0,5);break;
 case 'ppChaos':{
  if(!integer('dt'))return toast('Informe a DT.');
  const before=c.caosDT,san=state.sanCurrent;c.caosDT=Number(val('dt'));
  if(!test(skill))c.caosDT=before;
  else if(san>state.sanCurrent){const title=by('nex25RollBody')?.querySelector('.nex25-roll-title');if(title)title.textContent+=' · −'+(san-state.sanCurrent)+' SAN';}
  break;
 }
 case 'ppAmmo':{
  if(c.ppAmmo||!ppWeapons().some(x=>x.id===val('weapon')))return;
  if(Number(state.pvCurrent)<2)return toast('PV insuficientes.');
  window.NEX_TEMP_RESOURCE_CHANGE('pv',-2);c.ppAmmo={id:val('weapon'),die:affinity?'1d8':'1d6'};break;
 }
 case 'ppDiscard':delete c.ppAmmo;break;
 case 'ppGravity':{
  const ids=[val('gravity0'),...(affinity?[val('gravity1'),val('gravity2')]:[])].filter(Boolean);
  if(new Set(ids).size!==ids.length)return toast('Escolha itens distintos.');
  c.gravidadeItem=ids[0]||'';c.ppGravity=ids.slice(1);renderInventory();break;
 }
 case 'ppAcid':if(!s[k]&&pay(1)){s[k]=true;s.ppAcid=val('acid')==='hand'?'':val('acid');}break;
 case 'ppNetworkCount':if(!integer('count',0,99))return;c.comunicativaCount=Number(val('count'));break;
 case 'ppNetwork':if(!integer('count',0,99)||!['Fortitude','Reflexos','Vontade'].includes(skill))return;c.comunicativaCount=Number(val('count'));test(skill,0,c.comunicativaCount*2);break;
 case 'ppBorrow':if(!s.transmissaoSkill&&integer('value',0,9)&&state.skills[skill]&&[0,5,10,15].includes(+val('rank'))&&pay(2))s.transmissaoSkill={skill,attr:+val('value'),training:+val('rank')};break;
 case 'ppBorrowRoll':if(s.transmissaoSkill)test(s.transmissaoSkill.skill);break;
 case 'ppReceive':{
  const gift=val('gift');if(s.transmittedPower||!ppPowers.has(gift)||['Transmissão de Poder','Aprender Ritual','Expansão de Conhecimento'].includes(gift)||cfHas(gift))return;
  if(!input('donor'))return toast('Informe o portador conectado ao Sino.');
  if(!pay(3))return;s.transmittedPower=gift;s.transmittedDonor=input('donor');record('Poder recebido: '+gift+' · '+s.transmittedDonor);break;
 }
 case 'ppBlock':{
  if(!integer('damage',1)||!affinity&&r[k]||!pay(2))return;
  const reduction=val('shield').startsWith('Munição')?20:10;r[k]=true;
  ppShow('Dano restante',val('damage')+' − RD '+reduction,Math.max(0,Number(val('damage'))-reduction));break;
 }
 case 'ppCorrosive':if(!s[k]&&pay(1))s[k]=true;break;
 case 'ppCorrode':if(s[k])ppDice(affinity?'2d10':'1d10','Sangue');break;
 case 'ppPleasure':if(affinity&&ppWounded()&&!s.prazerosoTemp){nexAbilityTempGrant('pv',20,true);s.prazerosoTemp=true;}break;
 case 'ppBind':if(!state.items.some(i=>i.nexB189Instrument)){state.items.push({id:'b189-instrument-'+Date.now(),name:n,category:'Arma',quantity:1,spaces:2,equipped:false,nexB189Instrument:true,nexInfo:{name:n,category:'Arma',kind:'Paranormal',proficiency:'Armas Táticas',wield:'Duas mãos',tier:'II',spaces:2,damage:'2d8',critical:'20',multiplier:'2',damageType:'Energia',range:'Curto'}});renderInventory();}break;
 case 'ppEquip':{const i=state.items.find(i=>i.nexB189Instrument);if(i)equipItem(i.id,true);break;}
 case 'ppInitiative':case 'ppChoose0':case 'ppChoose1':{
  if(r.sobrepor)return;
  if(action==='ppInitiative'){
   if(r.ppRolls||!pay(2))return;
   r.ppRolls=[weaponD20()];if(affinity){r.ppRolls.push(weaponD20());break;}
  }
  const value=r.ppRolls?.[action==='ppChoose1'?1:0];if(!value)return;
  r.ppInit=value%2?-value:value;r.sobrepor=true;ppShow('Ajuste de Iniciativa',r.ppRolls.join(', '),r.ppInit,{values:r.ppRolls,faces:20,chosen:value});delete r.ppRolls;break;
 }
 case 'ppDistort':{
  const photo=cfRecordingPhotos().find(x=>x.id===val('recordingPhoto')),label=input('recording')||photo?.label;
  if(!label)return toast('Informe o registro fictício ou selecione uma imagem.');
  const key=norm(label),owner=state,apply=src=>{
   if(state!==owner||!cfHas(n)||ppAffinity(n)!==affinity)return;
   const mission=state.nexAutoMissionUses??={};
   if((mission.traceKeys||[]).includes(key))return toast('Este registro já está distorcido.');
   if(!affinity&&!pay(2))return;
   const result=label+' · '+(affinity?'Identidade e voz distorcidas (afinidade)':'Identidade distorcida na imagem');
   mission.traceKeys=[...(mission.traceKeys||[]),key].slice(-200);mission.traceRecords=[...(mission.traceRecords||[]),result].slice(-40);
   (s.ppDistortions??=[]).push(result);s.ppDistortions=s.ppDistortions.slice(-30);
   cfNarrativePage('Registros distorcidos',label,result+'\nRegistro de RPG. '+(src?'Cópia visual da imagem selecionada; original preservado.':'Sem arquivo de mídia selecionado.'),src);
   record(result);finish();
  };
  if(photo){
   if(!affinity&&cfAvailable()<cfCost(2))return toast(cfUnit()+' insuficientes.');
   btn.disabled=true;cfDistortedCopy(photo.photo.src).then(src=>{if(state===owner&&state.nexAutoSceneUses===s&&cfRecordingPhotos().some(x=>x.photo===photo.photo))apply(src);}).catch(()=>toast('Não foi possível processar a imagem. Nenhum custo aplicado.')).finally(()=>{btn.disabled=false;});
   return;
  }
  apply();return;
 }
 case 'ppShare':{
  if(!target||!ppWounded()||!state.skills[skill]?.training)return toast('Informe o alvo e uma perícia treinada.');
  const list=s.ppLoans??=[];
  if(new Set([...list.map(x=>norm(x.target)),norm(target)]).size>(affinity?3:1)||new Set([...list.map(x=>x.skill),skill]).size>(affinity?2:1))return toast('Limite de empréstimos atingido.');
  if(!list.some(x=>norm(x.target)===norm(target)&&x.skill===skill))list.push({target,allyId:selectedRecipient?.actor?.id,skill,rank:Number(state.skills[skill].training)});
  window.D20X_REFRESH_ALLIES?.();break;
 }
 case 'ppMud':case 'ppMudHit':{
  if(action==='ppMud'?(s.ppMud||!pay(2)):!s.ppMud)return;
  s.ppMud=true;const roll=weaponDice(affinity?'6d6':'3d6');ppShow(roll.expression+' de Morte',(affinity?'Enredado':'Lento')+' · sucesso '+Math.floor(roll.total/2)+' sem condição',roll.total,roll);break;
 }
 case 'ppSave':if(!c.b150Checkpoint&&pay(2))c.b150Checkpoint={pv:state.pvCurrent,pe:state.peCurrent,san:state.sanCurrent,created:Date.now(),days:ppDaily(affinity)};break;
 case 'ppClear':delete c.b150Checkpoint;break;
 case 'ppRestore':{
  const old=c.b150Checkpoint,cost=cfCost(3);if(!old)return;
  if(Date.now()-old.created>86400000*(old.days||ppDaily(affinity)))return toast('Marcador expirado.');
  if(old.pe<cost||cfAvailable()<cost)return toast('Recursos insuficientes.');
  for(const key of ['pe','pv','san'])state[key+'Current']=Math.min((window.NEX_RESOURCE_BASE_MAX?.()||maxValues())[key],Number(old[key])||0);
  state.peCurrent=Math.max(0,state.peCurrent-cost);delete c.b150Checkpoint;
  s.ppJump=true;const roll=ppDice('1d4+1','Rodadas de Pasmo · Alquebrado e Frustrado pela cena');s.ppStun=roll.total;break;
 }
 case 'pet':{
  const picks=[val('pet1'),val('pet2')];
  if(picks[0]===picks[1]||picks.some(x=>!state.skills[x]||['Luta','Pontaria'].includes(x)))return toast('Selecione duas perícias diferentes.');
  [c.petSkill1,c.petSkill2]=picks;break;
 }
 case 'partner':{
  const name=input('ally')||c.parceiro;if(!name)return toast('Informe o aliado.');
  let ally=contactRows().find(x=>x.id===c.partnerId)||contactRows().find(x=>norm(x.name)===norm(name)&&!x.d20xOpportunisticContact);
  if(!ally){
   if(contactRows().length>=50)return toast('Limite de aliados atingido.');
   ally={id:'partner_'+crypto.randomUUID(),name,type:['Humano','Animal','Paranormal','Outro'].includes(val('partnerType'))?val('partnerType'):'Humano',status:'Disponível',pv:null,maxPv:null,attributes:{agi:1,for:1,int:1,pre:1,vig:1},skills:[],ability:{name:'',effect:'manual',value:'',skill:'',cost:0},benefits:'',sceneLimit:0};
   state.d20xAllies=[...contactRows(),ally];
  }
  c.parceiro=ally.name;c.partnerId=ally.id;window.D20X_REFRESH_ALLIES?.();contactShow(ally.id);break;
 }
 case 'partnerOff':delete c.parceiro;delete c.partnerId;break;
 case 'spendProactive':if(s.proativoExtra){delete s.proativoExtra;record('Ação extra de Iniciativa consumida.');}break;
 case 'grandBlood':if(s.grandBlood){const d=weaponDice('2d4');cfResult(n,'Dano extra de Sangue do aliado',d.detail+' · até o fim da cena',d.total,d);}break;
 case 'fearCheck':{
  const label=val('fearTarget'),a=cfRecipientList().find(x=>x.actor&&x.label===label);
  if(!s.ppFear||!s.ppFear.split(',').map(x=>x.trim()).includes(label)||s.ppFearResolved?.[label])return toast('Alvo indisponível ou já resolvido.');
  const dt=s.ppFearDT??(ppDt('pre')+(affinity?5:0));let total;
  if(integer('will',-99,999))total=Number(val('will'));
  else if(a){
   const rank=(a.actor.skills||[]).find(x=>x.name==='Vontade'||x.skill==='Vontade'),bonus=Number(rank?.bonus??rank?.training??rank?.value??0)||0;
   const pool=(Number(a.actor.attributes?.pre)||0)+cfEffectDice(a.actor,'Vontade').reduce((v,x)=>v+x.value,0);
   const rolls=Array.from({length:Math.min(40,pool<=0?2-pool:pool)},weaponD20);
   total=(pool<=0?Math.min(...rolls):Math.max(...rolls))+bonus+cfEffectPoints(a.actor,'Vontade').reduce((v,x)=>v+x.value,0);
   record(label+' · '+rolls.join(', ')+' · resistência',total);
  }else return toast('Informe o resultado da Vontade.');
  const result=total>=dt?'Abalado':'Apavorado';
  (s.ppFearResolved??={})[label]=result;
  if(a)cfSendEffect(a,n,'aura-condition',total>=dt?-1:-2);
  window.D20X_REFRESH_ALLIES?.();record(label+' · Vontade '+total+' contra DT '+dt+' · '+result,total);break;
 }
 case 'climate':if(!integer('weatherDamage',1))return toast('Informe o dano climático.');cfResult(n,'Dano climático',val('weatherDamage')+' PV de dano evitados · imunidade a calor e frio extremos',0);break;
 case 'supplies':{
 if(state.nexAutoMissionUses?.provisoes)return toast('Usado nesta missão.');
 const i=nexUtilityCatalog(true).find(x=>x.key===val('supply'));
 if(!i)return toast('Escolha o suprimento.');
        const tier=['0','I','II','III','IV'][i.tier],record={id:'utility-'+Date.now()+'-'+Math.random().toString(36).slice(2),name:i.name,category:i.inventoryCategory,quantity:1,spaces:Math.max(0,Number(i.spaces)||0),nexInfo:{name:i.name,category:i.inventoryCategory,tier,spaces:Number(i.spaces),description:i.description||'',catalogSection:i.section,catalogSource:String(i.source||'')},detail:'Categoria: '+tier,description:i.description||'',nexAbilityTemporary:false};
        if(!window.NEX_CARRY?.canAddItem(record))return toast('Item bloqueado por carga ou patente.');
 state.items=[...(state.items||[]),record];(state.nexAutoMissionUses??={}).provisoes=true;
 logResult(n,'Interlúdio',i.name+' · categoria '+tier,1);toast(i.name+' adicionado ao inventário.');break;}

 case 'meditateReset':delete state.nexAutoInterludeUses.meditacao;break;
 case 'meditate':{
  const factor=Number(val('factor')),before=Number(state.peCurrent);
  if(![1,2,6,8].includes(factor)||state.nexAutoInterludeUses?.meditacao)return;
  if(before>=maxValues().pe)return toast(cfUnit()+' já estão no máximo.');
  window.NEX_TEMP_RESOURCE_CHANGE('pe',factor*maxValues().peLimit);
  (state.nexAutoInterludeUses??={}).meditacao=true;
  cfResult(n,'Recuperação de '+cfUnit(),factor+' × '+maxValues().peLimit+' até o máximo',state.peCurrent-before);break;
 }
 case 'focus':case 'focusRoll':{
  const id=generalId(entry),selected=c.focoPericiaById?.[id]??(nexFocusRecords()[0]?.key===id?c.focoPericia:''),which=action==='focus'?val('focus'):selected;
  if(!id||!generalTrained(which)||['Luta','Pontaria'].includes(which)||which!==selected&&nexFocusSelectedSkills().includes(which))return toast('Escolha outra perícia treinada.');
  if(action==='focusRoll')test(which);else (c.focoPericiaById??={})[id]=which;
  break;
 }
 case 'improve':case 'improveAbility':{
  const id=generalId(entry),ability=action==='improveAbility',choice=ability?'ability:'+input('ability'):val('ritual');
  if(!id)return;
  if(ability?(!input('ability')||!integer('baseDT')):!(state.rituals||[]).some(x=>String(x.id)===choice))return toast('Confira a escolha e a DT.');
  if(generalEnhancement(choice,id)>=5)return toast('Este alvo já tem duas melhorias.');
  (state.nexAutoEnhancements??={})[id]=choice;
  if(ability)cfResult(n,input('ability'),val('baseDT')+' + '+generalEnhancement(choice),Number(val('baseDT'))+generalEnhancement(choice));
  break;
 }
 
 case 'arcPredador':if(!r[k]&&pay(5)){r[k]=true;r.cfPredatorReady=true;record('Ação padrão extra disponível.');}break;
 case 'arcPredadorOther':if(r.cfPredatorReady){delete r.cfPredatorReady;record('Ação adicional de dano consumida.');}break;
 case 'arcPredadorStrike':{
  if(!r.cfPredatorReady)return;
  const weapon=cfWeapons().find(w=>w.id===val('weapon')),button=weapon&&[...document.querySelectorAll('[data-nex-weapon-roll]')].find(b=>b.dataset.nexWeaponRoll===weapon.id);
  if(!button)return toast('Equipe a arma para atacar.');
  if(!rollEquippedWeapon(button,{name:n,action:'arcPredadorStrike'}))return;delete r.cfPredatorReady;break;
 }
 case 'arcManobra':{
  const last=r.arcLastMelee,t=input('target');if(!last||last.natural===1||last.used||!t||last.target&&last.target!==t)return toast('Confirme o acerto e o mesmo alvo.');
  if(!pay(2))return;last.used=true;cfTest(n+' · '+val('maneuver')+' · '+t,'Luta');break;
 }
 case 'arcExerciseArm':if(cfHas('Treinamento Militarizado')&&Number(arcPrep().d20xExercise)>0)arcPrep().d20xExerciseArmed=!arcPrep().d20xExerciseArmed;break;
 case 'arcExercicio':{
  if(!cfHas('Treinamento Militarizado')||!Number(arcPrep().d20xExercise))return;
  const roll=weaponDice('1d8');arcConsumeExercise();cfResult(n,roll.expression,'Bônus de exercício · '+roll.detail,roll.total,roll);break;
 }
 case 'arcAnalise':case 'arcAnaliseAlly':{
  const t=input('target');if(action==='arcAnalise'&&s.arcAnalise||action==='arcAnaliseAlly'&&(!t||(s.arcAnaliseAllies||[]).some(x=>x.name.toLowerCase()===t.toLowerCase())))return;
  const roll=weaponDice('1d6');
  if(action==='arcAnalise'){s.arcAnalise=roll.total;state.sanCurrent=Math.max(0,Number(state.sanCurrent||0)-roll.total);}
  else (s.arcAnaliseAllies??=[]).push({name:t,value:roll.total});
  cfResult(n+(action==='arcAnaliseAlly'?' · '+t:''),roll.expression,'Bônus em INT/PRE e perda de SAN: '+roll.total,roll.total,roll);break;
 }
 case 'arcProfissao':{
  if(state.nexAutoMissionUses?.arcProfissao)return;
  const old=arcExchangeItems().find(x=>String(x.id)===val('arcOld')),model=arcOperational().find(x=>arcCatalogId(x)===val('arcNew'));
  if(!old||!model||!arcCompatibleExchange(old,model))return toast('O item novo deve ter categoria e espaços iguais ou menores.');
  if(!pay(4))return;
  arcRemoveUnit(old);state.items.push(arcMakeItem(model));(state.nexAutoMissionUses??={}).arcProfissao=true;renderInventory();record('1 unidade de '+old.name+' trocada por '+model.name+'.');break;
 }
 case 'arcQuase':{
  const item=arcRecords().find(x=>String(x.id)===val('arcRepair')),pv=Number(val('arcPV')),max=Number(val('arcMaxPV')),mod=val('arcMod')||'';
  if(!item||!Number.isInteger(pv)||pv<0||!Number.isInteger(max)||max<0||max&&pv>max)return toast('Informe os PV do item após o reparo normal.');
  if(mod&&!arcApplyMod(item,mod))return toast('Modificação incompatível ou categoria indisponível.');
  item.arcItemPVMax=max;item.arcItemPV=max?Math.min(max,pv+10):pv+10;
  arcAction('Quase Novo · '+item.name,'maintenance',{itemId:String(item.id)});renderInventory();window.d20xGradRest?.();record(item.name+' · '+item.arcItemPV+' PV após manutenção.');break;
 }
 case 'arcPharma':{
  const kit=arcKits().find(x=>String(x.id)===val('arcKit')),model=arcMeds().find(x=>arcCatalogId(x)===val('arcMed'));if(!kit||!model)return toast('Escolha kit e medicamento.');
  const item=arcMakeItem(model),carry=window.NEX_CARRY,tier=carry?.tier(item),original=state.items;
  let allowed=false,reason='';
  try{if(Number(kit.arcKitUses||0)>=2)state.items=original.flatMap(x=>x!==kit?[x]:stock(kit)>1?[{...kit,quantity:stock(kit)-1}]:[]);
   allowed=!!carry?.canAddItem(item);if(!allowed){const lim=carry?.prestige()?.limits?.[tier-1];reason=tier>0&&!carry?.isMundane()&&carry?.categoryUsed(tier)>=lim?'Limite de categoria '+stat(model,'Categoria')+': '+carry.categoryUsed(tier)+'/'+lim+'. Libere uma vaga.':'Espaço insuficiente. Libere espaço no inventário.';}}
  finally{state.items=original;}
  if(!allowed)return toast(reason);
  if(!pay(2+2*arcTier(stat(model,'Categoria'))))return;
  const inter=state.nexAutoInterludeUses??={},count=Number(inter.arcPharma||0);if(count)arcAction('Farmacêutico de Campo · '+model.name);
  inter.arcPharma=count+1;kit.arcKitUses=Number(kit.arcKitUses||0)+1;
  if(kit.arcKitUses>=3){kit.arcKitUses=0;arcRemoveUnit(kit);}
  state.items.push(item);renderInventory();window.d20xGradRest?.();record(model.name+' criado.');break;
 }
 case 'arcLiturgia':{
  const id=val('ritual');if(!state.rituals.some(x=>String(x.id)===id)||arcLiturgias().includes(id)||nexB150Attribute('int')<2||nexB150Attribute('pre')<2||!pay(2))return;
  const inter=state.nexAutoInterludeUses??={};(inter.arcLiturgias??=[]).push(id);arcAction('Liturgia · '+state.rituals.find(x=>String(x.id)===id).name);window.d20xGradRest?.();record('DT do ritual aumentada em +2 até o próximo interlúdio.');break;
 }
 case 'arcNightRitual':{
  const night=arcNight(),model=arcNightRituals().find(x=>x.key===val('arcNightRitual'));if(!night?.bad||night.used||night.name||night.power||!model)return;
  const known=state.rituals.find(x=>x.name===model.name&&x.element===model.element),id=known?.id||'arc-night-'+Date.now();
  if(!known)state.rituals.push({...model,id,catalogKey:model.key,arcNightmare:true,note:model.description||'',extra:0});
  Object.assign(night,{name:model.name,ritualId:id,historyBeforeIds:(state.ritualToolkit?.history||[]).map(h=>h.id)});record('Ritual escolhido para uma única conjuração.');break;
 }
 case 'arcNightCast':{const night=arcNight();if(night?.bad&&!night.used&&night.ritualId)window.NEX_RITUAL_TOOLS?.openPowerCast?.(String(night.ritualId),'Terrores Noturnos');break;}
 case 'arcNightPower':{const night=arcNight(),name=val('arcNightPower');if(!night?.bad||night.used||night.name||night.power||!arcNightPowerList().includes(name))return;night.power=name;record('Poder escolhido para um único uso.');break;}
 case 'arcNightUsePower':{
  const night=arcNight();if(!night?.bad||night.used||!night.power)return;
  const name=night.power,cost=name==='Surto Temporal'?3:['Potencial Reaproveitado','Anatomia Insana'].includes(name)?0:Number(val('arcNightCost'));
  if(name==='Surto Temporal'&&s.surtoTemporal||name==='Potencial Reaproveitado'&&r.reaproveitado)return toast('Poder já usado no limite desta cena ou rodada.');
  if(!Number.isInteger(cost)||cost<0||cost>99||!pay(cost))return;
  if(name==='Potencial Reaproveitado'){nexAbilityTempGrant('pe',2,true);r.reaproveitado=true;record('+2 '+cfUnit()+' temporários.');}
  else if(name==='Surto Temporal'){s.surtoTemporal=r.surtoTemporal=true;record('Ação padrão extra registrada.');}
  else if(name==='Anatomia Insana'){const roll=weaponDice('1d4');cfResult(name,roll.expression,roll.total%2===0?'Dano adicional ignorado':'Dano adicional mantido',roll.total,roll);}
  else record(name==='Surto Temporal'?'Ação padrão extra registrada.':'Uso único registrado: '+name+'.');
  arcFinishNight(night);break;
 }
 case 'generalTest':{
  const [list,bonus,cost,,more,attr]=generalTests[n],which=list.length===1?list[0]:skill;
  if(list.length&&!list.includes(which))return;
  test(which,cost,bonus,more||0,attr||'');break;
 }
 case 'steal':if(!r[k]&&test('Crime'))r[k]=true;break;
 case 'drawMed':if(!r[k]){r[k]=true;record('Medicamento sacado nesta rodada.');}break;
 case 'question':case 'npcTreatment':{
  if(!target)return toast('Informe o alvo.');
  if(already(s[k]))return toast('Já usado nesse alvo nesta cena.');
  if(action==='question'){if(!test('Intimidação'))return;}
  else{
   const a=selectedRecipient?.actor;
   if(a&&s.npcCare?.[a.id])return toast('Já atendido nesta cena.');
   const roll=weaponDice('2d10+10');
   if(a){(s.npcCare??={})[a.id]={pv:roll.total};window.D20X_REFRESH_ALLIES?.();}
   cfResult(n+' · '+target,roll.expression,roll.detail+' PV temporários',roll.total,roll);
  }
  (s[k]??=[]).push(target);break;
 }
 case 'stigma':{
  if(!integer('amount',1))return toast('Informe o dano de medo recebido.');
  window.NEX_TEMP_RESOURCE_CHANGE('pv',-Number(val('amount')));record('Dano de medo convertido em PV.',Number(val('amount')));break;
 }
 case 'observe':test('Intuição');break;
 case 'devote':if(!s.palavrasDevocao&&pay(3))s.palavrasDevocao=true;break;
 case 'persuade':if(!integer('penalty',1))return toast('Informe a penalidade.');test('Diplomacia',0,-Math.max(0,+val('penalty')-5));break;
 case 'initiative':test('Iniciativa');break;
 case 'rational':test('Vontade',0,0,0,'int');break;
 case 'impress':if(!integer('dt'))return toast('Informe a DT.');test('Artes');break;
 case 'fort':test('Fortitude');break;
 case 'will':case 'scarAlert':if(action==='scarAlert'&&!scarsActive())return;test('Vontade');break;
 case 'dodge':{
  if(r.esquivaTatica)return;
  const value=Number(by('nex20Dodge')?.textContent);
  if(!value||d20xConditionSet().has('Indefeso'))return toast('Esquiva indisponível.');
  r.esquivaTatica=true;cfResult(n,'Reação especial','Segunda esquiva nesta rodada',value);break;
 }
 case 'markTarget':{const victim=selectedRecipient?.label||target;if(!tacticalCardGeneral(entry.dataset.nexAbilityId.split('|')[1],generalId(entry))||!generalTactical()||!victim)return toast('Informe o alvo atingido.');if(r.generalTargets?.includes(victim))return toast('Alvo já marcado.');if(cfAvailable()<cfCost(2))return toast('Recursos insuficientes.');if(selectedRecipient&&!cfSendEffect(selectedRecipient,n,'stealth-block',1,{period:'round'}))return toast('Alvo indisponível.');if(!pay(2))return;(r.generalTargets??=[]).push(victim);break;}
 case 'music':{
  const benefit=val('benefit'),who=selectedRecipient?.label||target;
  if(!who)return toast('Informe o beneficiário.');
  const [kind,amount]=({'+5 no dano':['tactic-damage',5],'+2 na margem de ameaça':['music-crit',2],'+5 no ataque':['music-hit',5],'+9 m de alcance':['music-range',9]})[benefit]||[];if(!kind)return;
  if(cfAvailable()<cfCost(2))return toast(cfUnit()+' insuficientes.');
  if(selectedRecipient&&!cfSendEffect(selectedRecipient,n,kind,amount,{once:true}))return toast('Não foi possível aplicar o efeito. Nenhum recurso gasto.');
  if(!pay(2))return;
  s.generalMusic=who+' · '+benefit;record(s.generalMusic);break;
 }
 case 'endMusic':delete s.generalMusic;break;
 case 'doubleMove':{
  const speed=generalSpeed();if(!speed)return toast('Movimento indisponível.');
  if(!pay(1))return;cfResult(n,'Deslocamento em metros',speed+' m × 2',speed*2);break;
 }
 case 'entryTest':case 'entryAlly':{
  if(state.nexAutoSessionUses?.entradaTriunfal)return;
  if(action==='entryTest'){if(skill==='Furtividade'||!test(skill,0,0,1))return;}
  else{if(!input('ally'))return toast('Informe o aliado.');record(input('ally')+' · +1d20 no primeiro teste elegível.');}
  (state.nexAutoSessionUses??={}).entradaTriunfal=true;break;
 }
 case 'scarOn':s.generalScars=true;break;
 case 'scarOff':delete s.generalScars;break;
 case 'scarDie':case 'doctor':case 'visibility':{
  if(action==='scarDie'&&!scarsActive())return;
  if(action==='doctor'&&!integer('amount'))return toast('Informe o valor do item.');
  if(action==='visibility'&&s[k]!=null)return;
  const roll=weaponDice(action==='visibility'?'1d4':action==='doctor'?'1d8+'+val('amount'):'1d8');
  if(action==='visibility')s[k]=roll.total;
  cfResult(n,roll.expression,roll.detail,roll.total,roll);break;
 }
 case 'noise':{
  const label=selectedRecipient?.label||target,original=Number(val('modifier'));
  if(!label||!integer('modifier',-20,20)||!original||!state.skills[skill])return toast('Informe o alvo, a perícia e o modificador.');
  if(selectedRecipient&&!selectedRecipient.actor)return toast('Selecione um aliado desta ficha ou um alvo externo.');
  if(!pay(4))return;
  const out=-original, correction=val('noiseMode')==='existing'?-2*original:out,line=label+' · '+skill+' · '+original+' → '+out+'d20';
  if(selectedRecipient)cfSendEffect(selectedRecipient,n,'dice',correction,{skill});
  (s.generalNoise??=[]).push(line);window.D20X_REFRESH_ALLIES?.();record(line,out);break;
 }
 case 'sneak':test('Furtividade');break;
 case 'ocCast':return window.NEX_RITUAL_TOOLS?.openPowerCast(val('ritual'),n==='Especialista Esotérico'?'Domínio Esotérico':n);
 case 'flux':return window.NEX_RITUAL_TOOLS?.sustainPair(val('a'),val('b'));
 case 'retentionRule':c.ocRetentionRule=!c.ocRetentionRule;break;
 case 'condition':case 'line':return window.NEX_RITUAL_TOOLS?.retainCast(val('active'),action==='condition');
 case 'flag':return window.NEX_RITUAL_TOOLS?.openConduit('flagelo');
 case 'sigil':s.ocHidden=!s.ocHidden;record(s.ocHidden?'Sigilos ocultos.':'Sigilos visíveis.');break;
 case 'element':case 'curse':{
  if(!['Sangue','Morte','Conhecimento','Energia'].includes(val('element')))return;
  if(action==='curse'&&!ocCurseElements().includes(val('element')))return toast('Escolha um elemento com ritual de 2º círculo.');
  c[action==='element'?'ritualElement':'maldicaoElemento']=val('element');break;
 }
 case 'favorite':if(!(state.rituals||[]).some(x=>String(x.id)===val('ritual')))return;c.favoriteRitual=val('ritual');break;
 case 'mystery':if(['Enganação','Intimidação'].includes(skill))test(skill,0,5);break;
 case 'identify':test('Ocultismo',0,10);break;
 case 'guide':if(!s.guiadoParanormal)test(skill,2,0,0,'','guiadoParanormal');break;
 case 'improvise':if(!s.improvisarComponentes&&test('Investigação',0,0,0,'','improvisarComponentes')){
  const t=state.nexLastSkillRoll,total=(t.lower?Math.min(...t.rolls):Math.max(...t.rolls))+t.bonus;(state.nexAutoSceneUses??={}).ocImprovised={element:val('element'),success:total>=15,claimed:false};
  record('Investigação · DT 15 · '+(total>=15?'Sucesso':'Falha'),total);
 }break;
 case 'claimComponents':{
  const found=s.ocImprovised;if(!found?.success||found.claimed||!ocElements.includes(found.element))return;
  const name='Componentes Ritualísticos de '+found.element;
  const item={id:'oc-component-'+Date.now(),name,category:'Geral',quantity:1,spaces:1,tier:0,equipped:false,nexInfo:{name,type:'Componente ritualístico',element:found.element}};
  if(window.NEX_CARRY?.canAddItem&&window.NEX_CARRY.canAddItem(item)===false)return toast('Limite de inventário atingido.');
  state.items.push(item);found.claimed=true;renderInventory();record(name+' · adicionado ao inventário.');break;
 }
 case 'paranormalItem':{const item=state.items.find(i=>String(i.id)===val('item')&&nexItemChoiceEligible('paranormalItem',i));c.paranormalItem=item?String(item.id):'';renderInventory();break;}
 case 'activateParanormal':{const item=state.items.find(i=>String(i.id)===val('activateItem')&&nexItemChoiceEligible('paranormalItem',i));if(item)record(item.name+' · ativação registrada sem custo de '+cfUnit()+'.',0);break;}
 case 'curseFailure':{if(!c.maldicaoElemento||!ocElements.includes(val('failedElement'))||!integer('amount',0,100))return;const loss=val('failedElement')===c.maldicaoElemento?0:Number(val('amount'));state.sanCurrent=Math.max(0,Number(state.sanCurrent)-loss);record('Preço da maldição · '+loss+' SAN perdidos',loss);break;}
 case 'grantTrail':{
  const id=String(generalId(entry)),grants=c.b100TrailGrants??=[],option=ocGrantOptions().find(o=>o.id===val('grant'));
  if(!ocRecords(n).some(x=>String(x.id)===id)||grants.some(g=>g.owner===id)||grants.length>=Math.min(3,ocRecords(n).length)||!option)return;
  const [trail,level]=option.id.split('|');grants.push({owner:id,trail,nex:Number(level)});record(option.label);break;
 }
 case 'sinStart':{
  const day=state.nexAutoDayUses??={},ks=[1,2,3,4].map(i=>val('skill'+i));
  if(day.sinestesia||new Set(ks).size!==4||ks.some(k=>!state.skills[k]))return toast('Escolha quatro perícias diferentes.');
  const attrs=ks.map(k=>state.skills[k].attr||SKILL_DATA.find(x=>x[0]===k)?.[1]);if(attrs.some(a=>!(a in state.attributes)))return;
  const die=new Uint32Array(1);crypto.getRandomValues(die);const cost=die[0]%6+1;state.sanCurrent=Math.max(0,Number(state.sanCurrent)-cost);day.sinestesia=true;c.sinestesiaAttrs={[ks[0]]:attrs[1],[ks[1]]:attrs[0],[ks[2]]:attrs[3],[ks[3]]:attrs[2]};record('Sinestesia · '+cost+' SAN',cost);break;
 }
 case 'sinExit':delete c.sinestesiaAttrs;break;
 case 'sinDay':delete c.sinestesiaAttrs;if(state.nexAutoDayUses)delete state.nexAutoDayUses.sinestesia;break;
 case 'intuition':test(skill,0,nexB150Attribute(bestAttribute('int','pre')));break;
 case 'whispers':if(!s.sussurros&&pay(2))s.sussurros=true;break;
 case 'whisperFail':if(s.sussurros){state.sanCurrent=Math.max(0,Number(state.sanCurrent)-1);record('Falha de perícia · −1 SAN',1);}break;
 case 'whisperOther':case 'whisperTest':if(!s.sussurros||!val('dt')||!Number.isInteger(+val('dt'))||+val('dt')<0||+val('dt')>150)return toast('Informe uma DT válida.');test(skill,0,action==='whisperTest'?2:0);break;
 case 'snapOcc':test('Ocultismo',1,val('target')==='Pessoa ou animal'?5:0);break;
 case 'coerce':test('Ocultismo');break;
 case 'pain':if(cfWounded()&&['Acrobacia','Atletismo','Furtividade'].includes(skill))test(skill,1);break;
 case 'monster':if(!input('monster'))return toast('Informe a criatura observada.');if(s.b50Olhos||!pay(3))return;s.b50Olhos=true;s.ocMonster=input('monster');break;
 case 'monsterTest':if(s.b50Olhos&&!['Luta','Pontaria'].includes(skill))test(skill,0,5);break;
 case 'predict':if(s.premonitorio||!cfPredictionModes.includes(val('predictionMode'))||!pay(3))return;s.premonitorio=true;s.predictionMode=val('predictionMode');s.predictionAuto=true;r.ocPrediction=true;record('Antevisão ativa · '+s.predictionMode);break;
 case 'keepPrediction':if(!s.premonitorio||r.ocPrediction||!pay(1))return;s.predictionAuto=true;r.ocPrediction=true;record('Antevisão mantida nesta rodada.');break;
 case 'predictionRecord':{
  const mode=s.predictionMode||'Investigação';
  if(!s.premonitorio||!r.ocPrediction||r.predictionRecord||!input('event')||(mode==='Investigação'&&!integer('urgency',0,99)))return toast('Informe os dados revelados pelo mestre.');
  if(mode==='Investigação')s.investigationRounds=Number(val('urgency'));else r.predictionReady=true;
  r.predictionRecord=mode+' · '+input('event')+(mode==='Investigação'?' · urgência '+s.investigationRounds:' · ações dos demais resolvidas');
  cfNarrativePage('Previsões',mode,r.predictionRecord);record(r.predictionRecord);break;}
 case 'predictionAct':if(!s.premonitorio||!r.ocPrediction||!r.predictionReady||r.predictionChosen||!state.skills[skill])return;{const prev=state.nexLastSkillRoll;test(skill);if(state.nexLastSkillRoll!==prev&&state.nexLastSkillRoll?.name===skill){r.predictionChosen=skill;record('Ação escolhida após os demais: '+skill);}}break;
 case 'endPrediction':cfPredictionEnd(s,r);break;
 case 'sync':case 'maintain':{
  const start=action==='sync';
  if(start?!!s.b50Sincronia:(!s.b50Sincronia||r.b50SincroniaPaid))return;
  if(!pay(start?2:1))return;
  s.b50Sincronia=true;r.b50SincroniaPaid=true;r.b50SincroniaLeft=Math.max(0,nexB150Attribute('pre'));r.ocGiven=[];r.ocAllyDice=[];window.D20X_REFRESH_ALLIES?.();break;
 }
 case 'give':{
  const qty=Number(val('qty')),id=val('syncTarget'),dest=id&&cfRecipient(id);
  if(id&&!dest?.actor)return toast('Aliado indisponível.');
  const ally=dest?.label||'Participante na mesa';
  if(!s.b50Sincronia||!r.b50SincroniaPaid||!Number.isInteger(qty)||qty<1||qty>r.b50SincroniaLeft)return;
  if(dest){
   const pool=r.ocAllyDice??=[];
   const old=pool.find(x=>x.id===dest.actor.id);
   if(old)old.qty+=qty;else pool.push({id:dest.actor.id,qty});
   window.D20X_REFRESH_ALLIES?.();
  }
  r.b50SincroniaLeft-=qty;const line=ally+' · +'+qty+'d20 em INT ou PRE';
  (r.ocGiven??=[]).push(line);record(line,qty);break;
 }
 case 'unsync':delete s.b50Sincronia;delete r.b50SincroniaPaid;delete r.b50SincroniaLeft;delete r.ocGiven;delete r.ocAllyDice;window.D20X_REFRESH_ALLIES?.();break;
 case 'trace':if(s.tracado||!pay(1))return;s.tracado=true;c.insideTrace=true;break;
 case 'step':if(s.tracado)c.insideTrace=!c.insideTrace;break;
 case 'health':{
  if(s.saude||!pay(3))return;
  const hp=10*Math.max(0,nexB150Attribute('pre'));nexAbilityTempGrant('pv',hp,true);s.saude=true;record('+'+hp+' PV temporários até o fim da cena.',hp);break;
 }
 case 'recoverLocked':{
  const amount=Number(val('amount')),inter=state.nexAutoInterludeUses??={},locked=Number(state.ritualToolkit?.flageloLockedPV||0);
  if(!nexTrailIs('Ocultista','Flagelador',10)||Number(inter.ocRecovery||0)>=cfRecoveryLimit())return;
  if(!Number.isInteger(amount)||amount<1||amount>locked)return toast('Informe a cura recebida, até '+locked+' PV.');
  state.ritualToolkit.flageloLockedPV-=amount;inter.ocRecovery=Number(inter.ocRecovery||0)+1;
  window.NEX_TEMP_RESOURCE_CHANGE('pv',amount);record('Cura aplicada · '+amount+' PV.',amount);break;
 }
 case 'refreshRecovery':if(state.nexAutoInterludeUses)delete state.nexAutoInterludeUses.ocRecovery;break;
 case 'mist':{
  const damaged=val('membrane')!=='Normal';
  if(s.nevoa)return;
  if(damaged&&Number(state.sanCurrent)<1)return toast('SAN insuficiente.');
  if(!pay(2))return;
  if(damaged)state.sanCurrent--;s.nevoa=true;s.nevoaDiscount=damaged;break;
 }
 case 'intSkill':if(!['Luta','Pontaria'].includes(skill))test(skill,cfKnowledgeCost(),0,0,'int');break;
 case 'tech':test('Tecnologia',0,5);break;
 case 'crime':test('Crime',1);break;
 case 'bag':case 'clearBag':{
  const item=state.items.find(i=>String(i.id)===val('item')&&nexItemChoiceEligible('utilidadesItem',i));
  if(action==='bag'&&!item)return;
  c.utilidadesItem=action==='bag'?String(item.id):'';renderInventory();break;
 }
 case 'move':if(r.movimentoTatico||!pay(1))return;r.movimentoTatico=true;record('Movimento Tático ativo até o fim do turno.');break;
 case 'tacticalDistance':{
  if(!r.movimentoTatico||!integer('distance',1,150))return;
  const distance=Number(val('distance')),available=generalSpeed();
  r.tacticalDistance=distance+' m · restante '+Math.max(0,available-distance)+' m'+(distance>available?' · excede o deslocamento':' · sem custo adicional de terreno');
  record(r.tacticalDistance,distance);break;
 }
 case 'clueDice':{const count=Number(val('steps'));if(Number.isInteger(count)&&count>=1&&count<=20)test(skill,count,0,count);break;}
 case 'nerd':if(!s.nerd)test('Atualidades',2,0,0,'','nerd');break;
 case 'search':if(!r.pensamentoAgil&&test(skill,2))state.nexAutoRoundUses.pensamentoAgil=true;break;
 case 'blast':{
  const base=Number(val('dt')),int=nexB150Attribute('int');
  if(!val('dt')||!Number.isInteger(base)||base<0||base>150)return toast('Informe uma DT entre 0 e 150.');
  cfResult(n,'DT de resistência',base+' + '+int+' · até '+int+' alvos excluídos',base+int);break;
 }
 case 'social':if(!s.firstImpression)test(skill);break;
 case 'flashback':{
  const origin=val('origin');
  if(origin===state.origin||!NEX12_ORIGIN_MAP[origin])return;
  c.flashbackOrigin=origin;break;
 }
 case 'fear':if(state.nexAutoSessionUses?.acolherTerror)return;state.nexAutoSessionUses={...state.nexAutoSessionUses,acolherTerror:true};record('Uso extra registrado nesta sessão.');break;
 case 'recruit':return contactRecruit();
 case 'viewContact':return contactShow(contactRecord()?.id);
 case 'dismiss':contactClear();break;
 case 'specMission':{
  contactClear();state.nexAutoReadNPCs=[];if(state.nexAutoInterludeUses)delete state.nexAutoInterludeUses.leituraFria;
  if(state.nexAutoMissionTempBase!==undefined&&state.temporaryResources)state.temporaryResources.pe=Math.min(Number(state.temporaryResources.pe||0),Number(state.nexAutoMissionTempBase||0));
  delete state.nexAutoMissionTempBase;record('Nova missão · aliado dispensado e reservas de Leitura Fria encerradas.');break;
 }
 case 'disguise':case 'kit':test('Enganação',1,action==='kit'?5:0);break;
 case 'hide':{
  const dt=val('dt'),visibility=val('visibility');
  if((dt!==''&&!integer('dt',0,150))||(visibility!==''&&!integer('visibility',0,150))||(!dt&&visibility!==''))return toast('Informe uma DT de 0 a 150. A visibilidade é opcional.');
  if(test('Furtividade')&&dt!==''){
   const result=state.nexLastSkillRoll,chosen=result.lower?Math.min(...result.rolls):Math.max(...result.rolls);
   const success=chosen+result.bonus>=Number(dt),initial=Number(visibility),final=success?Math.max(0,initial-2):initial;
   const scene=state.nexAutoSceneUses??={};if(visibility!==''){scene.specVisibility=final;if(!cfSelections.has(state))cfSelections.set(state,new Map());cfSelections.get(state).set(entry.dataset.nexAbilityId,{dt,visibility:String(final)});}scene.specHideResult=(success?'Sucesso':'Falha')+(visibility!==''?' · Visibilidade '+initial+' → '+final:success?' · −2 de visibilidade':' · sem redução');record(scene.specHideResult,visibility!==''?final:success?2:0);save();renderStats();
  }break;
 }
 case 'readReset':delete state.nexAutoInterludeUses.leituraFria;break;
 case 'read':{
  const npc=input('npc').toLocaleLowerCase('pt-BR'),count=Number(val('omissions'));
  if(!npc)return toast('Informe o NPC observado.');
  if(state.nexAutoInterludeUses?.leituraFria||state.nexAutoReadNPCs?.includes(npc))return toast('NPC já observado nesta missão.');
  if(!Number.isInteger(count)||count<0||count>3)return;
  (state.nexAutoReadNPCs??=[]).push(npc);
  (state.nexAutoInterludeUses??={}).leituraFria=true;
  state.nexAutoMissionTempBase??=Number(state.temporaryResources?.pe||0);
  nexAbilityTempGrant('pe',2*count);record('Leitura Fria · +'+2*count+' '+cfUnit()+' temporários',2*count);break;
 }
 case 'steady':test('Furtividade',2,0,1);break;
 case 'obstacle':test('Atletismo',0,0,0,'int');break;
 case 'autoEscape':if(s.b50PlanoAuto||!pay(2))return;s.b50PlanoAuto=true;record('Criar obstáculos · sucesso automático.');break;
 case 'memory':{
  if(s.remoerMemorias||!pay(2))return;
  s.remoerMemorias=true;
  const count=nexB150Attribute('int'),dice=Array.from({length:count>0?count:2-count},weaponD20),chosen=count>0?Math.max(...dice):Math.min(...dice);
  cfResult(n+' · '+(chosen>=15?'Sucesso':'Falha'),'INT · DT 15',dice.join(', '),chosen,{values:dice,faces:20,chosen},chosen);break;
 }
 case 'pressure':if(c.cfPressure||s.pressao||!pay(5))return;c.cfPressure=true;s.pressao=true;r.pressaoBonus=true;if(Number.isInteger(s.investigationRounds))s.investigationRounds++;
  for(const ally of cfRecipientList().filter(a=>a.actor))cfSendEffect(ally,n,'skill',2,{period:'round'});
  window.D20X_REFRESH_ALLIES?.();record('Rodada extra · +2 nas perícias'+(Number.isInteger(s.investigationRounds)?' · '+s.investigationRounds+' rodadas restantes':'')+'. Bônus aplicado aos aliados cadastrados nesta ficha.');break;
 case 'newCase':delete c.cfPressure;delete s.pressao;delete r.pressaoBonus;for(const ally of cfRecipientList().filter(a=>a.actor))cfRemoveEffect(ally,cfEffectId(n,'skill'));window.D20X_REFRESH_ALLIES?.();break;
 case 'investigationClock':{const count=Number(val('rounds'));if(Number.isInteger(s.investigationRounds)||!Number.isInteger(count)||count<1||count>99)return;s.investigationRounds=count;break;}
 case 'last':if(s.ultimaOlhada||s.investigationRounds!==1||!pay(2))return;s.ultimaOlhada=true;s.investigationRounds++;record('Urgência ampliada · '+s.investigationRounds+' rodadas restantes.');break;
 case 'aid':{
  const ally=selectedRecipient?.actor, label=selectedRecipient?.label||input('target'),target=selectedRecipient?.id||norm(label);
  if(!target||s.resgatarTargets?.includes(target))return toast('Informe um personagem ainda não atendido nesta cena.');
  const conditions=String(ally?.conditions||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
  if(selectedRecipient&&!ally)return toast('Selecione um aliado cadastrado nesta ficha ou informe o alvo externo.');
  if(ally&&!conditions.includes('Morrendo'))return toast('O aliado precisa estar morrendo.');
  if(Number(state.skills?.Medicina?.training||0)<10||!pay(2))return;
  (s.resgatarTargets??=[]).push(target);
  if(ally){ally.conditions=conditions.filter(x=>x!=='Morrendo').join(', ');window.D20X_REFRESH_ALLIES?.();}
  record('Primeiros socorros em '+label+' · '+(ally?'Morrendo removido':'sucesso automático registrado'));break;
 }
 case 'heal':case 'healMove':{
  const move=action==='healMove',count=Number(val('dice')),self=val('patient')==='Eu';
  if(!nexTrailIs('Especialista','Médico de Campo',10)||move&&r.medicoSalvacao||!Number.isInteger(count)||count<2||count>(state.nex>=99?5:state.nex>=65?4:state.nex>=40?3:2))return;
  const patient=cfRecipient(val('patient'))?.actor;
  if(!self&&val('patient')!=='Aliado'&&(!patient||patient.pv==null))return toast('Alvo indisponível.');
  if(patient&&Number(patient.pv)>=Number(patient.maxPv??9999))return toast('Aliado com PV completos.');
  if(!pay(count+(move?3:0)))return;
  const bonus=state.origin==='Agente de Saúde'?Math.max(0,Number(state.attributes.int)||0):0;
  const roll=weaponDice(count+'d12'+(bonus?'+'+bonus:''));
  const tacticHeal=cfTakeTactical(state,'heal');if(tacticHeal){roll.total+=tacticHeal;roll.detail+=' + '+tacticHeal+' (Tática de Abordagem)';}
  if(move)r.medicoSalvacao=true;
  if(self)state.pvCurrent=Math.min(maxValues().pv,Number(state.pvCurrent||0)+roll.total);
  else if(nexTrailIs('Especialista','Médico de Campo',65))r.b189RescueDefense=true;
  if(patient){
   const before=Number(patient.pv);
   patient.pv=Math.min(Number(patient.maxPv??9999),before+roll.total);
   roll.detail+=' · '+before+' → '+patient.pv+' PV';
   window.D20X_REFRESH_ALLIES?.();
  }
  cfResult('Paramédico · Cura',roll.expression,roll.detail,roll.total,roll);break;
 }
 case 'trauma':{
  const target=fighterList.querySelector('[data-nex-ability-id^="Equipe de Trauma|Trilha:"]');
  if(!target)return toast('Equipe de Trauma indisponível.');
  if(target.hidden)by("d20xAbilityFilters")?.querySelector('[data-d20x-ability-filter="all"]')?.click();
  target.open=true;target.scrollIntoView({block:'center'});return;
 }
 case 'ally':{
  const base=Number(val('base'));if(!val('base')||!Number.isInteger(base)||base<0||base>150)return toast('Informe o valor do aliado.');
  cfResult(n,'Aliado',base+' + 5',base+5);break;
 }
 case 'redirect':{
  const kind=val('redirectKind')||'none',value=Number(val('redirectValue')||0),condition=val('redirectCondition');
  if(!['pv','san','condition','none'].includes(kind)||kind==='san'&&state.d20xNoSanity||['pv','san'].includes(kind)&&(!Number.isInteger(value)||value<1||value>999))return toast('Informe o efeito final.');
  if(kind==='condition'&&!condition)return toast('Selecione a condição.');
  if(!pay(2))return;
  if(['pv','san'].includes(kind))window.NEX_TEMP_RESOURCE_CHANGE(kind,-value);
  if(kind==='condition'&&!d20xFlageloImmune(condition)&&!d20xConditionSet().has(condition))(state.d20xConditions??=[]).push({name:condition,note:'Guardião da Tropa'});
  if(val('outcome')==='partial'&&cfUnit()==='PE')window.NEX_TEMP_RESOURCE_CHANGE('san',1);
  record('Efeito de '+(selectedRecipient?.label||'aliado')+' redirecionado para você'+(kind==='condition'?' · '+condition:['pv','san'].includes(kind)?' · −'+value+' '+kind.toUpperCase():' · sem efeito'));break;
 }
 case 'knees':if(s.b50Sucesso||!pay(2))return;s.b50Sucesso=true;s.cfEffort={success:true,action:'Esforço Extra'};cfResult(n,'Esforço Extra','Sucesso automático · sem rolagem',1);break;
 case 'defense':case 'check':if(s.paranoiaUsed||!pay(3))return;s.paranoiaUsed=true;s.paranoiaDefense=action==='defense';s.paranoiaSkill=action==='check';break;
 case 'endDefense':s.paranoiaDefense=false;break;
 case 'cfParanoiaDefense':case 'cfParanoiaSkill':{
  if(!s.paranoiaUsed||!requireRecipient())return;
  const used=s.cfParanoiaRecipients??=[];
  if(used.includes(selectedRecipient.id))return toast('Este aliado já escolheu o benefício nesta cena.');
  if(!cfSendEffect(selectedRecipient,n,action==='cfParanoiaDefense'?'defense':'skill',5,{once:true}))return toast('Não foi possível aplicar o efeito.');
  used.push(selectedRecipient.id);record('Benefício aplicado · '+selectedRecipient.label);break;
 }
 case 'cfApplyAura':{
  if(!requireRecipient())return;
  const ok=n==='Aura de Confiança'?cfSendEffect(selectedRecipient,n,'initiative',5)&&cfSendEffect(selectedRecipient,n,'fear',5):cfSendEffect(selectedRecipient,n,'defense',5);
  if(!ok)return toast('Não foi possível aplicar o efeito.');
  record('Benefício aplicado · '+selectedRecipient.label);break;
 }
 case 'cfRemoveTarget':{
  const recipient=cfRecipient(val('removeRecipient'));if(!recipient)return;
  for(const effect of cfRecipientEffects(recipient).filter(e=>e.name===n))cfRemoveEffect(recipient,effect.id);break;
 }
 case 'hold':if(Number(state.pvCurrent)>0)return;s[k]=true;break;
 case 'release':delete s[k];break;
 case 'rainAmmo':case 'rainGun':return window.NEX_ITEM_CATALOG.open({section:action==='rainAmmo'?'Munições':'Armas'});
 case 'rainEquip':return equipItem(val('storedGun'),true);
 case 'track':case 'units':case 'untrack':{
  const id=val('ammo'),i=rainStock().find(x=>String(x.id)===id);
  if(!i)return;
  const active=c.b189InventoryDuration??={},units=c.rainUnits??={};
  if(action!=='untrack'&&state.nexAutoChoices?.cfAmmoRemaining?.[id])return toast('Este pacote já está sendo contado pela recarga de Saque Rápido.');
  if(action==='untrack')rainClear(i);
  else if(action==='track'){if(!active[id]&&!units[id])active[id]=ammoTurns(i);}
  else if(!active[id]){
   if(!units[id])units[id]=30;
   else if(--units[id]===0){rainSpend(i,1,true);renderInventory();}
  }
  break;
 }
 case 'defend':r.b100Defensive=!r.b100Defensive;break;
 case 'endPair':r[k]=false;break;
 case 'reload':{
  if(r['b100:Saque Rápido'])return toast('Recarga livre já utilizada nesta rodada.');
  const weapon=cfWeapons().find(w=>w.id===val('weapon')&&cfCanReload(w));
  if(!weapon)return toast('Equipe uma arma de disparo compatível.');
  const ammo=(state.items||[]).find(i=>String(i.id)===val('ammo'));
  const loaded=cfReloadWeapon(weapon,ammo,Number(val('capacity')),Number(val('packSize')));
  if(!loaded)return toast('Confira a capacidade, a munição compatível disponível e a quantidade já carregada.');
  r['b100:Saque Rápido']=true;r.cfReloadWeapon=weapon.label;renderInventory();record('Recarga livre · '+weapon.label+' · '+loaded.loaded+'/'+loaded.capacity+' carregadas.',loaded.loaded);break;
 }
 case 'tactical':if(!classTactical()||s.sentidoTatico||!pay(2))return;s.sentidoTatico=true;break;
 case 'fromLast':{
  const shot=r.cfLastFirearm,defense=Number(val('defense'));
  if(r.cfChain||!shot||!Number.isFinite(shot.attack)||!cfWeapons().some(w=>w.id===shot.id&&cfIsFirearm(w)))return;
  if(!target||!integer('defense',0,999))return toast('Informe o alvo e sua Defesa.');
  const hit=cfShotHit(shot,defense);r.cfChain={id:shot.id,name:shot.name,target,defense,count:Math.max(1,Number(shot.count)||0,Number(r.cfAttackCount)||0),spent:0,ended:!hit,reason:hit?'':'Ataque '+shot.attack+' contra Defesa '+defense+' · erro'};delete r.cfLastFirearm;record(hit?'Acerto confirmado · sequência disponível.':r.cfChain.reason,shot.attack);break;
 }
 case 'stop':r.cfChain={ended:true,reason:'Encerrada pelo jogador'};delete r.cfLastFirearm;break;
 case 'hit':delete r[k];break;
 case 'guard':if(r[k]||!pay(2))return;r[k]=true;break;
 case 'chase':c.chaseScene=!c.chaseScene;break;
 case 'scare':if(s.cfScare||!pay(1))return;s.cfScare=true;cfTest(n,'Intimidação',intimidationAttribute());break;
 case 'registerEvent':{const event=val('event');if(event&&investigationEvents.includes(event)&&event!=='Sem evento'&&!(s.cfOccurredEvents??=[]).includes(event))s.cfOccurredEvents.push(event);break;}
 case 'automatic':{
  if(s.cfInvestigation)return;
  const roll=weaponDice('2d6'),event=investigationEvents[roll.total],duplicate=event!=='Sem evento'&&(s.cfOccurredEvents||[]).includes(event);
  s.cfInvestigation={name:duplicate?'Evento já ocorrido · sem novo evento':event,total:roll.total};
  if(!duplicate&&event!=='Sem evento')(s.cfOccurredEvents??=[]).push(event);
  cfResult(n+' · '+s.cfInvestigation.name,'Sucesso automático · 2d6',roll.detail+(duplicate?' · Evento repetido, não acontece de novo.':''),roll.total,roll);
  break;
 }
 case 'resetInvestigation':delete s.cfInvestigation;delete s.cfOccurredEvents;delete c.cfInvestigation;break;
 case 'sacrifice':case 'draw':{
  const chosen=[...(box.querySelectorAll?.('[data-cf-recipient]:checked')||[])].map(b=>cfRecipient(b.value)).filter(Boolean);
  if(!chosen.length&&selectedRecipient)chosen.push(selectedRecipient);
  if(!chosen.length&&box.querySelector('[data-cf-recipient]'))return toast('Selecione ao menos um aliado.');
  const before=state.peCurrent,tmp=state.temporaryResources?.pe;if(!pay(1))return;
  const applied=chosen.filter(a=>cfSendEffect(a,n,action==='draw'?'visibility':'dice',action==='draw'?-2:2,{once:action==='sacrifice'}));
  if(chosen.length&&!applied.length){state.peCurrent=before;if(tmp!=null)state.temporaryResources.pe=tmp;return toast('Não foi possível aplicar o efeito.');}
  record((action==='draw'?'Visibilidade −2':'Sacrifício · +2d20')+' · '+(applied.map(a=>a.label).join(', ')||'aliados sem ficha vinculada')+(applied.length<chosen.length?' · alguns destinos indisponíveis':''),2);break;
 }
 case 'cover':{
  if(!integer('opposed',0,999)||!['0','5'].includes(val('danger')))return toast('Informe o resultado de Vontade do alvo.');
  const opposed=Number(val('opposed'))+Number(val('danger'));if(!test('Pontaria',1))return;
  const total=cfSkillTotal(state.nexLastSkillRoll);if(total===null)return;
  const outcome=total>opposed?'Sucesso · alvo sem deslocamento e −5 nos ataques até o próximo turno':total===opposed?'Empate · decisão do mestre':'Falha · alvo resistiu';
  const applied=total>opposed&&selectedRecipient?cfSendEffect(selectedRecipient,n,'cover',-5,{period:'round'}):false;
  (state.nexAutoRoundUses??={}).cfCoverResult=total+' × '+opposed+' · '+outcome+(applied?' · aplicado a '+selectedRecipient.label:total>opposed&&selectedRecipient?' · não foi possível aplicar ao alvo':'');record(state.nexAutoRoundUses.cfCoverResult,total);break;
 }
 case 'investigate':{
  if(s.incansavel||!state.skills[skill])return;
  if(!test(skill,2,0,0,bestAttribute('for','agi'),'incansavel'))return;
  (state.nexAutoSceneUses??={}).incansavel=true;break;
 }
 case 'assist':{
  if(!state.skills[skill]||!integer('dt',0,999))return toast('Informe uma perícia e a DT de investigação.');
  const dt=Number(val('dt'));if(!test(skill,1,0,0,bestAttribute('for','agi')))return;
  const total=cfSkillTotal(state.nexLastSkillRoll);if(total===null)return;
  const outcome=total>=dt?'Sucesso · próximo aliado recebe +1d20':'Falha · sem dado adicional';
  const applied=total>=dt&&selectedRecipient?cfSendEffect(selectedRecipient,n,'dice',1,{skill,once:true}):false;
  (state.nexAutoSceneUses??={}).cfAssistResult=total+' / DT '+dt+' · '+outcome+(applied?' · aplicado a '+selectedRecipient.label:total>=dt&&selectedRecipient?' · não foi possível aplicar ao aliado':'');record(state.nexAutoSceneUses.cfAssistResult,total);break;
 }
 case 'clues':case 'analysis':case 'escape':case 'ignore':{
  if(!state.skills[skill]||action==='clues'&&(!['Luta','Pontaria'].includes(skill)||specTraining(skill)<5))return;
  if(action==='analysis'&&!(c.cfAnalyzedTargets||[]).includes(input('target')))return toast('Investigue essa ameaça com sucesso primeiro.');
  const bonus=action==='analysis'?2:action==='clues'&&cfHas('Análise Combativa')?5:0;
  const result=cfTest(n,skill,attr,bonus,action==='escape'?1:0,action==='ignore'||action==='escape'&&cfHas('Engolir o Choro'));
  if(action==='clues'&&cfHas('Análise Combativa')&&input('target')&&Number(val('dc'))>=1&&result>=Number(val('dc'))){
   const name=input('target');if(!(c.cfAnalyzedTargets??=[]).some(t=>norm(t)===norm(name)))c.cfAnalyzedTargets.push(name);
  }
  break;
 }
 case 'recoverPE':case 'recoverPV':{
  if(s.folego)return;
  const key=action==='recoverPV'?'pv':'pe',roll=weaponDice('1d8'),vig=nexB150Attribute('vig'),before=Number(state[key+'Current']);
  const cap=maxValues()[key]-Number(state.temporaryResources?.[key]||0);
  if(before>=cap)return toast('Recurso já está no máximo.');
  const tacticHeal=key==='pv'?cfTakeTactical(state,'heal'):0;if(tacticHeal){roll.total+=tacticHeal;roll.detail+=' + '+tacticHeal+' (Tática de Abordagem)';}
  s.folego=true;window.NEX_TEMP_RESOURCE_CHANGE(key,roll.total+vig);
  const actual=state[key+'Current']-before,base=roll.values[0],limit=actual-(base+vig+tacticHeal);
  cfResult(n+' · '+(key==='pe'?cfUnit():'PV'),'1d8 + '+vig,'Dado '+base+' + VIG '+vig+(tacticHeal?' + Tática '+tacticHeal:'')+' · recuperado '+actual,actual,roll,base,{base,points:[{name:'Vigor',value:vig},{name:'Tática de Abordagem',value:tacticHeal},{name:'Limite do recurso',value:limit}]});break;
 }
 case 'plan':{
  if(state.nexAutoTaticaReserve>0||state.nexAutoInterludeUses?.cfTacticalPlan)return;
  const test=cfTest(n,'Tática');
  (state.nexAutoInterludeUses??={}).cfTacticalPlan=true;state.nexAutoTaticaReserve=test<25?0:3+Math.floor((test-25)/5);break;
 }
 case 'endPlan':{
  state.nexAutoTaticaReserve=0;if(state.nexAutoInterludeUses)delete state.nexAutoInterludeUses.cfTacticalPlan;
  for(const recipient of [{id:'self',actor:state},...cfRecipientList()])for(const effect of cfRecipientEffects(recipient).filter(e=>e.name===n&&cfTacticalKind(e.kind)&&(recipient.id!=='self'||!e.sourceId)))cfRemoveEffect(recipient,effect.id);
  break;
 }
 case 'stock':case 'spend':{
  const inter=state.nexAutoInterludeUses??={},stock=action==='stock';
  const dice=stock?nexB150Attribute('int'):Number(val('qty'));
  if(!Number.isInteger(dice)||dice<1||dice>50||(stock?inter[k]!=null:!(dice<=state.nexAutoTaticaReserve)))return;
  const recipient=stock?null:cfTacticalRecipient(val('tacticRecipient')||'self'),type=val('tacticType')||'roll';
  if(!stock&&(!recipient||!['roll','damage','heal'].includes(type)))return toast('Selecione um participante e o tipo de bônus.');
  const kind='tactic-'+type,existing=stock?0:cfRecipientEffects(recipient).filter(e=>e.name===n&&e.kind===kind&&(recipient.id!=='self'||!e.sourceId)).reduce((sum,e)=>sum+e.value,0);
  const roll=weaponDice(dice+'d6');if(!roll)return;
  if(stock)inter[k]=roll.total;
  else{
   if(existing+roll.total>600)return toast('Limite do bônus pendente atingido. Use o bônus anterior primeiro.');
   if(!cfSendEffect(recipient,n,kind,existing+roll.total,{once:true}))return toast('Não foi possível conceder o bônus; reserva preservada.');
   state.nexAutoTaticaReserve-=dice;
  }
  cfResult(n,roll.expression,roll.detail+(stock?'':' · '+recipient.label+' · '+({roll:'próximo teste',damage:'próximo dano',heal:'próxima cura'})[type]),roll.total,roll);break;
 }
 case 'consumePack':if(state.nexAutoInterludeUses?.[k]>0&&cfAddReserveAmmo(val('ammoType'))){state.nexAutoInterludeUses[k]--;renderInventory();record('Pacote sem peso transferido ao inventário · '+val('ammoType'));}break;
 case 'interlude':if(state.nexAutoInterludeUses)delete state.nexAutoInterludeUses[k];break;
 default:{
  const seq=r.cfChain,dual=action==='dual',hammer=action==='hammer',repeat=action==='repeat';
  if(repeat&&(!seq||seq.ended))return;
  if(action==='riposte'&&!r[k])return;
  if(action==='analysisStrike'&&!(c.cfAnalyzedTargets||[]).includes(input('target')))return toast('Investigue essa ameaça com sucesso primeiro.');
  const split=action==='arcMatar'?String(val('split')||'').split(':').map(Number):null;
  const max=Number(state.nex)>=85?4:Number(state.nex)>=55?3:Number(state.nex)>=25?2:1;
  if(split&&(split.length!==2||split.some(x=>!Number.isInteger(x)||x<0)||split[0]+split[1]<1||split[0]+split[1]>max))return;
  const arena=action==='arcArena',lastArena=arena?r.arcLastMelee:null,arenaTarget=arena?input('target'):'';
  if(arena&&(!lastArena||lastArena.used||lastArena.natural===1||!arenaTarget||lastArena.target&&lastArena.target!==arenaTarget))return toast('Confirme o acerto e o mesmo alvo.');
  const chainStart=action==='begin',defense=chainStart?Number(val('defense')):seq?.defense;
  if(chainStart&&(seq||!target||!integer('defense',0,999)))return toast('Informe o alvo e sua Defesa.');
  if(repeat&&!Number.isInteger(defense))return toast('Encerre a sequência antiga sem Defesa.');
  const cost=split?split[0]+split[1]+1:repeat?cfSequenceCost(seq,r):({opportunity:1,break:1,hammer:3,enhanced:2,arcArena:2})[action]||0;
  if(repeat&&Number(seq.spent||0)+cfCost(cost)>maxValues().peLimit)return toast('Limite de '+cfUnit()+' atingido.');
  const weapons=cfWeapons(),unarmed=weapons.find(w=>w.hand)?.id;
  const ids=dual?[val('first'),val('second')]:hammer?[unarmed,unarmed,unarmed]:[action==='unarmed'?unarmed:repeat?seq.id:val('weapon')];
  const selected=ids.map(id=>weapons.find(w=>w.id===id));
  if(n==='Segurar o Gatilho'&&!cfIsFirearm(selected[0]))return toast('Segurar o Gatilho exige uma arma de fogo equipada.');
  if(selected.some(w=>!w))return toast('Equipe a arma antes de atacar.');
  if(dual&&(ids[0]===ids[1]||!selected[0].light||selected.some(w=>w.two||w.hand)))return toast('Escolha duas armas diferentes, sendo uma leve.');
  if(['opportunity','riposte','arcArena'].includes(action)&&!selected[0].melee)return;
  if(state.nexAutoRoundUses.b100Impact&&!(hammer||action==='rain'&&state.nexAutoRoundUses.b100Impact.item!==ids[0]))return toast('Resolva o Disparo Impactante preparado primeiro.');
  const direct=hammer||action==='rain';
  const buttons=ids.map(id=>direct?btn:[...document.querySelectorAll('[data-nex-weapon-roll]')].find(b=>b.dataset.nexWeaponRoll===id));
  if(buttons.some(b=>!b))return toast('Arma indisponível no combate.');
  if(action==='rain'&&!(Number(val('packs'))>=1))return toast('Escolha ao menos um pacote.');

  if(dual||hammer){
   for(const weapon of selected){
    const w=weaponData(find(weapon.id)),valid=x=>/^([+-]?(?:\d*d\d+|\d+))+$/.test(String(x).split('/')[0].replace(/\s/g,'').toLowerCase());
    if(dual&&!w.effects.melee&&cfHas('Saque Rápido')&&cfLoaded(weapon.id)?.loaded<=0)return toast('Recarregue as duas armas antes de iniciar o ataque em dupla.');
    if(!valid(w.damageExpression)||[w.extraDamage,w.d.criticalExtraDamage,w.d.secondary].some(x=>x&&!/^(?:—|-)$/.test(x)&&!valid(x)))return toast('Confira as fórmulas de dano antes de atacar.');
   }
  }
  const before=state.peCurrent,temp=state.temporaryResources?.pe,old=r[k];
  if(!pay(cost))return;
  if(dual)r[k]=true;
  if(action==='snap'||action==='enhanced')r[k]={enhanced:action==='enhanced'};
  const hits=[];
  for(const button of buttons){
   const ammoOverride=action==='rain'?rainStock().find(i=>String(i.id)===val('ammo')):null;
   if(action==='rain'&&(!ammoOverride||!cfIsFirearm(selected[0])))return toast('Confira a arma e a munição.');
   const result=rollEquippedWeapon(button,{item:direct?find(ids[hits.length]):null,name:n,action,attr,ammoOverride,packs:Number(val('packs')),arcAttack:split?split[0]*4:0,arcDamage:split?split[1]*4:0,arcTarget:arenaTarget});
   if(!result)break;
   hits.push(result);
  }
  if(!hits.length){
   state.peCurrent=before;if(temp!=null)state.temporaryResources.pe=temp;
   if(old===undefined)delete r[k];else r[k]=old;
   return;
  }
  if(arena&&lastArena)lastArena.used=true;
  if(hits.length!==ids.length)toast('Ataque incompleto. Confira os efeitos da arma.');
  if(hits.length>1)cfSequence(n,hits,hammer,btn);
  if(action==='riposte')delete state.nexAutoRoundUses[k];
  if(repeat||chainStart){
   const round=state.nexAutoRoundUses??={},hit=cfShotHit(hits[0],defense),count=Math.max(1,Number(round.cfAttackCount)||0,repeat?Number(seq.count||0)+1:1);
   const spent=repeat?Number(seq.spent||0)+cfCost(cost):0,reason=hit?'':'Ataque '+hits[0].attack+' contra Defesa '+defense+' · erro';
   round.cfChain={name:selected[0].label,id:ids[0],target:repeat?seq.target:target,defense,count,spent,ended:!hit,reason};
   record(hit?'Acerto confirmado · '+count+' ataque(s) no turno.':reason,hits[0].attack);
  }
 }
 }
 finish();
}
if(fighterList){
 // Paramédico and its upgrade share a single movement action each round.
 fighterList.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-nex-auto-paramedic]');
  if(b&&state.nexAutoRoundUses?.medicoSalvacao&&b.closest('.nex-auto-effect')?.querySelector('[data-nex-auto-paramedic-move]')?.checked){
   e.preventDefault();e.stopImmediatePropagation();toast('Ação de movimento já usada nesta rodada.');
  }
 },true);
 const statsBeforeValentao=renderStats;
 renderStats=function(){syncValentao();ocReconcile();if(contactReconcile())save();const result=statsBeforeValentao.apply(this,arguments);contactDecorate();return result;};
 new MutationObserver(cfRender).observe(fighterList,{childList:true});
 fighterList.addEventListener('click',cfAction,true);
 fighterList.addEventListener('input',e=>{
  if(e.target.matches('[data-cf-field="packs"]')&&e.target.value)rainUpdate(e.target.closest('.cf-tools'));
  const field=e.target.closest('input[data-cf-field]'),entry=field?.closest('[data-nex-ability-id]');
  if(field?.dataset.cfField==='lieTotal')updateLieTotal(field.closest('.cf-tools'));
  if(entry&&field&&field.type!=='checkbox'&&field.type!=='radio'){if(!cfSelections.has(state))cfSelections.set(state,new Map());const map=cfSelections.get(state),id=entry.dataset.nexAbilityId;map.set(id,{...map.get(id),[field.dataset.cfField]:field.value});}
 });
 fighterList.addEventListener('change',e=>{
  if(e.target.matches('[data-pp-aff]')){
   const n=e.target.closest('[data-nex-ability-id]').dataset.nexAbilityId.split('|')[0];
   if(!ppAffinities.has(n)||state.nex<50||!cfHas(n))return;
   ((state.nexAutoChoices??={}).powerAffinity??={})[n]=e.target.checked;
   renderStats();renderAttacks();save();window.NEX_REFRESH_RESISTANCES?.();return;
  }
  const target=e.target.closest('select[data-cf-field]');if(!target)return;
  const box=target.closest('.cf-tools');
  if(target.dataset.passiveChoice){
   if(target.dataset.passiveChoice==='pet'){
    const values=[...box.querySelectorAll('[data-passive-choice=pet]')].map(x=>x.value);
    if(!values.every(Boolean))return;
    if(values[0]===values[1]){toast('Escolha duas perícias diferentes.');renderStats();return;}
   }
   if(target.value||target.dataset.passiveChoice==='ppGravity')return cfAction(e);
   renderStats();return;
  }
  if(box.querySelector('[data-rain-status]'))rainUpdate(box,target.dataset.cfField==='weapon');else cfUpdateCost(box);
  if(!cfSelections.has(state))cfSelections.set(state,new Map());
  const saveSelection=()=>cfSelections.get(state).set(box.closest('[data-nex-ability-id]').dataset.nexAbilityId,{...cfSelections.get(state).get(box.closest('[data-nex-ability-id]').dataset.nexAbilityId),...Object.fromEntries([...box.querySelectorAll('select[data-cf-field]')].map(s=>[s.dataset.cfField,s.value]))});
  if(target.dataset.cfField!=='first')return saveSelection();
  const other=e.target.closest('.cf-tools').querySelector('[data-cf-field="second"]');
  if(other&&other.value===e.target.value)other.value=[...other.options].find(x=>x.value!==e.target.value)?.value||'';
  saveSelection();
 });
 cfRender();
}

// Trilhas: efeitos condicionais integrados aos recursos, testes, aliados e rodadas existentes.
// Os alvos são somente registros controlados nesta ficha. O jogador confirma alcance, acerto e demais critérios de mesa.
const tfHas=(c,t,n)=>nexTrailIs(c,t,n);
const tfS=()=>state.nexAutoSceneUses??={};
const tfR=()=>state.nexAutoRoundUses??={};
const tfM=()=>state.nexAutoMissionUses??={};
const tfAllies=()=> (state.d20xAllies||[]).filter(a=>a.id&&a.type!=='Drone');
const tfAlly=id=>tfAllies().find(a=>String(a.id)===String(id));
const tfInt=(v,a,b)=>Number.isInteger(Number(v))&&String(v)!==''&&Number(v)>=a&&Number(v)<=b;
const tfCost=n=>d20xConditionCost(n);
const tfPay=n=>{n=tfCost(n);if(!Number.isFinite(n)||n<0||Number(state.peCurrent)<n){toast('PE insuficientes.');return false;}state.peCurrent-=n;return true;};
const tfFinish=()=>{save();renderStats();renderAttacks();window.D20X_REFRESH_ALLIES?.();tfRender();};
const tfDying=()=>tfHas('Combatente','Tropa de Choque',99);
const tfOldSync=d20xApegoSyncCondition;
d20xApegoSyncCondition=function(){
 let rows=tfOldSync.apply(this,arguments);
 if(tfDying()&&Number(state.pvCurrent)===0&&!rows.some(x=>x.name==='Morrendo')){rows=[...rows,{name:'Morrendo',source:'inquebravel',note:'Automática · 0 PV'}];state.d20xConditions=rows;}
 if((!tfDying()||Number(state.pvCurrent)>0)&&rows.some(x=>x.source==='inquebravel')){rows=rows.filter(x=>x.source!=='inquebravel');state.d20xConditions=rows;}
 return rows;
};
const tfOldConditions=d20xConditionSet;
d20xConditionSet=function(){
 const s=tfOldConditions.apply(this,arguments);
 if(tfDying()&&s.has('Morrendo')){
  const raw=new Set((state.d20xConditions||[]).map(x=>x.name));
  if(!raw.has('Inconsciente')&&!s.has('Petrificado'))s.delete('Inconsciente');
  if(!raw.has('Indefeso')&&!s.has('Inconsciente')&&!s.has('Paralisado'))s.delete('Indefeso');
  if(!raw.has('Desprevenido')&&!['Cego','Agarrado','Atordoado','Surpreendido','Indefeso'].some(x=>s.has(x)))s.delete('Desprevenido');
 }return s;
};
// O uso concedido pela trilha não equivale a uma aquisição adicional.
const tfOldHas=nexHasSheetPower;
nexHasSheetPower=function(n){return tfOldHas.apply(this,arguments)||(n==='Perito em Explosivos'&&tfHas('Especialista','Granadeiro Blaster',40));};
const tfRound=()=>Math.max(1,Number(tfS().tfRound)||1);
const tfActions=()=>tfS().tfActions??=[];
function tfAddAction(name,id,kind,delay=0,qty=1,period='round'){
 const start=tfRound()+delay,rows=tfActions();
 for(let i=0;i<qty;i++)rows.push({id:'tf'+Date.now().toString(36)+Math.random().toString(36).slice(2,9),name,target:id,kind,start,period});
}
function tfActionMarkup(){
 const rows=tfActions().filter(x=>x.start>=tfRound()||x.period==='scene');
 return rows.length?'<div class="nex-auto-effect" data-tf-action-ledger><strong>Ações adicionais</strong>'+rows.map(x=>'<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><small>'+safe(x.name)+' · '+safe(x.target==='self'?'Você':tfAlly(x.target)?.name||'Aliado')+' · '+safe(x.kind)+(x.start>tfRound()?' · próxima rodada':'')+'</small><button class="btn sm" type="button" data-tf-use-action="'+safe(x.id)+'" '+(x.start>tfRound()?'disabled':'')+'>Usar</button></div>').join('')+'</div>':'';
}
function tfInitActions(){
 if(!tfHas('Combatente','Operações Especiais',10))return;
 const s=tfS();if(s.tfStart||s.d20xTurnAdvanced)return;s.tfStart=true;
 tfAddAction('Iniciativa Aprimorada','self','Movimento');if(tfHas('Combatente','Operações Especiais',99))tfAddAction('Sempre Alerta','self','Padrão');
}
const tfCond=(a)=>String(a.conditions||'').split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
const tfSetCondition=(a,name,on)=>{const set=new Set(tfCond(a));on?set.add(name):set.delete(name);a.conditions=[...set].join(', ');};
const tfLastAlly=new WeakMap();
const tfRollAlly=(a,skill,bonus=0)=>{
 const key=state.skills?.[skill]?.attr||(['agi','for','int','pre','vig'].includes(skill)?skill:'pre');
 let n=Math.max(0,Number(a.attributes?.[key])||0)+cfEffectDice(a,skill).reduce((sum,x)=>sum+x.value,0);
 const mod=Number(bonus)+cfEffectPoints(a,skill).reduce((sum,x)=>sum+x.value,0),rolls=Array.from({length:Math.min(40,n<=0?2-n:n)},weaponD20),total=(n<=0?Math.min(...rolls):Math.max(...rolls))+mod;
 logResult(a.name+' · '+skill,(n<=0?'Menor ':'Maior ')+rolls.length+'d20 + '+mod,rolls.join(', ')+' → '+total,total);return {skill,bonus,total};
};
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-d20x-ally-skill],[data-d20x-ally-attr]');if(!b)return;
 const a=tfAlly(b.closest('[data-ally-key]')?.dataset.allyKey);if(!a)return;
 const skill=b.dataset.d20xAllySkill||b.dataset.d20xAllyAttr;
 const owner=state,before=log[0];queueMicrotask(()=>{if(state===owner&&log[0]!==before)tfLastAlly.set(a,{skill,bonus:(a.skills||[]).find(s=>s.name===skill)?.bonus||0});});
},true);
const tfOpt=(id,label)=>'<option value="'+safe(id)+'">'+safe(label)+'</option>';
const tfSelect=(key,label,opts)=>'<label>'+safe(label)+'<select data-tf-field="'+key+'">'+tfOpt('','Selecione')+opts.map(([id,n])=>tfOpt(id,n)).join('')+'</select></label>';
const tfTargets=()=>tfAllies().map(a=>[a.id,a.name]);
const tfInput=(key,label,min,max,value='')=>'<label>'+safe(label)+'<input data-tf-field="'+key+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+safe(value)+'"></label>';
const tfBtn=(key,label,disabled=false)=>'<button class="btn sm nex-activation-red" type="button" data-tf-action="'+key+'" '+(disabled?'disabled':'')+'>'+safe(label)+'</button>';
const tfNote=x=>'<small>'+safe(x)+'</small>';
const tfControls={
 'Inspirar Confiança':()=>tfSelect('ally','Aliado que fez o teste',tfTargets())+tfBtn('confidence','Repetir teste · '+tfCost(2)+' PE'),
 'Estrategista':()=>tfSelect('ally','Aliado',tfTargets())+tfBtn('strategist','Conceder movimento · '+tfCost(1)+' PE')+tfNote('Até '+nexB150Attribute('int')+' aliados diferentes por turno.'),
 'Brecha na Guarda':()=>tfSelect('ally','Aliado',tfTargets())+tfBtn('breach','Conceder ataque · '+tfCost(2)+' PE',!!tfR().tfBreach),
 'Oficial Comandante':()=>tfNote('Aliados locais que estejam visíveis e em alcance médio:')+tfTargets().map(([id,n])=>'<label><input type="checkbox" data-tf-ally-check value="'+safe(id)+'"> '+safe(n)+'</label>').join('')+tfBtn('officer','Conceder ações · '+tfCost(5)+' PE'),
 'Ataque Extra':()=>tfBtn('extra','Conceder ataque · '+tfCost(2)+' PE',!!tfR().tfExtra),
 'Surto de Adrenalina':()=>tfBtn('surge','Conceder ação padrão · '+tfCost(5)+' PE',!!tfR().tfSurge),
 'Iniciativa Aprimorada':()=>tfNote('+5 Iniciativa automático · movimento adicional na primeira rodada.'),
 'Sempre Alerta':()=>tfNote('Ação padrão adicional na primeira rodada.'),
 'Cai Dentro':()=>tfSelect('ally','Inimigo (registro local)',tfTargets())+tfInput('will','Vontade do inimigo (resultado informado)',0,150)+tfBtn('draw','Resolver reação · '+tfCost(1)+' PE')+tfNote('DT '+(10+maxValues().peLimit+nexB150Attribute('vig'))+' · em falha, o ataque é redirecionado para você.'),
 'Método Investigativo':()=>tfNote(Number.isInteger(tfS().investigationRounds)?'Urgência: '+tfS().investigationRounds+' rodadas restantes':'Informe a urgência base para iniciar.')+(!Number.isInteger(tfS().investigationRounds)?tfInput('rounds','Rodadas de urgência base',1,99)+tfBtn('urgency','Iniciar urgência'):!tfS().tfMethodInit?tfBtn('urgency','Aplicar rodada adicional'):'')+tfSelect('evt','Evento a cancelar',investigationEvents.filter((x,i,a)=>x&&x!=='Sem evento'&&a.indexOf(x)===i).map(x=>[x,x]))+tfBtn('method','Cancelar evento · '+tfCost(2+2*(Number(tfS().metodo)||0))+' PE'),
 'Reanimação':()=>tfSelect('ally','Aliado falecido nesta cena',tfTargets().filter(([id])=>Number(tfAlly(id).pv)===0))+tfNote('Confirme que não morreu por dano massivo e que o kit de Medicina está disponível.')+'<label><input type="checkbox" data-tf-field="confirm"> Requisitos atendidos</label>'+tfBtn('revive','Reanimar · '+tfCost(10)+' PE',!!tfS().reanimacao),
 'Alvo-prioritário':()=>tfSelect('ally','Alvo',tfTargets())+tfInput('vd','VD informado pelo mestre',0,999)+tfBtn('priority','Designar · '+tfCost(5)+' PE')+(tfS().tfPriority?tfNote('Alvo: '+(tfAlly(tfS().tfPriority.id)?.name||'removido')+' · VD '+tfS().tfPriority.vd)+tfBtn('priorityEnd','Encerrar alvo'):''),
 'Terapia':()=>tfBtn('therapy','Diplomacia usando Profissão')+tfNote('Teste de resistência mental: use a opção de resistência da ficha após a falha.'),
 'Discurso Motivador':()=>tfNote('Selecione os aliados elegíveis para receber o bônus pela cena.')+tfTargets().map(([id,n])=>'<label><input type="checkbox" data-tf-ally-check value="'+safe(id)+'"> '+safe(n)+'</label>').join('')+tfBtn('motivate','Conceder +1d20 · '+tfCost(4)+' PE',!!tfS().motivatorDice)+(Number(state.nex)>=65?tfBtn('motivate2','Conceder +2d20 · '+tfCost(8)+' PE',!!tfS().motivatorDice):''),
 'Eloquência':()=>tfSelect('skill','Perícia',['Diplomacia','Enganação','Intimidação'].map(x=>[x,x]))+tfTargets().map(([id,n])=>'<label style="display:flex;align-items:center;gap:5px"><input type="checkbox" data-tf-elo-ally="'+safe(id)+'"> '+safe(n)+' <input type="number" min="0" max="150" data-tf-will="'+safe(id)+'" placeholder="Vontade" style="width:70px" aria-label="Resultado de Vontade"><input type="checkbox" data-tf-hostile="'+safe(id)+'" aria-label="Hostil"> Hostil</label>').join('')+(tfS().tfEloquence?tfBtn('eloEnd','Encerrar concentração'):tfBtn('elo','Ativar · 1 PE por alvo'))+tfNote('Informe os resultados de Vontade e marque hostis.'),
 'Atacar das Sombras':()=>tfInput('visibility','Visibilidade base',-20,99,0)+tfBtn('stealth','Iniciar furtividade')+tfNote('Visibilidade inicial −1. Ataque com item silencioso: penalidade −1d20.')+(tfS().tfStealth?tfNote('Visibilidade atual: '+tfS().tfStealth.visibility):''),
};
const tfStages={'Inspirar Confiança':['Combatente','Comandante de Campo',10],'Estrategista':['Combatente','Comandante de Campo',40],'Brecha na Guarda':['Combatente','Comandante de Campo',65],'Oficial Comandante':['Combatente','Comandante de Campo',99],'Ataque Extra':['Combatente','Operações Especiais',40],'Surto de Adrenalina':['Combatente','Operações Especiais',65],'Iniciativa Aprimorada':['Combatente','Operações Especiais',10],'Sempre Alerta':['Combatente','Operações Especiais',99],'Cai Dentro':['Combatente','Tropa de Choque',40],'Método Investigativo':['Combatente','Agente Secreto',65],'Reanimação':['Especialista','Médico de Campo',99],'Alvo-prioritário':['Combatente','Incursor',99],'Terapia':['Ocultista','Parapsicólogo',10],'Discurso Motivador':['Especialista','Negociador',40],'Eloquência':['Especialista','Negociador',10],'Atacar das Sombras':['Combatente','Caçador',65]};
function tfRender(){
 if(!fighterList)return;tfInitActions();
 for(const card of fighterList.querySelectorAll('details[data-nex-ability-id]')){
  const [n,src]=card.dataset.nexAbilityId.split('|'),st=tfStages[n];if(!st||!src?.startsWith('Trilha: ')||!tfHas(...st))continue;
  const body=card.querySelector(':scope>.nexv16-detail')||card,html=tfControls[n]();
  let el=body.querySelector(':scope>[data-tf-controls]');if(!html){el?.remove();continue;}
  if(!el){el=document.createElement('div');el.className='nex-auto-effect';el.dataset.tfControls=n;const original=body.querySelector('.nex-auto-effect');if(original&&!['Terapia','Laboratório de Campo','Resgate','Palavras-chave','Mascate','Meus Bebês','Ser Macabro','Ser Assustador','Ser Aterrorizante','Ser Testado','Ser Apavorante','Ser Rasgado','Ser Expurgado','Ser Perfurado','Truque de Mestre','Reprogramação Mental','Canalizar o Medo','Tornamo-nos Um'].includes(n)&&(!['Inspirar Confiança','Estrategista','Brecha na Guarda','Oficial Comandante','Cai Dentro','Eloquência','Discurso Motivador','Reanimação','Alvo-prioritário','Proteger Reféns'].includes(n)||tfAllies().length)){original.style.display='none';original.dataset.tfReplaced='1';}else if(n==='Terapia'){const old=body.querySelector('[data-para-action=diplomacia]');if(old)old.style.display='none';}body.append(el);}
  if(n==='Terapia'){const native=body.querySelector('[data-para-panel="10"]');if(native)native.style.display='none';}if(el.dataset.tfMarkup!==html){el.dataset.tfMarkup=html;el.innerHTML=html;}
 }
 let panel=by('d20xTrailActionLedger'),markup=tfActionMarkup();
 if(!markup){panel?.remove();return;}
 if(!panel){panel=document.createElement('div');panel.id='d20xTrailActionLedger';fighterList.before(panel);}
 if(panel.dataset.tfMarkup!==markup){panel.dataset.tfMarkup=markup;panel.innerHTML=markup;}
}
function tfOwnStage(n){return tfStages[n]&&tfHas(...tfStages[n]);}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tf-action],[data-tf-use-action]');if(!b||b.disabled||['favoriteHit','explode'].includes(b.dataset.tfAction))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(b.dataset.tfUseAction){const rows=tfActions(),idx=rows.findIndex(x=>x.id===b.dataset.tfUseAction&&x.start<=tfRound());if(idx<0)return;const item=rows.splice(idx,1)[0];if(item.name==='Tornamo-nos Um')delete tfR().poss99MortePending;logResult(item.name,'Ação adicional',item.kind+' · '+(tfAlly(item.target)?.name||'Você'),1);tfFinish();return;}
 const p=b.closest('[data-tf-controls]'),name=p?.dataset.tfControls;if(!tfOwnStage(name)||d20xConditionActionBlocked()&&!['avatarRise','t3Return','t3NewDay','t3Surprise','t3Privation','t4Incoming','t4Permanent'].includes(b.dataset.tfAction))return;
 const f=k=>p.querySelector('[data-tf-field="'+k+'"]'),v=k=>f(k)?.value||'',a=tfAlly(v('ally')),s=tfS(),r=tfR(),key=b.dataset.tfAction;
 const ids=[...p.querySelectorAll('[data-tf-ally-check]:checked')].map(x=>x.value).filter(id=>tfAlly(id));
 let txt='';
 switch(key){
 case 'confidence':{const last=a&&tfLastAlly.get(a);if(!last)return toast('O aliado deve fazer o teste primeiro na aba Aliados.');if(!tfPay(2))return;const rolled=tfRollAlly(a,last.skill,last.bonus);tfLastAlly.set(a,last);txt=a.name+' · novo resultado '+rolled.total;break;}
 case 'strategist':{const used=r.tfStrategist??=[];if(!a||used.includes(a.id)||used.length>=nexB150Attribute('int'))return toast('Escolha um aliado diferente dentro do limite.');if(!tfPay(1))return;used.push(a.id);tfAddAction(name,a.id,'Movimento');txt=a.name;break;}
 case 'breach':if(!a||r.tfBreach||!tfPay(2))return;r.tfBreach=true;tfAddAction(name,a.id,'Ataque');txt=a.name;break;
 case 'officer':if(!ids.length)return toast('Selecione ao menos um aliado.');if(!tfPay(5))return;ids.forEach(id=>tfAddAction(name,id,'Padrão',1));txt=ids.map(id=>tfAlly(id).name).join(', ');break;
 case 'extra':if(r.tfExtra||!tfPay(2))return;r.tfExtra=true;tfAddAction(name,'self','Ataque');txt='Ataque adicional disponível';break;
 case 'surge':if(r.tfSurge||!tfPay(5))return;r.tfSurge=true;tfAddAction(name,'self','Padrão');txt='Ação padrão disponível';break;
 case 'draw':{if(!a||!tfInt(v('will'),0,150)||(s.tfDrawImmune||[]).includes(a.id)||!tfPay(1))return;const dt=10+maxValues().peLimit+nexB150Attribute('vig'),will=+v('will');if(will<dt)r.tfRedirect={id:a.id,dt,will};else(s.tfDrawImmune??=[]).push(a.id);txt=a.name+' · '+will+' / DT '+dt+(will<dt?' · ataque redirecionado para você':' · resistiu');break;}
 case 'urgency':if(s.tfMethodInit)return;if(!Number.isInteger(s.investigationRounds)){if(!tfInt(v('rounds'),1,99))return toast('Informe a urgência base.');s.investigationRounds=+v('rounds');}s.investigationRounds++;s.tfMethodInit=true;txt='Urgência: '+s.investigationRounds;break;
 case 'method':{const evt=v('evt'),cost=2+2*(Number(s.metodo)||0);if(!investigationEvents.includes(evt)||!evt||evt==='Sem evento')return toast('Selecione o evento.');if(!tfPay(cost))return;s.metodo=(Number(s.metodo)||0)+1;(s.tfCancelledEvents??=[]).push(evt);s.cfOccurredEvents=(s.cfOccurredEvents||[]).filter(x=>x!==evt);if(s.cfInvestigation?.name===evt)s.cfInvestigation={...s.cfInvestigation,name:'Evento cancelado · '+evt,cancelled:true};txt='Evento cancelado: '+evt;break;}
 case 'revive':if(!a||Number(a.pv)!==0||s.reanimacao||!f('confirm')?.checked||!tfPay(10))return;a.pv=1;a.status='Disponível';['Morrendo','Morto','Inconsciente','Indefeso'].forEach(x=>tfSetCondition(a,x,false));s.reanimacao=true;txt=a.name+' · 1 PV';break;
 case 'priority':if(!a||!tfInt(v('vd'),0,999)||!tfPay(5))return;s.tfPriority={id:a.id,vd:+v('vd')};txt=a.name+' · VD '+v('vd');break;
 case 'priorityEnd':delete s.tfPriority;delete s.tfLastAttack;break;
 case 'therapy':if(!state.skills['Profissão']||Number(state.skills['Profissão'].training)<5)return toast('Requer treinamento em Profissão (psicólogo).');cfTest('Terapia · Diplomacia','Profissão',null,0);break;
 case 'motivate':case 'motivate2':{const n=key==='motivate2'?2:1;if(!ids.length||s.motivatorDice||n===2&&!tfHas('Especialista','Negociador',65)||!tfPay(4*n))return;s.motivatorDice=n;ids.forEach(id=>cfSendEffect({actor:tfAlly(id)},name,'dice',n));txt=ids.map(id=>tfAlly(id).name).join(', ')+' · +'+n+'d20';break;}
 case 'elo':{const chosen=[...p.querySelectorAll('[data-tf-elo-ally]:checked')].map(x=>({a:tfAlly(x.dataset.tfEloAlly),will:[...p.querySelectorAll('[data-tf-will]')].find(z=>z.dataset.tfWill===x.dataset.tfEloAlly)?.value,hostile:[...p.querySelectorAll('[data-tf-hostile]')].find(z=>z.dataset.tfHostile===x.dataset.tfEloAlly)?.checked}));const skill=v('skill');if(!chosen.length||chosen.some(x=>!x.a||!tfInt(x.will,0,150))||!['Diplomacia','Enganação','Intimidação'].includes(skill)||Number(state.peCurrent)<tfCost(chosen.length))return toast('Selecione alvos, perícia e resultados de Vontade.');const roll=cfTest(name,skill);if(!Number.isFinite(roll)||!tfPay(chosen.length))return;const total=typeof roll==='number'?roll:roll.total;const affected=chosen.filter(x=>total>Number(x.will)+(x.hostile?5:0)&&!tfCond(x.a).includes('Fascinado'));affected.forEach(x=>tfSetCondition(x.a,'Fascinado',true));s.tfEloquence=affected.map(x=>x.a.id);txt='Fascinados: '+affected.map(x=>x.a.name).join(', ');break;}
 case 'eloEnd':(s.tfEloquence||[]).map(tfAlly).filter(Boolean).forEach(a=>tfSetCondition(a,'Fascinado',false));delete s.tfEloquence;txt='Concentração encerrada';break;
 case 'stealth':if(!tfInt(v('visibility'),-20,99))return;s.tfStealth={visibility:+v('visibility')-1};txt='Visibilidade '+s.tfStealth.visibility;break;
 default:if(tfComplement(key,name,p,v,f,a,s,r)){tfFinish();}return;
 }if(txt)logResult(name,'Efeito de trilha',txt,1);tfFinish();
},true);
// Validar o acerto antes de modificar o alvo. A faixa de ameaça é aplicada somente quando a designação estiver ativa.
const tfBaseWeapon=window.NEX_B100_WEAPON;
if(tfBaseWeapon){const corrected=(i,d)=>{const out=tfBaseWeapon(i,d),p=tfS().tfPriority;if(tfHas('Combatente','Incursor',99)&&p&&tfAlly(p.id)&&p.vd>200)out.margin+=5;return out;};window.NEX_B100_WEAPON=corrected;nexB100WeaponEffects=corrected;}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tf-confirm-hit]');if(b){e.preventDefault();e.stopImmediatePropagation();const s=tfS(),p=s.tfPriority,a=p&&tfAlly(p.id),last=s.tfLastAttack;if(!a||!last||last.id!==p.id||last.natural===1||!tfHas('Combatente','Incursor',99))return;if(p.vd<=200)a.pv=0;else a.pv=Math.max(0,Number(a.pv||0)-last.damage);delete s.tfLastAttack;if(Number(a.pv)===0)delete s.tfPriority;logResult('Alvo-prioritário','Acerto confirmado',a.name+' · PV '+a.pv,a.pv);tfFinish();return;}
 const round=e.target.closest('[data-nex-auto-new-round],[data-nex-auto-resource=novaRodada]'),scene=e.target.closest('[data-nex-auto-new-scene],[data-nex-auto-resource=novaCena]');if(!round&&!scene)return;
 const own=state,old=tfS();if(scene&&old.tfEloquence)old.tfEloquence.map(tfAlly).filter(Boolean).forEach(a=>tfSetCondition(a,'Fascinado',false));
 queueMicrotask(()=>{if(state!==own)return;if(round){const s=tfS();s.tfRound=(Number(s.tfRound)||1)+1;s.tfActions=(s.tfActions||[]).filter(x=>x.start>=s.tfRound||x.period==='scene');}else tfInitActions();save();tfRender();window.D20X_REFRESH_ALLIES?.();});
},true);
// Integrações complementares: tratamento, fabricação, proteção e ações concedidas.
Object.assign(tfStages,{'Proteger Reféns':['Combatente','Incursor',65],'Fabricação Própria':['Especialista','Muambeiro',40],'Laboratório de Campo':['Especialista','Muambeiro',65],'Palavras-chave':['Ocultista','Parapsicólogo',40],'Resgate':['Especialista','Médico de Campo',65]});
const tfCatalog=paranormal=>models.filter(x=>{
 const sec=String(x.section||''),tier=String(stat(x,'Categoria')||'').trim();
 return /^[0IV]+$/.test(tier)&&Number.isFinite(Number(x.spaces))&&!x.missingParameters&&(paranormal?(window.NEX_ITEM_CATALOG?.isParanormal?.(x)===true||/item paranormal|equipamento paranormal/i.test(sec+' '+String(x.type||'')+' '+String(x.subtitle||''))):['Armas','Proteções','Geral','Munições'].includes(sec)&&window.NEX_ITEM_CATALOG?.isParanormal?.(x)!==true&&!/paranormal|amaldiçoado/i.test(sec+' '+String(x.type||'')+' '+String(x.subtitle||'')));
});
const tfCraftOptions=paranormal=>tfCatalog(paranormal).map((x,i)=>[i,x.name+' · '+stat(x,'Categoria')]);
const tfInterludeAction=label=>{const x=state.d20xInterlude??={quality:'1',actions:[]};(x.actions??=[]).push({kind:'other',label});};
function tfCraftRecord(model,qty){
 const tier=String(stat(model,'Categoria')),category=({'Armas':'Arma','Proteções':'Proteção','Munições':'Munição'})[model.section]||'Geral';
 return {id:'craft-'+Date.now()+'-'+Math.random().toString(36).slice(2),name:model.name,category,quantity:qty,spaces:Number(model.spaces),equipped:false,description:model.description||'',detail:(model.stats||[]).map(x=>x.join(': ')).join(' · '),nexInfo:{name:model.name,category,tier,baseTier:tier,spaces:Number(model.spaces),catalogSource:model.source,catalogSection:model.section,description:model.description||''}};
}
Object.assign(tfControls,{
 'Proteger Reféns':()=>tfSelect('ally','Personagem protegido',tfTargets())+tfInput('damage','Dano que seria recebido',0,999,0)+tfSelect('type','Efeito',[['normal','Transferir dano · 2 PE'],['half','Metade do dano · 4 PE'],['condition','Transferir condição · 2 PE']])+tfSelect('cond','Condição (apenas se aplicável)',d20xConditionCatalog().map(x=>[x,x]))+tfBtn('protect','Proteger')+tfNote('Usos na rodada: '+(tfR().incursorRefens||0)+'/3. Confirme antes de aplicar o dano ao outro personagem.'),
 'Fabricação Própria':()=>tfSelect('item','Equipamento comum',tfCraftOptions(false))+tfInput('quantity','Quantidade (até 2 consumíveis em uma ação)',1,2,1)+tfBtn('craft','Fabricar · 1 ação de interlúdio'),
 'Laboratório de Campo':()=>{const project=state.nexAutoChoices?.tfLab;if(!project&&!tfCraftOptions(true).length)return tfNote('Nenhum equipamento paranormal com dados completos no catálogo de fabricação. Use o projeto de interlúdio acima.');return tfNote('Profissão: use a seleção da habilidade. Projeto: '+(project?project.name+' · '+project.progress+'/3':'0/3'))+(!project?tfSelect('item','Equipamento paranormal',tfCraftOptions(true)):'')+tfBtn('lab','Realizar ação de fabricação')+(project?tfBtn('labCancel','Cancelar projeto'):'');},
 'Palavras-chave':()=>tfSelect('ally','Personagem atendido',tfTargets().filter(([id])=>Number.isFinite(Number(tfAlly(id).maxSan))&&Number(tfAlly(id).maxSan)>0))+tfInput('amount','PE a gastar',1,Math.max(1,maxValues().peLimit),1)+'<label><input type="checkbox" data-tf-field="confirm"> Acalmar foi bem-sucedido</label>'+tfBtn('words','Recuperar SAN do aliado')+tfNote('Somente aliados com SAN e SAN máxima registradas. Outros personagens continuam pelo registro padrão.'),
 'Resgate':()=>tfSelect('ally','Aliado machucado ou morrendo',tfTargets().filter(([id])=>{const a=tfAlly(id);return Number(a.pv)<=Number(a.maxPv)/2||tfCond(a).includes('Morrendo');}))+tfBtn('rescue','Aproximar-se · ação livre',!!tfR().b189RescueMove)+tfNote('Confirme que está em alcance curto e pode chegar com o deslocamento normal.'),
});
function tfComplement(key,name,p,v,f,a,s,r){
 let message='';
 switch(key){
 case 'protect':{const used=r.incursorRefensTargets??=[],kind=v('type');if(!a||used.includes(a.id)||used.length>=3||!['normal','half','condition'].includes(kind))return false;if(kind==='condition'&&!d20xConditionCatalog().includes(v('cond')))return false;if(kind!=='condition'&&!tfInt(v('damage'),0,999))return false;if(!tfPay(kind==='half'?4:2))return false;used.push(a.id);r.incursorRefens=used.length;if(kind==='condition'){const cond=v('cond');tfSetCondition(a,cond,false);if(!Array.isArray(state.d20xConditions))state.d20xConditions=[];if(!state.d20xConditions.some(x=>x.name===cond))state.d20xConditions.push({name:cond,source:'Proteger Reféns'});message='Condição transferida: '+cond;}else{const n=kind==='half'?Math.floor(+v('damage')/2):+v('damage');if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('pv',-n);else state.pvCurrent=Math.max(0,state.pvCurrent-n);message=a.name+' · dano recebido por você: '+n;}break;}
 case 'craft':{const model=tfCatalog(false)[Number(v('item'))],qty=Number(v('quantity'));if(!v('item')||!model||!tfInt(v('quantity'),1,2))return false;const text=norm(String(model.type||'')+' '+String(model.section||'')+' '+String(model.name||''));const consumable=/munic|granada|consum|cicatriz|salina|seringa|adrenalina/i.test(text);if(qty>1&&!consumable){toast('A fabricação de equipamento durável permite apenas um item por ação.');return false;}const record=tfCraftRecord(model,qty);if(!window.NEX_CARRY?.canAddItem(record)){toast('Item bloqueado por carga ou patente.');return false;}state.items.push(record);tfInterludeAction('Fabricação Própria · '+model.name);message=qty+' × '+model.name+' criado(s)';renderInventory();break;}
 case 'lab':{const C=state.nexAutoChoices??={};let project=C.tfLab;if(!project){const model=tfCatalog(true)[Number(v('item'))];if(!v('item')||!model)return false;project={name:model.name,record:tfCraftRecord(model,1),progress:0};}
  if(project.progress===2&&!window.NEX_CARRY?.canAddItem(project.record)){toast('Item bloqueado por carga ou patente. Libere espaço antes da conclusão.');return false;}
  project.progress++;tfInterludeAction('Laboratório de Campo · '+project.name);if(project.progress===3){state.items.push(project.record);delete C.tfLab;renderInventory();message=project.name+' criado após 3 ações';}else{C.tfLab=project;message=project.name+' · '+project.progress+'/3 ações';}break;}
 case 'labCancel':delete state.nexAutoChoices.tfLab;message='Projeto cancelado';break;
 case 'words':{const n=Number(v('amount'));if(!a||!f('confirm')?.checked||!tfInt(v('amount'),1,maxValues().peLimit)||!Number.isFinite(Number(a.san))||!Number.isFinite(Number(a.maxSan))||Number(a.san)>=Number(a.maxSan))return false;const gain=Math.min(n,Number(a.maxSan)-Number(a.san));if(!tfPay(gain))return false;a.san=Number(a.san)+gain;message=a.name+' · +'+gain+' SAN';break;}
 case 'rescue':if(!a||r.b189RescueMove||Number(a.pv)>Number(a.maxPv)/2&&!tfCond(a).includes('Morrendo'))return false;r.b189RescueMove=true;tfAddAction(name,'self','Movimento livre até '+a.name);message=a.name;break;
 default:return false;
 }
 logResult(name,'Efeito de trilha',message,1);return true;
}
// O atendimento da ficha já remove a condição; Resgate também protege o destinatário.
document.addEventListener('click',e=>{const b=e.target.closest('[data-nex-auto-scene-action=equipeTrauma]');if(!b||!tfHas('Especialista','Médico de Campo',65))return;const a=tfAlly(b.closest('.nex-auto-effect')?.querySelector('[data-trauma-ally]')?.value);if(!a)return;const owner=state,old=String(a.conditions||'');queueMicrotask(()=>{if(state!==owner||a.conditions===old)return;cfSendEffect({actor:a},'Resgate','defense',5,{period:'round'});save();window.D20X_REFRESH_ALLIES?.();});},true);
// Escolha de alvo e confirmação da condição de ataque são feitas pelo jogador; a rolagem aplica os valores.
function tfFavoriteResult(w,natural,totalDamage,attack){
 if(!w.effects.favoriteChoice||(!w.effects.wide&&!w.effects.ignoreRD)||natural===1)return;
 const sheet=state,options=tfTargets(),data={natural,damage:totalDamage,attack,ignore:w.effects.ignoreRD,wide:w.effects.wide};tfR().tfFavoriteResult=data;
 queueMicrotask(()=>{if(state!==sheet||weaponRollPanel.hidden)return;const el=document.createElement('div');el.className='nex-auto-effect';el.dataset.tfFavorite='1';
 el.innerHTML=tfNote('Mesmo teste de ataque: '+attack+' · dano '+totalDamage+(data.ignore?' · ignora '+data.ignore+' RD':''))+
 tfSelect('primary','Alvo original atingido',options)+tfInput('rd','RD do alvo original',0,999,0)+(data.wide?tfSelect('secondary','Alvo adicional adjacente atingido',options)+tfInput('rd2','RD do alvo adicional',0,999,0):'')+tfBtn('favoriteHit','Aplicar acertos confirmados');weaponRollPanel.append(el);
 });
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tf-action=favoriteHit]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const box=b.closest('[data-tf-favorite]'),data=tfR().tfFavoriteResult;if(!box||!data||!tfHas('Combatente','Aniquilador',40))return;const f=k=>box.querySelector('[data-tf-field='+k+']')?.value,a=tfAlly(f('primary')),second=data.wide?tfAlly(f('secondary')):null;if(!a||!tfInt(f('rd'),0,999)||second&&(second===a||!tfInt(f('rd2'),0,999)))return toast('Confira os alvos e as resistências.');for(const [target,rd] of [[a,+f('rd')],[second,+f('rd2')]]){if(!target||target.pv==null)continue;const amount=Math.max(0,data.damage-Math.max(0,rd-data.ignore));target.pv=Math.max(0,Number(target.pv)-amount);logResult('Técnica '+(data.ignore?'Sublime':'Secreta'),'Acerto confirmado',target.name+' · RD efetiva '+Math.max(0,rd-data.ignore),amount);}delete tfR().tfFavoriteResult;box.remove();tfFinish();},true);

// Integrações de trilha com resultados confirmados pelo jogador, sem alterar fichas remotas.
Object.assign(tfStages,{'Ser Macabro':['Combatente','Monstruoso',40],'Ser Assustador':['Combatente','Monstruoso',65],'Ser Aterrorizante':['Combatente','Monstruoso',99],'Ser Experimentado':['Especialista','Monstruoso — Especialista',10],'Ser Testado':['Especialista','Monstruoso — Especialista',40],'Ser Apavorante':['Especialista','Monstruoso — Especialista',99],'Ser Rasgado':['Ocultista','Monstruoso — Ocultista',65],'Meus Bebês':['Especialista','Granadeiro Blaster',10],'O Calor do Momento':['Especialista','Granadeiro Blaster',65],'Mascate':['Especialista','Muambeiro',10],'Paramédico':['Especialista','Médico de Campo',10],'Força Opressora':['Combatente','Guerreiro',65],'Assassinar':['Especialista','Infiltrador',65],'Gatuno':['Especialista','Infiltrador',40],'Remendão':['Especialista','Técnico',40],'Drone de Eficiência Máxima':['Especialista','Piloto de Drone',99]});
Object.assign(tfControls,{
 'Ser Macabro':()=>{const p=nexB150Profile();return !p?.active?'':p.element==='Sangue'?tfInput('amount','PE a gastar',1,Math.max(1,nexB150Attribute('for')),1)+tfBtn('avatarHeal','Recuperar PV · 1d8 por PE'):p.element==='Energia'?tfInput('amount','PE a gastar',1,Math.max(1,nexB150Attribute('agi')),1)+tfSelect('ally','Alvo do acerto corpo a corpo',tfTargets())+'<label><input type="checkbox" data-tf-field="confirm"> Acerto confirmado</label>'+tfInput('rd','RD do alvo a Energia',0,999,0)+tfBtn('avatarEnergy','Aplicar dano adicional'):'';
 },
 'Ser Assustador':()=>{const p=nexB150Profile();return !p?.active?'':p.element==='Sangue'?tfInput('damage','Dano adicional recebido de crítico/ataque furtivo',0,999,0)+tfBtn('avatarCrit','Resolver chance de proteção'):p.element==='Morte'?tfBtn('avatarRise','Começo de turno · Testar Vigor DT 15',!d20xConditionSet().has('Morrendo')||!!tfR().tfAvatarRise):'';},
 'Ser Aterrorizante':()=>{const p=nexB150Profile();return p?.active&&p.element==='Sangue'?tfSelect('ally','Alvo atingido pelo ataque natural',tfTargets())+tfSelect('crit','Acerto',[['1','Normal'],['2','Crítico']])+tfInput('rd','RD do alvo',0,999,0)+tfBtn('avatarBite','Confirmar ataque natural · curar PV'):'';},
 'Ser Experimentado':()=>nexB150Profile()?.active&&nexB150Profile().element==='Morte'?tfBtn('avatarAction','Conceder ação padrão adicional',Number(tfS().tfAvatarActions||0)>=(Number(state.nex)>=99?2:1)):'',
 'Ser Testado':()=>nexB150Profile()?.active&&nexB150Profile().element==='Morte'?tfNote('PV temporários: '+Number(state.temporaryResources?.pv||0)):'',
 'Ser Apavorante':()=>nexB150Profile()?.active&&nexB150Profile().element==='Morte'?tfNote('Ações adicionais de Morte: '+(2-Number(tfS().tfAvatarActions||0))+'/2 restantes nesta cena.'):'',
 'Ser Rasgado':()=>nexB150Profile()?.active&&nexB150Profile().element==='Sangue'?tfSelect('ally','Aliado adjacente voluntário',tfTargets())+'<label><input type="checkbox" data-tf-field="confirm"> Acabou de conjurar ritual e aliado usou reação</label>'+tfBtn('avatarBloodAlly','Conceder bônus · 2d8+2 PV'):'',
 'Meus Bebês':()=>{const models=tfBebeModels(),limit=Number(state.nex)>=99?4:Number(state.nex)>=65?3:Number(state.nex)>=40?2:1;return models.length?tfSelect('model','Modelo autoral salvo',models.map(([key,m])=>[key,m.name]))+tfBtn('bebeCreate','Criar unidade da missão',Number(tfM().d20xBebesCreated||0)>=limit):tfNote('Crie seu primeiro modelo no editor de Meus Bebês.');},
 'O Calor do Momento':()=>tfSelect('model','Modelo autoral salvo',tfBebeModels().map(([key,m])=>[key,m.name]))+tfBtn('bebeImprovise','Improvisar · 4 PE'),
 'Terapia':()=>tfBtn('therapy','Diplomacia usando Profissão')+tfSelect('ally','Quem falhou na resistência',[['self','Próprio personagem'],...tfTargets().filter(([id])=>Number.isFinite(Number(tfAlly(id).san)))])+tfInput('dt','DT da resistência mental',0,150,15)+tfInput('damage','Dano mental se falhar',0,999,0)+tfInput('success','Dano mental se passar',0,999,0)+tfBtn('therapyResist','Repetir usando Profissão · '+tfCost(state.origin==='Psicólogo'?1:2)+' PE',!!tfR().paraTherapy),
 'Mascate':()=>tfInput('dt','DT antes da redução de Mascate',0,150,20)+tfBtn('merchant','Testar fabricação · Profissão')+tfNote('Redução total de 10 na DT.'),
 'Paramédico':()=>tfSelect('patient','Personagem a curar',[['self','Próprio personagem'],...tfTargets()])+tfSelect('dice','Dados de cura',Array.from({length:(Number(state.nex)>=99?5:Number(state.nex)>=65?4:Number(state.nex)>=40?3:2)-1},(_,i)=>[String(i+2),(i+2)+'d'+(nexHasSheetPower('Médico da Salvação')?12:10)+' · '+(i+2)+' PE']))+tfBtn('medic','Curar')+(nexHasSheetPower('Médico da Salvação')?tfBtn('medicMove','Curar como movimento · +3 PE'):''),
 'Força Opressora':()=>{const last=state.nexTrailLastMelee,win=tfR().tfOpressoraWin;return tfNote(last&&!last.used?'Último dano corpo a corpo: '+last.total:'Realize um ataque corpo a corpo primeiro.')+tfSelect('maneuver','Manobra',[['push','Empurrar'],['trip','Derrubar']])+tfInput('opposed','Resultado da manobra do alvo',0,150)+'<label><input type="checkbox" data-tf-field="confirm"> Acerto confirmado</label>'+tfBtn('oppress','Testar manobra · 1 PE',!last||last.used)+(win?tfBtn('oppressExtra','Conceder ataque adicional · 1 PE'):'');},
 'Cai Dentro':()=>tfSelect('ally','Inimigo (registro local)',tfTargets())+tfInput('will','Vontade do inimigo',0,150)+tfBtn('draw','Resolver reação · 1 PE')+(tfR().tfRedirect?tfInput('transfer','Dano sofrido após sua RD',0,999)+tfBtn('redirectDamage','Aplicar ataque redirecionado'):'')+tfNote('DT '+(10+maxValues().peLimit+nexB150Attribute('vig'))),
 'Assassinar':()=>{const hit=tfR().tfAssassinHit,target=(tfS().b189Prepared||hit)?tfS().tfAssassinTarget:null;return target?tfNote('Alvo estudado: '+(tfAlly(target)?.name||'removido'))+tfSelect('weapon','Arma equipada',state.items.filter(x=>x.equipped&&x.category==='Arma'&&stock(x)>0).map(x=>[x.id,x.name]))+tfBtn('assassinAttack','Preparar Ataque Furtivo · 1 PE')+(hit?tfSelect('status','Condição em falha',[['Inconsciente','Inconsciente'],['Morrendo','Morrendo']])+tfInput('fort','Fortitude do alvo',0,150)+'<label><input type="checkbox" data-tf-field="confirm"> Acertou o alvo estudado e causou dano</label>'+tfInput('rd','RD do alvo',0,999,0)+tfBtn('assassinResolve','Resolver dano e resistência'):''):tfSelect('ally','Alvo estudado',tfTargets())+tfBtn('assassinPrepare','Estudar · 3 PE');},
 'Gatuno':()=>tfNote('+5 Atletismo e Crime. Ao se esconder, deslocamento normal: '+Math.max(0,Number(state.speed)||9)+' m.')+tfBtn('hideFull','Esconder-se no deslocamento normal'),
 'Atacar das Sombras':()=>{let st=tfS().tfStealth;return (!st?tfInput('visibility','Visibilidade base',-20,99,0)+tfBtn('stealth','Iniciar furtividade'):tfNote('Visibilidade: '+st.visibility)+tfSelect('move','Ação de furtividade',[['move','Deslocamento normal'],['silent','Ataque silencioso confirmado'],['other','Nenhuma das duas']])+tfBtn('stealthAct','Testar Furtividade'))+tfNote('Deslocamento normal sem penalidade; ataque silencioso −1d20.');},
 'Remendão':()=>tfSelect('item','Equipamento quebrado',state.items.filter(x=>stock(x)>0).map(x=>[x.id,x.name]))+'<label><input type="checkbox" data-tf-field="confirm"> Equipamento quebrado e adjacente</label>'+tfBtn('repair','Reparar nesta cena · 1 PE')+tfNote('Categoria de equipamento geral reduzida automaticamente.'),
 'Drone de Eficiência Máxima':()=>tfTargets().map(([id,n])=>'<label><input type="checkbox" data-tf-ally-check value="'+safe(id)+'"> '+safe(n)+'</label>').join('')+tfBtn('droneHelpLocal','Conceder ajuda · 5 PE',!!tfS().tfDroneHelp)+tfNote('Até cinco aliados, confirme alcance até 36 m.'),
});
const tfOldComplement2=tfComplement;
tfComplement=function(key,name,p,v,f,a,s,r){
 let message='';
 switch(key){
 case 'avatarHeal':{const p=nexB150Profile(),n=+v('amount');if(!p?.active||p.element!=='Sangue'||!tfInt(v('amount'),1,nexB150Attribute('for'))||!tfPay(n))return false;const roll=weaponDice(n+'d8'),before=state.pvCurrent;state.pvCurrent=Math.min(maxValues().pv,before+roll.total);logResult(name,roll.expression,roll.detail,roll.total);message='PV recuperados: '+(state.pvCurrent-before);break;}
 case 'avatarEnergy':{const p=nexB150Profile(),n=+v('amount');if(!p?.active||p.element!=='Energia'||!a||!f('confirm')?.checked||!tfInt(v('amount'),1,nexB150Attribute('agi'))||!tfInt(v('rd'),0,999)||!tfPay(n))return false;const roll=weaponDice(n+'d6'),damage=Math.max(0,roll.total-+v('rd'));a.pv=Math.max(0,Number(a.pv)-damage);logResult(name,roll.expression,roll.detail,roll.total);message='Dano de Energia após RD: '+damage;break;}
 case 'avatarCrit':{const p=nexB150Profile();if(!p?.active||p.element!=='Sangue'||!tfInt(v('damage'),0,999))return false;const d=weaponDice('1d100'),damage=d.total<=50?0:+v('damage');if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('pv',-damage);else state.pvCurrent=Math.max(0,state.pvCurrent-damage);logResult(name,d.expression,d.detail,d.total);message='Dano adicional recebido: '+damage;break;}
 case 'avatarRise':{const p=nexB150Profile();if(!p?.active||p.element!=='Morte'||r.tfAvatarRise||!d20xConditionSet().has('Morrendo'))return false;const pool=nexB150Attribute('vig'),dice=Array.from({length:pool>0?pool:2},weaponD20),result=pool>0?Math.max(...dice):Math.min(...dice);r.tfAvatarRise=true;if(result>=15){state.pvCurrent=Math.max(1,state.pvCurrent);state.d20xConditions=(state.d20xConditions||[]).filter(x=>x.name!=='Morrendo');}logResult(name,dice.length+'d20',dice.join(', '),result);message=result>=15?'Recuperou 1 PV e encerrou Morrendo':'Ainda Morrendo';break;}
 case 'avatarBite':{const p=nexB150Profile();if(!p?.active||p.element!=='Sangue'||!a||!['1','2'].includes(v('crit'))||!tfInt(v('rd'),0,999))return false;const roll=weaponDice(+v('crit')+'d8'),damage=Math.max(0,roll.total-+v('rd'));a.pv=Math.max(0,Number(a.pv)-damage);const before=state.pvCurrent;if(damage>0)state.pvCurrent=Math.min(maxValues().pv,before+5*+v('crit'));logResult(name,roll.expression,roll.detail,roll.total);message='Ataque natural · cura '+(state.pvCurrent-before)+' PV';break;}
 case 'avatarAction':{const p=nexB150Profile();if(!p?.active||p.element!=='Morte'||Number(s.tfAvatarActions||0)>=(p.stage>=4?2:1))return false;s.tfAvatarActions=Number(s.tfAvatarActions||0)+1;tfAddAction(name,'self','Padrão');message='Ação adicional disponível';break;}
 case 'avatarBloodAlly':{const p=nexB150Profile();if(!p?.active||p.element!=='Sangue'||!a||!f('confirm')?.checked)return false;const roll=weaponDice('2d8+2');if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('pv',-roll.total);else state.pvCurrent=Math.max(0,state.pvCurrent-roll.total);for(const skill of SKILL_DATA.filter(x=>['agi','for','vig'].includes(x[1])).map(x=>x[0]))cfSendEffect({actor:a},name+' · '+skill,'dice',1,{skill});logResult(name,roll.expression,roll.detail,roll.total);message='Bônus físicos concedidos a '+a.name;break;}
 case 'therapyResist':{const id=v('ally'),patient=tfAlly(id);if((!patient&&id!=='self')||r.paraTherapy||Number(state.skills?.['Profissão']?.training)<5||!tfInt(v('dt'),0,150)||!tfInt(v('damage'),0,999)||!tfInt(v('success'),0,+v('damage'))||!tfPay(state.origin==='Psicólogo'?1:2))return false;const result=cfTest(name+' · Resistência','Profissão'),damage=result>=+v('dt')?+v('success'):+v('damage');if(patient)patient.san=Math.max(0,Number(patient.san)-damage);else if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('san',-damage);else state.sanCurrent=Math.max(0,Number(state.sanCurrent)-damage);r.paraTherapy=true;message=result+' / DT '+v('dt')+' · dano mental '+damage;break;}
 case 'bebeCreate':case 'bebeImprovise':{const model=tfBebeModels().find(([id])=>id===v('model'))?.[1],improv=key==='bebeImprovise',limit=Number(state.nex)>=99?4:Number(state.nex)>=65?3:Number(state.nex)>=40?2:1;if(!model||state.items.length>=100||!improv&&Number(tfM().d20xBebesCreated||0)>=limit||improv&&!tfPay(4))return false;const id='tf-bebe-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),spaces=Number(model.itemSpaces)||0;state.items.push({id,name:model.name,category:'Geral',quantity:1,equipped:false,spaces,description:model.description||'',nexMeusBebes:true,nexBlasterImprovised:improv,nexAbilityTemporary:improv,nexMeusBebesDefinition:{...model,id},nexInfo:{name:model.name,category:'Geral',tier:model.itemTier||'I',baseTier:model.itemTier||'I',spaces,tag:model.itemTag,damage:model.cursedExplosiveDamage,secondaryDamage:model.cursedExplosiveSecondary,secondaryType:model.cursedExplosiveSecondaryType,range:model.cursedExplosiveRange}});if(!improv)tfM().d20xBebesCreated=Number(tfM().d20xBebesCreated||0)+1;renderInventory();message=model.name+' criado';break;}
 case 'merchant':{if(!tfInt(v('dt'),0,150)||!state.nexAutoChoices?.mascateProf)return false;const dt=Math.max(0,+v('dt')-10),result=cfTest(name,'Profissão');message=result+' / DT '+dt+' · '+(result>=dt?'Sucesso':'Falha');break;}
 case 'medic':case 'medicMove':{const count=+v('dice'),max=Number(state.nex)>=99?5:Number(state.nex)>=65?4:Number(state.nex)>=40?3:2,move=key==='medicMove',target=v('patient'),patient=tfAlly(target);if(!tfInt(v('dice'),2,max)||(!patient&&target!=='self')||patient&&(!Number.isFinite(Number(patient.pv))||!Number.isFinite(Number(patient.maxPv))||patient.pv>=patient.maxPv)||move&&(!nexHasSheetPower('Médico da Salvação')||r.medicoSalvacao)||!tfPay(count+(move?3:0)))return false;const faces=nexHasSheetPower('Médico da Salvação')?12:10,bonus=state.origin==='Agente de Saúde'?nexB150Attribute('int'):0,roll=weaponDice(count+'d'+faces+(bonus?'+'+bonus:''));if(move)r.medicoSalvacao=true;if(patient){patient.pv=Math.min(Number(patient.maxPv),Number(patient.pv)+roll.total);if(tfHas('Especialista','Médico de Campo',65)){r.b189RescueDefense=true;cfSendEffect({actor:patient},'Resgate','defense',5,{period:'round'});}}else state.pvCurrent=Math.min(maxValues().pv,Number(state.pvCurrent)+roll.total);logResult('Paramédico · Cura',roll.expression,roll.detail,roll.total);message=(patient?.name||'Você')+' · '+roll.total+' PV';break;}
 case 'oppress':{const last=state.nexTrailLastMelee;if(!last||last.used||!f('confirm')?.checked||!tfInt(v('opposed'),0,150)||!['push','trip'].includes(v('maneuver'))||!tfPay(1))return false;const bonus=v('maneuver')==='push'?5*Math.floor(Number(last.total)/10):0;const result=cfTest(name,'Luta',null,bonus);last.used=true;r.tfOpressoraWin=v('maneuver')==='trip'&&result>+v('opposed');message=(result>+v('opposed')?'Manobra venceu':'Manobra resistida')+' · '+result+' / '+v('opposed');break;}
 case 'oppressExtra':if(!r.tfOpressoraWin||!tfPay(1))return false;delete r.tfOpressoraWin;tfAddAction(name,'self','Ataque adicional contra alvo derrubado');message='Ataque concedido';break;
 case 'redirectDamage':if(!r.tfRedirect||!tfInt(v('transfer'),0,999))return false;{const damage=+v('transfer');if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('pv',-damage);else state.pvCurrent=Math.max(0,state.pvCurrent-damage);delete r.tfRedirect;message='Dano redirecionado: '+damage;break;}
 case 'assassinPrepare':if(!a||!tfPay(3))return false;s.tfAssassinTarget=a.id;s.b189Prepared=2;message='Alvo estudado: '+a.name;break;
 case 'assassinAttack':{const item=find(v('weapon'));if(!s.tfAssassinTarget||!s.b189Prepared||r.b100Sneak||!item?.equipped||stock(item)<=0||!tfPay(1))return false;r.b100Sneak={item:item.id};message='Ataque Furtivo vinculado a '+item.name;break;}
 case 'assassinResolve':{const hit=r.tfAssassinHit,target=hit&&tfAlly(hit.id),cond=v('status');if(!target||!f('confirm')?.checked||!tfInt(v('fort'),0,150)||!tfInt(v('rd'),0,999)||!['Inconsciente','Morrendo'].includes(cond))return false;const damage=Math.max(0,hit.damage-+v('rd')),dt=10+maxValues().peLimit+nexB150Attribute('agi');target.pv=Math.max(0,Number(target.pv)-damage);if(damage>0&&+v('fort')<dt)tfSetCondition(target,cond,true);delete r.tfAssassinHit;delete s.tfAssassinTarget;message=target.name+' · '+damage+' dano · Fortitude '+v('fort')+' / '+dt;break;}
 case 'hideFull':cfTest(name,'Furtividade');message='Esconder-se com deslocamento normal';break;
 case 'stealthAct':{if(!s.tfStealth||!['move','silent','other'].includes(v('move')))return false;cfTest(name,'Furtividade',null,0,v('move')==='silent'?-1:0);message='Furtividade · '+v('move');break;}
 case 'repair':{const item=find(v('item'));if(!item||!f('confirm')?.checked||s.b100Repair?.includes(String(item.id))||!tfPay(1))return false;item.tfBroken=true;(s.b100Repair??=[]).push(String(item.id));message=item.name+' utilizável até o fim da cena';renderInventory();break;}
 case 'droneHelpLocal':{const ids=[...p.querySelectorAll('[data-tf-ally-check]:checked')].map(x=>x.value).filter(id=>tfAlly(id));const m=d20xDroneModel();if(ids.length>5||s.tfDroneHelp||!m.active||!m.base||!tfPay(5))return false;s.tfDroneHelp=true;s.droneEficiencia=true;s.droneTargets=['Piloto',...ids.map(id=>tfAlly(id).name)];const skills=['Medicina','Tecnologia','Pontaria','Investigação','Percepção',m.d?.utilitySkill].filter(Boolean);for(const id of ids){const ally=tfAlly(id);for(const skill of [...new Set(skills)]){const rank=Number(ally.skills?.find(x=>x.name===skill)?.bonus)||0,dice=d20xDroneSkillDice(skill,rank),points=d20xDroneSkillBonus(skill,rank);if(dice>0)cfSendEffect({actor:ally},name+' · '+skill,'dice',dice,{skill});if(points>0)cfSendEffect({actor:ally},name+' · '+skill,'skill',points,{skill});}}message='Ajuda concedida a '+ids.length+' aliados';break;}
 default:return tfOldComplement2.apply(this,arguments);
 }
 logResult(name,'Efeito de trilha',message,1);return true;
};
function tfBebeModels(){const models=new Map();for(const item of state.items||[]){const m=item.nexMeusBebesDefinition;if(!item.nexBlasterImprovised&&m&&['Explosivos','Suporte'].includes(m.itemTag)&&m.name)models.set('sheet:'+item.id,{...m,name:item.name,description:item.description||m.description,itemSpaces:item.spaces});}for(const m of window.NEX51?.readLibrary?.()||[])if(m.type==='item'&&m.category==='Geral'&&['Explosivos','Suporte'].includes(m.itemTag)&&m.name)models.set('hb:'+m.id,m);return [...models];}
function tfBrokenItem(item){return Boolean(item?.tfBroken&&!(tfHas('Especialista','Técnico',40)&&tfS().b100Repair?.includes(String(item.id))));}
function tfFailedExplosion(c,damage){if(!damage)return;const owner=state;queueMicrotask(()=>{if(owner!==state||weaponRollPanel.hidden)return;const box=document.createElement('div');box.className='nex-auto-effect';box.dataset.tfFailure='1';box.innerHTML=tfInput('damage','Dano da falha após resistências',0,999,damage)+'<button type="button" class="btn sm">Aplicar dano da falha</button>';weaponRollPanel.append(box);box.querySelector('button').addEventListener('click',()=>{if(owner!==state||!box.isConnected)return;const n=box.querySelector('input').value;if(!tfInt(n,0,999))return;if(window.NEX_TEMP_RESOURCE_CHANGE)window.NEX_TEMP_RESOURCE_CHANGE('pv',-Number(n));else state.pvCurrent=Math.max(0,state.pvCurrent-Number(n));box.remove();logResult(c.name,'Falha confirmada','Dano no personagem',Number(n));tfFinish();});});}
function tfExplosionResult(c,damage,failure){
 if(!tfHas('Especialista','Granadeiro Blaster',40)||c.support||!damage||!tfAllies().length||failure&&failure.total<=25)return;
 const owner=state,bonus=specialistExplosiveBonus(c);queueMicrotask(()=>{if(owner!==state||weaponRollPanel.hidden)return;
 const box=document.createElement('div');box.className='nex-auto-effect';box.dataset.tfExplosion='1';box.innerHTML=tfNote('Selecione os alvos realmente atingidos; até '+bonus+' protegidos. Dano antes de RD '+damage)+tfTargets().map(([id,n])=>'<label>'+safe(n)+' <select data-tf-explode="'+safe(id)+'"><option value="">Fora da área</option><option value="hit">Dano integral</option><option value="half">Metade (resistiu)</option><option value="immune">Excluído por Fogo Amigo</option></select> RD <input type="number" min="0" max="999" value="0" data-tf-explosion-rd="'+safe(id)+'"></label>').join('')+tfBtn('explode','Aplicar efeito confirmado');weaponRollPanel.append(box);
 box.querySelector('button').addEventListener('click',e=>{e.stopPropagation();const rows=[...box.querySelectorAll('[data-tf-explode]')];if(owner!==state||rows.some(x=>!tfInt([...box.querySelectorAll('[data-tf-explosion-rd]')].find(z=>z.dataset.tfExplosionRd===x.dataset.tfExplode)?.value,0,999)))return;if(rows.filter(x=>x.value==='immune').length>bonus)return toast('Limite de alvos protegidos excedido.');for(const row of rows){const target=tfAlly(row.dataset.tfExplode);if(!target||!['hit','half'].includes(row.value)||!Number.isFinite(Number(target.pv)))continue;const rd=Number([...box.querySelectorAll('[data-tf-explosion-rd]')].find(z=>z.dataset.tfExplosionRd===row.dataset.tfExplode)?.value)||0,amount=Math.max(0,(row.value==='half'?Math.floor(damage/2):damage)-rd);target.pv=Math.max(0,Number(target.pv)-amount);logResult(c.name,'Efeito confirmado',target.name+' · '+amount+' dano',amount);}box.remove();tfFinish();});
 });
}

// Resolução de transformações e interações restantes. Somente consequências de jogo
// que a ficha conhece; alcance, contato, consentimento e acontecimentos são confirmados.
const t3Elements=['Sangue','Morte','Conhecimento','Energia'];
const t3Attrs={Sangue:'for',Morte:'vig',Conhecimento:'int',Energia:'agi'};
const t3NativeProfile=nexB150Profile;
function t3Borrow(){const g=state.nexAutoSceneUses?.b100Multi;return g&&((g.cls==='Combatente'&&g.trail==='Monstruoso')||(g.cls==='Especialista'&&g.trail==='Monstruoso — Especialista'))&&tfHas(g.cls,g.trail,10)?g:null;}
function t3Owner(){const b=t3Borrow();if(b)return b.cls;const c=state.class,t=state.trailByClass?.[c];return (c==='Combatente'&&t==='Monstruoso'||c==='Especialista'&&t==='Monstruoso — Especialista'||c==='Ocultista'&&t==='Monstruoso — Ocultista')?c:null;}
function t3Choice(){const c=t3Owner();if(!c)return {};if(t3Borrow())return tfS().t3Avatar??={};return ((state.nexAutoChoices??={}).b150Avatar??={})[c]??={};}
nexB150Profile=function(){const b=t3Borrow();if(!b)return t3NativeProfile.apply(this,arguments);const choice=tfS().t3Avatar||{},element=choice.element;if(!t3Elements.includes(element))return null;return {cls:b.cls,element,attr:t3Attrs[element],stage:3,active:!!choice.active,choice};};
const t3Profile=()=>nexB150Profile();
const t3ReducedAttr={Sangue:'int',Morte:'for',Conhecimento:'agi',Energia:'vig'};
const t3Reduction=p=>p?.active&&p.cls==='Especialista'&&p.stage>=2?Math.max(0,Math.min(Number(state.attributes?.[t3ReducedAttr[p.element]])||0,Number(p.choice.t3Reduce)||0)):0;
let t3ComputingMax=false;
const t3OldAttr=nexB150Attribute;
nexB150Attribute=function(attr){let value=t3OldAttr.apply(this,arguments),p=t3Profile();if(!t3ComputingMax&&p?.active&&p.cls==='Especialista'&&attr===t3ReducedAttr[p.element])value=Math.max(0,value-t3Reduction(p));return value;};
const t3OldMax=maxValues;
maxValues=function(){let old=t3ComputingMax;t3ComputingMax=true;try{const m=t3OldMax.apply(this,arguments),p=t3Profile();if(p?.stage===4&&!t3Borrow()&&!state.d20xNoSanity)return {...m,san:Math.min(1,m.san)};return m;}finally{t3ComputingMax=old;}};
const t3OldSkill=nexB150Skill;
nexB150Skill=function(name){let v=t3OldSkill.apply(this,arguments),p=t3Profile();if(!p?.active)return v;const sk=state.skills?.[name],a=sk?.attr||SKILL_DATA.find(x=>x[0]===name)?.[1];if(p.cls==='Especialista'&&p.element==='Conhecimento'&&p.stage>=2&&a==='int')v+=2*t3Reduction(p);if(p.cls==='Combatente'&&p.element==='Conhecimento'&&p.choice.t3Suspended===name)v-=Number(sk?.training)||0;return v;};
const t3OldGranted=nexOfficialGrantedSkillRows;
nexOfficialGrantedSkillRows=function(name,raw){const rows=t3OldGranted.apply(this,arguments),p=t3Profile();if(p?.active&&p.cls==='Especialista'&&p.element==='Conhecimento'&&(p.choice.t3Trained||[]).slice(0,p.stage===4?3:2).includes(name)){const goal=p.stage===4?15:5,delta=Math.max(0,goal-(Number(raw)||0));if(delta)rows.push({name:'Monstruoso · Conhecimento',value:delta});}return rows;};
const t3OldDefense=nexB150Defense;
nexB150Defense=function(){const p=t3Profile();return t3OldDefense.apply(this,arguments)+(p?.active&&p.cls==='Especialista'&&p.element==='Energia'&&p.stage>=2?2*t3Reduction(p):0)+(Number(tfR().t3RitualDefense)||0);};
const t3OldRes=nexOfficialResistances;
nexOfficialResistances=function(){const rows=t3OldRes.apply(this,arguments),p=t3Profile();if(p?.active&&p.cls==='Especialista'&&p.element==='Sangue'&&p.stage>=2&&t3Reduction(p))rows.push({kind:'Geral',bonus:2*t3Reduction(p),source:'Ser Testado · redução de INT'});return rows;};
window.NEX_OFFICIAL_RESISTANCES=nexOfficialResistances;
const t3OldBonuses=nexItemBonuses;
nexItemBonuses=function(){const p=t3Profile(),all=state.items||[],filtered=all.filter(i=>!tfBrokenItem(i)&&!(p?.active&&p.cls==='Combatente'&&p.stage===4&&p.element==='Energia'&&i.category==='Proteção'));if(filtered.length===all.length)return t3OldBonuses.apply(this,arguments);return window.NEX_ITEM_MODS?.equippedBonuses?.(filtered)||{defense:0,presence:0,damageReduction:0,skills:{}};};
const t3OldConditions=d20xConditionSet;
d20xConditionSet=function(){const s=t3OldConditions.apply(this,arguments),p=t3Profile();if(!p){const c=t3Owner()?t3Choice():null;if(c?.t3Privation)s.add(c.t3Privation);return s;}if(!t3Borrow()&&Number(state.nex)>=75)s.add('Perturbado');if(p.choice.t3Privation)s.add(p.choice.t3Privation);if(p?.active&&p.cls==='Combatente'&&p.stage===4&&p.element==='Energia'){s.delete('Paralisado');if(!(state.d20xConditions||[]).some(x=>['Imóvel','Agarrado'].includes(x.name)))s.delete('Imóvel');if(!(state.d20xConditions||[]).some(x=>['Indefeso','Inconsciente'].includes(x.name)))s.delete('Indefeso');}return s;};
function t3RitualOptions(p){const list=window.NEX_RITUAL_CATALOG?.()||[];if(p.cls==='Ocultista')return list.filter(r=>Number(r.circle)===4&&r.element===p.element&&!state.rituals?.some(k=>k.name===r.name&&k.element===r.element));const names=p.cls==='Combatente'?{Sangue:'Forma Monstruosa',Morte:'Fim Inevitável',Conhecimento:'Alterar Memória',Energia:'Deflagração de Energia'}:{Sangue:'Vínculo de Sangue',Morte:'Distorção Temporal',Conhecimento:'Controle Mental',Energia:'Teletransporte'};return list.filter(r=>r.name===names[p.element]);}
function t3Learn(ritual,p){if(!ritual||!p)return false;if(!Array.isArray(state.rituals))state.rituals=[];if(state.rituals.some(r=>r.name===ritual.name&&r.element===ritual.element))return true;state.rituals.push({...ritual,id:'t3-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),catalogKey:ritual.key,extra:0,t3AvatarGranted:{cls:p.cls,element:p.element}});return true;}
function t3GrantAuto(p){if(!p?.active||t3Borrow())return;if(p.stage>=3&&p.cls==='Ocultista'&&p.element==='Morte'&&!state.rituals?.some(r=>r.name==='Cicatrização')){const ritual=(window.NEX_RITUAL_CATALOG?.()||[]).find(r=>r.name==='Cicatrização'&&r.element==='Morte');if(ritual)t3Learn(ritual,p);}if(p.stage===4&&p.cls!=='Ocultista'){const r=t3RitualOptions(p)[0];if(r)t3Learn(r,p);}}
function t3LearnUI(p){if(!p||p.stage<4||t3Borrow())return '';if(p.cls==='Ocultista'&&(p.choice.t3FourthRitual||state.rituals?.some(r=>r.t3AvatarGranted?.cls==='Ocultista'&&Number(r.circle)===4)))return tfNote('Ritual de 4º círculo da trilha concedido.');const rows=t3RitualOptions(p);return rows.length?tfSelect('ritual','Ritual de transformação',rows.map((r,i)=>[i,r.name]))+tfBtn('t3Learn','Aprender ritual do elemento') : '';}
function t3Manifest(){const p=t3Profile(),choice=t3Choice(),owner=t3Owner();if(!owner)return '';return tfSelect('element','Elemento',(choice.everActivated?[choice.element]:t3Elements).map(x=>[x,x]))+(choice.active?tfNote('Manifestação ativa · '+choice.element):tfBtn('t3Activate','Confirmar manifestação diária'))+tfBtn('t3NewDay','Novo dia')+(!choice.active?tfSelect('priv','Privação confirmada pelo mestre',[['Fatigado','Fatigado'],['Exausto','Exausto']])+tfBtn('t3Privation','Aplicar condição de privação'):'')+(p?.active&&p.cls==='Especialista'&&p.element==='Conhecimento'?tfSelect('skill','Perícia beneficiada',SKILL_DATA.map(x=>[x[0],x[0]]))+tfBtn('t3Train','Escolher perícia')+tfNote((p.choice.t3Trained||[]).join(', ')||'Nenhuma perícia escolhida'):'')+(p?.active&&p.cls==='Especialista'&&p.element==='Morte'?tfBtn('avatarAction','Conceder ação padrão adicional',Number(tfS().tfAvatarActions||0)>=(p.stage>=4?2:1)):'')+(p?.active&&p.cls==='Especialista'&&p.element==='Energia'?tfBtn('t3Draw','Saque livre adicional',Number(tfR().t3Draw||0)>=(p.stage===4?3:1)):'');}
Object.assign(tfStages,{'Ser Amaldiçoado':['Combatente','Monstruoso',10],'Ser Expurgado':['Especialista','Monstruoso — Especialista',65],'Ser Escarificado':['Ocultista','Monstruoso — Ocultista',10],'Ser Perfurado':['Ocultista','Monstruoso — Ocultista',40],'Ser Mutilado':['Ocultista','Monstruoso — Ocultista',99],'Drone em Combate':['Especialista','Piloto de Drone',40],'Drone em Interlúdio':['Especialista','Piloto de Drone',65],'Truque de Mestre':['Especialista','Negociador',99]});
const t3OldControls={...tfControls};
Object.assign(tfControls,{
 'Ser Amaldiçoado':t3Manifest,'Ser Experimentado':t3Manifest,'Ser Escarificado':t3Manifest,
 'Ser Macabro':()=>{const p=t3Profile();if(!p?.active)return '';return t3OldControls['Ser Macabro']()+(p.element==='Conhecimento'?tfBtn('t3Deceive','Enganação usando Intelecto'):p.element==='Morte'?tfNote('Morrendo: tolera mais um início de turno.'): '');},
 'Ser Assustador':()=>{const p=t3Profile();if(!p?.active)return '';let h=t3OldControls['Ser Assustador']();if(p.element==='Sangue')h+=tfSelect('ally','Alvo do ataque natural',tfTargets())+tfSelect('crit','Acerto',[['1','Normal'],['2','Crítico']])+tfInput('rd','RD',0,999,0)+tfBtn('t3Natural','Ataque natural confirmado')+tfBtn('t3NaturalExtra','Acrescentar ataque natural · 1 PE',!!tfR().t3Extra);if(p.element==='Conhecimento')h+=tfSelect('skill','Perícia treinada a suspender',SKILL_DATA.filter(x=>Number(state.skills?.[x[0]]?.training)>0).map(x=>[x[0],x[0]]))+tfBtn('t3Suspend','Criar reserva',!!p.choice.t3Suspended)+(p.choice.t3Suspended?tfNote('Reserva: '+Number(tfS().t3KnowledgeDice||0)+' dados · '+p.choice.t3Suspended)+tfSelect('test','Perícia do teste',SKILL_DATA.map(x=>[x[0],x[0]]))+tfBtn('t3ReserveRoll','Usar 1 dado no teste',!Number(tfS().t3KnowledgeDice))+tfBtn('t3Restore','Restaurar no interlúdio'):'');return h;},
 'Ser Aterrorizante':()=>{const p=t3Profile();if(!p?.active)return '';let h=t3OldControls['Ser Aterrorizante']()+t3LearnUI(p);if(p.element==='Morte')h+=tfSelect('cause','Causa de chegar a 0 PV',[['other','Outra'],['Fogo','Fogo'],['Energia','Energia']])+tfBtn('t3Return','Retornar no dia seguinte',Number(state.pvCurrent)>0);if(p.element==='Sangue')h+=tfInput('damage','Dano recebido',0,999,0)+tfBtn('t3Will','Testar Vontade contra transformação');return h;},
 'Ser Testado':()=>{const p=t3Profile();if(!p?.active)return '';return t3OldControls['Ser Testado']()+tfInput('reduction','Pontos de '+t3ReducedAttr[p.element].toUpperCase()+' temporariamente reduzidos',0,Math.max(0,Number(state.attributes?.[t3ReducedAttr[p.element]])||0),t3Reduction(p))+tfBtn('t3Reduce','Aplicar redução')+(p.element==='Morte'?tfBtn('t3Temp','PV temporários da cena',!!tfS().b150AvatarTemp):'');},
 'Ser Expurgado':()=>{const p=t3Profile();if(!p?.active)return '';if(p.element==='Morte')return tfSelect('ally','Objeto (registro de alvo)',tfTargets())+tfInput('rd','RD de Morte do objeto',0,999,0)+'<label><input type="checkbox" data-tf-field="confirm"> Primeiro contato confirmado; se empunhado, manobra venceu</label>'+tfBtn('t3Object','Causar 50 Morte · 3 PE');if(p.element==='Energia')return tfSelect('item','Item de uma mão',state.items.filter(i=>i.equipped).map(i=>[i.id,i.name]))+tfBtn('t3Attach','Acoplar no interlúdio')+(tfS().b150SpecialistIntangible?tfSelect('skill','Perícia apropriada',SKILL_DATA.map(x=>[x[0],x[0]]))+tfBtn('t3IntangibleRoll','Teste com +5'):'');if(p.element==='Sangue')return tfSelect('ally','Alvo já atingido',tfTargets())+tfSelect('crit','Acerto',[['1','Normal'],['2','Crítico']])+tfInput('rd','RD do alvo',0,999,0)+tfBtn('t3NaturalExtra','Acrescentar ataque desarmado · 1 PE',!!tfR().t3Extra);return '';},
 'Ser Apavorante':()=>{const p=t3Profile();return p?.active?t3OldControls['Ser Apavorante']()+t3LearnUI(p)+(p.element==='Morte'?tfBtn('t3Temp','PV temporários da cena',!!tfS().b150AvatarTemp):''):'';},
 'Ser Perfurado':()=>{const p=t3Profile();return p?.active?tfNote('+5 concentração no elemento. Reação disponível na conjuração de ritual elegível.')+'<label><input type="checkbox" data-tf-field="confirm"> Concentração em ritual registrado do elemento confirmada</label>'+tfSelect('skill','Perícia de concentração', [['Vontade','Vontade'],['Ocultismo','Ocultismo']])+tfBtn('t3Concentration','Testar concentração · +5'):'';},
 'Ser Rasgado':()=>{const p=t3Profile();if(!p?.active)return '';let h=t3OldControls['Ser Rasgado']();if(p.element==='Energia')h+=tfInput('cost','PE do ritual recém-conjurado',1,99,1)+'<label><input type="checkbox" data-tf-field="confirm"> Conjuração e destino livre a 3 m confirmados</label>'+tfBtn('t3RitualMove','Teletransportar · +Defesa · 3 PE');if(p.element==='Conhecimento')h+='<label><input type="checkbox" data-tf-field="confirm"> Conjuração recente confirmada</label>'+tfBtn('t3Questions','Cinco perguntas · 2 PE')+(Number(tfS().t3Questions||0)>0?tfNote('Perguntas restantes: '+tfS().t3Questions)+tfBtn('t3QuestionUse','Consumir pergunta'):'');if(p.element==='Morte')h+=tfNote('Cicatrização concedida; conjuração como movimento após outro ritual de Morte é confirmada na mesa.');return h;},
 'Ser Mutilado':()=>{const p=t3Profile();return p?.active?t3LearnUI(p)+tfNote('Rituais do elemento dispensam fala, gestos e componentes. SAN máxima 1.') : '';},
 'Drone em Combate':()=>tfSelect('status','Estado que o dano causaria',[['Danificado','Danificado'],['Destruído','Destruído']])+tfBtn('t3DroneDamage','Aplicar dano ao drone')+tfBtn('t3DroneProtect','Impedir dano · '+(Number(state.nex)>=99?1:Number(state.nex)>=65?2:3)+' PE'),
 'Drone em Interlúdio':()=>tfBtn('t3Guard','Proteger descanso · 3 PE',!!state.nexAutoInterludeUses?.droneGuard)+(state.nexAutoInterludeUses?.droneGuard?tfBtn('t3Surprise','Interrupção inevitável · evitar surpresa'):'')+tfNote('Dormir: +2 PV e +2 PE automáticos.'),
 'Truque de Mestre':()=>tfSelect('ally','Aliado que usou a habilidade',tfTargets())+tfSelect('copy','Habilidade copiada',[['heal','Paramédico'],['attack','Ataque Especial'],['movement','Estrategista']])+tfSelect('patient','Destinatário',[['self','Você'],...tfTargets()])+tfInput('cost','Custo original',0,20,2)+tfInput('amount','Dados de cura / bônus de ataque',1,20,2)+'<label><input type="checkbox" data-tf-field="confirm"> O aliado utilizou esta habilidade na cena</label>'+tfBtn('t3Copy','Reproduzir efeito · custo +5 PE'),
});
const t3OldComplement=tfComplement;
tfComplement=function(key,name,box,v,f,a,s,r){
 const p=t3Profile(),c=t3Choice();let message='';
 switch(key){
 case 't3Activate':{const element=v('element');if(!t3Owner()||c.active||!t3Elements.includes(element)||c.everActivated&&c.element!==element)return false;Object.assign(c,{element,active:true,everActivated:true,t3Privation:'',useAttr:c.useAttr!==false});const now=t3Profile();if(!now)return false;if(now.cls==='Especialista'){const roll=weaponDice(now.stage+'d8+'+now.stage);state.pvCurrent=Math.min(maxValues().pv,Number(state.pvCurrent)+roll.total);if(now.element==='Morte'&&!s.b150AvatarTemp){const form=now.stage===4?'4d6':now.stage>=2?(2+2*t3Reduction(now))+'d8':'2d6',temp=weaponDice(form);nexAbilityTempGrant('pv',temp.total,true);s.b150AvatarTemp=true;}logResult(name,roll.expression,roll.detail,roll.total);}if(now.cls==='Ocultista'){const roll=weaponDice('1d'+[4,6,8,12][now.stage-1]);state.peCurrent=Math.min(maxValues().pe,Number(state.peCurrent)+roll.total);logResult(name,roll.expression,roll.detail,roll.total);}t3GrantAuto(now);message='Transformação ativa: '+element;break;}
 case 't3NewDay':if(!t3Owner())return false;c.active=false;c.t3Reduce=0;delete c.t3Privation;delete r.t3Draw;if(c.t3ReturnPending&&p?.cls==='Combatente'&&p.stage===4&&p.element==='Morte'){state.pvCurrent=Math.max(1,Number(state.pvCurrent)||0);state.d20xConditions=(state.d20xConditions||[]).filter(x=>!['Morrendo','Morto'].includes(x.name));delete c.t3ReturnPending;}message='Novo dia · manifestação pendente';break;
 case 't3Privation':if(c.active||!['Fatigado','Exausto'].includes(v('priv')))return false;c.t3Privation=v('priv');message='Privação: '+c.t3Privation;break;
 case 't3Train':{if(!p?.active||p.cls!=='Especialista'||p.element!=='Conhecimento'||!state.skills?.[v('skill')])return false;const arr=c.t3Trained??=[];if(arr.includes(v('skill'))||arr.length>=(p.stage===4?3:2))return false;arr.push(v('skill'));message='Treinamento concedido: '+v('skill');break;}
 case 't3Draw':if(!p?.active||p.cls!=='Especialista'||p.element!=='Energia'||Number(r.t3Draw||0)>=(p.stage===4?3:1))return false;r.t3Draw=Number(r.t3Draw||0)+1;tfAddAction(name,'self','Saque livre');message='Saque disponível';break;
 case 't3Reduce':if(!p?.active||p.cls!=='Especialista'||p.stage<2||!tfInt(v('reduction'),0,Number(state.attributes?.[t3ReducedAttr[p.element]])||0))return false;c.t3Reduce=Number(v('reduction'));message='Redução aplicada: '+c.t3Reduce;break;
 case 't3Temp':{if(!p?.active||p.cls!=='Especialista'||p.element!=='Morte'||s.b150AvatarTemp)return false;const roll=weaponDice(p.stage===4?'4d6':(2+2*t3Reduction(p))+'d8');nexAbilityTempGrant('pv',roll.total,true);s.b150AvatarTemp=true;logResult(name,roll.expression,roll.detail,roll.total);message='PV temporários: '+roll.total;break;}
 case 't3Deceive':if(!p?.active||p.cls!=='Combatente'||p.element!=='Conhecimento')return false;cfTest(name,'Enganação','int');message='Enganação com INT';break;
 case 't3Suspend':if(!p?.active||p.cls!=='Combatente'||p.element!=='Conhecimento'||c.t3Suspended||!Number(state.skills?.[v('skill')]?.training))return false;c.t3Suspended=v('skill');s.t3KnowledgeDice=nexB150Attribute('int');message='Reserva: '+s.t3KnowledgeDice;break;
 case 't3ReserveRoll':if(!p?.active||!c.t3Suspended||!Number(s.t3KnowledgeDice)||!state.skills?.[v('test')])return false;s.t3KnowledgeDice--;cfTest(name,v('test'),null,0,1);message='Reserva restante: '+s.t3KnowledgeDice;break;
 case 't3Restore':if(!c.t3Suspended)return false;delete c.t3Suspended;delete s.t3KnowledgeDice;tfInterludeAction(name+' · Restaurar treinamento');message='Treinamento restaurado';break;
 case 't3Natural':case 't3NaturalExtra':{if(!p?.active||p.element!=='Sangue'||!a||!['1','2'].includes(v('crit'))||!tfInt(v('rd'),0,999)||key==='t3NaturalExtra'&&(r.t3Extra||!tfPay(1)))return false;if(key==='t3NaturalExtra')r.t3Extra=true;const roll=weaponDice(v('crit')+(p.cls==='Especialista'?'d3':'d8')),damage=Math.max(0,roll.total-Number(v('rd')));a.pv=Math.max(0,Number(a.pv)-damage);if(p.cls==='Combatente'&&p.stage===4&&damage>0)state.pvCurrent=Math.min(maxValues().pv,Number(state.pvCurrent)+5*Number(v('crit')));logResult(name,roll.expression,roll.detail,roll.total);message='Dano natural: '+damage;break;}
 case 't3Learn':{if(!p?.active||p.stage!==4||p.cls==='Ocultista'&&(p.choice.t3FourthRitual||state.rituals?.some(r=>r.t3AvatarGranted?.cls==='Ocultista'&&Number(r.circle)===4))||!tfInt(v('ritual'),0,t3RitualOptions(p).length-1))return false;const ritual=t3RitualOptions(p)[Number(v('ritual'))];if(!t3Learn(ritual,p))return false;if(p.cls==='Ocultista')p.choice.t3FourthRitual=ritual.name;message='Ritual concedido';break;}
 case 't3Return':if(!p?.active||p.cls!=='Combatente'||p.stage!==4||p.element!=='Morte'||Number(state.pvCurrent)>0||!['other','Fogo','Energia'].includes(v('cause')))return false;if(v('cause')==='other')c.t3ReturnPending=true;else delete c.t3ReturnPending;message=c.t3ReturnPending?'Retorno agendado para novo dia':'Retorno impedido';break;
 case 't3Will':{if(!p?.active||p.element!=='Sangue'||!tfInt(v('damage'),0,999))return false;const dt=10+Number(v('damage')),result=cfTest(name,'Vontade');if(result<dt)tfAddAction(name,'self','Conjuração obrigatória · Forma Monstruosa');message='Vontade '+result+' / '+dt;break;}
 case 't3Object':if(!p?.active||p.cls!=='Especialista'||p.element!=='Morte'||!a||!f('confirm')?.checked||!tfInt(v('rd'),0,999)||(s.t3Objects||[]).includes(a.id)||!tfPay(3))return false;(s.t3Objects??=[]).push(a.id);a.pv=Math.max(0,Number(a.pv)-Math.max(0,50-Number(v('rd'))));message='Objeto atingido por Morte';break;
 case 't3Attach':{const item=find(v('item'));if(!p?.active||p.element!=='Energia'||!item?.equipped||! /uma mão/i.test(String(detail(item).wield||'')))return false;c.t3Attached=item.id;tfInterludeAction(name+' · Acoplar '+item.name);message='Item acoplado: '+item.name;break;}
 case 't3IntangibleRoll':if(!s.b150SpecialistIntangible||!state.skills?.[v('skill')])return false;cfTest(name,v('skill'),null,5);message='Intangibilidade: +5';break;
 case 't3Concentration':if(!p?.active||p.cls!=='Ocultista'||p.stage<2||!f('confirm')?.checked||!state.skills?.[v('skill')])return false;cfTest(name,v('skill'),null,5);message='Concentração: +5';break;
 case 't3RitualMove':if(!p?.active||p.cls!=='Ocultista'||p.element!=='Energia'||!f('confirm')?.checked||!tfInt(v('cost'),1,99)||!tfPay(3))return false;r.t3RitualDefense=Number(v('cost'));tfAddAction(name,'self','Teletransporte de 3 m');message='Defesa +'+r.t3RitualDefense+' pela rodada';break;
 case 't3Questions':if(!p?.active||p.cls!=='Ocultista'||p.element!=='Conhecimento'||!f('confirm')?.checked||Number(s.t3Questions||0)>0||!tfPay(2))return false;s.t3Questions=5;message='Cinco perguntas disponíveis';break;
 case 't3QuestionUse':if(!Number(s.t3Questions))return false;s.t3Questions--;message='Perguntas restantes: '+s.t3Questions;break;
 case 't3DroneDamage':case 't3DroneProtect':{const m=d20xDroneModel();if(!m.d||m.d.status==='Destruído'||!['Danificado','Destruído'].includes(v('status')))return false;if(key==='t3DroneProtect'){if(!tfPay(Number(state.nex)>=99?1:Number(state.nex)>=65?2:3))return false;message='Dano evitado · estado preservado';}else{const d=(state.nexAutoChoices??={}).droneProfile??={};d.status=v('status');message='Estado do drone: '+d.status;}break;}
 case 't3Guard':{const i=state.nexAutoInterludeUses??={};if(i.droneGuard||!d20xDroneModel().active||!tfPay(3))return false;i.droneGuard=true;message='Descanso protegido';break;}
 case 't3Surprise':if(!state.nexAutoInterludeUses?.droneGuard)return false;state.d20xConditions=(state.d20xConditions||[]).filter(x=>!['Surpreendido','Desprevenido'].includes(x.name));delete state.nexAutoInterludeUses.droneGuard;message='Surpresa do descanso evitada';break;
 case 't3Copy':{const patient=v('patient'),target=tfAlly(patient),kind=v('copy'),n=Number(v('amount')),price=Number(v('cost'));if(!a||!f('confirm')?.checked||(!target&&patient!=='self')||!tfInt(v('cost'),0,20)||!tfInt(v('amount'),1,20)||!['heal','attack','movement'].includes(kind))return false;if(kind==='heal'&&(n<2||n>5||price!==n)||kind==='movement'&&(price!==1||!target)||kind==='attack'&&(price<1||price>4||n!==5*price))return false;if(!tfPay(5+price))return false;if(kind==='heal'){const roll=weaponDice(n+'d10');if(target)target.pv=Math.min(Number(target.maxPv),Number(target.pv)+roll.total);else state.pvCurrent=Math.min(maxValues().pv,Number(state.pvCurrent)+roll.total);logResult(name,roll.expression,roll.detail,roll.total);}if(kind==='attack')cfSendEffect({actor:state},name,'skill',n,{skill:'Luta',period:'round',once:true});if(kind==='movement')tfAddAction(name,target.id,'Movimento');message='Efeito copiado: '+kind+' · '+(price+5)+' PE';break;}
 default:return t3OldComplement.apply(this,arguments);
 }
 logResult(name,'Efeito de trilha',message,1);return true;
};


Object.assign(tfStages,{'Reprogramação Mental':['Ocultista','Parapsicólogo',65],'Canalizar o Medo':['Ocultista','Conduíte',99]});
tfControls['Reprogramação Mental']=()=>tfAllies().length?tfSelect('ally','Aliado voluntário',tfTargets())+tfSelect('power','Poder de perícia elegível',Object.entries(NEX_OFFICIAL_GRANTED_SKILLS).map(([power,skill])=>[power,power+' · '+skill]))+'<label><input type="checkbox" data-tf-field="confirm"> Requisitos e ação de interlúdio do aliado confirmados</label>'+tfBtn('t3Reprogram','Conceder ao aliado · 5 PE'):'';
tfControls['Canalizar o Medo']=()=>{const transfers=(state.ritualToolkit?.conduitTransfers||[]).filter(x=>x.name==='Cicatrização'&&tfAllies().some(a=>a.name===x.target));return transfers.length?tfSelect('transfer','Cicatrização transferida',transfers.map(x=>[x.id,x.target]))+tfSelect('ally','Alvo da cura',tfTargets())+'<label><input type="checkbox" data-tf-field="confirm"> Destinatário conjurou a versão normal</label>'+tfBtn('t3ConduitHeal','Resolver cura e liberar PE máximos'):'';};
const t3RefensBase=tfControls['Proteger Reféns'];
tfControls['Proteger Reféns']=()=>t3RefensBase()+(tfAllies().length?tfSelect('aim','Alvo pretendido ao agarrar',tfTargets())+tfBtn('t3RefensAim','Confirmar alvo sem chance de erro')+(tfR().t3RefensAim?tfNote('Alvo confirmado: '+(tfAlly(tfR().t3RefensAim)?.name||'')+' · sem chance de alvo incorreto'): ''):'');
const t3LocalComplement=tfComplement;
tfComplement=function(key,name,box,v,f,a,s,r){
 if(key==='t3RefensAim'){const a=tfAlly(v('aim'));if(!a||!d20xConditionSet().has('Agarrando'))return false;r.t3RefensAim=a.id;logResult(name,'Alvo confirmado',a.name,1);return true;}
 if(key==='t3Reprogram'){
  const skill=NEX_OFFICIAL_GRANTED_SKILLS[v('power')];if(!a||!skill||!f('confirm')?.checked||a.t3Reprogram||!tfPay(5))return false;
  const trained=Number((a.skills||[]).find(x=>x.name===skill)?.bonus)||0;
  a.t3Reprogram={power:v('power'),skill,value:trained>0?2:5};tfInterludeAction(name+' · '+a.name+' · '+v('power'));
  a.d20xInterlude??={actions:[]};(a.d20xInterlude.actions??=[]).push({kind:'other',label:name+' · '+v('power')});logResult(name,'Poder temporário',a.name+' · '+v('power'),a.t3Reprogram.value);return true;
 }
 if(key==='t3ConduitHeal'){
  const rows=state.ritualToolkit?.conduitTransfers||[],idx=rows.findIndex(x=>x.id===v('transfer')&&x.name==='Cicatrização'&&tfAllies().some(y=>y.name===x.target));if(idx<0||!a||!f('confirm')?.checked)return false;
  const roll=weaponDice('3d8+3');a.pv=Math.min(Number(a.maxPv),Number(a.pv)+roll.total);rows.splice(idx,1);logResult(name,roll.expression,roll.detail,roll.total);return true;
 }
 return t3LocalComplement.apply(this,arguments);
};
const t3OldEffectPoints=cfEffectPoints;
cfEffectPoints=function(actor,name,fear=false){const rows=t3OldEffectPoints.apply(this,arguments),g=actor.t3Reprogram;if(g?.skill===name)rows.push({name:'Reprogramação Mental · '+g.power,value:g.value});return rows;};
window.D20X_COMBATANT_EFFECTS.points=cfEffectPoints;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.d20xRest==='reset'){const owner=state;queueMicrotask(()=>{if(owner!==state)return;let changed=false;for(const a of tfAllies())if(a.t3Reprogram){delete a.t3Reprogram;changed=true;}if(changed)tfFinish();});}
 const k=b.dataset.possAction;if(!['Morte','Energia','finishExtraTurn','resetElements','newScene','newMission'].includes(k)||!tfHas('Ocultista','Possuído',99))return;
 const owner=state,old=tfR()['poss99'+k];queueMicrotask(()=>{if(owner!==state)return;
  if(k==='Morte'&&!old&&tfR().poss99MortePending){tfAddAction('Tornamo-nos Um','self','Turno adicional no fim da iniciativa',0,1,'scene');tfFinish();}
  if(['finishExtraTurn','resetElements','newScene','newMission'].includes(k)){const rows=tfActions();const next=rows.filter(x=>x.name!=='Tornamo-nos Um');if(next.length!==rows.length){tfS().tfActions=next;tfFinish();}}
 });
},true);

// Resoluções complementares nas trilhas, mantendo a confirmação dos acontecimentos de mesa.
const t4Is=(cls,el,stage)=>{const p=t3Profile();return !!(p?.active&&p.cls===cls&&p.element===el&&p.stage>=stage);};
function t4AttackBonus(){return t4Is('Especialista','Energia',2)?weaponDice((1+t3Reduction(t3Profile()))+'d4'):null;}
function t4AttackDamage(melee){if(!t4Is('Especialista','Sangue',2))return null;const p=t3Profile(),count=1+t3Reduction(p)+(p.stage>=3&&melee?1:0);return weaponDice(count+'d'+(p.stage>=3?8:6));}
function t4TempScene(){const p=t3Profile();if(!t4Is('Especialista','Morte',1)||tfS().b150AvatarTemp)return false;const formula=p.stage>=4?'4d6':p.stage>=2?(2+2*t3Reduction(p))+'d8':'2d6',roll=weaponDice(formula);nexAbilityTempGrant('pv',roll.total,true);tfS().b150AvatarTemp=true;logResult('Monstruoso · Morte',formula,roll.detail,roll.total);return true;}
function t4DyingLimit(){return t4Is('Combatente','Morte',2)||t4Is('Especialista','Morte',2)?4:3;}
function t4StartDying(advance){const p=t3Profile(),t=state.d20xConditionTurn??={number:0};if(!d20xConditionSet().has('Morrendo')){t.criticalRounds=0;return false;}
 if(advance)t.criticalRounds=Number(t.criticalRounds||0)+1;const n=Number(t.criticalRounds||0),limit=t4DyingLimit();let info='Morrendo: '+n+'/'+limit+' inícios de turno';
 if(t4Is('Combatente','Morte',3)&&!tfR().tfAvatarRise){const pool=nexB150Attribute('vig'),dice=Array.from({length:pool>0?pool:2},weaponD20),result=pool>0?Math.max(...dice):Math.min(...dice);tfR().tfAvatarRise=true;logResult('Ser Assustador','Vigor · DT 15',dice.join(', '),result);if(result>=15){state.pvCurrent=Math.max(1,Number(state.pvCurrent)||0);state.d20xConditions=(state.d20xConditions||[]).filter(x=>x.name!=='Morrendo');t.criticalRounds=0;info='Vigor '+result+' · recuperou 1 PV e encerrou Morrendo';}else info+=' · Vigor '+result+' / DT 15';}
 if(n>=limit&&Number(t.criticalRounds)>0)info+=' · Atenção: mestre confirma o desfecho do personagem';
 const rest=String(t.result||'').split(' · ').filter(x=>!x.startsWith('Morrendo:')&&!x.startsWith('Atenção: mestre confirma')&&!x.startsWith('Vigor '));t.result=[...rest,info].join(' · ');return true;}
const t4OldAttr=nexB150Attribute;
nexB150Attribute=function(attr){let n=t4OldAttr.apply(this,arguments);const p=t3Profile();if(p?.cls==='Especialista'&&p.stage===4&&attr==='pre'&&Number(state.attributes?.pre)>0)n=Math.min(20,n+1);return n;};
// Primeira habilidade de trilha concedida pelo Parapsicólogo, somente durante interlúdio ativo.
const t4OldTrail=nexTrailIs;
nexTrailIs=function(cls,trail,nex){if(t4OldTrail.apply(this,arguments))return true;if(Number(nex)!==10)return false;return (state.nexAutoInterludeUses?.paraReprogram||[]).some(x=>x.target==='self'&&x.kind==='trail'&&x.cls===cls&&x.trail===trail&&(state.n16?.abilities||[]).some(a=>a.id===x.id&&a.d20xParaTemp));};
const t4OldCond=d20xConditionSet;
d20xConditionSet=function(){const s=t4OldCond.apply(this,arguments),p=t3Profile();if(t4Is('Combatente','Conhecimento',4)){s.delete('Cego');if(!(state.d20xConditions||[]).some(x=>['Lento','Enredado','Exausto'].includes(x.name)))s.delete('Lento');if(!(state.d20xConditions||[]).some(x=>['Desprevenido','Agarrado','Atordoado','Surpreendido','Indefeso','Inconsciente','Paralisado','Morrendo'].includes(x.name)))s.delete('Desprevenido');}
 if(p?.stage===4&&p.cls==='Ocultista'&&s.has('Enlouquecendo')&&!p.choice.t4ConfusionResolved)s.add('Confuso');return s;};
const t4OldControls={...tfControls};
const t4Formula=/^\d{1,2}d\d{1,3}(?:[+-]\d{1,3})?$/i;
function t4TransferInfo(t){const ritual=(state.rituals||[]).find(x=>String(x.id)===String(t.ritualId))||(window.NEX_RITUAL_CATALOG?.()||[]).find(x=>x.name===t.name);if(!ritual)return null;const key=[norm(ritual.name),norm(ritual.element),Number(ritual.circle)||1].join('|'),preset=window.NEX_RITUAL_EFFECTS?.[key]||{},type=preset.type||ritual.ritualType||'Buff',d=String(preset.versions?.Normal||preset.damageDice||ritual.ritualDice||''),h=String(preset.healVersions?.Normal||preset.healDice||(type==='Cura'?ritual.ritualDice:'' )||'');if(type==='Cura'&&ritual.name==='Cicatrização')return {type,heal:'3d8+3',ritual};return {type,damage:t4Formula.test(d)?d:'',heal:t4Formula.test(h)?h:'',half:!!preset.healFromDamage,ritual};}
const t4TransferRows=()=> (state.ritualToolkit?.conduitTransfers||[]).filter(x=>tfAllies().some(a=>a.name===x.target)&&t4TransferInfo(x));
const t4CopyChoices=[['heal','Paramédico'],['attack','Ataque Especial'],['movement','Estrategista'],['extra','Ataque Extra'],['breach','Brecha na Guarda'],['surge','Surto de Adrenalina'],['confidence','Inspirar Confiança']];
const t4Powers=()=> (window.NEX_B50_CLASS_CATALOG?.()||[]).filter(x=>x.cat==='Ocultista'&&x.name&&!nexHasSheetPower(x.name)&&!['Transcender','Treinamento em Perícia','Tatuagem Ritualística'].includes(x.name));
const t4Confirm=txt=>'<label><input type="checkbox" data-tf-field="confirm"> '+safe(txt)+'</label>';
Object.assign(tfStages,{'Multifacetado':['Combatente','Agente Secreto',99],'Tornamo-nos Um':['Ocultista','Possuído',99]});
tfControls['Multifacetado']=()=>{const st=tfS().b100Multi;if(st)return tfNote('Trilha ativa: '+st.cls+' · '+st.trail+' (10%, 40%, 65%)');return tfSelect('trail','Trilha temporária',Object.entries(N19_TRAIL_ABILITIES).filter(([cls])=>['Combatente','Especialista'].includes(cls)).flatMap(([cls,ts])=>Object.keys(ts).filter(t=>t!=='Agente Secreto'&&!nexIsCustomTrail(cls,t)).map(t=>[cls+'|'+t,cls+' · '+t])).filter(([k])=>!(tfM().b100MultiUsed||[]).includes(k)))+tfBtn('t4Multi','Ativar · 5 SAN',Number(state.sanCurrent)<5)+tfBtn('t4MultiMission','Encerrar missão e recuperar SAN');};
tfControls['Ser Assustador']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Assustador']();if(p.element==='Morte')h+=t4Confirm('Crítico ou inimigo reduzido a 0 PV confirmado')+tfBtn('t4MortePE','Recuperar 2 PE');if(p.element==='Energia')h+=tfSelect('sourceSize','Porte da fonte sobrenatural',[['1','Pequena · 1d4'],['2','Média · 2d4'],['4','Grande · 4d4']])+'<label>Identificação da fonte <input data-tf-field="source" maxlength="80"></label>'+t4Confirm('Contato e consumo da fonte confirmados')+tfBtn('t4Source','Absorver fonte · movimento');return h;};
tfControls['Ser Aterrorizante']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Aterrorizante']();if(p.element==='Morte')h+=tfNote('Imunidade a Morte.')+tfInput('incoming','Dano recebido após demais reduções',0,999,0)+tfSelect('damageType','Tipo de dano',[['Morte','Morte'],['Fogo','Fogo'],['Energia','Energia'],['other','Outro']])+tfBtn('t4Incoming','Resolver dano e imunidade');if(p.element==='Conhecimento')h+=tfNote('Percepção às cegas: penalidades de Cego removidas.');if(p.element==='Energia')h+=tfNote('Flutuação 1,5 m; deslocamento 12 m; proteção e paralisia física não se aplicam.');return h;};
tfControls['Ser Testado']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Testado']();if(p.element==='Sangue')h+=tfNote('Ataques: +'+(1+t3Reduction(p))+'d'+(p.stage>=3?8:6)+' de Sangue'+(p.stage>=3?' e +1d8 corpo a corpo':'')+'; RD '+(2+2*t3Reduction(p))+'.');if(p.element==='Energia')h+=tfNote('Ataques: +'+(1+t3Reduction(p))+'d4 ao resultado; Defesa +'+(2+2*t3Reduction(p))+'.');if(p.element==='Morte')h+=tfNote('Morrendo: quatro inícios de turno.');return h;};
tfControls['Ser Expurgado']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Expurgado']();if(p.element==='Morte')h+=tfBtn('t4Vision','Visão do passado · 3 PE');if(p.element==='Conhecimento')h+=tfBtn('t4Detect','Detecção de Ameaças · 3 PE',!!tfS().t4Detect)+tfSelect('ally','Alvo de Mergulho Mental',tfTargets())+t4Confirm('Contato ou acerto contra alvo resistente confirmado')+tfBtn('t4Mind','Mergulho Mental · 3 PE',!!tfS().t4Mind)+(tfS().t4Mind?tfBtn('t4MindEnd','Encerrar contato')+tfNote('Mergulho Mental · '+tfS().t4Mind.left+' rodadas restantes'):'');if(p.element==='Energia')h+=(!tfS().b150SpecialistIntangible?tfBtn('t4Intangible','Intangibilidade · 2 PE'):tfNote('Intangibilidade ativa nesta cena')+tfBtn('t4Solid','Encerrar intangibilidade'))+(p.choice.t3Attached?tfNote('Item acoplado: '+(find(p.choice.t3Attached)?.name||'removido'))+tfBtn('t4Detach','Desacoplar no interlúdio'):'');return h;};
tfControls['Ser Apavorante']=()=>{const p=t3Profile();return p?.active?t4OldControls['Ser Apavorante']()+(p.element==='Sangue'?tfBtn('t4Maneuver','Manobra · Luta +5'):''):'';};
tfControls['Truque de Mestre']=()=>tfSelect('ally','Aliado que usou a habilidade',tfTargets())+tfSelect('copy','Habilidade copiada',t4CopyChoices)+tfSelect('patient','Destinatário',[['self','Você'],...tfTargets()])+tfInput('cost','Custo original',0,20,2)+tfInput('amount','Dados de cura / bônus de ataque',1,20,2)+t4Confirm('O aliado utilizou esta habilidade na cena')+tfBtn('t3Copy','Reproduzir efeito · custo +5 PE');
tfControls['Canalizar o Medo']=()=>{const rows=t4TransferRows();return rows.length?tfSelect('transfer','Ritual transferido',rows.map(x=>[x.id,x.name+' → '+x.target]))+tfSelect('ally','Alvo do ritual',tfTargets())+tfSelect('resistance','Resolução confirmada',[['full','Efeito integral'],['half','Metade (resistiu)'],['none','Anulado (resistiu)']])+tfInput('rd','RD do alvo (dano)',0,999,0)+t4Confirm('Destinatário conjurou a versão normal')+tfBtn('t4Conduit','Resolver efeito e liberar PE máximos'):'';};
tfControls['Tornamo-nos Um']=()=>tfR().poss99Energia?tfNote('Teletransporte em alcance médio disponível no registro de ações. Confirme o destino livre na mesa.'):''; 
tfControls['Ser Perfurado']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Perfurado']();if(nexHasDirectPower('Tatuagem Ritualística')&&!p.choice.t4Replacement)h+=tfSelect('power','Poder de Ocultista substituto',t4Powers().map(x=>[x.key,x.name]))+t4Confirm('Requisitos do poder escolhido conferidos')+tfBtn('t4Tatuagem','Conceder poder substituto');else if(p.choice.t4Replacement)h+=tfNote('Poder substituto: '+p.choice.t4Replacement);return h;};
tfControls['Ser Rasgado']=()=>{const p=t3Profile();if(!p?.active)return '';let h=t4OldControls['Ser Rasgado']();if(p.element==='Conhecimento')h+=t4Confirm('Ritual sobre si recém-conjurado')+tfBtn('t4Hidden','Ativar percepção paranormal · 2 PE',!!tfS().t4Hidden)+(tfS().t4Hidden?tfNote('Percepção de seres e objetos ocultos ativa pela cena.'):'');return h;};
tfControls['Ser Mutilado']=()=>{const p=t3Profile();return p?.active?t4OldControls['Ser Mutilado']()+(d20xConditionSet().has('Enlouquecendo')?t4Confirm('Transformação definitiva confirmada pelo mestre')+tfBtn('t4Permanent','Registrar transformação definitiva',!!p.choice.t4Permanent):'')+(p.choice.t4Permanent?tfNote('Transformação definitiva registrada.'):''):'';};
const t4OldComplement=tfComplement;
tfComplement=function(key,name,box,v,f,a,s,r){const p=t3Profile(),c=t3Choice();let msg='';
 switch(key){
 case 't4Multi':{const [cls,trail]=String(v('trail')).split('|');if(s.b100Multi||!['Combatente','Especialista'].includes(cls)||trail==='Agente Secreto'||!N19_TRAIL_ABILITIES[cls]?.[trail]||nexIsCustomTrail(cls,trail)||Number(state.sanCurrent)<5||(tfM().b100MultiUsed||[]).includes(v('trail')))return false;state.sanCurrent-=5;s.b100Multi={cls,trail};(tfM().b100MultiUsed??=[]).push(v('trail'));tfM().b100MultiSAN=Number(tfM().b100MultiSAN||0)+5;msg='Trilha emprestada: '+trail;break;}
 case 't4MultiMission':if(!Number(tfM().b100MultiSAN||0)&&!s.b100Multi)return false;{const lost=Number(tfM().b100MultiSAN||0);delete tfM().b100MultiSAN;delete tfM().b100MultiUsed;delete s.b100Multi;delete s.t3Avatar;state.sanCurrent=Math.min(maxValues().san,Number(state.sanCurrent)+lost);msg='Missão encerrada · SAN recuperada: '+lost;break;}
 case 't4MortePE':if(!t4Is('Combatente','Morte',3)||!f('confirm')?.checked)return false;state.peCurrent=Math.min(maxValues().pe,Number(state.peCurrent)+2);msg='Recuperou até 2 PE';break;
 case 't4Source':{const src=norm(v('source')).trim();if(!t4Is('Combatente','Energia',3)||!src||!['1','2','4'].includes(v('sourceSize'))||!f('confirm')?.checked||(tfM().t4Sources||[]).includes(src))return false;const roll=weaponDice(v('sourceSize')+'d4');(tfM().t4Sources??=[]).push(src);state.peCurrent=Math.min(maxValues().pe,Number(state.peCurrent)+roll.total);logResult(name,roll.expression,roll.detail,roll.total);msg='Fonte consumida · recuperação de PE';break;}
 case 't4Incoming':{if(!t4Is('Combatente','Morte',4)||!tfInt(v('incoming'),0,999)||!['Morte','Fogo','Energia','other'].includes(v('damageType')))return false;const amount=v('damageType')==='Morte'?0:Number(v('incoming'));if(amount)window.NEX_TEMP_RESOURCE_CHANGE?.('pv',-amount);if(Number(state.pvCurrent)===0&&amount){if(['Fogo','Energia'].includes(v('damageType')))delete c.t3ReturnPending;else c.t3ReturnPending=true;}msg=amount?'Dano aplicado: '+amount:'Imunidade a Morte · 0 PV perdido';break;}
 case 't4Vision':if(!t4Is('Especialista','Morte',3)||!tfPay(3))return false;s.t4Vision={left:10};msg='Visão do passado · 1 minuto (10 rodadas)';break;
 case 't4Detect':if(!t4Is('Especialista','Conhecimento',3)||s.t4Detect||!tfPay(3))return false;s.t4Detect=true;msg='Detecção de Ameaças discente · até o fim da cena';break;
 case 't4Mind':if(!t4Is('Especialista','Conhecimento',3)||!a||s.t4Mind||!f('confirm')?.checked||!tfPay(3))return false;s.t4Mind={id:a.id,left:3};msg='Mergulho Mental em '+a.name+' · 3 rodadas';break;
 case 't4MindEnd':if(!s.t4Mind)return false;delete s.t4Mind;msg='Contato encerrado';break;
 case 't4Intangible':if(!t4Is('Especialista','Energia',3)||s.b150SpecialistIntangible||!tfPay(2))return false;s.b150SpecialistIntangible=true;msg='Intangibilidade ativa';break;
 case 't4Solid':if(!s.b150SpecialistIntangible)return false;delete s.b150SpecialistIntangible;msg='Intangibilidade encerrada';break;
 case 't4Detach':if(!c.t3Attached)return false;delete c.t3Attached;tfInterludeAction(name+' · Desacoplar equipamento');msg='Equipamento desacoplado';break;
 case 't4Maneuver':if(!t4Is('Especialista','Sangue',4))return false;cfTest(name+' · Manobra','Luta','for',5);return true;
 case 't3Copy':{const k=v('copy');if(['heal','attack','movement'].includes(k))return t4OldComplement.apply(this,arguments);const patient=v('patient'),target=tfAlly(patient),price={extra:2,breach:2,surge:5,confidence:2}[k];if(!price||!a||!f('confirm')?.checked||(!target&&patient!=='self')||Number(v('cost'))!==price||r.t4Copy?.includes(k)||k==='confidence'&&(!target||!tfLastAlly.get(target))||!tfPay(price+5))return false;(r.t4Copy??=[]).push(k);if(k==='confidence'){const last=tfLastAlly.get(target);tfRollAlly(target,last.skill,last.bonus);}else tfAddAction(name,patient,k==='surge'?'Padrão ou movimento':'Ataque');msg='Reproduzido '+t4CopyChoices.find(x=>x[0]===k)?.[1];break;}
 case 't4Conduit':{const rows=state.ritualToolkit?.conduitTransfers||[],idx=rows.findIndex(x=>x.id===v('transfer')&&t4TransferRows().includes(x)),t=rows[idx],o=t&&t4TransferInfo(t);if(!o||!a||!f('confirm')?.checked||!['full','half','none'].includes(v('resistance'))||!tfInt(v('rd'),0,999))return false;const damage=['Dano','Dano + Cura'].includes(o.type)&&o.damage?weaponDice(o.damage):null,heal=['Cura','Dano + Cura'].includes(o.type)&&o.heal?weaponDice(o.heal):null;if(!damage&&!heal){toast('Este ritual exige resolução específica. Use o registro de conjuração após resolver o efeito.');return false;}let dealt=0;if(damage){dealt=Math.max(0,(v('resistance')==='none'?0:v('resistance')==='half'?Math.floor(damage.total/2):damage.total)-Number(v('rd')));a.pv=Math.max(0,Number(a.pv)-dealt);logResult(t.name,damage.expression,damage.detail,dealt);}if(heal&&!o.half){const patient=o.type==='Dano + Cura'?tfAllies().find(x=>x.name===t.target):a;if(patient)patient.pv=Math.min(Number(patient.maxPv),Number(patient.pv)+heal.total);logResult(t.name,heal.expression,heal.detail,heal.total);}if(o.half&&dealt){const caster=tfAllies().find(x=>x.name===t.target);if(caster)caster.pv=Math.min(Number(caster.maxPv),Number(caster.pv)+Math.floor(dealt/2));}rows.splice(idx,1);msg='Carga consumida · '+t.cost+' PE máximos restaurados';break;}
 case 't4Tatuagem':{const power=t4Powers().find(x=>x.key===v('power'));if(!p?.active||p.cls!=='Ocultista'||p.stage<2||!nexHasDirectPower('Tatuagem Ritualística')||c.t4Replacement||!power||!f('confirm')?.checked)return false;state.n16??={};(state.n16.abilities??=[]).push({id:'t4-'+Date.now(),name:power.name,description:power.detail,source:power.source,catalogKey:power.key,t4Granted:true});c.t4Replacement=power.name;msg='Poder concedido: '+power.name;break;}
 case 't4Hidden':if(!t4Is('Ocultista','Conhecimento',3)||s.t4Hidden||!f('confirm')?.checked||!tfPay(2))return false;s.t4Hidden=true;msg='Percepção paranormal pela cena';break;
 case 't4Permanent':if(!p||p.cls!=='Ocultista'||p.stage!==4||!d20xConditionSet().has('Enlouquecendo')||!f('confirm')?.checked||c.t4Permanent)return false;c.t4Permanent=true;msg='Transformação definitiva confirmada';break;
 default:return t4OldComplement.apply(this,arguments);
 }
 logResult(name,'Efeito de trilha',msg,1);return true;
};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const p=t3Profile(),owner=state;
 const round=b.matches('[data-nex-auto-new-round],[data-nex-auto-resource=novaRodada]'),condition=b.matches('[data-d20x-condition=turn]'),scene=b.matches('[data-nex-auto-new-scene],[data-nex-auto-resource=novaCena]');
 if((round||condition||scene)&&p?.active)queueMicrotask(()=>{if(owner!==state)return;let changed=false;if(scene)changed=t4TempScene();if((round||condition)&&(t4Is('Combatente','Morte',2)||t4Is('Especialista','Morte',2)))changed=t4StartDying(round)||changed;if(round){for(const key of ['t4Vision','t4Mind'])if(tfS()[key]){if(--tfS()[key].left<=0)delete tfS()[key];changed=true;}}if(condition&&p.cls==='Ocultista'&&p.stage===4&&state.d20xConditionTurn?.confusion===6){p.choice.t4ConfusionResolved=true;changed=true;}if(changed)tfFinish();});
 if(b.dataset.d20xCondition==='add'&&p?.cls==='Ocultista'&&p.stage===4)queueMicrotask(()=>{if(owner===state&&(state.d20xConditions||[]).some(x=>x.name==='Enlouquecendo')){delete p.choice.t4ConfusionResolved;tfFinish();}});
 if(b.dataset.possAction==='Energia'&&tfHas('Ocultista','Possuído',99)){const old=tfR().poss99Energia;queueMicrotask(()=>{if(owner===state&&!old&&tfR().poss99Energia){tfAddAction('Tornamo-nos Um','self','Teletransporte · alcance médio');tfFinish();}});}
},true);
function t4RefensAttack(natural,damage){if(natural===1||!tfHas('Combatente','Incursor',65)||!d20xConditionSet().has('Agarrando')||!tfAllies().length)return;const owner=state;queueMicrotask(()=>{if(owner!==state||weaponRollPanel.hidden)return;const box=document.createElement('div');box.className='nex-auto-effect';box.innerHTML=tfSelect('target','Alvo pretendido atingido',tfTargets())+tfInput('rd','RD do alvo',0,999,0)+'<button class="btn sm" type="button">Aplicar dano sem chance de alvo incorreto</button>';const select=box.querySelector('select');if(tfR().t3RefensAim)select.value=tfR().t3RefensAim;box.querySelector('button').addEventListener('click',event=>{event.stopPropagation();const target=tfAlly(select.value),rd=box.querySelector('[data-tf-field=rd]').value;if(owner!==state||!target||!tfInt(rd,0,999))return;const amount=Math.max(0,damage-Number(rd));target.pv=Math.max(0,Number(target.pv)-amount);box.remove();logResult('Proteger Reféns','Alvo correto',target.name,amount);tfFinish();});weaponRollPanel.append(box);});}

// Resoluções da quinta revisão de trilhas.
const t5PriorControls={...tfControls};
const t5PriorComplement=tfComplement;
const t5PriorTrail=nexTrailIs;
function t5Incoming(a=state){return (a.nexAutoInterludeUses?.t5Incoming||[]).filter(g=>g&&g.id&&g.name);}
nexTrailIs=function(cls,trail,nex){return t5PriorTrail.apply(this,arguments)||(Number(nex)===10&&t5Incoming().some(g=>g.kind==='trail'&&g.cls===cls&&g.trail===trail));};
function t5Expire(){if(!state.n16?.abilities)return;const ids=new Set(t5Incoming().map(g=>g.id));state.n16.abilities=state.n16.abilities.filter(a=>!a.t5ParaIncoming||ids.has(a.id));}
const t5RenderStats=renderStats;
renderStats=function(){t5Expire();return t5RenderStats.apply(this,arguments);};
function t5Roster(){const bridge=window.NEX_AUTO_BRIDGE;try{if(!bridge?.ready?.()||!window.NEX_ACCOUNT_USER||window.NEX_SHARED_PREVIEW_RENDERING||window.NEX_CAMPAIGN_EDIT_SESSION)return [];const allowed=new Set((bridge.combatantRecipients?.()||[]).map(x=>x.id));return bridge.read().agents.filter(x=>allowed.has(x.id));}catch{return [];}}
function t5Catalog(cls){return [...(window.NEX_B50_CLASS_CATALOG?.()||[]).filter(x=>x.general||x.cat===cls).map(x=>({key:x.key,name:x.name,detail:x.detail,source:x.source,kind:'power'})),...Object.entries(N19_TRAIL_ABILITIES[cls]||{}).filter(([t,a])=>!nexIsCustomTrail(cls,t)&&a[0]?.[0]).map(([t,a])=>({key:'trail:'+cls+':'+t+':'+a[0][0],name:a[0][0],detail:a[0][1],source:'Trilha: '+t+' · NEX 10% (Reprogramação Mental)',kind:'trail',cls,trail:t}))].filter(x=>x.key&&x.name&&!['Transcender','Treinamento em Perícia','Reprogramação Mental'].includes(x.name));}
function t5GrantOther(id,key){const target=t5Roster().find(x=>x.id===id),sourceId=localStorage.getItem('nex_menu_current_v13'),bridge=window.NEX_AUTO_BRIDGE;if(!target||!sourceId)return false;const source=bridge.read().agents.find(x=>x.id===sourceId),d=target.data,p=t5Catalog(d.class).find(x=>x.key===key);if(!source||!p||(t5Incoming(d).length>0)||(p.kind==='trail'&&p.trail===d.trailByClass?.[d.class])||(d.n16?.abilities||[]).some(x=>x.name===p.name)||(d.powers||[]).some(x=>x.name===p.name))return false;
 if(!tfPay(5))return false;const grant={id:'t5-para-'+crypto.randomUUID(),name:p.name,kind:p.kind,cls:p.cls,trail:p.trail};d.nexAutoInterludeUses??={};(d.nexAutoInterludeUses.t5Incoming??=[]).push(grant);d.n16??={};(d.n16.abilities??=[]).push({id:grant.id,name:p.name,description:p.detail,source:p.source,catalogKey:p.key,t5ParaIncoming:true});d.d20xInterlude??={quality:'1',actions:[]};(d.d20xInterlude.actions??=[]).push({kind:'other',label:'Reprogramação Mental · '+p.name});tfInterludeAction('Reprogramação Mental · '+d.name+' · '+p.name);logResult('Reprogramação Mental','5 PE',d.name+' · '+p.name,1);
 const now=new Date().toISOString(),current={...source,updatedAt:now,data:JSON.parse(JSON.stringify(state))};target.updatedAt=now;try{bridge.apply([current,target].map(item=>({id:'agent-'+item.id,entry:{payload:{item}}})));return true;}catch(e){toast('Não foi possível gravar nas duas fichas. Confira os recursos antes de repetir.');return false;}}
tfControls['Reprogramação Mental']=()=>{const roster=t5Roster();return t5PriorControls['Reprogramação Mental']()+(roster.length?tfSelect('sheet','Ficha voluntária da sua conta',roster.map(a=>[a.id,a.data.name||'Personagem']))+tfSelect('sheetPower','Poder ou habilidade',Array.from(new Map(roster.flatMap(a=>t5Catalog(a.data.class)).map(p=>[p.key,[p.key,p.name+(p.trail?' · '+p.trail:'')]])).values()))+t4Confirm('Voluntário, requisitos e ações de interlúdio confirmados').replace('data-tf-field="confirm"','data-tf-field="sheetConfirm"')+tfBtn('t5GrantOther','Conceder à ficha · 5 PE'):'');};
// Mantém a transformação permanente mesmo em dia sem manifestação e não soma benefícios de proteção incompatível.
function t5ArmorForbidden(i){return t4Is('Combatente','Energia',4)&&i?.category==='Proteção';}
const t5PriorRes=nexOfficialResistances;
nexOfficialResistances=function(){const out=t5PriorRes.apply(this,arguments);const forbidden=new Set((state.items||[]).filter(t5ArmorForbidden).map(x=>x.name));return out.filter(x=>!forbidden.has(x.source));};
window.NEX_OFFICIAL_RESISTANCES=nexOfficialResistances;
tfControls['Ser Aterrorizante']=()=>t5PriorControls['Ser Aterrorizante']()+(t4Is('Combatente','Energia',4)?tfNote('Proteções incompatíveis não concedem seus benefícios.')+tfBtn('t5Unequip','Desequipar proteções incompatíveis'):'');
// Visão, contato e item de uma mão acompanhados pela cena.
function t5Held(i){if(!i?.equipped||i.category!=='Arma')return false;const d=detail(i);return /uma mão|1 mão|1 mao|^leve$/i.test(String(d.wield||''));}
tfControls['Ser Expurgado']=()=>{const p=t3Profile(),base=t5PriorControls['Ser Expurgado']();if(!p?.active)return base;let h=base;if(p.element==='Morte'&&tfS().t4Vision)h+=tfNote('Visão do passado · '+tfS().t4Vision.left+' rodadas restantes')+tfBtn('t5VisionEnd','Encerrar visão');if(p.element==='Conhecimento'&&tfS().t4Mind)h+=tfNote('Contato com '+(tfAlly(tfS().t4Mind.id)?.name||'alvo')+' · resultados fornecidos pelo mestre.');if(p.element==='Energia')h+=tfNote('Item acoplado não ocupa uma mão durante o efeito; a ficha não simula todas as mãos livres.')+(p.choice.t3Attached?tfBtn('t5AttachedRoll','Usar item acoplado'): '');return h;};
const t5CopyOptions=[['hard','Duro de Matar'],['motivation','Discurso Motivador'],['rescue','Resgate']];
tfControls['Truque de Mestre']=()=>t5PriorControls['Truque de Mestre']().replace('</select></label><label>Destinatário',t5CopyOptions.map(x=>tfOpt(...x)).join('')+'</select></label><label>Destinatário').replace('type="number" min="1" max="20"','type="number" min="1" max="999"').replace('O aliado utilizou esta habilidade na cena','O aliado utilizou esta habilidade na cena; os requisitos do efeito copiado foram confirmados')+tfNote('Para Duro de Matar, informe o dano não paranormal recebido no campo de dados/bônus; para Discurso Motivador, selecione o aliado. Resgate exige cura ou remoção de condição confirmada.');
// Resolução de alguns buffs comuns de Canalizar o Medo com efeito real na ficha local.
const t5ConduitBuffs={'armadura de sangue':{kind:'defense',value:5}};
tfControls['Canalizar o Medo']=()=>t5PriorControls['Canalizar o Medo']();
tfControls['Ser Mutilado']=()=>{const p=t3Profile();return t5PriorControls['Ser Mutilado']()+(p?.stage===4&&p.cls==='Ocultista'&&p.choice.t4Permanent?tfNote('Transformação definitiva: personagem sob controle do mestre. Ações comuns ficam bloqueadas até decisão da mesa.'):'');};
const t5PriorBlock=d20xConditionActionBlocked;
d20xConditionActionBlocked=function(){const p=t3Profile();return p?.cls==='Ocultista'&&p.stage===4&&p.choice.t4Permanent?'Transformação definitiva':t5PriorBlock.apply(this,arguments);};
tfComplement=function(key,name,box,v,f,a,s,r){const p=t3Profile(),c=t3Choice();let msg='';
 if(key==='t5GrantOther')return !!f('sheetConfirm')?.checked&&t5GrantOther(v('sheet'),v('sheetPower'));
 if(key==='t5Unequip'){if(!t4Is('Combatente','Energia',4))return false;for(const i of state.items||[])if(t5ArmorForbidden(i))i.equipped=false;renderInventory();msg='Proteções incompatíveis desequipadas';}
 else if(key==='t5VisionEnd'){if(!s.t4Vision)return false;delete s.t4Vision;msg='Visão encerrada';}
 else if(key==='t4Vision'&&s.t4Vision)return false;
 else if(key==='t5AttachedRoll'){const i=find(c.t3Attached);if(!t4Is('Especialista','Energia',3)||!i||!t5Held(i))return false;const b=document.querySelector('[data-nex-weapon-roll="'+CSS.escape(String(i.id))+'"]');if(!b)return toast('Use o item acoplado na aba Inventário.'),false;b.click();return true;}
 else if(key==='t3Attach'){const i=find(v('item'));if(!t4Is('Especialista','Energia',3)||!t5Held(i)||c.t3Attached)return false;c.t3Attached=i.id;tfInterludeAction(name+' · Acoplar '+i.name);msg='Item acoplado: '+i.name;}
 else if(key==='t3Copy'&&t5CopyOptions.some(x=>x[0]===v('copy'))){const k=v('copy'),target=tfAlly(v('patient'));if(!a||!f('confirm')?.checked)return false;
 if(k==='hard'){const n=Number(v('amount'));if(!tfInt(v('amount'),1,999)||v('patient')!=='self'||Number(v('cost'))!==2||!tfPay(7))return false;window.NEX_TEMP_RESOURCE_CHANGE('pv',-Math.floor(n/2));msg='Duro de Matar · dano reduzido de '+n+' para '+Math.floor(n/2);}
 if(k==='motivation'){if(!target||Number(v('cost'))!==4||s.t5Motivated||!tfPay(9))return false;s.t5Motivated=true;cfSendEffect({actor:target},name+' · Discurso Motivador','dice',1);msg='Discurso Motivador · +1d20 ao aliado';}
 if(k==='rescue'){if(!target||Number(v('cost'))!==0||r.t5Rescue||!tfPay(5))return false;r.t5Rescue=true;cfSendEffect({actor:target},name+' · Resgate','defense',5,{period:'round'});cfSendEffect({actor:state},name+' · Resgate','defense',5,{period:'round'});msg='Resgate · +5 Defesa para ambos';}}
 else if(key==='t4Conduit'){const rows=state.ritualToolkit?.conduitTransfers||[],idx=rows.findIndex(x=>x.id===v('transfer')&&t4TransferRows().includes(x)),t=rows[idx],buff=t5ConduitBuffs[norm(t?.name)];if(!buff)return t5PriorComplement.apply(this,arguments);if(!a||!f('confirm')?.checked||v('resistance')!=='full')return false;const label='Canalizar o Medo · '+t.name;cfSendEffect({actor:a},label,buff.kind,buff.value,{period:'scene'});rows.splice(idx,1);msg=t.name+' aplicado · '+t.cost+' PE máximos restaurados';}
 else return t5PriorComplement.apply(this,arguments);
 logResult(name,'Efeito de trilha',msg,1);return true;
};

let tfQueued=false;const tfSchedule=()=>{if(tfQueued)return;tfQueued=true;queueMicrotask(()=>{tfQueued=false;tfRender();});};
if(fighterList)new MutationObserver(tfSchedule).observe(fighterList,{childList:true,subtree:true});
tfSchedule();

})();

// Resistências derivadas da ficha. Nunca gravar efeitos temporários nas linhas manuais.
(()=>{
 function install(){
  const panel=document.getElementById('nexDefAutoResLabels'),base=window.NEX_OFFICIAL_RESISTANCES;
  if(!panel||typeof base!=='function'||panel.dataset.rdReady)return;
  panel.dataset.rdReady='1';
  const norm=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  window.NEX_OFFICIAL_RESISTANCES=function(...args){
   const rows=[...base.apply(this,args)];
   const add=(source,bonus,...types)=>{for(const kind of types)rows.push({source,bonus,kind});};
   const equipped=(state.items||[]).filter(i=>!(nexB150Profile()?.active&&nexB150Profile()?.cls==='Combatente'&&nexB150Profile()?.stage===4&&nexB150Profile()?.element==='Energia'&&i?.category==='Proteção')&&i?.equipped&&Number(i.quantity??1)>0&&(!i.tfBroken||(nexTrailIs('Especialista','Técnico',40)&&state.nexAutoSceneUses?.b100Repair?.includes(String(i.id)))));
   const armor=equipped.filter(i=>i.category==='Proteção'&&!norm(i.name).includes('escudo'));
   const active=armor.find(i=>String(i.id)===String(state.nexDefenseSelect?.inventoryArmorId))||armor[0];
   for(const i of equipped){
    if(armor.includes(i)&&i!==active)continue;
    const info={...i,...i.nexInfo,category:i.category};
    const calc=window.NEX_ITEM_MODS?.calculate?.(info);
    const name=norm(i.name);
    if(i.category==='Proteção'&&!i.homebrew&&!info.homebrew){
     if(name==='escudo balistico led')add(i.name,10,'Balístico');
     if(name==='armadura de guevara'){
      add(i.name,5,'Balístico','Impacto','Perfuração');
      add(i.name,10,'Sangue');
     }else if(i===active&&calc?.modifiers.includes('blindada')){
      add('Proteção pesada · Blindada',5,'Balístico','Corte','Impacto','Perfuração');
     }
    }
    for(const c of calc?.curses||[]){
     const kind={escudo_mental:'Mental',profetica:'Conhecimento'}[c.id];
     if(kind&&!rows.some(r=>r.source==='Marcador · '+c.name))add(c.name+' · '+i.name,10,kind);
    }
   }
   for(const a of state.ritualToolkit?.active||[]){
    if(norm(a.name)==='protecao contra rituais'&&a.element==='Medo'&&!a.homebrew)
     add('Ritual · '+a.name,5,'Paranormal');
   }
   return rows;
  };
  const style=document.createElement('style');
  style.textContent=`
   #sheetScreen .n193-defense-line:has(#nexDefAutoResLabels[data-rd-ready]) #d20xInquebravelRD{display:none!important}
   #sheetScreen #nexDefAutoResLabels[data-rd-ready]:not([hidden]){display:grid!important;grid-template-columns:minmax(0,1fr);gap:5px;width:100%;max-width:100%}
   #sheetScreen #nexDefAutoResLabels[data-rd-ready][hidden]{display:none!important}
   #sheetScreen #nexDefAutoResLabels .rd-entry{display:grid;grid-template-columns:56px minmax(0,1fr);align-items:center;gap:10px;padding:7px 9px;border:1px solid #433036;border-left:3px solid #a92837;border-radius:4px;background:#1c181b;text-align:left;line-height:1.35;overflow-wrap:anywhere}
   #sheetScreen #nexDefAutoResLabels .rd-entry b{color:#fff;font-size:13px;border-right:1px solid #59454b}
   #sheetScreen #nexDefAutoResLabels .rd-entry strong{display:block;color:#f7f4f5;font-size:12px}
   #sheetScreen #nexDefAutoResLabels .rd-entry small{display:block;color:#c9b9bf;font-size:11px;margin-top:2px}
  `;
  document.head.append(style);
  function group(){
   const rows=JSON.parse(panel.dataset.resSignature||'[]');
   const blindada=rows.some(r=>r.source==='Proteção pesada · Blindada');
   const groups=new Map();
   for(const r of rows){
    let {kind,bonus,source}=r;
    if(blindada&&source==='Proteção pesada')continue;
    if(/^(Trilha: )?Inabalável$/.test(source)){
     source='Inabalável';kind='Mental e paranormal';
    }
    if(kind==='Outro')kind='Geral';
    if(source==='Itens equipados')source='Cinética · Equipamento';
    source=source.replace(/^(Poder|Trilha|Origem|Condição): /,'').replace(/ · RD geral$/,'');
    const key=JSON.stringify([source,bonus]);
    if(!groups.has(key))groups.set(key,{source,bonus,types:new Set()});
    groups.get(key).types.add(kind);
   }
   const frag=document.createDocumentFragment();
   for(const {source,bonus,types} of groups.values()){
    const row=document.createElement('div'),value=document.createElement('b'),body=document.createElement('div'),label=document.createElement('strong'),note=document.createElement('small');
    row.className='rd-entry';value.textContent='RD '+bonus;
    label.textContent=[...types].join(', ');note.textContent=source;
    body.append(label,note);row.append(value,body);frag.append(row);
   }
   panel.replaceChildren(frag);
  }
  new MutationObserver(group).observe(panel,{attributes:true,attributeFilter:['data-res-signature']});
  window.NEX_REFRESH_RESISTANCES?.();group();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

// Keep class choices with this character, outside the lists used by rolls and bonuses.
(function(){
 'use strict';
 const classes=['Combatente','Especialista','Ocultista'];
 function switchClass(event){
  const control=event.target;
  if(!control.matches?.('#class[data-field="class"],#ordemTestClass'))return;
  if(control.id==='ordemTestClass'&&(!state.d20xTestSheet||event.type!=='change'))return;
  const from=state.class,to=control.value;
  if(from===to||!classes.includes(from)||!classes.includes(to)||control.disabled)return;
  const catalog=window.NEX_B50_CLASS_CATALOG?.()||[];
  const records=new Map(catalog.map(x=>[x.key,x.cat]));
  const classNames=new Set(catalog.filter(x=>x.classPower).map(x=>x.name));
  for(const cls of classes){
   for(const [name] of N19_CLASS_ABILITIES[cls]||[])classNames.add(name);
   for(const stages of Object.values(N19_TRAIL_ABILITIES[cls]||{}))
    for(const [name] of stages)classNames.add(name);
  }
  function owner(p){
   const key=p.catalogKey||'',src=p.source||'';
   if(/^(general|origin|paranormal):/.test(key)||/^Origem:|^origin-cultista|^Poder Paranormal/.test(src))return;
   if(records.has(key))return records.get(key);
   const explicit=key.match(/^(?:power|trail):([^:]+):/)||src.match(/^(?:Poder de |Classe: |Poder Geral · |Trilha Homebrew · )(Combatente|Especialista|Ocultista)\b/);
   if(explicit)return explicit[1];
   if(classes.includes(p.className))return p.className;
   if(p.homebrew||key||/^Poder Geral/.test(src))return;
   if(src.startsWith('Trilha: '))return classes.find(c=>N19_TRAIL_ABILITIES[c]?.[src.slice(8).split(' · ')[0]]);
   const matches=catalog.filter(x=>x.name===p.name);
   if(matches.length&&matches.every(x=>x.classPower))return matches.find(x=>x.cat===from)?.cat||matches[0].cat;
  }
  const saved=state.d20xClassLoadouts??={};
  const slot=cls=>saved[cls]??={};
  const prev=slot(from),next=slot(to);
  function move(list,key){
   if(!Array.isArray(list))return;
   const keep=list.filter(p=>{
    const cls=owner(p);
    if(!classes.includes(cls)||cls===to)return true;
    (slot(cls)[key]??=[]).push(p);classNames.add(p.name);return false;
   });
   for(const p of next[key]||[])if(!keep.some(x=>p.id&&x.id===p.id||p.catalogKey&&x.catalogKey===p.catalogKey&&
    !(['Dominar Habilidade Ritualística','Recuperação Flagelante'].includes(p.name)&&p.id&&x.id)))keep.push(p);
   list.splice(0,list.length,...keep);
  }
  move(state.n16?.abilities,'abilities');move(state.powers,'powers');
  // Only the class minimum is attributable to the class. Keep origin and higher training.
  if(!state.d20xTestSheet){
   const required=cls=>cls==='Ocultista'?['Ocultismo','Vontade']:cls==='Combatente'?
    [state.wCombatAttack,state.wCombatDefense].filter(Boolean):[];
   const origin=new Set(state.originSkillGrants||nex12Orig()?.skills||[]);
   const other=new Set(Object.values(state.nexAutoTrainingApplied||{}).flat());
   const baseline=state.d20xClassSkillBaseline||{};
   for(const name of required(from)){
    const skill=state.skills?.[name];
    if(skill?.training===5&&!origin.has(name)&&!other.has(name))skill.training=baseline[name]||0;
   }
   state.d20xClassSkillBaseline={};
   for(const name of required(to)){
    const skill=state.skills?.[name];
    if(!skill)continue;
    state.d20xClassSkillBaseline[name]=Number(skill.training)||0;
    skill.training=Math.max(5,Number(skill.training)||0);
   }
  }
  if(from==='Especialista')window.D20X_CLEAR_OPPORTUNISTIC_CONTACT?.();
  const choices=state.nexAutoChoices??={};
  const keys='peritoSkill1 peritoSkill2 utilidadesItem contatos cfPressure flashbackOrigin specialAttack specialTier favoriteItem favoriteRitual ritualElement prestezaAttr cfAnalyzedTargets b100TrailGrants grimoireIds saberAmpliado possTrail possPP forcaSaberSkill hunterPrey droneProfile droneSkill sinestesiaAttrs b189RescueLoad'.split(' ');
  prev.choices={};
  for(const k of keys)if(Object.hasOwn(choices,k)){prev.choices[k]=choices[k];delete choices[k]}
  Object.assign(choices,next.choices||{});if(to==='Especialista'){delete choices.contatosAllyId;choices.contatos='';}
  if(from==='Ocultista'){
   if(state.graduado){prev.graduado=state.graduado;delete state.graduado}
   const shared=new Set([...Object.values(state.nexAutoLearnedPower||{}),choices.maculaRitual,choices.inventorRitual].filter(Boolean));
   prev.rituals=[];
   state.rituals=(state.rituals||[]).filter(r=>{
    if(r.gradGrant||r.conduitGranted||r.laminaGranted||r.intuGranted||r.flageloGranted)return false;
    if(state.d20xTestSheet||shared.has(r.catalogKey)||shared.has(r.id)||shared.has(r.name)||/^Origem:/.test(r.source||''))return true;
    prev.rituals.push(r);return false;
   });
  }
  if(to==='Ocultista'){
   if(next.graduado)state.graduado=next.graduado;
   for(const r of next.rituals||[])if(!state.rituals.some(x=>x.name===r.name&&x.element===r.element))state.rituals.push(r);
  }
  delete saved[to];
  const pending=state.nexAutoPending;
  if(pending&&(pending.kind==='attack'||classNames.has(pending.name)||['perito','ecletico','ataqueEspecial'].includes(pending.id))){
   refund(pending);
  }
  const active=new Set(('b100Aim b100Sneak b100Defensive b100Impact b100FavoriteOptions cfChain cfLastFirearm sentidoTatico cfInvestigation cfOccurredEvents cfScare folego b100Multi b189Prepared b189RescueDefense b50Sincronia b50SincroniaLeft b50SincroniaPaid b50PlanoAuto b50Sucesso b50Olhos b150AvatarTemp acelerarRitual barreiraDefense pressaoBonus pressao palavrasDevocao ocAllyDice ocGiven ocPrediction ocHidden ocMonster premonitorio predictionMode predictionAuto predictionRecord predictionReady predictionChosen tracado laminaMalditaItem laminaBuff droneCommand droneReading hunterPreyTarget ratoBiblioteca ratoRevisar metodo eloquencia medicoSalvacao esquivaTatica movimentoTatico incansavel nevoa nevoaDiscount paranoiaDefense paranoiaSkill paranoiaUsed saude sussurros').split(' '));
  for(const bag of [state.nexAutoRoundUses,state.nexAutoSceneUses]){
   for(const k of Object.keys(bag||{}))if(active.has(k)||classNames.has(k.replace(/^b\d+:/,'')))delete bag[k];
  }
  for(const k of ['nexTrailForcaExtra','nexTrailForcaPending','nexTrailLastMelee','nexAutoTaticaReserve'])delete state[k];
  const sheet=state;
  queueMicrotask(()=>{
   if(sheet!==state||state.class!==to)return;
   refreshAfterSwitch();
  });
 }
 function refreshAfterSwitch(){
   for(const i of state.items||[]){
    if(i.category==='Arma'&&i.equipped){
     const d=window.NEX_ITEM_EDITOR.weaponDetails(i);
     const check=window.NEX_WEAPON_PROFICIENCY?.({...d,section:'Armas'});
     const sniper=nexTrailIs('Especialista','Atirador de Elite',10)&&/longa/i.test(d.ammo||d.ammunition||'');
     if(check?.required&&!check.allowed&&!sniper)i.equipped=false;
    }
   }
   renderFields();nex12RenderRitualList();nex12UpdateTabVisibility();window.NEX_REFRESH_RESISTANCES?.();save();
 }
 // Only stash permanent selections. An active effect must end when its source leaves.
 const trailChoices={
  'Aniquilador':'favoriteItem','Caçador':'hunterPrey','Bibliotecário':'forcaSaberSkill',
  'Muambeiro':'laboratorioProgress laboratorioProf','Piloto de Drone':'droneProfile droneSkill',
  'Graduado':'grimoireIds saberAmpliado','Possuído':'possPP possTrail',
  'Lâmina Paranormal':'laminaLinkedRitual laminaCastRitual laminaCastMovement',
  'Maledictólogo':'maldicaoElemento','Médico de Campo':'b189RescueLoad'
 };
 const originChoices={
  'Operário':'workWeapon','Engenheiro':'engenheiroItem','Criminoso':'crimeItem',
  'Experimento':'experimentoSkill','Exorcizado':'exorcizadoElement','Colegial':'colegialNear',
  'Amigo dos Animais':'animalSkill animalLost','Jovem Místico':'starNumbers',
  'Treinado pela Hell Hunters':'b100Arsenal','Inventor Paranormal':'inventorRitual',
  'Ferido por Ritual':'maculaRitual maculaElement','Chef do Outro Lado':'chefMeals b100Chef',
  'Ufólogo':'teoriaBonus'
 };
 const effectKeys={
  'Aniquilador':'b100FavoriteOptions','Agente Secreto':'b100Multi','Caçador':'hunterPreyTarget estudarFraquezas',
  'Atirador de Elite':'b100Impact b100Aim','Infiltrador':'b100Sneak b189Prepared',
  'Negociador':'eloquencia','Médico de Campo':'b189RescueDefense medicoSalvacao',
  'Bibliotecário':'ratoBiblioteca ratoRevisar','Piloto de Drone':'droneReading droneCommand',
  'Lâmina Paranormal':'laminaBuff laminaMalditaItem','Conduíte':'acelerarRitual',
  'Influencer Paranormal':'registrarParanormal','Jovem Místico':'estrelas estrelasBonus',
  'Exorcizado':'restouContato','Mercenário':'posicaoCombate','Cobaia Sobrevivente':'forcasEnfrentar','Astronauta':'extremo'
 };
 function refund(pending){
  if(!pending.used&&pending.cost>0){
   const field=pending.resource==='san'?'sanCurrent':'peCurrent';
   state[field]=Number(state[field]||0)+Number(pending.cost);
  }
  state.nexAutoPending=null;
 }
 function originPowers(prev,next,names){
  const grants=state.powers.filter(x=>x.source==='origin-cultista');
  if(grants.length){
   prev.powers=grants;
   state.powers=state.powers.filter(x=>x.source!=='origin-cultista');
   for(const g of grants){
    names.add(g.name);
    const key=state.nexAutoLearnedPower?.[g.id];
    if(key){
     prev.known=state.rituals.filter(r=>r.catalogKey===key);
     state.rituals=state.rituals.filter(r=>r.catalogKey!==key);
    }
    if(!nexHasSheetPower(g.name)){
     const effects={'Arma de Sangue':'ppBlade','Ácido Corrosivo':'ppAcid','Sangue Vivo':'sangueVivo','Transmissão de Poder':'transmittedPower','Instrumento Elétrico de Combate':'ppDevice'};
     if(state.nexAutoSceneUses)delete state.nexAutoSceneUses[effects[g.name]];
    }
   }
  }
  for(const g of next.powers||[])if(!nexHasSheetPower(g.name))state.powers.push(g);
  for(const r of next.known||[])if(!state.rituals.some(x=>x.catalogKey===r.catalogKey))state.rituals.push(r);
 }
 function changePath(e){
  const el=e.target,origin=el.id==='origin';
  if(!origin&&(!['n19TrailSelect','trailSelect'].includes(el.id)||e.type!=='change'))return;
  const sheet=state,cls=state.class,from=(origin?state.origin:state.trailByClass?.[cls])||'',to=el.value;
  if(from===to||el.disabled)return;
  const saved=state.d20xPathChoices??={},prefix=origin?'origin:':'trail:'+cls+':';
  const prev={},next=saved[prefix+to]||{},choices=state.nexAutoChoices??={};
  const fields=origin?originChoices:trailChoices;
  prev.choices={};
  for(const k of (Object.hasOwn(fields,from)?fields[from]:'').split(' ')){
   if(k&&Object.hasOwn(choices,k)){prev.choices[k]=choices[k];delete choices[k]}
  }
  Object.assign(choices,next.choices||{});
  const names=new Set();
  if(origin){
   names.add(nex12Orig()?.ability);
   const required=cls==='Ocultista'?['Ocultismo','Vontade']:cls==='Combatente'?[state.wCombatAttack,state.wCombatDefense]:[];
   const other=Object.values(state.nexAutoTrainingApplied||{}).flat();
   for(const skill of state.originSkillGrants||[]){
    const row=state.skills[skill],base=state.originSkillBaseline?.[skill];
    if(row?.training===5&&base!=null&&!required.includes(skill)&&!other.includes(skill))row.training=Number(base)||0;
   }
   state.originSkillGrants=[];state.originSkillBaseline={};
   prev.skills=state.originSkillChoices||[];
   state.originSkillChoices=next.skills||[];
   if(from==='Cultista Arrependido'||to==='Cultista Arrependido')originPowers(prev,next,names);
  }else{
   for(const [name] of nexTrailAbilities(cls,from)||[])names.add(name);
   if(from==='Graduado'&&state.graduado){prev.grad=state.graduado;delete state.graduado}
   if(next.grad)state.graduado=next.grad;
   if(cls==='Ocultista'){
    const flag=({'Graduado':'gradGrant','Lâmina Paranormal':'laminaGranted','Conduíte':'conduitGranted','Intuitivo':'intuGranted','Flagelador':'flageloGranted'})[from];
    if(flag)state.rituals=state.rituals.filter(r=>!r[flag]);
    if(from==='Intuitivo'&&state.ritualToolkit)delete state.ritualToolkit.intuitivoActive;
   }
   if(from.startsWith('Monstruoso')&&choices.b150Avatar?.[cls]){
    prev.avatar={...choices.b150Avatar[cls],active:false};delete choices.b150Avatar[cls];
   }
   if(next.avatar)(choices.b150Avatar??={})[cls]=next.avatar;
   delete state.nexTrailLastMelee;delete state.nexTrailForcaPending;delete state.nexTrailForcaExtra;
   if(from==='Incursor')delete state.nexAutoTaticaReserve;
  }
  if(from)saved[prefix+from]=prev;
  delete saved[prefix+to];
  const pending=state.nexAutoPending;
  if(pending&&pending.name&&names.has(pending.name))refund(pending);
  const active=(Object.hasOwn(effectKeys,from)?effectKeys[from]:'').split(' ');
  for(const bag of [state.nexAutoRoundUses,state.nexAutoSceneUses]){
   for(const key of Object.keys(bag||{}))if(active.includes(key)||names.has(key.replace(/^b\d+:/,'')))delete bag[key];
  }
  if(!origin)queueMicrotask(()=>{
   if(state===sheet&&state.trailByClass?.[cls]===to)refreshAfterSwitch();
  });
 }
 // Run after the sheet's own change listeners so they cannot discard supplement skills.
 window.addEventListener('change',e=>{
  if(e.target.id!=='origin')return;
  const sheet=state,to=e.target.value;
  queueMicrotask(()=>{
   if(state!==sheet||state.origin!==to)return;
   const skills=nex12Orig()?.skills||[];
   state.originSkillGrants??=[];state.originSkillBaseline??={};
   for(const skill of skills){
    if(!state.skills[skill]||state.originSkillGrants.includes(skill))continue;
    state.originSkillBaseline[skill]=Number(state.skills[skill].training)||0;
    state.skills[skill].training=Math.max(5,state.originSkillBaseline[skill]);
    state.originSkillGrants.push(skill);
   }
   refreshAfterSwitch();
  });
 });
 for(const type of ['input','change'])window.addEventListener(type,changePath,true);
 for(const type of ['input','change'])window.addEventListener(type,switchClass,true);
})();

/* Apresentação das descrições de habilidades. Trabalha somente com o texto já
 * exibido; não modifica o catálogo, as regras, os dados da ficha ou os controles. */
(function(){
'use strict';
const list=document.getElementById('n16AbilityList');
if(!list)return;
const style=document.createElement('style');
style.id='d20x-ability-description-layout';
style.textContent=`
#n16AbilityList .d20x-description-sections{display:grid;gap:7px;min-width:0;line-height:1.5;white-space:normal;margin:2px 0 4px}
#n16AbilityList .d20x-description-section{display:block;min-width:0;overflow-wrap:break-word}
#n16AbilityList .d20x-description-section+.d20x-description-section{border-top:1px solid rgba(160,150,160,.16);padding-top:6px}
#n16AbilityList .d20x-description-section strong.d20x-description-heading{display:block;color:var(--text,#eee);font-weight:700;line-height:1.35;margin:0 0 2px;font-size:inherit}
#n16AbilityList .d20x-description-section .d20x-description-content{display:block;white-space:pre-line;line-height:inherit}
#n16AbilityList .d20x-description-section.d20x-description-intro+.d20x-description-section{border-top:0;padding-top:0}
#n16AbilityList .d20x-description-section.d20x-description-intro{padding-bottom:0}
`;
document.head.append(style);
// O catálogo já guarda resumos de regras mais completos. A apresentação
// concisa antiga não deve substituir ao acaso esses resumos por frases genéricas.
// Esta camada altera exclusivamente o texto de descrição.
const revisedAbilityText={
 "Armamento Pesado|Poder de Combatente":"Proficiência em armas pesadas. Requisito: For 2.",
 "Artista Marcial|Poder de Combatente":"Dano desarmado de 1d6, ágil e capaz de causar dano letal. Em NEX 35% passa a 1d8; em 70%, 1d10. A rolagem usa automaticamente o maior atributo entre FOR e AGI.",
 "Artista Marcial|Poder de Especialista":"O dano desarmado é 1d6, ágil e capaz de causar dano letal. No NEX 35% passa a 1d8; no NEX 70%, 1d10. A rolagem usa automaticamente o maior atributo entre FOR e AGI.",
 "Ataque de Oportunidade|Poder de Combatente":"No RPG, quando um ser sai voluntariamente de uma posição adjacente, uma reação e 1 PE permitem um ataque corpo a corpo contra ele.",
 "Combater com Duas Armas|Poder de Combatente":"Ao agredir com duas armas empunhadas, sendo pelo menos uma leve, pode realizar um ataque com cada; sofre −1d20 em testes de ataque até o turno seguinte. Requisitos: Agi 3 e treinamento em Luta ou Pontaria.",
 "Combate Defensivo|Poder de Combatente":"Ao agredir, pode assumir postura defensiva até o próximo turno: +5 Defesa e −1d20 nos testes de ataque. Requisito: Int 2.",
 "Golpe Demolidor|Poder de Combatente":"Contra objetos ou na manobra quebrar, 1 PE acrescenta dois dados de dano da arma. Requisitos: For 2 e Luta treinada.",
 "Golpe Pesado|Poder de Combatente":"Acrescenta um dado do mesmo tipo ao dano da arma corpo a corpo empunhada.",
 "Incansável|Poder de Combatente":"Uma vez na cena, 2 PE concedem uma ação extra de investigação usando Força ou Agilidade no teste.",
 "Presteza Atlética|Poder de Combatente":"Por 1 PE, use Força ou Agilidade ao facilitar investigação. Sucesso concede também +1d20 ao próximo aliado que aproveitar o bônus.",
 "Proteção Pesada|Poder de Combatente":"Concede proficiência em proteções pesadas. Requisito: NEX 30%.",
 "Reflexos Defensivos|Poder de Combatente":"+2 em Defesa e testes de resistência. Requisito: Agi 2.",
 "Saque Rápido|Poder de Combatente":"No sistema de ações do RPG, sacar ou guardar itens passa a ser ação livre. Com contagem de munição, recarga de arma de disparo como ação livre uma vez por rodada. Requisito: Iniciativa treinada.",
 "Sentido Tático|Poder de Combatente":"Ação de movimento e 2 PE: acrescenta Int à Defesa e testes de resistência pela cena. Requisitos: Int 2, Percepção e Tática treinadas.",
 "Tanque de Guerra|Poder de Combatente":"Proteção pesada equipada fornece +2 adicionais de Defesa e RD. Requisito: Proteção Pesada.",
 "Tiro Certeiro|Poder de Combatente":"Armas de disparo somam Agi ao dano e ignoram a penalidade de jogo contra alvos em combate corpo a corpo. Requisito: Pontaria treinada.",
 "Tiro de Cobertura|Poder de Combatente":"Mecânica de RPG: ação padrão e 1 PE; disputa Pontaria contra Vontade. Sucesso restringe deslocamento e impõe −5 em ataque até o próximo turno. O mestre pode conceder +5 na resistência em ambiente perigoso. Efeito de medo.",
 "Transcender|Poder de Combatente":"Escolha um poder paranormal cujos requisitos sejam atendidos. Não receba o aumento de SAN deste marco de NEX. Pode selecionar novamente.",
 "Treinamento em Perícia|Poder de Combatente":"Escolha duas perícias para se tornar treinado. Desde NEX 35%, pode elevar treinado a veterano; desde 70%, veterano a expert. Pode escolher várias vezes.",
 'Ataque Especial|Classe: Combatente':'Ativação: ao realizar um ataque, gaste PE para distribuir o bônus entre o teste de ataque e o dano, em blocos de +5.\n\nProgressão: NEX 5% — 2 PE por +5; NEX 25% — 3 PE por +10; NEX 55% — 4 PE por +15; NEX 85% — 5 PE por +20. O efeito vale para aquele ataque.',
 'Eclético|Classe: Especialista':'Custo: 2 PE ao fazer um teste de perícia para receber os benefícios de treinamento nesse teste.\n\nProgressão (Engenhosidade): no NEX 40%, pague +2 PE para usar o benefício de veterano; no NEX 75%, pague +4 PE para usar o de expert. Nenhuma dessas opções altera permanentemente o treinamento.',
 'Perito|Classe: Especialista':'Perícias: escolha duas perícias treinadas, exceto Luta e Pontaria.\n\nAtivação: ao testar uma delas, acrescente o dado escolhido ao resultado.\n\nCusto: 2 PE por +1d6; a partir de NEX 25%, 3 PE por +1d8; NEX 55%, 4 PE por +1d10; NEX 85%, 5 PE por +1d12.',
 'Escolhido pelo Outro Lado|Classe: Ocultista':'Aprendizado: comece com três rituais de 1º círculo. A cada avanço de NEX, aprenda mais um ritual de um círculo já disponível. Os rituais concedidos pela classe ficam fora do limite de rituais conhecidos.\n\nProgressão: 1º círculo no NEX 5%, 2º no NEX 25%, 3º no NEX 55% e 4º no NEX 85%.',
 'Técnica Secreta|Trilha: Aniquilador · NEX 40%':'Categoria: a redução da categoria da arma favorita passa a II.\n\nAmplo: o mesmo ataque pode atingir um segundo alvo adjacente ao primeiro e dentro do alcance da arma. Utilize o mesmo resultado do teste de ataque contra ambos.\n\nDestruidor: +1 ao multiplicador de crítico.\n\nCusto: 2 PE por efeito escolhido. É possível combinar os efeitos no mesmo ataque com a arma favorita, respeitando o limite de PE.',
 'Técnica Sublime|Trilha: Aniquilador · NEX 65%':'Além de Amplo e Destruidor, a Técnica Secreta recebe mais duas opções.\n\nLetal: +2 na margem de ameaça; se escolhido duas vezes, o bônus total é +5.\n\nPerfurante: o ataque ignora até 5 pontos de RD do alvo.\n\nCusto: 2 PE por efeito escolhido, incluindo cada seleção de Letal.\n\nArma favorita: os efeitos valem para o ataque com a arma escolhida em A Favorita.',
 'Brecha na Guarda|Trilha: Comandante de Campo · NEX 65%':'Gatilho: um aliado causa dano a um inimigo que está em seu alcance curto.\n\nAtivação: uma vez por rodada, use uma reação e 2 PE para que você ou outro aliado em seu alcance curto faça um ataque adicional contra o mesmo inimigo.\n\nEfeito adicional: Inspirar Confiança e Estrategista passam de alcance curto para médio.',
 'Mira de Elite|Trilha: Atirador de Elite · NEX 10%':'Proficiência: armas de fogo que utilizam balas longas.\n\nDano: some o valor de Intelecto às rolagens de dano com essas armas.',
 'Disparo Impactante|Trilha: Atirador de Elite · NEX 65%':'Custo: 2 PE ao atacar com uma arma de fogo.\n\nEfeito: substitua o dano do ataque por uma manobra: derrubar, desarmar, empurrar ou quebrar. A resolução depende do teste oposto. O ataque não causa seu dano normal quando essa opção é usada.',
 'Atirar para Matar|Trilha: Atirador de Elite · NEX 99%':'Efeito passivo: ao obter um acerto crítico com uma arma de fogo, o dano alcança o valor máximo, sem rolar os dados de dano da arma.\n\nNa ficha: os dados principais da arma atingem o máximo após o multiplicador de crítico. Dados adicionais de outros efeitos seguem suas próprias regras.',
 'Ataque Furtivo|Trilha: Infiltrador · NEX 10%':'Gatilho: acerte um alvo desprevenido com um ataque corpo a corpo ou em alcance curto, ou acerte um alvo que esteja flanqueando.\n\nCusto: 1 PE, uma vez por rodada.\n\nDano: acrescente dados do mesmo tipo de dano da arma. NEX 10%: +1d6; NEX 40%: +2d6; NEX 65%: +3d6; NEX 99%: +4d6.',
 'Assassinar|Trilha: Infiltrador · NEX 65%':'Ativação: ação de movimento e 3 PE para analisar um alvo em alcance curto.\n\nEfeito: até o fim do próximo turno, o primeiro Ataque Furtivo que causar dano ao alvo dobra os dados extras dessa habilidade.\n\nTeste: se sofrer dano, o alvo fica inconsciente ou morrendo, à escolha do personagem, a menos que passe em Fortitude (DT AGI). A condição do alvo é resolvida pelo mestre.',
 'Sombra Fugaz|Trilha: Infiltrador · NEX 99%':'Custo: 3 PE ao testar Furtividade depois de atacar ou realizar outra ação chamativa.\n\nEfeito: ignore a penalidade de −3d20 desse teste.',
 'Poder do Flagelo|Trilha: Flagelador · NEX 10%':'Efeito: ao conjurar um ritual, você pode usar seus PV para pagar parte ou todo o custo em PE, na proporção de 2 PV por 1 PE.\n\nRecuperação: os PV gastos dessa maneira só são recuperados por descanso segundo a regra básica.\n\nNa ficha: Conjurar com PV permite registrar e acompanhar os PV gastos.',
 'Grimório Ritualístico|Trilha: Graduado · NEX 40%':'Aprendizado: o grimório contém uma quantidade de rituais de 1º ou 2º círculo igual ao seu Intelecto. Ao desbloquear um novo círculo, acrescente um ritual desse círculo ao grimório. Esses rituais não ocupam o limite normal de conhecidos.\n\nAtivação: empunhe o grimório e gaste uma ação completa para relembrar o ritual antes da conjuração.\n\nLimites: o grimório ocupa 1 espaço. Se for perdido, duas ações de interlúdio permitem reconstruí-lo.',
 'Gladiador Paranormal|Trilha: Lâmina Paranormal · NEX 40%':'Gatilho: acerte um ataque corpo a corpo contra um inimigo.\n\nEfeito: receba 2 PE temporários.\n\nLimites: o máximo de PE obtidos por cena é igual ao limite de PE do personagem. Os pontos restantes desaparecem no fim da cena.',
 'Poder Não Desejado|Trilha: Possuído · NEX 10%':'Progressão: em vez de aprender novos poderes de Ocultista, escolha Transcender.\n\nPP máximos: 3 + 2 para cada Transcender; limite de gasto por turno igual à PRE.\n\nRecuperação: cada PP gasto recupera 10 PV ou 2 PE. Dormir no interlúdio restaura 1 PP, ou 2 PP após obter As Sombras Dentro de Mim.',
 'Segurar o Gatilho|Poder de Combatente':'Gatilho: acerte um ataque com uma arma de fogo.\n\nEfeito: pode fazer um novo ataque com a mesma arma e contra o mesmo alvo.\n\nCusto: 2 PE por ataque já realizado no turno (primeiro extra: 2 PE; segundo extra: 4 PE; terceiro extra: 6 PE). Encerra ao errar ou atingir o limite de PE.\n\nRequisito: NEX 60%.',
 'Balística Avançada|Poder de Especialista':'Proficiência: armas táticas de fogo.\n\nDano: +2 em rolagens de dano com armas de fogo. O bônus é passivo enquanto a habilidade estiver na ficha.',
 'Marteladas|Arquivos Secretos · Fevereiro/2026 · p. 86':'Ativação: ação completa e 3 PE. Faça três ataques desarmados contra o mesmo alvo.\n\nDano: as rolagens de ataque determinam apenas se cada golpe é crítico; não há teste contra a Defesa. Some os danos dos três golpes para formar uma única ocorrência de dano.\n\nTeste: Fortitude (DT FOR) reduz o dano total à metade se o alvo tiver sucesso.\n\nRequisitos: FOR 2, Luta treinada e Artista Marcial.',
 'Chuva de Balas|Arquivos Secretos · Abril/2026 · p. 65':'Munição: os pacotes duram o dobro de cenas. Na regra opcional de contagem por unidade, cada pacote fornece 10 unidades adicionais.\n\nDano: antes de rolar o dano de um ataque com arma de fogo, pode descartar pacotes de munição. Cada pacote sacrificado acrescenta 2 dados do mesmo tipo ao dano.',
 'Sem Tempo, Irmão|Poder de Combatente':'Limite: uma vez por cena de investigação.\n\nEfeito: obtenha sucesso automático em Facilitar Investigação, sem realizar o teste.\n\nCondição: role um evento extra de investigação; se o evento já tiver ocorrido na cena, não acontece novamente.',
 'Ninja Urbano|Poder de Especialista':'Proficiência: armas táticas corpo a corpo e de disparo, exceto armas de fogo.\n\nDano: +2 em rolagens de dano com armas corpo a corpo e de disparo elegíveis, exceto armas de fogo.'
};
const ruleSource=source=>String(source||'').replace(/ \((?:Multifacetado|Dominar Habilidade Ritualística|Ele Me Ensina)\)$/,'');
function revisedText(name,source){
 const from=ruleSource(source);
 if(Object.hasOwn(revisedAbilityText,name+'|'+from))return revisedAbilityText[name+'|'+from];
 const cls=from.match(/^Poder de (Combatente|Especialista|Ocultista)(?: · |$)/);
 if(cls&&Object.hasOwn(revisedAbilityText,name+'|Poder de '+cls[1]))return revisedAbilityText[name+'|Poder de '+cls[1]];
 if(/^Poder [—–-] NEX /i.test(from)){
   if(state.class==='Combatente'&&name==='Sentido Tático'&&window.D20X_CLASS_TACTICAL?.())return revisedAbilityText['Sentido Tático|Poder de Combatente'];
   const keys=Object.keys(revisedAbilityText).filter(key=>key.startsWith(name+'|')&&/\|(?:Poder de |Arquivos Secretos)/.test(key));
   if(keys.length===1)return revisedAbilityText[keys[0]];
 }
 return '';
}
const originalCompact=window.NEX_COMPACT_ABILITY_TEXT;
if(typeof originalCompact==='function'){
 const metadata=/^(Aplicação na ficha|Progressão|Referência|Fonte cadastrada|Requisito de classe|Pré-requisito(?: de atributo)?|NEX mínimo registrado(?: para este poder)?|Perícias de origem):/i;
 const missing=/^(?:Sem descrição\.?|Descrição (?:não cadastrada|indisponível)|Efeito específico (?:ainda )?não cadastrado|Este poder está registrado na ficha, mas ainda não há)/i;
 window.NEX_COMPACT_ABILITY_TEXT=function(full,name='',source=''){
   const result=originalCompact.apply(this,arguments);
   if(!name||!source||/homebrew|personalizada/i.test(source)||!/^(?:Trilha:|Classe:|Origem(?: adicional)?\b|Poder(?:es)?\b|Arquivos Secretos|Peso da Idade)/i.test(source))return result;
   const fixed=revisedText(name,source);
   if(fixed)return {...result,summary:fixed};
   // As trilhas com painéis nativos e textos específicos mantêm a descrição
   // trabalhada anteriormente; as demais utilizam o resumo integral cadastrado.
   if(/^Trilha:/i.test(source))return result;
   const parts=[...new Set(String(full||'').split(/\n\n+/).map(x=>x.trim()).filter(Boolean))].filter(x=>!metadata.test(x));
   let whole=parts.join('\n\n');
   if(!whole||missing.test(whole)){
     const catalog=window.NEX_POWER_DESCRIPTION_BY_NAME?.[String(name).trim().toLocaleLowerCase('pt-BR')];
     if(catalog&&!missing.test(catalog))whole=catalog;
     else return result;
   }
   return {...result,summary:whole};
 };
}

const names='Munição|Aprendizado|Proficiência|Dano|Defesa|Arma favorita|Categoria|Margem de ameaça|Recuperação|Perícias|Progressão(?: \\(Engenhosidade\\))?|Uso|Bônus|Aos [0-9]+%|NEX [0-9]+%|Amplo|Destruidor|Letal|Perfurante|Empurrar|Derrubar|Sangue|Morte|Conhecimento|Energia|Medo|Realidade|Custo(?: adicional)?(?: de PE)?|Ativação|Ação|Gatilho|Alcance|Alvo|Duração|Efeito(?: geral| passivo| adicional)?|Benefício(?: passivo| adicional| de perícia)?|Condições(?: e limites)?|Limites?|Requisitos?|Pré-requisitos?|Sucesso|Falha|Teste(?: do adversário)?|Afinidade|Exemplo|Recurso narrativo|PP máximos|PE máximos|PV máximos|SAN máxima|Visibilidade(?: inicial)?|Na ficha|Perícias(?: de origem)?';
const heading=new RegExp('^('+names+')\\s*:\\s*','iu');
const elemental=/^(Sangue|Morte|Conhecimento|Energia|Medo|Realidade)$/i;
// Segmentos com opções no corpo de uma frase: preserva o texto de cada opção.
const curated={
 'Técnica Sublime':[
   ['','Amplia as opções de Técnica Secreta:'],
   ['Letal','Letal concede +2 à margem de ameaça, ou +5 quando selecionada duas vezes;'],
   ['Perfurante','Perfurante ignora até 5 de RD no cálculo fictício.'],
   ['Custo','Cada opção custa 2 PE, respeitando os limites do personagem.'],
   ['Arma favorita','Os efeitos são vinculados à favorita.']
 ],
 'Técnica Secreta':[
   ['Categoria','A redução de categoria da favorita aumenta para II.'],
   ['Custo','Por 2 PE por opção, é possível preparar'],
   ['Amplo','Amplo (uma resolução adicional contra alvo elegível no RPG) ou'],
   ['Destruidor','Destruidor (+1 ao multiplicador de crítico).'],
   ['Uso','Selecione as opções no controle da habilidade; os efeitos valem para a utilização correspondente, não para todos os itens.']
 ],
 'Máquina de Matar':[
   ['','Sua arma favorita recebe três benefícios permanentes:'],
   ['Categoria','redução de categoria em III,'],
   ['Margem de ameaça','aumento de II na margem de ameaça e'],
   ['Dano','I dado adicional de dano do mesmo tipo.'],
   ['Aplicação','Os benefícios são aplicados automaticamente ao item favorito selecionado.']
 ],
 'Balística Avançada':[
   ['Proficiência','Libera proficiência tática e'],
   ['Dano','bônus de +2 ao dano de jogo para os equipamentos elegíveis.']
 ]
};
const exactSections={"Ampliar Ritual|Trilha: Conduíte · NEX 10%":["Ao conjurar um ritual compatível, pague 2 PE além do custo normal e escolha um benefício: dobrar a área do efeito ou avançar uma faixa de alcance (curto para médio, médio para longo ou longo para extremo). O benefício é válido somente para essa conjuração e não modifica permanentemente o ritual.",[["Custo","Ao conjurar um ritual compatível, pague 2 PE além do custo normal."],["Área","Dobre a área do efeito."],["Alcance","Avance uma faixa de alcance (curto para médio, médio para longo ou longo para extremo)."],["Limites","Escolha apenas um dos dois benefícios. Válido somente para essa conjuração, sem modificar permanentemente o ritual."]]],"As Sombras Dentro de Mim|Trilha: Possuído · NEX 40%":["NEX 40% — dormir recupera 2 PP. Por 2 PE, receba +1d20 em Acrobacia, Atletismo e Furtividade durante uma rodada; nessa rodada, reduza em 1 os aumentos de visibilidade da cena furtiva.",[["Recuperação","NEX 40% — dormir recupera 2 PP."],["Ativação · 2 PE","+1d20 em Acrobacia, Atletismo e Furtividade durante uma rodada."],["Visibilidade","Nessa rodada, reduza em 1 os aumentos de visibilidade da cena furtiva."]]],"Traços do Outro Lado|Origem: Cultista Arrependido":["Inicia com um poder paranormal escolhido e metade da SAN inicial da classe.",[["Poder paranormal","Inicia com um poder paranormal escolhido."],["Sanidade","Metade da SAN inicial da classe."]]],"Ferramenta de Trabalho|Origem: Operário":["Uma arma simples ou tática associada à profissão, aprovada pelo mestre, recebe proficiência e +1 nos campos de ataque, dano e margem de ameaça.",[["Arma elegível","Uma arma simples ou tática associada à profissão, aprovada pelo mestre."],["Proficiência","Recebe proficiência com a arma."],["Bônus","+1 no ataque, +1 no dano e +1 na margem de ameaça."]]],"Reflexos Defensivos|Poder de Combatente":["+2 na Defesa e nos testes de resistência.",[["Defesa","+2 na Defesa."],["Resistência","+2 nos testes de resistência."]]],"Sentido Tático|Poder de Combatente":["Por 2 PE, acrescenta Intelecto à Defesa e aos testes de resistência pela cena.",[["Ativação · 2 PE","Acrescente Intelecto à Defesa e aos testes de resistência."],["Duração","Até o fim da cena."]]],"Tanque de Guerra|Poder de Combatente":["+2 adicionais de Defesa e RD quando a proteção pesada elegível estiver equipada.",[["Defesa","+2 de Defesa adicionais."],["Resistência a dano","+2 de RD adicionais."],["Condição","A proteção pesada elegível deve estar equipada."]]],"Combate Defensivo|Poder de Combatente":["Concede +5 de Defesa temporária, em troca de uma penalidade nos testes de ataque do RPG.",[["Defesa","+5 de Defesa temporária."],["Penalidade","Penalidade nos testes de ataque do RPG."]]],"Mochila de Utilidades|Poder de Especialista":["Um item elegível recebe redução de categoria I e ocupa um espaço a menos.",[["Categoria","Um item elegível recebe redução de categoria I."],["Espaços","O item ocupa um espaço a menos."]]],"Ninja Urbano|Poder de Especialista":["Libera proficiência tática e bônus de dano para equipamentos elegíveis na ficha do RPG.",[["Proficiência","Libera proficiência tática."],["Dano","Bônus de dano para equipamentos elegíveis na ficha do RPG."]]],"Perito em Explosivos|Poder de Especialista":["Modifica a DT e a seleção de alvos dos efeitos de área na mecânica fictícia do RPG.",[["DT","Modifica a DT dos efeitos de área na mecânica fictícia do RPG."],["Alvos","Modifica a seleção de alvos desses efeitos."]]],"Ferramentas Paranormais|Poder de Ocultista":["Reduz a categoria de um item paranormal e modifica o custo de ativação elegível.",[["Categoria","Reduz a categoria de um item paranormal."],["Ativação","Modifica o custo de ativação elegível."]]],"Especialista em Proteção Leve|Arquivos Secretos · Junho/2026 · p. 67":["Enquanto veste proteção leve, +2 Defesa e Reflexos.",[["Defesa","+2 Defesa."],["Reflexos","+2 Reflexos."],["Condição","Enquanto veste proteção leve."]]],"Adepto do Escuro|Arquivos Secretos · Maio/2026 · p. 55":["Ignora camuflagem leve e total por escuridão; +2 em Investigação em penumbra.",[["Camuflagem","Ignora camuflagem leve e total por escuridão."],["Investigação","+2 em Investigação em penumbra."]]],"Saudosista Hi-Tech|Arquivos Secretos · Maio/2026 · p. 55":["+5 em Tecnologia com eletrônicos anteriores a 2000; na ficção, pode compatibilizá-los com aparelhos digitais modernos.",[["Tecnologia","+5 em Tecnologia com eletrônicos anteriores a 2000."],["Compatibilidade","Na ficção, pode compatibilizá-los com aparelhos digitais modernos."]]]};
const compact=s=>String(s).replace(/\s+/g,' ').trim();
// Frases e cláusulas no nível principal. Não separa números decimais,
// abreviações nem exemplos dentro de parênteses.
function clauses(text){
 const parts=[];let start=0,depth=0;
 for(let i=0;i<text.length;i++){
   const c=text[i];if(c==='('||c==='[')depth++;else if(c===')'||c===']')depth=Math.max(0,depth-1);
   if(depth)continue;
   const rest=text.slice(i+1);
   const next=rest.trimStart();
   const explicit=heading.test(next);
   if(c==='\n'&&next&&(/^\n/.test(rest)||explicit)){
     parts.push(text.slice(start,i).trim());start=i+1;continue;
   }
   if(!/^[.;!?]$/.test(c)||!/^\s+\S/.test(rest))continue;
   if(c==='.'&&(/(?:\b(?:p|pp|ex|etc|vs|n|art|sr|sra|dr|dra))\.$/.test(text.slice(Math.max(0,i-12),i+1))||/\.\.$/.test(text.slice(Math.max(0,i-2),i+1))))continue;
   if(c===';'&&!explicit&&!/^(?:[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]|(?:o |a |os |as |cada |se |ao |não |quando |também |uma vez |por |até |mais |além ))/u.test(next))continue;
   if(c!==';'&&!/^[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ0-9]/u.test(next)&&!explicit)continue;
   parts.push(text.slice(start,i+1).trim());start=i+1;
 }
 parts.push(text.slice(start).trim());return parts.filter(Boolean);
}
function semantic(s){
 if(/^(?:Cada opção custa|Cada ativação seguinte|O custo|O gasto|O preço|Por cada PE|O primeiro uso|A primeira ativação|Custo)/i.test(s))return 'Custo';
 if(/^(?:A duração|O efeito dura|Os efeitos duram|O benefício dura|O benefício termina|O efeito termina|Os pontos.*desaparecem|Até o fim)/i.test(s))return 'Duração';
 if(/^(?:Essa habilidade só|Esse recurso só|O recurso só|A soma .* não pode|Isso só pode|O limite|Mantenha apenas|Não (?!é )|O benefício não|A substituição não|O custo original não)/i.test(s))return 'Limites';
 if(/^(?:Ao dormir|Dormir no interlúdio|Dormir recupera)/i.test(s))return 'Recuperação';
 if(/^(?:Por exemplo|Exemplo)/i.test(s))return 'Exemplo';
 if(/^(?:A partir (?:do |de )?NEX|No NEX \d|Ao desbloquear cada)/i.test(s))return 'Progressão';
 if(/^(?:Se falhar|Em caso de falha|Caso falhe|Em uma falha)/i.test(s))return 'Falha';
 if(/^(?:Se passar|Em caso de sucesso|Caso passe|Em um sucesso)/i.test(s))return 'Sucesso';
 if(/^(?:Com afinidade|Se possuir afinidade|Caso tenha afinidade)/i.test(s))return 'Afinidade';
 return '';
}
function makeRows(raw,name,source){
 const text=compact(raw);
 const fixed=revisedText(name,source);
 if(fixed&&compact(fixed)===text){
   return fixed.split(/\n\n+/).map((part,i)=>{
     const m=part.match(heading);
     return {title:m?m[1]:'',body:m?part.slice(m[0].length):part,intro:i===0&&!m};
   });
 }
 const exact=exactSections[name+'|'+source];
 if(exact&&compact(exact[0])===text)return exact[1].map(([title,body])=>({title,body,intro:false}));
 const special=curated[name];
 if(special&&(/^Trilha: Aniquilador ·/.test(source)&&name!=='Balística Avançada'||/^Poder de Especialista/.test(source)&&name==='Balística Avançada')&&compact(special.map(x=>x[1]).join(' '))===text){
   // Conjunções entre opções deixam de ser necessárias quando as opções
   // aparecem em linhas próprias. O significado e todos os valores permanecem.
   return special.map(([title,body],i)=>{
     if(name==='Técnica Secreta'){
       if(title==='Custo')body='2 PE por opção.';
       if(title==='Amplo')body='O ataque atinge também um alvo adjacente ao original que esteja dentro do alcance da arma favorita. Use o mesmo teste de ataque para os dois alvos.';
       if(title==='Destruidor')body='+1 ao multiplicador de crítico.';
     }else if(name==='Técnica Sublime'){
       if(title==='Letal')body='+2 à margem de ameaça, ou +5 quando selecionada duas vezes.';
       if(title==='Perfurante')body='Ignora até 5 de RD no cálculo fictício.';
     }else if(name==='Máquina de Matar'){
       if(title==='Categoria')body='Redução de categoria em III.';
       if(title==='Margem de ameaça')body='Aumento de II na margem de ameaça.';
       if(title==='Dano')body='I dado adicional de dano do mesmo tipo.';
     }else if(name==='Balística Avançada'){
       if(title==='Proficiência')body='Libera proficiência tática.';
       if(title==='Dano')body='Bônus de +2 ao dano de jogo para os equipamentos elegíveis.';
     }
     return {title,body,intro:i===0&&!title};
   });
 }
 const parts=clauses(raw);
 if(parts.length<2)return [];
 // Se a descrição tem seções de elementos, mantenha as condições de
 // cada elemento no mesmo grupo até o próximo título explícito.
 const rows=[];let elementGroup=false;
 for(const part of parts){
   const m=part.match(heading);
   if(m){
     const title=m[1],body=part.slice(m[0].length);
     elementGroup=elemental.test(title);
     rows.push({title,body,intro:false});
     continue;
   }
   if(elementGroup&&rows.length){
     if(/^(?:Aplique a regra Monstruosa Transformação|Aos (?:75|99)%|Sem ativação|A progressão opcional|Atributos podem chegar)/i.test(part))elementGroup=false;
     else{rows[rows.length-1].body+=' '+part;continue;}
   }
   const title=semantic(part);
   const previous=rows[rows.length-1];
   // Observações e exemplos ligados à frase anterior permanecem juntos,
   // evitando transformar uma única regra em vários efeitos independentes.
   if(previous&&((!title&&/^(?:O (?:benefício|efeito|controle|teste|resultado|segundo resultado)|A (?:ficha|alteração|resolução|seleção|mesa)|Esse (?:benefício|efeito)|Esta (?:habilidade|opção)|Use o (?:controle|botão|contador)|Os (?:efeitos|benefícios)|Esses (?:rituais|efeitos|pontos)|Isso )/i.test(part))||(title&&title===previous.title))){
     previous.body+=' '+part;continue;
   }
   rows.push({title,body:part,intro:rows.length===0&&!title});
 }
 return rows.length>1?rows:[];
}
const descSelector='.nex-ability-description,.d20x-grant-full-description,.d20x-ar-description,.d20x-shared-ability-description';
function organize(entries=list.querySelectorAll('details[data-nex-ability-id]')){
 for(const entry of entries){
   const [name,source='']=entry.dataset.nexAbilityId.split('|');
   if(/homebrew|personalizada/i.test(source))continue;
   const description=entry.querySelector(':scope>.nexv16-detail :is('+descSelector+')');
   if(!description||description.querySelector(':scope>.d20x-description-sections'))continue;
   // Os painéis de descrição que já têm seções (Técnico, Bibliotecário,
   // Incursor, Monstruoso etc.) não recebem uma segunda formatação.
   if([...description.children].some(el=>!el.matches('.nex-ability-extra,.nex-ability-use-note')))continue;
   const plain=[...description.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
   if(plain.length!==1)continue;
   const original=plain[0],fixed=revisedText(name,source);
   if(fixed&&original.nodeValue!==fixed)original.nodeValue=fixed;
   const rows=makeRows(original.nodeValue,name,source);
   if(rows.length<2)continue;
   const blocks=document.createElement('span');blocks.className='d20x-description-sections';
   for(const {title,body,intro} of rows){
     const row=document.createElement('span');row.className='d20x-description-section'+(intro?' d20x-description-intro':'');
     if(title){const strong=document.createElement('strong');strong.className='d20x-description-heading';strong.textContent=title;row.append(strong);}
     const content=document.createElement('span');content.className='d20x-description-content';content.textContent=body;row.append(content);blocks.append(row);
   }
   original.replaceWith(blocks);
   if(typeof d20xRefreshAbilityResourceLabels==='function')d20xRefreshAbilityResourceLabels(blocks);
 }
}
const observer=new MutationObserver(mutations=>{
 const entries=new Set();
 for(const change of mutations){
   if(change.target.nodeType===Node.ELEMENT_NODE&&change.target.matches(descSelector)&&[...change.addedNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim())){
     const card=change.target.closest('details[data-nex-ability-id]');if(card)entries.add(card);
   }
   for(const el of change.addedNodes){
     if(el.nodeType!==Node.ELEMENT_NODE)continue;
     if(el.matches('.d20x-description-sections,.d20x-description-section,.d20x-description-content,.d20x-description-heading'))continue;
     if(el.matches('details[data-nex-ability-id]'))entries.add(el);
     for(const card of el.querySelectorAll('details[data-nex-ability-id]'))entries.add(card);
     if(el.matches(descSelector)||el.querySelector(descSelector)){
       const card=el.closest('details[data-nex-ability-id]');if(card)entries.add(card);
     }
   }
 }
 if(entries.size)organize(entries);
});
observer.observe(list,{childList:true,subtree:true});
organize();
})();

// Ordem alfabética só na apresentação: não alterar a ordem de aquisição ou os dados da ficha.
(()=>{
const collator=new Intl.Collator('pt-BR',{sensitivity:'base',numeric:true});
const list=document.getElementById('n16AbilityList');
const catalog=document.getElementById('n215List');
const groupSelector='[data-d20x-grant-group],.d20x-granted-trail-group,.d20x-multi-ability-group';
const abilitySelector='details[data-nex-ability-id]';
const abilityName=card=>card.dataset.nexAbilityId.split('|')[0].trim();
const catalogName=card=>{
 const span=card.querySelector('summary>span');
 return span?Array.from(span.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim():card.querySelector('summary')?.textContent.trim()||'';
};
const allFilter=document.querySelector('#d20xAbilityFilters [data-d20x-ability-filter="all"]');
const categoryOrder=['origin','class','trail','powers'];
function abilityRank(card){
 const categories=(card.dataset.d20xAbilityCategories||'').split(' ');
 const index=categoryOrder.findIndex(key=>categories.includes(key));
 return index<0?categoryOrder.length:index;
}
function sortCards(parent,selector,name){
 const children=Array.from(parent.children);
 const cards=children.filter(el=>el.matches(selector));
 const grouped=parent===list&&allFilter?.getAttribute('aria-pressed')==='true';
 const ranks=grouped?new Map(cards.map(card=>[card,abilityRank(card)])):null;
 const ordered=cards.slice().sort((a,b)=>(grouped?ranks.get(a)-ranks.get(b):0)||collator.compare(name(a),name(b)));
 if(cards.every((card,i)=>card===ordered[i]))return;
 let i=0;
 const target=children.map(child=>child.matches(selector)?ordered[i++]:child);
 // Mover apenas os cartões, preservando os cabeçalhos, grupos, campos e eventos existentes.
 // moveBefore também preserva foco e estado dos controles nos navegadores compatíveis.
 let anchor=null;
 for(let j=target.length-1;j>=0;j--){
  const child=target[j];
  if(child.matches(selector)&&child.nextElementSibling!==anchor){
   if(typeof parent.moveBefore==='function')parent.moveBefore(child,anchor);
   else parent.insertBefore(child,anchor);
  }
  anchor=child;
 }
}
function sortList(){
 sortCards(list,abilitySelector,abilityName);
 for(const group of list.querySelectorAll(groupSelector))sortCards(group,abilitySelector,abilityName);
}
if(list){
 if(allFilter)new MutationObserver(sortList).observe(allFilter,{attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(records=>{
  if(records.some(r=>r.target===list||r.target.nodeType===Node.ELEMENT_NODE&&r.target.matches(groupSelector)))sortList();
 }).observe(list,{childList:true,subtree:true});
 sortList();
}
if(catalog){
 const sortCatalog=()=>sortCards(catalog,'.n215-row',catalogName);
 new MutationObserver(sortCatalog).observe(catalog,{childList:true});
 sortCatalog();
}
})();

// Aquisições de Especialista: validar requisitos conhecidos no catálogo e permitir escolhas repetíveis.
(()=>{
const list=document.getElementById('n215List'),overlay=document.getElementById('n215Overlay'),abilities=document.getElementById('n16AbilityList');
if(!list||!overlay||!abilities)return;
const safeSkill=n=>Math.max(Number(state.skills?.[n]?.training||0),Number(nexOfficialGrantedSkillBonus(n,0)||0));
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const arc=key=>(window.NEX_ARQUIVOS?.powers||[]).find(p=>'arquivos:'+p.month+':'+p.name===key);
const baseElements={
 Conhecimento:['Expansão de Conhecimento','Percepção Paranormal','Precognição','Visão do Oculto'],
 Energia:['Afortunado','Campo Protetor','Causalidade Fortuita','Golpe de Sorte','Manipular Entropia'],
 Morte:['Encarar a Morte','Escapar da Morte','Potencial Aprimorado','Potencial Reaproveitado','Surto Temporal'],
 Sangue:['Anatomia Insana','Arma de Sangue','Sangue de Ferro','Sangue Fervente','Sangue Vivo']
};
function powerElement(p){
 if(p.name==='Resistir a Elemento')return state.nexAutoChoices?.resistElement||p.element;
 return p.element||(window.NEX_SAH?.paranormal||[]).find(x=>x.name===p.name)?.element||arc(p.catalogKey)?.element||Object.keys(baseElements).find(e=>baseElements[e].includes(p.name))||'';
}
function requirementText(detail,slot=Number(state.nex)){
 const txt=String(detail||'');
 // Somente requisitos explícitos; não tratar custos ou efeitos da descrição como exigências.
 const clauses=[...txt.matchAll(/(?:[Pp]ré-requisito[s]?|[Rr]equisito[s]?|[Ee]xige|[Rr]equer)\s*(?::\s*)?([^.!?\n;]+)/g)]
  .map(m=>m[1]).filter(x=>!/^de classe|^do personagem/i.test(x));
 for(const raw of clauses){
  const c=normal(raw);
  for(const m of c.matchAll(/\b(int|agi|for|pre|vig)\s+(\d+)\b/g))if(Number(state.attributes?.[m[1]]||0)<+m[2])return m[1].toUpperCase()+' '+m[2];
  const nx=c.match(/nex\s*(\d+)\s*%/);if(nx&&slot<+nx[1])return 'NEX '+nx[1]+'%';
  for(const e of Object.keys(baseElements)){
   const match=c.match(new RegExp('\\b'+normal(e)+'\\s+(\\d+)\\b'));
   if(!match)continue;
   const powers=(state.powers||[]).filter(p=>!p.homebrew&&(!p.nex||Number(p.nex)<=slot)&&powerElement(p)===e);
   if(powers.length<+match[1])return e+' '+match[1];
  }
  if(/treinad|veteran|expert|treinamento/.test(c)){
   const ks=Object.keys(state.skills||{}).filter(k=>c.includes(normal(k)));
   const rank=/expert/.test(c)?15:/veteran/.test(c)?10:5;
   if(ks.length&&(/\bou\b/.test(c)?ks.every(k=>safeSkill(k)<rank):ks.some(k=>safeSkill(k)<rank)))return ks.join(/\bou\b/.test(c)?' ou ':' e ')+' '+(rank===15?'expert':rank===10?'veterana':'treinada');
  }
  if(/^proteção pesada$/i.test(raw.trim())&&!nexHasSheetPower('Proteção Pesada'))return 'Proteção Pesada';
 }
 return '';
}
window.D20X_POWER_REQUIREMENT_TEXT=requirementText;
function checkGrant(key){
 const row=(window.NEX_B50_CLASS_CATALOG?.()||[]).find(x=>x.key===key);
 if(!row||row.cat===state.class||!(row.classPower||row.general))return 'Escolha um poder de outra classe ou geral';
 if(row.general&&Number(state.nex)<Math.max(15,row.minNex||0))return 'NEX '+Math.max(15,row.minNex||0)+'%';
 if(row.general&&row.attr){
  if(['agi','for','pre','vig','int'].includes(row.attr)&&Number(state.attributes?.[row.attr]||0)<Number(row.threshold))return row.attr.toUpperCase()+' '+row.threshold;
  if(row.attr.startsWith('trained:')&&safeSkill(row.attr.split(':')[1])<5)return row.attr.split(':')[1]+' treinada';
  if(row.attr==='trained'&&!Object.keys(state.skills||{}).some(k=>safeSkill(k)>=5))return 'Uma perícia treinada';
 }
 return requirementText(row.detail);
}
function checkButton(b){
 if(!['Especialista','Combatente','Ocultista'].includes(state.class))return '';
 const key=b.dataset.n215Add||'',name=key.split(':').slice(2).join(':');
 if(state.class==='Ocultista'&&(key.startsWith('power:Ocultista:')||arc(key)?.category==='Ocultista'))return window.D20X_OCCULT_REQUIREMENT(arc(key)?.name||name);
 if(state.class==='Especialista'&&(key.startsWith('power:Especialista:')||arc(key)?.category==='Especialista'))return window.D20X_SPECIALIST_REQUIREMENT(name);
 if(state.class==='Combatente'&&(key.startsWith('power:Combatente:')||arc(key)?.category==='Combatente'))return window.D20X_COMBATANT_REQUIREMENT(name);

 if(overlay.classList.contains('d20x-transcender-mode')&&(key.startsWith('paranormal:')||arc(key)?.category==='Paranormal')){
  if(b.dataset.d20xTranscenderAffinity==='1')return '';
  const name=key.startsWith('paranormal:')?key.slice(11):arc(key)?.name;
  const detail=arc(key)?.description||window.NEX_POWER_DETAILS?.[name]||(window.NEX_SAH?.paranormal||[]).find(x=>x.name===name)?.description||'';
  return requirementText(detail,Number(document.getElementById('d20xTranscenderNex')?.value||state.nex));
 }
 return '';
}
const cap=()=>Number(state.nex)>=70?15:Number(state.nex)>=35?10:5;
const trainingAvailable=()=>Number(state.nex)>=15&&Object.values(state.skills||{}).filter(x=>Number(x.training||0)<cap()).length>=2;
function syncCatalog(){
 if(!['Especialista','Combatente','Ocultista'].includes(state.class)||overlay.hidden)return;
 for(const b of list.querySelectorAll('[data-n215-add]')){
  const req=checkButton(b);
  if(req){
   if(!b.disabled){b.dataset.specOriginalTitle=b.title;b.dataset.specOriginalText=b.textContent;}
   if(!b.disabled||b.dataset.specOriginalTitle!==undefined){
    if(!b.disabled)b.disabled=true;
    if(b.textContent!=='🔒')b.textContent='🔒';
    if(b.title!=='Requer '+req)b.title='Requer '+req;
   }
  }else if(b.dataset.specOriginalTitle!==undefined){
   b.disabled=false;b.title=b.dataset.specOriginalTitle;b.textContent=b.dataset.specOriginalText;delete b.dataset.specOriginalTitle;delete b.dataset.specOriginalText;
  }
  if(b.dataset.n215Add==='power:'+state.class+':Treinamento em Perícia'){
   const ok=trainingAvailable(),title=ok?'Adicionar outra aquisição de Treinamento em Perícia':'Requer NEX 15% e duas perícias elegíveis';
   if(b.disabled===ok)b.disabled=!ok;
   if(b.textContent!==(ok?'+':'🔒'))b.textContent=ok?'+':'🔒';
   if(b.title!==title)b.title=title;
  }
  if(state.class==='Ocultista'&&['Dominar Habilidade Ritualística','Recuperação Flagelante'].includes(arc(b.dataset.n215Add)?.name)){
   const n=arc(b.dataset.n215Add).name,count=window.D20X_OCCULT_COUNT(n),ok=!req&&Number(state.nex)>=15&&count<3;
   if(b.disabled===ok)b.disabled=!ok;const label=ok?'+':count>=3?'✓':'🔒';if(b.textContent!==label)b.textContent=label;
   const title=ok?'Adicionar aquisição ('+count+'/3)':count>=3?'Três aquisições na ficha':'Requer '+(req||'NEX 15%');if(b.title!==title)b.title=title;
  }
  if(state.class==='Combatente'&&arc(b.dataset.n215Add)?.name==='Guardião da Tropa'){
   const ok=!req&&Number(state.nex)>=15&&window.D20X_GUARD_COUNT()<2;
   const text=ok?'+':window.D20X_GUARD_COUNT()>=2?'✓':'🔒',title=ok?'Adicionar Guardião da Tropa (até duas aquisições)':window.D20X_GUARD_COUNT()>=2?'Duas aquisições na ficha':'Requer '+(req||'NEX 15%');
   if(b.disabled===ok)b.disabled=!ok;
   if(b.textContent!==text)b.textContent=text;if(b.title!==title)b.title=title;
  }
 }
}
const trainingKey=()=> 'power:'+state.class+':Treinamento em Perícia';
window.addEventListener('click',e=>{
 if(!['Especialista','Combatente','Ocultista'].includes(state.class)||window.NEX_SHARED_PREVIEW_RENDERING)return;
 const b=e.target.closest?.('button');if(!b)return;
 if(state.class==='Especialista'&&b.dataset.nexAutoResource==='b50Diletante'){
  const key=b.closest('.nex-auto-effect')?.querySelector('[data-nex-auto-resource-kind]')?.value;
  const req=window.D20X_SPECIALIST_REQUIREMENT('Especialista Diletante')||checkGrant(key);
  if(req){e.preventDefault();e.stopImmediatePropagation();toast('Requer '+req+'.');}return;
 }
 if(!overlay.contains(b)||!b.dataset.n215Add)return;
 const req=checkButton(b);
 if(req){e.preventDefault();e.stopImmediatePropagation();toast('Requer '+req+'.');return;}
 if(state.class==='Ocultista'&&['Dominar Habilidade Ritualística','Recuperação Flagelante'].includes(arc(b.dataset.n215Add)?.name)&&!b.disabled){
  e.preventDefault();e.stopImmediatePropagation();const a=arc(b.dataset.n215Add);if(window.D20X_OCCULT_COUNT(a.name)>=3||Number(state.nex)<15)return;
  (state.n16.abilities??=[]).push({id:'n215a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:a.name,source:b.closest('.n215-row')?.querySelector('.n215-source')?.textContent.trim()||'Poder de Ocultista',description:a.description,catalogKey:b.dataset.n215Add});save();renderStats();syncCatalog();return;
 }
 if(state.class==='Combatente'&&arc(b.dataset.n215Add)?.name==='Guardião da Tropa'&&!b.disabled){
  e.preventDefault();e.stopImmediatePropagation();if(window.D20X_GUARD_COUNT()>=2||Number(state.nex)<15)return;
  const a=arc(b.dataset.n215Add);(state.n16.abilities??=[]).push({id:'n215a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:a.name,source:b.closest('.n215-row')?.querySelector('.n215-source')?.textContent.trim()||'Poder de Combatente',description:a.description,catalogKey:b.dataset.n215Add});save();renderStats();syncCatalog();return;
 }
 if(b.dataset.n215Add===trainingKey()&&!b.disabled){
  e.preventDefault();e.stopImmediatePropagation();
  if(!trainingAvailable())return toast('Escolha duas perícias elegíveis.');
  (state.n16.abilities??=[]).push({id:'n215a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:'Treinamento em Perícia',source:'Poder de '+state.class,catalogKey:trainingKey()});
  save();renderStats();syncCatalog();
  toast('Treinamento em Perícia adicionado. Escolha duas perícias na ficha.');
 }
},true);
let queued=false;
const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;syncCatalog();});};
new MutationObserver(schedule).observe(list,{childList:true,subtree:true});
new MutationObserver(schedule).observe(overlay,{attributes:true,attributeFilter:['class','hidden']});
overlay.addEventListener('change',schedule);
syncCatalog();
})();
