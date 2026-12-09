/* Register new RPGs here. Keep the existing IDs and names stable for saved records. */
(function(){
 const entries=[
 {id:'ordem',name:'Ordem Paranormal',description:'Investigações, horror e o paranormal.',status:'AUTOMATIZADO',sheet:'ordem',rulesUrl:null},
 {id:'Assimilação',name:'Assimilação',description:'Instintos, sobrevivência e transformação.',status:'FICHA MANUAL',sheet:'universal',rulesUrl:null},
 {id:'Sacramento',name:'Sacramento',description:'Aventuras, redenção e cartas de sina.',status:'FICHA MANUAL',sheet:'universal',rulesUrl:null},
 {id:'Argus D20',name:'Argus D20',description:'A Profunda Chama de Argus.',status:'AUTOMATIZADO',sheet:'argus',rulesUrl:null}
 ];
 const get=value=>entries.find(x=>x.id===value||x.name===value)||null;
 window.D20XSystems={entries,get,names:()=>entries.map(x=>x.name),sheetUrl:(value,create=false)=>{const s=get(value);if(!s||s.sheet==='ordem')return null;return s.sheet==='argus'?'./argus-d20.html'+(create?'?new=1':''):'./fichas-universais.html?central=1&system='+encodeURIComponent(s.name)+(create?'&new=1':'');}};
})();