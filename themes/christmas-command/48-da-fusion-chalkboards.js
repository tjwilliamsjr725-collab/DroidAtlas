
(() => {
 const view=document.getElementById('fusionView');if(!view)return;
 const add=(el,name,index)=>{if(!el)return;const s=document.createElement('span');s.className='da-fusion-chalk';s.setAttribute('aria-hidden','true');s.dataset.motif=name;s.style.setProperty('--da-chalk-position',(index*100/7)+'%');el.append(s);};
 const hero=view.querySelector('.fusionIntro');if(hero){for(const cls of ['da-hero-cabin','da-hero-todo']){const art=document.createElement('span');art.className='da-fusion-hero-chalk '+cls;art.setAttribute('aria-hidden','true');hero.append(art);}}const rotation=['snowman','stars','present','tree','gingerbread','wisemen','reindeer','santa'];view.querySelectorAll('.fusionCard').forEach((el,i)=>add(el.querySelector('.da-recipe-art'),rotation[i%rotation.length],i%rotation.length));
})();
