
const GAME_DATA=JSON.parse(document.getElementById("game-data").textContent);
const DATA=GAME_DATA.rebirths;
const MAX_REBIRTH=Math.max(...Object.values(DATA).flatMap(rows=>Object.keys(rows).map(Number)));
const cycleButtons=document.getElementById('cycleButtons');
const select=document.getElementById('rebirthSelect');
const answer=document.getElementById('answer');
const prev=document.getElementById('prevBtn'), next=document.getElementById('nextBtn');
let cycle=Number(localStorage.getItem('daCycle')||1);
let rb=Number(localStorage.getItem('daRb')||1);
if(!Number.isInteger(cycle)||cycle<1||cycle>6) cycle=1;
if(!Number.isInteger(rb)||rb<1||rb>MAX_REBIRTH) rb=1;

for(let c=1;c<=6;c++){
  const b=document.createElement('button');
  b.className='cycle'; b.textContent=c; b.dataset.cycle=c;
  b.onclick=()=>{cycle=c;localStorage.setItem('daCycle',cycle);render();};
  cycleButtons.appendChild(b);
}
for(let n=1;n<=MAX_REBIRTH;n++){
  const o=document.createElement('option'); o.value=n; o.textContent=`Rebirth ${n}`;
  select.appendChild(o);
}
select.onchange=()=>{rb=Number(select.value);localStorage.setItem('daRb',rb);render();};
prev.onclick=()=>{if(rb>1){rb--;localStorage.setItem('daRb',rb);render();}};
next.onclick=()=>{if(rb<MAX_REBIRTH){rb++;localStorage.setItem('daRb',rb);render();}};

const VERIFICATION_STATES=Object.freeze({
 'verified-ingame':{label:'Verified in-game (IGV)',symbol:'✓',style:'is-verified'},
 'verified-official':{label:'Officially verified (OV)',symbol:'◆',style:'is-official'},
 'cross-validated':{label:'Cross-validated (CV)',symbol:'≈',style:'is-cross'},
 'community-preview':{label:'Pending verification (PV)',symbol:'◷',style:'is-pending'},
 'conflicting-community':{label:'Data conflict (DC)',symbol:'!',style:'is-unresolved'}
});
function verificationDefinition(state){return VERIFICATION_STATES[state]||VERIFICATION_STATES['community-preview'];}
function verificationStatus(state){return verificationDefinition(state).label;}
function verificationSymbol(state){return verificationDefinition(state).symbol;}
function verificationClass(state){return verificationDefinition(state).style;}
function createVerificationButton(label,state,section,compact=false){
 const full=label+': '+verificationStatus(state)+' — open Data & Verification';
 const btn=document.createElement('button');btn.textContent=verificationSymbol(state)+(compact?'':' '+label);
 btn.className='da-verify-chip '+verificationClass(state);
 btn.type='button';btn.title=full;btn.setAttribute('aria-label',full);btn.dataset.verifyState=state;btn.dataset.verifySection=section;
 return btn;
}
function variantClass(variant){
  return variant.startsWith('Kyber ')?'v-kyber':'v-'+variant.toLowerCase().replace(/[^a-z0-9]+/g,'-');
}
function sellStatus(droid,currentVariant){
  let last=rb;
  let finalVariant=currentVariant;
  for(let n=rb+1;n<=MAX_REBIRTH;n++){
    const future=DATA[String(cycle)][String(n)];
    if(!future) continue;
    const hit=future.requirements.find(x=>x.droid===droid);
    if(hit){ last=n; finalVariant=hit.variant; }
  }
  return {
    cls:last===rb?'now':'keep',
    label:'REPORTED LAST NEED',
    last:last,
    variant:finalVariant,
    variantClass:variantClass(finalVariant)
  };
}

