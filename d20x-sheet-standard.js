/* Shared defaults for all current and future character sheets. Do not use these presentation defaults as RPG rules. */
(function(){
 'use strict';
 const standard=Object.freeze({
  version:2,reference:'ordem',theme:Object.freeze({accent:'#a92837',background:'#000',compact:true,hideScrollbars:true}),
  sections:Object.freeze(['combat','abilities','inventory','extras','description']),
  modules:Object.freeze(['creation','resources','combat','inventory','abilities','allies','conditions','dice','homebrew','settings','responsive']),
  dice:Object.freeze({notificationMs:5000,replacePrevious:true,natural20:'#75ed9e',natural1:'#ff737d'}),
  resources:Object.freeze({spending:'available-balance',periodLimits:'informational',automaticPeriodLocks:false}),
  abilityPresentation:Object.freeze({description:'visible-before-controls',supplementaryDetails:'after-controls',grantedGroups:'after-all-abilities'}),
  rules:Object.freeze({source:'system-specific',preserveAttributes:true,preserveSkills:true,preserveProgression:true,preserveDiceMechanics:true})
 });
 const available=(value)=>Math.max(0,Number(value)||0);
 const canSpend=(balance,cost)=>Number.isFinite(Number(cost))&&Number(cost)>=0&&Number(cost)<=available(balance);
 const itemStyle=document.createElement('style');itemStyle.id='d20x-shared-item-editor';itemStyle.textContent="\n.d20x-item-form-standard{--item-accent:#a92837;--item-line:#443236;--item-surface:#171416}\n.d20x-item-form-standard .d20x-item-section-title{grid-column:1/-1!important;display:block!important;color:#d4c5ca!important;font-size:11px!important;font-weight:700!important;text-transform:uppercase;letter-spacing:.075em;margin:5px 0 0!important;padding:8px 0 0!important;border:0!important;border-top:1px solid var(--item-line)!important;line-height:1.3!important}\n.d20x-item-form-standard .d20x-item-full{grid-column:1/-1!important}\nhtml body #nex52Editor.d20x-item-form-standard{width:min(660px,calc(100vw - 24px))!important;max-width:100%!important}\nhtml body #nex52Editor.d20x-item-form-standard #nex53NameField{grid-column:1/-1!important;width:100%!important}\nhtml body #nex52Editor.d20x-item-form-standard #nex51Form{gap:10px!important;padding:12px 16px!important}\nhtml body #nex52Editor.d20x-item-form-standard #nex52ItemFields{gap:10px!important}\nhtml body #nex52Editor.d20x-item-form-standard :is(.nex-hb-weapon-fields,.nex-hb-protection-fields,.nex-hb-general-fields,.nex-hb-cursed-fields),html body #nexItemEditor.d20x-item-form-standard .nex-editor-grid,html body dialog.d20x-item-form-standard .argus-item-edit-fields{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px 10px!important;align-items:start!important}\nhtml body #nexItemEditor.d20x-item-form-standard .nex-editor-grid .span-4{grid-column:1/-1!important}\nhtml body #nexItemEditor.d20x-item-form-standard .nex-editor-grid .span-2{grid-column:span 2!important}\nhtml body .d20x-item-form-standard label:not([hidden]){min-width:0!important;box-sizing:border-box;font-size:11px!important;line-height:1.3!important;gap:4px!important}\nhtml body .d20x-item-form-standard :is(input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea){box-sizing:border-box!important;min-width:0!important;width:100%!important;max-width:100%!important;background:#121112!important;color:#f1ecee!important;border:1px solid #443b3e!important;border-radius:4px!important;font-size:12px!important}\nhtml body .d20x-item-form-standard :is(input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),select){height:34px!important;min-height:34px!important;padding:5px 8px!important}\nhtml body .d20x-item-form-standard input[type=file]{padding:6px!important;font-size:11px!important}\nhtml body .d20x-item-form-standard input[type=file]::file-selector-button{background:#30262a;color:#eee;border:1px solid #675058;border-radius:3px;padding:5px 8px;margin-right:8px;cursor:pointer}\nhtml body .d20x-item-form-standard textarea{min-height:76px!important;padding:8px!important;resize:vertical}\nhtml body .d20x-item-form-standard :is(input,select,textarea):focus{outline:none!important;border-color:var(--item-accent)!important;box-shadow:0 0 0 1px var(--item-accent)!important}\nhtml body .d20x-item-form-standard [hidden]{display:none!important}\nhtml body #nexItemEditor.d20x-item-form-standard .nex-editor-field{gap:4px!important}\nhtml body dialog.d20x-item-form-standard{width:min(580px,calc(100vw - 24px))!important;max-height:85vh!important;overflow:auto!important}\nhtml body dialog.d20x-item-form-standard .argus-item-edit-fields>label{display:grid!important}\nhtml body dialog.d20x-item-form-standard .argus-item-edit-fields>small{grid-column:1/-1}\n@media(max-width:570px){html body #nex52Editor.d20x-item-form-standard :is(.nex-hb-weapon-fields,.nex-hb-protection-fields,.nex-hb-general-fields,.nex-hb-cursed-fields),html body #nexItemEditor.d20x-item-form-standard .nex-editor-grid,html body dialog.d20x-item-form-standard .argus-item-edit-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important}html body #nexItemEditor.d20x-item-form-standard .nex-editor-grid .span-2{grid-column:1/-1!important}html body #nex52Editor.d20x-item-form-standard #nex51Form{padding:10px!important}}\n@media(max-width:330px){html body #nex52Editor.d20x-item-form-standard :is(.nex-hb-weapon-fields,.nex-hb-protection-fields,.nex-hb-general-fields,.nex-hb-cursed-fields),html body #nexItemEditor.d20x-item-form-standard .nex-editor-grid,html body dialog.d20x-item-form-standard .argus-item-edit-fields{grid-template-columns:1fr!important}}\n";document.head.append(itemStyle);

 // Shared compact acquisition buttons. Preserve native handlers and disabled state.
 const acquisitionStyle=document.createElement('style');
 acquisitionStyle.id='d20x-acquisition-standard';
 acquisitionStyle.textContent=`
 html body button.d20x-acquisition.d20x-acquisition{box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:32px!important;min-width:32px!important;max-width:32px!important;height:32px!important;min-height:32px!important;padding:0!important;flex:0 0 32px!important;border:1px solid #ed5965!important;border-radius:4px!important;background:#c02d39!important;color:#fff!important;font-size:0!important;line-height:0!important;opacity:1!important;position:relative!important;overflow:hidden!important;text-indent:0!important;white-space:nowrap!important}
 html body button.d20x-acquisition::before{content:none!important} html body button.d20x-acquisition::after{content:'+';font:700 18px/1 Arial,sans-serif!important;position:absolute!important;inset:0;display:grid;place-items:center;pointer-events:none} html body button.d20x-acquisition>*{visibility:hidden!important}
 html body button.d20x-acquisition:disabled,html body button.d20x-acquisition[aria-disabled="true"]{background:#292124!important;border-color:#44363a!important;color:#a92837!important;cursor:default!important}
 html body button.d20x-acquisition:disabled::after,html body button.d20x-acquisition[aria-disabled="true"]::after{content:'';width:15px;height:15px;inset:0;margin:auto;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='black' d='M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z'/%3E%3C/svg%3E") center/contain no-repeat}
 html body button.d20x-acquisition[data-acquisition-owned="true"]::after{content:'✓';font-size:15px!important;width:auto;height:auto;background:none;mask:none;color:#c9c1cb}
 html body button.d20x-acquisition:focus-visible{outline:2px solid #fff;outline-offset:2px}
 `;
 acquisitionStyle.textContent += '\n.argus-power-lock{color:#a92837!important}';
 acquisitionStyle.textContent += `
 html body details.d20x-acquisition-card{position:relative!important}
 html body details.d20x-acquisition-card>summary{padding-right:48px!important;min-height:40px!important;box-sizing:border-box}
 html body details.d20x-acquisition-card>summary>button.d20x-acquisition{position:absolute!important;top:50%!important;right:6px!important;transform:translateY(-50%)!important;margin:0!important;max-width:32px!important;z-index:2}
 html body details.d20x-acquisition-card>summary{position:relative!important}
 html body button.d20x-acquisition.d20x-acquisition>span.d20x-acquisition-label{display:none!important}
 html body button.d20x-acquisition.d20x-acquisition::after{font-size:18px!important}
 html body button.d20x-acquisition.d20x-acquisition:disabled::after{font-size:12px!important}
 html body button.d20x-acquisition.d20x-acquisition[data-acquisition-owned="true"]::after{font-size:15px!important}
 html body details.d20x-acquisition-card>summary>.argus-power-lock{display:none!important}
 html body .argus-spell-catalog-row{align-items:start!important}
 html body .argus-spell-catalog-row>button.d20x-acquisition{margin-top:4px!important;justify-self:end}
 html body .n215-row-main>button.d20x-acquisition,html body .nex-item-card-header>button.d20x-acquisition{margin-left:auto!important;align-self:center}
 html body .argus-power-toolbar>button.d20x-acquisition,html body .right-head>button.d20x-acquisition{margin-left:auto!important}
 `;

 acquisitionStyle.textContent += `
 html body button.d20x-acquisition.d20x-acquisition:is(#n215AddAbility,#nexRitualAddButton,#addItem,#argusAddItem,#d20xOpenConditionCatalog,#d20xAddAlly,.argus-power-toolbar > button.argus-power-add,.argus-spell-add):not(:disabled):not([aria-disabled="true"]):not([data-acquisition-owned="true"]){width:88px!important;min-width:88px!important;max-width:88px!important;flex:0 0 88px!important;color:#fff!important}
 html body button.d20x-acquisition.d20x-acquisition:is(#n215AddAbility,#nexRitualAddButton,#addItem,#argusAddItem,#d20xOpenConditionCatalog,#d20xAddAlly,.argus-power-toolbar > button.argus-power-add,.argus-spell-add):not(:disabled):not([aria-disabled="true"]):not([data-acquisition-owned="true"])::after{content:'Adicionar'!important;font:700 12px/1 Arial,sans-serif!important;color:#fff!important;white-space:nowrap!important}
 `;

 acquisitionStyle.textContent += `
 html body button.n215-add.d20x-acquisition,html body button.nex-item-plus.d20x-acquisition,html body .argus-power-catalog button.argus-power-add.d20x-acquisition{width:32px!important;min-width:32px!important;max-width:32px!important;flex:0 0 32px!important}
 html body button.n215-add.d20x-acquisition:not(:disabled):not([data-acquisition-owned="true"])::after,html body button.nex-item-plus.d20x-acquisition:not(:disabled):not([data-acquisition-owned="true"])::after,html body .argus-power-catalog button.argus-power-add.d20x-acquisition:not(:disabled):not([data-acquisition-owned="true"])::after{content:'+'!important;font:700 18px/1 Arial,sans-serif!important}
 `;
 // Ajustes exclusivos dos controles de Extras da ficha de Ordem.
 acquisitionStyle.textContent += `
 html body #sheetScreen #interludio .d20x-interlude-compact button[data-d20x-rest="reset"]{background:transparent!important;border:0!important;box-shadow:none!important;color:#ef6975!important;padding:4px 0!important}
 html body #sheetScreen #interludio .d20x-interlude-compact button[data-d20x-rest="reset"]:hover{background:transparent!important;text-decoration:underline}
 html body #sheetScreen #interludio .d20x-interlude-compact button[data-d20x-rest="reset"]:focus-visible{outline:2px solid #ef6975!important;outline-offset:3px}
 html body #sheetScreen #d20x-allies #d20xAddAlly:not(:disabled){background:#a92837!important;border-color:#a92837!important;color:#fff!important}
 `;
 document.head.append(acquisitionStyle);
 const acquisitionSelector='button.n215-add, button.nex-item-plus, .argus-power-catalog button.argus-power-add, #sheetScreen button.argus-power-add, #sheetScreen button.argus-spell-add, #editor button[data-u-add], #sheetScreen button, #editor button, dialog button';
 const standardizeAdd=(b)=>{
  if(!b.matches(acquisitionSelector))return;
  const label=(b.textContent||'').trim();
  if(b.hasAttribute('data-n215-remove')){b.classList.remove('d20x-acquisition');return;}
  const known=b.matches('button.n215-add, button.nex-item-plus, .argus-power-catalog button.argus-power-add, #sheetScreen button.argus-power-add, #sheetScreen button.argus-spell-add, #editor button[data-u-add]');
  const isAdd=/^(?:[+＋]\s*)?Adicionar(?:\s|$)/i.test(label);
  if(!known&&!isAdd&&!b.classList.contains('d20x-acquisition'))return;
  if(!known&&!isAdd){b.classList.remove('d20x-acquisition');for(const span of b.querySelectorAll(':scope > .d20x-acquisition-label'))span.replaceWith(...span.childNodes);return;}
  b.classList.add('d20x-acquisition');
  const card=b.closest('details');
  if(card&&b.parentElement===card&&card.querySelector(':scope > summary')){
   const summary=card.querySelector(':scope > summary');
   card.classList.add('d20x-acquisition-card');
   b.addEventListener('click',event=>{event.stopPropagation();event.preventDefault();});
   summary.append(b);
  }
  for(const node of Array.from(b.childNodes)){
   if(node.nodeType===3&&node.textContent.trim()){
    const span=document.createElement('span');span.className='d20x-acquisition-label';
    node.before(span);span.append(node);
   }
  }
  if(!b.hasAttribute('title')||b.dataset.acquisitionGeneratedTitle==='true'){b.title=label==='+'?'Adicionar à ficha':label;b.dataset.acquisitionGeneratedTitle='true';}
  if(!b.hasAttribute('aria-label')||b.dataset.acquisitionGeneratedLabel==='true'){b.setAttribute('aria-label',b.title||label);b.dataset.acquisitionGeneratedLabel='true';}
  const owned=/^(?:✓|Adicionado(?:a)?|Já (?:está na ficha|adicionado(?:a)?))$/i.test(label);
  if(owned)b.dataset.acquisitionOwned='true';else if(b.hasAttribute('data-acquisition-owned'))delete b.dataset.acquisitionOwned;
 };
 const scanAdds=(node)=>{if(node.nodeType!==1)return;if(node.matches('button'))standardizeAdd(node);node.querySelectorAll(acquisitionSelector).forEach(standardizeAdd);};
 const startAdds=()=>{scanAdds(document.body);new MutationObserver(records=>{for(const record of records){if(record.type==='characterData'){const b=record.target.parentElement?.closest('button');if(b)standardizeAdd(b);}else{if(record.target.matches?.('button'))standardizeAdd(record.target);record.addedNodes.forEach(scanAdds);}}}).observe(document.body,{childList:true,subtree:true,characterData:true});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startAdds,{once:true});else startAdds();
 // Shared sliders: reflect the actual min, max and selected value on the red track.
 const rangePercent=(min,max,value)=>max>min?Math.max(0,Math.min(100,100*(value-min)/(max-min))):0;
 const syncRange=(input)=>{
  if(!input?.matches?.('input[type="range"]'))return;
  const min=input.min===''?0:Number(input.min),max=input.max===''?100:Number(input.max);
  const percent=rangePercent(min,max,input.valueAsNumber);
  input.setAttribute('data-d20x-range','');
  input.style.setProperty('--d20x-range-fill',(Number.isFinite(percent)?percent:0)+'%');
 };
 const scanRanges=node=>{if(node.nodeType!==1)return;syncRange(node);node.querySelectorAll('input[type="range"]').forEach(syncRange);};
 const startRanges=()=>{
  scanRanges(document.body);
  document.addEventListener('input',e=>syncRange(e.target));
  document.addEventListener('change',e=>syncRange(e.target));
  new MutationObserver(records=>{for(const record of records){if(record.type==='attributes')syncRange(record.target);else record.addedNodes.forEach(scanRanges);}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['min','max','value','type']});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startRanges,{once:true});else startRanges();
 const apply=()=>{const root=document.querySelector('#sheetScreen, #editor');if(root)root.dataset.d20xSheetStandard=standard.reference;};
 // Granted ability sections always follow ordinary abilities, including after live updates.
 // Move existing nodes (not copies), and only when needed to avoid observer loops.
 const grantedGroupSelector='[data-d20x-grant-group],.d20x-granted-trail-group,.d20x-multi-ability-group';
 function placeGrantedGroupsLast(root){
  if(!root)return false;
  const children=Array.from(root.children),groups=children.filter(el=>el.matches(grantedGroupSelector));
  if(!groups.length||children.slice(-groups.length).every((el,i)=>el===groups[i]))return false;
  root.append(...groups);return true;
 }
 window.D20XSheetStandard=Object.freeze({config:standard,canSpend,available,apply,syncRange,placeGrantedGroupsLast});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();

 // Shared ability-field actions: align to the control, not to the label above it.
 const abilityFieldActions=document.createElement('style');
 abilityFieldActions.id='d20x-shared-ability-field-actions';
 abilityFieldActions.textContent=`
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]))):has(>button,>.actions,>.d20x-ar-actions,>.d20x-multi-actions){
  align-items:end!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]))):has(>button,>.actions,>.d20x-ar-actions,>.d20x-multi-actions)>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])){
  align-self:end!important; margin:0!important; min-width:0!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]))):has(>button,>.actions,>.d20x-ar-actions,>.d20x-multi-actions)>label>:is(select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])){
  box-sizing:border-box!important; min-height:34px!important; height:34px!important; margin-bottom:0!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])))>:is(button,.actions,.d20x-ar-actions,.d20x-multi-actions){
  align-self:end!important; margin-bottom:0!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])))>button,
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) :is(#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]) :is(div,section):has(>label:has(>select,>input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])))>:is(.actions,.d20x-ar-actions,.d20x-multi-actions)>button{
  box-sizing:border-box!important; min-height:34px!important; margin-top:0!important; margin-bottom:0!important;
}
/* Seal statistics use two balanced columns, with the reset attached to its own counter. */
html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-counter){
  display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 12px!important;align-items:center!important;
}
html body #sheetScreen #n16AbilityList .d20x-ar-counter{
  min-width:0;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;
}
html body #sheetScreen #n16AbilityList .d20x-ar-counter>button{
  box-sizing:border-box!important;width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;margin:0!important;
}
html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-field):has(>button){
  align-items:end!important;gap:8px!important;
}
html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-field):has(>button)>.d20x-ar-field{
  flex:1 1 110px;min-width:0!important;
}
html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-field):has(>button)>button{
  box-sizing:border-box!important;align-self:end!important;min-height:34px!important;margin:0!important;
}
@media(max-width:360px){
 html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-field):has(>button){flex-wrap:wrap!important;}
 html body #sheetScreen #n16AbilityList .d20x-ar-row:has(>.d20x-ar-field):has(>button)>.d20x-ar-field{min-width:min(115px,100%)!important;}
 html body #sheetScreen #n16AbilityList .d20x-ar-counter{gap:4px!important;}
}

/* One compact horizontal field/action row for every RPG sheet. */
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row{
 display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:end!important;gap:8px!important;min-width:0!important;box-sizing:border-box!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row>label{
 display:grid!important;gap:4px!important;min-width:0!important;margin:0!important;padding:0!important;font-size:11px!important;line-height:1.3!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row>:is(select,input),html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row>label>:is(select,input){
 box-sizing:border-box!important;width:100%!important;min-width:0!important;height:34px!important;min-height:34px!important;margin:0!important;padding:5px 8px!important;
}
html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row>button{
 box-sizing:border-box!important;align-self:end!important;min-height:34px!important;width:auto!important;max-width:min(42vw,175px)!important;margin:0!important;padding:5px 10px!important;line-height:1.25!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere!important;
}
/* Existing horizontal rows with unlabeled inputs, without changing resource bars. */
html body :is(#sheetScreen,#editor) :is(.argus-row,.u-roll-row):has(>:is(select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]))):has(>button){
 align-items:center!important;
}
html body :is(#sheetScreen,#editor) :is(.argus-row,.u-roll-row):has(>button)>:is(select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]),button){
 box-sizing:border-box!important;min-height:34px!important;margin-top:0!important;margin-bottom:0!important;
}
@media(max-width:300px){
 html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row{grid-template-columns:minmax(0,1fr)!important;}
 html body :is(#sheetScreen,#editor,[data-d20x-sheet-standard]) .d20x-field-action-row>button{max-width:100%!important;width:100%!important;}
}
`;
 document.head.append(abilityFieldActions);

 // Normalize legacy cards that place a standalone field immediately before an action.
 // Reuse the original DOM nodes, preserving their event handlers, disabled states and data attributes.
 const sheetActionRoots='#n16AbilityList,#originDescription,#argusPowers,#argusCasting,#argusMagic,#argusCombat,#uAbilities,#uCasting,[data-sheet-view="abilities"],[data-sheet-view="magic"],[data-sheet-view="casting"],[data-sheet-view="combat"]';
 const actionInput='select:not([hidden]),input:not([hidden]):not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=button]):not([type=submit]):not([type=reset]):not([type=color])';
 const pairField=e=>!!e&&!e.hidden&&(e.matches(actionInput)||e.matches('label')&&!!e.querySelector(':scope > '+actionInput.replaceAll(',',',:scope > ')));
 const pairAction=b=>{
  if(!b||b.hidden||!b.matches('button')||b.matches('[data-u-add],[data-nex-auto-cancel],[data-nex-ability-remove]'))return false;
  const label=(b.textContent||'').trim();
  return !!label&&!/^(?:[×✕+＋↻−–-]|remover|excluir|cancelar|fechar|voltar|editar|resetar|reiniciar|adicionar)(?:\s|$)/i.test(label);
 };
 function alignLegacyActions(root){
  if(!root)return 0;
  let count=0;
  const cards=root.querySelectorAll('details.argus-standard-card,details.u-entry>.u-entry-body,[data-d20x-ability-controls]');
  for(const card of cards){
   if(card.closest('.d20x-field-action-row'))continue;
   for(const field of [...card.children]){
    if(field.parentElement!==card||!pairField(field))continue;
    const button=field.nextElementSibling;if(!pairAction(button))continue;
    const row=document.createElement('div');row.className='d20x-field-action-row';
    field.before(row);row.append(field,button);count++;
   }
  }
  return count;
 }
 const startSharedActionRows=()=>{
  const sheet=document.querySelector('#sheetScreen,#editor');
  if(!sheet)return;
  let queued=false;const refresh=()=>{queued=false;for(const root of sheet.querySelectorAll(sheetActionRoots))alignLegacyActions(root);};
  refresh();
  new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(refresh);}}).observe(sheet,{childList:true,subtree:true});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startSharedActionRows,{once:true});else startSharedActionRows();

 // Shared button labels: never display a zero-cost PE/PD suffix. Preserve icons and events.
 const zeroCostSuffix=/\s*·\s*0\s+(?:PE|PD)\s*$/i;
 function hideZeroCost(button){
  if(!button?.matches?.('button'))return;
  const match=zeroCostSuffix.exec(button.textContent||'');if(!match)return;
  const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
  let node,offset=0;while((node=walker.nextNode())){const original=node.nodeValue,next=original.slice(0,Math.max(0,match.index-offset));offset+=original.length;if(next!==original)node.nodeValue=next;}
 }
 function scanZeroCosts(node){if(node.nodeType!==1)return;hideZeroCost(node.closest('button'));node.querySelectorAll('button').forEach(hideZeroCost);}
 function startZeroCosts(){
  scanZeroCosts(document.body);
  new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')hideZeroCost(record.target.parentElement?.closest('button'));else{hideZeroCost(record.target.closest?.('button'));record.addedNodes.forEach(scanZeroCosts);}}}).observe(document.body,{subtree:true,childList:true,characterData:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startZeroCosts,{once:true});else startZeroCosts();

 // Shared ability layout: original description first, automation below, supplementary details last.
 // Move original DOM nodes instead of copying text so live values, formatting and event handlers survive.
 const abilityRoots='#n16AbilityList,#argusPowers,#uAbilities,#originDescription';
 const descClass='d20x-shared-ability-description';
 const hiddenAbilityDesc='.d20x-poss-99full,.d20x-para-full,.d20x-grant-full-description,.d20x-ar-full-description';
 const nativeDescription='.nex-ability-description,.d20x-ar-description,.'+descClass;
 const abilityStyle=document.createElement('style');abilityStyle.id='d20x-shared-ability-descriptions';abilityStyle.textContent=
 '#n16AbilityList .nexv16-detail>.'+descClass+'{display:block!important;margin:5px 0 9px!important;padding:0 0 9px!important;border:0!important;border-bottom:1px solid #383338!important;background:transparent!important;border-radius:0!important;color:#e6e0e2;font-size:12px!important;line-height:1.45;overflow-wrap:anywhere;white-space:pre-line}'+
 '#originDescription>.'+descClass+'{margin:7px 0 9px!important;padding-bottom:9px;border-bottom:1px solid #383338;color:#e6e0e2;font-size:12px;line-height:1.45}'+
 '#argusPowers .argus-standard-card>.'+descClass+'{margin-top:8px!important;margin-bottom:9px!important;padding-bottom:9px;border-bottom:1px solid #383338;overflow-wrap:anywhere}'+
 '#uAbilities .u-entry-body>textarea.'+descClass+'{display:block;width:100%;min-height:76px;box-sizing:border-box;margin:0 0 7px;resize:vertical;line-height:1.45}';
 document.head.append(abilityStyle);
 const tagDescription=el=>{if(!el.classList.contains(descClass))el.classList.add(descClass);};
 const isMore=el=>el.matches('details.nex-ability-extra')&&/^\s*Mais informaç(?:ões|ão)\s*$/i.test(el.querySelector(':scope > summary')?.textContent||'');
 function standardOrdemDescriptions(root){
  for(const detail of root.querySelectorAll('[data-nex-ability-id] > .nexv16-detail')){
   const more=[...detail.querySelectorAll('.nex-ability-extra')].filter(isMore).filter(el=>el.parentElement===detail||el.parentElement?.matches(nativeDescription));
   // Supplement extensions previously moved the primary description under "Mais informações".
   const existing=[...detail.children].filter(el=>el.matches(nativeDescription)&&el.textContent.trim());
   const firstControl=[...detail.children].find(el=>el.matches('.nex-auto-effect,[data-ar-panel],[data-poss-panel],[data-para-panel],[data-d20x-ability-controls],.actions')||more.includes(el));
   for(const m of more){
    for(const body of [...m.children].filter(el=>el.matches(hiddenAbilityDesc)&&el.textContent.trim())){
     tagDescription(body);detail.insertBefore(body,firstControl||m.parentElement===detail&&m||null);
    }
   }
   const tail=[...detail.children].slice(-more.length);
   if(more.length&&more.some((m,i)=>m.parentElement!==detail||tail[i]!==m))detail.append(...more);
   for(const desc of existing){
    tagDescription(desc);
    if(firstControl?.parentElement===detail&&desc.compareDocumentPosition(firstControl)&Node.DOCUMENT_POSITION_PRECEDING)detail.insertBefore(desc,firstControl);
   }
  }
 }
 function standardArgusDescriptions(root){
  for(const card of root.querySelectorAll('details.argus-standard-card')){
   const description=[...card.children].filter(el=>el.matches('.argus-organized-description,.argus-full-description,.argus-book-text,.argus-supp-note'));
   const firstControl=[...card.children].find(el=>!description.includes(el)&&(el.matches('button,input,select,textarea,label,.d20x-field-action-row')||el.querySelector('button,input,select,textarea')));
   if(firstControl&&description.some(el=>el.compareDocumentPosition(firstControl)&Node.DOCUMENT_POSITION_PRECEDING))for(const el of description)card.insertBefore(el,firstControl);
   for(const el of description)if(!el.matches('.argus-supp-note'))tagDescription(el);
  }
 }
 function standardUniversalDescriptions(root){
  for(const body of root.querySelectorAll('.u-entry-body')){
   const description=body.querySelector(':scope > textarea');
   if(!description)continue;
   tagDescription(description);if(!description.hasAttribute('aria-label'))description.setAttribute('aria-label','Descrição e efeitos');
   if(body.firstElementChild!==description)body.prepend(description);
  }
 }
 function standardOriginDescription(root){
  const description=[...root.children].find(el=>el.matches('p:not(.hint):not(.muted),.nex-ability-description')&&el.textContent.trim());
  if(description)tagDescription(description);
  const more=[...root.children].filter(isMore),tail=[...root.children].slice(-more.length);
  if(more.length&&more.some((m,i)=>tail[i]!==m))root.append(...more);
 }
 function refreshAbilityDescriptions(){
  const origin=document.getElementById('originDescription');if(origin)standardOriginDescription(origin);
  const ordem=document.getElementById('n16AbilityList');if(ordem){standardOrdemDescriptions(ordem);placeGrantedGroupsLast(ordem);}
  const argus=document.getElementById('argusPowers');if(argus){standardArgusDescriptions(argus);placeGrantedGroupsLast(argus);}
  const universal=document.getElementById('uAbilities');if(universal){standardUniversalDescriptions(universal);placeGrantedGroupsLast(universal);}
 }
 function startAbilityDescriptions(){
  let queued=false;const refresh=()=>{queued=false;refreshAbilityDescriptions();};refresh();
  new MutationObserver(records=>{
   if(queued)return;
   const relevant=records.some(r=>r.target.nodeType===1&&r.target.closest(abilityRoots)||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(abilityRoots)||n.querySelector(abilityRoots))));
   if(relevant){queued=true;queueMicrotask(refresh);}
  }).observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startAbilityDescriptions,{once:true});else startAbilityDescriptions();
})();
