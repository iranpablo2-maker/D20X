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
const RITUAL_SUMMARIES={"Amaldiçoar Arma":"Imbui uma arma com a influência do elemento escolhido, tornando seus ataques sobrenaturais.","Compreensão Paranormal":"Favorece a interpretação sobrenatural de informações que normalmente seriam incompreensíveis.","Enfeitiçar":"Influência paranormal capaz de alterar a disposição de uma pessoa.","Perturbação":"Interfere na percepção e nas ações de um alvo por meio do Conhecimento.","Ouvir os Sussurros":"Busca respostas em manifestações sutis do Conhecimento, nem sempre fáceis de interpretar.","Tecer Ilusão":"Manifesta uma imagem ou som ilusório para confundir a percepção dos observadores.","Terceiro Olho":"Ajuda a perceber presenças e manifestações paranormais ocultas.","Amaldiçoar Tecnologia":"Interfere sobrenaturalmente no desempenho de um equipamento tecnológico.","Coincidência Forçada":"Manipula a probabilidade para favorecer ações do personagem.","Eletrocussão":"Canaliza Energia na forma de uma descarga elétrica contra um alvo.","Embaralhar":"Produz duplicatas ilusórias que tornam mais difícil atingir o conjurador.","Luz":"Produz iluminação sobrenatural para revelar espaços escuros.","Polarização Caótica":"Manifesta fenômenos magnéticos que alteram a posição de objetos metálicos.","Cicatrização":"Acelera a recuperação física de ferimentos por meio da Morte.","Consumir Manancial":"Reúne energia de Morte em uma reserva temporária para proteger o conjurador.","Decadência":"Transmite a deterioração da Morte a um alvo.","Definhar":"Enfraquece a capacidade física de um alvo por influência da Morte.","Espirais da Perdição":"Espalha um efeito debilitante de Morte sobre alvos na área.","Nuvem de Cinzas":"Cria uma cortina de cinzas que prejudica a visibilidade.","Arma Atroz":"Fortalece uma arma de combate próximo com a agressividade de Sangue.","Armadura de Sangue":"Reveste o corpo com uma proteção paranormal de Sangue.","Corpo Adaptado":"Modifica temporariamente a resistência do corpo a condições ambientais.","Distorcer Aparência":"Altera traços visíveis do corpo de alguém por meio de Sangue.","Fortalecimento Sensorial":"Intensifica temporariamente os sentidos do personagem.","Ódio Incontrolável":"Desperta uma agressividade sobrenatural que influencia o combate.","Cinerária":"Manifesta névoa de Medo ligada à realização de outros rituais.","Aprimorar Mente":"Eleva temporariamente capacidades intelectuais por meio do Conhecimento.","Detecção de Ameaças":"Auxilia a perceber perigos e intenções hostis próximos.","Esconder dos Olhos":"Oculta uma presença da percepção comum.","Invadir Mente":"Atinge a mente de um alvo com uma influência paranormal.","Localização":"Usa Conhecimento para buscar a posição de algo ou alguém.","Chamas do Caos":"Manipula o fogo por meio de Energia paranormal.","Contenção Fantasmagórica":"Cria um efeito de Energia que restringe a movimentação.","Dissonância Acústica":"Produz uma perturbação sonora capaz de desorientar.","Sopro do Caos":"Provoca manifestações imprevisíveis de Energia sobre o ambiente.","Tela de Ruído":"Cria uma proteção reativa de Energia contra impactos.","Desacelerar Impacto":"Diminui a velocidade ou o impacto de um movimento brusco.","Eco Espiral":"Reproduz consequências passadas de um efeito ligado à Morte.","Paradoxo":"Provoca um fenômeno temporal de Morte que afeta uma área.","Miasma Entrópico":"Espalha uma presença de Morte associada à deterioração.","Velocidade Mortal":"Acelera temporariamente o movimento sob influência da Morte.","Aprimorar Físico":"Intensifica temporariamente capacidades físicas pelo Sangue.","Descarnar":"Afeta a integridade física de um alvo pela influência de Sangue.","Flagelo de Sangue":"Usa Sangue para produzir uma punição sobrenatural.","Hemofagia":"Absorve vitalidade de um alvo por meio de Sangue.","Transfusão Vital":"Transfere vitalidade entre seres afetados pelo ritual.","Proteção contra Rituais":"Cria uma defesa ligada ao Medo contra manifestações ritualísticas.","Rejeitar Névoa":"Dissipa ou afasta a influência de uma névoa paranormal.","Alterar Memória":"Modifica recordações de um alvo através de Conhecimento.","Contato Paranormal":"Estabelece uma conexão sobrenatural para obter informação.","Mergulho Mental":"Permite examinar pensamentos ou experiências mentais.","Vidência":"Revela informações além das disponíveis pelos sentidos comuns.","Convocação Instantânea":"Transporta para perto um objeto ou recurso previamente vinculado.","Salto Fantasma":"Altera rapidamente a posição de alguém por meio de Energia.","Transfigurar Água":"Transforma temporariamente as propriedades da água.","Transfigurar Terra":"Transforma temporariamente as propriedades da terra e das rochas.","Âncora Temporal":"Fixa ou altera a relação de um alvo com a passagem do tempo.","Poeira da Podridão":"Espalha uma deterioração sobrenatural associada à Morte.","Tentáculos de Lodo":"Manifesta tentáculos de substância paranormal para atingir ou restringir.","Zerar Entropia":"Interfere na degradação ou na passagem do tempo de um alvo.","Ferver Sangue":"Produz uma reação sobrenatural de Sangue dentro do alvo.","Forma Monstruosa":"Transforma temporariamente a forma física do conjurador.","Purgatório":"Torna uma região especialmente perigosa sob a influência do Sangue.","Vomitar Pestes":"Manifesta uma infestação sobrenatural relacionada ao Sangue.","Dissipar Ritual":"Interfere em uma manifestação ritualística para encerrá-la.","Controle Mental":"Impõe uma influência direta sobre decisões ou movimentos de outra mente.","Inexistir":"Apaga ou suprime a existência percebida de um alvo.","Possessão":"Permite interferir no controle de outro corpo por meio do Conhecimento.","Alterar Destino":"Em reação, altera a probabilidade de um resultado desfavorável.","Deflagração de Energia":"Libera uma manifestação intensa e destrutiva de Energia.","Teletransporte":"Desloca instantaneamente um alvo entre posições.","Convocar o Algoz":"Manifesta uma entidade vinculada à Morte.","Distorção Temporal":"Altera a percepção ou passagem do tempo em determinada região.","Fim Inevitável":"Manifesta a influência definitiva e implacável da Morte.","Capturar o Coração":"Interfere sobrenaturalmente na vitalidade de um alvo.","Invólucro de Carne":"Forma uma proteção ou estrutura de carne paranormal.","Vínculo de Sangue":"Estabelece uma ligação sobrenatural entre seres.","Canalizar o Medo":"Direciona a influência do Medo para produzir uma manifestação.","Conhecendo o Medo":"Conecta o conjurador a conhecimentos próprios do Medo.","Lâmina do Medo":"Manifesta uma arma ou corte paranormal ligado ao Medo.","Medo Tangível":"Dá forma perceptível a manifestações de Medo.","Presença do Medo":"Projeta uma manifestação intensa de Medo ao redor do conjurador."};

