const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync('index.html'),worker=fs.readFileSync('service-worker.js');
assert.deepEqual(html,fs.readFileSync('release/index.html'));assert.deepEqual(html,fs.readFileSync('midnight-preview/index.html'));assert.deepEqual(worker,fs.readFileSync('release/service-worker.js'));
const data=JSON.parse(fs.readFileSync('data/game-data.json'));assert.deepEqual(JSON.parse(html.toString().match(/<script id="game-data" type="application\/json">([\s\S]*?)<\/script>/)[1]),data);
assert.equal(data.variants.filter(v=>v==='Kyber Yellow').length,1);
const m=JSON.parse(fs.readFileSync('src/source-manifest.json'));for(const a of Object.values(m.assets))assert.ok(!a.path.startsWith('review-before-deletion/'));for(const b of m.blocks)assert.ok(!b.path.startsWith('review-before-deletion/'));
console.log('PASS: standalone build parity, canonical data, quarantine isolation, SHA256 '+hash(html));

/* Preview startup is isolated from production preferences. Test the real engine in a minimal DOM. */
const {applyPreviewTheme}=require('../tools/preview-theme.cjs'),vm=require('node:vm');
const raw='<html><head></head><body><select><option value="default">Default</option><option value="beskar">Beskar</option><option value="gold">Gold</option></select></body></html>';
assert.equal(applyPreviewTheme(raw,'beskar',{}),raw);
assert.equal(applyPreviewTheme(raw,'beskar',{VERCEL_ENV:'production'}),raw);
assert.match(applyPreviewTheme(raw,'beskar',{VERCEL_ENV:'preview'}),/<meta name="droidatlas-preview-theme" content="beskar">/);
assert.throws(()=>applyPreviewTheme(raw,'not-registered',{VERCEL_ENV:'preview'}));
const source=fs.readFileSync('src/shared/46-da-theme-engine.js','utf8');
function exerciseTheme(preview,saved){
 let stored=saved,current,change;
 const choice={options:['default','beskar','gold'].map(value=>({value,hasAttribute:()=>false})),value:'',addEventListener:(event,fn)=>{assert.equal(event,'change');change=fn;}};
 const panel={hidden:true},count={firstChild:{textContent:''}},filter={value:'All',closest:()=>panel,append(){},addEventListener(event,fn){assert.equal(event,'change');this.apply=fn;}};
 const group={hidden:false,querySelector:()=>({textContent:'Common'}),querySelectorAll:()=>[{}]};
 const fusion={querySelector:()=>count,querySelectorAll:()=>[group]};
 const document={documentElement:{toggleAttribute(){},setAttribute(name,v){if(name==='data-da-theme')current=v;}},getElementById:id=>({'da-theme-choice':choice,'fusionView':fusion,'da-fusion-rarity':filter}[id]||null),querySelector:()=>preview?{content:preview}:null,createElement:()=>({})};
 const localStorage={getItem:()=>stored,setItem:(k,v)=>{assert.equal(k,'droidatlas-theme-v1');stored=v;}};
 vm.runInNewContext(source,{document,localStorage});
 assert.equal(panel.hidden,false);assert.equal(count.firstChild.textContent,'1 known recipes');filter.value='Common';filter.apply();assert.equal(group.hidden,false);assert.equal(count.firstChild.textContent,'1 of 1 recipes');
 return {initial:current,switchTo(id){choice.value=id;change();return {current,stored}}};
}
let preview=exerciseTheme('beskar','gold');assert.equal(preview.initial,'beskar');assert.deepEqual(preview.switchTo('default'),{current:'default',stored:'gold'});
let live=exerciseTheme(null,'gold');assert.equal(live.initial,'gold');assert.deepEqual(live.switchTo('beskar'),{current:'beskar',stored:'beskar'});
assert.equal(exerciseTheme('invalid','gold').initial,'gold');
assert.equal(exerciseTheme(null,null).initial,'default');
console.log('PASS: preview default injection, theme override, manual selection and production preference isolation');

const assembled=html.toString(),activePreview=JSON.parse(fs.readFileSync('package.json','utf8')).droidatlas.previewTheme;
assert.ok(!/<meta\s+[^>]*\bname=["']droidatlas-preview-theme["'][^>]*>/i.test(assembled),'Normal CI build contains no preview override');
assert.ok(assembled.includes('meta[name="droidatlas-preview-theme"]'),'Assembled app contains the reader that caused the original false positive');
const injected=applyPreviewTheme(assembled,activePreview,{VERCEL_ENV:'preview'});
const tags=injected.match(/<meta\s+[^>]*\bname=["']droidatlas-preview-theme["'][^>]*>/gi)||[];
assert.deepEqual(tags,['<meta name="droidatlas-preview-theme" content="'+activePreview+'">']);
assert.throws(()=>applyPreviewTheme(injected,activePreview,{VERCEL_ENV:'preview'}),/Duplicate preview configuration/);
assert.equal(applyPreviewTheme(assembled,activePreview,{VERCEL_ENV:'production'}),assembled);
console.log('PASS: exact assembled HTML preview injection and duplicate tag rejection');
