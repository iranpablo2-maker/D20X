/* NEX: catálogo de modificações e maldições aplicáveis a cada item de RPG.
   Resumos de efeitos; efeitos contextuais permanecem sob decisão do mestre. */
(function(){
'use strict';
const entries=[
 {id:'certeira',name:'Certeira',on:['melee','ranged'],note:'+2 em testes de ataque.',attackBonus:2},
 {id:'cruel',name:'Cruel',on:['melee','ranged'],note:'+2 no dano principal.',damageBonus:2},
 {id:'perigosa',name:'Perigosa',on:['melee','ranged'],note:'Margem de crítico aumenta em 2.',criticalRangeBonus:2},
 {id:'discreta_arma',name:'Discreta',on:['melee','ranged','firearm'],note:'Item mais fácil de ocultar e ocupa 1 espaço a menos.',spaceReduction:1},
 {id:'tatica',name:'Tática',on:['melee','ranged','firearm'],note:'Permite sacar como ação livre.',manual:true},
 {id:'alongada',name:'Alongada',on:['firearm'],note:'+2 em ataques com esta arma.',attackBonus:2},
 {id:'calibre_grosso',name:'Calibre Grosso',on:['firearm'],note:'Acrescenta um dado do mesmo tipo ao dano principal. Exige munição compatível.',extraDamageDice:1},
 {id:'compensador',name:'Compensador',on:['firearm'],requiresAutomatic:true,note:'Benefício em disparo automático.',manual:true},
 {id:'ferrolho_automatico',name:'Ferrolho Automático',on:['firearm'],note:'Torna a arma automática.',manual:true},
 {id:'mira_laser',name:'Mira Laser',on:['firearm'],note:'Margem de crítico aumenta em 2.',criticalRangeBonus:2},
 {id:'mira_telescopica',name:'Mira Telescópica',on:['firearm'],note:'Altera alcance; confira a regra.',manual:true},
 {id:'silenciador',name:'Silenciador',on:['firearm'],note:'Efeito de furtividade conforme o livro.',manual:true},
 {id:'visao_calor',name:'Visão de Calor',on:['firearm'],note:'Efeito sobre camuflagem conforme o livro.',manual:true},
 {id:'dum_dum',name:'Dum Dum',on:['ammo'],onlyNames:/balas?\s+(curtas?|longas?)/i,note:'+1 no multiplicador de crítico da arma vinculada.',criticalMultiplierBonus:1},
 {id:'explosiva',name:'Explosiva',on:['ammo'],onlyNames:/balas?\s+(curtas?|longas?)/i,note:'+2d6 de dano adicional na arma vinculada.',extraDamage:'2d6'},
 {id:'antibombas',name:'Antibombas',on:['armorHeavy'],note:'Proteção pesada: +5 nos testes de resistência contra efeitos de área.',manual:true},
 {id:'blindada',name:'Blindada',on:['armorHeavy'],note:'Proteção pesada: eleva a RD a 5 e aumenta a carga em 1 espaço.',spaceIncrease:1,manual:true},
 {id:'discreta_protecao',name:'Discreta',on:['armorLight'],incompatible:['reforcada'],note:'Proteção leve: diminui a carga em 1 espaço e concede +5 para ocultá-la com Crime, mesmo sem treinamento. Incompatível com Reforçada.',spaceReduction:1,manual:true},
 {id:'reforcada',name:'Reforçada',on:['armorLight','armorHeavy'],incompatible:['discreta_protecao'],note:'Acrescenta +2 à Defesa e 1 espaço à carga. Incompatível com Discreta.',spaceIncrease:1,defenseBonus:2},
 {id:'aprimorado',name:'Aprimorado',on:['accessory'],note:'Melhora o bônus de perícia do acessório.',manual:true},
 {id:'discreto_acessorio',name:'Discreto',on:['accessory'],note:'Acessório mais fácil de ocultar e ocupa 1 espaço a menos.',spaceReduction:1,manual:true},
 {id:'funcao_adicional',name:'Função Adicional',on:['accessory'],note:'Escolha uma perícia adicional com o mestre.',manual:true},
 {id:'instrumental',name:'Instrumental',on:['accessory'],note:'O acessório funciona como um kit de perícia.',manual:true}
];
const curseEntries=[
 {id:'antielemento',name:'Antielemento',element:'Conhecimento',on:['melee','ranged','firearm']},
 {id:'energetica',name:'Energética',element:'Energia',on:['melee','ranged','firearm'],note:'Quando ativada por 2 PE, +5 no ataque, dano de Energia e ignora RD.'},
 {id:'sanguinaria',name:'Sanguinária',element:'Sangue',on:['melee','ranged','firearm'],note:'Aplica sangramento cumulativo; em crítico fornece 2d10 PV temporários (controle manual).'},
 {id:'lancinante',name:'Lancinante',element:'Sangue',on:['melee','ranged','firearm'],note:'+1d8 Sangue, multiplica no crítico.',criticalExtraDamage:'1d8',damageElement:'Sangue'},
 {id:'repulsora',name:'Repulsora',element:'Morte',on:['melee','ranged','firearm'],note:'+2 Defesa enquanto empunhada; +5 ao bloquear por 2 PE.',defenseBonus:2},
 {id:'vibrante',name:'Vibrante',element:'Energia',on:['melee','ranged','firearm'],note:'Concede Ataque Extra ou reduz seu custo conforme habilidades do personagem (controle manual).'},
 {id:'consumidora',name:'Consumidora',element:'Morte',on:['melee','ranged','firearm'],note:'Alvo fica lento ao ser atingido; pode gastar 2 PE para imobilizar (controle manual).'},
 {id:'erosiva',name:'Erosiva',element:'Morte',on:['melee','ranged','firearm'],note:'+1d8 de dano de Morte em cada ataque; efeito especial exige 2 PE.',extraDamage:'1d8',damageElement:'Morte'},
 {id:'abascanta',name:'Abascanta',element:'Conhecimento',on:['armorLight','armorHeavy'],note:'+5 em resistência contra rituais; refletir ritual requer ação e PE (controle manual).'},
 {id:'profetica',name:'Profética',element:'Conhecimento',on:['armorLight','armorHeavy']},
 {id:'sombria',name:'Sombria',element:'Conhecimento',on:['armorLight','armorHeavy'],note:'+5 em Furtividade com a proteção equipada.',skillBonus:{Furtividade:5}},
 {id:'cinetica',name:'Cinética',element:'Energia',on:['armorLight','armorHeavy'],note:'+2 Defesa e resistência a dano enquanto equipada.',defenseBonus:2,damageReductionLight:2,damageReductionHeavy:5},
 {id:'lepida',name:'Lépida',element:'Energia',on:['armorLight','armorHeavy']},
 {id:'carisma',name:'Carisma',element:'Conhecimento',on:['accessory'],note:'+1 em testes baseados em Presença.',presenceTestBonus:1},
 {id:'conjuracao',name:'Conjuração',element:'Conhecimento',on:['accessory']},
 {id:'escudo_mental',name:'Escudo Mental',element:'Conhecimento',on:['accessory']}
];
const curseDescriptions={
  "antielemento": "Escolha o elemento contra o qual a arma será especialmente eficaz. O benefício depende do elemento escolhido; registre essa escolha na sessão.",
  "energetica": "Ao ativar por 2 PE, a arma recebe +5 no ataque, passa a causar dano de Energia e ignora resistência a dano durante a ativação.",
  "sanguinaria": "Atingir inimigos pode provocar sangramento cumulativo. Em acertos críticos, também pode conceder pontos de vida temporários ao portador.",
  "lancinante": "Acrescenta dano de Sangue aos ataques. Esse dado adicional também é multiplicado quando ocorre um crítico.",
  "repulsora": "A arma oferece bônus de Defesa enquanto empunhada. O portador ainda pode gastar PE para melhorar um bloqueio.",
  "vibrante": "Facilita realizar ataques adicionais, interagindo com a habilidade Ataque Extra. Consulte os custos e requisitos aplicáveis ao personagem.",
  "consumidora": "Os golpes enfraquecem a movimentação do alvo. Um gasto adicional de PE pode imobilizá-lo, conforme as condições da regra.",
  "erosiva": "Acrescenta dano de Morte ao ataque. Possui um efeito especial adicional que exige gasto de PE e resolução conforme a regra.",
  "abascanta": "A proteção oferece resistência aprimorada contra efeitos de rituais e permite uma reação especial contra conjurações, conforme os requisitos.",
  "profetica": "A proteção concede um efeito ligado à percepção antecipada de perigos. Sua utilização depende das condições e ações descritas no livro.",
  "sombria": "A proteção favorece ações furtivas, concedendo bônus em testes de Furtividade enquanto estiver equipada.",
  "cinetica": "Concede +2 em Defesa e RD 2 em proteção leve ou escudo, ou RD 5 em proteção pesada.",
  "lepida": "Concede +10 em Atletismo e +3m de deslocamento. Ao gastar 2 PE, até o final do turno desconsidera terreno difícil, ganha deslocamento de escalada igual ao terrestre e não sofre dano por quedas de até 9m.",
  "carisma": "Aumenta Presença em 1, sem conceder PE adicionais.",
  "conjuracao": "O acessório armazena um ritual de 1º círculo. Enquanto o empunha, pode conjurá-lo; caso já conheça esse ritual, o custo é reduzido em 1 PE.",
  "escudo_mental": "Concede resistência a dano mental 10."
};
for(const curse of curseEntries){curse.description=curseDescriptions[curse.id]||curse.note||'Consulte as regras para os efeitos desta maldição.';}
const elements=['Sangue','Morte','Energia','Conhecimento','Medo'];
const order=['0','I','II','III','IV'];
const index=Object.fromEntries(order.map((x,i)=>[x,i]));
const clean=v=>String(v??'').trim();
const norm=v=>clean(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function typeOf(item){
 const c=clean(item.category),name=norm(item.name),kind=norm([item.kind,item.proficiency,item.wield,item.detail].filter(Boolean).join(' '));
 if(c==='Geral'&&/^(soqueira|soco ingles)( \(soqueira\))?$/.test(name))return 'melee';
 if(c==='Arma')return /fogo|firearm/.test(kind)?'firearm':/disparo|arremesso|arco|besta/.test(kind)?'ranged':'melee';
 if(c==='Munição')return 'ammo';
 if(c==='Proteção')return /pesada/.test(name+' '+kind)?'armorHeavy':'armorLight';
 if(c==='Geral' && /utensil|vestimenta|acessorio/.test(name+' '+kind))return 'accessory';
 return 'unsupported';
}
function eligible(entry,item){
 if(!entry.on.includes(typeOf(item)))return false;
 if(entry.onlyNames&&!entry.onlyNames.test(clean(item.name)))return false;
 if(entry.requiresAutomatic&&!/automatic/.test(norm([item.kind,item.name,item.detail].join(' '))))return false;
 return true;
}
const improvements=entries;
const curses=curseEntries;
function options(item){return {improvements:entries.filter(x=>eligible(x,item)),curses:curseEntries.filter(x=>eligible(x,item)),kind:typeOf(item)}}
const unique=xs=>[...new Set((Array.isArray(xs)?xs:[]).map(clean).filter(Boolean))];
const oppressive=(a,b)=>[['Sangue','Conhecimento'],['Conhecimento','Energia'],['Energia','Morte'],['Morte','Sangue']].some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
function calculate(item){
 const allowed=options(item);
 const ids=unique(item.modifiers).filter(id=>allowed.improvements.some(x=>x.id===id));
 const customImprovements=unique(item.customImprovements).map(x=>x.slice(0,80));
 const kept=[], invalid=[];
 for(const raw of Array.isArray(item.curses)?item.curses:[]){
  const found=allowed.curses.find(x=>x.id===raw?.id || (norm(x.name)===norm(raw?.name)&&x.element===raw?.element));
  if(!found){invalid.push(clean(raw?.name||raw?.id));continue;}
  if(kept.some(x=>x.id===found.id)){invalid.push(found.name);continue;}
  if(kept.some(x=>oppressive(x.element,found.element))){invalid.push(found.name);continue;}
  kept.push({id:found.id,name:found.name,element:found.element});
 }
 const mods=ids.map(id=>entries.find(x=>x.id===id));
 const selectedCurses=kept.map(x=>curseEntries.find(y=>y.id===x.id)).filter(Boolean);
 const conflicting=mods.some(x=>x.incompatible?.some(id=>ids.includes(id)));
 const tier=clean(item.baseTier||item.tier||'0').toUpperCase();
 const ix=index[tier]??0;
 const increase=ids.length+customImprovements.length+(kept.length?kept.length+1:0);
 const spaces=Number(item.spaces)||0;
 const reduction=mods.reduce((n,x)=>n+(x.spaceReduction||0),0);
 const growth=mods.reduce((n,x)=>n+(x.spaceIncrease||0),0);
 return {modifiers:ids,customImprovements,curses:kept,baseTier:tier,categoryIncrease:increase,
 effectiveTier:order[Math.min(4,ix+increase)],overLimit:ix+increase>4,invalidCurses:invalid,
 conflicting,invalidModifiers:unique(item.modifiers).filter(id=>!ids.includes(id)),
 attackBonus:mods.reduce((n,x)=>n+(x.attackBonus||0),0),
 damageBonus:mods.reduce((n,x)=>n+(x.damageBonus||0),0),
 criticalRangeBonus:mods.reduce((n,x)=>n+(x.criticalRangeBonus||0),0),
 criticalMultiplierBonus:mods.reduce((n,x)=>n+(x.criticalMultiplierBonus||0),0),
 extraDamageDice:mods.reduce((n,x)=>n+(x.extraDamageDice||0),0),
 extraDamage:[...mods,...selectedCurses].map(x=>x.extraDamage).filter(Boolean).join('+'),
 criticalExtraDamage:selectedCurses.map(x=>x.criticalExtraDamage).filter(Boolean).join('+'),
 specialNotes:selectedCurses.map(x=>x.note).filter(Boolean),
 defenseBonus:mods.reduce((n,x)=>n+(x.defenseBonus||0),0)+kept.reduce((n,x)=>n+(curseEntries.find(y=>y.id===x.id)?.defenseBonus||0),0),
 presenceBonus:kept.reduce((n,x)=>n+(curseEntries.find(y=>y.id===x.id)?.presenceBonus||0),0),
 presenceTestBonus:selectedCurses.reduce((n,x)=>n+(x.presenceTestBonus||0),0),
 damageReduction:kept.reduce((n,x)=>{const c=curseEntries.find(y=>y.id===x.id);return n+(typeOf(item)==='armorHeavy'?(c?.damageReductionHeavy||0):(c?.damageReductionLight||0))},0),
 skillBonuses:kept.reduce((a,x)=>{const c=curseEntries.find(y=>y.id===x.id);for(const [key,val] of Object.entries(c?.skillBonus||{}))a[key]=(a[key]||0)+val;return a},{}),
 effectiveSpaces:Math.max(0,spaces-reduction+growth),
 notes:mods.filter(x=>x.manual).map(x=>x.note)};
}
function equippedBonuses(items){
 const output={defense:0,presence:0,presenceTestBonus:0,damageReduction:0,skills:{}};
 for(const item of Array.isArray(items)?items:[]){
  if(!item?.equipped||!(Number(item.quantity??1)>0))continue;
  const d={...item,...(item.nexInfo||{}),name:item.name,category:item.category};
  const calc=calculate({...d,baseTier:d.baseTier||d.tier||'0'});
  output.defense+=calc.defenseBonus;
  output.presence+=calc.presenceBonus;
  output.presenceTestBonus+=calc.presenceTestBonus;
  output.damageReduction+=calc.damageReduction;
  for(const [key,val] of Object.entries(calc.skillBonuses))output.skills[key]=(output.skills[key]||0)+val;
  if(d.category==='Geral'&&/^(utensilio|vestimenta)$/.test(norm(d.name))&&typeof d.accessorySkill==='string'&&d.accessorySkill&&!['Luta','Pontaria'].includes(d.accessorySkill)){const bonus=calc.modifiers.includes('aprimorado')?5:2;output.skills[d.accessorySkill]=Math.max(output.skills[d.accessorySkill]||0,bonus);}
 }
 const marker=window.D20X_MARKER?.passives?.();if(marker){output.defense+=Number(marker.defense)||0;output.presence+=Number(marker.presence)||0;output.damageReduction+=Number(marker.damageReduction)||0;for(const [key,val] of Object.entries(marker.skills||{}))output.skills[key]=(output.skills[key]||0)+(Number(val)||0);}
 return output;
}
const displayImprovement={"certeira":"Acrescenta +2 ao campo de ataque do RPG.","cruel":"Acrescenta +2 ao dano principal da ficha.","perigosa":"Amplia em 2 a margem de crítico do equipamento.","discreta_arma":"Reduz a carga do item em um espaço e oferece benefício de ocultação na regra de RPG.","tatica":"Altera o custo de ação para acessar o equipamento no inventário.","alongada":"Aplica +2 ao campo de ataque do equipamento elegível no RPG.","calibre_grosso":"Acrescenta um dado ao dano principal na ficha, sujeito aos requisitos do catálogo.","compensador":"Modificação com efeito específico de combate fictício; consulte a publicação.","ferrolho_automatico":"Habilita a característica automática do equipamento na ficha de RPG.","mira_laser":"Amplia em 2 a margem de crítico cadastrada no RPG.","mira_telescopica":"Modifica o campo de alcance do equipamento conforme a regra de jogo.","silenciador":"Modificação associada a testes de furtividade do RPG; confira a regra.","visao_calor":"Modificação que interfere nas condições de camuflagem do cenário fictício.","dum_dum":"Acrescenta 1 ao multiplicador de crítico do equipamento vinculado no RPG.","explosiva":"Acrescenta dados de dano de jogo ao equipamento vinculado; confira a ficha.","antibombas":"Proteção pesada concede +5 em resistências a efeitos de área elegíveis.","blindada":"A RD da proteção pesada passa a 5 e a carga aumenta em um espaço.","discreta_protecao":"Reduz um espaço de carga da proteção leve e oferece benefício em Crime na regra de ocultação. Incompatível com Reforçada.","reforcada":"Aumenta Defesa em 2 e carga em um espaço. Incompatível com Discreta.","aprimorado":"Eleva o bônus da perícia associada ao acessório.","discreto_acessorio":"Reduz a carga do acessório em um espaço e modifica as condições de ocultação no RPG.","funcao_adicional":"Adiciona uma perícia compatível, escolhida com o mestre.","instrumental":"Permite utilizar o acessório como kit de perícia."},displayCurse={"antielemento":"Vincula a maldição a um elemento escolhido para aplicar seu efeito de jogo correspondente.","energetica":"Ativação paranormal que modifica ataque, tipo de dano de RPG e resistência elegível mediante PE.","sanguinaria":"Aplica efeitos cumulativos de condição e pode conceder PV temporários em críticos do RPG.","lancinante":"Adiciona um dado de Sangue ao dano de jogo, incluído no cálculo do crítico.","repulsora":"Melhora a Defesa com o item equipado e libera um benefício de bloqueio mediante PE.","vibrante":"Interage com Ataque Extra, oferecendo uma opção de ataque adicional na mecânica fictícia.","consumidora":"Aplica restrições de movimento ao alvo do RPG, com opção adicional mediante PE.","erosiva":"Adiciona dano de Morte à rolagem e oferece um efeito paranormal adicional.","abascanta":"Melhora a proteção contra rituais e oferece uma reação especial elegível.","profetica":"Concede um benefício de percepção antecipada de ameaças do cenário.","sombria":"A proteção equipada oferece benefício em Furtividade.","cinetica":"Concede +2 em Defesa e RD conforme a proteção: 2 para leve ou escudo, 5 para pesada.","lepida":"Acrescenta +10 em Atletismo e 3 m ao deslocamento do personagem; pode oferecer movimento especial mediante PE.","carisma":"Eleva Presença em 1 sem aumentar os PE.","conjuracao":"Armazena um ritual de 1º círculo; se já conhecido, sua conjuração custa 1 PE a menos.","escudo_mental":"Concede RD 10 contra dano mental."};
window.NEX_ITEM_MODIFIER_SUMMARY=(entry,kind)=>entry?((kind==='curse'?displayCurse:displayImprovement)[entry.id]||entry.description||entry.note||''):'';
window.NEX_ITEM_MODS=Object.freeze({improvements,curses,elements,order,typeOf,eligible,options,calculate,oppressive,equippedBonuses});
})();
