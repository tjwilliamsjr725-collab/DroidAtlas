const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');process.chdir(root);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const expected='bc5652cb3e6e2ec7dd8be3bcba1499b6dd6213958f8beb3a7c98bb75457f46e0';
const approved=fs.readFileSync('index.html');assert.equal(sha(approved),expected);assert.deepEqual(approved,fs.readFileSync('release/index.html'));
assert.ok(!fs.existsSync('src/app.html'),'Already consolidated');
const review='review-before-deletion', inventory=[];
function move(p,reason){if(!fs.existsSync(p))return;const dest=review+'/'+p;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.renameSync(p,dest);inventory.push({path:p,reviewPath:dest,reason});}
for(const p of ['src','themes','production-update','patches'])move(p,'Superseded implementation or working data; retain original bytes pending disposal review.');
for(const p of fs.readdirSync('tools').filter(x=>/^(apply-christmas|build-crystal-test|build-midnight-preview|build-production|build-release|stage-midnight-release|validate-data)\.cjs$/.test(x)))move('tools/'+p,'Historical build or validator tied to superseded source.');
for(const p of fs.readdirSync('.github/workflows').filter(x=>x!=='source-consolidation.yml'))move('.github/workflows/'+p,'Historical workflow; disabled to prevent obsolete builds overwriting current production.');
for(const p of ['tests/plaques.cjs','tests/regression.cjs','tests/release.cjs','tests/plaque-audit.json','tests/release-validation.json'])move(p,'Historical validation tied to superseded candidate; retain as evidence and test-porting reference.');
for(const p of ['artwork'])move(p,'Concept artwork and source masters: not referenced by the consolidated build; retain for owner review; original art may be historically significant.');
for(const p of ['baseline/github-production-1.2.html','baseline/production-1.2-service-worker.js'])move(p,'Historical upgrade fixture retained for porting earlier upgrade tests; not used by current Christmas-to-Midnight suite.');
function write(p,s){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);}
const assetMap={},blocks=[];let count=0;
function externalize(s){return s.replace(/data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)/g,(whole,kind,encoded)=>{
 const bytes=Buffer.from(encoded,'base64');if(bytes.toString('base64')!==encoded)return whole;
 const id=sha(bytes),ext=({'svg+xml':'svg','jpeg':'jpg'})[kind]||kind;
 const p='assets/embedded/'+id+'.'+ext;
 if(!fs.existsSync(p))write(p,bytes);
 const token='@@DA_ASSET_'+id+'_'+kind+'@@';assetMap[token]={path:p,mime:'image/'+kind};return token;
 });}
function target(tag,id){
 if(id==='game-data')return 'data/game-data.json';
 const ext=tag==='style'?'css':'js';
 const folder=id.startsWith('da-christmas')||/^da-(rbp-|fusion-title-lights|fusion-chalkboards)/.test(id)?'themes/christmas-command':id.startsWith('da-midnight')?'themes/midnight-celebration':id.startsWith('shared-')||/^da-(theme-engine|appearance-setting|collected-artwork)/.test(id)?'src/shared':'themes/default';
 return folder+'/'+String(++count).padStart(2,'0')+'-'+id+'.'+ext;
}
let shell=approved.toString('utf8').replace(/<(style|script)\b([^>]*)>([\s\S]*?)<\/\1>/g,(whole,tag,attrs,body)=>{
 const id=(attrs.match(/\bid="([^"]+)"/)||[])[1]|| (tag==='style'?'base-style':'core-script');
 let p=target(tag,id);if(tag==='script'&&!attrs.includes('id='))p='src/core/'+path.basename(p);
 const token='@@DA_BLOCK_'+blocks.length+'@@';write(p,externalize(body));blocks.push({token,path:p,tag,id});
 return '<'+tag+attrs+'>'+token+'</'+tag+'>';
});
shell=shell.replace(/<section class="fusionGroup">[\s\S]*?<\/section>/g,body=>{const p='data/fusion/group-'+(blocks.length+1)+'.html',token='@@DA_BLOCK_'+blocks.length+'@@';write(p,externalize(body));blocks.push({token,path:p,tag:'html',id:'fusion-recipes'});return token;});
write('src/app.html',externalize(shell));write('src/source-manifest.json',JSON.stringify({schema:1,blocks,assets:assetMap},null,2)+'\n');
write('src/service-worker.js',fs.readFileSync('service-worker.js'));
for(const p of ['manifest.webmanifest','icon-192.png','icon-512.png'])write('assets/pwa/'+p,fs.readFileSync(p));
for(const theme of ['default','christmas-command','midnight-celebration'])write('themes/'+theme+'/README.md','# '+theme+'\n\nEditable ordered theme modules are assembled according to src/source-manifest.json. Preserve cascade and script execution order. Shared behavior belongs in src/shared, not seasonal CSS.\n');
write(review+'/INVENTORY.json',JSON.stringify(inventory,null,2)+'\n');
write(review+'/README.md','# Quarantine — owner review before disposal\n\nThese original tracked files were relocated, not destroyed. The active build must not reference this directory. Preserve historical evidence and reusable artwork unless the owner explicitly authorizes deletion. Original paths and reasons are listed in INVENTORY.json; Git history and the production rollback commit also remain intact.\n');
const pkg=JSON.parse(fs.readFileSync('package.json'));pkg.scripts={build:'node tools/build-consolidated.cjs',test:'node tools/build-consolidated.cjs && node tests/consolidated.cjs && node tests/midnight.cjs && node tests/midnight-release.cjs && node tests/christmas.cjs','test:midnight':'npm test'};write('package.json',JSON.stringify(pkg,null,2)+'\n');
console.log('Extracted',blocks.length,'ordered source blocks and',Object.keys(assetMap).length,'deduplicated asset tokens; quarantined',inventory.length,'paths.');
