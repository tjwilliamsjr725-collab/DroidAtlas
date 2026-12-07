const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
process.chdir(path.join(__dirname,'..'));
const read=p=>fs.readFileSync(p,'utf8'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.posix.join(p,e.name)):[path.posix.join(p,e.name)]);
const manifest=JSON.parse(read('src/source-manifest.json')),blocks=manifest.blocks,assets=manifest.assets;
const files=[...walk('src'),...walk('themes'),...walk('data'),...walk('assets')];
const expected=new Set(['data/fusion-recipes.json','src/app.html','src/source-manifest.json','src/service-worker.js','assets/pwa/manifest.webmanifest','assets/pwa/icon-192.png','assets/pwa/icon-512.png','themes/default/README.md','themes/christmas-command/README.md','themes/midnight-celebration/README.md','themes/cupids-cantina/README.md','themes/beskar/README.md',...blocks.map(b=>b.path),...Object.values(assets).map(a=>a.path)]);
assert.deepEqual(files.sort(),[...expected].sort(),'Unreferenced or missing source/asset file');
assert.equal(new Set(blocks.map(b=>b.path)).size,blocks.length,'Duplicate source block paths');
assert.equal(new Set(Object.values(assets).map(a=>a.path)).size,Object.keys(assets).length,'Duplicate asset paths');
let shell=read('src/app.html');for(const b of blocks){assert.equal(shell.split(b.token).length,2,'Unused or duplicate source token '+b.token);shell=shell.replace(b.token,()=>read(b.path));}
const found=new Set(shell.match(/@@DA_ASSET_[a-f0-9]{64}_[A-Za-z0-9+.-]+@@/g)||[]);
assert.deepEqual([...found].sort(),Object.keys(assets).sort(),'Unused or missing embedded asset token');
for(const [token,a] of Object.entries(assets)){const expectedHash=token.match(/[a-f0-9]{64}/)[0];assert.equal(hash(fs.readFileSync(a.path)),expectedHash,'Embedded asset corrupted '+a.path);}
const data=JSON.parse(read('data/game-data.json')),core=read('src/core/43-core-script.js');
const generated=read('index.html');
const cards=[...generated.matchAll(/<section class="fusionCard da-standard-recipe">([\s\S]*?)<\/section>/g)].map(m=>({name:m[1].match(/class="fusionResult">([^<]+)</)[1],ingredients:[...m[1].matchAll(/class="ingredient">([^<]+)</g)].map(m=>m[1])}));
const recipes=JSON.parse(read('data/fusion-recipes.json'));
assert.equal(cards.length,28);assert.equal(recipes.length,28);assert.deepEqual(cards.map(c=>({name:c.name,ingredients:c.ingredients})),recipes.map(r=>({name:r.name,ingredients:r.ingredients})));assert.ok(core.includes('Object.fromEntries([...document.querySelectorAll'), 'Recipe lookup must derive from generated canonical markup');
assert.doesNotMatch(generated, /class="dxFilters"|class="dxFilter(?: |")|class="fusionArrow"|class="minimum"|data-da-compact=|dataset\.daCompact|dataset\.selection/,'Retired runtime controls returned');
assert.equal(data.roster.length,114);assert.equal(data.variants.length,13);assert.equal(Object.values(data.rebirths).flatMap(Object.values).length,300);
assert.equal(Object.keys(data.fusionIncome).length,28);assert.ok(recipes.every((r,i)=>Number.isFinite(data.fusionIncome[r.name].defaultCreditsPerSecond)&&(!i||data.fusionIncome[r.name].defaultCreditsPerSecond>=data.fusionIncome[recipes[i-1].name].defaultCreditsPerSecond)));for(const rs of Object.values(data.rebirths)){assert.equal(Object.keys(rs).length,50);for(const row of Object.values(rs)){assert.equal(row.requirements.length,3);for(const req of row.requirements){assert.ok(data.roster.some(x=>x.name===req.droid));assert.ok(['Default','Gold','Diamond','Rainbow','Beskar','Galactic','Stellar','Kyber','Kyber Blue','Kyber Purple','Kyber Yellow'].includes(req.variant));}}}assert.equal(Object.values(data.rebirths).flatMap(Object.values).filter(r=>r.requirementsStatus==='verified-ingame').length,21);assert.equal(Object.values(data.rebirths).flatMap(Object.values).filter(r=>r.creditsStatus==='verified-ingame').length,21);assert.equal(data.rebirths['4']['41'].creditsStatus,'verified-ingame');assert.equal(data.rebirths['4']['41'].credits,'25Qa');
for(const name of ['OPT-AR','AXI-POD'])assert.ok(core.includes(name),'Retain historical name alias');
const old=JSON.parse(read('docs/SOURCE_DISPOSAL_INVENTORY.json'));const disposed=[...old.removedFiles,...(old.additionalDisposal?.removedFiles||[])];for(const f of disposed){if(!fs.existsSync(f.path))continue;const bytes=fs.readFileSync(f.path);const gitSha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.notEqual(gitSha,f.sha,'Previously disposed file returned unchanged: '+f.path);}
assert.ok(!fs.existsSync('tools/extract-approved-source.cjs')&&!fs.existsSync('SIDE-PROJECT.md'),'Obsolete bootstrap or side-project plan returned');
const fixtureTests=['tests/release.cjs','tests/midnight-release.cjs','tests/midnight.cjs'].map(read).join('\n');
for(const f of walk('baseline'))assert.ok(fixtureTests.includes(f),'Unreferenced historical fixture: '+f);
const report={sourceBlocks:blocks.length,embeddedAssets:found.size,unreferencedSourceAssets:0,previousDisposalRecordsChecked:disposed.length,verifiedFusionRecords:cards.length,rebirthRows:300,roster:114,variantTypes:13,compatibilityFixtures:walk('baseline'),runtimeRefactor:['Direct dropdown state','Direct Rebirth verification rendering','Canonical Fusion recipe data','Retired selectors removed'],protected:['Historical storage keys, alias mappings, backup and corrupt-state logic','Evidence fields, source citations, verified and unresolved data','Approved original artwork and migration fixtures']};
fs.mkdirSync('midnight-preview',{recursive:true});fs.writeFileSync('midnight-preview/source-audit.json',JSON.stringify(report,null,2)+'\n');
console.log('PASS: source/asset reference audit, embedded hashes, all 28 canonical Fusion records agree, disposed file versions absent, migration fixtures referenced.');

