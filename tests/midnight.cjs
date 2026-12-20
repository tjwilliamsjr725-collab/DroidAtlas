const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('./playwright.cjs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const root=path.join(__dirname,'..'), ctx=await browser.newContext({viewport:{width:393,height:852}}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'midnight-preview/index.html')).href);
 const rootTheme=()=>page.locator('html').getAttribute('data-da-theme');
 assert.equal(await rootTheme(),'default');
 const choose=async(v)=>{await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption(v);await page.locator('#closeInfo').click();};
 const scope=process.env.DA_TEST_SCOPE||'full';
 assert.ok(['full','droidex'].includes(scope),'Unknown validation scope');
 if(scope==='full'){
 await choose('midnight-celebration');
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
 await page.locator('#droidexTab').click();assert.equal(await page.locator('.dxCard').count(),114);assert.equal(await page.locator('.dxVariant').count(),1326);
 await page.locator('#dxSearch').fill('Mouse');await page.locator('.dxVariant[data-droid="Mouse"][data-variant="Stellar"]').click();assert.equal(await page.locator('.dxVariant.filled').count(),1);
 await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');assert.equal(await page.locator('.dxVariant.filled').count(),1);
 await page.locator('#rebirthTab').click();await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('40');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');

 // Verify that the fireworks layer actually changes rendered pixels, not just computed CSS.
 const hero=page.locator('#rebirthView .hero');
 const layers=await hero.evaluate(e=>getComputedStyle(e,'::after').backgroundImage);
 assert.match(layers,/data:image\/svg\+xml;base64,/,'fireworks asset missing from computed decoration');
 const withFire=(await hero.screenshot()).toString('base64');
 const override=await page.addStyleTag({content:'html[data-da-theme="midnight-celebration"] #rebirthView .hero::after {background-size:52px 29px,57px 89px,0px 0px!important;}'});
 const withoutFire=(await hero.screenshot()).toString('base64');
 await override.evaluate(e=>e.remove());
 const difference=await page.evaluate(async ({withFire,withoutFire})=>{
   async function pixels(b64){const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return {data:ctx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};}
   const a=await pixels(withFire),b=await pixels(withoutFire);let n=0,bright=0;
   for(let y=10;y<a.h-10;y++)for(let x=Math.floor(a.w*.5);x<a.w-10;x++){const i=(y*a.w+x)*4;const d=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);if(d>35){n++;if(Math.max(a.data[i],a.data[i+1],a.data[i+2])>150)bright++;}}
   return {n,bright};
 },{withFire,withoutFire});
 assert.ok(difference.n>150&&difference.bright>30,'fireworks not visibly rendered: '+JSON.stringify(difference));
 console.log('Cycle card fireworks pixel check:',difference);
 const withBall=(await hero.screenshot()).toString('base64');
 const hideBall=await page.addStyleTag({content:'html[data-da-theme="midnight-celebration"] #rebirthView .hero::after {background-size:52px 29px,0px 0px,43% auto!important;}'});
 const withoutBall=(await hero.screenshot()).toString('base64');
 await hideBall.evaluate(e=>e.remove());
 const ballPixels=await page.evaluate(async ({withBall,withoutBall})=>{
   async function pixels(b64){const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return {data:ctx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};}
   const a=await pixels(withBall),b=await pixels(withoutBall);let n=0;
   for(let y=40;y<Math.min(a.h-10,100);y++)for(let x=a.w-70;x<a.w-8;x++){const i=(y*a.w+x)*4;const d=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);if(d>50)n++;}
   return n;
 },{withBall,withoutBall});
 assert.ok(ballPixels>200,'countdown ball not visibly rendered: '+ballPixels);
 console.log('Countdown ball pixel check:',ballPixels);

 await page.screenshot({path:path.join(root,'midnight-preview/rebirth-rb40.png'),fullPage:true});

 // Phase 2b: Fusion hero only; retain exact Default layout and content.
 await page.locator('#fusionTab').click();await page.evaluate(()=>window.scrollTo(0,0));
 const intro=page.locator('#fusionView .fusionIntro');
 const fusionText=await intro.innerText(),fusionSize=await intro.boundingBox();
 assert.equal(await intro.locator('p').count(),0);assert.match(fusionText,/28 known recipes/);
 const cards=page.locator('#fusionView .fusionCard');
 const fusionCards=await cards.allTextContents();
 assert.equal(fusionCards.length,28);
 const ingredients=await cards.evaluateAll(es=>es.map(e=>[...e.querySelectorAll('.ingredient')].map(n=>n.textContent)));
 assert.ok(ingredients.every(row=>row.length===3));
 const baseline=await browser.newPage();await baseline.goto(pathToFileURL(path.join(root,'baseline/pre-midnight-1.2.6.html')).href);
 const recipeSnapshot=p=>p.locator('#fusionView .fusionCard').evaluateAll(es=>es.map(e=>[e.querySelector('.fusionResult').textContent,e.querySelector('.rarity').textContent,...[...e.querySelectorAll('.ingredient')].map(n=>n.textContent)]));
 const original=await recipeSnapshot(baseline),actual=await recipeSnapshot(page),income=await page.evaluate(()=>GAME_DATA.fusionIncome);
 const expected=[...original].sort((a,b)=>income[a[0]].defaultCreditsPerSecond-income[b[0]].defaultCreditsPerSecond);
 assert.deepEqual(actual,expected,'Every original recipe and its ordered ingredients preserved in ascending Default income order');await baseline.close();
 assert.equal(await cards.locator('.fusionArrow').count(),0);
 const checkChips=async()=>{
   assert.deepEqual(await cards.evaluateAll(es=>es.map(e=>[...e.querySelectorAll('.ingredient')].map(n=>n.textContent))),ingredients);
   const rows=await cards.evaluateAll(es=>es.map(e=>{
     const r=e.querySelector('.da-ingredient-row');
     return {separators:[...r.childNodes].filter(n=>!n.matches?.('.ingredient')&&n.textContent.trim()==='+').length,
       generated:[...r.querySelectorAll('.ingredient')].map(n=>getComputedStyle(n,'::after').content),
       gap:getComputedStyle(r).columnGap,
       rects:[...r.querySelectorAll('.ingredient')].map(n=>{const b=n.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom}})};
   }));
   assert.ok(rows.every(r=>r.separators===0&&r.generated.every(v=>v==='none'||v==='normal')&&parseFloat(r.gap)<=3),'No visible plus separators and compact spacing');
   for(const row of rows)for(let i=0;i<row.rects.length;i++)for(let j=i+1;j<row.rects.length;j++){const a=row.rects[i],b=row.rects[j];assert.ok(!(a.l<b.r-.5&&a.r>b.l+.5&&a.t<b.b-.5&&a.b>b.t+.5),'Ingredient bubbles overlap');}
 };
 await checkChips();
 assert.equal(await cards.locator('.fusionStatus').count(),0);
 assert.equal(await intro.locator('.da-verify-chip[data-verify-state="verified-ingame"]').count(),1);
 assert.ok(fusionCards.every(v=>!(/community reported|legacy/i.test(v))),'Stale status labels');
 const cardGeometry=()=>cards.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]}));
 const midnightCards=await cardGeometry();
 await page.waitForFunction(()=>[...document.querySelectorAll('#fusionView .fusionCard')].every(c=>c.dataset.mcRecipeArt));
 const validateLayout=async(width,theme,uniform=true)=>{
 await page.setViewportSize({width,height:852});await page.waitForTimeout(100);
 const layout=await cards.evaluateAll(es=>es.map((card,i)=>{
   const bounds=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
   const r=bounds(card),header=bounds(card.querySelector('.fusionTop')),row=bounds(card.querySelector('.da-ingredient-row')),art=bounds(card.querySelector('.da-recipe-art'));
   const chips=[...card.querySelectorAll('.ingredient')].map(e=>({r:bounds(e),overflow:e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1}));
   const img=card.querySelector('.da-recipe-art img'),chalk=card.querySelector('.da-recipe-art .da-fusion-chalk');
   return {r,header,row,art,chips,img:bounds(img),chalk:chalk?bounds(chalk):null,motif:img.dataset.motif,decoded:img.complete&&img.naturalWidth>0,expected:['popper','glasses','sparkler','hat','bottle','marquee','mask','fireworks'][i%8]};
 }));
 assert.equal(layout.length,28);
 assert.ok(layout.every(a=>a.chips.length===3&&a.chips.every(c=>!c.overflow&&c.r.right<=a.row.right+1&&c.r.x>=a.row.x-1)&&a.row.right<=a.art.x+1&&a.header.bottom<=a.row.y+1&&a.row.bottom<=a.r.bottom+1),'Shared content overflow '+theme+' '+width);
 if(uniform)assert.ok(layout.every(a=>Math.abs(a.r.h-layout[0].r.h)<1),'Unequal heights '+theme+' '+width+' '+layout.map(a=>a.r.h));
 assert.ok(layout.every(a=>a.chips.every(c=>Math.abs(c.r.w-a.row.w)<1)),'Unequal ingredient width');
 if(theme==='midnight-celebration')assert.ok(layout.every(a=>a.motif===a.expected&&a.decoded&&a.img.x>=a.art.x-1&&a.img.y>=a.art.y-1&&a.img.w>0&&a.img.h>0&&a.img.right<=a.art.right+1&&a.img.bottom<=a.art.bottom+1),'Midnight asset slot');
 if(theme==='christmas-command')assert.ok(layout.every(a=>a.chalk&&a.chalk.w>0&&a.chalk.right<=a.art.right+1&&a.chalk.bottom<=a.art.bottom+1),'Christmas chalk slot');
 if(theme==='default')assert.ok(layout.every(a=>a.img.w===0&&(!a.chalk||a.chalk.w===0)),'Default artwork isolation');
 console.log('Standard recipe layout',theme,width,layout[0].r.h);
 };
 for(const width of [320,360,393,430,1024])await validateLayout(width,'midnight-celebration');
 await validateLayout(393,'midnight-celebration');
 const artCard=cards.first();
 const withRecipeArt=(await artCard.screenshot()).toString('base64');
 const hideRecipeArt=await page.addStyleTag({content:'#fusionView .da-recipe-art img{visibility:hidden!important;}'});
 const withoutRecipeArt=(await artCard.screenshot()).toString('base64');await hideRecipeArt.evaluate(e=>e.remove());
 assert.notEqual(withRecipeArt,withoutRecipeArt,'Recipe art did not change rendered pixels');
 const cardFrames=await cards.evaluateAll(es=>es.map(e=>getComputedStyle(e,'::after').borderImageSource));
 assert.ok(cardFrames.every(v=>v.startsWith('url("data:image/webp;base64,')),'All recipe frames must use extracted image');
 const art=await intro.evaluate(e=>getComputedStyle(e,'::after').backgroundImage);
 assert.match(art,/data:image\/webp;base64,/,'approved clockwork extract missing');
 const withClock=(await intro.screenshot()).toString('base64');
 const hideClock=await page.addStyleTag({content:'html[data-da-theme="midnight-celebration"] #fusionView .fusionIntro::after {background-size:0px 0px!important;}'});
 const withoutClock=(await intro.screenshot()).toString('base64');await hideClock.evaluate(e=>e.remove());
 const clockPixels=await page.evaluate(async ({withClock,withoutClock})=>{
   async function pixels(s){const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data;}
   const a=await pixels(withClock),b=await pixels(withoutClock);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>45)n++;return n;
 },{withClock,withoutClock});
 assert.ok(clockPixels>300,'Clock artwork not visibly rendered: '+clockPixels);
 const frameSource=await intro.evaluate(e=>getComputedStyle(e,'::after').borderImageSource);
 assert.match(frameSource,/data:image\/webp;base64,/,'approved frame extract missing');
 assert.ok(cardFrames.every(v=>v===frameSource),'Recipe and hero frame assets must match');
 const firstCard=cards.first(),withRecipeFrame=(await firstCard.screenshot()).toString('base64');
 const hideRecipeFrame=await page.addStyleTag({content:'html[data-da-theme="midnight-celebration"] #fusionView .fusionCard::after{border-image-source:none!important;}'});
 const withoutRecipeFrame=(await firstCard.screenshot()).toString('base64');await hideRecipeFrame.evaluate(e=>e.remove());
 const recipeFramePixels=await page.evaluate(async ({withRecipeFrame,withoutRecipeFrame})=>{
   async function pixels(s){const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data;}
   const a=await pixels(withRecipeFrame),b=await pixels(withoutRecipeFrame);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>45)n++;return n;
 },{withRecipeFrame,withoutRecipeFrame});
 assert.ok(recipeFramePixels>300,'Recipe frame not visibly rendered: '+recipeFramePixels);
 const withFrame=(await intro.screenshot()).toString('base64');
 const hideFrame=await page.addStyleTag({content:'html[data-da-theme="midnight-celebration"] #fusionView .fusionIntro::after {border-image-source:none!important;}'});
 const withoutFrame=(await intro.screenshot()).toString('base64');await hideFrame.evaluate(e=>e.remove());
 const framePixels=await page.evaluate(async ({withFrame,withoutFrame})=>{
   async function pixels(s){const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data;}
   const a=await pixels(withFrame),b=await pixels(withoutFrame);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>45)n++;return n;
 },{withFrame,withoutFrame});
 assert.ok(framePixels>300,'Extracted frame not visibly rendered: '+framePixels);console.log('Fusion frame pixel check:',framePixels);
 await choose('default');assert.equal(await intro.innerText(),fusionText);const d=await intro.boundingBox();assert.ok(Math.abs(d.width-fusionSize.width)<2&&Math.abs(d.height-fusionSize.height)<2,'Fusion hero geometry drift');assert.deepEqual(await cards.allTextContents(),fusionCards);
 const defaultCards=await cardGeometry();assert.equal(defaultCards.length,midnightCards.length);
 for(let i=0;i<defaultCards.length;i++)for(let j=0;j<2;j++)assert.ok(Math.abs(defaultCards[i][j]-midnightCards[i][j])<2,'Recipe geometry drift '+i);
 await choose('christmas-command');assert.equal(await intro.locator('p').count(),0);assert.equal(await intro.innerText(),fusionText);assert.deepEqual(await page.locator('#fusionView .fusionCard').allTextContents(),fusionCards);
 await choose('midnight-celebration');await page.waitForTimeout(120);await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(root,'midnight-preview/fusion-hero.png')});await intro.screenshot({path:path.join(root,'midnight-preview/fusion-hero-detail.png')});
 await cards.first().screenshot({path:path.join(root,'midnight-preview/fusion-recipe-detail.png')});
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(root,'midnight-preview/fusion-all-recipes.png'),fullPage:true});
 console.log('Recipe frame pixel check:',recipeFramePixels);
 console.log('Fusion hero clock pixel check:',clockPixels);
 // Shared transparency exception: all three themes, live status navigation, sources and unknown values.
 for(const theme of ['default','christmas-command','midnight-celebration']){
   await choose(theme);await page.locator('#fusionTab').click();await checkChips();
   for(const width of [320,360,393,430,1024])await validateLayout(width,theme);
   await validateLayout(393,theme);
   const large=await page.addStyleTag({content:'#fusionView .da-standard-recipe .ingredient{font-size:26px!important} #fusionView .da-standard-recipe .fusionResult{font-size:32px!important}'});
   await validateLayout(393,theme,false);await large.evaluate(e=>e.remove());
   await validateLayout(393,theme);
   await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(root,'midnight-preview/fusion-compact-'+theme+'.png')});
   assert.equal(await cards.locator('.fusionStatus').count(),0);
   await intro.locator('.da-verify-chip').click();assert.ok(await page.locator('#da-info-panel-verification').isVisible());
   assert.match(await page.locator('#da-verify-fusion').innerText(),/28 of 28 recipes verified in-game/);
   const records=page.locator('#da-verify-fusion .da-verified-recipes > li');
   assert.equal(await records.count(),28,'Exactly 28 verified recipe records, excluding nested evidence citations');
   const first=records.first();
   const recipeDetails=page.locator('#da-verify-fusion > details');
   if(await recipeDetails.getAttribute('open')===null)await recipeDetails.locator(':scope > summary').click();
   const recordDetails=first.locator(':scope > details');
   if(await recordDetails.getAttribute('open')===null)await recordDetails.locator(':scope > summary').click();
   assert.match(await first.innerText(),/Cross-validated \(CV\)/);
   assert.ok(await first.locator('a[href^="https://"]').count()>=2,'Per-record income provenance is accessible');
   const closeButton=page.locator('#closeInfo');
   assert.equal(await closeButton.innerText(),'🙄');assert.equal(await closeButton.getAttribute('aria-label'),'Close information');
   const beforeClose=await closeButton.boundingBox();
   await page.locator('#info .da-info-scroll').evaluate(e=>{e.scrollTop=e.scrollHeight;});
   const afterClose=await closeButton.boundingBox();
   assert.ok(beforeClose&&afterClose&&Math.abs(beforeClose.y-afterClose.y)<1,'Close must stay visible when scrolling');
   assert.ok(afterClose.width>=44&&afterClose.height>=44,'Close touch target');
   assert.ok(await page.locator('#da-info-tab-verification').isVisible());
   await closeButton.click();assert.equal(await page.locator('#info').isVisible(),false);
   await page.locator('#infoBtn').click();
   await page.locator('#da-info-tab-settings').click();assert.ok(await page.locator('#exportCollection').isVisible());assert.equal(await page.locator('#da-theme-choice').inputValue(),theme);
   await page.locator('#closeInfo').click();
   await page.locator('#rebirthTab').click();await page.locator('.cycle[data-cycle="1"]').click();await page.locator('#rebirthSelect').selectOption('36');
   assert.match(await page.locator('#answer .credits').innerText(),/Exact cost pending/);
   assert.equal(await page.locator('#answer .note,#answer .minimum').count(),0);
   await page.locator('#answer .da-verify-chip[data-verify-state="conflicting-community"]').click();
   assert.match(await page.locator('#da-selected-verification').innerText(),/Cycle 1 · RB 36.*Data conflict/);
   assert.equal(await page.locator('#da-verify-rows .da-verify-row').count(),50);
   await page.locator('#da-verify-cycle').selectOption('4');assert.equal(await page.locator('#da-verify-rows .da-verify-row').count(),50);
   await page.locator('#da-verify-rows .da-verify-row').nth(35).locator('summary').click();
   assert.match(await page.locator('#da-verify-rows .da-verify-row').nth(35).innerText(),/1.19Qa.*Verified in-game/s);
   await page.locator('#closeInfo').click();
   await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('36');
   assert.equal(await page.locator('#answer .da-verify-chip[data-verify-state="verified-ingame"]').count(),2);
   await page.locator('#droidexTab').click();assert.equal(await page.locator('#droidexView .dxIntro > p').count(),0);
   await page.locator('#droidexView .dxSummary .da-verify-chip').click();
   assert.match(await page.locator('#da-verify-droidex').innerText(),/Selling does not clear acquisition history/);
   await page.locator('#closeInfo').click();
 }
 await page.locator('#fusionTab').click();await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:path.join(root,'midnight-preview/transparency-fusion.png')});
 await page.locator('#infoBtn').click();await page.locator('#da-info-tab-verification').click();
 await page.screenshot({path:path.join(root,'midnight-preview/transparency-info.png')});
 await page.locator('#closeInfo').click();
 }else{
   await page.locator('#droidexTab').click();
   assert.equal(await page.locator('.dxCard').count(),114);
   assert.equal(await page.locator('.dxVariant').count(),1326);
   await page.locator('#dxSearch').fill('Mouse');
   await page.locator('.dxVariant[data-droid="Mouse"][data-variant="Stellar"]').click();
   await page.reload();await page.locator('#droidexTab').click();
   await page.locator('#dxSearch').fill('Mouse');
   assert.equal(await page.locator('.dxVariant.filled').count(),1);
   console.log('Focused Droidex validation: Rebirth, Fusion and shared transparency regressions deferred to full gate.');
 }
 // Phase 2c: isolated exhibit styling, original roster, controls and acquisition semantics.
 await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('');
 const mouse=page.locator('.dxCard').filter({has:page.locator('.dxVariant[data-droid="Mouse"]')});
 const roster=()=>page.locator('#droidexView .dxVariant').evaluateAll(es=>es.map(e=>[e.dataset.droid,e.dataset.variant,e.classList.contains('filled')]));
 await choose('default');const dxBaseline=await roster();assert.equal(dxBaseline.length,1326);
 const baseStyle=await page.locator('.dxIntro').evaluate(e=>getComputedStyle(e).backgroundImage);
 for(const theme of ['default','christmas-command','midnight-celebration']){
   await choose(theme);assert.deepEqual(await roster(),dxBaseline);
   const rosterData=await page.evaluate(()=>Object.fromEntries(DROIDEX_ROSTER.map(d=>[d.name,d])));
 const filterOptions={class:['All','Worker','Astromech','Battle','Protocol'],rarity:['All','Common','Rare','Epic','Legendary','Mythic'],type:['All','Standard','Fusion','Iconic']};
   for(const [key,values] of Object.entries(filterOptions)){
     const control=page.getByLabel(key[0].toUpperCase()+key.slice(1),{exact:true});
     assert.equal(await control.count(),1);
     assert.deepEqual(await control.locator('option').evaluateAll(es=>es.map(o=>o.value)),values);
     for(const value of values){
       await control.selectOption(value);const actual=await roster();
       const expected=dxBaseline.filter(([name])=>value==='All'||rosterData[name][key]===value);
       assert.deepEqual(actual,expected,'Filter equivalence '+theme+' '+key+' '+value);
       assert.equal(await control.inputValue(),value);
     }
     await control.selectOption('All');assert.deepEqual(await roster(),dxBaseline);
   }
   const keyboard=page.locator('#da-dx-class');await keyboard.focus();await keyboard.press('Home');await keyboard.press('ArrowDown');assert.equal(await keyboard.inputValue(),'Worker');await keyboard.selectOption('All');
   await page.locator('#dxSearch').fill('no-match-zzzz-000');assert.equal(await page.locator('.dxEmpty').count(),1);await page.locator('#dxSearch').fill('');
   assert.equal(await page.locator('.dxFilters,.dxFilter,.da-dx-legacy-filters,[data-selection]').count(),0);
assert.equal(await page.locator('#droidexView .dxCard').count(),114);assert.equal(await mouse.count(),1);
   const dxStyle=await page.locator('.dxIntro').evaluate(e=>getComputedStyle(e).backgroundImage);
   const filterArt=await page.locator('.dxTools').evaluate(e=>{const c=getComputedStyle(e);return {image:c.backgroundImage,after:getComputedStyle(e,'::after').content,search:getComputedStyle(e.querySelector('#dxSearch')).backgroundImage}});
   if(theme==='midnight-celebration'){assert.match(filterArt.image,/data:image\/webp;base64,/,'Full gala artwork missing from card background');assert.equal(filterArt.after,'none');assert.match(filterArt.search,/rgba\(/,'Search field must reveal background artwork');}
   const filterHashes=[...filterArt.image.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)].map(m=>require('node:crypto').createHash('sha256').update(Buffer.from(m[1],'base64')).digest('hex'));
   if(theme==='midnight-celebration')assert.deepEqual(filterHashes,['b1b41098c38e3fd4b211773cf1e956d831e1469f0f169d5f4d015bc7918f5687'],'Exact approved gala filter artwork');
   else {assert.ok(!filterHashes.includes('b1b41098c38e3fd4b211773cf1e956d831e1469f0f169d5f4d015bc7918f5687'),'Gala art leaked into '+theme);assert.deepEqual(filterHashes,theme==='christmas-command'?['79c4679befcad87af26fc6b6ffdf39f1b91aa34744a7394d476f62cb1dd21c9f']:[],'Theme-specific filter artwork identity '+theme);}
   if(theme==='midnight-celebration'){
     const galaUrl=filterArt.image.match(/url\("?(data:image\/webp;base64,[^")]+)"?\)/)[1];
     const decoded=await page.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();return [img.naturalWidth,img.naturalHeight]},galaUrl);
     assert.ok(decoded[0]>0&&decoded[1]>0,'Gala artwork decodes in browser');
     assert.ok(!dxStyle.includes(galaUrl),'Gala background must not replace locked hero');
     assert.ok(await page.locator('.dxCard').evaluateAll((es,src)=>es.every(e=>!getComputedStyle(e).backgroundImage.includes(src)),galaUrl),'Gala background must not leak into individual cards');
   }



   if(theme==='midnight-celebration'){
      assert.notEqual(dxStyle,baseStyle);
      assert.equal((dxStyle.match(/data:image\/webp;base64,/g)||[]).length,2);
      assert.match(await page.locator('.dxIntro').evaluate(e=>getComputedStyle(e,'::after').borderImageSource),/data:image\/webp;base64,/);
    }
   if(theme==='default')assert.equal(dxStyle,baseStyle);
   for(const width of [320,360,393,430,1024]){
     await page.setViewportSize({width,height:852});await page.waitForTimeout(75);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Droidex document overflow '+theme+' '+width);
     const geom=await page.locator('#droidexView .dxCard').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('.dxVariant')].filter(v=>v.getClientRects().length).every(v=>{const q=v.getBoundingClientRect();return q.width>0&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1})}));
     assert.ok(geom.every(Boolean),'Droidex button containment '+theme+' '+width);
     const controlFit=await page.locator('.dxTools').evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('.da-dx-filter-select')].every(v=>{const q=v.getBoundingClientRect();return q.left>=r.left&&q.right<=r.right&&q.height>=24&&q.width>0})});
     assert.ok(controlFit,'Dropdown containment '+theme+' '+width);

   }
   await page.setViewportSize({width:393,height:852});
   const compact=await page.locator('.dxTools').evaluate(e=>{
     const row=e.querySelector('.da-dx-filter-row'),missing=e.querySelector('.dxMissing'),search=e.querySelector('#dxSearch');
     const card=e.getBoundingClientRect(),r=row.getBoundingClientRect(),m=missing.getBoundingClientRect(),s=search.getBoundingClientRect();
     const fields=[...row.querySelectorAll('select')].map(v=>v.getBoundingClientRect());
     return {height:card.height,artWidth:card.right-10-r.right,artHeight:card.bottom-10-s.bottom,stacked:fields.every((v,i)=>i===0||v.top>=fields[i-1].bottom),leftAligned:fields.every(v=>Math.abs(v.left-s.left)<2)&&Math.abs(m.left-s.left)<2,missingContained:m.bottom<=card.bottom};
   });
   console.log('Left filter layout '+theme,compact);
   assert.ok(compact.stacked&&compact.leftAligned&&compact.missingContained,'Approved left column arrangement '+theme);
   assert.ok(compact.artWidth>=140&&compact.artHeight>=120,'Right-side artwork area '+theme);
   assert.ok(compact.height>=(theme==='christmas-command'?202:195)&&compact.height<=220,'Preserve original card envelope as closely as possible with stacked controls '+theme);
   if(theme==='midnight-celebration'){
     // The owner-approved display case supersedes the earlier glass overlay.
     const card=mouse;await card.scrollIntoViewIfNeeded();
     const toggle=card.locator('.dxKyberToggle'), panel=card.locator('.dxKyberPanel');
     const closed=await card.boundingBox();assert.equal(await panel.isVisible(),false);
     await toggle.click();assert.ok(await panel.isVisible());
     const opened=await card.boundingBox();assert.ok(opened.height>closed.height&&Math.abs(opened.width-closed.width)<1);
     await toggle.click();assert.equal(await panel.isVisible(),false);
     assert.ok(Math.abs((await card.boundingBox()).height-closed.height)<1);
     assert.equal(await card.locator('.dxVariant').count(),13);

   }
   await page.locator('#dxSearch').fill('Mouse');assert.equal(await mouse.count(),1);assert.ok((await page.locator('.dxName').allTextContents()).every(n=>n.toLowerCase().includes('mouse')),'Substring search results');
   assert.equal(await mouse.locator('.dxVariant.filled').count(),1);
   assert.ok(await mouse.locator('.dxVariant[data-variant="Stellar"]').evaluate(e=>e.classList.contains('filled')));
   await page.locator('#da-dx-class').selectOption('Worker');assert.equal(await mouse.count(),1);
   await page.locator('#da-dx-rarity').selectOption('Common');assert.equal(await mouse.count(),1);
   await page.locator('#da-dx-type').selectOption('Standard');assert.equal(await mouse.count(),1);
   await page.locator('#dxMissingOnly').check();assert.equal(await mouse.count(),1);
   await page.locator('#dxMissingOnly').uncheck();
   await page.locator('#da-dx-class').selectOption('All');await page.locator('#da-dx-rarity').selectOption('All');await page.locator('#da-dx-type').selectOption('All');
   await page.locator('#dxSearch').fill('');
   await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(100);
   await page.screenshot({path:path.join(root,'midnight-preview/droidex-'+theme+'.png')});
   await page.locator('.dxTools').screenshot({path:path.join(root,'midnight-preview/droidex-filter-'+theme+'.png')});
   const largeFilter=await page.addStyleTag({content:'#droidexView .da-dx-filter-row{font-size:22px!important}'});
   assert.ok(await page.locator('.dxTools').evaluate(e=>[...e.querySelectorAll('.da-dx-filter-select')].every(x=>x.getBoundingClientRect().right<=e.getBoundingClientRect().right)),'Large text filter containment');
   await largeFilter.evaluate(e=>e.remove());

    if(theme==='midnight-celebration'){
      await page.locator('.dxIntro').screenshot({path:path.join(root,'midnight-preview/droidex-hero-detail.png')});
      await mouse.screenshot({path:path.join(root,'midnight-preview/droidex-glass-case-detail.png')});
    }
 }
 await page.locator('#dxSearch').fill('Mouse');await mouse.locator('.dxBulkBtn').click();assert.equal(await mouse.locator('.dxVariant:not(.filled)').count(),0);
 await page.locator('#dxMissingOnly').check();assert.equal(await mouse.count(),0);await page.locator('#dxMissingOnly').uncheck();
 await mouse.locator('.dxBulkBtn').click();assert.equal(await mouse.locator('.dxVariant.filled').count(),0);
 await mouse.locator('.dxVariant[data-variant="Stellar"]').click();
 assert.equal(await mouse.locator('.dxVariant.filled').count(),1);
 await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');assert.equal(await mouse.locator('.dxVariant.filled').count(),1);
 await page.locator('#dxSearch').fill('');await page.evaluate(()=>window.scrollTo(0,0));
 console.log('Droidex exhibition isolation, 114 cards / 1326 variants, layout, filters, bulk operations and exact history passed.');

 // Final integrated Kyber/atmosphere checks; use real browser storage and actual controls.
 await choose('midnight-celebration');await page.locator('#dxSearch').fill('Mouse');
 const kt=mouse.locator('.dxKyberToggle'), kp=mouse.locator('.dxKyberPanel');
 await kt.click();assert.ok(await kp.isVisible());
 const colors=['Green','Blue','Purple','Yellow'],rgb=['rgb(84, 255, 124)','rgb(69, 154, 255)','rgb(188, 98, 255)','rgb(255, 225, 76)'];
 let prev=0;
 for(let j=0;j<16;j++){
   const mask=j^(j>>1);
   if(j){const i=Math.log2(prev^mask);await mouse.locator('[data-variant="Kyber '+colors[i]+'"]').click();}
   assert.equal(await kt.getAttribute('data-kyber-pulse'),String(mask));assert.ok(await kp.isVisible());
   for(let k=0,slot=0;k<4;k++)if(mask&(1<<k)){
     const q=await kt.evaluate((e,time)=>{const a=e.getAnimations({subtree:true}).find(a=>a.animationName?.startsWith('daKyberCollected'));a.pause();a.currentTime=time;const s=getComputedStyle(e,'::before');return [s.color,+s.opacity,parseFloat(s.width),parseFloat(s.height)];},2000+4000*slot++);
     assert.equal(q[0],rgb[k]);assert.ok(q[1]>.8&&q[2]<=30&&q[3]<=22);
   }prev=mask;
 }
 await mouse.locator('[data-variant="Kyber Yellow"]').click();
 await mouse.locator('[data-variant="Kyber Inactive"]').click();assert.equal(await kt.getAttribute('data-kyber-pulse'),'0');
 await mouse.locator('[data-variant="Kyber Green"]').click();await mouse.locator('[data-variant="Kyber Purple"]').click();
 assert.equal(await kt.getAttribute('data-kyber-pulse'),'5');await kt.click();
 await page.reload();await page.locator('#droidexTab').click();await page.locator('#dxSearch').fill('Mouse');
 assert.equal(await kt.getAttribute('data-kyber-pulse'),'5');
 await kt.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(root,'midnight-preview/kyber-final.png')});
 const layer=page.locator('#da-midnight-fx');
 assert.equal(await layer.locator('.da-confetti').count(),14);
 await page.waitForFunction(()=>window.daMidnightAtmosphereDiagnostics().starts.every(n=>n>0),null,{timeout:35000});
 assert.equal(await page.evaluate(()=>daMidnightAtmosphereDiagnostics().confetti),43);
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!daMidnightAtmosphereDiagnostics().active);
 assert.equal(await kt.evaluate(e=>getComputedStyle(e,'::before').animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const theme of ['default','christmas-command','midnight-celebration']){
   await choose(theme);await page.waitForFunction(t=>daMidnightAtmosphereDiagnostics().active===(t==='midnight-celebration'),theme);
   assert.equal(await kt.getAttribute('data-kyber-pulse'),'5');
 }
 console.log('Integrated Kyber masks, actual storage reload, four fireworks, foil count and theme isolation passed.');
 assert.deepEqual(errors,[]);console.log(scope==='full'?'Full regression checks passed.':'Focused Droidex regression checks passed; not a full approval-gate result.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
