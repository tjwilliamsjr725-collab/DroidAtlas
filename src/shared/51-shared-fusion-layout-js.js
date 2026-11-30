
/* Shared Fusion layout, independent of seasonal skins. */
(()=>{
 'use strict';
 const cards=[...document.querySelectorAll('#fusionView .fusionCard')];
 for(const card of cards){
   const chips=[...card.querySelectorAll('.ingredient')];
   if(!chips.length)continue;
   const row=chips[0].parentElement;
   // Remove separator text or separator elements, never text within the ingredient names.
   for(const n of [...row.childNodes]){
     if(n.nodeType===Node.TEXT_NODE&&/^[\s+]*$/.test(n.textContent)){n.remove();continue;}
     if(n.nodeType===Node.ELEMENT_NODE&&!chips.includes(n)&&n.textContent.trim()==='+')n.remove();
   }
   row.classList.add('da-ingredient-row');
   row.setAttribute('role','group');row.setAttribute('aria-label','Combine these ingredients');
   card.querySelector('.fusionArrow')?.remove();
   const body=document.createElement('div');body.className='da-recipe-body';
   const slot=document.createElement('div');slot.className='da-recipe-art';slot.setAttribute('aria-hidden','true');
   const chalk=card.querySelector(':scope > .da-fusion-chalk');
   if(chalk)slot.append(chalk);
   row.before(body);body.append(row,slot);
   card.classList.add('da-standard-recipe');
 }
})();