/* Approved-capability floor: removal requires explicit owner authorization. */
const approvedThemes=['default','red','yellow','blue','worker-green','battle-orange','astromech-purple','gold','diamond','rainbow','beskar','midnight-celebration','cupids-cantina','christmas-command'];
const themeSelect=generated.match(/<select id="da-theme-choice"[^>]*>([\s\S]*?)<\/select>/);assert.ok(themeSelect,'Appearance selector missing');assert.deepEqual([...themeSelect[1].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),approvedThemes,'Approved theme inventory changed');
for(const id of ['da-diamond-material','da-rainbow-material','da-beskar-forge'])assert.ok(blocks.some(b=>b.id===id),'Approved theme source missing '+id);
assert.equal((generated.match(/id="da-fusion-rarity"/g)||[]).length,1,'Approved shared Fusion filter missing or duplicated');

/* Visible default income must come from canonical records, not a duplicate list. */
const incomeRows=[...generated.matchAll(/<div class="fusionIncome" data-credits-per-second="([^"]+)" data-income-status="([^"]+)"><span class="fusionIncomeLabel">([^<]+)<\/span><span class="fusionIncomeValue">([^<]+)<\/span><\/div>/g)];
assert.equal(incomeRows.length,recipes.length,'One default income line per recipe');
for(let i=0;i<recipes.length;i++){const expected=data.fusionIncome[recipes[i].name];assert.equal(Number(incomeRows[i][1]),expected.defaultCreditsPerSecond);assert.equal(incomeRows[i][2],expected.status);assert.equal(incomeRows[i][3],'Default');assert.equal(incomeRows[i][4],new Intl.NumberFormat('en-US',{maximumFractionDigits:20}).format(expected.defaultCreditsPerSecond)+' credits/s');}

/* AT145 shared branding phase: exact master asset and installed-icon sources. */
const at145Master='28469c979ef274f2c608a604f21f5edbda07d46df7dc65bc590001dac2a583e6';
assert.ok(found.has('@@DA_ASSET_'+at145Master+'_png@@'),'AT145 master emblem missing');
assert.ok(!found.has('@@DA_ASSET_4e1272e3af8a573c7a277b33bf9f8641dc6839f3b30fe93bac8034fd96c3cdfe_png@@'),'Legacy astromech header/stamp asset returned');
for(const p of ['src/app.html','themes/workshop-paint/65-da-gold-material.css','themes/workshop-paint/66-da-diamond-material.css'])assert.ok(read(p).includes('@@DA_ASSET_'+at145Master+'_png@@'),'Shared AT145 emblem missing in '+p);
for(const [name,expectedHash] of [['icon-192.png','c34ce38fad1c296631742d66658c836fd969e9a345e65ba0316b1a9820c5acfa'],['icon-512.png','e09faedb97509740f9fc8b50633bde39aa441bf436079650f9ca265c6bca65df']]){const original=fs.readFileSync('assets/pwa/'+name);assert.equal(hash(original),expectedHash,'AT145 installed icon mismatch '+name);for(const dest of [name,'release/'+name])assert.deepEqual(fs.readFileSync(dest),original,'Generated icon drift '+dest);}
