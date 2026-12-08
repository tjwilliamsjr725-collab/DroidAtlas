const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const docs=p=>/\.md$/i.test(p);
const seasonal=p=>/^themes\/([^/]+)\/[^/]+\.(css|js)$/.exec(p);
const shared=p=>/^src\/shared\/[^/]+\.(css|js)$/.test(p);
const ranks={documentation:0,focused:1,integrated:2,full:3};
function classify(paths,{production=false,manual='auto',stage=false}={}){
 const changed=[...new Set(paths)],app=changed.filter(p=>!docs(p));
 let level,theme=null,reason;
 if(!app.length&&changed.length){level='documentation';reason='Markdown documentation only';}
 else if(!app.length){level='full';reason='No reliable changed-path evidence';}
 else if(production){level='full';reason='Production application change';}
 else if(app.every(p=>seasonal(p))&&new Set(app.map(p=>seasonal(p)[1])).size===1&&!['default','workshop-paint'].includes(seasonal(app[0])[1])){
  level='focused';theme=seasonal(app[0])[1];reason='One seasonal theme; no shared source, assets or data changed';
 }else if(app.every(p=>seasonal(p)||shared(p))){
  level='integrated';reason='Shared, Workshop Paint family, default or multiple theme modules changed';
 }else{level='full';reason='Core, data, assets/manifest, build, tests, workflow, generated output or unknown path';}
 if(stage||manual==='equivalence'){level='full';reason=stage?'Explicit staging requires full validation':'Requested exact reference equivalence';}
 else if(manual!=='auto'){if(!['integrated','full'].includes(manual))throw Error('Invalid manual scope');if(ranks[manual]>ranks[level]){level=manual;reason='Manual escalation: '+manual;}}
 if(level!=='focused')theme=null;
 const groups=level==='documentation'?['documentation']:level==='focused'?['integrity','focused']:level==='integrated'?['integrity','browser','storage']:['integrity','browser','storage','migration',...(manual==='equivalence'?['equivalence']:[])];
 return {level,theme,reason,groups,changed,production,stage};
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:8*1024*1024}).trim();
function changedPaths(event,name,ref){
 let head,base;
 if(name==='pull_request'){head=event.pull_request.head.sha;base=git('merge-base',event.pull_request.base.sha,head);}
 else if(name==='push'){head=event.after;if(!event.before||/^0+$/.test(event.before)){base=git('merge-base','origin/main',head);}else{base=event.before;}}
 else if(name==='workflow_dispatch'){head=git('rev-parse','HEAD');base=git('merge-base','origin/main',head);}
 else throw Error('Unknown event');
 return git('diff','--no-renames','--name-only','-z',base,head).split('\0').filter(Boolean);
}
if(require.main===module){
 const event=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),name=process.env.GITHUB_EVENT_NAME,ref=process.env.GITHUB_REF;
 const manual=name==='workflow_dispatch'?(event.inputs?.scope||'auto'):'auto',stage=name==='workflow_dispatch'&&event.inputs?.stage_generated==='true';
 const production=ref==='refs/heads/main'||(name==='pull_request'&&event.pull_request.base.ref==='main');
 if(stage&&(production||!ref.startsWith('refs/heads/')))throw Error('Staging permitted only on non-production branches');
 let paths,plan;try{paths=changedPaths(event,name,ref);plan=classify(paths,{production,manual,stage});}catch(e){console.warn('Cannot safely classify changes:',e.message);plan=classify([],{production,manual:'full',stage});if(manual==='equivalence')plan.groups.push('equivalence');}
 console.log(JSON.stringify(plan,null,2));fs.appendFileSync(process.env.GITHUB_OUTPUT,'level='+plan.level+'\n'+'theme='+(plan.theme||'')+'\n'+'matrix='+JSON.stringify({group:plan.groups})+'\n'+'stage='+stage+'\n'+'production='+production+'\n');
 fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Validation plan\n\n**'+plan.level+'** — '+plan.reason+'\n\nGroups: '+plan.groups.join(', ')+'\n\n');
 fs.writeFileSync('validation-plan.json',JSON.stringify(plan,null,2)+'\n');
}
module.exports={classify};
