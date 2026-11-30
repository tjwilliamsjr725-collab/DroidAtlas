
(()=>{'use strict';
// Original procedural analogue of UEFN metallic and roughness inputs. Not an extracted game shader.
const SEL='#droidexView .dxVariant.filled[data-variant="Beskar"]',W=440,H=152;
const plate=document.createElement('canvas');plate.width=W;plate.height=H;const c=plate.getContext('2d'),im=c.createImageData(W,H);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),gauss=x=>Math.exp(-x*x),tau=2*Math.PI;
// Domain-warped layers emulate folded steel: broad alternating alloys and fine seams.
function field(x,y){return y*4.5+x*1.35+.38*Math.sin(tau*(x*1.21+.09*Math.sin(y*4)))+.23*Math.sin(tau*(x*2.7-y*.47))+.085*Math.sin(tau*(x*5.2+y*.33));}
function height(x,y){let f=field(x,y);return .68*Math.sin(tau*f)+.15*Math.sin(tau*2*f+.3)+.06*Math.sin(tau*3*f);}
function hash(x,y){let n=Math.imul(x+71,374761393)+Math.imul(y+137,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const x=i/(W-1),y=j/(H-1),f=field(x,y),phase=f-Math.floor(f),wave=Math.cos(tau*f);
 // Finite difference normals; cool and warm alloy bands reflect the same synthetic studio lighting.
 const dx=(height(x+.002,y)-height(x-.002,y))/.004,dy=(height(x,y+.002)-height(x,y-.002))/.004;
 let nx=-dx*.013,ny=-dy*.008,nz=1,n=Math.hypot(nx,ny,nz);nx/=n;ny/=n;nz/=n;
 const rx=2*nx*nz,ry=2*ny*nz;
 let reflection=.36*gauss((rx+.45+x*.65)/.44)*gauss((ry-.26)/.48)+.39*gauss((rx-.36+(x-.66)*.7)/.40)*gauss((ry+.35)/.40);
 const alloy=.18+.28*(wave*.5+.5)+.08*Math.sin(tau*f+.8);
 const seam=.085*gauss((phase-.12)/.041)-.075*gauss((phase-.20)/.045);
 const broad=.18*gauss((x-.15+y*.24)/.15)+.25*gauss((x-.63+y*.23)/.11)+.15*gauss((x-1.03+y*.22)/.12);
 const grain=(hash(Math.floor(i/5),j)-.5)*.045+(hash(i,j)-.5)*.018;
 let l=clamp(alloy+reflection+broad+seam+grain+.09*(1-nz));
 // Raised polished rim follows the same metal instead of emitting a colored halo.
 const edge=Math.min(i,j,W-1-i,H-1-j); if(edge<8)l=clamp(l*.45+.25+.42*gauss((edge-2.5)/1.9));
 const idx=(j*W+i)*4;im.data[idx]=Math.round(13+242*l);im.data[idx+1]=Math.round(18+237*l);im.data[idx+2]=Math.round(24+231*l);im.data[idx+3]=255;
}
c.putImageData(im,0,0);
const states=new Map(),visible=new Set();
let phaseQueued=false;
function alignPhases(){if(phaseQueued)return;phaseQueued=true;requestAnimationFrame(()=>{phaseQueued=false;for(const e of visible){const s=states.get(e);if(!s||document.hidden)continue;const d=e.closest('.dxCard')?.querySelector('.dxDiamondSheen');const a=s.sheen.getAnimations()[0],b=d?.getAnimations()[0];if(!a||!b||a.currentTime==null||b.currentTime==null)continue; // CSS delay contributes 7500 ms to Beskar's local phase.
 if(Math.abs(a.currentTime-b.currentTime)>40)a.currentTime=b.currentTime;
}})}
function update(e){e.classList.toggle('dxBeskarVisible',visible.has(e)&&!document.hidden);alignPhases();}
const io=new IntersectionObserver(entries=>{for(const en of entries){if(!states.has(en.target))continue;if(en.isIntersecting)visible.add(en.target);else visible.delete(en.target);update(en.target);}});
function sync(){for(const [e,s] of states){if(!e.isConnected||!e.matches(SEL)){io.unobserve(e);visible.delete(e);e.classList.remove('dxBeskarVisible');s.canvas.remove();s.sheen.remove();states.delete(e);}}for(const e of document.querySelectorAll(SEL)){if(states.has(e))continue;const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='dxBeskarCanvas';canvas.setAttribute('aria-hidden','true');canvas.getContext('2d').drawImage(plate,0,0);const sheen=document.createElement('span');sheen.className='dxBeskarSheen';sheen.setAttribute('aria-hidden','true');e.append(canvas,sheen);states.set(e,{canvas,sheen});io.observe(e);}alignPhases();}
let queued=false;new MutationObserver(records=>{if(!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches('.dxBeskarCanvas,.dxBeskarSheen,.dxDiamondCanvas,.dxDiamondSheen,.dxStellarCanvas,.dxCosmicCanvas'))))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}).observe(document.getElementById('droidexView'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
document.addEventListener('visibilitychange',()=>{for(const e of states.keys())update(e)});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',alignPhases);sync();
})();
