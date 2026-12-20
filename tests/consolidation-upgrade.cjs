const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{chromium}=require('./playwright.cjs');
const root=path.resolve(__dirname,'..'),old='e0f3d31d3a863dea1c00d101dab97e87105418c0',get=name=>execFileSync('git',['show',old+':'+name],{cwd:root,maxBuffer:32*1024*1024});
const baseline={ 'index.html':get('index.html'),'service-worker.js':get('service-worker.js')};let current=false;const workerRequests=[];
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.replace(/^\/DroidAtlas\//,'')||'index.html';if(!['index.html','service-worker.js','manifest.webmanifest','icon-192.png','icon-512.png'].includes(name)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(name)]);res.setHeader('Cache-Control','no-store');const bytes=!current&&baseline[name]?baseline[name]:fs.readFileSync(path.join(root,'release',name));if(name==='service-worker.js')workerRequests.push({generation:current?'candidate':'accepted',at:Date.now()});res.end(bytes)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,channel:'chrome'});
try{const ctx=await browser.newContext(),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const url='http://127.0.0.1:'+server.address().port+'/DroidAtlas/';await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();
const state=await p.evaluate(async()=>{const data={};for(const d of DROIDEX_ROSTER)for(const v of dxVariantsFor(d))if(Object.keys(data).length<301)data[dxKey(d.name,v)]=true;data['Retired Droid||Legacy']=true;localStorage.setItem(DX_KEY,JSON.stringify(data));localStorage.setItem('droidatlas-theme-v1','midnight-celebration');localStorage.setItem('droidatlas-tab','droidex');await caches.open('unrelated-app-cache');return data});
assert.ok(await p.evaluate(async()=>{const keys=await caches.keys();return !!navigator.serviceWorker.controller&&keys.includes('droidatlas-1.2.6-midnight-2027-v1')&&!keys.includes('droidatlas-1.2.6-game-v142-validation-v2')}),'Accepted installation must control the page before deployment');
assert.notDeepEqual(baseline['service-worker.js'],fs.readFileSync(path.join(root,'release/service-worker.js')),'Candidate worker must differ');
current=true;
try{
 await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();const deadline=performance.now()+30000;const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));let lastUpdate=0;
 while(performance.now()<deadline){
  const keys=await caches.keys();
  if(keys.includes('droidatlas-1.2.6-game-v142-validation-v2')&&!keys.includes('droidatlas-1.2.6-midnight-2027-v1')&&reg.active?.state==='activated'&&navigator.serviceWorker.controller===reg.active)return;
  if(!reg.installing&&!reg.waiting&&performance.now()-lastUpdate>1000){lastUpdate=performance.now();await reg.update();}
  await pause(100);
 }
 throw Error('Worker upgrade timed out; '+JSON.stringify({keys:await caches.keys(),active:reg.active?.state,installing:reg.installing?.state,waiting:reg.waiting?.state,controller:navigator.serviceWorker.controller?.state}));
 });
}catch(e){console.error('Worker fetch evidence',JSON.stringify(workerRequests));throw e}
assert.ok(workerRequests.some(x=>x.generation==='candidate'),'Browser must request candidate worker');

await p.reload();assert.equal(await p.locator('html').getAttribute('data-da-theme'),'midnight-celebration');assert.equal(await p.locator('.dxVariant').count(),1326);assert.equal(await p.locator('.dxFilters').count(),0);assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(DX_KEY))),state);const keys=await p.evaluate(()=>caches.keys());assert.ok(keys.includes('droidatlas-1.2.6-game-v142-validation-v2')&&keys.includes('unrelated-app-cache')&&!keys.includes('droidatlas-1.2.6-midnight-2027-v1'));
await ctx.setOffline(true);await p.reload();assert.equal(await p.locator('.dxVariant').count(),1326);assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(DX_KEY))),state);assert.deepEqual(errors,[]);console.log('PASS: installed accepted Midnight → consolidated worker upgrade, exact acquisition history, unknown key, theme, unrelated cache and offline reload.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
