
(() => {
  'use strict';
  const KEY='droidatlas-theme-v1';
  const root=document.documentElement;
  const choice=document.getElementById('da-theme-choice');
  const previewTheme=document.querySelector('meta[name="droidatlas-preview-theme"]')?.content;
  const preview=[...choice.options].some(option=>option.value===previewTheme)?previewTheme:null;
  function choose(id,save){
    const options=[...choice.options];
    const selected=options.find(option=>option.value===id)||options.find(option=>option.value==='default');
    id=selected.value;
    root.toggleAttribute('data-da-paint',selected.hasAttribute('data-workshop-paint'));
    root.setAttribute('data-da-theme',id);
    choice.value=id;
    if(save&&!preview){try{localStorage.setItem(KEY,id)}catch(_){}}
  }
  let saved='default';
  try{saved=localStorage.getItem(KEY)||saved}catch(_){}
  choose(preview||saved,false);
  choice.addEventListener('change',()=>choose(choice.value,true));
})();

/* Shared Fusion rarity filtering. Existing rarity groups are the data source.
   Preserve verification button, recipe DOM and stored collection data. */
(()=>{
 const root=document.documentElement,view=document.getElementById('fusionView'),select=document.getElementById('da-fusion-rarity'),panel=select.closest('.da-fusion-rarity-card'),count=view.querySelector('.fusionCount'),countText=count.firstChild,groups=[...view.querySelectorAll('.fusionGroup')].map(el=>({el,rarity:el.querySelector('h2').textContent.trim(),count:el.querySelectorAll('.fusionCard').length})),total=groups.reduce((n,g)=>n+g.count,0);
 for(const g of groups){const option=document.createElement('option');option.value=g.rarity;option.textContent=g.rarity;select.append(option);}
 function apply(){panel.hidden=false;const rarity=select.value;let shown=0;for(const g of groups){g.el.hidden=rarity!=='All'&&g.rarity!==rarity;if(!g.el.hidden)shown+=g.count;}countText.textContent=rarity==='All'?total+' known recipes':shown+' of '+total+' recipes';}
 select.addEventListener('change',apply);apply();
})();