function render(){
  document.querySelectorAll('.cycle').forEach(b=>b.classList.toggle('active',Number(b.dataset.cycle)===cycle));
  select.value=rb;
  prev.disabled=rb===1; next.disabled=rb===MAX_REBIRTH;
  const row=DATA[String(cycle)][String(rb)];
  const reqs=row.requirements.map((r,i)=>{
    const sell=sellStatus(r.droid,r.variant);
    return `
    <section class="card">
      <div class="cardTop">
        <div class="droid">${i+1}. ${r.droid}</div>
        <div class="variant">${r.variant}+</div>
      </div>
      <div class="sell ${sell.cls}${sell.variant.startsWith('Kyber ')?' has-kyber-min':''}" aria-label="Reported last need at Rebirth ${sell.last}; verify before selling; final required variant ${sell.variant}"><span class="sellLabel">${sell.label}</span><span class="sellPlate ${sell.variantClass}" title="${sell.variant} minimum at RB ${sell.last}">${sell.last}</span>${sell.variant.startsWith("Kyber ")?`<span class="sellMin">${sell.variant}+</span>`:""}</div>
    </section>`;
  }).join('');

  answer.innerHTML=`
    <section class="hero"><span class="da-rainbow-hero-art" aria-hidden="true" hidden><img src="@@DA_ASSET_391884bcfe0b8886cdd97c7f17a8b16fd4a67fe884e0df38056b4f60cb902feb_webp@@" alt="" decoding="async"><span class="da-rainbow-hero-spectrum"></span></span>
      <div class="heroTop">
        <div>
          <h2>Cycle ${cycle} · RB ${rb}</h2>
          <div class="sub">Normal Rebirth requirement</div>
        </div>
        <div class="credits">${row.credits}</div>
      </div>
      <div class="sub">Credits required</div>
      <div class="status"></div>
    </section>
    <div class="req">${reqs}</div>

  `;
  answer.querySelector('.hero .status').append(createVerificationButton('Credits',row.creditsStatus,'rebirth'),createVerificationButton('Requirements',row.requirementsStatus,'rebirth'));
}
render();

const dlg=document.getElementById('info');
document.getElementById('infoBtn').onclick=()=>dlg.showModal();
document.getElementById('closeInfo').onclick=()=>dlg.close();

const rebirthTab=document.getElementById('rebirthTab');
const fusionTab=document.getElementById('fusionTab');
const rebirthView=document.getElementById('rebirthView');
const fusionView=document.getElementById('fusionView');

function showAppTab(name){
  const fusion=name==='fusion';
  rebirthView.hidden=fusion;
  fusionView.hidden=!fusion;
  rebirthTab.classList.toggle('active',!fusion);
  fusionTab.classList.toggle('active',fusion);
  rebirthTab.setAttribute('aria-selected',String(!fusion));
  fusionTab.setAttribute('aria-selected',String(fusion));
  localStorage.setItem('droidatlas-tab',name);
  window.scrollTo({top:0,behavior:'smooth'});
}
rebirthTab.onclick=()=>showAppTab('rebirth');
fusionTab.onclick=()=>showAppTab('fusion');
const savedTab=localStorage.getItem('droidatlas-tab');
if(savedTab==='fusion') showAppTab('fusion');

