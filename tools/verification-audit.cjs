'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const STATES=['verified-ingame','verified-official','cross-validated','community-preview','conflicting-community'];
const requirementKey=rs=>rs.map(r=>r.droid+'::'+r.variant).sort().join('|');
const normalizeName=s=>String(s).toLowerCase().replace(/\s*\([^)]*\)/g,'').replace(/[^a-z0-9]/g,'');
function normalizeTier(s){return String(s).trim().toLowerCase().replace(/^base$/,'default').replace(/^(green|blue|purple|yellow|red) kyber$/,'kyber $1');}
function observationKey(rs){assert.equal(rs.length,3,'Exactly three requirements expected');return rs.map(r=>normalizeName(r.droid)+'::'+normalizeTier(r.variant)).sort().join('|');}
function creditKey(s){
 const m=String(s).trim().match(/^(\d+)(?:\.(\d+))?\s*(K|M|B|T|Qa|Qi|Qt)?$/i);if(!m)return null;
 const scales={'':0,k:3,m:6,b:9,t:12,qa:15,qi:18,qt:18};
 const fraction=m[2]||'',power=scales[(m[3]||'').toLowerCase()]-fraction.length;
 if(power<0)return null;
 return (BigInt(m[1]+fraction)*10n**BigInt(power)).toString();
}
function verifyAudit(data){
 const a=data.verificationAudit;assert.ok(a&&a.policyVersion===1,'Missing validation policy');
 assert.match(a.reviewedOn,/^\d{4}-\d{2}-\d{2}$/);assert.ok(a.scope&&a.sourceLimitation);
 const suspicious=[];
 const totals={requirements:{},credits:{},fusionIncome:{}};
 function check(state,ev,value,id,kind){
   assert.ok(STATES.includes(state),'Unsupported status: '+id);totals[kind][state]=(totals[kind][state]||0)+1;
   if(state==='cross-validated'||state==='conflicting-community'||state==='verified-official'){
     assert.ok(ev&&ev.note&&Array.isArray(ev.sourceIds),'Evidence missing '+id);
     assert.equal(ev.valueKey,value,'Stale evidence: canonical value changed '+id);
     assert.equal(new Set(ev.sourceIds).size,ev.sourceIds.length,'Duplicate sources '+id);
     assert.ok(ev.sourceIds.length>=(state==='cross-validated'?2:1),'Insufficient publication citations '+id);
     for(const id of ev.sourceIds){const s=a.sources[id];assert.ok(s?.name&&s.scope&&/^https:\/\//.test(s.url),'Missing source '+id);}
   }
   if(state==='conflicting-community')suspicious.push(id);
 }
 for(const [p,rows] of Object.entries(data.rebirths))for(const [n,row] of Object.entries(rows)){
   check(row.requirementsStatus,row.requirementsAudit,requirementKey(row.requirements),p+'/'+n+'/requirements','requirements');
   check(row.creditsStatus,row.creditsAudit,row.credits,p+'/'+n+'/credits','credits');
   if(row.requirementsStatus==='verified-ingame'||row.creditsStatus==='verified-ingame')assert.ok(row.source&&row.evidenceNote,'IGV provenance missing '+p+'/'+n);
 }
 for(const [name,row] of Object.entries(data.fusionIncome))check(row.status,row.audit,String(row.defaultCreditsPerSecond),'fusion/'+name,'fusionIncome');
 assert.deepEqual(a.queue.map(q=>q.path+'/'+q.rebirth+'/'+q.field).sort(),suspicious.sort(),'Queue must cover every unresolved field exactly once');
 assert.ok(a.queue.every(q=>q.action&&q.status==='conflicting-community'));
 return {reviewedOn:a.reviewedOn,scope:a.scope,totals,queue:a.queue,followUp:a.followUp,sourceLimitation:a.sourceLimitation};
}
// Read-only review of fresh observations; not a promotion or scraper.
// The scheduled watch supplies dated/versioned observations from public pages.
// Exact Green is never silently treated as generic Kyber; reviewers resolve eligibility scope separately.
function compareObservations(data,observations){
 assert.ok(Array.isArray(observations),'Observation array required');
 const results=[];
 for(const o of observations){
   assert.ok(/^https:\/\//.test(o.source)&&/^\d{4}-\d{2}-\d{2}$/.test(o.observedOn)&&typeof o.version==='string'&&o.version,'Source URL, date and version required');
   const row=data.rebirths[String(o.path)]?.[String(o.rebirth)];
   if(!row){results.push({path:o.path,rebirth:o.rebirth,source:o.source,result:'no-canonical-row'});continue;}
   const result={path:o.path,rebirth:o.rebirth,source:o.source,observedOn:o.observedOn,version:o.version};
   if(o.requirements)result.requirements=observationKey(o.requirements)===observationKey(row.requirements)?'match':'review-conflict';
   if(o.credits!==undefined){const a=creditKey(row.credits),b=creditKey(o.credits);result.credits=a===null||b===null?'review-precision-or-missing':a===b?'match':'review-conflict';}
   results.push(result);
 }return results;
}
if(require.main===module){
 const data=JSON.parse(fs.readFileSync(path.join(ROOT,'data/game-data.json'),'utf8'));
 const args=process.argv.slice(2);if(args.length&&!(args.length===2&&args[0]==='--observations'))throw Error('Usage: npm run audit:data -- [--observations review.json]');
 const report=verifyAudit(data);
 if(args.length)report.observations=compareObservations(data,JSON.parse(fs.readFileSync(args[1],'utf8')));
 console.log(JSON.stringify(report,null,2));
}
module.exports={verifyAudit,compareObservations,creditKey,observationKey,requirementKey};
