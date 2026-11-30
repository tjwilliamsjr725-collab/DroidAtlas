const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url'),{chromium}=require('./playwright.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'midnight-preview'),approved=path.join(out,'accepted-reference.html'),commit='e0f3d31d3a863dea1c00d101dab97e87105418c0';
fs.writeFileSync(approved,execFileSync('git',['show',commit+':index.html'],{cwd:root,maxBuffer:32*1024*1024}));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(approved)).digest('hex'),'bc5652cb3e6e2ec7dd8be3bcba1499b6dd6213958f8beb3a7c98bb75457f46e0');
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),report=[];
try{
 const context=await browser.newContext({viewport:{width:393,height:852},reducedMotion:'reduce'}),pages=await Promise.all([context.newPage(),context.newPage()]),errors=[];
 for(const [i,p] of pages.entries()){p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(i?path.join(root,'index.html'):approved).href);await p.evaluate(()=>document.fonts.ready);}
 const dataset=await Promise.all(pages.map(p=>p.evaluate(()=>{const d=JSON.parse(document.getElementById('game-data').textContent);delete d.rosterStatus;return d})));assert.deepEqual(dataset[1],dataset[0],'Core game data changed');
 const selectTheme=async(p,theme)=>{await p.locator('#infoBtn').click();await p.locator('#da-info-tab-settings').click();await p.locator('#da-theme-choice').selectOption(theme);await p.locator('#closeInfo').click();};
 const snapshot=async(p,selectors)=>p.evaluate(ss=>ss.map(s=>[s,[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {text:e.innerText,x:r.x,y:r.y,w:r.width,h:r.height,style:[c.color,c.backgroundColor,c.backgroundImage,c.borderColor,c.borderRadius,c.fontSize,c.fontWeight,c.padding,c.gap,c.display,c.boxShadow]}})]),selectors);
 for(const theme of ['default','christmas-command','midnight-celebration']){
  for(const p of pages)await selectTheme(p,theme);
  for(const width of [320,393,1024]){
   for(const p of pages)await p.setViewportSize({width,height:852});
   for(const [tab,selectors] of [['rebirth',['.commandHeader','#answer .hero','#answer .status .da-verify-chip','#answer .card','#answer .sellPlate']],['fusion',['.fusionIntro','.fusionCard','.da-recipe-body','.ingredient','.da-recipe-art']],['droidex',['.dxIntro','.dxTools','.da-dx-filter-select','.dxCard','.dxVariant','.dxKyberToggle']]]){
    for(const p of pages){await p.locator('#'+tab+'Tab').click();if(tab==='droidex')await p.locator('#dxSearch').fill('Mouse');await p.evaluate(()=>scrollTo(0,0));}
    const [a,b]=await Promise.all(pages.map(p=>snapshot(p,selectors)));assert.equal(a.length,b.length);
    for(let i=0;i<a.length;i++){assert.equal(a[i][1].length,b[i][1].length,theme+' '+tab+' '+a[i][0]);for(let j=0;j<a[i][1].length;j++){const x=a[i][1][j],y=b[i][1][j];assert.equal(x.text,y.text,'Visible content drift '+a[i][0]);assert.deepEqual(x.style,y.style,'Computed style drift '+theme+' '+tab+' '+a[i][0]);for(const k of ['x','y','w','h'])assert.ok(Math.abs(x[k]-y[k])<=1.5,'Geometry drift '+theme+' '+width+' '+tab+' '+a[i][0]+' '+k+' '+x[k]+' vs '+y[k]);}}
    if(width===393)for(const [i,p] of pages.entries())await p.screenshot({path:path.join(out,'parity-'+theme+'-'+tab+'-'+(i?'candidate':'accepted')+'.png'),animations:'disabled'});
    report.push({theme,width,tab,passed:true});
   }
  }
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'visual-parity.json'),JSON.stringify({referenceCommit:commit,comparisons:report},null,2));console.log('PASS: accepted production visual geometry, computed style and visible content across 27 theme/viewport/tab cases; canonical game data preserved.');
}finally{await browser.close();fs.unlinkSync(approved);}
})().catch(e=>{console.error(e);process.exitCode=1});
