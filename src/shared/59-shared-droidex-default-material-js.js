
(()=>{'use strict';
// Original browser PBR analogue: rough metallic alloy, static broad environment reflection.
const SEL='#droidexView .dxVariant.filled[data-variant="Default"]',W=440,H=152;
const plate=document.createElement('canvas');plate.width=W;plate.height=H;const c=plate.getContext('2d'),im=c.createImageData(W,H);
const BASE=[.23,.27,.31],METALLIC=1,ROUGHNESS=.72;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),g=x=>Math.exp(-x*x),srgb=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
function hash(x,y){let n=Math.imul(x+71,374761393)+Math.imul(y+137,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const x=2*i/(W-1)-1,y=2*j/(H-1)-1;
 const ex=Math.max(0,(Math.abs(x)-.93)/.07),ey=Math.max(0,(Math.abs(y)-.82)/.18);
 let nx=.12*x+Math.sign(x)*.38*ex,ny=.24*y+Math.sign(y)*.48*ey,nz=1;const n=Math.hypot(nx,ny,nz);nx/=n;ny/=n;nz/=n;
 const rx=2*nx*nz,ry=2*ny*nz;
 const r=.078+.49*g((ry+.43-.09*rx)/(.18+ROUGHNESS*.53))*g((rx+.18)/1.15)+.09*g((ry-.56)/.43)+.045*g((rx-.55)/.64);
 const grain=(hash(i,j)-.5)*.016+(hash(Math.floor(i/7),j)-.5)*.018;
 const edge=Math.min(i,j,W-1-i,H-1-j);const rim=edge<6?.075*g((edge-2.2)/1.8):0;
 const f=(1-nz)**5,idx=(j*W+i)*4;
 for(let k=0;k<3;k++){let fresnel=BASE[k]*METALLIC+(1-BASE[k])*f;im.data[idx+k]=Math.round(clamp(srgb(clamp((r+grain+rim)*fresnel)),0,255));}im.data[idx+3]=255;
}
c.putImageData(im,0,0);
const states=new Map();
function sync(){for(const [e,canvas] of states){if(!e.isConnected||!e.matches(SEL)){canvas.remove();states.delete(e);}}for(const e of document.querySelectorAll(SEL)){if(states.has(e))continue;const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='dxDefaultCanvas';canvas.setAttribute('aria-hidden','true');canvas.getContext('2d').drawImage(plate,0,0);e.append(canvas);states.set(e,canvas);}}
let queued=false;new MutationObserver(records=>{if(!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches('.dxDefaultCanvas,.dxGoldCanvas,.dxGoldSheen,.dxBeskarCanvas,.dxBeskarSheen,.dxDiamondCanvas,.dxDiamondSheen,.dxStellarCanvas,.dxCosmicCanvas'))))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}).observe(document.getElementById('droidexView'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});sync();
})();
