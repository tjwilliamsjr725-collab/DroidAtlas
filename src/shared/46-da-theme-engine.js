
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
