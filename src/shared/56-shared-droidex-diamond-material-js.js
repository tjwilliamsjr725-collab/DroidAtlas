
(()=>{'use strict';
// Original browser analogue of UEFN material inputs, not an Epic/FOAD asset or shader.
// Dielectric IOR 2.42, metallic 0, small roughness, Schlick Fresnel; synthetic studio environment.
const SEL='#droidexView .dxVariant.filled[data-variant="Diamond"]',W=440,H=152,IOR=2.42,F0=((IOR-1)/(IOR+1))**2;
const plate=document.createElement('canvas');plate.width=W;plate.height=H;const c=plate.getContext('2d');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));let seed=20581;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const norm=(x,y,z)=>{let n=Math.hypot(x,y,z);return[x/n,y/n,z/n]};
function env(x,y){return clamp(.10+.72*Math.exp(-((x+.48)**2/.12+(y-.28)**2/.17))+.83*Math.exp(-((x-.55)**2/.09+(y+.45)**2/.11))+.28*Math.exp(-((y-.72)**2/.06))+.11*Math.cos(x*6+y*4));}
function shade(nx,ny,nz,x,y){const f=F0+(1-F0)*(1-nz)**5;let r=env(2*nx*nz,2*ny*nz);let refr=env(-nx*IOR+x*.35,-ny*IOR+y*.2);let l=clamp(.13+.42*refr+.75*r+f*.25);return [Math.round(26+229*l),Math.round(73+182*l),Math.round(123+132*l)];}
const rgb=a=>`rgb(${a.map(v=>Math.round(clamp(v,0,255))).join(',')})`;
const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#c8f2ff');bg.addColorStop(.35,'#4e9cc9');bg.addColorStop(.65,'#174471');bg.addColorStop(1,'#d8f5ff');c.fillStyle=bg;c.fillRect(0,0,W,H);
// A shallow brilliant-cut lattice, with larger angular facets that remain legible on a phone.
const rows=[[[0,0],[80,0],[170,0],[260,0],[350,0],[440,0]],[[0,39],[50,31],[127,42],[222,25],[309,43],[389,27],[440,39]],[[0,94],[83,96],[166,76],[263,101],[352,79],[440,94]],[[0,152],[53,152],[142,152],[235,152],[327,152],[397,152],[440,152]]];
function tri(a,b,d){let mx=(a[0]+b[0]+d[0])/3,my=(a[1]+b[1]+d[1])/3;let n=norm((rnd()-.5)*1.6,(rnd()-.5)*1.5,.62+rnd()*.4);let col=shade(...n,mx/W-.5,my/H-.5);let g=c.createLinearGradient(a[0],a[1],(b[0]+d[0])/2,(b[1]+d[1])/2);let delta=18+rnd()*38;g.addColorStop(0,rgb(col.map(v=>v+delta)));g.addColorStop(.4,rgb(col));g.addColorStop(1,rgb(col.map((v,i)=>v-delta*(i===0?1:.7))));c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='rgba(204,242,255,.28)';c.lineWidth=.8;c.stroke();}
for(let k=0;k<rows.length-1;k++){let a=rows[k],b=rows[k+1],i=0,j=0;while(i<a.length-1||j<b.length-1){if(j===b.length-1||(i<a.length-1&&a[i+1][0]<=b[j+1][0])){tri(a[i],a[i+1],b[j]);i++;}else{tri(a[i],b[j],b[j+1]);j++;}}}
// Fine dispersion along a few facet junctions; no full-spectrum fill or internal crystal glow.
for(const [x,y,dx,dy] of [[80,0,50,31],[166,76,222,25],[309,43,352,79],[263,101,327,152],[50,31,83,96]]){let g=c.createLinearGradient(x,y,dx,dy);g.addColorStop(0,'#fff0');g.addColorStop(.4,'#d7faffb0');g.addColorStop(.65,'#fff2c999');g.addColorStop(1,'#fff0');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(dx,dy);c.stroke();}
// Low-roughness polished table reflection, deliberately directional rather than matte Kyber.
let gloss=c.createLinearGradient(0,0,0,H);gloss.addColorStop(0,'#ffffffa8');gloss.addColorStop(.12,'#ffffff24');gloss.addColorStop(.33,'#ffffff00');gloss.addColorStop(.75,'#ffffff00');gloss.addColorStop(1,'#c8edff60');c.fillStyle=gloss;c.fillRect(0,0,W,H);
// Reuse the exact already-rendered plate for the premium Diamond skin.
// Serialize lazily on first Diamond selection; no new canvas or animation loop.
const materialRoot=document.documentElement;
function exposeDiamondPlate(){if(materialRoot.dataset.daTheme==='diamond'&&!materialRoot.style.getPropertyValue('--da-diamond-facet-texture'))materialRoot.style.setProperty('--da-diamond-facet-texture','url("'+plate.toDataURL('image/png')+'")');}
new MutationObserver(exposeDiamondPlate).observe(materialRoot,{attributes:true,attributeFilter:['data-da-theme']});exposeDiamondPlate();
const states=new Map(),visible=new Set();
function update(e){e.classList.toggle('dxDiamondVisible',visible.has(e)&&!document.hidden);}
const io=new IntersectionObserver(entries=>{for(const en of entries){if(!states.has(en.target))continue;if(en.isIntersecting)visible.add(en.target);else visible.delete(en.target);update(en.target);}});
function sync(){for(const [e,s] of states){if(!e.isConnected||!e.matches(SEL)){io.unobserve(e);visible.delete(e);e.classList.remove('dxDiamondVisible');s.canvas.remove();s.sheen.remove();states.delete(e);}}for(const e of document.querySelectorAll(SEL)){if(states.has(e))continue;let canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='dxDiamondCanvas';canvas.setAttribute('aria-hidden','true');canvas.getContext('2d').drawImage(plate,0,0);let sheen=document.createElement('span');sheen.className='dxDiamondSheen';sheen.setAttribute('aria-hidden','true');e.append(canvas,sheen);states.set(e,{canvas,sheen});io.observe(e);}}
let queued=false;new MutationObserver(records=>{if(!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches('.dxDiamondCanvas,.dxDiamondSheen,.dxStellarCanvas,.dxCosmicCanvas'))))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}).observe(document.getElementById('droidexView'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
document.addEventListener('visibilitychange',()=>{for(const e of states.keys())update(e)});sync();
})();