const DROIDEX_ROSTER=GAME_DATA.roster;const DROIDEX_VARIANTS=GAME_DATA.variants;
const DROIDEX_FUSION_RECIPES=Object.fromEntries([...document.querySelectorAll('#fusionView .fusionCard')].map(card=>[card.querySelector('.fusionResult').textContent,[...card.querySelectorAll('.ingredient')].map(n=>n.textContent).join(' + ')]));
const droidexTab=document.getElementById('droidexTab'),droidexView=document.getElementById('droidexView'),dxList=document.getElementById('droidexList'),dxSearch=document.getElementById('dxSearch'),dxMissingOnly=document.getElementById('dxMissingOnly');
const DX_KEY='droidatlas-droidex-v1';let dxState={},dxWritable=true;const dxRaw=localStorage.getItem(DX_KEY);try{dxState=JSON.parse(dxRaw||'{}');if(!dxState||Array.isArray(dxState)||typeof dxState!=='object')throw Error('Invalid collection')}catch(e){dxWritable=false;dxState={}}let dxClass='All',dxRarity='All',dxType='All';
const dxKey=(n,v)=>({'OPT-AR':'OPT-R','AXI-POD':'AXL-POD'}[n]||n)+'||'+v;
const dxVariantsFor=d=>d.type==='Iconic'?['Default']:DROIDEX_VARIANTS;
function saveDx(){if(!dxWritable){alert('Saved collection could not be read. Export your backup; the original is unchanged.');return;}if(dxRaw&&!localStorage.getItem(DX_KEY+'-backup-1.2-data-update'))localStorage.setItem(DX_KEY+'-backup-1.2-data-update',dxRaw);localStorage.setItem(DX_KEY,JSON.stringify(dxState))}
function updateDxCount(){const total=DROIDEX_ROSTER.reduce((n,d)=>n+dxVariantsFor(d).length,0);document.getElementById('dxCount').textContent=DROIDEX_ROSTER.reduce((n,d)=>n+dxVariantsFor(d).filter(v=>!!dxState[dxKey(d.name,v)]).length,0)+' / '+total}
function toggleDx(n,v){if(!dxWritable){saveDx();return;}const k=dxKey(n,v);dxState[k]=!dxState[k];if(!dxState[k])delete dxState[k];saveDx();renderDroidex()}
function bulkDx(n,mode){if(!dxWritable){saveDx();return;}
  const d=DROIDEX_ROSTER.find(x=>x.name===n);if(!d)return;
  for(const v of dxVariantsFor(d)){
    const k=dxKey(n,v);
    if(mode==='check')dxState[k]=true;else delete dxState[k];
  }
  saveDx();renderDroidex();
}
const dxKyberExpanded=new Set();
function renderDroidex(){
 const q=dxSearch.value.trim().toLowerCase(),missing=dxMissingOnly.checked;
 const f=DROIDEX_ROSTER.filter(d=>(!q||d.name.toLowerCase().includes(q))&&(dxClass==='All'||d.class===dxClass)&&(dxRarity==='All'||d.rarity===dxRarity)&&(dxType==='All'||d.type===dxType)&&(!missing||!dxVariantsFor(d).every(v=>!!dxState[dxKey(d.name,v)])));
 let s='';
 for(const rarity of ['Common','Rare','Epic','Legendary','Mythic','Iconic']){
  const rows=f.filter(d=>d.rarity===rarity);if(!rows.length)continue;
  s+=`<section class="dxGroup"><h2 class="dxGroupTitle">${rarity}</h2>`;
  for(const d of rows){
   const recipe=d.type==='Fusion'?DROIDEX_FUSION_RECIPES[d.name]:'';
   const nameHtml=d.type==='Fusion'?`<div class="dxNameWrap"><div class="dxName">${d.name}</div><div class="dxFusionRecipe" title="${recipe}">${recipe}</div></div>`:`<div class="dxName">${d.name}</div>`;
   const allDone=dxVariantsFor(d).every(v=>!!dxState[dxKey(d.name,v)]);
   const bulkLabel=allDone?'Clear All':'Check All';
   const bulkMode=allDone?'clear':'check';
   s+=`<section class="dxCard"><div class="dxCardHead">${nameHtml}<div class="dxMeta"><span class="dxPill">${d.class}</span><span class="dxPill">${d.rarity}</span></div><button class="dxBulkBtn${allDone?' complete':''}" data-bulk-droid="${d.name}" data-bulk-mode="${bulkMode}">${bulkLabel}</button></div><div class="dxVariants">`;
   const variants=dxVariantsFor(d),kyber=variants.filter(v=>v.startsWith('Kyber '));
   const variantButton=(v,label=v)=>{const filled=!!dxState[dxKey(d.name,v)];return `<button class="dxVariant${filled?' filled':''}" data-droid="${d.name}" data-variant="${v}" aria-label="${d.name}: ${v}" aria-pressed="${filled}">${label}</button>`};
   let insertedKyber=false;
   for(const v of variants){
    if(v.startsWith('Kyber ')){
     if(!insertedKyber){const count=kyber.filter(v=>!!dxState[dxKey(d.name,v)]).length;const expanded=dxKyberExpanded.has(d.name);const pulseMask=["Green","Blue","Purple","Yellow"].reduce((m,c,i)=>m|((kyber.includes("Kyber "+c)&&dxState[dxKey(d.name,"Kyber "+c)])?1<<i:0),0);s+=`<button class="dxKyberToggle${count?' dxKyberEnergized':''}" data-kyber-pulse="${pulseMask}" data-kyber-droid="${d.name}" aria-expanded="${expanded}" aria-controls="dxKyber-${DROIDEX_ROSTER.indexOf(d)}" aria-label="${d.name}: Kyber collection, ${count} of ${kyber.length} collected"><span>Kyber <span class="dxKyberArrow" aria-hidden="true">${expanded?'▴':'▾'}</span></span><span class="dxKyberCount">${count} / ${kyber.length}</span></button>`;insertedKyber=true}
    }else s+=variantButton(v);
   }
   s+='</div>';
   if(kyber.length){const expanded=dxKyberExpanded.has(d.name);s+=`<section class="dxKyberPanel" id="dxKyber-${DROIDEX_ROSTER.indexOf(d)}" ${expanded?'':'hidden'} aria-label="${d.name} Kyber collection"><div class="dxKyberTitle">Kyber collection</div><div class="dxKyberGrid">${kyber.map(v=>`<div class="dxKyberItem">${variantButton(v,v.slice(6))}<span class="dxKyberLegend" aria-hidden="true">${v.slice(6)}</span></div>`).join('')}</div></section>`}
   s+='</section>'
  }
  s+='</section>'
 }
 dxList.innerHTML=s||'<div class="dxEmpty">No droids match these filters.</div>';
 dxList.querySelectorAll('.dxKyberToggle').forEach(b=>b.onclick=()=>{const n=b.dataset.kyberDroid,expanded=!dxKyberExpanded.has(n);if(expanded)dxKyberExpanded.add(n);else dxKyberExpanded.delete(n);b.setAttribute('aria-expanded',String(expanded));b.querySelector('.dxKyberArrow').textContent=expanded?'▴':'▾';document.getElementById(b.getAttribute('aria-controls')).hidden=!expanded;});
 dxList.querySelectorAll('.dxVariant').forEach(b=>b.onclick=()=>{const n=b.dataset.droid,v=b.dataset.variant,keyboard=b.matches(':focus-visible');toggleDx(n,v);if(keyboard){[...dxList.querySelectorAll('.dxVariant')].find(x=>x.dataset.droid===n&&x.dataset.variant===v)?.focus({preventScroll:true})}});
 dxList.querySelectorAll('.dxBulkBtn').forEach(b=>b.onclick=()=>bulkDx(b.dataset.bulkDroid,b.dataset.bulkMode));
 updateDxCount()
}
dxSearch.addEventListener('input',renderDroidex);dxMissingOnly.addEventListener('change',renderDroidex);
document.getElementById('da-dx-class').addEventListener('change',e=>{dxClass=e.target.value;renderDroidex()});
document.getElementById('da-dx-rarity').addEventListener('change',e=>{dxRarity=e.target.value;renderDroidex()});
document.getElementById('da-dx-type').addEventListener('change',e=>{dxType=e.target.value;renderDroidex()});
function showDroidexTab(){rebirthView.hidden=true;fusionView.hidden=true;droidexView.hidden=false;rebirthTab.classList.remove('active');fusionTab.classList.remove('active');droidexTab.classList.add('active');rebirthTab.setAttribute('aria-selected','false');fusionTab.setAttribute('aria-selected','false');droidexTab.setAttribute('aria-selected','true');localStorage.setItem('droidatlas-tab','droidex');renderDroidex();window.scrollTo({top:0,behavior:'smooth'})}
droidexTab.onclick=showDroidexTab;
const dxOldRebirth=rebirthTab.onclick;
rebirthTab.onclick=()=>{droidexView.hidden=true;droidexTab.classList.remove('active');droidexTab.setAttribute('aria-selected','false');dxOldRebirth()};
const dxOldFusion=fusionTab.onclick;
fusionTab.onclick=()=>{droidexView.hidden=true;droidexTab.classList.remove('active');droidexTab.setAttribute('aria-selected','false');dxOldFusion()};
if(localStorage.getItem('droidatlas-tab')==='droidex')showDroidexTab();else renderDroidex();
