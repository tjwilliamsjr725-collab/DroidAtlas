const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('./playwright.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'midnight-preview'),data=JSON.parse(fs.readFileSync(path.join(root,'data/game-data.json'))),recipes=JSON.parse(fs.readFileSync(path.join(root,'data/fusion-recipes.json')));
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const context=await browser.newContext({viewport:{width:393,height:852},reducedMotion:'reduce'}),page=await context.newPage(),errors=[],report=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const all=await page.locator('#da-theme-choice option').evaluateAll(es=>es.map(e=>e.value));
 const only=process.env.DA_FOCUSED_THEME;assert.ok(all.length>0&&all.includes('default'));
 if(only)assert.ok(all.includes(only),'Focused theme is not registered: '+only);
 const themes=only?[only]:all;
 for(const theme of themes){
  await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption(theme);await page.locator('#closeInfo').click();
  assert.equal(await page.locator('html').getAttribute('data-da-theme'),theme);
  await page.reload();assert.equal(await page.locator('html').getAttribute('data-da-theme'),theme);
  for(const width of [320,393,1024]){
   await page.setViewportSize({width,height:852});
   for(const tab of ['rebirth','fusion','droidex']){
    await page.locator('#'+tab+'Tab').click();
    if(tab==='rebirth'){await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('39');assert.equal(await page.locator('#answer .card').count(),3);assert.equal(await page.locator('#answer .status .da-verify-chip').count(),2);}
    if(tab==='fusion'){const actual=await page.locator('.fusionCard').evaluateAll(es=>es.map(e=>({name:e.querySelector('.fusionResult').textContent,rarity:e.querySelector('.rarity').textContent,ingredients:[...e.querySelectorAll('.ingredient')].map(n=>n.textContent)})));assert.deepEqual(actual,recipes);}
    if(tab==='droidex'){await page.locator('#dxSearch').fill('');assert.equal(await page.locator('.dxCard').count(),data.roster.length);await page.locator('#dxSearch').fill('Mouse');const mouse=page.locator('.dxVariant[data-droid="Mouse"][data-variant="Gold"]');assert.ok(await mouse.isVisible());const before=await mouse.getAttribute('aria-pressed');await mouse.click();assert.notEqual(await mouse.getAttribute('aria-pressed'),before);await mouse.click();assert.equal(await mouse.getAttribute('aria-pressed'),before);}
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow '+theme+' '+tab+' '+width);
    await page.evaluate(()=>window.scrollTo(0,0));if(width===393)await page.screenshot({path:path.join(out,'theme-'+theme+'-'+tab+'.png'),animations:'disabled'});
    report.push({theme,tab,width,passed:true});
   }
  }
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'theme-smoke.json'),JSON.stringify(report,null,2));console.log('PASS: '+report.length+' theme/tab/viewport smoke checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
