const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('./playwright.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'midnight-preview'),data=JSON.parse(fs.readFileSync(path.join(root,'data/game-data.json'))),recipes=JSON.parse(fs.readFileSync(path.join(root,'data/fusion-recipes.json')));
// Watchdog covers browser-side evaluation promises as well as Playwright actions.
const PHASE_TIMEOUT_MS=180_000;
let phase=null,watchdog=null,heartbeat=null;
const seconds=ms=>(ms/1000).toFixed(1)+'s';
function clearPhase(){clearTimeout(watchdog);clearInterval(heartbeat);watchdog=null;heartbeat=null;}
function startPhase(label){
 clearPhase();phase={label,start:Date.now()};console.log('[browser] START '+label);
 watchdog=setTimeout(()=>{console.error('[browser] TIMEOUT '+label+' after '+seconds(Date.now()-phase.start));process.exit(124);},PHASE_TIMEOUT_MS);
 heartbeat=setInterval(()=>console.log('[browser] RUNNING '+label+' elapsed '+seconds(Date.now()-phase.start)),30_000);
}
function finishPhase(){if(phase)console.log('[browser] PASS '+phase.label+' ('+seconds(Date.now()-phase.start)+')');clearPhase();phase=null;}
(async()=>{startPhase('browser startup');const browser=await chromium.launch({headless:true,channel:'chrome',timeout:45_000});try{
 const context=await browser.newContext({viewport:{width:393,height:852},reducedMotion:'reduce'}),page=await context.newPage(),errors=[],report=[],controlAudit=[];
 page.setDefaultTimeout(30_000);page.setDefaultNavigationTimeout(45_000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const all=await page.locator('#da-theme-choice option').evaluateAll(es=>es.map(e=>e.value));
 assert.deepEqual(all,["default","red","yellow","blue","worker-green","battle-orange","astromech-purple","gold","diamond","rainbow","beskar","midnight-celebration","cupids-cantina","christmas-command"],'Appearance ordering: Default, basic colors, materials when added, calendar seasons');
 const only=process.env.DA_FOCUSED_THEME;assert.ok(all.length>0&&all.includes('default'));
 if(only)assert.ok(all.includes(only),'Focused theme is not registered: '+only);
 const paintPalettes={"red":"#D23435","yellow":"#E3B52F","blue":"#8D9DE8","worker-green":"#38665F","astromech-purple":"#CC54D9","battle-orange":"#F57F48"};
 for(const id of Object.keys(paintPalettes))assert.ok(all.includes(id),'Workshop Paint registered: '+id);
 const themes=only?[only]:all;
 const cantinaAssetHash='568105f263546e96b4169c74a77a353eead3c12cf3693ca71f8e0db777680b53';
 finishPhase();
 console.log('[browser] Scope: '+themes.join(', ')+'; '+(themes.length*9)+' theme/tab/viewport combinations');
 for(const theme of themes){
  startPhase(theme+' / activate and reload');
  await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();await page.locator('#da-theme-choice').selectOption(theme);await page.locator('#closeInfo').click();
  assert.equal(await page.locator('html').getAttribute('data-da-theme'),theme);
  await page.reload();assert.equal(await page.locator('html').getAttribute('data-da-theme'),theme);
  // Global Information dialog is part of every skin, including Settings and Verification.
  finishPhase();
  for(const menuWidth of [320,393,1024]){
   startPhase(theme+' / Information / '+menuWidth+'px');
   await page.setViewportSize({width:menuWidth,height:852});
   await page.locator('#infoBtn').click();await page.locator('#da-info-tab-settings').click();
   assert.equal(await page.locator('#da-theme-choice').inputValue(),theme);
   assert.ok(await page.locator('#exportCollection').isVisible());
   const menu=await page.evaluate(()=>{
    const get=id=>document.getElementById(id),style=id=>getComputedStyle(get(id)),dlg=get('info'),r=dlg.getBoundingClientRect();
    const root=getComputedStyle(document.documentElement);
    const s=style('info'),active=style('da-info-tab-settings'),inactive=style('da-info-tab-general'),exportButton=style('exportCollection'),choice=style('da-theme-choice');
    return {border:s.borderTopColor,background:s.backgroundImage,active:active.backgroundImage,inactive:inactive.backgroundImage,exportBg:exportButton.backgroundImage,choice:choice.backgroundImage,mainActive:getComputedStyle(document.querySelector('.tabs .tabBtn.active')).backgroundImage,paintLine:root.getPropertyValue('--wp-line').trim(),fit:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,close:style('closeInfo').width};
   });
   assert.ok(menu.fit,'Information dialog viewport '+theme+' '+menuWidth);assert.equal(menu.close,'44px');
   if(theme!=='default'){
    assert.notEqual(menu.active,menu.inactive,'Visible selected Information tab '+theme);
    assert.notEqual(menu.choice,'none','Theme-owned dropdown finish '+theme);
    assert.notEqual(menu.exportBg,'none','Theme-owned backup button '+theme);
    assert.notEqual(menu.background,'none','Theme-owned dialog shell '+theme);
    const expected={'rainbow':'rgb(141, 137, 182)','diamond':'rgb(89, 158, 209)','beskar':'rgb(157, 167, 177)','gold':'rgb(185, 132, 57)','christmas-command':'rgb(213, 183, 116)','midnight-celebration':'rgb(200, 163, 82)','cupids-cantina':'rgb(184, 139, 83)'};
    const line=menu.paintLine?('rgb('+menu.paintLine.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')'):expected[theme];
    assert.equal(menu.border,line,'Information dialog matches active theme '+theme);
    const seasonalArt={'beskar':'728c1e800cd7af182f330f5f060cb21a401bb747d37ec6631724b43472d267f5','christmas-command':'4017d0e8b33e2825348c49d0befb679a1a63bf3bcec44d4621480b7cd84a9be6','midnight-celebration':'d63d4340a11caa1522724f87d7d9579db31c16dbaa2c9f733e5db6efbf0f6c53','cupids-cantina':cantinaAssetHash};
    if(seasonalArt[theme]){
     const art=menu.background.match(/base64,([A-Za-z0-9+/=]+)/);
     assert.ok(art,'Original seasonal backdrop in Information dialog '+theme);
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(art[1],'base64')).digest('hex'),seasonalArt[theme],'Exact approved background artwork '+theme);
     assert.equal(menu.active,menu.mainActive,'Information tab uses actual main active button finish '+theme);
    }

   }
   if(menuWidth===393)await page.locator('#info').screenshot({path:path.join(out,'settings-'+theme+'.png'),animations:'disabled'});
   await page.locator('#da-info-tab-verification').click();
   const chips=await page.locator('#info .da-verify-legend .da-verify-chip').evaluateAll(es=>es.map(e=>getComputedStyle(e).color));
   assert.deepEqual(chips,['rgb(140, 235, 185)','rgb(201, 232, 255)','rgb(168, 217, 255)','rgb(255, 218, 136)','rgb(255, 202, 133)'],'Semantic verification colors in dialog '+theme);
   await page.locator('#closeInfo').click();
   finishPhase();
  }

  for(const width of [320,393,1024]){
   startPhase(theme+' / header / '+width+'px');
   await page.setViewportSize({width,height:852});
   const logo=await page.locator('.commandInsigniaImage img').evaluate(async img=>{
    await img.decode();const holder=img.parentElement,header=img.closest('header'),a=img.getBoundingClientRect(),b=holder.getBoundingClientRect(),h=header.getBoundingClientRect(),s=getComputedStyle(img),p=getComputedStyle(holder);
    return {data:img.src.split(',')[1],natural:[img.naturalWidth,img.naturalHeight],img:[a.x,a.y,a.width,a.height],holder:[b.x,b.y,b.width,b.height],header:[h.left,h.top,h.right,h.bottom],fit:s.objectFit,transform:s.transform,overflow:p.overflow,clip:s.clipPath,mask:s.maskImage,holderClip:p.clipPath,holderMask:p.maskImage,filter:s.filter,holderFilter:p.filter};
   });
   assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(logo.data,'base64')).digest('hex'),'28469c979ef274f2c608a604f21f5edbda07d46df7dc65bc590001dac2a583e6','Canonical logo asset '+theme);
   assert.deepEqual(logo.natural,[290,290]);assert.deepEqual(logo.holder.slice(2),[48,48]);assert.deepEqual(logo.img,logo.holder,'Logo must fit exactly in shared holder '+theme+' '+width);
   assert.equal(logo.fit,'contain');assert.equal(logo.transform,'none');assert.equal(logo.overflow,'visible');
   for(const key of ['clip','mask','holderClip','holderMask','filter','holderFilter'])assert.equal(logo[key],'none',theme+' logo '+key);
   assert.ok(logo.img[0]>=logo.header[0]&&logo.img[1]>=logo.header[1]&&logo.img[0]+logo.img[2]<=logo.header[2]&&logo.img[1]+logo.img[3]<=logo.header[3],'Header must contain complete logo '+theme+' '+width);
   if(width===393)await page.locator('.commandInsigniaImage').screenshot({path:path.join(out,'brand-'+theme+'.png'),animations:'disabled'});
   finishPhase();
    for(const tab of ['rebirth','fusion','droidex']){
     startPhase('['+(report.length+1)+'/'+(themes.length*9)+'] '+theme+' / '+tab+' / '+width+'px');
    await page.locator('#'+tab+'Tab').click();
    if(tab==='rebirth'){assert.equal(await page.locator('#rebirthSelect option').count(),50);await page.locator('.cycle[data-cycle="4"]').click();await page.locator('#rebirthSelect').selectOption('50');assert.ok(await page.locator('#nextBtn').isDisabled());assert.equal(await page.locator('#answer .card').count(),3);assert.ok((await page.locator('#answer').innerText()).includes('Kyber Yellow+'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'RB50 overflow '+theme+' '+width);await page.locator('#prevBtn').click();assert.equal(await page.locator('#rebirthSelect').inputValue(),'49');await page.locator('#rebirthSelect').selectOption('39');assert.equal(await page.locator('#answer .card').count(),3);assert.equal(await page.locator('#answer .status .da-verify-chip').count(),2);}
    if(tab==='fusion'){const actual=await page.locator('.fusionCard').evaluateAll(es=>es.map(e=>({name:e.querySelector('.fusionResult').textContent,rarity:e.querySelector('.rarity').textContent,ingredients:[...e.querySelectorAll('.ingredient')].map(n=>n.textContent)})));assert.deepEqual(actual,recipes);}
    if(tab==='fusion'){
     const incomes=await page.locator('.fusionCard .fusionIncome').evaluateAll(es=>es.map(e=>{const v=e.querySelector('.fusionIncomeValue'),l=e.querySelector('.fusionIncomeLabel'),r=e.getBoundingClientRect(),vr=v.getBoundingClientRect(),lr=l.getBoundingClientRect(),s=getComputedStyle(e),vs=getComputedStyle(v);return {value:Number(e.dataset.creditsPerSecond),status:e.dataset.incomeStatus,label:l.firstChild.textContent,chip:l.querySelector('.da-verify-chip')?.textContent,chipState:l.querySelector('.da-verify-chip')?.dataset.verifyState,chipSection:l.querySelector('.da-verify-chip')?.dataset.verifySection,text:v.textContent,size:parseFloat(vs.fontSize),weight:parseFloat(vs.fontWeight),foreground:vs.color,background:s.backgroundColor,visible:r.width>0&&r.height>0,fit:[vr,lr].every(b=>b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1),noClip:v.scrollWidth<=v.clientWidth+1&&v.scrollHeight<=v.clientHeight+1};}));
     assert.equal(incomes.length,recipes.length,'Income is present on all recipe cards');
     const luminance=rgb=>{const c=rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
     for(let i=0;i<incomes.length;i++){const a=incomes[i],x=data.fusionIncome[recipes[i].name];assert.equal(a.value,x.defaultCreditsPerSecond);assert.equal(a.status,x.status);assert.equal(a.label,'Default');assert.equal(a.chip,({'verified-ingame':'✓','verified-official':'◆','cross-validated':'≈','conflicting-community':'!','community-preview':'◷'}[x.status]));assert.equal(a.chipState,x.status);assert.equal(a.chipSection,'fusion');assert.equal(a.text,new Intl.NumberFormat('en-US',{maximumFractionDigits:20}).format(x.defaultCreditsPerSecond)+' credits/s');assert.ok(a.visible&&a.fit&&a.noClip&&a.size>=16&&a.weight>=800,'Readable income '+theme+' '+width+' '+recipes[i].name+' '+JSON.stringify(a));const light=luminance(a.foreground),dark=luminance(a.background);assert.ok((Math.max(light,dark)+.05)/(Math.min(light,dark)+.05)>=4.5,'Income contrast '+theme+' '+width);}
     const filter=page.locator('#da-fusion-rarity');
     assert.ok(await filter.isVisible(),'Shared Fusion filter visible '+theme);
     {
      const rarities=[...new Set(recipes.map(x=>x.rarity))];
      assert.deepEqual(await filter.locator('option').evaluateAll(es=>es.map(e=>e.value)),['All',...rarities]);
      for(const rarity of rarities){
       await filter.selectOption(rarity);
       assert.equal(await page.locator('.fusionCard:visible').count(),recipes.filter(r=>r.rarity===rarity).length);
       assert.deepEqual(await page.locator('.fusionCard:visible .fusionResult').allTextContents(),recipes.filter(r=>r.rarity===rarity).map(r=>r.name),'Filtering preserves recipe order');
       assert.deepEqual(await page.locator('.fusionGroup:visible h2').allTextContents(),[rarity]);
       assert.ok((await page.locator('.fusionCount').textContent()).includes(recipes.filter(r=>r.rarity===rarity).length+' of '+recipes.length+' recipes'));
       assert.equal(await page.locator('.fusionCount .da-verify-chip').count(),1);
      }
      await filter.selectOption('All');
      assert.equal(await page.locator('.fusionCard:visible').count(),recipes.length);
      assert.ok((await page.locator('.fusionCount').textContent()).includes(recipes.length+' known recipes'));
      const compact=await filter.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect(),s=getComputedStyle(el),panel=getComputedStyle(el.parentElement),label=getComputedStyle(el.parentElement.querySelector('label'));return {height:r.height,panelHeight:p.height,fit:r.left>=p.left&&r.right<=p.right,face:panel.backgroundImage,border:panel.borderTopColor,frame:panel.borderImageSource,control:s.backgroundImage,color:s.color,label:label.color,focus:s.outlineColor};});
      assert.ok(compact.fit&&compact.height===34&&compact.panelHeight<=(theme==='beskar'?68:64),'Compact filter fits '+theme+' '+width+' '+JSON.stringify(compact));
      assert.notEqual(compact.face,'none','Theme card finish '+theme);
      const expectedBorder={rainbow:'rgb(141, 137, 182)',default:'rgb(47, 82, 117)',gold:'rgb(185, 132, 57)',beskar:'rgb(225, 229, 233)',diamond:'rgb(89, 158, 209)','christmas-command':'rgb(139, 98, 54)','midnight-celebration':'rgb(141, 156, 172)','cupids-cantina':'rgb(162, 119, 53)'};
      if(expectedBorder[theme])assert.equal(compact.border,expectedBorder[theme]);else assert.equal(compact.border,await filter.evaluate(e=>{const probe=document.createElement('span');probe.style.color='var(--wp-line)';e.parentElement.append(probe);const color=getComputedStyle(probe).color;probe.remove();return color;}),'Paint palette border');
      if(theme==='beskar'){
       const treatment=await filter.evaluate(el=>{const p=el.parentElement,s=getComputedStyle(p),a=getComputedStyle(p,'::before'),b=getComputedStyle(p,'::after'),c=getComputedStyle(el);return {mask:s.maskImage,frame:s.borderImageSource,border:s.borderTopWidth,before:a.content,after:b.content,controlBorder:c.borderTopWidth,controlFace:c.backgroundImage};});
       assert.ok(treatment.mask==='none'&&treatment.frame==='none'&&treatment.before==='none'&&treatment.after==='none'&&parseFloat(treatment.border)>0&&parseFloat(treatment.controlBorder)>0&&treatment.controlFace!=='none','Beskar compact filter uses functional borders without decorative layers '+width);
      }
      if(theme==='gold'||theme==='diamond')assert.equal(compact.frame,await page.locator('#fusionView .fusionCard').first().evaluate(e=>getComputedStyle(e).borderImageSource),'Exact approved premium frame');
      if(['christmas-command','cupids-cantina','midnight-celebration'].includes(theme))assert.ok(compact.face.includes('gradient')||compact.face.includes('base64'));
     }
    }
    if(tab==='droidex'){await page.locator('#dxSearch').fill('');assert.equal(await page.locator('.dxCard').count(),data.roster.length);await page.locator('#dxSearch').fill('Mouse');const mouse=page.locator('.dxVariant[data-droid="Mouse"][data-variant="Gold"]');assert.ok(await mouse.isVisible());const before=await mouse.getAttribute('aria-pressed');await mouse.click();assert.notEqual(await mouse.getAttribute('aria-pressed'),before);await mouse.click();assert.equal(await mouse.getAttribute('aria-pressed'),before);}
    if(theme==='christmas-command'&&tab==='droidex'){
     const card=page.locator('#droidexView .dxTools');await card.scrollIntoViewIfNeeded();
     const scene=await card.evaluate(el=>{
      const h=el.querySelector('.da-dx-hearth'),controls=[el.querySelector('#dxSearch'),...el.querySelectorAll('.da-dx-filter-select'),el.querySelector('.dxMissing input')],snap=()=>[el,...controls].map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return [r.x,r.y,r.width,r.height,s.padding,s.borderRadius]});
      const sheet=document.getElementById('da-christmas-phase-2c-droidex'),css=sheet.textContent,marker=css.indexOf('/* Christmas full-card environmental placement'),s=getComputedStyle(el),r=el.getBoundingClientRect(),a=h.getBoundingClientRect(),after=snap(),art=s.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],pointer=getComputedStyle(h).pointerEvents,visible=controls.every(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=r.left&&b.right<=r.right&&n.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));});
      let before;try{sheet.textContent=css.slice(0,marker);before=snap();}finally{sheet.textContent=css;}
      return {after,before,restored:snap(),art,pointer,visible,inside:a.left>=r.left-1&&a.right<=r.right+1&&a.bottom<=r.bottom+1&&a.top>=r.top,edge:Math.abs(a.right-r.right)<3&&Math.abs(a.bottom-r.bottom)<3,ratio:h.querySelector('.da-dx-hearth-fire').offsetWidth/h.querySelector('.da-dx-hearth-fire').offsetHeight,coverAligned:(()=>{const f=h.querySelector('.da-dx-hearth-fire');return Math.abs(f.offsetWidth-Math.max(a.width,2*a.height))<2&&Math.abs(f.offsetHeight-Math.max(a.width/2,a.height))<2&&Math.abs(f.offsetLeft+f.offsetWidth-a.width)<2&&f.offsetTop===0&&s.backgroundSize.includes('cover');})(),sceneWidth:a.width,sceneHeight:a.height};
     });
     assert.deepEqual(scene.after,scene.before,'Christmas filter and live control geometry unchanged '+width);assert.deepEqual(scene.restored,scene.after,'Restore full exact source '+width);
     assert.ok(scene.art&&scene.inside&&scene.edge&&scene.visible&&scene.pointer==='none'&&Math.abs(scene.ratio-2)<.02&&scene.coverAligned,'Christmas scene and control alignment '+width+' '+JSON.stringify({...scene,art:undefined}));
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(scene.art,'base64')).digest('hex'),'79c4679befcad87af26fc6b6ffdf39f1b91aa34744a7394d476f62cb1dd21c9f');
    }
    if(['default','red','yellow','blue','worker-green','battle-orange','astromech-purple'].includes(theme)&&tab==='droidex'){
     const art=await page.locator('#droidexView .dxTools').evaluate(e=>{const a=getComputedStyle(e,'::after'),r=e.getBoundingClientRect(),col=e.querySelector('.da-dx-filter-row').getBoundingClientRect();return {content:a.content,border:a.borderTopColor,background:a.backgroundImage,bgColor:a.backgroundColor,pointer:a.pointerEvents,left:parseFloat(a.left),right:parseFloat(a.right),top:parseFloat(a.top),bottom:parseFloat(a.bottom),height:r.height,column:col.width};});
     assert.equal(art.content,'""','Reusable art field still exists');assert.equal(art.border,'rgba(0, 0, 0, 0)');assert.equal(art.background,'none');assert.equal(art.bgColor,'rgba(0, 0, 0, 0)');assert.equal(art.pointer,'none');assert.deepEqual([art.left,art.right,art.top,art.bottom],[192,10,56,10]);assert.ok(art.height>=195&&Math.abs(art.column-170)<1,'Preserve shared filter geometry');
    }
    const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:document.documentElement.scrollWidth>innerWidth+1?[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&!e.closest('[hidden],dialog:not([open])')).map(e=>{const r=e.getBoundingClientRect();return {element:e.tagName,id:e.id,classes:typeof e.className==='string'?e.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:e.scrollWidth,client:e.clientWidth};}).filter(r=>r.right>innerWidth+1||r.left< -1).slice(0,15):[]}));
    assert.ok(overflow.scroll<=overflow.width+1,'Horizontal overflow '+theme+' '+tab+' '+width+' '+JSON.stringify(overflow));
    if(theme==='beskar'&&tab==='fusion'){
     const bounds=await page.locator('#fusionView').evaluate(view=>{const outer=view.getBoundingClientRect();return [...view.querySelectorAll('.fusionIntro,.da-fusion-rarity-card,.fusionCard')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return {component:e.className,within:r.left>=outer.left-1&&r.right<=outer.right+1};});});
     assert.ok(bounds.every(b=>b.within),'Beskar cards fit actual Fusion view '+width+' '+JSON.stringify(bounds.filter(b=>!b.within)));
    }
    if(theme==='beskar'){
     // Every Beskar card uses the exact owner-approved forward-facing crest and independent perimeter.
     const crestSelectors={rebirth:['#rebirthView .hero','#rebirthView .req > .card'],fusion:['#fusionView .fusionIntro','#fusionView .fusionCard.da-standard-recipe'],droidex:['#droidexView .dxIntro','#droidexView .dxTools','#droidexView .dxCard']}[tab];
     for(const selector of crestSelectors){
      const layers=await page.locator(selector).evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e,'::after');return {images:[...s.backgroundImage.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]),size:s.backgroundSize,pointer:s.pointerEvents,ratio:parseFloat(s.width)/parseFloat(s.height),frame:getComputedStyle(e,'::before').backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],frameCount:[...getComputedStyle(e,'::before').backgroundImage.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].length,frameZ:Number(getComputedStyle(e,'::before').zIndex),crestZ:Number(s.zIndex)};}));
      assert.ok(layers.length>0,'Visible Beskar crest '+selector);
      const hashes=layers.map(x=>x.images.map(b=>require('node:crypto').createHash('sha256').update(Buffer.from(b,'base64')).digest('hex')));
      assert.ok(hashes.every(h=>h.length===1&&h[0]==='5a4c8ed465a0cc61503632200361b12ea4e8029e4aaf1b79224e11d37d78c91d'),'Exact approved forward-facing crest '+selector);
      assert.ok(layers.every(x=>x.pointer==='none'&&x.size.includes('contain')&&x.frameCount===1&&x.crestZ>x.frameZ&&Math.abs(x.ratio-1671/941)<.07&&require('node:crypto').createHash('sha256').update(Buffer.from(x.frame,'base64')).digest('hex')==='6434a28922cfea14044876264e48c90e08f5c9a9ecf30134a6bde07929707290'),'Non-interactive proportional emblem '+selector);
      // Verify the actual frame's alpha independently of the crest or any CSS mask.
      const frameAlpha=await page.evaluate(async b=>{
       const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();
       const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
       const ctx=cv.getContext('2d');ctx.drawImage(im,0,0);
       const rail=ctx.getImageData(795,56,184,42).data;let min=255;
       for(let i=3;i<rail.length;i+=4)min=Math.min(min,rail[i]);
       const center=ctx.getImageData(887,443,1,1).data[3],corner=ctx.getImageData(0,0,1,1).data[3];
       return {size:[cv.width,cv.height],min,center,corner};
      },layers[0].frame);
      assert.deepEqual(frameAlpha.size,[1774,887]);
      assert.ok(frameAlpha.min>=240&&frameAlpha.center===0&&frameAlpha.corner===0,'Solid repaired rail with transparent card interior '+selector+' '+JSON.stringify(frameAlpha));
      // Hide the crest while testing the rail: no overlay can conceal a bad frame.
      const sample=page.locator(selector).first();
      const original=await sample.evaluate(e=>{const old=e.getAttribute('style');e.style.setProperty('background','#ff00ff','important');return old;});
      const seamStyle=await page.addStyleTag({content:'html[data-da-theme="beskar"] .bk-seam-probe > *,html[data-da-theme="beskar"] .bk-seam-probe::after{visibility:hidden!important}'});
      let seamShot,box;
      try{
       await sample.evaluate(e=>e.classList.add('bk-seam-probe'));
       box=await sample.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {w:r.width,h:r.height,l:parseFloat(s.borderLeftWidth),r:parseFloat(s.borderRightWidth),t:parseFloat(s.borderTopWidth),b:parseFloat(s.borderBottomWidth)}});
       seamShot=await sample.screenshot({animations:'disabled'});
      }finally{
       await sample.evaluate((e,old)=>{e.classList.remove('bk-seam-probe');if(old===null)e.removeAttribute('style');else e.setAttribute('style',old);},original);
       await seamStyle.evaluate(e=>e.remove());
      }
      const seam=await page.evaluate(async ({png,box})=>{
       const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();
       const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
       const ctx=cv.getContext('2d');ctx.drawImage(im,0,0);
       const sx=cv.width/box.w,sy=cv.height/box.h,w=box.w-box.l-box.r,h=box.h-box.t-box.b;
       const x0=Math.ceil((box.l+w*.452)*sx),x1=Math.floor((box.l+w*.548)*sx);
       const y0=Math.ceil((box.t+h*.070)*sy),y1=Math.max(y0+1,Math.floor((box.t+h*.100)*sy));
       if(x1<=x0||y1>cv.height)return {leaks:0,samples:0};
       const pix=ctx.getImageData(x0,y0,x1-x0,y1-y0).data;let leaks=0;
       for(let i=0;i<pix.length;i+=4)if(pix[i]>220&&pix[i+1]<35&&pix[i+2]>220)leaks++;
       const isSentinel=(x,y)=>{const p=ctx.getImageData(Math.min(cv.width-1,Math.max(0,Math.floor(x*cv.width))),Math.min(cv.height-1,Math.max(0,Math.floor(y*cv.height))),1,1).data;return p[0]>220&&p[1]<35&&p[2]>220;};
       const outerLeaks=[[.02,.02],[.98,.02],[.02,.98],[.98,.98]].filter(([x,y])=>isSentinel(x,y)).length;
       return {leaks,samples:pix.length/4,outerLeaks,interior:isSentinel(.5,.5)};
      },{png:seamShot.toString('base64'),box});
      assert.ok(seam.samples>0&&seam.leaks===0,'Rendered frame rail has no cutout '+selector+' '+width+' '+JSON.stringify(seam));
      assert.ok(seam.outerLeaks===0&&seam.interior,'No rectangular background outside frame; interior stays opaque '+selector+' '+width+' '+JSON.stringify(seam));
     }
     if(tab==='rebirth'){
      const h=await page.locator('#rebirthView .hero').evaluate(e=>{const s=getComputedStyle(e);return {images:[...s.backgroundImage.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]),size:s.backgroundSize}});
      assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(h.images[0],'base64')).digest('hex'),'3fb71b1cd98bd99ab54f68fd9b81448eb86053003ecfbfcd36ec82d6238df0c7');
      assert.ok(h.images.length===1&&h.size.includes('cover'),'RBP uses independent frameless artwork');
     }
     if(tab==='droidex'){
      const hero=await page.locator('#droidexView .dxIntro').evaluate(async e=>{const hashable=s=>s.match(/base64,([A-Za-z0-9+/=]+)/)?.[1];const s=getComputedStyle(e),before=getComputedStyle(e,'::before'),after=getComputedStyle(e,'::after'),r=e.getBoundingClientRect(),chip=e.querySelector('.dxSummary .da-verify-chip');const img=new Image();img.src='data:image/png;base64,'+hashable(s.backgroundImage);await img.decode();return {art:hashable(s.backgroundImage),frame:hashable(before.backgroundImage),crest:hashable(after.backgroundImage),decoded:img.naturalWidth>0&&img.naturalHeight>0,within:[...e.querySelectorAll('.dxKicker,.dxTitle,.dxSummary,.dxSummary .da-verify-chip')].every(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1}),crestWidth:parseFloat(after.width),crestHeight:parseFloat(after.height),framePointer:before.pointerEvents,crestPointer:after.pointerEvents,chipState:chip?.dataset.verifyState};});
      const digest=b=>require('node:crypto').createHash('sha256').update(Buffer.from(b,'base64')).digest('hex');
      // Inspect every roster card, but return only one copy of each common image.
      const previousSearch=await page.locator('#dxSearch').inputValue();
      await page.locator('#dxSearch').fill('');
      const cards=await page.locator('#droidexView .dxCard').evaluateAll(es=>{
       const image=s=>s.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],first=es[0],face=image(getComputedStyle(first).backgroundImage),frame=image(getComputedStyle(first,'::before').backgroundImage),crest=image(getComputedStyle(first,'::after').backgroundImage);
       const results=es.map(e=>{const s=getComputedStyle(e),a=getComputedStyle(e,'::before'),b=getComputedStyle(e,'::after'),r=e.getBoundingClientRect(),head=e.querySelector('.dxCardHead').getBoundingClientRect(),crestH=parseFloat(b.height);
        const controls=[...e.querySelectorAll('.dxVariant,.dxBulkBtn,.dxKyberToggle')].filter(n=>n.getClientRects().length);
        return {name:e.querySelector('.dxName').textContent,art:image(s.backgroundImage)===face&&image(a.backgroundImage)===frame&&image(b.backgroundImage)===crest,ratio:parseFloat(b.width)/crestH,pointer:a.pointerEvents==='none'&&b.pointerEvents==='none',clear:head.top-r.top>=crestH-1,fit:r.left>=-1&&r.right<=innerWidth+1&&controls.every(n=>{const v=n.getBoundingClientRect();return v.left>=r.left-1&&v.right<=r.right+1&&v.top>=r.top-1&&v.bottom<=r.bottom+1;})};
       });return {face,frame,crest,results};
      });
      assert.equal(cards.results.length,data.roster.length);
      assert.equal(digest(cards.face),'ca96053bc49529fee338d083dbf5bf917011aa2eb2334da4014d9b67ee77c528');assert.equal(digest(cards.frame),'6434a28922cfea14044876264e48c90e08f5c9a9ecf30134a6bde07929707290');assert.equal(digest(cards.crest),'5a4c8ed465a0cc61503632200361b12ea4e8029e4aaf1b79224e11d37d78c91d');
      assert.ok(cards.results.every(x=>x.art&&x.pointer&&x.clear&&x.fit&&Math.abs(x.ratio-1671/941)<.05),'Beskar roster card layers/crest/controls '+width+' '+JSON.stringify(cards.results.filter(x=>!x.art||!x.pointer||!x.clear||!x.fit||Math.abs(x.ratio-1671/941)>=.05)));
      await page.locator('#dxSearch').fill(previousSearch);

      const searchCard=await page.locator('#droidexView .dxTools').evaluate(async e=>{const b=s=>s.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],s=getComputedStyle(e),frame=getComputedStyle(e,'::before'),crest=getComputedStyle(e,'::after'),r=e.getBoundingClientRect(),img=new Image(),marks=new Image(),layers=[...s.backgroundImage.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]);img.src='data:image/webp;base64,'+layers[1];marks.src='data:image/webp;base64,'+layers[0];await Promise.all([img.decode(),marks.decode()]);const canvas=document.createElement('canvas');canvas.width=marks.naturalWidth;canvas.height=marks.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(marks,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let left=0,right=0,outside=0;for(let i=3;i<pixels.length;i+=4){if(!pixels[i])continue;const k=(i-3)/4,x=k%canvas.width,y=Math.floor(k/canvas.width);if(x>=917&&x<=1050&&y>=51&&y<=169)left++;else if(x>=1522&&x<=1680&&y>=43&&y<=167)right++;else outside++;}return {art:layers[1],overlay:layers[0],overlaySize:[marks.naturalWidth,marks.naturalHeight],left,right,outside,registration:(()=>{const background=s.backgroundImage;const images=background.match(/url\("?data:[^)]*\)/g)||[];const all=[];let depth=0,start=0;for(let i=0;i<background.length;i++){const c=background[i];if(c==='(')depth++;else if(c===')')depth--;else if(c===','&&depth===0){all.push(background.slice(start,i).trim());start=i+1;}}all.push(background.slice(start).trim());const indices=all.map((v,i)=>v.includes('base64,')?i:-1).filter(i=>i>=0);const vals=k=>s[k].split(',').map(v=>v.trim());const fields=['backgroundSize','backgroundPosition','backgroundOrigin','backgroundClip','backgroundRepeat'];return {imageCount:images.length,indices,values:Object.fromEntries(fields.map(k=>[k,indices.map(i=>{const v=vals(k);return v[i%v.length]})]))};})(),frame:b(frame.backgroundImage),crest:b(crest.backgroundImage),size:[img.naturalWidth,img.naturalHeight],fit:s.backgroundSize,position:s.backgroundPosition,framePointer:frame.pointerEvents,crestPointer:crest.pointerEvents,crestRatio:parseFloat(crest.width)/parseFloat(crest.height),controls:[...e.querySelectorAll('#dxSearch,.da-dx-filter-select,#dxMissingOnly')].map(n=>{const v=n.getBoundingClientRect();return v.width>0&&v.height>0&&v.left>=r.left-1&&v.right<=r.right+1&&v.top>=r.top-1&&v.bottom<=r.bottom+1;})};});
      assert.equal(digest(searchCard.art),'ff42f556a6f2e3d51e71a6c87762d3061859d55f614cd631d651097813422c42');assert.equal(digest(searchCard.overlay),'274cb31f22782962aabfcf75acc252cbfd369a7ab6cefdbf06ebc900f89f2479');assert.deepEqual(searchCard.overlaySize,[1774,887]);assert.ok(searchCard.left>0&&searchCard.right>0&&searchCard.outside===0,'Pennant overlay restricted to two emblems');assert.equal(searchCard.registration.imageCount,2);assert.deepEqual(searchCard.registration.indices,[1,2]);for(const [property,expected] of Object.entries({backgroundSize:'cover',backgroundPosition:'100% 100%',backgroundOrigin:'border-box',backgroundClip:'border-box',backgroundRepeat:'no-repeat'})){assert.deepEqual(searchCard.registration.values[property],[expected,expected],'Pennant overlay and scene registration '+property+' '+width+' '+JSON.stringify(searchCard.registration));}assert.deepEqual(searchCard.size,[1774,887]);assert.equal(digest(searchCard.frame),'6434a28922cfea14044876264e48c90e08f5c9a9ecf30134a6bde07929707290');assert.equal(digest(searchCard.crest),'5a4c8ed465a0cc61503632200361b12ea4e8029e4aaf1b79224e11d37d78c91d');assert.ok(searchCard.fit.includes('cover')&&searchCard.position.includes('100% 100%'));assert.equal(searchCard.framePointer,'none');assert.equal(searchCard.crestPointer,'none');assert.ok(Math.abs(searchCard.crestRatio-1671/941)<.05);assert.equal(searchCard.controls.length,5);assert.ok(searchCard.controls.every(Boolean),'All search/filter controls fit '+width);
      assert.equal(digest(hero.art),'07eccade7144dd0e4231227e66458a6495eaeaa767aa431c03330443be99767b');assert.equal(digest(hero.frame),'6434a28922cfea14044876264e48c90e08f5c9a9ecf30134a6bde07929707290');assert.equal(digest(hero.crest),'5a4c8ed465a0cc61503632200361b12ea4e8029e4aaf1b79224e11d37d78c91d');assert.ok(hero.decoded&&hero.within,'Droidex hero text and chip fit '+width);assert.ok(Math.abs(hero.crestWidth/hero.crestHeight-1671/941)<.05,'Crest proportions');assert.equal(hero.framePointer,'none');assert.equal(hero.crestPointer,'none');assert.equal(hero.chipState,'community-preview');
     }
     const cape=await page.evaluate(async()=>{
      const root=document.documentElement,s=getComputedStyle(root,'::before'),top=getComputedStyle(root,'::after'),m=s.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/);
      if(!m)throw Error('Missing approved Beskar cape');
      const img=new Image();img.src='data:image/webp;base64,'+m[1];await img.decode();
      const body=getComputedStyle(document.body);
      return {data:m[1],natural:[img.naturalWidth,img.naturalHeight],position:s.position,pointer:s.pointerEvents,body:body.backgroundColor,bodyArt:body.backgroundImage,topArt:top.backgroundImage,topSize:top.backgroundSize,topMask:top.maskImage,narrow:matchMedia('(max-aspect-ratio:4/3)').matches};
     });
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(cape.data,'base64')).digest('hex'),'728c1e800cd7af182f330f5f060cb21a401bb747d37ec6631724b43472d267f5','Exact approved Beskar asset across tabs');
     assert.deepEqual(cape.natural,[1672,941]);assert.equal(cape.position,'fixed');assert.equal(cape.pointer,'none');assert.equal(cape.body,'rgba(0, 0, 0, 0)');assert.equal(cape.bodyArt,'none');
     if(cape.narrow){assert.ok(cape.topArt.includes('data:image/webp;base64,'));assert.equal(cape.topSize,'100% auto');assert.ok(cape.topMask.includes('linear-gradient'));}
     const chrome=await page.evaluate(()=>{
       const root=document.documentElement,sel=['.commandHeader','.tabs','.tabs .tabBtn.active','.commandHeader #infoBtn'],snap=()=>sel.map(q=>{const el=document.querySelector(q),s=getComputedStyle(el),r=el.getBoundingClientRect();return {w:r.width,h:r.height,padding:s.padding,radius:s.borderRadius,background:s.backgroundImage}});
       const active=snap();root.setAttribute('data-da-theme','default');const baseline=snap();root.setAttribute('data-da-theme','beskar');
       return {active,baseline};
     });
     const {active,baseline}=chrome;
     for(let i=0;i<active.length;i++){const {background,...geometry}=active[i],{background:base,...expectedGeometry}=baseline[i];assert.deepEqual(geometry,expectedGeometry,'Beskar preserves shared chrome geometry');assert.notEqual(background,base,'Beskar shared chrome differs from Default');}
     for(const i of [0,2]){const m=active[i].background.match(/base64,([A-Za-z0-9+/=]+)/);assert.ok(m,'Layered Beskar artwork on header and active tab');assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(m[1],'base64')).digest('hex'),'ca96053bc49529fee338d083dbf5bf917011aa2eb2334da4014d9b67ee77c528');}

    }
    if(Object.hasOwn(paintPalettes,theme)){
     const comparison=await page.evaluate(({tab,theme})=>{
       const root=document.documentElement,style=n=>getComputedStyle(n),selectors=['.commandHeader','.tabs','#'+tab+'Tab',...(tab==='rebirth'?['#rebirthView .hero','#rebirthView .card','#rebirthSelect','#cycleButtons .cycle.active']:tab==='fusion'?['#fusionView .fusionIntro','#fusionView .fusionCard','#fusionView .ingredient']:['#droidexView .dxIntro','#droidexView .dxTools','#droidexView .dxCard','#dxSearch'])];
       const snapshot=()=>selectors.map(sel=>{const el=document.querySelector(sel),s=style(el),r=el.getBoundingClientRect();return {selector:sel,w:r.width,h:r.height,font:s.fontSize,padding:s.padding,radius:s.borderRadius,background:s.backgroundImage,color:s.color,animation:s.animationName}});
       const protectedSelectors=['.sellPlate','.sellLabel','.rarity','.da-verify-chip','.dxVariant:not(.filled)','.dxVariant.filled','.dxBulkBtn.complete'];
       const semantic=()=>protectedSelectors.map(sel=>[...document.querySelectorAll(sel)].slice(0,4).map(n=>{const s=style(n);return [s.color,s.backgroundColor,s.backgroundImage,s.borderColor]}));
       const paint=style(root).getPropertyValue('--wp-paint').trim(),isPaint=root.hasAttribute('data-da-paint'),red=snapshot(),redSemantic=semantic();
       root.removeAttribute('data-da-paint');root.setAttribute('data-da-theme','default');const base=snapshot(),baseSemantic=semantic();root.setAttribute('data-da-theme',theme);root.setAttribute('data-da-paint','');
       return {paint,isPaint,red,base,redSemantic,baseSemantic};
     },{tab,theme});
     assert.equal(comparison.paint.toUpperCase(),paintPalettes[theme]);assert.ok(comparison.isPaint);
     for(const [i,red] of comparison.red.entries()){const base=comparison.base[i];for(const key of ['w','h','font','padding','radius'])assert.equal(red[key],base[key],'Default geometry '+red.selector+' '+key);assert.equal(red.animation,'none','Static workshop chrome '+red.selector);}
     assert.deepEqual(comparison.redSemantic,comparison.baseSemantic,'Preserve semantic materials and colors '+tab);
     assert.ok(comparison.red[0].background.includes('data:image/svg+xml'),'Paint chip texture missing');
     assert.notEqual(comparison.red[2].background,comparison.base[2].background,'Workshop Paint active tab not recolored: '+theme);
    }
    // Cross-theme inventory: actual computed control surfaces, geometry, and scope isolation.
    if(tab==='rebirth'||tab==='fusion'){
     const controls=tab==='rebirth'?['#rebirthSelect','#prevBtn','#nextBtn']:['.da-fusion-rarity-card','#da-fusion-rarity'];
     const audit=await page.evaluate(({controls,theme})=>{
      const fields=['backgroundImage','backgroundSize','backgroundPosition','borderTopColor','borderTopWidth','borderRadius','boxShadow','color','opacity','padding','fontSize','animationName'];
      const snapshot=()=>controls.map(q=>{const e=document.querySelector(q),s=getComputedStyle(e),r=e.getBoundingClientRect();return {q,style:Object.fromEntries(fields.map(k=>[k,s[k]])),size:[r.width,r.height],visible:r.width>0&&r.height>0,fit:r.left>=-1&&r.right<=innerWidth+1};});
      const selectors=['da-rainbow-material','da-cupids-cantina-background'];
      const originals=selectors.map(id=>{const node=document.getElementById(id),css=node.textContent,marker=css.indexOf('/* Control completeness correction');if(marker<0)throw Error('Missing correction boundary '+id);return {id,node,css,baseline:css.slice(0,marker),count:node.sheet.cssRules.length};});
      const after=snapshot(),removed=[];
      // Preserve original CSS source exactly: CSSOM serialization of a var()
      // shorthand plus layered longhands can change the restored background.
      let before;try{for(const x of originals){x.node.textContent=x.baseline;for(let n=x.node.sheet.cssRules.length;n<x.count;n++)removed.push(x.id);}before=snapshot();}
      finally{for(const x of originals)x.node.textContent=x.css;}
      const restored=snapshot();
      return {after,before,restored,removed};
     },{controls,theme});
     assert.deepEqual(audit.restored,audit.after,'Exact stylesheet restoration must preserve computed styles and geometry '+theme+' '+tab+' '+width);
     assert.equal(audit.removed.filter(x=>x==='da-rainbow-material').length,2,'Both Rainbow correction rules isolated');
     assert.equal(audit.removed.filter(x=>x==='da-cupids-cantina-background').length,3,'All Cupid correction rules isolated');
     for(const [i,n] of audit.after.entries()){
      const old=audit.before[i],target=(theme==='rainbow'&&(n.q==='#rebirthSelect'||tab==='fusion'))||(theme==='cupids-cantina'&&tab==='rebirth'&&n.q!=='#rebirthSelect');
      assert.ok(n.visible&&n.fit,'Visible control '+theme+' '+width+' '+n.q);
      assert.deepEqual(n.size,old.size,'Unchanged control dimensions '+theme+' '+n.q);
      for(const k of ['borderRadius','borderTopWidth','padding','fontSize','opacity'])assert.equal(n.style[k],old.style[k],'Preserve '+k+' '+theme+' '+n.q);
      if(!target)assert.deepEqual(n.style,old.style,'No unintended computed style change '+theme+' '+n.q);
      else assert.notEqual(n.style.backgroundImage+' '+n.style.backgroundSize,old.style.backgroundImage+' '+old.style.backgroundSize,'Correction is effective '+theme+' '+n.q);
      if(theme==='rainbow'&&target){assert.ok(n.style.backgroundSize.startsWith('calc(100% - 6px) calc(100% - 6px)'),'3px inward rim '+n.q);assert.ok(n.style.backgroundSize.endsWith('200% 100%'));assert.equal(n.style.animationName,'none');}
      controlAudit.push({theme,width,tab,selector:n.q,corrected:target,backgroundSize:n.style.backgroundSize,border:n.style.borderTopColor,color:n.style.color,backgroundHash:require('node:crypto').createHash('sha256').update(n.style.backgroundImage).digest('hex')});
     }
     if(theme==='cupids-cantina'&&tab==='rebirth'){
      const active=await page.locator('#cycleButtons .cycle.active').evaluate(e=>{const s=getComputedStyle(e);return [s.backgroundImage,s.borderTopColor,s.color,s.boxShadow]});
      for(const n of audit.after.slice(1))assert.deepEqual([n.style.backgroundImage,n.style.borderTopColor,n.style.color,n.style.boxShadow],active,'Exact approved burgundy/gold finish '+n.q);
      await page.locator('#rebirthSelect').selectOption('1');assert.ok(await page.locator('#prevBtn').isDisabled());assert.equal(await page.locator('#prevBtn').evaluate(e=>getComputedStyle(e).opacity),'0.35');
      await page.locator('#nextBtn').click();assert.equal(await page.locator('#rebirthSelect').inputValue(),'2');await page.locator('#prevBtn').click();assert.equal(await page.locator('#rebirthSelect').inputValue(),'1');await page.locator('#rebirthSelect').selectOption('39');
     }
     if(theme==='rainbow'){
      const targets=tab==='rebirth'?['#rebirthSelect']:controls;
      for(const q of targets){
       const control=page.locator(q),reference=page.locator(tab==='rebirth'?'#rebirthView .card':'#fusionView .fusionCard').first();
       const rim=await reference.evaluate(e=>getComputedStyle(e).backgroundSize);
       assert.equal(await control.evaluate(e=>getComputedStyle(e).backgroundSize),rim,'Match existing rim thickness and layers '+q);
       if(width===393){
        const painted=await control.screenshot({animations:'disabled'});
        await control.evaluate(e=>{e.style.setProperty('background-size','100% 100%,100% 100%,100% 100%,200% 100%','important')});
        const covered=await control.screenshot({animations:'disabled'});
        await control.evaluate(e=>e.style.removeProperty('background-size'));
        assert.ok(!painted.equals(covered),'Exposed moving rim paints visible pixels '+q);
       }
      }
     }
    }
    if(theme==='rainbow'){
     const selectors={rebirth:['.commandHeader','#rebirthView .hero','#rebirthView .card','#rebirthTab','#rebirthSelect'],fusion:['.commandHeader','#fusionView .fusionIntro','#fusionView .fusionCard','#fusionView .da-fusion-rarity-card','#da-fusion-rarity','#fusionTab'],droidex:['.commandHeader','#droidexView .dxIntro','#droidexView .dxTools','#droidexView .dxCard','#droidexTab']}[tab];
     const capture=()=>page.evaluate(selectors=>{const root=document.documentElement,s=getComputedStyle(root);return {phase:s.getPropertyValue('--da-rainbow-phase').trim(),animation:s.animationName,duration:s.animationDuration,gradient:s.getPropertyValue('--rainbow-spectrum'),body:getComputedStyle(document.body).backgroundPosition,nodes:selectors.map(q=>{const c=getComputedStyle(document.querySelector(q));return {q,phase:c.getPropertyValue('--da-rainbow-phase').trim(),position:c.backgroundPosition,animation:c.animationName}})}},selectors);
     const heroSelector={rebirth:'#rebirthView .hero',fusion:'#fusionView .fusionIntro',droidex:'#droidexView .dxIntro'}[tab];
     const heroHash={rebirth:'391884bcfe0b8886cdd97c7f17a8b16fd4a67fe884e0df38056b4f60cb902feb',fusion:'d19198b5b4588a2a072cd6f9a09d8921b141f9d1d51416bc2ae3e82ca398d202',droidex:'7ab214e04e75d452cc681e552c1060c6d542d5b6a7072144d1b9fc7beb0e7e4a'}[tab];
     const hero=page.locator(heroSelector),art=hero.locator('.da-rainbow-hero-art'),image=art.locator('img'),overlay=art.locator('.da-rainbow-hero-spectrum');
     const heroArt=await image.evaluate(async img=>{await img.decode();const holder=img.parentElement,card=holder.parentElement,hs=getComputedStyle(holder),s=getComputedStyle(img),r=img.getBoundingClientRect(),c=card.getBoundingClientRect(),os=getComputedStyle(holder.querySelector('.da-rainbow-hero-spectrum'));return {bytes:img.src.split(',')[1],natural:[img.naturalWidth,img.naturalHeight],shown:hs.display!=='none'&&s.display!=='none'&&s.opacity==='1'&&r.width>0&&r.height>0,inside:r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1,blend:os.mixBlendMode,fit:s.objectFit,phase:os.getPropertyValue('--da-rainbow-phase').trim(),pointer:hs.pointerEvents};});
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(heroArt.bytes,'base64')).digest('hex'),heroHash,'Exact approved mechanical Hero image');
     assert.ok(heroArt.shown&&heroArt.inside&&heroArt.natural.every(n=>n>0),'Decoded artwork has a visible nonzero in-card region '+tab+' '+width);
     assert.equal(heroArt.fit,'cover');assert.equal(heroArt.blend,'color');assert.equal(heroArt.phase,'25%');assert.equal(heroArt.pointer,'none');
     const frame=()=>hero.evaluate(e=>{const s=getComputedStyle(e,'::after');return {content:s.content,display:s.display,padding:s.padding,position:s.backgroundPosition,mask:s.maskComposite,phase:s.getPropertyValue('--da-rainbow-phase').trim(),pointer:s.pointerEvents,z:s.zIndex,animation:s.animationName};});
     const stillFrame=await frame();assert.equal(stillFrame.display,'block');assert.equal(stillFrame.padding,'3px');assert.ok(stillFrame.mask.split(',').every(mode=>mode.trim()==='exclude'),'Frame masks subtract the center');assert.equal(stillFrame.phase,'25%');assert.equal(stillFrame.pointer,'none');assert.equal(stillFrame.z,'2');assert.equal(stillFrame.animation,'none');
     if(width===393){
      const withFrame=await hero.screenshot({animations:'disabled'});
      await hero.evaluate(e=>{e.dataset.testFrame='off';const style=document.createElement('style');style.id='test-rainbow-frame';style.textContent='html[data-da-theme="rainbow"] [data-test-frame="off"]::after{visibility:hidden!important}';document.head.append(style);});
      const withoutFrame=await hero.screenshot({animations:'disabled'});
      await hero.evaluate(e=>{delete e.dataset.testFrame;document.getElementById('test-rainbow-frame').remove();});
      assert.ok(!withFrame.equals(withoutFrame),'Rainbow border changes rendered pixels '+tab);
      const withArt=await hero.screenshot({animations:'disabled'});
      await art.evaluate(e=>e.style.setProperty('visibility','hidden','important'));
      const withoutArt=await hero.screenshot({animations:'disabled'});
      await art.evaluate(e=>e.style.removeProperty('visibility'));
      assert.ok(!withArt.equals(withoutArt),'Artwork must change actual rendered pixels '+tab);
     }
     let recipeMotion=null;
     if(tab==='fusion'){
      const medallions=page.locator('#fusionView .da-standard-recipe .da-recipe-art');
      assert.equal(await medallions.count(),recipes.length);
      const allArt=await medallions.evaluateAll(async es=>Promise.all(es.map(async e=>{
       const a=getComputedStyle(e,'::before'),b=getComputedStyle(e,'::after'),rect=e.getBoundingClientRect();
       const match=a.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/);if(!match)throw Error('Missing approved medallion');
       const img=new Image();img.src='data:image/webp;base64,'+match[1];await img.decode();
       return {bytes:match[1],natural:[img.naturalWidth,img.naturalHeight],visible:a.display==='block'&&a.opacity==='1'&&rect.width>0&&rect.height>0,mask:b.maskImage,phase:b.getPropertyValue('--da-rainbow-phase').trim(),animation:b.animationName,blend:b.mixBlendMode};
      })));
      for(const art of allArt){assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(art.bytes,'base64')).digest('hex'),'46f4195d836fcb5784f153fd3aef095122265436a6274d716faf8eaf8ef482c3');assert.deepEqual(art.natural,[320,320]);assert.ok(art.visible);assert.ok(art.mask.includes(art.bytes));assert.equal(art.phase,'25%');assert.equal(art.animation,'none');assert.equal(art.blend,'color');}
      recipeMotion=()=>medallions.first().evaluate(e=>getComputedStyle(e,'::after').backgroundPosition);
      if(width===393){
       const slot=medallions.first(),withMedallion=await slot.screenshot({animations:'disabled'});
       await slot.evaluate(e=>{e.dataset.testMedallion='off';const s=document.createElement('style');s.id='test-medallion';s.textContent='[data-test-medallion="off"]::before,[data-test-medallion="off"]::after{visibility:hidden!important}';document.head.append(s);});
       const withoutMedallion=await slot.screenshot({animations:'disabled'});
       await slot.evaluate(e=>{delete e.dataset.testMedallion;document.getElementById('test-medallion').remove();});
       assert.ok(!withMedallion.equals(withoutMedallion),'Approved glass artwork visibly paints pixels');
      }
     }
     let filterMotion=null;
     if(tab==='droidex'){
      const filter=page.locator('#droidexView .dxTools');
      const layers=await filter.evaluate(async e=>{
       const a=getComputedStyle(e,'::before'),b=getComputedStyle(e,'::after');
       const decode=async value=>{const url=value.match(/url\("?(data:[^")]+)"?\)/)?.[1];if(!url)throw Error('Missing filter artwork or mask');const img=new Image();img.src=url;await img.decode();return [img.naturalWidth,img.naturalHeight];};
       return {art:await decode(a.backgroundImage),mask:await decode(b.maskImage),artBytes:a.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],maskBytes:b.maskImage.match(/base64,([A-Za-z0-9+/=]+)/)?.[1],fit:a.backgroundSize,maskFit:b.maskSize,insets:[a.top,a.right,a.bottom,a.left,b.top,b.right,b.bottom,b.left],pointer:[a.pointerEvents,b.pointerEvents],shown:a.display==='block'&&b.display==='block',phase:b.getPropertyValue('--da-rainbow-phase').trim(),animation:b.animationName,blend:b.mixBlendMode};
      });
      assert.deepEqual(layers.art,[1200,600]);assert.deepEqual(layers.art,layers.mask,'Full filter artwork and mask align');
      for(const [bytes,hash] of [[layers.artBytes,'7112997fca73fa371c90c4743a8f0213ce67a02556ea551f2b2dbdddc41ce399'],[layers.maskBytes,'7718a724c64aa64c1c33e61be2aa97db5cd1dbf3a1d9c21a84c84dde4f65e6c9']]){assert.ok(bytes,'Exact uploaded Rainbow filter asset');assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(bytes,'base64')).digest('hex'),hash);}assert.equal(layers.fit,'cover');assert.equal(layers.maskFit,'cover');
      assert.ok(layers.insets.every(v=>v==='3px')&&layers.shown,'Full-card art and mask cover the card interior');
      assert.deepEqual(layers.pointer,['none','none']);assert.equal(layers.phase,'25%');assert.equal(layers.animation,'none');assert.equal(layers.blend,'color');
      filterMotion=()=>filter.evaluate(e=>getComputedStyle(e,'::after').backgroundPosition);
      if(width===393){
       const painted=await filter.screenshot({animations:'disabled'});
       await filter.evaluate(e=>{e.dataset.testFilterArt='off';const s=document.createElement('style');s.id='test-filter-art';s.textContent='[data-test-filter-art="off"]::before,[data-test-filter-art="off"]::after{visibility:hidden!important}';document.head.append(s);});
       const blank=await filter.screenshot({animations:'disabled'});
       await filter.evaluate(e=>{delete e.dataset.testFilterArt;document.getElementById('test-filter-art').remove();});
       assert.ok(!painted.equals(blank),'Full-card filter artwork must paint visible pixels');
      }
     }
     const still=await capture();assert.equal(still.phase,'25%');assert.equal(still.animation,'none');assert.ok(still.gradient.includes('#953eff')&&still.gradient.includes('#ff2977'));
     await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(120);const moving=await capture(),frameMoving=await frame(),medallionMoving=recipeMotion?await recipeMotion():null,filterMoving=filterMotion?await filterMotion():null,artMoving=await overlay.evaluate(e=>getComputedStyle(e).backgroundPosition),imageMoving=await image.boundingBox();await page.waitForTimeout(180);const later=await capture(),frameLater=await frame(),medallionLater=recipeMotion?await recipeMotion():null,filterLater=filterMotion?await filterMotion():null,artLater=await overlay.evaluate(e=>getComputedStyle(e).backgroundPosition),imageLater=await image.boundingBox();
     assert.equal(moving.animation,'da-rainbow-master');assert.equal(moving.duration,'12s');assert.notEqual(moving.phase,later.phase);
     assert.ok(later.nodes.every(n=>n.phase===later.phase&&n.animation!=='daRainbowFlow'&&n.animation!=='da-rainbow-master'),'Shared phase only');
     assert.ok(later.nodes.every((n,i)=>n.position!==moving.nodes[i].position),'Every surface actually pans');assert.notEqual(later.body,moving.body);
     if(filterMotion)assert.notEqual(filterMoving,filterLater,'Filter lava and tubes use global clock');if(recipeMotion)assert.notEqual(medallionMoving,medallionLater,'Recipe glass moves with global clock');assert.notEqual(frameMoving.position,frameLater.position,'Hero rim pans with global clock');assert.equal(frameLater.animation,'none');assert.notEqual(artMoving,artLater,'Hero overlay pans with global clock');assert.deepEqual(imageMoving,imageLater,'Original artwork remains stationary');
     await page.emulateMedia({reducedMotion:'reduce'});assert.equal((await capture()).phase,'25%');
    }
    if(theme==='diamond'){
     const selector={rebirth:'#rebirthView .hero',fusion:'#fusionView .fusionIntro',droidex:'#droidexView .dxIntro'}[tab];
     const material=await page.locator(selector).evaluate(el=>{const root=document.documentElement,s=getComputedStyle(el),r=el.getBoundingClientRect(),geometry=[r.width,r.height,s.padding,s.borderRadius],art=s.getPropertyValue('--diamond-art'),texture=root.style.getPropertyValue('--da-diamond-facet-texture'),blend=s.backgroundBlendMode,frame=s.borderImageSource,animation=s.animationName;root.dataset.daTheme='gold';const b=el.getBoundingClientRect(),bs=getComputedStyle(el),baseline=[b.width,b.height,bs.padding,bs.borderRadius],goldArt=bs.getPropertyValue('--gold-art');root.dataset.daTheme='diamond';return {geometry,baseline,art,goldArt,texture,blend,frame,animation};});
     assert.deepEqual(material.geometry,material.baseline,'Diamond preserves Gold Hero geometry '+tab);
     assert.equal(material.art,material.goldArt,'Diamond reuses approved mechanical subject '+tab);
     assert.ok(material.texture.includes('data:image/png;base64,'),'Shared exact procedural Diamond material');
     assert.ok(material.blend.includes('color')&&material.blend.includes('soft-light'),'Refractive hero material');
     assert.ok(material.frame.includes('data:image/svg+xml'),'Diamond frame');
     const crystal=await page.evaluate(tab=>{
      const selectors={rebirth:'#rebirthView .hero,#rebirthView .card',fusion:'#fusionView .fusionIntro,#fusionView .fusionCard.da-standard-recipe',droidex:'#droidexView .dxIntro,#droidexView .dxTools,#droidexView .dxCard'};
      const root=document.documentElement,nodes=[...document.querySelectorAll(selectors[tab])],snapshot=()=>nodes.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {source:s.borderImageSource,slice:s.borderImageSlice,width:s.borderImageWidth,repeat:s.borderImageRepeat,outset:s.borderImageOutset,geometry:[r.width,r.height,s.padding,s.borderRadius]}});
      const diamond=snapshot();root.dataset.daTheme='gold';const gold=snapshot();root.dataset.daTheme='diamond';return {diamond,gold};
     },tab);
     assert.ok(crystal.diamond.length>=2,'Crystal border coverage '+tab);
     for(const [i,c] of crystal.diamond.entries()){
      assert.equal(c.source,material.frame,'Identical Diamond frame on every card');
      assert.ok(c.source.includes('crystalCorner')&&c.source.includes('crystalRail')&&!c.source.includes('%3Ccircle'),'Cut crystal planes, not bolts');
      assert.equal(c.slice,'24');assert.equal(c.width,'18px');assert.equal(c.repeat,'round');assert.equal(c.outset,'0');
      assert.deepEqual(c.geometry,crystal.gold[i].geometry,'Preserve Gold card geometry '+tab+' '+i);
      assert.notEqual(c.source,crystal.gold[i].source,'Gold frame unaffected');
     }
     assert.equal(material.animation,'none','Diamond reduced motion');
     assert.equal(await page.locator('html').getAttribute('data-da-paint'),null);
     if(tab==='droidex'){
      const filter=await page.locator('#droidexView .dxTools').evaluate(e=>({art:getComputedStyle(e,'::after').backgroundImage,fit:getComputedStyle(e,'::after').backgroundSize,pointer:getComputedStyle(e,'::after').pointerEvents,blend:getComputedStyle(e,'::after').mixBlendMode,frame:getComputedStyle(e).borderImageSource}));
      const emblem=filter.art.match(/base64,([A-Za-z0-9+/=]+)/);assert.ok(emblem,'Approved Diamond emblem present');
      assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(emblem[1],'base64')).digest('hex'),'32d9c41ae775d268dd5cca1a5c5295ed7986bffddc5b94aae5abde9dbfd489b5','Exact approved artwork');
      assert.equal(filter.fit,'contain');assert.equal(filter.pointer,'none');assert.equal(filter.blend,'screen','Black exterior blends with the Diamond panel');
      assert.equal(filter.frame,material.frame,'Filter uses approved common crystal border');
      const internals=await page.locator('#droidexView .dxTools').evaluate(e=>{const root=document.documentElement,controls=[...e.querySelectorAll('#dxSearch,.da-dx-filter-select')],snap=()=>[e,...controls].map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {geometry:[r.width,r.height,s.padding,s.borderRadius],border:s.borderTopColor,background:s.backgroundImage,color:s.color}});const diamond=snap(),accent=getComputedStyle(e.querySelector('#dxMissingOnly')).accentColor;root.dataset.daTheme='gold';const gold=snap();root.dataset.daTheme='diamond';return {diamond,gold,accent};});
      assert.equal(internals.diamond.length,5);
      for(const [i,n] of internals.diamond.entries()){assert.equal(n.border,'rgb(89, 158, 209)');assert.ok(n.background.includes('gradient'));assert.deepEqual(n.geometry,internals.gold[i].geometry,'Filter geometry preserved');if(i>0)assert.equal(n.color,'rgb(232, 250, 255)');}
      assert.equal(internals.accent,'rgb(23, 105, 231)');
     }
     if(tab==='fusion'){
      const plaques=await page.locator('#fusionView .da-standard-recipe').evaluateAll(es=>es.map(e=>{const art=e.querySelector('.da-recipe-art'),s=getComputedStyle(e),a=getComputedStyle(art),etch=getComputedStyle(art,'::before'),sheen=getComputedStyle(art,'::after');return {face:s.backgroundImage,jewel:a.backgroundImage,logo:etch.maskImage,mode:etch.maskMode,etchSize:etch.maskSize,etchOpacity:etch.opacity,etchFace:etch.backgroundImage,etchLayer:etch.zIndex,motion:sheen.animationName,cardMotion:s.animationName,pointer:sheen.pointerEvents,ingredient:getComputedStyle(e.querySelector('.ingredient')).backgroundImage};}));
      assert.equal(plaques.length,recipes.length);
      for(const plaque of plaques){
       assert.ok(plaque.face.includes('data:image/png;base64,'),'Crystal plaque uses shared material');
       assert.ok(plaque.jewel.includes('Brilliant-cut'),'Original cut jewel');
       assert.equal(plaque.jewel,plaques[0].jewel,'Same jewel artwork across recipes');
       const logo=plaque.logo.match(/base64,([A-Za-z0-9+/=]+)/);assert.ok(logo,'Laser etched canonical insignia');
       assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(logo[1],'base64')).digest('hex'),'28469c979ef274f2c608a604f21f5edbda07d46df7dc65bc590001dac2a583e6');
       assert.equal(plaque.mode,'luminance');assert.equal(plaque.etchOpacity,'1');assert.ok(plaque.etchSize.includes('72%')&&plaque.etchSize.includes('68px'),'Larger mobile-readable engraving');assert.ok(plaque.etchFace.includes('rgb(3, 20, 47)'),'Deep sapphire engraved contrast');assert.equal(plaque.etchLayer,'2','Engraving remains above the refractive sweep');assert.equal(plaque.motion,'none');assert.equal(plaque.cardMotion,'none');assert.equal(plaque.pointer,'none');assert.ok(plaque.ingredient.includes('gradient'));
      }
      await page.emulateMedia({reducedMotion:'no-preference'});
      assert.equal(await page.locator('#fusionView .da-recipe-art').first().evaluate(e=>getComputedStyle(e,'::after').animationName),'da-diamond-jewel-refraction');
      await page.emulateMedia({reducedMotion:'reduce'});
     }
     await page.emulateMedia({reducedMotion:'no-preference'});
     assert.equal(await page.locator(selector).evaluate(el=>getComputedStyle(el).animationName),'da-diamond-hero-reflection');
     await page.emulateMedia({reducedMotion:'reduce'});
    }
    if(theme==='gold'){
     const selector={rebirth:'#rebirthView .hero',fusion:'#fusionView .fusionIntro',droidex:'#droidexView .dxIntro'}[tab];
     const expected={"rebirth":"391884bcfe0b8886cdd97c7f17a8b16fd4a67fe884e0df38056b4f60cb902feb","fusion":"d19198b5b4588a2a072cd6f9a09d8921b141f9d1d51416bc2ae3e82ca398d202","droidex":"7ab214e04e75d452cc681e552c1060c6d542d5b6a7072144d1b9fc7beb0e7e4a"};
     const hero=await page.locator(selector).evaluate(async el=>{const s=getComputedStyle(el),match=s.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/);if(!match)throw Error('Missing approved Gold artwork');const img=new Image();img.src='data:image/webp;base64,'+match[1];await img.decode();const rect=el.getBoundingClientRect(),root=document.documentElement;const geometry=[rect.width,rect.height,s.padding,s.borderRadius];root.setAttribute('data-da-theme','default');const base=el.getBoundingClientRect(),bs=getComputedStyle(el);const baseline=[base.width,base.height,bs.padding,bs.borderRadius];root.setAttribute('data-da-theme','gold');return {data:match[1],geometry,baseline,animation:s.animationName};});
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(hero.data,'base64')).digest('hex'),expected[tab],'Exact approved Gold art '+tab);
     assert.deepEqual(hero.geometry,hero.baseline,'Gold preserves Default hero geometry '+tab);
     assert.equal(hero.animation,'none','Reduced-motion Gold Hero');
     if(tab==='fusion'){
      const plaques=await page.locator('#fusionView .da-standard-recipe').evaluateAll(es=>es.map(e=>{
       const art=e.querySelector('.da-recipe-art'),s=getComputedStyle(e),stamp=getComputedStyle(art,'::after'),edge=getComputedStyle(art,'::before'),r=e.getBoundingClientRect();
       const a=art.getBoundingClientRect(),w=parseFloat(stamp.width),h=parseFloat(stamp.height);return {face:s.backgroundImage,stamp:stamp.maskImage,mode:stamp.maskMode,dark:stamp.backgroundColor,light:edge.backgroundColor,pointer:stamp.pointerEvents,rect:[r.width,r.height],title:getComputedStyle(e.querySelector('.fusionResult')).color,ingredient:getComputedStyle(e.querySelector('.ingredient')).color,artWidth:a.width,artHeight:a.height,stampWidth:w,stampHeight:h,maskSize:stamp.maskSize,edgeMask:edge.maskImage,edgeWidth:parseFloat(edge.width),edgeHeight:parseFloat(edge.height),within:a.left>=r.left&&a.right<=r.right&&a.bottom+17<=r.bottom,clear:a.left>=e.querySelector('.da-ingredient-row').getBoundingClientRect().right-1&&a.top>=e.querySelector('.fusionTop').getBoundingClientRect().bottom-1};
      }));
      assert.equal(plaques.length,recipes.length);
      for(const card of plaques){
       const logo=card.stamp.match(/base64,([A-Za-z0-9+/=]+)/);
       assert.ok(logo,'Canonical logo stamp in each Fusion artwork slot');
       assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(logo[1],'base64')).digest('hex'),'28469c979ef274f2c608a604f21f5edbda07d46df7dc65bc590001dac2a583e6');
       assert.equal(card.mode,'luminance');assert.notEqual(card.dark,card.light);assert.equal(card.pointer,'none');
       assert.equal(card.maskSize,'contain');assert.equal(card.edgeMask,card.stamp);assert.ok(Math.abs(card.stampWidth-card.artWidth)<1&&Math.abs(card.stampHeight-card.artHeight-16)<1&&Math.abs(card.edgeWidth-card.stampWidth)<1&&Math.abs(card.edgeHeight-card.stampHeight)<1,'Full-size paired stamp relief');assert.ok(card.within&&card.clear,'Stamp stays within Gold plaque and clear of live content '+width);
       assert.equal(card.face,plaques[0].face);assert.equal(card.title,'rgb(48, 32, 14)');assert.equal(card.ingredient,'rgb(48, 32, 14)');
      }
     }
     if(tab==='droidex'){
      const doubloon=await page.locator('#droidexView .dxTools').evaluate(async el=>{const coin=getComputedStyle(el,'::after'),filter=el.querySelector('.da-dx-filter-row'),r=filter.getBoundingClientRect(),box=el.getBoundingClientRect(),search=el.querySelector('#dxSearch').getBoundingClientRect();const match=coin.backgroundImage.match(/base64,([A-Za-z0-9+/=]+)/);if(!match)throw Error('Missing approved coin art');const img=new Image();img.src='data:image/webp;base64,'+match[1];await img.decode();return {data:match[1],dimensions:[img.naturalWidth,img.naturalHeight],pointer:coin.pointerEvents,left:parseFloat(coin.left),filterRight:r.right-box.left,top:parseFloat(coin.top),searchBottom:search.bottom-box.top,animation:coin.animationName,right:parseFloat(coin.right),bottom:parseFloat(coin.bottom),size:coin.backgroundSize,position:coin.backgroundPosition,repeat:coin.backgroundRepeat};});
      assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(doubloon.data,'base64')).digest('hex'),'f26d5460a3a1df65f3d9c59b64f763f06d14cb07245622a92cb38c224d88847f','Exact approved engraved coin art');
      assert.deepEqual(doubloon.dimensions,[420,396]);assert.equal(doubloon.pointer,'none');assert.equal(doubloon.animation,'none');assert.deepEqual([doubloon.left,doubloon.right,doubloon.top,doubloon.bottom],[192,10,56,10]);assert.equal(doubloon.size,'contain');assert.equal(doubloon.position,'50% 50%');assert.equal(doubloon.repeat,'no-repeat');
      assert.ok(doubloon.left>=doubloon.filterRight,'Coin clear of filter controls');assert.ok(doubloon.top>=doubloon.searchBottom-2,'Coin clear of search field');
     }
     const frames=await page.evaluate(tab=>{
      const selectors={rebirth:'#rebirthView .hero,#rebirthView .card',fusion:'#fusionView .fusionIntro,#fusionView .fusionCard.da-standard-recipe',droidex:'#droidexView .dxIntro,#droidexView .dxTools,#droidexView .dxCard'};
      const nodes=[...document.querySelectorAll(selectors[tab])],root=document.documentElement;
      const snapshot=()=>nodes.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {frame:s.borderImageSource,slice:s.borderImageSlice,trim:s.borderImageWidth,outset:s.borderImageOutset,geometry:[r.width,r.height,s.padding,s.borderRadius]}});
      const gold=snapshot();root.setAttribute('data-da-theme','default');const base=snapshot();root.setAttribute('data-da-theme','gold');return {gold,base};
     },tab);
     assert.ok(frames.gold.length>=2,'Gold frame scope '+tab);
     for(const [i,card] of frames.gold.entries()){
      assert.ok(card.frame.includes('data:image/svg+xml'),'Gold frame missing '+tab+' '+i);
      assert.equal(card.frame,frames.gold[0].frame,'Identical gold frame on all cards');
      assert.equal(card.slice,'24');assert.equal(card.trim,'18px');assert.equal(card.outset,'0');
      assert.deepEqual(card.geometry,frames.base[i].geometry,'Frame preserves layout '+tab+' '+i);
      assert.notEqual(frames.base[i].frame,card.frame,'Frame isolated from Default');
     }
     await page.emulateMedia({reducedMotion:'no-preference'});
     const sweep=await page.locator(selector).evaluate(async el=>{const animation=el.getAnimations().find(a=>a.animationName==='da-gold-hero-reflection');if(!animation)throw Error('Missing live reflection');animation.pause();await animation.ready;animation.currentTime=0;const first=getComputedStyle(el).backgroundPosition;animation.currentTime=12500;const last=getComputedStyle(el).backgroundPosition;animation.cancel();return {first,last};});
     assert.notEqual(sweep.first,sweep.last,'Gold reflection must actually travel '+tab);
     await page.emulateMedia({reducedMotion:'reduce'});
     assert.equal(await page.locator('html').getAttribute('data-da-paint'),null,'Gold must not use chipped paint');
    }
    if(theme==='cupids-cantina'){
     const reducedServer=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement,'::after');return [s.content,s.animationName]});
     assert.deepEqual(reducedServer,['none','none'],'Reduced motion hides server layer');
     await page.emulateMedia({reducedMotion:'no-preference'});
     const serverStyle=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement,'::after');return {name:s.animationName,duration:s.animationDuration,pointer:s.pointerEvents,position:s.position,z:s.zIndex,y:s.backgroundPositionY,repeat:s.backgroundRepeat};});
     assert.equal(serverStyle.name,'da-cantina-server-cross, da-cantina-server-delivery');assert.equal(serverStyle.duration,'32s, 32s');assert.equal(serverStyle.pointer,'none');assert.equal(serverStyle.position,'fixed');assert.equal(serverStyle.z,'-1');assert.ok(serverStyle.y.split(',').every(v=>v.trim()==='100%'));assert.ok(serverStyle.repeat.split(',').every(v=>v.trim()==='no-repeat'));
     if(tab==='droidex'){
      const trips=await page.evaluate(async()=>{
       const names=['da-cantina-server-cross','da-cantina-server-delivery'],anims=document.getAnimations().filter(a=>names.includes(a.animationName));if(anims.length!==2)throw Error('Missing live server animations');
       for(const a of anims){a.pause();await a.ready}
       const state=ms=>{for(const a of anims)a.currentTime=ms;const s=getComputedStyle(document.documentElement,'::after');return {x:s.backgroundPositionX,img:s.backgroundImage};};
       const cross=anims.find(a=>a.animationName===names[0]);const offsets=cross.effect.getKeyframes().map(k=>k.offset);
       const samples=[];for(let i=0;i<4;i++){const t=i*8000,first=state(t+500),middle=state(t+1500),last=state(t+2500),rest1=state(t+3500),rest2=state(t+7500);const urls=[...middle.img.matchAll(/url\("?(data:image\/(?:svg\+xml|webp);base64,[A-Za-z0-9+/=]+)"?\)/g)].map(m=>m[1]);if(urls.length!==2)throw Error('Expected separate server and payload layers');const layers=await Promise.all(urls.map(async url=>{const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=500;c.height=360;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const px=ctx.getImageData(0,0,500,360).data;let visible=0;for(let j=3;j<px.length;j+=4)if(px[j]>30)visible++;return {bytes:url.split(',')[1],size:[im.naturalWidth,im.naturalHeight],visible,mime:url.split(';')[0]};}));const percent=x=>{const m=x.match(/(-?[0-9.]+)%/);return m?Number(m[1]):0};samples.push({layers,first:percent(first.x),middle:percent(middle.x),last:percent(last.x),rest:rest1.x===rest2.x,same:first.img===middle.img&&middle.img===last.img&&last.img===rest1.img&&rest1.img===rest2.img});}
       return {samples,offsets,overflow:document.documentElement.scrollWidth>innerWidth+1};
      });
      const expectedPayloads=["92c9edc220ddb93640c2479b2e54dcb40cbbdbe927e79ff0d306a12fb6ea1ce1","2e8a29ff7ec615627089aa9ebefbab0d853473822b0bf3737f8b2163052ca285","0e850febbada11afee7daeb8a1114d3e51e99c17f24eefa50cc2346296abe107","6472e099075428e0214a95653028e3e183413b3216c1686064c0e8fe3bc680a8"];
      const expectedServers=["990b3e1ee23fa288bd500a855f51cbf2b2dce05bfa11fcccd82cee8d2e834d65","af5d755c274ee2471e2f21d29cbb04aaa5beb29d2ed442ab7511a8fd6080e9cd","990b3e1ee23fa288bd500a855f51cbf2b2dce05bfa11fcccd82cee8d2e834d65","af5d755c274ee2471e2f21d29cbb04aaa5beb29d2ed442ab7511a8fd6080e9cd"];
      const hash=bytes=>require('node:crypto').createHash('sha256').update(Buffer.from(bytes,'base64')).digest('hex');
      assert.deepEqual(trips.samples.map(s=>hash(s.layers[0].bytes)),expectedPayloads);
      assert.deepEqual(trips.samples.map(s=>hash(s.layers[1].bytes)),expectedServers,'Approved directional servers alternate with crossing direction');
      for(const sample of trips.samples){assert.deepEqual(sample.layers.map(l=>l.size),[[500,360],[500,360]]);assert.deepEqual(sample.layers.map(l=>l.mime),['data:image/svg+xml','data:image/webp']);assert.ok(sample.layers.every(l=>l.visible>500),'Both independent layers paint nontransparent pixels');}
      for(const [i,s] of trips.samples.entries()){assert.ok(s.rest&&s.same,'One item per trip '+i);assert.ok(Math.abs(s.middle-50)<1,'Cross midpoint '+i);assert.ok(i%2===0?s.first<s.last:s.first>s.last,'Alternating direction '+i);}
      for(const offset of [0,.09375,.25,.34375,.5,.59375,.75,.84375,1])assert.ok(trips.offsets.some(x=>Math.abs(x-offset)<.0001),'Exact timing '+offset);
      assert.equal(trips.overflow,false);
     }
     await page.emulateMedia({reducedMotion:'reduce'});

     const bg=await page.evaluate(async()=>{const style=getComputedStyle(document.documentElement,'::before'),match=style.backgroundImage.match(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/);if(!match)throw Error('Missing Cantina art');const image=new Image();image.src=match[1];await image.decode();return {data:match[1].split(',')[1],width:image.naturalWidth,height:image.naturalHeight,position:style.position,pointerEvents:style.pointerEvents,backgroundPosition:style.backgroundPosition,body:getComputedStyle(document.body).backgroundColor};});
     assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(bg.data,'base64')).digest('hex'),cantinaAssetHash);
     assert.deepEqual([bg.width,bg.height],[1774,887]);assert.equal(bg.position,'fixed');assert.equal(bg.pointerEvents,'none');assert.equal(bg.body,'rgba(0, 0, 0, 0)');
     if(width===320||width===393)assert.ok(bg.backgroundPosition.includes('78%'),'Portrait crop must retain the bar side');
     if(tab==='droidex'){
      const hero=page.locator('#droidexView .dxIntro');await hero.scrollIntoViewIfNeeded();
      const lounge=await hero.evaluate(async el=>{
       const s=getComputedStyle(el),r=el.getBoundingClientRect(),count=el.querySelector('#dxCount'),summary=el.querySelector('.dxSummary'),title=el.querySelector('.dxTitle'),kicker=el.querySelector('.dxKicker'),chip=summary.querySelector('button.da-verify-chip');
       const match=s.backgroundImage.match(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/);if(!match)throw Error('Missing lounge artwork');
       const im=new Image();im.src=match[1];await im.decode();
       const contained=[count,summary,title,kicker,chip].every(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom&&n.scrollWidth<=n.clientWidth+1;});
       const b=chip.getBoundingClientRect(),clickable=chip.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
       const geometry=()=>[el,kicker,title,summary,count,chip].map(n=>{const z=n.getBoundingClientRect(),c=getComputedStyle(n);return {rect:[z.x,z.y,z.width,z.height],padding:c.padding,margin:c.margin,fontSize:c.fontSize,fontWeight:c.fontWeight,textAlign:c.textAlign,lineHeight:c.lineHeight,borderWidth:c.borderWidth};});
       const styled=geometry(),size=s.backgroundSize,position=s.backgroundPosition,pseudoBefore=getComputedStyle(el,'::before').content;
       const sheet=document.getElementById('da-cupids-cantina-background').sheet,selector='html[data-da-theme="cupids-cantina"] #droidexView .dxIntro';
       const rules=[...sheet.cssRules].map((rule,i)=>({i,selector:rule.selectorText,css:rule.cssText})).filter(x=>x.selector?.startsWith(selector));
       if(rules.length!==5)throw Error('Unexpected Droidex Hero rule count: '+rules.length);
       let baseline;
       try{for(const rule of [...rules].reverse())sheet.deleteRule(rule.i);baseline=geometry();}finally{for(const rule of rules)sheet.insertRule(rule.css,rule.i);}
       return {data:match[1].split(',')[1],dimensions:[im.naturalWidth,im.naturalHeight],size,position,pseudoBefore,contained,clickable,title:title.textContent,count:count.textContent,summary:summary.textContent,styled,baseline};
      });
      assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(lounge.data,'base64')).digest('hex'),'3f01a702455d0cf5f768ec95ba31088bc57b121ae81fa2271580405c465cb416');
      assert.deepEqual(lounge.dimensions,[1100,371]);assert.ok(lounge.size.includes('cover'));assert.ok(lounge.position.includes('74%'));assert.deepEqual(lounge.styled,lounge.baseline,'Droidex Hero artwork must not change pre-art geometry '+width);
      assert.ok(lounge.contained,'Live Droidex labels and verification must fit '+width);assert.ok(lounge.clickable,'Droidex verification remains clickable '+width);assert.equal(lounge.title,'Droidex');assert.match(lounge.count,/^\d+\s*\/\s*\d+$/);assert.ok(lounge.summary.includes('exact variants acquired'));
      const filter=page.locator('#droidexView .dxTools');await filter.scrollIntoViewIfNeeded();
      const filterArt=await filter.evaluate(async el=>{
       const sheet=document.getElementById('da-cupids-cantina-background').sheet, prefix='html[data-da-theme="cupids-cantina"] #droidexView .dxTools';
       const s=getComputedStyle(el), match=s.backgroundImage.match(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/);if(!match)throw Error('Missing Starlight Lounge filter art');
       const im=new Image();im.src=match[1];await im.decode();
       const nodes=[el,...el.querySelectorAll('input,select,button,.da-dx-filter-row,.da-dx-filter-field,.dxMissing')];
       const geometry=()=>nodes.map(n=>{const z=n.getBoundingClientRect(),c=getComputedStyle(n);return {rect:[z.x,z.y,z.width,z.height],padding:c.padding,margin:c.margin,fontSize:c.fontSize,lineHeight:c.lineHeight,borderWidth:c.borderWidth};});
       const styled=geometry(),size=s.backgroundSize,position=s.backgroundPosition,placeholder=getComputedStyle(el,'::after').content;
       const r=el.getBoundingClientRect(),contained=nodes.every(n=>{const b=n.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1;});
       const rules=[...sheet.cssRules].map((rule,i)=>({i,selector:rule.selectorText,css:rule.cssText})).filter(x=>x.selector?.startsWith(prefix));if(rules.length!==8)throw Error('Unexpected filter rule count: '+rules.length);
       let baseline;try{for(const rule of [...rules].reverse())sheet.deleteRule(rule.i);baseline=geometry();}finally{for(const rule of rules)sheet.insertRule(rule.css,rule.i);}
       return {data:match[1].split(',')[1],dimensions:[im.naturalWidth,im.naturalHeight],size,position,placeholder,styled,baseline,contained};
      });
      const filterBytes=Buffer.from(filterArt.data,'base64');assert.equal(filterBytes.length,188250);
      assert.equal(require('node:crypto').createHash('sha256').update(filterBytes).digest('hex'),'6e47642f2390df3a86e857a1bd0ec2a22fcf1bf4aa0cd803ff92274964d372ee');
      assert.deepEqual(filterArt.dimensions,[900,602]);assert.ok(filterArt.size.includes('cover'));assert.ok(filterArt.position.includes('43%'));assert.equal(filterArt.placeholder,'none');
      assert.deepEqual(filterArt.styled,filterArt.baseline,'Filter art must not change geometry '+width);assert.ok(filterArt.contained,'Filter controls must remain contained '+width);
      const search=filter.locator('#dxSearch'),selects=filter.locator('.da-dx-filter-select'),missing=filter.locator('.dxMissing input');
      assert.equal(await selects.count(),3);assert.equal(await missing.count(),1);
      await search.fill('');await selects.nth(0).selectOption({label:'Worker'});await selects.nth(1).selectOption({label:'Rare'});await selects.nth(2).selectOption({label:'Fusion'});
      assert.equal(await page.locator('.dxCard').count(),data.roster.filter(d=>d.class==='Worker'&&d.rarity==='Rare'&&d.type==='Fusion').length);
      await search.fill('WHL-EX');assert.equal(await page.locator('.dxCard').count(),1);
      await missing.check();assert.equal(await missing.isChecked(),true);await missing.uncheck();
      await search.fill('not-a-droid-123');assert.equal(await page.locator('.dxCard').count(),0);
      for(let i=0;i<3;i++)await selects.nth(i).selectOption({label:'All'});
      await search.fill('');assert.equal(await page.locator('.dxCard').count(),data.roster.length);
      await search.focus();await page.keyboard.press('Tab');assert.ok(await selects.nth(0).evaluate(el=>document.activeElement===el&&getComputedStyle(el).outlineStyle!=='none'),'Keyboard focus must remain visible');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Filter horizontal overflow '+width);
      const frameCheck=await page.evaluate(()=>{const selector='#droidexView ',hero=document.querySelector(selector+'.dxIntro'),filter=document.querySelector(selector+'.dxTools'),cards=[...document.querySelectorAll(selector+'.dxCard')];const paint=n=>{const s=getComputedStyle(n);return [s.borderTopColor,s.borderRightColor,s.borderBottomColor,s.borderLeftColor,s.boxShadow];};const expected=paint(hero),before=cards.map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height,getComputedStyle(n).borderWidth];});const sheet=document.getElementById('da-cupids-cantina-background').sheet,idx=[...sheet.cssRules].findIndex(r=>r.selectorText==='html[data-da-theme="cupids-cantina"] #droidexView .dxCard');if(idx<0)throw Error('Missing shared Droidex card frame');const rule=sheet.cssRules[idx].cssText,matching=JSON.stringify(paint(filter))===JSON.stringify(expected)&&cards.every(n=>JSON.stringify(paint(n))===JSON.stringify(expected));let after;try{sheet.deleteRule(idx);after=cards.map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height,getComputedStyle(n).borderWidth];});}finally{sheet.insertRule(rule,idx);}return {matching,before,after,count:cards.length};});
      assert.equal(frameCheck.count,data.roster.length);assert.ok(frameCheck.matching,'Droidex filter and individual frames must match Hero '+width);assert.deepEqual(frameCheck.before,frameCheck.after,'Droidex border must not change card geometry '+width);
      await filter.screenshot({path:path.join(out,'cantina-filter-'+width+'.png'),animations:'disabled'});
      const gift=page.locator('#droidexView .dxCard').first();await gift.scrollIntoViewIfNeeded();
      const giftStyle=await gift.evaluate(el=>{
       const sheet=document.getElementById('da-cupids-cantina-background').sheet,prefix='html[data-da-theme="cupids-cantina"] #droidexView .dxCard.dxCard';
       const nodes=[el,...el.querySelectorAll('.dxCardHead,.dxName,.dxMeta,.dxPill,.dxBulkBtn,.dxVariants,.dxVariant,.dxKyberToggle')];
       const geometry=()=>nodes.map(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return {rect:[r.x,r.y,r.width,r.height],padding:c.padding,margin:c.margin,borderWidth:c.borderWidth,fontSize:c.fontSize};});
       const s=getComputedStyle(el),slot=el.querySelector('.dxVariant:not(.filled)'),head=el.querySelector('.dxCardHead'),tray=el.querySelector('.dxVariants');
       const styled=geometry(),paint={bg:s.backgroundImage,head:getComputedStyle(head).backgroundImage,tray:getComputedStyle(tray).backgroundImage,slot:slot&&getComputedStyle(slot).backgroundImage,slotInk:slot&&getComputedStyle(slot).color};
       const rules=[...sheet.cssRules].map((rule,i)=>({i,selector:rule.selectorText,css:rule.cssText})).filter(x=>x.selector?.startsWith(prefix));
       let baseline;try{for(const rule of [...rules].reverse())sheet.deleteRule(rule.i);baseline=geometry();}finally{for(const rule of rules)sheet.insertRule(rule.css,rule.i);}
       return {paint,styled,baseline};
      });
      assert.ok(giftStyle.paint.bg.includes('radial-gradient')&&giftStyle.paint.head.includes('linear-gradient')&&giftStyle.paint.tray.includes('radial-gradient'),'Satin lid and velvet tray '+width);
      assert.ok(giftStyle.paint.slot?.includes('radial-gradient'));assert.equal(giftStyle.paint.slotInk,'rgb(247, 223, 206)');
      assert.deepEqual(giftStyle.styled,giftStyle.baseline,'Gift box paint must preserve shared card geometry '+width);
      const gold=gift.locator('.dxVariant[data-variant="Gold"]'),other=gift.locator('.dxVariant[data-variant="Default"]');const goldBefore=await gold.getAttribute('aria-pressed'),otherBefore=await other.getAttribute('aria-pressed');
      await gold.click();assert.notEqual(await gold.getAttribute('aria-pressed'),goldBefore);assert.equal(await other.getAttribute('aria-pressed'),otherBefore);await gold.click();assert.equal(await gold.getAttribute('aria-pressed'),goldBefore);
      await gift.screenshot({path:path.join(out,'cantina-gift-box-'+width+'.png'),animations:'disabled'});


     }
     if(tab==='fusion'){
      const hero=page.locator('#fusionView .fusionIntro');await hero.scrollIntoViewIfNeeded();
      const fusionHero=await hero.evaluate(async el=>{
       const s=getComputedStyle(el),r=el.getBoundingClientRect(),t=el.querySelector('.fusionTitle'),c=el.querySelector('.fusionCount'),b=c.querySelector('button.da-verify-chip');
       const imgs=[...s.backgroundImage.matchAll(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/g)].map(x=>x[1]);const sizes=await Promise.all(imgs.map(async src=>{const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight];}));
       const contained=[t,c,b].every(n=>{const z=n.getBoundingClientRect();return z.width>0&&z.height>0&&z.left>=r.left&&z.right<=r.right&&z.top>=r.top&&z.bottom<=r.bottom&&n.scrollWidth<=n.clientWidth+1;});
       const z=b.getBoundingClientRect();return {imgs:imgs.map(x=>x.split(',')[1]),sizes,size:s.backgroundSize,position:s.backgroundPosition,contained,title:t.textContent,count:c.textContent,clickable:b.contains(document.elementFromPoint(z.left+z.width/2,z.top+z.height/2)),pseudos:['::before','::after'].map(p=>getComputedStyle(el,p).content)};
      });
      assert.deepEqual(fusionHero.imgs.map(x=>require('node:crypto').createHash('sha256').update(Buffer.from(x,'base64')).digest('hex')),['e3ac5517fd2094109b09c641bc4090e9f1e09f2c8341cc8c325032bb098d15b2','6459e464d40210195bd61dcfad99402c36ada3fbaeb69df51f700519b06d5e24','5753742ea33c121b2242eb850b5e5fe776d50975c913330b8c4a9028b7a2e2d9'],'Fusion Hero approved corner layers and text-free bar artwork');
      assert.deepEqual(fusionHero.sizes,[[248,153],[248,150],[1200,500]]);assert.ok(fusionHero.size.includes('cover'));assert.deepEqual(fusionHero.pseudos,['none','none']);
      assert.equal(fusionHero.title,'Fusion Recipes');assert.ok(fusionHero.count.includes('28 known recipes'));assert.ok(fusionHero.contained,'Fusion Hero live labels fit '+width);assert.ok(fusionHero.clickable,'Fusion verification remains clickable '+width);
      const tickets=await page.locator('#fusionView .fusionCard').evaluateAll(async cards=>Promise.all(cards.map(async el=>{
       const s=getComputedStyle(el),art=el.querySelector('.da-recipe-art'),a=getComputedStyle(art),r=el.getBoundingClientRect(),children=[el.querySelector('.fusionResult'),el.querySelector('.rarity'),...el.querySelectorAll('.ingredient'),art];
       const images=[...s.backgroundImage.matchAll(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/g)].map(x=>x[1].split(',')[1]);const illustration=a.backgroundImage.match(/url\("?(data:image\/(?:webp|svg\+xml);base64,([A-Za-z0-9+/=]+)(?:#svgView\(viewBox\([^)]*\)\))?)"?\)/);if(!illustration)throw Error('Missing recipe artwork');const prop=new Image();prop.src=illustration[1];await prop.decode();const cv=document.createElement('canvas');cv.width=96;cv.height=96;const cx=cv.getContext('2d');cx.drawImage(prop,0,0,96,96);const pixels=cx.getImageData(0,0,96,96).data;let visible=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k]>30)visible++;
       const contained=children.every(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom&&n.scrollWidth<=n.clientWidth+1;});
       return {images,illustration:illustration[2],visible,contained,name:children[0].textContent,artFit:a.backgroundSize,ink:getComputedStyle(children[0]).color,paper:s.backgroundColor,ingredients:[...el.querySelectorAll('.ingredient')].map(n=>{const g=getComputedStyle(n);return {color:g.color,background:g.backgroundImage};})};
      })));
      const hash=x=>require('node:crypto').createHash('sha256').update(Buffer.from(x,'base64')).digest('hex');
      const approvedRotation=["42657c68a281b174e6e974c07b3cfd6e135cb7fd4feab2c2811447dfbdafe645","b8b792caedab93468ab49a3eb9dd43764fa8e28b3355e42bdb7ff0295a1818fb","a8493dac3047483199affbb79057c9d4a8b8391ef36a2a8b0dcfc22258946c6c","2de4581d88d617ba7334884784ce4b346353efb4c3d311525a25a8e584877c2e","5228d72bc8770cb10364f32f4c03c617bb220c1f5e02a8aac183a0249d5b343b","f183430df8486607005122969f9776ac10f87fe5014ea11beef5b4413ef2a73c","e9f2ddc541fa6b8b39ad84f277ab6b79928c09e146199793e9a13f4c3e013da4","138eab0ec23a748f62921343421f7b46e70ad2e3c59466753605459f54507397"];
      assert.equal(tickets.length,28);
      assert.equal(new Set(tickets.map(t=>hash(t.illustration))).size,8,'All eight motifs represented');
      for(const [i,t] of tickets.entries()){
       assert.equal(t.name,recipes[i].name);assert.deepEqual(t.images.map(hash),['6ef5c0fb3517f614d8a3b26c42c2c0c984953960d0a7172d056c83f898b214c3','a5c4dbbb47106de4c30f05a9b95b91fdb4fc0d09d71dca226540ff4272ad09d3','4bab21f429905fb38bb310f6b83c0aee8af08ef19ec17ea16d1de1a6aa62add8']);assert.equal(hash(t.illustration),approvedRotation[i%8],'Approved artwork order '+t.name);assert.ok(t.visible>100,'Approved recipe illustration paints pixels '+t.name);assert.equal(t.artFit,'contain');assert.equal(t.ink,'rgb(104, 29, 50)');assert.ok(t.contained,'Ticket content must remain contained '+t.name+' '+width);assert.equal(t.paper,'rgb(250, 250, 250)');assert.equal(t.ingredients.length,3);assert.ok(t.ingredients.every(i=>i.color==='rgb(255, 255, 255)'&&i.background.includes('rgb(128, 41, 67)')&&i.background.includes('rgb(100, 25, 47)')),'White lettering on burgundy ingredient fields');
      }

      await page.emulateMedia({reducedMotion:'no-preference'});
      const fx=await hero.evaluate(el=>['::before','::after'].map(p=>{const s=getComputedStyle(el,p);return {image:s.backgroundImage,position:s.backgroundPosition,size:s.backgroundSize,pointer:s.pointerEvents,display:s.display,blend:s.mixBlendMode};}));
      assert.ok(fx.every(x=>x.display==='block'&&x.pointer==='none'&&x.size==='cover'&&x.position===(width<=360?'76% 50%':'70% 50%')));
      const svgSource=fx.map(x=>decodeURIComponent(x.image.match(/data:image\/svg\+xml,([^"]+)/)[1]));
      assert.equal((svgSource[0].match(/<circle r=/g)||[]).length,26);assert.ok(svgSource[0].includes('clipPath id="chamber"'));assert.equal((svgSource[1].match(/<ellipse/g)||[]).length,13);
      assert.equal(fx[1].blend,'multiply');
      const selector='html[data-da-theme="cupids-cantina"] #fusionView .fusionIntro';
      for(const hidden of ['::after','::before']){
       const style=await page.addStyleTag({content:selector+hidden+'{display:none!important}'});
       try{
        const first=await hero.screenshot({animations:'allow'});
        await page.waitForTimeout(460);
        const second=await hero.screenshot({animations:'allow'});
        assert.ok(!first.equals(second),'Rendered Fusion effect must visibly change at '+width+' with '+hidden+' isolated');
       }finally{await style.evaluate(el=>el.remove());}
      }
      await page.emulateMedia({reducedMotion:'reduce'});
      const still=await hero.evaluate(el=>['::before','::after'].map(p=>getComputedStyle(el,p).display));assert.deepEqual(still,['none','none']);
      const first=await hero.screenshot({animations:'allow'});await page.waitForTimeout(300);assert.ok(first.equals(await hero.screenshot({animations:'allow'})),'Reduced-motion Fusion Hero must be stationary');

     }
     if(tab==='rebirth'){
      await page.locator('#answer .hero').scrollIntoViewIfNeeded();
      const art=await page.locator('#answer .hero').evaluate(async el=>{
       const s=getComputedStyle(el),p=getComputedStyle(el,'::before'),q=getComputedStyle(el,'::after'),m=s.backgroundImage.match(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/);if(!m)throw Error('Missing approved Hero art');
       const im=new Image();im.src=m[1];await im.decode();const bounds=el.getBoundingClientRect();
       const content=[...el.querySelectorAll('h2,.credits,.sub,.da-verify-chip')].map(n=>{const r=n.getBoundingClientRect();return {contained:r.left>=bounds.left&&r.right<=bounds.right&&r.top>=bounds.top&&r.bottom<=bounds.bottom,width:r.width,height:r.height}});
       const clickable=[...el.querySelectorAll('.da-verify-chip')].every(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));});
       return {data:m[1].split(',')[1],natural:[im.naturalWidth,im.naturalHeight],size:s.backgroundSize,position:s.backgroundPosition,content,clickable,effects:[p,q].map(k=>({inset:[k.top,k.right,k.bottom,k.left],size:k.backgroundSize,position:k.backgroundPosition,pointer:k.pointerEvents,animation:k.animationName,opacity:k.opacity,image:k.backgroundImage}))};
      });
      assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(art.data,'base64')).digest('hex'),'b350e6303fef9ceb9d0b80b9a44b6a7e1deb0c5ae1bcf9793d1ce9e1a88cae14','Approved booth asset');
      assert.deepEqual(art.natural,[1050,525]);assert.ok(art.size.includes('cover'));assert.ok(art.position.includes('54%'));
      for(const e of art.effects){assert.deepEqual(e.inset,['0px','0px','0px','0px']);assert.equal(e.size,'cover');assert.ok(e.position.includes('54%'));assert.equal(e.pointer,'none');assert.equal(e.animation,'none','Reduced motion disables glow');assert.equal(e.opacity,'0');assert.ok(e.image.includes('data:image/svg+xml,'));}
      await page.emulateMedia({reducedMotion:'no-preference'});
      const motion=await page.locator('#answer .hero').evaluate(el=>['::before','::after'].map(p=>{const s=getComputedStyle(el,p);return {name:s.animationName,duration:s.animationDuration,pointer:s.pointerEvents};}));
      assert.deepEqual(motion.map(x=>x.name),['da-cantina-table-glow','da-cantina-wall-glow']);assert.deepEqual(motion.map(x=>x.duration),['4.8s','7.9s']);assert.ok(motion.every(x=>x.pointer==='none'));
      const intensity=await page.locator('#answer .hero').evaluate(async el=>{
       const animations=document.getAnimations().filter(a=>['da-cantina-table-glow','da-cantina-wall-glow'].includes(a.animationName));if(animations.length!==2)throw Error('Expected two live illumination animations');
       const results=[];
       for(const a of animations){a.pause();await a.ready;const pseudo=a.animationName.includes('table')?'::before':'::after';const duration=a.effect.getTiming().duration;const values=[];for(const f of [0,.12,.2,.51,.57,.65,.76]){a.currentTime=duration*f;values.push(Number(getComputedStyle(el,pseudo).opacity));}results.push({name:a.animationName,range:Math.max(...values)-Math.min(...values),blend:getComputedStyle(el,pseudo).mixBlendMode});}
       return results;
      });
      assert.ok(intensity.every(x=>x.range>=.39&&x.blend==='multiply'),'Local illumination must have meaningful dim-to-bright variation');
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.ok(art.content.every(c=>c.contained&&c.width>0&&c.height>0),'Live Hero content must fit the card '+width);assert.ok(art.clickable,'Verification buttons must be unobstructed '+width);
      const placards=await page.locator('#answer .req .card').evaluateAll(async cards=>Promise.all(cards.map(async el=>{
       const r=el.getBoundingClientRect(),s=getComputedStyle(el),p=getComputedStyle(el,'::before'),q=getComputedStyle(el,'::after'),plate=el.querySelector('.sellPlate'),label=el.querySelector('.sellLabel'),v=el.querySelector('.variant'),d=el.querySelector('.droid'),status=el.querySelector('.sell');
       const contained=[plate,label,v,d].every(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=r.left+36&&b.right<=r.right-36&&b.top>=r.top&&b.bottom<=r.bottom&&n.scrollWidth<=n.clientWidth+1;});
       const imgs=[...s.backgroundImage.matchAll(/url\("?(data:image\/webp;base64,[A-Za-z0-9+/=]+)"?\)/g)].map(x=>x[1]);const sizes=await Promise.all(imgs.map(async src=>{const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight];}));
       return {contained,imgs:imgs.map(x=>x.split(',')[1]),sizes,position:s.backgroundPosition,size:s.backgroundSize,pseudos:[p.content,q.content],plate:getComputedStyle(plate).backgroundImage,plateTitle:plate.title,number:plate.textContent,label:label.textContent,color:getComputedStyle(label).color,now:status.classList.contains('now'),variant:v.textContent,name:d.textContent};
      })));
      assert.equal(placards.length,3);
      for(const c of placards){
       assert.ok(c.contained,'Requirement content must fit inside ornamental margins at '+width);
       assert.deepEqual(c.imgs.map(x=>require('node:crypto').createHash('sha256').update(Buffer.from(x,'base64')).digest('hex')),['e3ac5517fd2094109b09c641bc4090e9f1e09f2c8341cc8c325032bb098d15b2','6459e464d40210195bd61dcfad99402c36ada3fbaeb69df51f700519b06d5e24','9f20f6edb0e798ab808efb8ccb5a25df586732354c8eebaa67a9bdb58e9ff0db'],'Distinct approved full-corner flourishes and walnut texture');
       assert.deepEqual(c.sizes,[[248,153],[248,150],[720,256]]);assert.ok(c.position.includes('5px 5px')&&c.position.includes('100% - 5px'),'Both opposite corners positioned independently');assert.ok(c.size.includes('cover'));assert.deepEqual(c.pseudos,['none','none']);
       assert.ok(c.plate.includes('data:image/'),'Preserve canonical variant plaque');
       assert.equal(c.label,'REPORTED LAST NEED');assert.ok(c.plateTitle.includes('RB '+c.number));assert.equal(c.color,c.now?'rgb(125, 240, 186)':'rgb(255, 217, 122)');assert.ok(c.variant.endsWith('+')&&c.name.length>0);
      }
     }
    }
    await page.evaluate(()=>window.scrollTo(0,0));if(width===393)await page.screenshot({path:path.join(out,'theme-'+theme+'-'+tab+'.png'),animations:'disabled'});
    report.push({theme,tab,width,passed:true,elapsedMs:Date.now()-phase.start});
    finishPhase();
    fs.writeFileSync(path.join(out,'theme-smoke-progress.json'),JSON.stringify(report,null,2));
   }
  }
 }
 startPhase('final browser assertions and evidence');
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'control-treatment-audit.json'),JSON.stringify(controlAudit,null,2));fs.writeFileSync(path.join(out,'theme-smoke.json'),JSON.stringify(report,null,2));console.log('PASS: '+report.length+' theme/tab/viewport smoke checks');
 finishPhase();
}finally{if(phase){console.error('[browser] Interrupted '+phase.label+' after '+seconds(Date.now()-phase.start));clearPhase();phase=null;}startPhase('browser cleanup');try{await browser.close();finishPhase();}finally{clearPhase();}}})().catch(e=>{clearPhase();console.error(e);process.exitCode=1});
