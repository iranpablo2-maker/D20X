/* NEX | Rolagens de ameaças e NPCs: interpretação segura de expressões,
   diferenciação explícita entre testes de d20 e dano, sem eval. */
(function(){
 'use strict';
 const icon='<img class="nex-dice20-icon" src="./d20x-d20-icon.svg?v=20261120geometricd20v1" alt="" aria-hidden="true">';
 const style=document.createElement('style');
 style.textContent=[
 '.nex-roll20-btn{display:inline-flex;gap:5px;align-items:center;justify-content:center;vertical-align:middle;border:1px solid #63414b;border-radius:6px;background:#1b151a;color:#f5e9ee;padding:3px 5px;min-height:27px;cursor:pointer;font-size:11px}',
 '.nex-roll20-btn:hover{border-color:#e36579;background:#3d1b29}',
 '.nex-dice20-icon{width:29px;height:29px;object-fit:contain;display:inline-block;vertical-align:middle;pointer-events:none;background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;box-shadow:none!important}',
 '#nex-roll20-stack{position:fixed;left:56px;right:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px));top:auto;z-index:2147483000;display:flex;flex-direction:column-reverse;gap:7px;width:min(320px,calc(100vw - 28px));max-height:55dvh;pointer-events:none}',
 '@media(max-width:600px){#nex-roll20-stack{left:50%;right:auto;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(320px,calc(100vw - 24px))}}',
 '.nex-roll20-toast{pointer-events:auto;display:grid;grid-template-columns:34px minmax(0,1fr) 45px;align-items:center;gap:8px;min-height:77px;padding:10px;background:#251c20;color:#f8f4f6;border-left:2px solid #c93650;border-radius:5px;box-shadow:0 10px 30px #0009;font:12px/1.35 system-ui,Arial,sans-serif;position:relative}',
 '.nex-roll20-gem{width:24px;height:29px;margin:auto;background:#e53355;clip-path:polygon(50% 0%,94% 22%,94% 77%,50% 100%,6% 77%,6% 22%)}',
 '.nex-roll20-name{font-size:13px;font-weight:750;margin:0 18px 2px 0;overflow-wrap:anywhere}',
 '.nex-roll20-expression{color:#d6c4cd;font-size:11px;line-height:1.25;overflow-wrap:anywhere}',
 '.nex-roll20-breakdown{margin-top:6px;color:#c9b7c1;font-size:10px;overflow-wrap:anywhere}',
 '.nex-roll20-number{font-size:27px;font-weight:850;text-align:center;font-variant-numeric:tabular-nums}',
 '.nex-roll20-close{position:absolute;top:4px;right:7px;z-index:2;color:#eee;border:0;background:transparent;border-radius:4px;cursor:pointer;font-size:18px;line-height:1;padding:1px 3px}',
 '.nex-roll20-toast.nex-natural-20{border-left-color:#36b96a;background:#14291d}.nex-natural-20 .nex-roll20-number,.nex-natural-20 .nex-roll20-name{color:#75ed9e}.nex-natural-20 .nex-roll20-gem{background:#36b96a}',
 '.nex-roll20-toast.nex-natural-1{border-left-color:#e53945;background:#31161a}.nex-natural-1 .nex-roll20-number,.nex-natural-1 .nex-roll20-name{color:#ff737d}.nex-natural-1 .nex-roll20-gem{background:#e53945}',
 '.nex-roll20-close:focus-visible,.nex-roll20-btn:focus-visible{outline:2px solid #ff879c;outline-offset:2px}'
 ].join('\n');
 document.head.append(style);
 const escape=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 // Aceita prefixos ("Teste Luta") e descritores de dano ("corte", "Sangue").
 // Termos: 1d8+20 corte +2d8 Sangue. Não executa texto arbitrário.
 function parse(input){
  const text=String(input||'').trim().replace(/[−–]/g,'-');
  if(!text||text.length>360)return null;
  const dice=/\b(\d{0,2})\s*d\s*(100|20|12|10|8|6|4|3|2)\b/gi;
  const found=[...text.matchAll(dice)];
  if(!found.length||found.length>12)return null;
  const start=found[0].index;
  const parts=[];let totalDice=0;
  let lastEnd=start;
  for(let i=0;i<found.length;i++){
   const item=found[i];
   const between=text.slice(lastEnd,item.index);
   let sign=1;
   if(i>0){
    const prefix=between.match(/([+-])\s*$/);
    const additiveDamage=/\b(?:morte|mental|sangue|energia|conhecimento|medo|corte|impacto|perfura(?:ç|c)[aã]o|bal[ií]stico|fogo|frio|qu[ií]mico|eletricidade)\s+e\s*$/i.test(between);
    if(!prefix&&!additiveDamage)return null; // Não soma alternativas ambíguas.
    sign=prefix?.[1]==='-'?-1:1;
   }else if(/-\s*$/.test(text.slice(0,item.index)))sign=-1;
   const count=Number(item[1]||1),sides=Number(item[2]);
   if(count<1||count>30||totalDice+count>80)return null;
   parts.push({kind:'dice',sign,count,sides});
   totalDice+=count;
   lastEnd=item.index+item[0].length;
   const following=text.slice(lastEnd,found[i+1]?.index??text.length);
   // Constantes numéricas adjacentes ao termo, sem capturar "crítico 19/x3".
   let remainder=following;
   while(true){
    const scalar=remainder.match(/^\s*([+-])\s*(\d{1,3})(?!\d|\s*[dx]\s*\d)/i);
    if(!scalar)break;
    const value=Number(scalar[2])*(scalar[1]==='-'?-1:1);
    if(Math.abs(value)>999||parts.length>=24)return null;
    parts.push({kind:'number',value});
    lastEnd+=scalar[0].length;
    remainder=remainder.slice(scalar[0].length);
   }
  }
  if(parts.length>24)return null;
  const diceParts=parts.filter(p=>p.kind==='dice');
  const flatBonus=parts.filter(p=>p.kind==='number').reduce((sum,p)=>sum+p.value,0);
  return {parts,count:diceParts[0].count,sides:diceParts[0].sides,bonus:flatBonus,text};
 }

 // Shared visual animation: never changes the calculated result.
 function animateResult(number){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let enabled=true;try{enabled=localStorage.getItem('d20x-dice-animation')!=='off';}catch(e){}
  if(!enabled)return;

  if(typeof number.animate==='function')number.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1)'}],{duration:260});
 }
 function markNatural(toast,value){
  if(value===20)toast.classList.add('nex-natural-20');
  else if(value===1)toast.classList.add('nex-natural-1');
 }
 function naturalFromResult(options){
  if(options.natural===20||options.natural===1)return options.natural;
  const g=options.graphics;
  if(!g)return null;
  const sides=g.faces;
  if(sides===20&&Number.isInteger(g.chosen))return g.chosen;
  if(sides===20&&Array.isArray(g.values)&&g.values.length===1&&!/dano/i.test(String(options.title||''))&&!/\(soma\)/i.test(String(options.expression||'')))return g.values[0];
  return null;
 }
 function rollStack(options){
  const stack=document.getElementById('nex-roll20-stack')||(()=>{const node=document.createElement('div');node.id='nex-roll20-stack';node.setAttribute('aria-live','polite');return node;})();
  const requested=options?.host||latest?.dialog,host=requested?.isConnected&&requested.matches?.('dialog[open]')?requested:document.body;
  if(stack.parentElement!==host)host.append(stack);
  return stack;
 }
 function roll(options={}){
  let parsed;
  if(options.count!==undefined&&options.count!==null){
   const count=Number(options.count),sides=Number(options.sides||20),bonus=Number(options.bonus||0);
   if(!Number.isInteger(count)||count<1||count>30||![2,3,4,6,8,10,12,20,100].includes(sides)||!Number.isFinite(bonus)||Math.abs(bonus)>999)return false;
   parsed={count,sides,bonus,parts:[{kind:'dice',count,sides,sign:1},...(bonus?[{kind:'number',value:bonus}]:[])]};
  }else parsed=parse(options.expression);
  if(!parsed)return false;
  const diceParts=parsed.parts.filter(p=>p.kind==='dice');
  // d20 com múltiplos dados só é "pool" se for um teste explícito.
  const pool=options.pool===true||(options.pool!==false&&diceParts.length===1&&diceParts[0].sides===20&&!/dano/i.test(String(options.title||'')));
  const usePool=pool&&diceParts.length===1&&diceParts[0].sides===20;
  const rollValues=[];
  let total=0,selection=null;
  for(const term of parsed.parts){
   if(term.kind==='number'){total+=term.value;continue;}
   const nums=Array.from({length:term.count},()=>Math.floor(Math.random()*term.sides)+1);
   const selected=usePool?(options.low?Math.min(...nums):Math.max(...nums)):nums.reduce((a,b)=>a+b,0);
   total+=selected*term.sign;
   if(usePool)selection=selected;
   rollValues.push({term,nums,selected});
  }
  const criticalText=String(options.critical||'').trim();
  const criticalMatch=criticalText.match(/(?:^|\b)(1[5-9]|20)(?:\s*[-–]\s*20)?/);
  const criticalThreshold=criticalMatch?Number(criticalMatch[1]):null;
  const criticalMultiplier=(criticalText.match(/[x×\/]\s*([2-5])\b/i)||[])[1]||'';
  const criticalHit=usePool&&!options.low&&criticalThreshold!==null&&selection>=criticalThreshold;
  const stack=rollStack(options);
  const toast=document.createElement('section');toast.className='nex-roll20-toast';markNatural(toast,usePool?selection:null);
  const emblem=document.createElement('div');emblem.className='nex-roll20-gem';emblem.setAttribute('aria-hidden','true');
  const details=document.createElement('div');
  const heading=document.createElement('div');heading.className='nex-roll20-name';heading.textContent=String(options.title||'Rolagem').slice(0,90);
  const formula=document.createElement('div');formula.className='nex-roll20-expression';
  formula.textContent=parsed.parts.map((term,i)=>term.kind==='dice'
   ?(i&&term.sign>0?'+':'')+(term.sign<0?'-':'')+term.count+'d'+term.sides
   :(term.value>=0?'+':'')+term.value).join(' ').replace(/^\+/,'')+(usePool?' ('+(options.low?'menor':'maior')+')':' (soma)');
  const breakdown=document.createElement('div');breakdown.className='nex-roll20-breakdown';
  breakdown.textContent=rollValues.map(({term,nums,selected})=>
   term.count+'d'+term.sides+' ['+nums.join(', ')+'] → '+(term.sign<0?'-':'')+selected).join(' · ')+
   (parsed.parts.some(x=>x.kind==='number')?' · bônus '+(parsed.parts.filter(x=>x.kind==='number').reduce((sum,x)=>sum+x.value,0)):'')+
   (options.detail?' · '+String(options.detail).slice(0,100):'')+
   (criticalHit?' · CRÍTICO ('+criticalThreshold+'–20'+(criticalMultiplier?' / x'+criticalMultiplier:'')+')':'');
  details.append(heading,formula,breakdown);
  const number=document.createElement('strong');number.className='nex-roll20-number';number.textContent=String(total);
  const close=document.createElement('button');close.type='button';close.className='nex-roll20-close';close.setAttribute('aria-label','Fechar rolagem');close.textContent='×';close.addEventListener('click',()=>toast.remove());
  toast.append(emblem,details,number,close);for(const previous of stack.querySelectorAll('.nex-roll20-toast'))previous.remove();stack.prepend(toast);const expiry=setTimeout(()=>toast.remove(),5000);close.addEventListener('click',()=>clearTimeout(expiry),{once:true});
  formatToast(toast,number,heading,formula,breakdown,close,{points:parsed.parts.filter(p=>p.kind==='number').map(p=>({name:p.value<0?'Penalidade':'Bônus',value:p.value})),base:total-parsed.bonus},{values:rollValues.flatMap(x=>x.nums),faces:rollValues.flatMap(x=>x.nums.map(()=>x.term.sides)),chosen:usePool?selection:undefined});
  return {total,terms:rollValues.map(x=>({dice:x.nums,selected:x.selected})),pool:usePool,critical:criticalHit};
 }
 // Exibe uma rolagem que a ficha de personagem JA calculou; nunca gera novos dados.
 function showResult(options={}){
  const total=Number(options.total);
  if(!Number.isFinite(total))return false;
  const stack=rollStack(options);
  const toast=document.createElement('section');toast.className='nex-roll20-toast';markNatural(toast,naturalFromResult(options));
  const emblem=document.createElement('div');emblem.className='nex-roll20-gem';emblem.setAttribute('aria-hidden','true');
  const details=document.createElement('div');
  const title=document.createElement('div');title.className='nex-roll20-name';title.textContent=String(options.title||'Rolagem').slice(0,90);
  const formula=document.createElement('div');formula.className='nex-roll20-expression';formula.textContent=String(options.expression||'').slice(0,180);
  const breakdown=document.createElement('div');breakdown.className='nex-roll20-breakdown';breakdown.textContent=String(options.detail||'').slice(0,3000);
  const number=document.createElement('strong');number.className='nex-roll20-number';number.textContent=String(total);
  const close=document.createElement('button');close.type='button';close.className='nex-roll20-close';close.setAttribute('aria-label','Fechar rolagem');close.textContent='×';close.addEventListener('click',()=>toast.remove());
  details.append(title,formula,breakdown);toast.append(emblem,details,number,close);for(const previous of stack.querySelectorAll('.nex-roll20-toast'))previous.remove();stack.prepend(toast);const expiry=setTimeout(()=>toast.remove(),5000);close.addEventListener('click',()=>clearTimeout(expiry),{once:true});
  formatToast(toast,number,title,formula,breakdown,close,options.modifiers,options.graphics);
  return true;
 }
 // Use the existing results, dice nodes and close handlers. Never roll again here.
 const theme=document.createElement('style');
 theme.textContent=`
 #nex-roll20-stack#nex-roll20-stack,#nex-roll20-stack#nex-roll20-stack:has(.d20x-argus-roll){width:min(394px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important}
 :is(#nex25RollPopup,#nexAttributeRollPopup,#d20xGenericGraphicResult,#nexWeaponRollPopup,#nex-roll20-stack .nex-roll20-toast,#uRollDialog,#nexTkCastDialog.nex-tk-result-compact):not([hidden]){
 box-sizing:border-box!important;width:min(394px,calc(100vw - 24px))!important;max-height:min(76dvh,calc(100dvh - 24px))!important;overflow:auto!important;overscroll-behavior:contain;background:#19181c!important;color:#fff;border:1px solid #ae3444!important;border-radius:10px!important;padding:10px 14px 12px!important;box-shadow:0 14px 50px #000b;overflow-wrap:anywhere}
 #nex-roll20-stack .nex-roll20-toast.dx-card{position:relative;display:block!important;max-width:100%;min-height:0;pointer-events:auto}
 #d20xGenericGraphicResult{right:12px!important}
 #nex25RollPopup:before{display:none}
 .dx-card .dx-title,#uRollText,#nexTkCastDialog .tk-roll-result .tk-roll-header{display:flex;justify-content:flex-start;align-items:center;min-height:32px;height:auto;padding:0 32px 0 0;margin:0 0 7px;color:white;font-size:15px;font-weight:800;line-height:1.25}
 #nexTkCastDialog .tk-roll-result .tk-roll-header strong{white-space:normal;text-align:left}
 .dx-card.dx-card.dx-card :is(.nex-roll20-close,.d20x-generic-close,.nex-attr-popup-close,#nex25RollClose,[data-close-weapon-popup]){position:absolute!important;top:9px!important;right:9px!important;transform:none!important;width:32px;height:32px;font-size:22px;line-height:1;background:transparent!important;border:0;cursor:pointer;color:white;padding:0}
 .dx-stats,#nexTkCastDialog .tk-roll-result .tk-roll-content,#nexWeaponRollPopup:not(:has(.weapon-results)) .nex-weapon-roll-stats,#uRollChoices .u-native-roll>strong{
 display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,95px),1fr));align-items:center;text-align:center;background:#27252b;border-radius:7px;padding:9px 0;margin:0 0 6px;gap:0;height:auto}
 .dx-stats>div+div,#nexTkCastDialog .tk-roll-stat:last-child{border-left:1px solid #49454d}
 .dx-stats b,#nexTkCastDialog .tk-roll-result .tk-roll-stat strong{display:block;font-size:28px;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums}
 .dx-stats small,#nexTkCastDialog .tk-roll-result .tk-roll-stat span{display:block;color:#e4dfe5;font-size:11px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;margin-top:3px;line-height:1.25}
 .dx-row,#nexTkCastDialog.nex-tk-result-compact .d20x-roll-group,#nexWeaponRollPopup .nex-weapon-roll-visuals .d20x-roll-group{display:grid!important;grid-template-columns:minmax(90px,31%) minmax(0,1fr) auto;align-items:center;gap:6px;padding:7px 0!important;font-size:13px;line-height:1.3;color:#fff}
 .dx-row+.dx-row,.dx-row+details,.weapon-line+.dx-modifiers,.dx-card details,#nexTkCastDialog .d20x-roll-group+.d20x-roll-group{border-top:1px solid #35333a}
 .dx-row small,#d20xGenericGraphicResult .dx-row small{display:block;font-size:11px;color:#ccc5cf;margin-top:2px}
 .dx-row>strong{font-size:16px;text-align:right}
 .dx-modifiers{border-top:1px solid #35333a;padding:8px 0 5px;font-size:12px;line-height:1.35}
 .dx-modifiers-title{color:#e7c1c7;font-weight:750;margin-bottom:3px;font-size:11px}
 .dx-modifier{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:10px;padding:3px 0;color:#e1dce3}
 .dx-modifier strong{font-size:13px;color:#83d6a2;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
 .dx-modifier.is-negative strong{color:#ff98a4}
 .dx-modifiers + details{border-top:1px solid #35333a}

 .dx-dice-text{font-size:12px;color:#e1dce3;overflow-wrap:anywhere;min-width:0}
 .dx-fallback-dice{display:flex;flex-wrap:wrap;gap:2px;align-items:center;min-width:0}
 .dx-fallback-dice .d20x-graphic-die{display:block;position:relative;width:36px;height:36px;flex:0 0 36px}
 .dx-fallback-dice svg{display:block;width:100%;height:100%}
 .dx-fallback-dice .die-shell{fill:#222328;stroke:#666873;stroke-width:2}
 .dx-fallback-dice .die-lines{fill:none;stroke:#666873;stroke-width:1;opacity:.65}
 .dx-fallback-dice text{fill:#f5f5f5;font-size:20px;font-weight:800;paint-order:stroke;stroke:#222328;stroke-width:3px}
 .dx-fallback-dice text.die-face-label{font-size:10px;stroke-width:1px}
 .dx-fallback-dice .is-chosen .die-shell{fill:#702330;stroke:#ec596c;stroke-width:3}
 .dx-fallback-dice .is-chosen .die-lines{stroke:#ec596c}
 dialog[open] #nex-roll20-stack{position:fixed!important;z-index:2147483000!important}
 .dx-row>.dx-text{grid-column:2/-1;font-size:13px;color:#eee;text-align:right}
 .dx-card details,#uRollDialog details,#nexWeaponRollPopup .dx-more{color:#ddd6df;font-size:12px;line-height:1.5}
 .dx-card summary,#uRollDialog summary,#nexWeaponRollPopup .dx-more summary,#nexTkCastDialog .tk-roll-result .tk-roll-more summary{color:#f6b3bc;cursor:pointer;font-weight:700;padding-top:8px;text-align:left}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-roll,.dx-card .dx-row .d20x-graphic-roll,#nexTkCastDialog .d20x-roll-group .d20x-graphic-roll{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:2px!important;min-width:0;min-height:0!important;max-height:none!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-die:not(.is-d100),.dx-card .dx-row .d20x-graphic-die:not(.is-d100),#nexTkCastDialog .d20x-roll-group .d20x-graphic-die:not(.is-d100){width:36px!important;height:36px!important;flex:0 0 36px!important}
 #nexTkCastDialog .tk-roll-content .tk-roll-symbol,#nexTkCastDialog .tk-roll-divider,#nexWeaponRollPopup .nex-weapon-roll-hex{display:none!important}
 #nexWeaponRollPopup:not(:has(.weapon-results)) .nex-weapon-roll-column{border-color:#49454d}
 .dx-note{font-size:12px;line-height:1.5;margin:4px 0;color:#ffbac4}
 #uRollDialog>strong,#uRollText:empty{display:none}
 #nexAttributeRollPopup.dx-card .dx-title{padding-right:34px}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-die.is-d100,.dx-row .d20x-graphic-die.is-d100{width:68px!important;height:68px!important;flex:0 0 68px!important}
 #nexTkCastDialog.nex-tk-result-compact .tk-roll-result .d20x-roll-group>small,#nexWeaponRollPopup .nex-weapon-roll-visuals .d20x-roll-group>small{font-size:13px;font-weight:700;color:#fff;overflow-wrap:anywhere}
 #uRollDialog form{margin:0;text-align:right}
 #uRollDialog form>button{position:absolute;top:9px;right:9px;width:32px;height:32px;background:transparent;border:0;color:#fff;padding:0;font-size:22px;line-height:1;cursor:pointer}
 #uRollDialog .dx-title{padding-right:34px}
 #nexWeaponRollPopup.dx-card .weapon-results>.dx-title{padding-right:34px}
 #uRollDialog .dx-universal-action{margin-top:9px;width:100%}
 #uRollChoices .u-native-roll>strong{font-size:22px}
 #uRollChoices .u-native-dice{display:flex;flex-wrap:wrap;gap:5px}
 /* D20X: resultado compacto e dados em destaque em todas as janelas de rolagem. */
 :is(#nex-roll20-stack,#nex25RollPopup,#nexAttributeRollPopup,#d20xGenericGraphicResult,#nexWeaponRollPopup,#uRollDialog,#nexTkCastDialog){--dx-die-size:64px;--dx-d100-size:104px}
 .dx-card .dx-stats,#nexTkCastDialog .tk-roll-result .tk-roll-content,#nexWeaponRollPopup#nexWeaponRollPopup .nex-weapon-roll-stats,#uRollChoices .u-native-roll>strong{padding:5px 0!important;margin-bottom:5px!important}
 .dx-card .dx-stats b,#nexTkCastDialog .tk-roll-result .tk-roll-stat strong,#nexWeaponRollPopup#nexWeaponRollPopup .nex-weapon-roll-value,#uRollChoices .u-native-roll>strong{font-size:20px!important;line-height:1.12!important}
 .dx-card .dx-stats small,#nexTkCastDialog .tk-roll-result .tk-roll-stat span,#nexWeaponRollPopup#nexWeaponRollPopup .nex-weapon-roll-label{font-size:10px!important;margin-top:2px!important;line-height:1.2!important}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-die:not(.is-d100),
 .dx-card .dx-row .d20x-graphic-die:not(.is-d100),
 #nexTkCastDialog.nex-tk-result-compact .d20x-roll-group .d20x-graphic-die:not(.is-d100),
 #nexWeaponRollPopup#nexWeaponRollPopup .d20x-graphic-roll .d20x-graphic-die:not(.is-d100),
 #uRollDialog .d20x-graphic-die:not(.is-d100){width:var(--dx-die-size,64px)!important;height:var(--dx-die-size,64px)!important;flex:0 0 var(--dx-die-size,64px)!important}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-die.is-d100,
 .dx-card .dx-row .d20x-graphic-die.is-d100,
 #nexTkCastDialog.nex-tk-result-compact .d20x-roll-group .d20x-graphic-die.is-d100,
 #nexWeaponRollPopup#nexWeaponRollPopup .d20x-graphic-roll .d20x-graphic-die.is-d100,
 #uRollDialog .d20x-graphic-die.is-d100{width:var(--dx-d100-size,104px)!important;height:var(--dx-d100-size,104px)!important;flex:0 0 var(--dx-d100-size,104px)!important}
 #nex-roll20-stack .dx-card .dx-row .d20x-graphic-roll,.dx-card .dx-row .d20x-graphic-roll,#nexTkCastDialog .d20x-roll-group .d20x-graphic-roll,#nexWeaponRollPopup .d20x-graphic-roll{gap:4px!important;flex-wrap:wrap!important;overflow:visible!important;max-height:none!important}
 @media(max-width:420px){
  :is(#nex-roll20-stack,#nex25RollPopup,#nexAttributeRollPopup,#d20xGenericGraphicResult,#nexWeaponRollPopup,#uRollDialog,#nexTkCastDialog){--dx-die-size:56px;--dx-d100-size:94px}
 }
 `;
 document.head.append(theme);
 const part=(tag,cls,value)=>{
  const n=document.createElement(tag);n.className=cls;
  if(value!=null)n.textContent=value;
  return n;
 };
 function more(lines){
  const d=part('details','dx-more');
  d.append(part('summary','','Detalhes da rolagem'));
  for(const line of lines.filter(Boolean))d.append(part('div','',line));
  return d;
 }
 // The sheet supplies a finished result. Only display modifiers already
 // included in its calculation; never roll dice or add them a second time.
 const signed=(value,unit='')=>(value<0?'−':'+')+Math.abs(value)+unit;
 function modifierInfo(r){
  const supplied=r.modifiers;
  if(supplied){
   return {base:supplied.base,points:(supplied.points||[]).filter(x=>Number.isFinite(x.value)&&x.value!==0),dice:(supplied.dice||[]).filter(x=>Number.isFinite(x.value)&&x.value!==0)};
  }
  const detail=String(r.detail||'').replace(/[−–]/g,'-'),formula=String(r.formula||'');
  const total=Number(r.value);if(!Number.isFinite(total)||String(r.value).trim()==='')return null;
  const tokens=detail.split(/\s+·\s+/),head=tokens[0];
  // Native skill tests: [dice] → selected + sum · attribute · Treino ...
  // Other tests also emit [dice] + sum or selected + sum = total.
  const arithmetic=head.match(/^\s*\[\s*[\d,\s]+\]\s*(?:→\s*(\d+))?\s*([+-])\s*(\d+)(?=\s|$|=)/)||head.match(/^\s*(\d+)\s*([+-])\s*(\d+)\s*=\s*-?\d+\s*$/);
  let delta=null,base=null;
  if(arithmetic){
   delta=Number(arithmetic[3])*(arithmetic[2]==='-'?-1:1);base=total-delta;
   if(arithmetic[1]!=null&&base!==Number(arithmetic[1]))return null;
  }
  // In formula-driven rolls, use only signed constants following dice;
  // exclude numbers in annotations, costs, critical thresholds and DTs.
  if(delta===null){
   const clean=formula.replace(/\([^)]*\)/g,'').replace(/[−–]/g,'-').trim();
   if(/^[+-]?\s*\d*d\d+(?:\s*[+-]\s*(?:\d*d\d+|\d+))*$/i.test(clean)){
    const nums=[...clean.matchAll(/([+-])\s*(\d+)(?![\dd])/gi)];
    if(nums.length){delta=nums.reduce((sum,x)=>sum+Number(x[2])*(x[1]==='-'?-1:1),0);base=total-delta;}
   }
  }
  const points=[],dice=[];
  // Named components are reliable only for the native skill-detail format.
  // For other rollers, use the supplied sum or explicit structured data.
  if(arithmetic&&tokens.some(t=>/^Treino\s-?\d+$|^Treinamento:\s*[+-]\d+$/.test(t))){
   for(let i=1;i<tokens.length;i++){
    const t=tokens[i].trim();
    const training=t.match(/^Treino\s+(-?\d+)$/);
    const other=t.match(/^Outros\s+([+-]\d+)$/);
    const named=t.match(/^(.+?):\s*([+-])\s*(\d+)(d20)?$/i);
    const diceOnly=t.match(/^([+-])\s*(\d+)d20$/i);
    if(training)points.push({name:'Treinamento',value:Number(training[1])});
    else if(other)points.push({name:'Outros modificadores',value:Number(other[1])});
    else if(named){
     const previous=tokens[i-1]?.trim();
     const prefix=['Drone','Definhamento','Idade','Monstruoso'].includes(previous)?previous+' · ':'';
     (named[4]?dice:points).push({name:prefix+named[1],value:Number(named[3])*(named[2]==='-'?-1:1)});
    }else if(diceOnly&&i>1){
     const name=tokens[i-1].split(':')[0].trim();
     if(name&&!/^[-+\d]/.test(name))dice.push({name,value:Number(diceOnly[2])*(diceOnly[1]==='-'?-1:1)});
    }
   }
  }
  if(delta!==null){
   const remainder=delta-points.reduce((sum,x)=>sum+x.value,0);
   if(remainder)points.push({name:points.some(x=>x.value)?'Outros modificadores':remainder<0?'Penalidade':'Bônus',value:remainder});
  }
  return {base:delta!==null?base:undefined,points:points.filter(x=>x.value),dice:dice.filter(x=>x.value)};
 }
 function modifierSection(info){
  const points=info?.points||[],dice=info?.dice||[];
  if(!points.length&&!dice.length)return null;
  const section=part('div','dx-modifiers');
  section.append(part('div','dx-modifiers-title','Bônus e penalidades'));
  for(const [list,unit] of [[points,''],[dice,'d20']])for(const m of list){
   const row=part('div','dx-modifier'+(m.value<0?' is-negative':''));
   row.append(part('span','',m.name),part('strong','',signed(m.value,m.unit||unit)));section.append(row);
  }
  return section;
 }
 function valuesFromDetail(detail){
  const match=String(detail||'').match(/\[\s*(\d+(?:\s*,\s*\d+)*)\s*\]/);
  return match?match[1].split(',').map(v=>Number(v.trim())):[];
 }
 function visualEnabled(){
  try{if(typeof d20xDiceVisualEnabled==='function')return d20xDiceVisualEnabled();if(typeof argusDiceVisualEnabled==='function')return argusDiceVisualEnabled();}catch(_){}
  return true;
 }
 function makeDice(g){
  if(!Array.isArray(g?.values)||!g.values.length)return null;
  const group=part('div','d20x-graphic-roll dx-fallback-dice');group.setAttribute('aria-label','Dados rolados');
  let selected=g.values.indexOf(g.chosen);
  const svgNS='http://www.w3.org/2000/svg';
  g.values.forEach((value,i)=>{
   const face=Number(Array.isArray(g.faces)?g.faces[i]:g.faces)||20;
   if(!Number.isFinite(value)||!Number.isFinite(face))return;
   const die=part('span','d20x-graphic-die'+(i===selected?' is-chosen':''));
   die.title='d'+face+' · '+value+(i===selected?' — resultado utilizado':'');
   die.setAttribute('aria-label',die.title);
   const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');
   const path=document.createElementNS(svgNS,'path');path.setAttribute('class','die-shell');path.setAttribute('d',face===2?'M32 4 A28 28 0 1 1 31.99 4Z':face===3?'M32 2 50 12 56 24 56 40 50 52 32 62 14 52 8 40 8 24 14 12Z':face===20?'M32 3 59 18 59 46 32 61 5 46 5 18Z':face===6?'M7 7H57V57H7Z':face===4?'M32 5 59 57H5Z':'M32 3 59 20 53 53 32 61 11 53 5 20Z');svg.append(path);
   if(face===20){const lines=document.createElementNS(svgNS,'path');lines.setAttribute('class','die-lines');lines.setAttribute('d','M32 3 17 43 47 43 32 3 M5 18 17 43 5 46 M59 18 47 43 59 46 M17 43 32 61 47 43');svg.append(lines);}
   if(face!==20&&face!==4){const label=document.createElementNS(svgNS,'text');label.setAttribute('class','die-face-label');label.setAttribute('x','32');label.setAttribute('y','15');label.setAttribute('text-anchor','middle');label.textContent='d'+face;svg.append(label);}
   const text=document.createElementNS(svgNS,'text');text.setAttribute('x','32');text.setAttribute('y',face===4?'44':'37');text.setAttribute('text-anchor','middle');text.textContent=String(value);svg.append(text);die.append(svg);group.append(die);
  });return group;
 }
 function rowDice(r){
  if(r.dice)return r.dice;
  const graphics=r.graphics;
  // In Ordem/Argus the native visual renderer takes precedence; fallback
  // uses the same geometry and the actual values, including in NPC pages.
  if(graphics?.values?.length&&visualEnabled())return makeDice(graphics);
  const values=graphics?.values||valuesFromDetail(r.detail);
  return values.length?part('div','dx-dice-text',values.join(' · ')):null;
 }
 function renderCard(box,body,title,rows,note){
  box.classList.add('dx-card');
  const stats=part('div','dx-stats'),content=[part('div','dx-title',title),stats],all={points:[],dice:[]};
  for(const r of rows){
   const cell=part('div',''),value=part('b','',r.value);
   if(r.color)value.style.color=r.color;
   if(!r.rowOnly){cell.append(value,part('small','',rows.filter(row=>!row.rowOnly).length===1?'Resultado':r.label));stats.append(cell);}
   if(r.summaryOnly)continue;
   const info=modifierInfo(r),row=part('div','dx-row'),label=part('div','');
   label.append(part('b','',r.label),part('small','',r.formula));row.append(label);
   for(const key of ['points','dice'])for(const m of info?.[key]||[])all[key].push({...m,name:rows.length>1?r.label+' · '+m.name:m.name});
   const dice=rowDice(r);
   const rowValue=info?.points.length&&Number.isFinite(info.base)?info.base:r.value;
   if(dice)row.append(dice,part('strong','',rowValue));
   else row.append(part('div','dx-text',info?.points.length&&Number.isFinite(info.base)?rowValue:r.detail&&r.detail.length<=55?r.detail:r.formula?r.value:r.detail||r.value));
   content.push(row);
  }
  const section=modifierSection(all);if(section)content.push(section);
  if(note)content.push(part('div','dx-note',note));
  const details=rows.map(r=>r.detail?[r.formula,r.detail].filter(Boolean).join(' · '):'').filter(Boolean);
  if(details.length)content.push(more(details));
  body.replaceChildren(...content);box.scrollTop=0;
 }
 // Keep the visible origin even if a skill redraws the sheet or clicks a
 // second, hidden combat button. Map embedded sheet clicks into the parent.
 let latest=null;
 function remember(rect){
  latest={...rect,time:performance.now()};
  try{
   const frame=window.frameElement;
   if(!frame||!frame.offsetWidth||!frame.offsetHeight)return;
   const f=frame.getBoundingClientRect(),sx=f.width/frame.offsetWidth,sy=f.height/frame.offsetHeight;
   parent.NEX_DICE_UI?.rememberOrigin?.({
    left:f.left+(frame.clientLeft+rect.left)*sx,right:f.left+(frame.clientLeft+rect.right)*sx,
    top:f.top+(frame.clientTop+rect.top)*sy,bottom:f.top+(frame.clientTop+rect.bottom)*sy
   });
  }catch(_){/* Cross-origin frames keep their local position. */}
 }
 function recordTrigger(e){
  if(!e.isTrusted&&latest&&performance.now()-latest.time<600)return;
  const button=e.target.closest?.('button,[role="button"],[data-nex-roll-expression],[data-nex-attr-roll],[data-nex-skill-roll],input[type="button"],a,[onclick]');
  const r=button?.getBoundingClientRect();
  if(r?.width&&r.height&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth){
   remember({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
   latest.dialog=button.closest('dialog[open]');
  }else if(e.isTrusted&&e.detail&&e.type==='click'){
   remember({left:e.clientX,right:e.clientX,top:e.clientY,bottom:e.clientY});
  }
 }
 window.addEventListener('pointerdown',recordTrigger,true);
 window.addEventListener('click',recordTrigger,true);
 theme.textContent+=`
 body :is(#nex-roll20-stack,#nex25RollPopup,#nexAttributeRollPopup,#nexWeaponRollPopup,#d20xGenericGraphicResult,#uRollDialog,#nexTkCastDialog).dx-anchored.dx-anchored.dx-anchored{
 position:fixed!important;inset:var(--dx-y) auto auto var(--dx-x)!important;margin:0!important;transform:none!important;translate:none!important;
 max-height:var(--dx-room)!important;max-width:calc(100vw - 24px)!important;box-sizing:border-box!important;overflow-y:auto!important}
 #nex-roll20-stack.dx-anchored .nex-roll20-toast.dx-card{max-height:var(--dx-room)!important;flex-shrink:0}
 `;
 const origins=new WeakMap();
 function position(box){
  const r=origins.get(box);
  if(!r||!box.isConnected||!box.offsetWidth)return;
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  const gap=9,edge=12,below=r.bottom+gap,room=vh-edge-below;
  const above=r.top-gap-edge;
  // Prefer below, with scrolling for long lists. Flip only at the bottom edge.
  const flip=room<Math.min(175,box.scrollHeight+2)&&above>room;
  const height=Math.max(1,Math.min(vh*.76,Math.max(Math.min(145,vh-2*edge),flip?above:room)));
  box.style.setProperty('--dx-room',height+'px');
  const x=Math.max(edge,Math.min((r.left+r.right-box.offsetWidth)/2,vw-box.offsetWidth-edge));
  const y=Math.max(edge,Math.min(flip?r.top-gap-box.offsetHeight:below,vh-edge-box.offsetHeight));
  box.style.setProperty('--dx-x',Math.round(x)+'px');
  box.style.setProperty('--dx-y',Math.round(y)+'px');
 }
 function anchorResult(box){
  if(!latest||performance.now()-latest.time>1200){
   origins.delete(box);box.classList.remove('dx-anchored');return;
  }
  origins.set(box,latest);
  box.classList.add('dx-anchored');
  position(box);
 }
 function watchPositions(){
  const selectors='#nex-roll20-stack,#nexTkCastDialog,#uRollDialog';
  const seen=new WeakSet();
  function watch(box){
   if(!box.matches?.(selectors)||seen.has(box))return;
   seen.add(box);
   const update=()=>{
    if(box.id==='nexTkCastDialog'&&!box.querySelector('.tk-roll-content,.tk-roll-effect-show,.tk-lamina-dice,.tk-intu-hits,.d20x-roll-group')&&!box.classList.contains('nex-tk-result-compact')){
     origins.delete(box);box.classList.remove('dx-anchored');return;
    }
    if(box.id==='nex-roll20-stack'&&!box.firstElementChild)return;
    anchorResult(box);
   };
   const universal=box.id==='uRollDialog';
   new MutationObserver(update).observe(box,{childList:!universal,attributes:true,attributeFilter:['open']});
   if(universal)new MutationObserver(update).observe(box.querySelector('#uRollChoices')||box,{childList:true});
  }
  document.querySelectorAll(selectors).forEach(watch);
  new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)if(n.nodeType===1)watch(n);}).observe(document.body,{childList:true});
  document.addEventListener('toggle',e=>{
   if(e.target.tagName==='DETAILS'){
    const box=e.target.closest('.dx-anchored');if(box)position(box);
   }
  },true);
  window.addEventListener('resize',()=>document.querySelectorAll('.dx-anchored').forEach(position));
 }
 function fit(box){
  if(origins.has(box)){position(box);return;}
  if(box.hidden||!box.offsetWidth)return;
  const r=box.getBoundingClientRect();
  box.style.left=Math.max(8,Math.min(r.left,innerWidth-r.width-8))+'px';
  box.style.top=Math.max(8,Math.min(r.top,innerHeight-r.height-8))+'px';
 }
 function formatToast(box,number,heading,formula,breakdown,close,modifiers,graphics){
  // Argus appends all spell and attack groups synchronously after showResult.
  queueMicrotask(()=>{
   if(!box.isConnected)return;
   const stack=box.parentElement;
   if(box.classList.contains('d20x-argus-support-roll')){
    const customTitle=box.querySelector(':scope>strong:last-of-type'),oldDetails=box.querySelector(':scope>details'),label=[...box.querySelectorAll(':scope>small')].find(n=>n.textContent.startsWith('Teste de '))?.textContent||'Teste';
    const summary=customTitle?.nextElementSibling,caption=[...box.children].filter(n=>n!==summary&&n.tagName==='DIV'&&n.style.borderTop&&!n.classList.contains('d20x-graphic-roll')).map(n=>n.textContent).join(' · ');
    const body=part('div','');renderCard(box,body,customTitle?.textContent||heading.textContent,[{label,value:number.textContent,color:getComputedStyle(number).color,formula:formula.textContent,detail:breakdown.textContent,dice:box.querySelector('.d20x-graphic-roll'),modifiers},{label:'Efeito',value:'✓',summaryOnly:true}],caption);
    if(oldDetails){const d=body.querySelector('details')||more([]);d.append(...[...oldDetails.children].filter(n=>n.tagName!=='SUMMARY'));if(!d.isConnected)body.append(d);}
    box.replaceChildren(close,body);anchorResult(stack);return;
   }
   const cells=[...box.querySelectorAll('.d20x-argus-result-groups>div')];
   const rows=cells.length?cells.map(c=>({
    label:c.firstElementChild.textContent,formula:c.children[2].textContent,detail:c.children[2].title,
    value:c.children[1].textContent,color:c.children[1].style.color,dice:c.querySelector('.d20x-graphic-roll'),modifiers:c.dxRollModifiers
   })):[{label:'Dados',value:number.textContent,color:getComputedStyle(number).color,formula:formula.textContent,detail:breakdown.textContent,dice:box.querySelector('.d20x-graphic-roll'),modifiers,graphics}];
   const caption=box.querySelector(':scope>small')?.textContent;
   const critical=breakdown.textContent.match(/CRÍTICO \([^)]+\)/)?.[0];
   const body=part('div','');
   renderCard(box,body,heading.textContent,rows,caption||critical);
   box.replaceChildren(close,body);anchorResult(stack);
   if(!box.classList.contains('d20x-argus-roll'))animateResult(body.querySelector('.dx-stats b'));
  });
 }
 // Older sheet panels replace their own contents at each roll. Observe just
 // their direct children, leaving sheet editing and dice animation untouched.
 function formatPanel(box,body){
  const find=s=>body.querySelector(s),text=s=>find(s)?.textContent||'';
  if(box.id==='nexWeaponRollPopup'){
   if(!find('.dx-more'))anchorResult(box);
   if(find('.weapon-results,.dx-more'))return;
   const lines=[...body.querySelectorAll(':scope>.nex-weapon-roll-detail')];
   if(lines.length&&find('.nex-weapon-roll-visuals')){
    const d=more([]);d.append(...lines.filter(n=>!n.querySelector('button')&&/^(Teste de Agilidade:|Dano:|Dano secundário:|Tipo:)/.test(n.textContent)));
    if(d.children.length>1)body.append(d);
   }
   fit(box);return;
  }
  const num=find('.nex25-result-number,.nex-attr-popup-total span:last-child,.d20x-generic-head>b');
  if(!num)return;
  const title=text('.nex25-roll-title,.nex-attr-popup-name,.d20x-generic-head strong');
  const detail=text('.nex25-roll-detail,.nex-attr-popup-detail,:scope>small');
  const formula=text('.nex25-roll-math,.d20x-generic-head small');
  const dice=find('.d20x-graphic-roll');
  const label=box.id==='nexAttributeRollPopup'?'Atributo':box.id==='nex25RollPopup'?'Perícia':'Dados';
  const close=find('.d20x-generic-close');
  renderCard(box,body,title,[{label,value:num.textContent,color:getComputedStyle(num).color,formula,detail,dice}]);
  if(close)body.prepend(close);
  anchorResult(box);
  if(box.id!=='d20xGenericGraphicResult')fit(box);
 }
 function watchPanels(){
  watchPositions();
  const panels={nex25RollPopup:'#nex25RollBody',nexAttributeRollPopup:'#nexAttributeRollPopupBody',d20xGenericGraphicResult:'',nexWeaponRollPopup:''};
  const watched=new WeakSet();
  function connect(box){
   if(!Object.hasOwn(panels,box.id)||watched.has(box))return;
   const body=panels[box.id]?box.querySelector(panels[box.id]):box;
   if(!body)return;
   watched.add(box);
   new MutationObserver(()=>formatPanel(box,body)).observe(body,{childList:true});
   if(box.id!=='d20xGenericGraphicResult')box.addEventListener('toggle',()=>fit(box),true);
   if(!box.hidden)formatPanel(box,body);
  }
  for(const key of Object.keys(panels)){const box=document.getElementById(key);if(box)connect(box);}
  new MutationObserver(records=>{for(const record of records)for(const n of record.addedNodes)if(n.nodeType===1)connect(n);}).observe(document.body,{childList:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchPanels,{once:true});else watchPanels();

 const api={rememberOrigin:remember,renderCard,modifierSection,makeDice,roll,showResult,parse,icon,button:(expression,label='Rolar',pool)=>{
  if(!parse(expression))return '';
  return '<button type="button" class="nex-roll20-btn" data-nex-roll-expression="'+escape(expression)+'" data-nex-roll-title="'+escape(label)+'"'+(typeof pool==='boolean'?' data-nex-roll-pool="'+pool+'"':'')+'>'+icon+'<span>'+escape(label)+'</span></button>';
 }};
 window.NEX_DICE_UI=api;
 document.addEventListener('click',function(e){
  const button=e.target.closest('[data-nex-roll-expression]');
  if(!button)return;
  e.preventDefault();
  const label=button.dataset.nexRollTitle||'Rolagem';
  const options={title:label,expression:button.dataset.nexRollExpression,pool:button.dataset.nexRollPool==='true'?true:button.dataset.nexRollPool==='false'?false:undefined,low:button.dataset.nexRollLow==='true',critical:button.dataset.nexRollCritical||''};
  // Todas as fichas embutidas no Tabletop (incluindo as do Escudo do Mestre)
  // devem mostrar o resultado na janela principal, e nao dentro do iframe.
  // Isso preserva uma unica rolagem e coloca o aviso no canto inferior esquerdo.
  if(window.top!==window){
   try{
    const topDice=window.top.NEX_DICE_UI;
    if(typeof topDice?.roll==='function'){
     const result=topDice.roll(options);
     if(result)return;
    }
   }catch(error){
    console.warn('NEX: rolador principal indisponivel; usando janela atual',error);
   }
  }
  roll(options);
 });
})();