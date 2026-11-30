
(()=>{'use strict';
// Original browser approximation of Epic's PBR material inputs, not a Fortnite shader.
// https://dev.epicgames.com/documentation/en-us/unreal-engine/physically-based-materials-in-unreal-engine
// https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-shiny-materials-in-unreal-engine
const SEL='#droidexView .dxVariant.filled[data-variant="Gold"]',W=440,H=152;
const plate=document.createElement('canvas');plate.width=W;plate.height=H;const c=plate.getContext('2d'),im=c.createImageData(W,H);
const BASE=[1,.766,.336],METALLIC=1,ROUGHNESS=.2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),g=x=>Math.exp(-x*x),srgb=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
// Smooth shallow convex plate with rounded bevels; reflect a synthetic studio environment.
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const x=2*i/(W-1)-1,y=2*j/(H-1)-1;
 const edgeX=Math.max(0,(Math.abs(x)-.91)/.09),edgeY=Math.max(0,(Math.abs(y)-.77)/.23);
 let nx=.16*x+Math.sign(x)*.65*edgeX,ny=.30*y+Math.sign(y)*.75*edgeY,nz=1;
 let n=Math.hypot(nx,ny,nz);nx/=n;ny/=n;nz/=n;
 const rx=2*nx*nz,ry=2*ny*nz;
 // Broad dark reflections separated by warm studio softboxes and a narrow polished highlight.
 const r=.014+.09*g((ry+.25+.11*rx)/.31)+.88*g((ry+.49-.23*rx)/(.095+ROUGHNESS*.34))+.52*g((rx-.40+.14*ry)/.28)*g((ry+.12)/.47)+.70*g((ry-.58+.10*rx)/.22)+.085*g((rx+.6)/.4);
 const h=.085*g((ry+.61-.29*rx)/.045)+.08*g((ry-.68)/.065);
 const f=(1-nz)**5;const edge=Math.min(i,j,W-1-i,H-1-j);const rim=edge<8?.35*g((edge-3)/1.9):0;
 const idx=(j*W+i)*4;
 for(let k=0;k<3;k++){const fresnel=BASE[k]*METALLIC+(1-BASE[k])*f;let energy=(r+h+rim)*fresnel*[1,.86,.48][k]; // warm metal specular, no diffuse or emission
 im.data[idx+k]=Math.round(clamp(srgb(clamp(energy)),0,255));}
 im.data[idx+3]=255;
}
c.putImageData(im,0,0);
const states=new Map(),visible=new Set();let queuedPhase=false;
function alignPhases(){if(queuedPhase)return;queuedPhase=true;requestAnimationFrame(()=>{queuedPhase=false;for(const e of visible){const s=states.get(e);if(!s||document.hidden)continue;const card=e.closest('.dxCard');const ref=card?.querySelector('.dxDiamondSheen')||card?.querySelector('.dxBeskarSheen');const a=s.sheen.getAnimations()[0],b=ref?.getAnimations()[0];if(!a||!b||a.currentTime==null||b.currentTime==null)continue;if(Math.abs(a.currentTime-b.currentTime)>40)a.currentTime=b.currentTime;}});}
function update(e){e.classList.toggle('dxGoldVisible',visible.has(e)&&!document.hidden);alignPhases();}
const io=new IntersectionObserver(entries=>{for(const en of entries){if(!states.has(en.target))continue;if(en.isIntersecting)visible.add(en.target);else visible.delete(en.target);update(en.target);}});
function sync(){for(const [e,s] of states){if(!e.isConnected||!e.matches(SEL)){io.unobserve(e);visible.delete(e);e.classList.remove('dxGoldVisible');s.canvas.remove();s.sheen.remove();states.delete(e);}}for(const e of document.querySelectorAll(SEL)){if(states.has(e))continue;const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='dxGoldCanvas';canvas.setAttribute('aria-hidden','true');canvas.getContext('2d').drawImage(plate,0,0);const sheen=document.createElement('span');sheen.className='dxGoldSheen';sheen.setAttribute('aria-hidden','true');e.append(canvas,sheen);states.set(e,{canvas,sheen});io.observe(e);}alignPhases();}
let queued=false;new MutationObserver(records=>{if(!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches('.dxGoldCanvas,.dxGoldSheen,.dxBeskarCanvas,.dxBeskarSheen,.dxDiamondCanvas,.dxDiamondSheen,.dxStellarCanvas,.dxCosmicCanvas'))))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}).observe(document.getElementById('droidexView'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
document.addEventListener('visibilitychange',()=>{for(const e of states.keys())update(e)});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',alignPhases);sync();
})();
