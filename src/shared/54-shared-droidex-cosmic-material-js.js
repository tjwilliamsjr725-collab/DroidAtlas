
(()=>{
'use strict';
const SEL='#droidexView .dxVariant.filled:is([data-variant="Galactic"],[data-variant="Scourge"])';
const W=440,H=152,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}}
const rnd=seeded(761923), rand=(a,b)=>mix(a,b,Math.random());
const perm=new Float32Array(256*256);for(let i=0;i<perm.length;i++)perm[i]=rnd();
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);const get=(a,b)=>perm[((b&255)<<8)|(a&255)];return mix(mix(get(ix,iy),get(ix+1,iy),u),mix(get(ix,iy+1),get(ix+1,iy+1),u),v);}
function fbm(x,y){let a=.5,s=0;for(let i=0;i<5;i++){s+=a*noise(x,y);x=x*2.04+13.2;y=y*2.04+7.1;a*=.5;}return s;}
// Original procedural nebula: domain-warped, multiscale violet clouds on an indigo field.
const cloud=document.createElement('canvas');cloud.width=W*1.15|0;cloud.height=H*1.22|0;
const cg=cloud.getContext('2d'), im=cg.createImageData(cloud.width,cloud.height);
const palette=[[9,3,36],[26,8,80],[61,14,151],[124,22,210],[207,49,246],[251,174,255]];
for(let y=0;y<cloud.height;y++)for(let x=0;x<cloud.width;x++){
 const u=x/cloud.width,v=y/cloud.height, px=u*5.8,py=v*3.4;
 const q=fbm(px+8.3,py+13.2),r=fbm(px+37.1,py+5.8);
 const n=fbm(px+q*2.4,py+r*2.6),f=fbm(px*1.8+r*3.2,py*1.7+q*2.9);
 const axis=.78-.56*u+.19*Math.sin(u*TAU*1.4+.4)+.09*Math.sin(u*TAU*3.1);
 const ribbon=Math.exp(-Math.pow((v-axis+(q-.5)*.38)/.17,2));
 const smallRibbon=Math.exp(-Math.pow((v-(.27+.17*Math.sin(u*TAU*1.7+2))+(r-.5)*.3)/.105,2));
 const fil=Math.pow(clamp(1-Math.abs(n-.53)*5.5),2);
 const value=clamp(.06+.46*Math.pow(n,1.6)+.18*f+ribbon*(.21+.43*fil)*(.4+.6*f)+smallRibbon*.16*fil);
 const pos=clamp(value*5.9,0,4.999),i=Math.floor(pos),t=pos-i,k=(y*cloud.width+x)*4;
 for(let c=0;c<3;c++)im.data[k+c]=mix(palette[i][c],palette[i+1][c],t);im.data[k+3]=255;
}
cg.putImageData(im,0,0);
const stars=Array.from({length:160},(_,i)=>({x:rnd()*W,y:rnd()*H,r:i<7?2.5+rnd()*1.2:.55+rnd()*1.05,phase:rnd()*TAU,speed:.35+rnd()*.85,alpha:i<7?.95:.40+rnd()*.6,large:i<7}));
function cosmic(ctx,t,phase){
 ctx.clearRect(0,0,W,H);
 const dx=(.5+.45*Math.sin(t*.105+phase))* (cloud.width-W),dy=(.5+.4*Math.cos(t*.077+phase))* (cloud.height-H);
 ctx.drawImage(cloud,-dx,-dy);
 // Sparse larger cross flares and dozens of finer stars. Subpixel drift is deliberately slow.
 for(const s of stars){const a=s.alpha*(.78+.22*Math.sin(t*s.speed+s.phase+phase));const x=s.x+2.3*Math.sin(t*.09+phase),y=s.y+1.2*Math.cos(t*.07+phase);
  ctx.globalAlpha=a;ctx.fillStyle=s.large?'#ffdcff':'#e6d9ff';ctx.beginPath();ctx.arc(x,y,s.r,0,TAU);ctx.fill();
  if(s.large){const g=ctx.createRadialGradient(x,y,0,x,y,11);g.addColorStop(0,'#fff4ffbb');g.addColorStop(.28,'#e894ff77');g.addColorStop(1,'#bc35ff00');ctx.fillStyle=g;ctx.fillRect(x-11,y-11,22,22);ctx.strokeStyle='#f5bfff';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(x-9,y);ctx.lineTo(x+9,y);ctx.moveTo(x,y-10);ctx.lineTo(x,y+10);ctx.stroke();}
 }
 ctx.globalAlpha=1;
 const rim=ctx.createLinearGradient(0,0,0,H);rim.addColorStop(0,'#db42ff55');rim.addColorStop(.2,'#b027ed00');rim.addColorStop(.8,'#b027ed00');rim.addColorStop(1,'#ef54ff77');ctx.fillStyle=rim;ctx.fillRect(0,0,W,H);
}
// Each tendril grows and retracts independently. Timing, reach, curvature and thickness
// are freshly randomized at the end of each cycle, not a synchronized loop.
function newArm(i,now,first=false){const side=[0,1,3,2,0][i%5],heavy=i<3;return {side,heavy,at:i===0?rand(.22,.42):i===1?rand(.52,.74):i===2?rand(.40,.65):rand(.18,.82),length:heavy?rand(.44,.64):rand(.28,.55),width:heavy?rand(30,43):rand(18,28),bend:rand(-.8,.8),wave:rand(1.15,1.8),phase:rand(0,TAU),start:now-(first?rand(.7,2.7):0),wait:first?0:rand(.35,2.8),grow:rand(3.3,6.7),hold:rand(1.8,4.2),retract:rand(3,6.1)};}
function armPoints(a,t,amount){const N=38,pts=[];const hor=a.side<2,sign=a.side===0||a.side===2?1:-1;const reach=a.length*(hor?W:H*1.65);const baseline=a.at*(hor?H:W);for(let j=0;j<=N;j++){
 const q=j/N*amount,along=q*reach,wave=Math.sin(q*a.wave*Math.PI+a.phase+t*.32)-Math.sin(a.phase+t*.32),offset=(hor?H*.33:W*.13)*(a.bend*q+wave*.62*q);
 pts.push(hor?{x:(sign>0?-8:W+8)+sign*along,y:baseline+offset,q:j/N}:{x:baseline+offset,y:(sign>0?-8:H+8)+sign*along,q:j/N});}return pts;}
