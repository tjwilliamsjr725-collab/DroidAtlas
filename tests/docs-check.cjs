const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const plan=JSON.parse(fs.readFileSync('validation-plan.json','utf8'));
assert.equal(plan.level,'documentation');assert.ok(plan.changed.length&&plan.changed.every(p=>/\.md$/i.test(p)),'Documentation-only scope contains application inputs');
for(const file of plan.changed){if(!fs.existsSync(file))continue;const text=fs.readFileSync(file,'utf8');assert.ok(text.trim(),'Empty documentation '+file);for(const m of text.matchAll(/\]\(([^)\s]+)\)/g)){const href=m[1];if(/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(href))continue;const target=decodeURIComponent(href.split('#')[0]);if(target)assert.ok(fs.existsSync(path.resolve(path.dirname(file),target)),'Missing local link in '+file+': '+href);}}
console.log('PASS: documentation-only scope and relative links');
