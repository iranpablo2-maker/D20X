/* Shared defaults for all current and future character sheets. Do not use these presentation defaults as RPG rules. */
(function(){
 'use strict';
 const standard=Object.freeze({
  version:1,reference:'ordem',theme:Object.freeze({accent:'#a92837',background:'#000',compact:true,hideScrollbars:true}),
  sections:Object.freeze(['combat','abilities','inventory','extras','description']),
  modules:Object.freeze(['creation','resources','combat','inventory','abilities','allies','conditions','dice','homebrew','settings','responsive']),
  dice:Object.freeze({notificationMs:5000,replacePrevious:true,natural20:'#75ed9e',natural1:'#ff737d'}),
  resources:Object.freeze({spending:'available-balance',periodLimits:'informational',automaticPeriodLocks:false}),
  rules:Object.freeze({source:'system-specific',preserveAttributes:true,preserveSkills:true,preserveProgression:true,preserveDiceMechanics:true})
 });
 const available=(value)=>Math.max(0,Number(value)||0);
 const canSpend=(balance,cost)=>Number.isFinite(Number(cost))&&Number(cost)>=0&&Number(cost)<=available(balance);
 const apply=()=>{const root=document.querySelector('#sheetScreen, #editor');if(root)root.dataset.d20xSheetStandard=standard.reference;};
 window.D20XSheetStandard=Object.freeze({config:standard,canSpend,available,apply});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
