
/* Shared Droidex filter UI — preserve the existing core handlers and state. */
(()=>{
 const tools=document.querySelector('#droidexView .dxTools');
 if(!tools||tools.querySelector('.da-dx-filter-row'))return;
 const groups=[['Class','class','dxClassFilters'],['Rarity','rarity','dxRarityFilters'],['Type','type','dxTypeFilters']];
 const row=document.createElement('div');row.className='da-dx-filter-row';
 const legacy=groups.map(([label,key,id])=>{
   const group=document.getElementById(id),buttons=[...group.querySelectorAll('.dxFilter')];
   if(!buttons.length)throw Error('Missing original Droidex filter options: '+key);
   const field=document.createElement('label');field.className='da-dx-filter-field';
   const caption=document.createElement('span');caption.textContent=label;
   const select=document.createElement('select');select.id='da-dx-'+key;select.className='da-dx-filter-select';select.setAttribute('aria-label',label);
   for(const button of buttons){const option=document.createElement('option');option.value=button.dataset[key];option.textContent=option.value==='All'?'All':button.textContent.trim();select.append(option);}
   const sync=()=>{const active=buttons.find(b=>b.classList.contains('active'));if(active)select.value=active.dataset[key];select.dataset.selection=select.value;};
   select.addEventListener('change',()=>{buttons.find(b=>b.dataset[key]===select.value)?.click();sync();});
   const observer=new MutationObserver(sync);observer.observe(group,{subtree:true,attributes:true,attributeFilter:['class']});
   sync();field.append(caption,select);row.append(field);return group;
 });
 tools.insertBefore(row,legacy[0]);
 for(const group of legacy){group.hidden=true;group.setAttribute('aria-hidden','true');group.classList.add('da-dx-legacy-filters');}
})();

