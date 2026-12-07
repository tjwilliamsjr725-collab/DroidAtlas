const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));const m=JSON.parse(fs.readFileSync('src/source-manifest.json','utf8'));
const read=p=>fs.readFileSync(p,'utf8');let html=read('src/app.html');
const {renderFusionGroups}=require('./render-fusion.cjs');const recipes=JSON.parse(read('data/fusion-recipes.json'));assert.equal(html.split('@@DA_FUSION_GROUPS@@').length,2);html=html.replace('@@DA_FUSION_GROUPS@@',()=>renderFusionGroups(recipes,JSON.parse(read('data/game-data.json')).fusionIncome));
const assets=s=>s.replace(/@@DA_ASSET_[a-f0-9]{64}_[A-Za-z0-9+.-]+@@/g,token=>{const a=m.assets[token];assert.ok(a,'Unknown asset '+token);return 'data:'+a.mime+';base64,'+fs.readFileSync(a.path).toString('base64');});
for(const b of m.blocks){assert.equal(html.split(b.token).length,2,'Block must occur exactly once: '+b.path);html=html.replace(b.token,()=>read(b.path));}
html=assets(html);
const {applyPreviewTheme}=require('./preview-theme.cjs');
html=applyPreviewTheme(html,JSON.parse(read('package.json')).droidatlas?.previewTheme,process.env);assert.ok(!html.includes('@@DA_BLOCK_')&&!html.includes('@@DA_ASSET_'),'Unresolved source token');
for(const dir of ['.','release','midnight-preview']){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html);if(dir==='midnight-preview')continue;fs.copyFileSync('src/service-worker.js',path.join(dir,'service-worker.js'));for(const name of ['manifest.webmanifest','icon-192.png','icon-512.png'])fs.copyFileSync('assets/pwa/'+name,path.join(dir,name));}
console.log('Built current production directly from editable source; no historical baseline or binary delta required.');