function ribbon(ctx,pts,width,t,phase,branch=false){
 if(pts.length<3)return;
 const edges=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,f=i/(pts.length-1);
 const w=Math.max(.65,width*Math.pow(1-Math.pow(f,2.1),.86)*(.89+.11*Math.sin(f*8+phase+t*.32))*(1+.065*Math.sin(t*.58+phase)));
 return {p,nx:-dy/len*w,ny:dx/len*w};});
 const point=(e,k)=>[e.p.x+e.nx*k,e.p.y+e.ny*k];
 function curve(ps,move){if(move)ctx.moveTo(...ps[0]);else ctx.lineTo(...ps[0]);for(let i=1;i<ps.length-1;i++)ctx.quadraticCurveTo(...ps[i],(ps[i][0]+ps[i+1][0])*.5,(ps[i][1]+ps[i+1][1])*.5);ctx.lineTo(...ps[ps.length-1]);}
 function band(lo,hi){ctx.beginPath();curve(edges.map(e=>point(e,lo)),true);curve([...edges].reverse().map(e=>point(e,hi)),false);ctx.closePath();}
 band(-1,1);ctx.save();ctx.shadowColor='#010003e8';ctx.shadowBlur=branch?6:12;ctx.shadowOffsetY=3;ctx.fillStyle='#030205';ctx.fill();ctx.restore();
 band(-1,1);ctx.fillStyle='#08050c';ctx.fill();ctx.strokeStyle='#020104';ctx.lineWidth=branch?2:4;ctx.lineJoin='round';ctx.stroke();
 const shades=[[-.97,.97,'#100a17'],[-.9,.78,'#17101f'],[-.82,.55,'#21172c'],[-.70,.24,'#281c34'],[-.55,-.02,'#352744'],[-.46,-.16,'#4d3a5c'],[-.37,-.24,'#70577f'],[.03,.79,'#09060e'],[.25,.86,'#040307'],[.66,.91,'#100918']];
 for(const [lo,hi,c] of shades){band(lo,hi);ctx.fillStyle=c;ctx.fill();}
 const shine=ctx.createLinearGradient(0,0,W,H);shine.addColorStop(0,'#a689bd70');shine.addColorStop(.22,'#e1cfefca');shine.addColorStop(.46,'#9474b17a');shine.addColorStop(.68,'#e9d9f5c9');shine.addColorStop(1,'#a27fb66a');
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();curve(edges.slice(1,-3).map(e=>point(e,-.48)),true);ctx.strokeStyle=shine;ctx.lineWidth=branch?2.2:4.6;ctx.stroke();
 ctx.beginPath();curve(edges.slice(2,-5).map(e=>point(e,.86)),true);ctx.strokeStyle='#8056a265';ctx.lineWidth=branch?1.1:2;ctx.stroke();ctx.restore();
}
// Connected, opaque oil reservoir with a raised wet inner lip.
function oilBorder(ctx,t,phase){
 const pts=[];const depth=(u,side)=>16+5*Math.sin(u*TAU*2.1+side*1.7+phase)+4*Math.sin(u*TAU*4.7+side*.9-phase+t*.22)+2*Math.cos(u*TAU*7+side+t*.17);
 const N=32,M=14;
 for(let i=0;i<=N;i++){let u=i/N;pts.push([13+u*(W-26),depth(u,0)]);}
 for(let i=1;i<=M;i++){let u=i/M;pts.push([W-depth(u,1),13+u*(H-26)]);}
 for(let i=1;i<=N;i++){let u=i/N;pts.push([W-13-u*(W-26),H-depth(u,2)]);}
 for(let i=1;i<=M;i++){let u=i/M;pts.push([depth(u,3),H-13-u*(H-26)]);}
 function contour(){const n=pts.length;ctx.moveTo((pts[n-1][0]+pts[0][0])/2,(pts[n-1][1]+pts[0][1])/2);for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}ctx.closePath();}
 ctx.save();ctx.beginPath();contour();ctx.strokeStyle='#030107';ctx.lineWidth=10;ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.stroke();ctx.restore();
 ctx.beginPath();ctx.rect(0,0,W,H);contour();const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#291d35');g.addColorStop(.035,'#584064');g.addColorStop(.075,'#0a070e');g.addColorStop(.3,'#0b0710');g.addColorStop(.7,'#020104');g.addColorStop(.94,'#120a1b');g.addColorStop(1,'#030205');ctx.fillStyle=g;ctx.fill('evenodd');
 ctx.beginPath();contour();const rim=ctx.createLinearGradient(0,0,W,H);rim.addColorStop(0,'#74419e');rim.addColorStop(.22,'#332044');rim.addColorStop(.47,'#8655aa');rim.addColorStop(.7,'#2b173b');rim.addColorStop(1,'#67418b');ctx.strokeStyle=rim;ctx.lineWidth=2.7;ctx.stroke();
 ctx.save();ctx.setLineDash([17,12,7,25]);ctx.lineDashOffset=phase*9;ctx.beginPath();contour();ctx.strokeStyle='#bb93dd70';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
}
function scourge(ctx,state,t){
 // Only Scourge receives this light-absorbing violet glaze and vignette.
 // Galactic's shared nebula and stars still exist beneath the corruption.
 ctx.fillStyle='rgba(12,3,23,0.12)';ctx.fillRect(0,0,W,H);
 const shade=ctx.createRadialGradient(W*.48,H*.49,H*.1,W*.48,H*.49,W*.60);
 shade.addColorStop(0,'rgba(21,4,37,0.01)');shade.addColorStop(.55,'rgba(12,2,24,0.03)');shade.addColorStop(1,'rgba(5,1,12,0.16)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 // Static oil artwork is layered over the moving roots via ::after.
 for(let i=0;i<state.arms.length;i++){
  let a=state.arms[i],elapsed=t-a.start-a.wait,total=a.grow+a.hold+a.retract;
  if(elapsed>total){if(a.heavy){a.start=t;a.wait=rand(.5,2.2);a.grow=rand(3.3,6.7);a.hold=rand(1.8,4.2);a.retract=rand(3,6.1);}else a=state.arms[i]=newArm(i,t);elapsed=-a.wait;}
  let amount=elapsed<0?0:elapsed<a.grow?smooth(elapsed/a.grow):elapsed<a.grow+a.hold?1:1-smooth((elapsed-a.grow-a.hold)/a.retract);
  // Low-level persistent edge corruption prevents an active Scourge ever looking uncorrupted.
  amount=a.heavy?.64+.36*amount:amount;if(amount<.07)continue;
  const pts=armPoints(a,t,amount);ribbon(ctx,pts,a.width,t,a.phase);
  if(amount>.32){const j=8,p=pts[j],q=pts[j+1],ang=Math.atan2(q.y-p.y,q.x-p.x)+(i%2?-.9:.9),length=a.width*(1.05+amount*1.1);const branch=[];for(let k=0;k<=15;k++){const f=k/15,turn=ang+.95*f*Math.sin(a.phase);branch.push({x:p.x+Math.cos(turn)*length*f,y:p.y+Math.sin(turn)*length*f});}ribbon(ctx,branch,a.width*.46,t,a.phase,true); }
 }
}
const states=new Map(),visible=new Set(),motion=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,last=0,drawCount=0;
function paint(st,t){const ctx=st.ctx;ctx.setTransform(st.canvas.width/W,0,0,st.canvas.height/H,0,0);cosmic(ctx,t,st.phase);if(st.corrupt)scourge(ctx,st,t);drawCount++;}
function frame(ts){raf=0;if(document.hidden||motion.matches||!visible.size)return;if(ts-last>=50){last=ts;for(const e of visible){const st=states.get(e);if(st&&e.isConnected&&e.getClientRects().length){if(st.last==null)st.last=ts;st.t+=Math.min((ts-st.last)/1000,.1);st.last=ts;paint(st,st.t);}}}raf=requestAnimationFrame(frame);}
function schedule(){if(!raf&&!document.hidden&&!motion.matches&&visible.size)raf=requestAnimationFrame(frame);}
const io=new IntersectionObserver(entries=>{for(const x of entries){const st=states.get(x.target);if(!st)continue;if(x.isIntersecting){visible.add(x.target);st.last=null;paint(st,st.t);}else{visible.delete(x.target);st.last=null;}}schedule();});
function sync(){for(const [e,st] of states){if(!e.isConnected||!e.matches(SEL)){io.unobserve(e);visible.delete(e);st.canvas.remove();states.delete(e);}}
 for(const e of document.querySelectorAll(SEL)){if(states.has(e))continue;const c=document.createElement('canvas');c.className='dxCosmicCanvas';c.width=330;c.height=114;c.setAttribute('aria-hidden','true');e.append(c);const corrupt=e.dataset.variant==='Scourge';const st={canvas:c,ctx:c.getContext('2d',{alpha:false}),corrupt,t:0,last:null,phase:rand(0,TAU),arms:corrupt?Array.from({length:5},(_,i)=>newArm(i,0,true)):[]};states.set(e,st);paint(st,0);io.observe(e);}}
let queued=false;function queue(){if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}}
const view=document.getElementById('droidexView');new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList.contains('dxCosmicCanvas'))))queue();}).observe(view,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
function motionChanged(){if(motion.matches&&raf){cancelAnimationFrame(raf);raf=0;}for(const e of visible){const st=states.get(e);if(st){st.last=null;paint(st,st.t);}}schedule();}motion.addEventListener('change',motionChanged);document.addEventListener('visibilitychange',motionChanged);sync();
// Read-only diagnostics for the isolated functional preview; no changes to acquisition data.
Object.defineProperty(window,'daCosmicDiagnostics',{value:()=>({attached:states.size,visible:visible.size,drawCount,motion:!motion.matches,scheduled:!!raf})});
})();
