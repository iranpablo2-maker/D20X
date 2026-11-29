/* Local source references. No PDF content is hosted or extracted here. */
(function(){
"use strict";
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const base={
134:"Alterar Destino|Alterar Memória|Amaldiçoar Arma|Amaldiçoar Tecnologia|Âncora Temporal",
135:"Aprimorar Físico|Aprimorar Mente|Arma Atroz|Armadura de Sangue|Canalizar o Medo|Capturar o Coração",
136:"Chamas do Caos|Cicatrização|Cinerária|Coincidência Forçada|Compreensão Paranormal",
137:"Conhecendo o Medo|Consumir Manancial|Contato Paranormal|Contenção Fantasmagórica",
138:"Controle Mental|Convocação Instantânea|Convocar o Algoz|Corpo Adaptado",
139:"Decadência|Definhar|Deflagração de Energia|Desacelerar Impacto|Descarnar",
140:"Detecção de Ameaças|Dissipar Ritual|Dissonância Acústica|Distorção Temporal|Distorcer Aparência",
141:"Eco Espiral|Eletrocussão|Embaralhar|Enfeitiçar",
142:"Esconder dos Olhos|Espirais da Perdição|Ferver Sangue|Fim Inevitável",
143:"Flagelo de Sangue|Forma Monstruosa|Fortalecimento Sensorial|Hemofagia",
144:"Inexistir|Invadir Mente|Invólucro de Carne",
145:"Lâmina do Medo|Localização|Luz|Medo Tangível",
146:"Mergulho Mental|Miasma Entrópico|Nuvem de Cinzas|Ódio Incontrolável",
147:"Ouvir os Sussurros|Paradoxo|Perturbação",
148:"Poeira da Podridão|Polarização Caótica|Possessão",
149:"Presença do Medo|Proteção contra Rituais|Purgatório|Rejeitar Névoa|Salto Fantasma",
150:"Sopro do Caos|Tecer Ilusão",
151:"Tela de Ruído|Teletransporte|Tentáculos de Lodo|Terceiro Olho",
152:"Transfigurar Água|Transfigurar Terra|Transfusão Vital|Velocidade Mortal",
153:"Vidência|Vínculo de Sangue|Vomitar Pestes|Zerar Entropia"};
const horror={49:"Esfolar",50:"Sede de Adrenalina|Odor da Caçada",51:"Martírio de Sangue|Apagar as Luzes",52:"Língua Morta",53:"Fedor Pútrido|Singularidade Temporal",54:"Desfazer Sinapses|Aurora da Verdade",55:"Relembrar Fragmento|Pronunciar Sigilo",56:"Overclock|Tremeluzir",57:"Mutar|Milagre Ionizante"};
const map=(rows)=>Object.fromEntries(Object.entries(rows).flatMap(([page,names])=>names.split("|").map(name=>[norm(name),Number(page)])));
const rituals={basico:map(base),sah:map(horror)};
const months=["janeiro","fevereiro","marco","abril","maio","junho","julho","setembro"];
const sectionPages={
basico:{ritual:134,origin:26,ability:34,power:124,threat:188,item:61,curse:154,modifier:70},
sah:{ritual:49,origin:8,ability:15,power:47,threat:125,item:38,curse:58}
};
const allSah=()=>{const s=window.NEX_SAH||{};return [s.origins,s.generalPowers,s.paranormal,s.items,s.rituals].flatMap(x=>Array.isArray(x)?x:[]);};
const allArchives=()=>{const s=window.NEX_ARQUIVOS||{};return [s.origins,s.powers,s.items,s.rituals,s.rules,s.members,s.trails].flatMap(x=>Array.isArray(x)?x:[]);};
function reference(name,source,kind,extra={}){
const n=norm(name);let src=String(source||"");let s=norm(src);if(/homebrew|personalizado|mundano/.test(s)||extra.isHomebrew)return null;
let book=months.find(m=>s.includes("arquivos secretos")&&s.includes(m))||(/sobrevivendo|horror/.test(s)?"sah":"basico");
const explicitSource=/livro basico|livro de regras|ordem paranormal|sobrevivendo|arquivos secretos/.test(s);
if(!explicitSource&&kind!=="threat"){
 const same=x=>[x?.name,x?.ability].some(v=>norm(v)===n);
 const as=window.NEX_ARQUIVOS||{};const archivePool=kind==='item'?(as.items||[]):kind==='ritual'?(as.rituals||[]):kind==='rule'?(as.rules||[]):allArchives();
 const matches=archivePool.filter(same),h=allSah().find(same);const a=matches.length===1&&!h?matches[0]:null;
 if(a?.source){src=a.source;s=norm(src);book=months.find(m=>s.includes(m))||book;}
 else if(h&&!matches.length){book="sah";src="Sobrevivendo ao Horror";s=norm(src);}else if(matches.length){return {name,book:"arquivos",page:0,exact:false};}
}
if(/arquivos secretos/.test(s)&&!months.some(m=>s.includes(m)))return {name,book:"arquivos",page:0,exact:false};
if(kind==="ritual"){const direct=rituals[book]?.[n];if(direct)return {name,book,page:direct,exact:true};}
const pageMatch=src.match(/(?:\bp\.?|página|pagina)\s*[:.]?\s*(\d+)/i);
if(Number(extra.pdfPage)>0)return {name,book,page:Number(extra.pdfPage),exact:true};
let p=Number(extra.page||pageMatch?.[1]||0);
if(p>0){p+=book==="basico"?10:book==="sah"?1:book==="fevereiro"?-1:0;return {name,book,page:p,exact:true};}
if(kind==="ability"){if(s.startsWith("origem:"))kind="origin";else if(s.includes("paranormal"))kind="power";}
if(kind==="item"&&/amaldi[cç]oad/.test(norm(extra.section)))kind="curse";
return {name,book,page:sectionPages[book]?.[kind]||0,exact:false};
}
// Referências informativas: não usa páginas genéricas nem assume que um ritual sem fonte é oficial.
window.NEX_RITUAL_PUBLICATION=function(record){
 const src=String(record?.source||'').trim(),key=String(record?.catalogKey||record?.key||'');
 const name=norm(record?.name);
 if(!name||/homebrew|personalizado/i.test(src)||key.startsWith('hb:'))return '';
 if(/^livro b[aá]sico$/i.test(src)||key.startsWith('base:')){
  const p=rituals.basico[name];
  return 'Livro Básico'+(p?' · página cadastrada '+p+' (a conferir)':' · página a conferir');
 }
 if(/^sobrevivendo ao horror$/i.test(src)||key.startsWith('sah:')){
  const p=rituals.sah[name];
  return 'Sobrevivendo ao Horror'+(p?' · página cadastrada '+p+' (a conferir)':' · página a conferir');
 }
 if(/^Arquivos Secretos/i.test(src)||key.startsWith('arquivos:')){
  const candidates=(window.NEX_ARQUIVOS?.rituals||[]).filter(x=>norm(x.name)===name&&norm(x.element)===norm(record.element)&&Number(x.circle)===Number(record.circle));
  const exact=candidates.find(x=>key==='arquivos:'+x.month+':'+x.name||(x.source&&norm(x.source)===norm(src)));
  const match=exact||(candidates.length===1?candidates[0]:null);
  return match?(match.source||'Arquivos Secretos · '+match.month+'/2026 · p. '+match.page)+' (a conferir)':'Arquivos Secretos · edição e página a conferir';
 }
 return '';
};
window.NEX_SOURCE_REFERENCE=reference;
window.NEX_SOURCE_LINK=()=>'';
})();