const assert=require('node:assert/strict'),{classify}=require('../tools/ci-plan.cjs');
const c=(paths,opts)=>classify(paths,opts);
assert.equal(c(['docs/README.md']).level,'documentation');
assert.equal(c(['README.md'],{production:true}).level,'documentation');
assert.deepEqual(c(['themes/christmas-command/48-da-fusion-chalkboards.js','docs/README.md']).groups,['integrity','focused']);
assert.equal(c(['themes/christmas-command/48-da-fusion-chalkboards.js']).theme,'christmas-command');
assert.equal(c(['themes/default/01-base-style.css']).level,'integrated');
// Workshop Paint is a family directory, not a registered selectable theme.
for(const file of ['64-da-workshop-paint.css','65-da-gold-material.css','66-da-diamond-material.css','67-da-rainbow-material.css','future-material.css']){
 const result=c(['themes/workshop-paint/'+file,'docs/INTEGRATION_CONTINUITY_AAR.md']);
 assert.equal(result.level,'integrated',file);assert.equal(result.theme,null,file);assert.deepEqual(result.groups,['integrity','browser','storage'],file);
}
assert.equal(c(['themes/workshop-paint/67-da-rainbow-material.css'],{production:true}).level,'full');
assert.equal(c(['themes/workshop-paint/67-da-rainbow-material.css'],{manual:'full'}).level,'full');
assert.equal(c(['themes/christmas-command/a.css','themes/midnight-celebration/b.css']).level,'integrated');
assert.equal(c(['src/shared/x.js']).level,'integrated');
for(const p of ['src/core/x.js','src/source-manifest.json','src/app.html','data/game-data.json','assets/embedded/a.png','src/service-worker.js','index.html','release/index.html','tests/a.cjs','tools/a.cjs','.github/workflows/a.yml','docs/SOURCE_DISPOSAL_INVENTORY.json','unknown.txt'])assert.equal(c([p]).level,'full',p);
assert.equal(c(['themes/christmas-command/a.css'],{production:true}).level,'full');
assert.equal(c(['themes/christmas-command/a.css'],{manual:'integrated'}).level,'integrated');
assert.equal(c(['data/game-data.json'],{manual:'integrated'}).level,'full');
assert.equal(c(['README.md'],{manual:'full'}).level,'full');
assert.equal(c(['README.md'],{stage:true}).level,'full');
assert.ok(c(['README.md'],{manual:'equivalence'}).groups.includes('equivalence'));
assert.equal(c([]).level,'full');
console.log('PASS: documentation, isolated theme, shared, risk fallback, production, manual escalation and staging classification');
