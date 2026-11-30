
(() => {
 const view=document.getElementById('fusionView');if(!view)return;
 const ns='http://www.w3.org/2000/svg';
 const drawings={
  tree:'<path d="M50 7 28 40h12L19 63h14L10 87h34v12h12V87h34L67 63h14L60 40h12Z"/>',
  snowman:'<circle cx="50" cy="66" r="25"/><circle cx="50" cy="33" r="16"/><path d="M30 17h40M39 16V6h22v10M27 59 9 44M73 59l18-15M45 33h1m9 0h1m-6 5 12 3-12 3M50 57v1m0 12v1m0 12v1M38 47l25 2-5 16"/>',
  stars:'<path d="m50 6 8 24 25 1-20 15 7 24-20-15-20 15 7-24-20-15 25-1ZM20 63l4 12 13 1-10 8 4 12-11-8-11 8 4-12-10-8 13-1ZM79 58l4 12 13 1-10 8 4 12-11-8-11 8 4-12-10-8 13-1Z"/>',
  present:'<path d="M14 39h72v18H14zM20 57v37h60V57M43 39v55m14-55v55M50 38C15 36 19 9 36 14c9 3 14 13 14 24Zm0 0c35-2 31-29 14-24-9 3-14 13-14 24Z"/>',
  gingerbread:'<path d="M50 8a15 15 0 0 1 12 25l22 13q7 5 3 12t-12 3L65 55l2 17 8 17q4 10-5 11-6 1-10-6L50 79 40 94q-4 7-10 6-9-1-5-11l8-17 2-17-10 6q-8 4-12-3t3-12l22-13A15 15 0 0 1 50 8Z"/><path d="M44 20h1m10 0h1m-12 7q6 6 12 0M21 49l5 8m48 0 5-8M30 88l9 4m22 0 9-4"/><circle cx="50" cy="48" r="2"/><circle cx="50" cy="60" r="2"/><circle cx="50" cy="72" r="2"/>',
  wisemen:'<g stroke-width="2.3"><path d="M5 31l1-12 6 6 5-9 5 9 6-6 1 12zM35 25l1-12 7 6 7-10 7 10 7-6 1 12zM71 31l1-12 6 6 5-9 5 9 6-6 1 12z"/><circle cx="17" cy="39" r="8"/><circle cx="50" cy="33" r="9"/><circle cx="83" cy="39" r="8"/><path d="M11 45l6 9 6-9m20-5 7 10 7-10m20 5 6 9 6-9M11 52 3 92h28l-8-40m20-3-9 43h32l-9-43m20 3-8 40h28l-8-40M10 64l7 6 8-6m17-3 8 7 8-7m17 3 8 6 8-6M12 70h10v10H12zm33-2h10v11H45zm33 2h10v10H78z"/></g>',
  reindeer:'<path d="M35 35Q26 21 15 30q0 12 17 16M65 35q9-14 20-5 0 12-17 16M37 35 29 21 30 8m-1 13-13-5-4-9m19 10 10-7M63 35l8-14-1-13m1 13 13-5 4-9M69 17 59 10M50 30c-17 0-22 12-18 30l7 22q11 17 22 0l7-22c4-18-1-30-18-30Z"/><path d="M39 52h1m20 0h1M43 80q7 5 14 0"/><ellipse cx="50" cy="70" rx="9" ry="6"/>',
  santa:'<path d="M22 34Q30 8 56 10q19 0 26 19l-12-4-3 9M20 34q-5 0-5 6t5 7h49q6 0 6-7t-6-6Z"/><circle cx="84" cy="31" r="6"/><path d="M25 47v13q-9 5-6 15 1 6 10 8-1 9 10 10 5 10 11 3 7 6 12-3 11-1 10-10 9-2 10-8 3-10-6-15V47M35 55h1m27 0h1M50 55q-6 7 0 9 6-2 0-9M50 69q-8-8-17 2 8 5 17 0 9 5 17 0-9-10-17-2m-6 9q6 5 12 0"/>'
 };
 const add=(el,name)=>{const s=document.createElementNS(ns,'svg');s.setAttribute('class','da-fusion-chalk');s.setAttribute('viewBox','0 0 100 104');s.setAttribute('aria-hidden','true');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2.6');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.dataset.motif=name;s.innerHTML=drawings[name];el.append(s);};
 const hero=view.querySelector('.fusionIntro');if(hero){for(const cls of ['da-hero-cabin','da-hero-todo']){const art=document.createElement('span');art.className='da-fusion-hero-chalk '+cls;art.setAttribute('aria-hidden','true');hero.append(art);}}const rotation=['snowman','stars','present','tree','gingerbread','wisemen','reindeer','santa'];view.querySelectorAll('.fusionCard').forEach((el,i)=>add(el.querySelector('.da-recipe-art'),rotation[i%rotation.length]));
})();
