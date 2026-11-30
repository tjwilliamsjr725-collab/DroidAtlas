const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync('index.html'),worker=fs.readFileSync('service-worker.js');
assert.deepEqual(html,fs.readFileSync('release/index.html'));assert.deepEqual(html,fs.readFileSync('midnight-preview/index.html'));assert.deepEqual(worker,fs.readFileSync('release/service-worker.js'));
if(process.env.DA_CONSOLIDATION_GATE==='1')assert.equal(hash(html),'bc5652cb3e6e2ec7dd8be3bcba1499b6dd6213958f8beb3a7c98bb75457f46e0','Approved production bytes must be identical during extraction');
const data=JSON.parse(fs.readFileSync('data/game-data.json'));assert.deepEqual(JSON.parse(html.toString().match(/<script id="game-data" type="application\/json">([\s\S]*?)<\/script>/)[1]),data);
assert.equal(data.variants.filter(v=>v==='Kyber Yellow').length,1);
const m=JSON.parse(fs.readFileSync('src/source-manifest.json'));for(const a of Object.values(m.assets))assert.ok(!a.path.startsWith('review-before-deletion/'));for(const b of m.blocks)assert.ok(!b.path.startsWith('review-before-deletion/'));
console.log('PASS: standalone build parity, canonical data, quarantine isolation, SHA256 '+hash(html));