const circleAccess=()=>typeof nex12RitualAllowed==='function'?nex12RitualAllowed():1;
const canonical=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ritualMetaKey=r=>[canonical(r.name),canonical(r.element),Number(r.circle)||1].join('|');
const RITUAL_METADATA=new Map((window.NEX_RITUAL_META||[]).map(r=>[ritualMetaKey(r),r]));
const ritualMetaFor=r=>RITUAL_METADATA.get(ritualMetaKey(r))||{};
function usefulRitualText(value){
  const text=String(value||'').trim();
  return text&&!/^(?:Ritual de .+Confira os campos|Recurso ficcional de jogo|Consulte a publicação)/i.test(text)&&!/Confira os campos mecânicos/i.test(text)?text:'';
 }
 const ritualGuideFor=r=>usefulRitualText(window.NEX_RITUAL_GUIDES?.[ritualMetaKey(r)]?.description);

const special={
 'Alterar Destino':{execution:'Reação',range:'Pessoal',target:'Você',duration:'Instantânea',description:'Em reação, concede +15 à Defesa contra um ataque ou a um teste de resistência.',verdadeiro:'(+5 PE) A forma Verdadeira permite estender o benefício a um aliado em alcance curto.'},
 'Cicatrização':{description:'Acelera a recuperação dos ferimentos de um personagem.'},
 'Terceiro Olho':{description:'Ajuda a perceber manifestações paranormais normalmente ocultas.'},
 'Luz':{description:'Faz um objeto iluminar o ambiente ao redor.'},
 'Embaralhar':{description:'Cria imagens duplicadas que dificultam identificar o alvo real.'},
 'Tecer Ilusão':{description:'Manifesta uma imagem ou som ilusório.'}
};
function catalogue(){
 const result=BASE.map((b,i)=>({...b,key:'base:'+i,...special[b.name],...ritualMetaFor(b),description:ritualGuideFor(b)||special[b.name]?.description||RITUAL_SUMMARIES[b.name]||'',summaryKind:'Resumo de consulta; efeitos condicionais podem exigir conferência.'}));
 for(const r of window.NEX_SAH?.rituals||[]){
   if(!r?.name)continue;
   result.push({name:r.name,circle:Number(r.circle)||1,element:r.element||'Conhecimento',source:'Sobrevivendo ao Horror',description:ritualGuideFor(r)||usefulRitualText(r.description)||RITUAL_SUMMARIES[r.name]||'',key:'sah:'+r.name,...ritualMetaFor(r)});
 }
 for(const r of window.NEX_ARQUIVOS?.rituals||[]){
   if(!r?.name)continue;
   result.push({name:r.name,circle:Number(r.circle)||1,element:r.element||'Conhecimento',source:'Arquivos Secretos · '+r.month+'/2026 · p. '+r.page,
     description:ritualGuideFor(r)||usefulRitualText(r.description)||RITUAL_SUMMARIES[r.name]||'',ritualType:r.ritualType||'Suporte',otherElement:r.otherElement||'',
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
 const isCustom=/^(?:Homebrew|Personalizado)$/i.test(src)&&!String(record.catalogKey||'').startsWith('base:')&&!String(record.catalogKey||'').startsWith('sah:');
 const catalog=catalogue();
 const match=catalog.find(x=>x.key===record.catalogKey)||(!isCustom?catalog.find(x=>x.source===src&&x.name===record.name&&x.element===record.element&&x.circle===Number(record.circle)):undefined);
 const official=!!match&&!/^(?:Homebrew|Personalizado)$/i.test(match.source||'');
 const resolved={...match,...record,source:record.source||match?.source||src};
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
controls.innerHTML='<div class="nex-ritual-top"><button class="btn primary" type="button" id="nexRitualAddButton">Adicionar</button><div class="nex-ritual-dt">DT DE RITUAIS <output id="nexRitualDT">—</output></div></div><div class="nex-ritual-bottom"><button type="button" class="btn" id="nexRitualNewButton">Novo Ritual</button><label>Bônus de DT <input type="number" id="nexRitualDTBonus" min="-50" max="50" step="1" value="0"></label></div><p class="nex-ritual-hint">DT = 10 + limite de PE por turno + Presença + bônus. O teste de Custo do Paranormal usa outra DT.</p>';
root.insertBefore(controls,list);
const dialog=document.createElement('dialog');dialog.id='nexRitualDialog';dialog.setAttribute('aria-label','Selecionar ou editar ritual');
dialog.innerHTML='<header><strong id="nexRitualDialogTitle">Adicionar ritual</strong><button type="button" class="btn" id="nexRitualDialogClose">✕</button></header><div id="nexRitualSelector"><div class="nex-ritual-filter"><input type="search" id="nexRitualSearch" placeholder="Buscar ritual..." aria-label="Buscar ritual"><select id="nexRitualSource" aria-label="Livro"><option value="Todos">Todos os livros</option><option>Livro básico</option><option>Sobrevivendo ao Horror</option><option value="Arquivos Secretos">Arquivos Secretos</option><option>Homebrew</option></select><select id="nexRitualCircleFilter" aria-label="Círculo"><option value="">Todos os círculos</option><option value="1">1º círculo</option><option value="2">2º círculo</option><option value="3">3º círculo</option><option value="4">4º círculo</option></select><select id="nexRitualTypeFilter" aria-label="Tipo de ritual"><option value="">Todos os tipos</option><option value="Dano">Dano</option><option value="Cura">Cura</option><option value="Suporte">Suporte</option></select></div><div id="nexRitualChoices" class="nex-ritual-choices"></div></div><form id="nexRitualEditor" hidden><input id="nexRitualEditId" type="hidden"><label>Nome<input id="nexRitualName" required maxlength="90"></label><div class="nex-ritual-fields"><label>Elemento<select id="nexRitualElement"><option>Conhecimento</option><option>Energia</option><option>Morte</option><option>Sangue</option><option>Medo</option></select></label><label>Círculo<select id="nexRitualCircle"><option value="1">1º</option><option value="2">2º</option><option value="3">3º</option><option value="4">4º</option></select></label><label>Execução<input id="nexRitualExecution" maxlength="80" placeholder="Ex.: Padrão"></label><label>Alcance<input id="nexRitualRange" maxlength="80" placeholder="Ex.: Pessoal"></label><label>Alvo<input id="nexRitualTarget" maxlength="90"></label><label>Duração<input id="nexRitualDuration" maxlength="90"></label><label>Resistência<input id="nexRitualResistance" maxlength="100"></label></div><div class="nex-ritual-fields"><label>Tipo de efeito<select id="nexRitualType"><option value="">Automático (catálogo)</option><option value="Dano">Dano</option><option value="Cura">Cura</option><option value="Buff">Suporte/Buff</option><option value="Dano + Cura">Dano + Cura</option></select></label><label>Dados Normal<input id="nexRitualDice" maxlength="24" placeholder="Ex.: 2d8+2"></label><label>Dados Discente<input id="nexRitualDiscenteDice" maxlength="24" placeholder="Ex.: 3d8+3"></label><label>Dados Verdadeiro<input id="nexRitualVerdadeiroDice" maxlength="24" placeholder="Ex.: 8d8+8"></label></div><label>Resumo e anotações<textarea id="nexRitualDescription" rows="5" maxlength="2000"></textarea></label><label>Aprimoramento Discente<textarea id="nexRitualDiscente" rows="2" maxlength="1000"></textarea></label><label>Aprimoramento Verdadeiro<textarea id="nexRitualVerdadeiro" rows="2" maxlength="1000"></textarea></label><button class="btn primary" type="submit">Salvar ritual</button></form>';
const typeFilterStyle=document.createElement('style');
typeFilterStyle.textContent='#nexRitualSelector .nex-ritual-filter{display:flex;flex-wrap:wrap;gap:8px}#nexRitualSelector .nex-ritual-filter input{flex:2 1 180px;min-width:140px}#nexRitualSelector .nex-ritual-filter select{flex:1 1 125px;min-width:115px}';
document.head.append(typeFilterStyle);
document.body.append(dialog);
function show(){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.open=true;}
function close(){if(typeof dialog.close==='function')dialog.close();else dialog.open=false;}
function ritualTypes(r){
 const key=[canonical(r.name),canonical(r.element),Number(r.circle)||1].join('|');
 const data=window.NEX_RITUAL_EFFECTS?.[key];
 if(Array.isArray(data?.categories)&&data.categories.length)return data.categories;
 const type=String(r.ritualType||data?.type||'Suporte');
 return type==='Dano + Cura'?['Dano','Cura']:[type==='Buff'?'Suporte':type];
}
function renderChoices(){
 const q=canonical($('nexRitualSearch').value.trim()),src=$('nexRitualSource').value,circle=$('nexRitualCircleFilter').value,kind=$('nexRitualTypeFilter').value;
 const options=catalogue().filter(r=>(src==='Todos'||(src==='Arquivos Secretos'?String(r.source||'').startsWith('Arquivos Secretos'):r.source===src))&&(!circle||String(r.circle)===circle)&&(!kind||ritualTypes(r).includes(kind))&&(!q||canonical(r.name+' '+r.element+' '+r.source).includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.circle-b.circle);
 $('nexRitualChoices').innerHTML=options.length?options.map(r=>{
  const locked=state.class==='Ocultista'&&r.circle>circleAccess();
  const already=state.rituals.some(x=>x.catalogKey===r.key);
  return '<div class="nex-ritual-option"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.element)+' · '+esc(r.circle)+'º círculo · '+esc(r.source)+'</small>'+(window.NEX_RITUAL_PUBLICATION?.(r)?'<small>'+esc(window.NEX_COMPACT_ABILITY_TEXT?.(r.description||r.note||'')?.summary||r.description||r.note||'Consulte a publicação oficial.')+'</small>':'')+'</div><button type="button" data-r-key="'+esc(r.key)+'" '+(locked||already?'disabled':'')+' class="btn sm">'+(already?'Adicionado':locked?'Bloqueado':'Adicionar')+'</button></div>';
 }).join(''):'<p class="nex-ritual-hint">Nenhum ritual encontrado.</p>';
}
function openSelector(){$('nexRitualEditor').hidden=true;$('nexRitualSelector').hidden=false;$('nexRitualDialogTitle').textContent='Adicionar ritual';renderChoices();show();}
function openEditor(r=null){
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
 if(state.class==='Ocultista'&&template.circle>circleAccess())return;
 if(state.rituals.length>=100){toast('Limite de 100 rituais na ficha.');return;}
 state.rituals.push({id:'nr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:template.name,circle:template.circle,element:template.element,extra:0,note:template.description||'',catalogKey:template.key,source:template.source,execution:template.execution||'',range:template.range||'',target:template.target||'',duration:template.duration||'',resistance:template.resistance||'',discente:template.discente||'',verdadeiro:template.verdadeiro||'',ritualType:template.ritualType||'',ritualDice:template.ritualDice||'',discenteDice:template.discenteDice||'',verdadeiroDice:template.verdadeiroDice||''});
 save();render();close();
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
function render(){
 // Sincroniza a ficha com Conjurar ao adicionar, editar ou remover um ritual.
 const refreshCasting=()=>window.NEX_RITUAL_TOOLS?.refresh?.();
 const can=typeof nex12CanShowRituals==='function'?nex12CanShowRituals():true;
 if(typeof nex12UpdateTabVisibility==='function')nex12UpdateTabVisibility();
 $('nexRitualDT').textContent=ritualDT();
 $('nexRitualDTBonus').value=String(Number(state.ritualDtBonus)||0);
 if(!can){list.innerHTML='<p class="nex-ritual-hint">Acesso a rituais depende de classe ou habilidade específica.</p>';refreshCasting();return;}
 list.innerHTML=(state.rituals||[]).length?state.rituals.map(r=>{
  const d=metadata(r),cost=Math.max(1,(costByCircle[Number(r.circle)]||1)+Math.max(0,Number(r.extra)||0)-(typeof nexRitualPowerReduction==='function'?nexRitualPowerReduction(r,d):0));
  const blocked=state.class==='Ocultista'&&Number(r.circle)>circleAccess();
  return '<article class="nex-ritual-card" data-ritual-element="'+esc(String(r.element||'Conhecimento').trim())+'"><details><summary><span class="nex-ritual-arrow">⌃</span>'+nexRitualArtHTML(r)+'<strong>'+esc(r.name)+'</strong></summary>'+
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
 }).join(''):'<p class="nex-ritual-hint">Nenhum ritual aprendido. Clique em Adicionar para escolher um.</p>';
 refreshCasting();
}
$('nexRitualAddButton').addEventListener('click',openSelector);
$('nexRitualNewButton').addEventListener('click',()=>openEditor());
$('nexRitualDialogClose').addEventListener('click',close);
$('nexRitualSearch').addEventListener('input',renderChoices);
$('nexRitualSource').addEventListener('change',renderChoices);
$('nexRitualCircleFilter').addEventListener('change',renderChoices);
$('nexRitualTypeFilter').addEventListener('change',renderChoices);
$('nexRitualChoices').addEventListener('click',e=>{
 const button=e.target.closest('[data-r-key]');if(!button||button.disabled)return;
 const r=catalogue().find(x=>x.key===button.dataset.rKey);if(r)addRecord(r);
});
$('nexRitualDTBonus').addEventListener('change',e=>{state.ritualDtBonus=Math.max(-50,Math.min(50,Number(e.target.value)||0));save();render();});
list.addEventListener('click',e=>{
 const edit=e.target.closest('[data-ritual-edit]'),del=e.target.closest('[data-ritual-remove]');
 if(edit){const r=state.rituals.find(x=>String(x.id)===edit.dataset.ritualEdit);if(r)openEditor(r);}
 if(del){state.rituals=state.rituals.filter(x=>String(x.id)!==del.dataset.ritualRemove);save();render();}
});
$('nexRitualEditor').addEventListener('submit',e=>{
 e.preventDefault();
 const id=$('nexRitualEditId').value;
 const values={name:$('nexRitualName').value.trim().slice(0,90),element:$('nexRitualElement').value,circle:Number($('nexRitualCircle').value),execution:$('nexRitualExecution').value.trim(),range:$('nexRitualRange').value.trim(),target:$('nexRitualTarget').value.trim(),duration:$('nexRitualDuration').value.trim(),resistance:$('nexRitualResistance').value.trim(),note:$('nexRitualDescription').value.trim(),discente:$('nexRitualDiscente').value.trim(),verdadeiro:$('nexRitualVerdadeiro').value.trim(),ritualType:$('nexRitualType').value,ritualDice:$('nexRitualDice').value.trim(),discenteDice:$('nexRitualDiscenteDice').value.trim(),verdadeiroDice:$('nexRitualVerdadeiroDice').value.trim()};
 if(!values.name)return;
 if(state.class==='Ocultista'&&values.circle>circleAccess()){toast('Círculo não liberado para este NEX.');return;}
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
 if(!template||state.rituals.length>=100||state.rituals.some(x=>x.catalogKey===key||(x.name===template.name&&x.element===template.element&&Number(x.circle)===Number(template.circle))))return false;
 // Aquisição concedida por poder, independente do acesso de círculo da classe.
 state.rituals.push({id:'nr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:template.name,circle:template.circle,element:template.element,extra:0,note:template.description||'',catalogKey:template.key,source:template.source,execution:template.execution||'',range:template.range||'',target:template.target||'',duration:template.duration||'',resistance:template.resistance||'',discente:template.discente||'',verdadeiro:template.verdadeiro||'',ritualType:template.ritualType||'',ritualDice:template.ritualDice||'',discenteDice:template.discenteDice||'',verdadeiroDice:template.verdadeiroDice||''});
 save();render();return true;
};
window.NEX_LEARN_TRAIL_RITUAL=name=>{
 const trail={'Canalizar o Medo':'Conduíte','Conhecendo o Medo':'Graduado','Presença do Medo':'Intuitivo','Medo Tangível':'Flagelador','Lâmina do Medo':'Lâmina Paranormal'}[name];
 if(!trail||typeof nexTrailIs!=='function'||!nexTrailIs('Ocultista',trail,99)||state.rituals.length>=100||state.rituals.some(x=>x.name===name))return false;
 const template=catalogue().find(r=>r.name===name&&r.element==='Medo'&&Number(r.circle)===4);
 if(!template)return false;
 const before=state.rituals.length;addRecord(template);
 return state.rituals.length>before;
};
nex12RenderRitualList=render;
render();
})();