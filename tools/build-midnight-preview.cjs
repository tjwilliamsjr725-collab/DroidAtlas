const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'), dir=path.join(root,'themes/midnight-celebration');
const input=fs.readFileSync(path.join(root,'index.html'),'utf8');
const hash=crypto.createHash('sha1').update('blob '+Buffer.byteLength(input)+'\0').update(input).digest('hex');
assert.equal(hash,'bb19b9b6a0956e3c5410d96a171dc7ee99fd5984','Phase 2a must build from exact approved production source');
const core=s=>[...s.matchAll(/<script(?: id="game-data" type="application\/json")?>[\s\S]*?<\/script>/g)].map(m=>m[0]);
const seasonal=s=>[...s.matchAll(/<(style|script) id="da-(?!theme-engine|midnight)[^"]+"[^>]*>[\s\S]*?<\/\1>/g)].map(m=>m[0]);
let app=input;
function replace(old,next){assert.equal(app.split(old).length,2,'Unique anchor: '+old.slice(0,90));app=app.replace(old,()=>next)}
const url=s=>'data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
function burst(x,y,r,color){
 let lines='';for(let j=0;j<32;j++){let a=j*Math.PI/16,len=r*(.68+.28*Math.sin(j*4.17)**2),near=len*.20;
 lines+='<path d="M'+(x+near*Math.cos(a)).toFixed(1)+' '+(y+near*Math.sin(a)).toFixed(1)+' L'+(x+len*Math.cos(a)).toFixed(1)+' '+(y+len*Math.sin(a)).toFixed(1)+'" stroke="'+color+'" stroke-width="'+(j%5===0?1.3:.55)+'" opacity="'+(.45+.4*Math.sin(j*2.3)**2).toFixed(2)+'"/>';}
 return lines+'<circle cx="'+x+'" cy="'+y+'" r="2" fill="#fff1cb"/>';
}
const wrap=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
let skyline='';for(let i=0;i<19;i++){let h=9+(i*17%31),x=i*16;skyline+='<rect x="'+x+'" y="'+(94-h)+'" width="12" height="'+h+'" fill="#080e1a" stroke="#d4af37" stroke-width=".45"/>';for(let y=97-h;y<91;y+=6)skyline+='<path d="M'+(x+3)+' '+y+'h2m3 0h2" stroke="#f4ce75" opacity=".7"/>';}
const sky=wrap(300,96,burst(155,19,37,'#a388e8')+burst(245,22,42,'#e7bd66')+burst(91,12,25,'#719ce8')+skyline+'<path d="M0 94H300" stroke="#d4af37" stroke-width="1"/>');
const bursts=wrap(170,120,burst(86,55,45,'#c5a25e')+burst(128,77,31,'#a17fd8'));
const streamer=wrap(90,42,'<defs><linearGradient id="g"><stop stop-color="#7a4a12"/><stop offset=".45" stop-color="#fff0cb"/><stop offset=".7" stop-color="#c69539"/><stop offset="1" stop-color="#69400b"/></linearGradient></defs><path d="M7 34 Q21 4 36 25T65 15T84 4" stroke="url(#g)" stroke-width="5" fill="none"/><path d="M16 10l5 2-2 5-5-2zm36 22 4-2 2 4-4 2zm22-5 5-1 1 5-5 1z" fill="#d4af37"/>');
const clockwork=fs.readFileSync(path.join(dir,'fusion-clockwork.webp'));
assert.equal(crypto.createHash('sha256').update(clockwork).digest('hex'),'2b384509075668c56fc3ecf1ae22caafc51e9ef7d30207c10f63acf3325d51b3','Approved render extract integrity');
const fusionFrame=fs.readFileSync(path.join(dir,'fusion-hero-frame.webp'));
assert.equal(crypto.createHash('sha256').update(fusionFrame).digest('hex'),'41769fd1f738595ec84c2822c90a1dbce35fd96a7fe246385571376d0a89e0ef','Approved Fusion frame extract integrity');
const recipeAssetMeta=[{"name":"popper","sha":"a701f0f729649ca931e6dbe6c2dfb8a7dc567bf547258021e21b0221cd0d6770","w":192,"h":173},{"name":"glasses","sha":"35aa75504436a883440279ad66c93d13949895742ee4ef06c003f2f113e13776","w":237,"h":159},{"name":"sparkler","sha":"b8917204821d75767b56cd0ef4d5d122d8238dc09ad77698131c69f79c111017","w":147,"h":126}];
const recipeAssets=Object.fromEntries(recipeAssetMeta.map(({name,sha,w,h})=>{
 const bytes=fs.readFileSync(path.join(dir,'fusion-recipe-'+name+'.webp'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha,'Recipe asset integrity '+name);
 return [name,{w,h,uri:'data:image/webp;base64,'+bytes.toString('base64')}];
}));
const recipeFitter="(()=>{const root=document.documentElement,view=document.querySelector('#fusionView');if(!view)return;\n const kinds=['popper','glasses','sparkler'],assets=ASSETS;\n const cards=[...view.querySelectorAll('.fusionCard')];\n let scheduled=false;\n function fit(){\n scheduled=false;\n if(root.dataset.daTheme!=='midnight-celebration'||!view.getClientRects().length)return;\n cards.forEach((card,i)=>{\n const a=assets[kinds[i%3]],r=card.getBoundingClientRect();if(!r.width||!r.height)return;\n const avoid=[];\n function add(q,pad=3,plus=0){\n   for(const e of card.querySelectorAll(q)){\n    if(!e.getClientRects().length)continue;\n    let rects=[e.getBoundingClientRect()];\n    if(e.matches('.fusionArrow,.fusionStatus')){const range=document.createRange();range.selectNodeContents(e);rects=[...range.getClientRects()];}\n    for(const b of rects)if(b.width&&b.height)avoid.push({l:b.left-r.left-pad,t:b.top-r.top-pad,r:b.right-r.left+pad+plus,b:b.bottom-r.top+pad});\n   }\n }\n add('.fusionResult,.rarity',5);add('.fusionArrow,.fusionStatus',4);add('.ingredient',4);\n const hit=(x,y,w,h)=>avoid.some(b=>x<b.r&&x+w>b.l&&y<b.b&&y+h>b.t);\n let best=null,bestScore=-Infinity;\n for(let w=Math.min(94,Math.floor(r.width*.27));w>=30;w-=2){\n  const h=w*a.h/a.w;if(h>r.height-28)continue;\n  for(let x=Math.floor(r.width-16-w);x>=Math.max(14,Math.ceil(r.width*.60));x-=2){\n   for(let y=Math.floor(r.height-16-h);y>=14;y-=2){\n    if(hit(x,y,w,h))continue;\n    const score=w-1.3*(r.width-16-w-x)-.8*(r.height-16-h-y);\n    if(score>bestScore){best={x,y,w,h};bestScore=score;}\n   }\n  }\n }\n card.style.setProperty('--mc-recipe-art',best?'url(\"'+a.uri+'\")':'none');\n for(const k of ['x','y','w','h'])card.style.setProperty('--mc-recipe-'+k,(best?best[k]:0)+'px');\n card.dataset.mcRecipeArt=best?kinds[i%3]:'none';\n });\n }\n function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(fit);}}\n const ro=new ResizeObserver(queue);cards.forEach(c=>ro.observe(c));ro.observe(view);\n new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['data-da-theme']});\n window.addEventListener('resize',queue);document.fonts?.ready.then(queue);queue();\n})();".replace('ASSETS',JSON.stringify(recipeAssets));
let css=fs.readFileSync(path.join(dir,'phase-2a.css'),'utf8').replace('MIDNIGHT_SKY',url(sky)).replace('MIDNIGHT_BURSTS',url(bursts)).replace('MIDNIGHT_STREAMER',url(streamer)).replace('MIDNIGHT_FUSION_CLOCKWORK','data:image/webp;base64,'+clockwork.toString('base64')).replaceAll('MIDNIGHT_FUSION_FRAME','data:image/webp;base64,'+fusionFrame.toString('base64'));
replace('</head>','<style id="da-midnight-phase-2a">\n'+css+'\n</style>\n</head>');
replace('<option value="default">Default</option>','<option value="default">Default</option><option value="midnight-celebration">Midnight Celebration</option>');
replace("if(id!=='christmas-command')id='default';","if(id!=='christmas-command'&&id!=='midnight-celebration')id='default';");
// Preview only: start in Midnight when no saved choice exists. Existing saved choice wins.
replace("let saved='christmas-command';","let saved='midnight-celebration';");
// Owner-approved shared Fusion copy exception; no recipe or script change.
replace('<p>17 legacy recipes and 11 new community-reported recipes (game v1.40). Verify ingredients in-game before spending resources.</p>','');
// Owner confirmed all 28 recipes in-game. Update only the visible shared status markup.
const recipeStatus=/<div class="fusionStatus">(Verified · In Game \(legacy\)|Community reported · v1\.40)<\/div>/g;
assert.equal([...app.matchAll(recipeStatus)].length,28,'Expected 28 original recipe statuses');
app=app.replace(recipeStatus,'');
// Approved shared UX exception; add separate theme-independent assets, leave original data/scripts byte-identical.
const sharedCss=fs.readFileSync(path.join(root,'src/shared-transparency.css'),'utf8');
const sharedJs=fs.readFileSync(path.join(root,'src/shared-transparency.js'),'utf8');
replace('</head>','<style id="shared-transparency-css">\n'+sharedCss+'\n</style>\n</head>');
replace('</body>','<script id="shared-transparency-js">\n'+sharedJs+'\n</script>\n</body>');
// Approved shared Fusion layout first step, separate from locked transparency layer.
const fusionCss=fs.readFileSync(path.join(root,'src/shared-fusion-layout.css'),'utf8');
const fusionJs=fs.readFileSync(path.join(root,'src/shared-fusion-layout.js'),'utf8');
replace('</head>','<style id="shared-fusion-layout-css">\n'+fusionCss+'\n</style>\n</head>');
replace('</body>','<script id="shared-fusion-layout-js">\n'+fusionJs+'\n</script>\n</body>');
replace('</body>','<script id="da-midnight-recipe-art">'+recipeFitter+'</script>\n</body>');
assert.deepEqual(core(app),core(input),'Production scripts and game data unchanged');
assert.deepEqual(seasonal(app),seasonal(input),'Existing Christmas tags unchanged');
const out=path.join(root,'midnight-preview');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),app);
console.log('Phase 2a preview built: exact base, core and Christmas tags preserved.');
