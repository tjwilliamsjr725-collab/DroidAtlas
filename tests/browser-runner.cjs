// Full browser regression with bounded suite execution and live logs.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
for(const [file,minutes] of [['midnight.cjs',4],['christmas.cjs',4],['theme-smoke.cjs',14]]){
 const started=Date.now();
 console.log('[suite] START '+file+' (limit '+minutes+' minutes)');
 const result=spawnSync(process.execPath,[path.join(__dirname,file)],{
  stdio:'inherit',timeout:minutes*60_000,killSignal:'SIGKILL',
  env:{...process.env,DA_FOCUSED_THEME:''}
 });
 const elapsed=((Date.now()-started)/1000).toFixed(1)+'s';
 if(result.error||result.status!==0){
  console.error('[suite] FAIL '+file+' after '+elapsed+' '+(result.error?.message||result.signal||'exit '+result.status));
  process.exit(result.error?.code==='ETIMEDOUT'?124:(result.status||1));
 }
 console.log('[suite] PASS '+file+' ('+elapsed+')');
}
console.log('[suite] PASS full browser regression');
