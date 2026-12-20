
/* Shared transparency UX: theme-independent. Read existing data without mutating it. */
(()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 const dlg=by('info'), data=JSON.parse(by('game-data').textContent), answer=by('answer');
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const append=(p,...nodes)=>{p.append(...nodes);return p;};
 const para=(p,text)=>p.append(el('p',text));
 const title=(p,text)=>p.append(el('h4',text));
 const status=verificationStatus,symbol=verificationSymbol,statusBtn=createVerificationButton;
 const selected=()=>({c:document.querySelector('.cycle.active')?.dataset.cycle||'1',r:by('rebirthSelect').value||'1'});
 // Reuse the live settings and export controls, including their existing event handlers.
 const appearance=dlg.querySelector('.da-theme-setting'), exportButton=by('exportCollection'), close=by('closeInfo');
 const old=Array.from(dlg.querySelectorAll(':scope > p'));
 const sourceLinks=old.find(p=>p.querySelector('a'));
 const general=el('section'),settings=el('section'),verify=el('section');
 const panels={general,settings,verification:verify};
 const labels={general:'General',settings:'Settings',verification:'Data & Verification'};
 const tabs=el('div',undefined,'da-info-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Information sections');
 for(const [key,panel] of Object.entries(panels)){
   const btn=el('button',labels[key],'da-info-tab');btn.type='button';btn.id='da-info-tab-'+key;
   btn.setAttribute('role','tab');btn.setAttribute('aria-controls','da-info-panel-'+key);btn.addEventListener('click',()=>switchTab(key));
   panel.id='da-info-panel-'+key;panel.className='da-info-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',btn.id);
   tabs.append(btn);
 }
 function switchTab(key,focus=false){
   for(const [name,panel] of Object.entries(panels)){
     const active=name===key,btn=by('da-info-tab-'+name);panel.hidden=!active;
     btn.setAttribute('aria-selected',String(active));btn.tabIndex=active?0:-1;
   }
   const scroller=dlg.querySelector('.da-info-scroll');if(scroller)scroller.scrollTop=0;
   if(focus)by('da-info-tab-'+key).focus();
 }
 tabs.addEventListener('keydown',e=>{
   const keys=Object.keys(panels);let i=keys.findIndex(k=>by('da-info-tab-'+k)===document.activeElement);
   if(i<0)return;
   if(e.key==='ArrowRight')i=(i+1)%keys.length;else if(e.key==='ArrowLeft')i=(i+keys.length-1)%keys.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=keys.length-1;else return;
   e.preventDefault();switchTab(keys[i],true);
 });
 title(general,'DroidAtlas');
 para(general,'Industrial Droid Command Terminal · Version 1.2.6');
 title(general,'Rebirth Planner');
 para(general,'Choose your Super Rebirth cycle and Rebirth level to see required droids, minimum variants, Credits and the reported last requirement in that cycle.');
 title(general,'Fusion Recipes');para(general,'Browse all 28 recipes, ordered from lowest to highest reported Default income. Equal incomes keep their previous order. Recipe combinations are IGV; default income is separately cross-validated at published precision.');
 title(general,'Droidex');para(general,'Search, filter and record acquired droids and exact variants.');
 title(settings,'Appearance');settings.append(appearance);title(settings,'Collection backup');para(settings,'Export your saved collection and recovery backup.');settings.append(exportButton);
 const legend=el('div',undefined,'da-verify-legend');
 for(const state of Object.keys(VERIFICATION_STATES)){
   const item=el('span',symbol(state)+' '+status(state),'da-verify-chip '+verificationClass(state));legend.append(item);
 }
 verify.append(legend);
 para(verify,'Verification refers to game data, not your current inventory or historical acquisitions.');
 const audit=data.verificationAudit;
 if(audit){para(verify,'Review: '+audit.reviewedOn+'. '+audit.scope);para(verify,audit.sourceLimitation);}
 function showEvidence(parent,evidence){
   if(!evidence||!audit)return;
   para(parent,evidence.note);
   const list=el('ul');
   for(const id of evidence.sourceIds){
     const src=audit.sources[id];if(!src)continue;
     const a=el('a',src.name);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';
     const item=el('li');item.append(a,' — '+src.scope);list.append(item);
   }parent.append(list);
 }
 const fusion=el('section',undefined,'da-verify-section');fusion.id='da-verify-fusion';title(fusion,'Fusion Recipes');
 fusion.append(el('div','✓ 28 of 28 recipes verified in-game','da-verify-callout is-verified'));
 para(fusion,'All recipe combinations were confirmed accurate in-game on November 28, 2026. Default credits per second are separately cross-validated against published sources at their stated precision; not in-game verified. Fusion droids can now be upgraded and may result from random fusion. Previously, 17 were legacy recipes and 11 additions were community reported for v1.40. This confirmation covers recipe combinations; unrelated roster and variant eligibility claims remain separately tracked.');
 const recipeDetails=el('details'),recipeSummary=el('summary','View all verified recipe names');recipeDetails.append(recipeSummary);
 const recipeList=el('ul',undefined,'da-verified-recipes');for(const c of document.querySelectorAll('#fusionView .fusionResult')){
   const name=c.textContent,income=data.fusionIncome[name],item=el('li'),details=el('details');
   details.append(el('summary',name+' — '+(income?.defaultCreditsPerSecond??'Pending')+' credits/s ('+status(income?.status)+')'));
   if(income?.evidenceNote)para(details,income.evidenceNote);
   showEvidence(details,income?.audit);item.append(details);recipeList.append(item);
 }recipeDetails.append(recipeList);fusion.append(recipeDetails);verify.append(fusion);
 const rb=el('section',undefined,'da-verify-section');rb.id='da-verify-rebirth';title(rb,'Rebirth Planner');
 const rows=Object.values(data.rebirths).flatMap(Object.values);
 const tally=field=>Object.keys(VERIFICATION_STATES).map(s=>status(s)+': '+rows.filter(r=>r[field]===s).length).join(' · ');
 para(rb,'Requirements ('+rows.length+'): '+tally('requirementsStatus')+'.');
 para(rb,'Credits ('+rows.length+'): '+tally('creditsStatus')+'.');
 para(rb,'Player screenshots confirm Path 1 RB8–12, 14–17 and 22–26; Path 4 RB36–42. Path 4 RB41 credit gate was also confirmed directly by the project owner (25.00Qa).');
 para(rb,'Earlier confirmation: credit values through RB27 were reported unchanged in-game. The individual rows are still marked pending in the structured dataset; the narrative and row-level records are retained separately until reconciled.');
 if(audit?.queue?.length){
   const pending=el('details',undefined,'da-verify-callout is-unresolved');pending.append(el('summary','! '+audit.queue.length+' targeted verification cases'));
   for(const q of audit.queue)para(pending,'Path '+q.path+' · RB '+q.rebirth+' · '+q.field+': '+q.action);
   rb.append(pending);
 }
 const selectedInfo=el('div',undefined,'da-verify-selected');selectedInfo.id='da-selected-verification';rb.append(selectedInfo);
 const cycleLabel=el('label','Detailed records by cycle');cycleLabel.htmlFor='da-verify-cycle';
 const cycleSelect=el('select');cycleSelect.id='da-verify-cycle';for(const c of Object.keys(data.rebirths)){const o=el('option','Cycle '+c);o.value=c;cycleSelect.append(o);}
 rb.append(cycleLabel,cycleSelect);
 const table=el('div',undefined,'da-verify-rows');table.id='da-verify-rows';rb.append(table);
 function renderRows(){
   table.replaceChildren();
   const c=cycleSelect.value,vals=data.rebirths[c];
   for(const [n,r] of Object.entries(vals)){
     const detail=el('details',undefined,'da-verify-row');
     const summary=el('summary');summary.append(el('span','RB '+n+' · '+r.credits),el('span',symbol(r.creditsStatus)+' Credits / '+symbol(r.requirementsStatus)+' Req.','da-row-status'));
     summary.setAttribute('aria-label','Rebirth '+n+', credits '+status(r.creditsStatus)+', requirements '+status(r.requirementsStatus));detail.append(summary);
     para(detail,'Credits: '+status(r.creditsStatus)+' · Requirements: '+status(r.requirementsStatus));
     para(detail,'Requirements: '+r.requirements.map(x=>x.droid+' ('+x.variant+')').join(', '));
     if(r.reportedCredits)para(detail,'Reported credits: '+r.reportedCredits.join(' / '));
     if(r.source)para(detail,'Record source: '+r.source);
     if(r.evidenceNote)para(detail,r.evidenceNote);
     if(r.rewardEvidenceNote)para(detail,r.rewardEvidenceNote);
     if(r.requirementsAudit){title(detail,'Requirement evidence');showEvidence(detail,r.requirementsAudit);}
     if(r.creditsAudit){title(detail,'Credit evidence');showEvidence(detail,r.creditsAudit);}
     table.append(detail);
   }
 }
 cycleSelect.addEventListener('change',renderRows);
 function syncSelected(){
   const {c,r}=selected(),row=data.rebirths[c]?.[r];if(!row)return;
   selectedInfo.textContent='Selected: Cycle '+c+' · RB '+r+' — Credits: '+status(row.creditsStatus)+'; Requirements: '+status(row.requirementsStatus)+'.';
   cycleSelect.value=c;renderRows();
 }
 const rules=el('details');rules.append(el('summary','Requirements, selling and Kyber guidance'));
 para(rules,'Minimum variant means that variant or any higher variant. Activated Kyber ranks above Stellar. Minimum color order is Green, Blue, Purple, Yellow; higher colors satisfy lower minimum colors. Scourge satisfies ordinary tier requirements including generic Kyber, but not a specific color (v1.42 community guidance). Inactive Kyber does not satisfy activated Kyber. Confirm in-game before selling.');
 para(rules,'The reported last need covers the selected cycle only. The sell badge number is the last Rebirth where that droid is required; the badge material/color is the minimum variant at that final Rebirth. Sell after completing the number shown, and confirm the next requirement in-game before selling. Consider fusion, income and Scourgedex turn-ins.');
 rb.append(rules);verify.append(rb);
 const dx=el('section',undefined,'da-verify-section');dx.id='da-verify-droidex';title(dx,'Droidex');
 para(dx,'Roster: '+data.roster.length+' entries. Proto-Roller is Legendary. Scourge Prime is Iconic; its class is unknown. Roster completeness and per-droid Scourge eligibility still require in-game verification. B2EMO and B1 Mercenary are community-reported Iconic additions; verified Fusion combinations do not establish unrelated roster claims.');
 para(dx,'Check an entry only after acquiring that exact droid and exact variant. This records historical collection, not current inventory or Scourgedex turn-ins. Higher variants do not imply lower variants. Selling does not clear acquisition history. Scourge is not inferred as acquisition of other variants.');
 if(data.variantStatus)para(dx,data.variantStatus);
 if(audit?.followUp)for(const item of audit.followUp)para(dx,item);
 verify.append(dx);
 const sources=el('section',undefined,'da-verify-section');title(sources,'Sources and provenance');
 para(sources,'Data review '+(audit?.reviewedOn||'2026-12-04')+'; existing RB1–50 dataset. Community tables and official changes separately sourced. Structured dataset: '+data.version+'.');
 if(sourceLinks)sources.append(sourceLinks);
 const knownLinks=new Set([...sources.querySelectorAll('a')].map(a=>a.href));
 const sourceNames={official135:'Official Cycle 6 rework',official136:'Official Scourge rule',official137:'Official Scourge Prime',official140:'Official v1.40 Fusion update',community:'Reported rebirth tables',community140:'Community v1.40 Fusion report'};
 for(const [key,url] of Object.entries(data.sources||{})){if(knownLinks.has(url))continue;const a=el('a',sourceNames[key]||key);a.href=url;a.target='_blank';a.rel='noopener';sources.append(append(el('p'),a));}
 verify.append(sources);
 // Preserve old notes in source/history, not repeated on cards.
 const heading=el('h3','DroidAtlas Information');heading.id='da-info-heading';dlg.setAttribute('aria-labelledby',heading.id);
 const header=el('div',undefined,'da-info-header');
 close.textContent='🙄';close.type='button';close.setAttribute('aria-label','Close information');close.title='Close information';
 header.append(heading,close);
 const body=el('div',undefined,'da-info-scroll');body.append(general,settings,verify);
 dlg.replaceChildren(header,tabs,body);switchTab('general');
 function openData(section){
   syncSelected();switchTab('verification');if(!dlg.open)dlg.showModal();
   requestAnimationFrame(()=>{const target=by('da-verify-'+section);if(target)target.scrollIntoView({block:'start'});by('da-info-tab-verification').focus({preventScroll:true});});
 }
 by('infoBtn').onclick=()=>{syncSelected();switchTab('general');dlg.showModal();};
 const fusionCount=document.querySelector('#fusionView .fusionCount');fusionCount.append(' ',statusBtn('All 28 recipes','verified-ingame','fusion',true));
 // Use the same canonical verification chip and click-through as other data fields.
 for(const row of document.querySelectorAll('#fusionView .fusionIncome'))row.querySelector('.fusionIncomeLabel').append(statusBtn('Default income',row.dataset.incomeStatus,'fusion',true));
 const dxSummary=document.querySelector('#droidexView .dxSummary');dxSummary.append(' ',statusBtn('Roster and variant eligibility','community-preview','droidex',true));
 document.addEventListener('click',event=>{const button=event.target.closest?.('button.da-verify-chip[data-verify-section]');if(button)openData(button.dataset.verifySection);});
 syncSelected();
})();

