const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('./playwright.cjs');
const root=path.join(__dirname,'..');let current=false;
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/DroidAtlas\//,'')||'index.html';
 if(!['index.html','service-worker.js','manifest.webmanifest','icon-192.png','icon-512.png'].includes(name)){res.writeHead(404);return res.end();}
 const file=!current&&name==='index.html'?'baseline/pre-midnight-1.2.6.html':!current&&name==='service-worker.js'?'baseline/pre-midnight-service-worker.js':'release/'+name;
 const mime=name.endsWith('.html')?'text/html':name.endsWith('.js')?'application/javascript':name.endsWith('.png')?'image/png':'application/manifest+json';
 res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-cache');res.end(fs.readFileSync(path.join(root,file)));
});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port+'/DroidAtlas/';
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const ctx=await b.newContext({viewport:{width:393,height:852},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();
 const before=await p.evaluate(()=>{const buttons=[...document.querySelectorAll('.dxVariant')];if(buttons.length!==1223)throw Error('Unexpected old roster');const old={};for(const btn of buttons.slice(0,301)){old[dxKey(btn.dataset.droid,btn.dataset.variant)]=true;}
 localStorage.setItem('droidatlas-droidex-v1',JSON.stringify(old));localStorage.setItem('droidatlas-theme-v1','christmas-command');localStorage.setItem('droidatlas-tab','droidex');return old;});
 await p.reload();assert.equal(await p.locator('html').getAttribute('data-da-theme'),'christmas-command');
 await p.evaluate(()=>caches.open('unrelated-app-cache'));current=true;
 await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await new Promise((resolve,reject)=>{const id=setTimeout(()=>reject(Error('Worker upgrade timed out')),20000);navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(id);resolve()},{once:true});reg.update().catch(reject);});});
 await p.reload();assert.equal(await p.locator('.dxVariant').count(),1324);
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('droidatlas-droidex-v1'))),before);
 assert.equal(await p.locator('html').getAttribute('data-da-theme'),'christmas-command');
 const keys=await p.evaluate(()=>caches.keys());assert.ok(keys.includes('unrelated-app-cache'));assert.ok(keys.includes('droidatlas-1.2.6-midnight-2027-v1'));assert.ok(!keys.includes('droidatlas-1.2.6-christmas-command-v1'));
 await p.locator('#infoBtn').click();await p.locator('#da-info-tab-settings').click();await p.locator('#da-theme-choice').selectOption('midnight-celebration');await p.locator('#closeInfo').click();
 await p.locator('#droidexTab').click();await p.locator('#dxSearch').fill('Mouse');
 const mouse=p.locator('.dxCard').filter({has:p.locator('.dxVariant[data-droid="Mouse"]')});await mouse.locator('.dxKyberToggle').click();const yellow=mouse.locator('[data-variant="Kyber Yellow"]');assert.equal(await yellow.getAttribute('aria-pressed'),'false');await yellow.click();assert.equal(await yellow.getAttribute('aria-pressed'),'true');
 const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('droidatlas-droidex-v1')));for(const [key,v] of Object.entries(before))assert.equal(after[key],v);assert.equal(Object.keys(after).length,Object.keys(before).length+1);
 await p.reload();assert.equal(await p.locator('html').getAttribute('data-da-theme'),'midnight-celebration');assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('droidatlas-droidex-v1'))),after);
 await ctx.setOffline(true);await p.reload();assert.equal(await p.locator('.dxVariant').count(),1324);assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('droidatlas-droidex-v1'))),after);
 await ctx.setOffline(false);assert.deepEqual(errors,[]);
 const digest=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'release/index.html'))).digest('hex');assert.equal(digest,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'));if(process.env.DA_CONSOLIDATION_GATE==='1')assert.equal(digest,'bc5652cb3e6e2ec7dd8be3bcba1499b6dd6213958f8beb3a7c98bb75457f46e0');
 console.log('PASS: actual Christmas installed service worker upgrade, 301 seeded exact entries, independent Yellow, theme persistence, offline reload and unrelated cache preservation; approved release digest '+digest);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
