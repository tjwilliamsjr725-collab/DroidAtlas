
/* Shared transparency UX: theme-independent. Read existing data without mutating it. */
(()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 const dlg=by('info'), data=JSON.parse(by('game-data').textContent), answer=by('answer');
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const append=(p,...nodes)=>{p.append(...nodes);return p;};
 const para=(p,text)=>p.append(el('p',text));
 const title=(p,text)=>p.append(el('h4',text));
 const status=s=>s==='verified-ingame'?'Verified in-game':s==='conflicting-community'?'Unresolved':'Pending verification';
 const symbol=s=>s==='verified-ingame'?'✓':s==='conflicting-community'?'!':'◷';
 const selected=()=>({c:document.querySelector('.cycle.active')?.dataset.cycle||'1',r:by('rebirthSelect').value||'1'});
 const statusBtn=(label,state,section,compact=false)=>{
   const full=label+': '+status(state);
   const btn=el('button',symbol(state)+(compact?'':' '+label),'da-verify-chip '+(state==='verified-ingame'?'is-verified':state==='conflicting-community'?'is-unresolved':'is-pending'));
   btn.type='button';btn.title=full+' — open Data & Verification';btn.setAttribute('aria-label',full+' — open Data & Verification');
   btn.dataset.verifyState=state;btn.dataset.verifySection=section;
   btn.addEventListener('click',()=>openData(section));return btn;
 };
 // Reuse the live settings and export controls, including their existing event handlers.
 const appearance=dlg.querySelector('.da-theme-setting'), exportButton=by('exportCollection'), close=by('closeInfo');
 const old=Array.from(dlg.querySelectorAll(':scope > p'));
 const sourceLinks=old.find(p=>p.querySelector('a'));
 const originalRoster=old.find(p=>p.textContent.startsWith('Roster additions'));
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
 title(general,'Fusion Recipes');para(general,'Browse all 28 recipes by resulting rarity.');
 title(general,'Droidex');para(general,'Search, filter and record acquired droids and exact variants.');
 title(settings,'Appearance');settings.append(appearance);title(settings,'Collection backup');para(settings,'Export your saved collection and recovery backup.');settings.append(exportButton);
 const legend=el('div',undefined,'da-verify-legend');
 for(const [state,label] of [['verified-ingame','Verified in-game'],['community-preview','Pending verification'],['conflicting-community','Unresolved']]){
   const item=el('span',symbol(state)+' '+label,'da-verify-chip '+(state==='verified-ingame'?'is-verified':state==='conflicting-community'?'is-unresolved':'is-pending'));legend.append(item);
 }
 verify.append(legend);
 para(verify,'Verification refers to game data, not your current inventory or historical acquisitions.');
 const fusion=el('section',undefined,'da-verify-section');fusion.id='da-verify-fusion';title(fusion,'Fusion Recipes');
 fusion.append(el('div','✓ 28 of 28 recipes verified in-game','da-verify-callout is-verified'));
 para(fusion,'All recipes were confirmed accurate and complete in-game on November 28, 2026. Previously, 17 were legacy recipes and 11 additions were community reported for v1.40. This confirmation covers recipe combinations; unrelated roster and variant eligibility claims remain separately tracked.');
 const recipeDetails=el('details'),recipeSummary=el('summary','View all verified recipe names');recipeDetails.append(recipeSummary);
 const recipeList=el('ul');for(const c of document.querySelectorAll('#fusionView .fusionResult'))recipeList.append(el('li',c.textContent));recipeDetails.append(recipeList);fusion.append(recipeDetails);verify.append(fusion);
 const rb=el('section',undefined,'da-verify-section');rb.id='da-verify-rebirth';title(rb,'Rebirth Planner');
 const rows=Object.values(data.rebirths).flatMap(Object.values);
 const reqVerified=rows.filter(r=>r.requirementsStatus==='verified-ingame').length,creditVerified=rows.filter(r=>r.creditsStatus==='verified-ingame').length,unresolved=rows.filter(r=>r.creditsStatus==='conflicting-community').length;
 para(rb,'Row-level verification: '+reqVerified+' of '+rows.length+' requirements rows and '+creditVerified+' of '+rows.length+' credit rows have direct in-game verification. '+unresolved+' credit rows are unresolved; the other rows remain community reported. Cycle 4 RB36–39 have direct in-game evidence.');
 para(rb,'Earlier confirmation: credit values through RB27 were reported unchanged in-game. The individual rows are still marked pending in the structured dataset; the narrative and row-level records are retained separately until reconciled.');
 const pending=el('div','! RB36 exact credits remain unresolved for cycles 1, 2, 3, 5 and 6 (reported values: 1.19Qa / 1.2Qa). Cycle 4 is verified at 1.19Qa.','da-verify-callout is-unresolved');rb.append(pending);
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
 para(rules,'Minimum variant means that variant or any higher variant. Stellar is currently the highest standard variant. Scourge also satisfies all Rebirth variants (FOAD v1.36). Kyber activation requirements and costs need direct confirmation.');
 para(rules,'The reported last need covers the selected cycle only. The sell badge number is the last Rebirth where that droid is required; the badge material/color is the minimum variant at that final Rebirth. Sell after completing the number shown, and confirm the next requirement in-game before selling. Consider fusion, income and Scourgedex turn-ins.');
 rb.append(rules);verify.append(rb);
 const dx=el('section',undefined,'da-verify-section');dx.id='da-verify-droidex';title(dx,'Droidex');
 para(dx,'Roster: '+data.roster.length+' entries. Proto-Roller is Legendary. Scourge Prime is Iconic; its class is unknown. Roster completeness and per-droid Scourge eligibility still require in-game verification. Roster additions and Kyber states are reported in the later local build; verified Fusion combinations do not establish unrelated roster claims.');
 para(dx,'Check an entry only after acquiring that exact droid and exact variant. This records historical collection, not current inventory or Scourgedex turn-ins. Higher variants do not imply lower variants. Selling does not clear acquisition history. Scourge is not inferred as acquisition of other variants.');
 if(data.variantStatus)para(dx,data.variantStatus);verify.append(dx);
 const sources=el('section',undefined,'da-verify-section');title(sources,'Sources and provenance');
 para(sources,'Data review 2026-11-26; Fusion update v1.40; community tables and official changes separately sourced. Structured dataset: '+data.version+'.');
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
 const dxSummary=document.querySelector('#droidexView .dxSummary');dxSummary.append(' ',statusBtn('Roster and variant eligibility','community-preview','droidex',true));
 document.querySelector('#droidexView .dxIntro > p')?.remove();
 const footer=document.querySelector('footer');if(footer)footer.textContent='DroidAtlas 1.2.6';
 function updateRebirth(){
   const bar=answer.querySelector('.hero .status');if(!bar||bar.dataset.daCompact==='1')return;
   const {c,r}=selected(),row=data.rebirths[c]?.[r];if(!row)return;
   bar.dataset.daCompact='1';
   bar.replaceChildren(statusBtn('Credits',row.creditsStatus,'rebirth'),statusBtn('Requirements',row.requirementsStatus,'rebirth'));
   answer.querySelectorAll('.minimum').forEach(n=>n.remove());
   answer.querySelector('.note')?.remove();
 }
 new MutationObserver(updateRebirth).observe(answer,{childList:true});updateRebirth();
 syncSelected();
})();

