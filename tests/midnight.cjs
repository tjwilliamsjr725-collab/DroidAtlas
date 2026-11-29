const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('./playwright.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const root=path.join(__dirname,'..'), ctx=await browser.newContext({viewport:{width:393,height:852}}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'midnight-preview/index.html')).href);
 const rootTheme=()=>page.locator('html').getAttribute('data-da-theme');
 assert.equal(await rootTheme(),'midnight-celebration');
 const choose=async(v)=>{await page.locator('#infoBtn').click();await page.locator('#da-theme-choice').selectOption(v);await page.locator('#closeInfo').click();};
 await page.locator('#rebirthTab').click();await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('40');
 assert.match(await page.locator('#answer').innerText(),/DRFT-R/);assert.match(await page.locator('#answer').innerText(),/15Qa/);assert.deepEqual(await page.locator('#answer .card .droid').allTextContents(),['1. DRFT-R','2. Cyclens','3. KX']);
 const snapshot=()=>page.locator('#rebirthView').innerText();
 const midnightText=await snapshot();
 const gold=await page.locator('#rebirthTab').evaluate(e=>getComputedStyle(e).backgroundImage);
 assert.match(gold,/151, 96, 22/);
 const measure=()=>page.locator('#rebirthView :is(.cycles,#rebirthSelect,.hero,.card)').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]}));
 const midnightGeometry=await measure();
 await choose('default');assert.equal(await rootTheme(),'default');assert.equal(await snapshot(),midnightText);
 const defaultGeometry=await measure();assert.equal(defaultGeometry.length,midnightGeometry.length);
 for(let i=0;i<defaultGeometry.length;i++)for(let j=0;j<2;j++)assert.ok(Math.abs(defaultGeometry[i][j]-midnightGeometry[i][j])<2,'geometry drift '+i);
 assert.notEqual(await page.locator('#rebirthTab').evaluate(e=>getComputedStyle(e).backgroundImage),gold);
 await choose('christmas-command');assert.equal(await rootTheme(),'christmas-command');assert.equal(await page.locator('#da-pp2-snow').isVisible(),true);
 await choose('midnight-celebration');assert.equal(await rootTheme(),'midnight-celebration');assert.equal(await page.locator('#da-pp2-snow').isVisible(),false);
 await page.reload();assert.equal(await rootTheme(),'midnight-celebration');
 await page.locator('#fusionTab').click();assert.equal(await page.locator('.fusionCard').count(),28);
 await page.locator('#droidexTab').click();assert.equal(await page.locator('.dxCard').count(),112);assert.equal(await page.locator('.dxVariant').count(),1223);
 await page.locator('#dxSearch').fill('Mouse');await page.locator('.dxVariant[data-droid="Mouse"][data-variant="Stellar"]').click();assert.equal(await page.locator('.dxVariant.filled').count(),1);
 await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');assert.equal(await page.locator('.dxVariant.filled').count(),1);
 await page.locator('#rebirthTab').click();await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('40');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
 await page.screenshot({path:path.join(root,'midnight-preview/rebirth-rb40.png'),fullPage:true});
 assert.deepEqual(errors,[]);console.log('Phase 2a browser checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
