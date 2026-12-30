/* NEX: catálogo de equipamentos em janela modal. */
(function(){
'use strict';
const by=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
const sources=['Itens','Itens Homebrew'];
const cursedSection='Itens Amaldiçoados';
const cursedFilters=['Todos','Armas Amaldiçoadas','Proteções Amaldiçoadas','Munições Amaldiçoadas','Itens Paranormais'];
const paranormalNames=new Set(['Ligação Direta Infernal','Medidor de Condição Vertebral','Pé de Morto','Pendrive Selado','Valete da Salvação'].map(norm));
function cursedGroup(item){
 const name=norm(item.name), subtitle=norm(item.subtitle);
 const category=norm((item.stats||[]).find(s=>norm(s[0])==='categoria')?.[1]);
 const kind=[subtitle,category,norm(item.cursedGroup||'')].join(' ');
 const cursed=item.section===cursedSection||/amaldicoad/.test(kind);
 if(cursed){
  if(/munic|projetil de lodo/.test(name)||/munic/.test(kind))return cursedFilters[3];
  if(/protecao|armadura|escudo|colete/.test(kind)||/^(protecao|armadura|escudo|colete|peitoral da segunda chance|casaco de lodo|jaqueta de verissimo)( |$)/.test(name))return cursedFilters[2];
  if(/\barmas?\b/.test(kind)||/^(fuzil alheio|a primeira adaga|dupla obsessiva)( |$)/.test(name))return cursedFilters[1];
  return cursedFilters[4];
 }
 if(item.section==='Geral'&&(
  /item paranormal|catalisador ritualistico/.test(subtitle)||
  /^(componentes ritualisticos|catalisador ritualistico|amarras de |camera de aura paranormal|emissor de pulsos paranormais|escuta de ruidos paranormais|medidor de estabilidade da membrana|scanner de manifestacao paranormal)/.test(name)||
  paranormalNames.has(name)
 ))return cursedFilters[4];
 return '';
}
function catalogSection(item){return cursedGroup(item)?cursedSection:item.section;}
const sections=['Armas','Munições','Proteções','Geral','Itens Amaldiçoados'];
const mapCategory={'Armas':'Arma','Munições':'Munição','Proteções':'Proteção','Geral':'Geral','Itens Amaldiçoados':'Item Amaldiçoado'};
const items=[];
// Procedência de consulta: não confundir uma referência cadastrada com autorização ou revisão do original.
const basicCursedNameReferences={"Pérola de Sangue":148,"Coração Pulsante":148,"Coroa de Espinhos":148,"Seringa de Transfiguração":148,"Frasco de Vitalidade":148,"Amarras Mortais":148,"Vislumbre do Fim":149,"Casaco de Lodo":149,"Anéis do Elo Mental":149,"Lanterna Reveladora":149,"Crânio Espiral":149,"Frasco de Lodo":149,"Máscara das Pessoas nas Sombras":149,"Peitoral da Segunda Chance":150,"Pergaminho da Pertinácia":150,"Relógio de Arnaldo":150,"Talismã da Sorte":150,"Bateria Reversa":150,"Teclado de Conexão Neural":150,"Dedo Decepado":151,"Tela do Pesadelo":151,"Selos Paranormais":151,"Jaqueta de Veríssimo":151};
function itemPublication(item){
 const source=String(item?.source||'').trim(), n=norm(source);
 if(item?.isHomebrew||/homebrew|personalizado/.test(n))return 'Homebrew · conteúdo do usuário';
 if(n.includes('arquivos secretos'))return source+' · referência a conferir';
 if(n.includes('sobrevivendo ao horror'))return 'Sobrevivendo ao Horror · referência a conferir';
 if(n.includes('ordem paranormal')&&n.includes('v1.2')){const page=basicCursedNameReferences[item.name];return page?'Livro Básico · nome localizado na v1.3, p. '+page+' (PDF p. '+(page+10)+') · efeitos v1.2 ainda a conferir':'Livro Básico · referência v1.2; conferir compatibilidade com v1.3';}
 if(n.includes('ordem paranormal')&&n.includes('v1.3'))return 'Livro Básico · v1.3 · referência a conferir';
 if(source&&n!=='livro de regras')return source+' · referência a conferir';
 return 'Publicação de origem não confirmada';
}
function put(name,section,description,stats,spaces){
 if(items.some(x=>norm(x.name)===norm(name)&&x.section===section))return;
 items.push({name,section,description:String(description||''),subtitle:/^Arma\s+(?:simples|t[aá]tica|pesada)\s*·/i.test(String(description||''))?String(description):'',stats:stats||[],spaces:spaces||1});
}
put('Acha','Armas','Arma tática · Corpo a corpo · Duas mãos',[['Categoria','I'],['Dano','1d12'],['Crítico','×3'],['Tipo','Corte'],['Espaços','2']],2);
put('Arco','Armas','Arma simples · Disparo · Duas mãos',[['Categoria','0'],['Dano','1d6'],['Crítico','×3'],['Alcance','Médio'],['Tipo','Perfuração'],['Espaços','2'],['Munição','Flechas']],2);
put('Arco Composto','Armas','Arma tática · Disparo · Duas mãos',[['Categoria','I'],['Dano','1d10'],['Crítico','×3'],['Alcance','Médio'],['Tipo','Perfuração'],['Espaços','2'],['Munição','Flechas']],2);
put('Balestra','Armas','Arma tática · Disparo · Duas mãos',[['Categoria','I'],['Dano','1d12'],['Crítico','19'],['Alcance','Médio'],['Tipo','Perfuração'],['Espaços','2'],['Munição','Flechas']],2);
put('Bastão','Armas','Arma simples · Corpo a corpo · Uma mão',[['Categoria','0'],['Dano','1d6/1d8'],['Crítico','×2'],['Tipo','Impacto'],['Espaços','1']],1);
const basic={
 Armas:['Adaga','Machadinha','Facão','Martelo','Espada','Lança','Cutelo','Revólver','Pistola','Espingarda','Rifle','Submetralhadora','Fuzil','Metralhadora'],
 Munições:['Balas curtas','Balas longas','Cartuchos','Flechas'],
 Proteções:['Proteção Leve','Proteção Pesada','Escudo'],
 Geral:['Algemas','Lanterna','Mochila','Binóculos','Corda','Kit de Medicina','Kit de Tecnologia','Componentes Ritualísticos','Rádio','Ferramentas','Câmera','Pé de Cabra']
};
for(const [section,names] of Object.entries(basic)){if(section==='Armas'||section==='Munições')continue;for(const name of names)put(name,section,'Detalhes a conferir no livro de regras.',[],1);}
for(const model of (typeof NEX12_CATALOG!=='undefined'?NEX12_CATALOG:[])){
 const name=model[0],kind=String(model[1]||''),desc=String(model[2]||'');
 const label=norm(kind);
 const section=/amaldicoado|paranormal/.test(label)?'Itens Amaldiçoados':/municao|bala|cartucho|flecha/.test(label)?'Munições':/protecao|escudo|colete/.test(label)?'Proteções':/arma/.test(label)?'Armas':'Geral';
 const m=desc.match(/(?:espaços?)\s*:?\s*(\d+)|(\d+)\s*espaços?/i);
 const spaces=m?Number(m[1]||m[2]):1;
 const existing=items.find(x=>norm(x.name)===norm(name)&&x.section===section);
 if(existing){if(existing.description.startsWith('Detalhes a conferir'))existing.description=desc;continue}
 put(name,section,kind+'. '+desc,[['Espaços',String(spaces)]],spaces);
}
for(const record of [...(window.NEX_ITEM_BOOKS||[]),...(window.NEX_BASE_WEAPONS||[]),...(window.NEX_ITEM_COMPLEMENTS?.items||[]),...(window.NEX_ITEM_VARIANTS||[]),...(window.NEX_MISSING_EQUIPMENT||[]),...(window.NEX_BASE_CURSED||[])]){
 const existingSubtitle=items.find(x=>norm(x.name)===norm(record.name)&&x.section===record.section)?.subtitle||'';
 const item={name:record.name,section:record.section,description:record.description||'',subtitle:record.subtitle||existingSubtitle,stats:record.stats||[],spaces:record.spaces??1,source:record.source||''};
 const existing=items.find(x=>norm(x.name)===norm(item.name)&&x.section===item.section);
 if(existing)Object.assign(existing,item);
 else items.push(item);
}
// Referências de itens dos oito pacotes cadastrados de Arquivos Secretos.
// Não preenche estatísticas ausentes com valores arbitrários.
for(const entry of window.NEX_ARQUIVOS?.items||[]){
 if(!sections.includes(entry.section))continue;
 const existing=items.find(x=>norm(x.name)===norm(entry.name)&&x.section===entry.section&&norm(x.source)===norm(entry.source));
 const tier=entry.tier??entry.category;
 const missingParameters=tier==null||entry.spaces==null;
 const statsByKey=new Map((Array.isArray(entry.stats)?entry.stats:[]).map(row=>[norm(row[0]),row]));
 if(tier!=null)statsByKey.set('categoria',['Categoria',String(tier)]);
 if(entry.spaces!=null)statsByKey.set('espacos',['Espaços',String(entry.spaces)]);
 if(tier==null)statsByKey.set('categoria',['Categoria','A conferir']);
 if(entry.spaces==null)statsByKey.set('espacos',['Espaços','A conferir']);
 statsByKey.set('fonte',['Fonte',entry.source]);
 const record={name:entry.name,section:entry.section,description:entry.description||'',subtitle:entry.subtitle||'Arquivos Secretos',stats:[...statsByKey.values()],spaces:entry.spaces??null,source:entry.source,sourceMonth:entry.month,missingParameters};
 if(existing)Object.assign(existing,record);
 else items.push(record);
}
// Preenche cada descrição com seu texto específico; só gera resumo quando faltar conteúdo.
const bookDescriptions=window.NEX_ITEM_COMPLEMENTS?.descriptions||{};
for(const item of items){
 const key=Object.keys(bookDescriptions).find(k=>norm(k)===norm(item.name));
 if(key && !item.description)item.description=bookDescriptions[key];
 item.description=window.NEX_ITEM_DESCRIBE?.(item)||item.description||'';
}
// Classificações de jogo da tabela de equipamentos já cadastrados.
// A informação estruturada evita confundir a descrição ou o nome com proficiência.
const specialistWeaponClasses={
 'Baioneta':['Tática','Corpo a corpo','Leve'],
 'Faca Tática':['Tática','Corpo a corpo','Leve'],
 'Gancho de Carne':['Tática','Corpo a corpo','Leve'],
 'Bastão Policial':['Tática','Corpo a corpo','Uma mão'],
 'Picareta':['Tática','Corpo a corpo','Uma mão'],
 'Shuriken':['Tática','Arremesso','Leve'],
 'Pregador Pneumático':['Simples','Disparo','Uma mão'],
 'Estilingue':['Simples','Disparo','Duas mãos'],
 'Revólver Compacto':['Simples','Fogo','Leve'],
 'Pistola Pesada':['Tática','Fogo','Uma mão'],
 'Espingarda de Cano Duplo':['Tática','Fogo','Duas mãos'],
 'Espingarda Serrada':['Tática','Fogo','Uma mão'],
 'Rifle de Atirador Designado':['Tática','Fogo','Duas mãos']
};
for(const item of items){
 if(item.section!=='Armas')continue;
 const data=specialistWeaponClasses[item.name];
 if(data&&!/homebrew|personalizado/i.test(item.source||'')){
  item.subtitle=data.join(' · ');
  item.stats=[...(item.stats||[]).filter(x=>norm(x[0])!=='proficiencia'),['Proficiência','Armas '+({Tática:'táticas',Simples:'simples',Pesada:'pesadas'}[data[0]])]];
 }
}
items.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
// Proficiências aplicadas ao catálogo; também usadas pelo inventário ao equipar armas.
function weaponTraining(item){
 if(!item||!['Armas','Arma'].includes(String(item.section||item.category||'')))return {required:'',allowed:true};
 const normalized=s=>norm(s||'').replace(/[\u0300-\u036f]/g,'');
 const model=item.sourceMonth?null:(window.NEX_BASE_WEAPONS||[]).find(x=>norm(x.name)===norm(item.name));
 const fields=[item.nexInfo?.proficiency,item.proficiency,
 (item.stats||[]).find(x=>norm(x[0])==='proficiencia')?.[1],
 item.subtitle?.split('·')[0],model?.subtitle?.split('·')[0]];
 const proficiency=value=>{
  const token=normalized(value).trim();
  if(/^(?:armas? )?pesad[ao]s?$/.test(token))return 'Armas pesadas';
  if(/^(?:armas? )?tatic[ao]s?$/.test(token))return 'Armas táticas';
  if(/^(?:armas? )?simples$/.test(token))return 'Armas simples';
  return '';
 };
 const legacy=normalized([item.description,item.subtitle].filter(Boolean).join(' · '));
 const required=fields.map(proficiency).find(Boolean)||proficiency(legacy.match(/\barmas? (?:pesad[ao]s?|tatic[ao]s?|simples)\b/)?.[0])||proficiency(legacy.match(/\b(?:pesad[ao]s?|tatic[ao]s?|simples)\b/)?.[0])||'';
 const has=name=>typeof nexHasSheetPower==='function'&&nexHasSheetPower(name);
 const names=new Set(['Armas simples']);
 const cls=String(state.class||'');
 if(cls==='Combatente')names.add('Armas táticas');
 if(has('Armamento Pesado'))names.add('Armas pesadas');
 const kind=normalized(item.nexInfo?.kind||item.kind||item.subtitle?.split('·')[1]||model?.subtitle?.split('·')[1]);
 const firearm=/\bfogo\b/.test(kind);
 const other=/corpo\s*(?:a|-)\s*corpo|disparo/.test(kind);
 const tacticalFirearm=has('Balística Avançada')&&firearm;
 const tacticalOther=has('Ninja Urbano')&&!firearm&&other;
 for(const x of state.nexDefenseSelect?.extraProficiencies||[])names.add(x);
 if(required==='Armas táticas'&&state.origin==='Operário'&&item.name&&item.name===state.nexAutoChoices?.workWeapon)return {required,allowed:true};
 const ammo=item.nexInfo?.ammo||item.ammo||item.ammunition||(item.stats||[]).find(x=>norm(x[0])==='municao')?.[1];
 if(required==='Armas táticas'&&firearm&&/longa/i.test(ammo||'')&&typeof nexTrailIs==='function'&&nexTrailIs('Especialista','Atirador de Elite',10))return {required,allowed:true};
 const allowed=required==='Armas táticas'
   ? names.has(required)||tacticalFirearm||tacticalOther
   : (required?names.has(required):false);
 return {required,allowed};
}
window.NEX_WEAPON_PROFICIENCY=weaponTraining;
function homebrewItems(){
 const fromLibrary=typeof window.NEX51?.readLibrary==='function'?window.NEX51.readLibrary():[];
 const fromSheet=Array.isArray(state?.nex51Items)?state.nex51Items:[];
 const dedup=new Map();
 for(const record of [...fromLibrary,...fromSheet]){
  if(!record||record.type!=='item'||!record.name)continue;
  if(record.id&&dedup.has(record.id))continue;
  const category=String(record.category||'Geral');
  const section=/amaldiçoad/i.test(category)?'Itens Amaldiçoados':/muniç/i.test(category)?'Munições':/proteç/i.test(category)?'Proteções':/arma/i.test(category)?'Armas':'Geral';
  const grenade=section==='Geral'&&['Explosivos','Suporte'].includes(record.itemTag);
  dedup.set(record.id||record.name,{id:record.id,name:String(record.name),section,grenadeDefinition:grenade?{...record}:null,
   source:'Itens Homebrew',isHomebrew:true,containedRitual:window.D20XContainedRitual?.normalize(record.containedRitual)||null,
   subtitle:'Homebrew · '+category,
   description:String(record.description||'Item criado na biblioteca de homebrews.'),
   spaces:Number.isFinite(Number(record.itemSpaces??record.spaces))?Number(record.itemSpaces??record.spaces):1,
   stats:grenade?[['Categoria',record.itemTier||'0'],['Tipo da granada',record.itemTag],['Alcance',record.itemTag==='Suporte'?record.supportRange:record.cursedExplosiveRange],['Dano',record.itemTag==='Explosivos'?record.cursedExplosiveDamage:''],['Origem','Homebrew']].filter(([,v])=>v):[['Categoria',record.itemTier||'0'],...(record.containedRitual?.name?[['Ritual contido',record.containedRitual.name]]:[]),['Origem','Homebrew']]});
 }
 return [...dedup.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
}
const style=document.createElement('style');
style.id='nex-item-modal-styles';
style.textContent=[
'#sheetScreen .nexv16-catalog{display:none!important}',
'#sheetScreen #n16ItemFilters{display:flex!important;flex-wrap:wrap;overflow:visible;gap:7px;margin:10px 0 14px}',
'#sheetScreen #n16ItemFilters button{font-size:12px;padding:8px 12px}',
'#nexItemModal .nex-item-dialog{height:min(680px,calc(100dvh - 30px))!important;max-height:calc(100dvh - 30px)!important;min-height:0!important;overflow:hidden!important}',
'#nexItemModal .nex-item-top{flex:0 0 auto!important}',
'#nexItemModal .nex-item-tabs{display:flex!important;flex:0 0 auto!important;min-height:44px!important;overflow-x:auto!important;overflow-y:hidden!important}',
'#nexItemModal .nex-item-tab{display:inline-flex!important;align-items:center!important;min-height:42px!important;flex-shrink:0!important}',
'#nexItemModal .nex-item-category-label{flex:0 0 auto!important;min-height:28px!important}',
'#nexItemModal .nex-item-categories{display:flex!important;flex:0 0 auto!important;align-items:center!important;flex-wrap:wrap!important;min-height:44px!important;overflow:visible!important;gap:8px!important;padding:5px 18px 11px!important}',
'#nexItemModal .nex-item-category-button{display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;min-height:30px!important;line-height:16px!important}',
'#nexItemModal .nex-item-search-wrap{flex:0 0 auto!important;min-height:58px!important;padding:8px 16px!important}',
'#nexItemModal .nex-item-results{flex:1 1 0%!important;min-height:0!important;overflow-y:auto!important}',
'#nexItemModal .nex-item-count{font-size:11px;color:#c9a9ac;padding:3px 18px 9px;flex:0 0 auto!important}',
'@media(max-width:600px){#nexItemModal .nex-item-dialog{height:calc(100dvh - 8px)!important;max-height:calc(100dvh - 8px)!important}#nexItemModal .nex-item-categories{gap:5px!important;padding:5px 10px 9px!important}#nexItemModal .nex-item-category-button{padding:6px 8px!important;font-size:11px!important}}',
'#nexItemModal[hidden]{display:none!important}',
'#nexItemModal{position:fixed;inset:0;z-index:100030;display:grid;place-items:center;padding:12px;background:#000c;color:#fff;font-family:Arial,system-ui,sans-serif}',
'#nexItemModal *{box-sizing:border-box}',
'#nexItemModal .nex-item-dialog{width:min(960px,100%);max-height:87vh;background:#201f20;border-radius:4px;display:flex;flex-direction:column;box-shadow:0 20px 70px #000d}',
'#nexItemModal .nex-item-top{display:flex;justify-content:space-between;align-items:center;padding:20px 18px 11px}',
'#nexItemModal h2{font:bold 24px Arial,sans-serif;text-transform:none;letter-spacing:0;color:#fff}',
'#nexItemModal .nex-item-close{background:none;border:0;color:#fff;font-size:30px;line-height:1}',
'#nexItemModal .nex-item-tabs{display:flex;gap:23px;overflow-x:auto;white-space:nowrap;padding:0 18px;border-bottom:1px solid #414141}',
'#nexItemModal .nex-item-tab{background:none;color:#c8babb;border:0;border-bottom:2px solid transparent;padding:12px 0;font-size:14px}',
'#nexItemModal .nex-item-tab[aria-selected="true"]{color:#fff;border-bottom-color:#ef3948}',
'#nexItemModal .nex-item-category-label{padding:11px 18px 0;color:#cd9b9f;font-size:11px;letter-spacing:.07em;font-weight:700}',
'#nexItemModal .nex-item-categories{display:flex;gap:10px;overflow-x:auto;white-space:nowrap;padding:7px 18px 10px;scrollbar-width:thin}',
'#nexItemModal .nex-item-category-button{border:1px solid #5f4143;border-radius:3px;color:#e4c4c7;background:#181519;padding:7px 12px;font-size:12px}',
'#nexItemModal .nex-item-category-button[aria-selected="true"]{border-color:#ff5361;background:#a0333c;color:#fff}',
'#nexItemModal .nex-item-cursed-filters{display:flex;flex:0 0 auto;flex-wrap:wrap;gap:6px;padding:0 18px 9px}',
'#nexItemModal .nex-item-cursed-filters[hidden]{display:none!important}',
'@media(max-width:600px){#nexItemModal .nex-item-cursed-filters{padding:0 10px 7px;gap:5px}#nexItemModal .nex-item-cursed-filters button{font-size:11px;padding:5px 7px;min-height:27px!important}}',
'#nexItemModal .nex-item-search-wrap{padding:14px 16px 9px}',
'#nexItemModal #nexItemModalSearch{width:100%;border:0;border-radius:3px;background:#101010;color:#fff;height:42px;padding:8px 13px;font-size:16px}',
'#nexItemModal .nex-item-results{overflow-y:auto;flex:1;min-height:180px;padding:6px 16px 18px;overscroll-behavior:contain}',
'#nexItemModal .nex-item-card{margin-bottom:8px;background:#161616;border-radius:4px;overflow:hidden}',
'#nexItemModal .nex-item-card-header{display:grid;grid-template-columns:38px minmax(0,1fr) 45px;gap:10px;align-items:center;padding:9px 10px;min-height:67px}',
'#nexItemModal .nex-item-expand{border:0;background:none;color:#f94251;font-size:23px;cursor:pointer}',
'#nexItemModal .nex-item-name{font-size:18px;font-weight:750;color:#fff}',
'#nexItemModal .nex-item-desc{font-size:10px;font-style:italic;font-weight:bold;color:#ddd;margin-left:7px}',
'#nexItemModal .nex-item-meta{margin-top:7px;display:flex;gap:5px 14px;flex-wrap:wrap;font-size:12px}',
'#nexItemModal .nex-item-meta b{color:#f44755;font-weight:normal}',
'#nexItemModal .nex-item-plus{width:35px;height:35px;min-width:35px;min-height:35px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;padding:0;background:#ef3444;color:#fff;border:0;border-radius:3px;font-size:25px;line-height:1;cursor:pointer}',
'#nexItemModal .nex-item-plus:disabled{background:#29232e;border:1px solid #6c5759;color:#c2a5a7;opacity:1!important;cursor:not-allowed}',
'#nexItemModal .nex-item-plus .nex-lock-icon{display:block;width:20px;height:20px;min-width:20px;max-width:20px;max-height:20px;flex:none;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transform:none!important}',
'#nexItemModal .nex-item-detail{font-size:12px;color:#ddd;padding:5px 16px 16px 60px;line-height:1.5}',
'#nexItemModal .nex-item-detail[hidden]{display:none}',
'#nexItemModal .nex-item-detail-source{font-size:11px;font-weight:700;color:#df8b92;margin-bottom:7px}',
'#nexItemModal .nex-item-detail{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65}',
'#nexItemModal .nex-item-empty{color:#bbb;padding:24px;text-align:center}',
'body.nex-item-modal-open{overflow:hidden}',
'@media(max-width:600px){#nexItemModal{padding:4px}#nexItemModal .nex-item-dialog{max-height:98dvh}#nexItemModal h2{font-size:20px}#nexItemModal .nex-item-tabs{gap:17px;padding:0 12px}#nexItemModal .nex-item-card-header{grid-template-columns:28px minmax(0,1fr) 38px;gap:5px}#nexItemModal .nex-item-name{font-size:15px}#nexItemModal .nex-item-desc{display:block;margin:3px 0 0}#nexItemModal .nex-item-meta{font-size:11px;gap:4px 8px}#nexItemModal .nex-item-detail{padding-left:38px}}'
].join('\n');
document.head.appendChild(style);
const modal=document.createElement('div');modal.id='nexItemModal';modal.hidden=true;
modal.innerHTML='<section class="nex-item-dialog" role="dialog" aria-modal="true" aria-labelledby="nexItemModalTitle">'+
'<div class="nex-item-top"><h2 id="nexItemModalTitle">Adicionar Itens</h2><button class="nex-item-close" type="button" aria-label="Fechar">×</button></div>'+
'<div class="nex-item-tabs" role="tablist" aria-label="Tipo de item">'+sources.map((c,i)=>'<button type="button" class="nex-item-tab" role="tab" data-source="'+escape(c)+'" aria-selected="'+String(i===0)+'">'+escape(c)+'</button>').join('')+'</div>'+ 
'<div class="nex-item-category-label">CATEGORIAS</div>'+ 
'<div class="nex-item-categories" role="tablist" aria-label="Categorias de itens">'+sections.map((c,i)=>'<button type="button" class="nex-item-category-button" role="tab" data-cat="'+escape(c)+'" aria-selected="'+String(i===0)+'">'+escape(c)+'</button>').join('')+'</div>'+ 
'<div class="nex-item-cursed-filters" role="tablist" aria-label="Categorias de itens amaldiçoados" hidden>'+cursedFilters.map((c,i)=>'<button type="button" class="nex-item-category-button" role="tab" data-cursed="'+escape(c)+'" aria-selected="'+String(i===0)+'">'+escape(c)+'</button>').join('')+'</div>'+
'<div class="nex-item-search-wrap"><input type="search" id="nexItemModalSearch" placeholder="⌕  Buscar" aria-label="Buscar itens"></div>'+ 
'<div class="nex-item-count" id="nexItemCatalogCount" aria-live="polite"></div>'+ 
'<div id="nexItemModalResults" class="nex-item-results" aria-live="polite"></div>'+ 
'</section>';
document.body.appendChild(modal);
const search=by('nexItemModalSearch'),results=by('nexItemModalResults');
let selectedSource='Itens',selected='Armas',selectedCursed='Todos',lastFocus=null,renderedItems=[],markerAdded=null,markerAccepts=null;
const accessorySkillItem=i=>i.section==='Geral'&&/^(utensilio|vestimenta)$/.test(norm(i.name));
const accessorySkills=()=>SKILL_DATA.map(([name])=>name).filter(name=>!['Luta','Pontaria'].includes(name));
function render(){
 modal.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.source===selectedSource)));
 modal.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.cat===selected)));
 modal.querySelector('.nex-item-cursed-filters').hidden=selected!==cursedSection;
 modal.querySelectorAll('[data-cursed]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.cursed===selectedCursed)));
 const term=norm(search.value.trim());
 const visible=selectedSource==='Itens'?items:homebrewItems();
 const compatible=i=>{if(!markerAccepts)return true;const model=i.sourceMonth?null:(window.NEX_BASE_WEAPONS||[]).find(x=>norm(x.name)===norm(i.name));const subtitle=String(model?.subtitle||i.subtitle||'').split('·').map(x=>x.trim());return markerAccepts({name:i.name,category:mapCategory[i.section],quantity:1,spaces:i.spaces,nexInfo:{name:i.name,kind:subtitle[1]||'',wield:subtitle[2]||'',category:mapCategory[i.section]},detail:[i.description,...(i.stats||[]).map(x=>x.join(': '))].filter(Boolean).join(' · ')});};
 const list=visible.filter(i=>compatible(i)&&catalogSection(i)===selected&&(selected!==cursedSection||selectedCursed==='Todos'||cursedGroup(i)===selectedCursed)&&norm([i.name,norm(i.name)==='soqueira'?'Soco Inglês':'',i.description,i.subtitle,i.source,...i.stats.map(s=>s.join(' '))].join(' ')).includes(term));
 renderedItems=list;
 const countLabel=by('nexItemCatalogCount');
 if(countLabel)countLabel.textContent=list.length+' '+(list.length===1?'item encontrado':'itens encontrados')+' em '+(selected===cursedSection&&selectedCursed!=='Todos'?selectedCursed:selected)+' · '+selectedSource;
 results.innerHTML=list.length?list.map(item=>{
   const index=list.indexOf(item);
   const categoryStat=String((item.stats||[]).find(x=>norm(x[0])==='categoria')?.[1]||'0');
   const preview={name:item.name,category:mapCategory[item.section],quantity:1,spaces:item.spaces,nexInfo:{tier:categoryStat}};
   const itemProficiency=weaponTraining(item);
   const lacksProficiency=item.section==='Armas'&&!itemProficiency.allowed;
   const blocked=Boolean(item.missingParameters||lacksProficiency||(window.NEX_CARRY && !window.NEX_CARRY.canAddItem(preview)));
   const blockedByTier=window.NEX_CARRY && !window.NEX_CARRY.isMundane() && window.NEX_CARRY.tier(preview)>0 && (window.NEX_CARRY.prestige().limits[window.NEX_CARRY.tier(preview)-1]||0)<=0;
   return '<article class="nex-item-card" data-item-index="'+index+'"><div class="nex-item-card-header">'+
   '<button type="button" class="nex-item-expand" data-expand="'+index+'" aria-expanded="false" aria-label="Detalhes do item">⌄</button>'+
   '<div><span class="nex-item-name">'+escape(norm(item.name)==='soqueira'?'Soco Inglês (Soqueira)':item.name)+'</span><span class="nex-item-desc">'+escape(item.subtitle||item.source||'Item')+' · '+escape(item.source||'')+'</span>'+ 
   '<div class="nex-item-meta">'+(item.stats.length?item.stats.map(m=>'<span><b>'+escape(m[0])+':</b> '+escape(m[1])+'</span>').join(''):'<span><b>Espaços:</b> '+item.spaces+'</span>')+'</div></div>'+
   '<button type="button" class="nex-item-plus" data-add="'+index+'" '+(blocked?'disabled title="'+(item.missingParameters?'Categoria ou espaços a conferir':lacksProficiency?(itemProficiency.required?'Exige proficiência: '+itemProficiency.required:'Proficiência da arma não cadastrada'):(blockedByTier?'Categoria indisponível nesta patente':'Limite de categoria ou carga atingido'))+'"':'')+' aria-label="'+(blocked?'Bloqueado: ':'Adicionar ')+escape(item.name)+'">'+(blocked?'<svg class="nex-lock-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>':'+')+'</button></div>'+
   (accessorySkillItem(item)?'<label style="display:flex;align-items:center;gap:8px;padding:8px 12px;flex-wrap:wrap">Perícia <select data-accessory-skill required style="flex:1;min-width:120px;background:#191c21;color:inherit;border:1px solid #a92837;border-radius:4px;padding:6px"><option value="">Selecionar perícia</option>'+accessorySkills().map(n=>'<option value="'+escape(n)+'">'+escape(n)+'</option>').join('')+'</select></label>':'')+
   '<div class="nex-item-detail" hidden><div class="nex-item-detail-source">Fonte: '+escape(itemPublication(item))+'</div><div>'+escape(selectedSource==='Itens'?(window.NEX_BASIC_ITEM_SUMMARY?.(item)||window.NEX_COMPACT_ABILITY_TEXT?.(item.description||window.NEX_ITEM_DESCRIBE?.(item)||'Descrição personalizada não cadastrada.')?.summary||(item.description||window.NEX_ITEM_DESCRIBE?.(item)||'Descrição personalizada não cadastrada.')):(item.description||window.NEX_ITEM_DESCRIBE?.(item)||'Descrição personalizada não cadastrada.'))+'</div>'+(selectedSource==='Itens'?'<details class="nex-ability-extra" style="margin:6px 0"><summary style="color:#f04455;font-weight:700;cursor:pointer">Mais informações</summary><div>Consulte a publicação oficial para conferir as regras completas, condições e limitações.</div></details>':'')+(window.NEX_LOCAL_RULE_NOTE?.('item:'+String(item.source||'')+'|'+item.name,escape)||'')+'</div></article>';
 }).join(''):'<div class="nex-item-empty">'+(markerAccepts?'Nenhum equipamento compatível nesta categoria.':selectedSource==='Itens Homebrew'?'Nenhum item homebrew nesta categoria. Cadastre um na biblioteca Homebrew.':'Nenhum item encontrado nesta categoria.')+'</div>';
}
function open(options={}){lastFocus=document.activeElement;markerAdded=typeof options?.onAdded==='function'?options.onAdded:null;markerAccepts=typeof options?.accepts==='function'?options.accepts:null;selectedSource='Itens';selected=Object.hasOwn(mapCategory,options?.section)?options.section:'Armas';selectedCursed='Todos';search.value='';render();modal.hidden=false;document.body.classList.add('nex-item-modal-open');search.focus();}
function close(){markerAdded=null;markerAccepts=null;modal.hidden=true;document.body.classList.remove('nex-item-modal-open');lastFocus?.focus?.();}
function add(index){
 const item=renderedItems[index];if(!item)return;
 const skillControl=results.querySelector('[data-item-index="'+index+'"] [data-accessory-skill]');
 const accessorySkill=accessorySkillItem(item)?String(skillControl?.value||''):'';
 if(accessorySkillItem(item)&&!accessorySkills().includes(accessorySkill)){toast('Escolha a perícia antes de adicionar.');skillControl?.focus();return;}
 if(item.missingParameters){toast('Categoria ou espaços não cadastrados. Confira a publicação antes de adicionar.');return;}
 const requirement=weaponTraining(item);
 if(item.section==='Armas'&&!requirement.allowed){
  toast(requirement.required?'Exige proficiência: '+requirement.required+'.':'A proficiência desta arma não está cadastrada. Configure-a antes de adicionar.');
  render();return;
 }
 if(!Array.isArray(state.items))state.items=[];
 if(state.items.length>=100){toast('Limite de 100 itens no inventário.');return;}
 
 const getStat=(name)=>String((item.stats||[]).find(x=>norm(x[0])===norm(name))?.[1]||'');
 const bestWeapon=item.sourceMonth?null:(window.NEX_BASE_WEAPONS||[]).find(x=>norm(x.name)===norm(item.name));
 const s=String(bestWeapon?.subtitle||item.subtitle||'').split('·').map(x=>x.trim());
 const crit=getStat('Crítico').replace(/\s/g,'');
 const nexInfo={
   name:item.name,category:mapCategory[item.section],quantity:1,spaces:item.spaces,
   proficiency:(()=>{const p=norm(s[0]);return /(?:^|\s)tatica(?:$|\s)/.test(p)?'Armas Táticas':/(?:^|\s)simples(?:$|\s)/.test(p)?'Armas Simples':/(?:^|\s)pesada(?:$|\s)/.test(p)?'Armas Pesadas':''})(),
   kind:s[1]||'',wield:s[2]||'',damage:getStat('Dano'),secondary:'',
   critical:crit.match(/^\d{2}/)?.[0]||'20',
   multiplier:crit.match(/[x×](\d+)/i)?.[1]||'2',damageType:getStat('Tipo'),
   range:getStat('Alcance')||'—',tier:getStat('Categoria')||'0',upgrades:'',
   description:String(item.description||''),image:'',catalogSource:String(item.source||''),catalogSection:String(item.section||'')
 };
 if(accessorySkill)nexInfo.accessorySkill=accessorySkill;
 const contained=window.D20XContainedRitual?.normalize(item.containedRitual);if(contained)nexInfo.containedRitual=contained;
 const gd=item.grenadeDefinition;if(gd){const support=gd.itemTag==='Suporte';Object.assign(nexInfo,{tag:gd.itemTag,baseTier:gd.itemTier||'0',tier:gd.itemTier||'0',damage:support?'':gd.cursedExplosiveDamage||'',secondary:support?'':gd.cursedExplosiveSecondary||'',secondaryDamage:support?'':gd.cursedExplosiveSecondary||'',secondaryType:gd.cursedExplosiveSecondaryType||'Normal',range:(support?gd.supportRange:gd.cursedExplosiveRange)||'',image:gd.image||'',effectBonuses:[]});}
 if(!window.NEX_CARRY?.canAddItem({name:item.name,category:mapCategory[item.section],quantity:1,spaces:item.spaces,nexInfo})){toast('Este item está bloqueado pelo limite de carga ou de categoria da patente.');render();return;}
 const record={...(gd?{nexSheetExplosive:true,nexMeusBebesDefinition:{...gd,effectBonuses:[]}}:{}),id:'nexitem_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6),name:norm(item.name)==='soqueira'?'Soco Inglês (Soqueira)':item.name,quantity:1,category:mapCategory[item.section],spaces:item.spaces,description:nexInfo.description,nexInfo,detail:[item.description,...item.stats.map(m=>m.join(': '))].filter(Boolean).join(' · ').slice(0,2000)};
 if(markerAccepts&&!markerAccepts(record)){toast('Este equipamento não é compatível com o marcador.');return;}
 state.items.push(record);
 renderInventory();save();render();toast(item.name+' adicionado ao inventário.');
 if(markerAdded?.(record)===true)close();
}
modal.addEventListener('click',event=>{
 if(event.target===modal){close();return;}
 const button=event.target.closest('button');if(!button)return;
 if(button.classList.contains('nex-item-close')){close();return;}
 if(button.dataset.source){selectedSource=button.dataset.source;search.value='';render();return;}
 if(button.dataset.cat){selected=button.dataset.cat;selectedCursed='Todos';search.value='';render();return;}
 if(button.dataset.cursed){selectedCursed=button.dataset.cursed;search.value='';render();return;}
 if(button.dataset.add!==undefined){add(Number(button.dataset.add));return;}
 if(button.dataset.expand!==undefined){
  const card=button.closest('.nex-item-card'),detail=card.querySelector('.nex-item-detail');
  detail.hidden=!detail.hidden;button.setAttribute('aria-expanded',String(!detail.hidden));
 }
});
search.addEventListener('input',render);
document.addEventListener('keydown',event=>{
 if(modal.hidden)return;
 if(event.key==='Escape'){event.preventDefault();close();return;}
 if(event.key==='Tab'){
  const focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled])')].filter(x=>x.offsetParent!==null);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
});
const addButton=by('addItem');
if(addButton){addButton.onclick=event=>{event.preventDefault();event.stopPropagation();open();};addButton.textContent='+ Adicionar';}
window.NEX_ITEM_CATALOG={open,close,items,isParanormal(item){if(!item)return false;const model=items.find(x=>norm(x.name)===norm(item.name)&&(!item.nexInfo?.catalogSource||x.source===item.nexInfo.catalogSource))||items.find(x=>norm(x.name)===norm(item.name));return !!model&&cursedGroup(model)===cursedFilters[4];}};
})();
