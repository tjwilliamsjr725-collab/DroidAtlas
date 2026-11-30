
(() => {
'use strict';
const root=document.documentElement;
const snow=document.createElement('div'); snow.id='da-pp2-snow'; snow.setAttribute('aria-hidden','true');
let seed=1147;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
let originalSnowSeed;
for(let i=0;i<54;i++){
 if(i===27)originalSnowSeed=seed;
 const f=document.createElement('i');
 f.style.setProperty('--x',(rng()*100).toFixed(2)+'%');
 f.style.setProperty('--size',(2*(1+rng()*2.3)).toFixed(2)+'px');
 f.style.setProperty('--opacity',(.17+rng()*.45).toFixed(2));
 f.style.setProperty('--duration',(16+rng()*21).toFixed(1)+'s');
 f.style.setProperty('--delay',(-rng()*33).toFixed(1)+'s');
 f.style.setProperty('--drift',((rng()-.5)*120).toFixed(1)+'px');
 snow.append(f);
}
seed=originalSnowSeed; // Preserve the original randomized lighting sequence.
document.body.prepend(snow);
const header=document.querySelector('.commandHeader');
if(header){let film=document.createElement('div');film.className='da-pp2-header-snow';film.setAttribute('aria-hidden','true');header.prepend(film);}
const rebirth=document.getElementById('rebirthView');
if(rebirth){
 let lights=document.createElement('div');lights.className='da-pp2-outdoor-lights';lights.setAttribute('aria-hidden','true');
 const colors=[['#ffbc54','#a85a27'],['#f86b76','#882336'],['#d8fef2','#4b958e'],['#76f5bc','#1d906e'],['#9ac5ff','#4a5eae'],['#dec0ff','#775bb1']];
 for(let i=0;i<13;i++){
  const x=3+i*7.8;let y=24+Math.sin(i/12*Math.PI)*29;
  const bulb=document.createElement('i');bulb.className='da-bulb';
  bulb.style.setProperty('--x',x+'%');bulb.style.setProperty('--y',y.toFixed(1)+'px');
  bulb.style.setProperty('--rot',((rng()-.5)*23).toFixed(0)+'deg');
  bulb.style.setProperty('--light',colors[i%colors.length][0]);bulb.style.setProperty('--deep',colors[i%colors.length][1]);
  bulb.style.setProperty('--time',(2.4+rng()*3.2).toFixed(2)+'s');bulb.style.setProperty('--delay',(-rng()*5).toFixed(2)+'s');
  lights.append(bulb);
 }
 rebirth.prepend(lights);
}
const fusion=document.getElementById('fusionView');
if(fusion)fusion.querySelectorAll('.fusionIntro,.fusionCard').forEach(node=>{
 const led=document.createElement('div');led.className='da-pp2-led';led.setAttribute('aria-hidden','true');node.prepend(led);
});
const intro=document.querySelector('#droidexView .dxIntro');
if(intro){const holder=document.createElement('div');holder.className='da-dx-rooftop';holder.setAttribute('aria-hidden','true');intro.append(holder);}
const tools=document.querySelector('#droidexView .dxTools');
if(tools){const hearth=document.createElement('div');hearth.className='da-dx-hearth';hearth.setAttribute('aria-hidden','true');const fire=document.createElement('span');fire.className='da-dx-hearth-fire';hearth.append(fire);for(const name of ['firelight','mantle-left','mantle-right','floor-lantern']){const glow=document.createElement('span');glow.className='da-dx-hearth-glow '+name;hearth.append(glow);}tools.append(hearth);}
})();
