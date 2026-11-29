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
 const cardGeometry=()=>cards.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]}));
 const midnightCards=await cardGeometry();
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
 await choose('midnight-celebration');await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(root,'midnight-preview/fusion-hero.png')});await intro.screenshot({path:path.join(root,'midnight-preview/fusion-hero-detail.png')});
 await cards.first().screenshot({path:path.join(root,'midnight-preview/fusion-recipe-detail.png')});
 console.log('Recipe frame pixel check:',recipeFramePixels);
 console.log('Fusion hero clock pixel check:',clockPixels);
 assert.deepEqual(errors,[]);console.log('Phase 2a browser checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
