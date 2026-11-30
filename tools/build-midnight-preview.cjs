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
const recipeAssetMeta=[{"name":"popper","sha":"aecd35f79a9e58386081ae919ebc6b32b75eec425482df21abfd870d5cf599d3","w":202,"h":220},{"name":"glasses","sha":"92caf29e02c527f3bb4238e5a44addf3e6fb156dc79ac872b42f7006bdb74bfa","w":207,"h":220},{"name":"sparkler","sha":"170e67089f55896910fac15f1d6703b16ee30a44db9b3d50c8f7980a1e5f9ef7","w":186,"h":220},{"name":"hat","sha":"18267106ab89d378c96b45225b2001dbfad31999fc23d1d39b2948a210f35545","w":194,"h":220},{"name":"bottle","sha":"3e7397c8866c674775b344da961445f6fff22189985394d96a5d144556fa9d38","w":195,"h":220},{"name":"marquee","sha":"703012b23ef5e90bc17d2416ff52f1a77c91e8f88ef90d2c420281d941aea237","w":220,"h":142},{"name":"mask","sha":"233e1638926e79eebf05684357fef7a0efc8eec226c27add2167b5c1f79bb19e","w":220,"h":218},{"name":"fireworks","sha":"52497979036b82d6a3686bd40997bc9ad338108f8faf882737396f44b734769f","w":216,"h":220}];
const recipeAssets=Object.fromEntries(recipeAssetMeta.map(({name,sha,w,h})=>{
 const bytes=fs.readFileSync(path.join(dir,'fusion-recipe-'+name+'.webp'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha,'Recipe asset integrity '+name);
 return [name,{w,h,uri:'data:image/webp;base64,'+bytes.toString('base64')}];
}));
const recipeFitter="(()=>{const kinds=['popper','glasses','sparkler','hat','bottle','marquee','mask','fireworks'],assets=ASSETS;document.querySelectorAll('#fusionView .da-standard-recipe').forEach((card,i)=>{const kind=kinds[i%kinds.length],slot=card.querySelector('.da-recipe-art');const img=document.createElement('img');img.src=assets[kind].uri;img.alt='';img.setAttribute('aria-hidden','true');img.dataset.motif=kind;slot.append(img);card.dataset.mcRecipeArt=kind;});})();".replace('ASSETS',JSON.stringify(recipeAssets));
let css=fs.readFileSync(path.join(dir,'phase-2a.css'),'utf8').replace('MIDNIGHT_SKY',url(sky)).replace('MIDNIGHT_BURSTS',url(bursts)).replace('MIDNIGHT_STREAMER',url(streamer)).replace('MIDNIGHT_FUSION_CLOCKWORK','data:image/webp;base64,'+clockwork.toString('base64')).replaceAll('MIDNIGHT_FUSION_FRAME','data:image/webp;base64,'+fusionFrame.toString('base64'));
replace('</head>','<style id="da-midnight-phase-2a">\n'+css+'\n</style>\n</head>');
let droidexCss=fs.readFileSync(path.join(dir,'phase-2c.css'),'utf8');
const dxHeroAssets={frame:'a9f1309cf0f89e6401dc1820b1aca5944d42f5b84313da982ead83b6af53f215',case:'0f97c9ca0bb85ba9f0c30b2b250e81f843766bba404a01f4e4d1de7dfb62cfe5',fireworks:'b940d50cbfceab3bf13c4e6f458221c1c4a771173ca67f392faf6365262ffce1'};
for(const [name,sha] of Object.entries(dxHeroAssets)){
 const bytes=fs.readFileSync(path.join(dir,'droidex-hero-'+name+'.webp'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha,'Droidex hero artwork integrity '+name);
 droidexCss=droidexCss.replace('MIDNIGHT_DX_'+name.toUpperCase(),'data:image/webp;base64,'+bytes.toString('base64'));
}
const gala=fs.readFileSync(path.join(dir,'droidex-filter-gala.webp'));
assert.equal(crypto.createHash('sha256').update(gala).digest('hex'),'b1b41098c38e3fd4b211773cf1e956d831e1469f0f169d5f4d015bc7918f5687','Droidex filter approved gala artwork integrity');
droidexCss=droidexCss.replace('MIDNIGHT_DX_GALA','data:image/webp;base64,'+gala.toString('base64'));
replace('</head>','<style id="da-midnight-phase-2c">\n'+droidexCss+'\n</style>\n</head>');
replace('<option value="default">Default</option>','<option value="default">Default</option><option value="midnight-celebration">Midnight Celebration</option>');
replace("if(id!=='christmas-command')id='default';","if(id!=='christmas-command'&&id!=='midnight-celebration')id='default';");
// Shared filter review: start in Default when no saved choice exists. Existing saved choice wins.
replace("let saved='christmas-command';","let saved='default';");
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
const dxFilterCss=fs.readFileSync(path.join(root,'src/shared-droidex-filter.css'),'utf8');
const dxFilterJs=fs.readFileSync(path.join(root,'src/shared-droidex-filter.js'),'utf8');
replace('</head>','<style id="shared-droidex-filter-css">\n'+dxFilterCss+'\n</style>\n</head>');
replace('</body>','<script id="shared-droidex-filter-js">\n'+dxFilterJs+'\n</script>\n</body>');
assert.deepEqual(core(app),core(input),'Production scripts and game data unchanged');
assert.deepEqual(seasonal(app),seasonal(input),'Existing Christmas tags unchanged');

 // Reproduce the exact owner-approved integrated Phase 2c/2d implementation.
 // Transitional byte-delta against the locked pre-refinement build; refuse any base drift.
 const patch=JSON.parse(require('node:zlib').inflateSync(fs.readFileSync(path.join(dir,'approved-phase-2cd.deflate'))));
 const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
 const original=Buffer.from(app,'utf8');
 assert.equal(sha256(original),patch.base_sha256,'Approved delta baseline mismatch');
 let result=original;
 for(const [start,end,encoded] of [...patch.ops].reverse()){
   assert.ok(start>=0&&end>=start&&end<=original.length,'Invalid delta bounds');
   result=Buffer.concat([result.subarray(0,start),Buffer.from(encoded,'base64'),result.subarray(end)]);
 }
 assert.equal(sha256(result),patch.target_sha256,'Exact approved HTML mismatch');
 const data=s=>JSON.parse(s.match(/<script id="game-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 const before=data(app),after=data(result.toString('utf8'));
 // Only the owner-verified Yellow variant may differ; no changes to roster or rebirth data.
 assert.deepEqual({...after,variants:before.variants},before);
 assert.deepEqual(after.variants.standard.filter(v=>v!=='Kyber Yellow'),before.variants.standard);
 assert.equal(after.variants.standard.filter(v=>v==='Kyber Yellow').length,1);
 assert.deepEqual(after.variants.iconic,before.variants.iconic);
 app=result.toString('utf8');
 console.log('Exact approved Phase 2c/2d HTML verified:',patch.target_sha256);
const out=path.join(root,'midnight-preview');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),app);
console.log('Phase 2a preview built: exact base, core and Christmas tags preserved.');
