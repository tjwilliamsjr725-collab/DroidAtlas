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
const bulbs=page.locator('.da-fusion-bulb-dim');assert.equal(await bulbs.count(),12);
const before=await bulbs.evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity));await page.waitForTimeout(650);assert.notDeepEqual(await bulbs.evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity)),before);
await page.locator('#droidexTab').click();assert.equal(await page.locator('.dxCard').count(),112);assert.equal(await page.locator('.dxVariant').count(),1324);assert.equal(await page.locator('.da-dx-present').count(),0);
await page.locator('#dxSearch').fill('Mouse');await page.locator('.dxVariant[data-droid="Mouse"][data-variant="Stellar"]').click();assert.equal(await page.locator('.dxVariant.filled').count(),1);
await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');assert.equal(await page.locator('.dxVariant.filled').count(),1);
await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption('default');await page.locator('#closeInfo').click();assert.equal(await page.locator('#da-pp2-snow').isVisible(),false);await page.reload();assert.equal(await page.locator('html').getAttribute('data-da-theme'),'default');
await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption('christmas-command');await page.locator('#closeInfo').click();assert.equal(await page.locator('#da-pp2-snow').isVisible(),true);
assert.deepEqual(errors,[]);assert.equal(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'release/index.html'),'utf8'));
console.log('Christmas Command RC3: PASS');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
