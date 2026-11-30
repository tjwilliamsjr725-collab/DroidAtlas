const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('./playwright.cjs');
(async()=>{
const browser=await chromium.launch({headless:true,channel:'chrome'});
try{
const context=await browser.newContext({viewport:{width:393,height:852}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
const root=path.join(__dirname,'..'),url=pathToFileURL(path.join(root,'index.html')).href;
await page.goto(url);assert.equal(await page.locator('html').getAttribute('data-da-theme'),'default');
await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption('christmas-command');await page.locator('#closeInfo').click();assert.equal(await page.locator('html').getAttribute('data-da-theme'),'christmas-command');
assert.equal(await page.locator('#da-pp2-snow i').count(),54);
assert.equal(await page.locator('#da-phone-theme-strip').count(),0);
for(const id of ['da-christmas-rbp-real-frost-v2','da-rbp-frost-eaveglow-v6','da-rbp-snow-corner-br-v8'])assert.equal(await page.locator('#'+id).count(),1);
await page.locator('#rebirthTab').click();await page.locator('.cycle[data-cycle="3"]').click();await page.locator('#rebirthSelect').selectOption('20');assert.equal(await page.locator('#answer .card').count(),3);
await page.locator('#fusionTab').click();assert.equal(await page.locator('.fusionCard').count(),28);
const motifs=['snowman','stars','present','tree','gingerbread','wisemen','reindeer','santa'];
assert.deepEqual(await page.locator('.fusionCard .da-fusion-chalk').evaluateAll(es=>es.map(e=>e.dataset.motif)),Array.from({length:28},(_,i)=>motifs[i%8]));
const chalk=await page.locator('.fusionCard .da-fusion-chalk').evaluateAll(async es=>{const c=getComputedStyle(es[0]),image=new Image();image.src=c.backgroundImage.slice(5,-2);await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const cells=[];for(let i=0;i<8;i++){const pixels=ctx.getImageData(i*80,0,80,80).data;let visible=0,transparent=0;for(let j=3;j<pixels.length;j+=4){if(pixels[j]>64)visible++;if(pixels[j]===0)transparent++;}cells.push({visible,transparent});}return {width:image.naturalWidth,height:image.naturalHeight,cells,positions:es.map(e=>parseFloat(getComputedStyle(e).backgroundPositionX)),fits:es.every(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return a.width>0&&a.height>0&&a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;})};});
assert.equal(chalk.width,640);assert.equal(chalk.height,80);assert.ok(chalk.cells.every(c=>c.visible>100&&c.transparent>2000),'All eight motifs must contain visible chalk and transparent backgrounds');assert.ok(chalk.positions.every((p,i)=>Math.abs(p-(i%8)*100/7)<.01),'Sprite rotation positions');assert.ok(chalk.fits,'Recipe artwork containment');assert.equal(await page.locator('.fusionIntro .da-fusion-hero-chalk').count(),2);assert.equal(await page.locator('.fusionIntro .da-fusion-chalk').count(),0);

const bulbs=page.locator('.da-fusion-bulb-dim');assert.equal(await bulbs.count(),12);
const before=await bulbs.evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity));await page.waitForTimeout(650);assert.notDeepEqual(await bulbs.evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity)),before);
await page.locator('#droidexTab').click();assert.equal(await page.locator('.dxCard').count(),112);assert.equal(await page.locator('.dxVariant').count(),1324);assert.equal(await page.locator('.da-dx-present').count(),0);
assert.equal(await page.locator('.dxIntro .da-pp2-candles').count(),0);assert.equal(await page.locator('.dxIntro .da-dx-rooftop').count(),1);const roof=await page.locator('.dxIntro .da-dx-rooftop').evaluate(async el=>{const cs=getComputedStyle(el),img=new Image();img.src=cs.backgroundImage.slice(5,-2);await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const p=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,solid=0;for(let i=3;i<p.length;i+=4){if(p[i]===0)clear++;if(p[i]>245)solid++;}return {clear,solid,display:cs.display,pointer:cs.pointerEvents,width:img.naturalWidth};});assert.ok(roof.clear>1000&&roof.solid>1000&&roof.width===340,'Rooftop must decode with transparent sky and opaque foreground');assert.equal(roof.display,'block');assert.equal(roof.pointer,'none');
const roofEdges=await page.locator('.dxIntro .da-dx-rooftop').evaluate(el=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return {right:a.right-b.right,bottom:a.bottom-b.bottom};});assert.ok(roofEdges.right>=-1&&roofEdges.bottom>=-1,'Rooftop reaches the bottom and right frame edges');


await page.locator('#dxSearch').fill('Mouse');await page.locator('.dxVariant[data-droid="Mouse"][data-variant="Stellar"]').click();assert.equal(await page.locator('.dxVariant.filled').count(),1);
await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');assert.equal(await page.locator('.dxVariant.filled').count(),1);
await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption('default');await page.locator('#closeInfo').click();assert.equal(await page.locator('#da-pp2-snow').isVisible(),false);await page.reload();assert.equal(await page.locator('html').getAttribute('data-da-theme'),'default');
await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption('christmas-command');await page.locator('#closeInfo').click();assert.equal(await page.locator('#da-pp2-snow').isVisible(),true);
assert.deepEqual(errors,[]);assert.equal(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'release/index.html'),'utf8'));
console.log('Christmas Command RC3: PASS');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
