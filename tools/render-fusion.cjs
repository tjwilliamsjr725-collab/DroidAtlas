const assert=require('node:assert/strict');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderFusionGroups(recipes){
 assert.ok(Array.isArray(recipes)&&recipes.length&&new Set(recipes.map(r=>r.name)).size===recipes.length,'Invalid or duplicate recipe names');
 const groups=['Common','Rare','Epic','Legendary','Mythic','Iconic'];assert.ok(recipes.every(r=>groups.includes(r.rarity)&&r.ingredients.length===3&&r.ingredients.every(x=>typeof x==='string'&&x)),'Invalid recipe record');
 const card=r=>'<section class="fusionCard da-standard-recipe"><div class="fusionTop"><div class="fusionResult">'+esc(r.name)+'</div><span class="rarity rarity-'+r.rarity.toLowerCase()+'">'+esc(r.rarity)+'</span></div><div class="da-recipe-body"><div class="ingredients da-ingredient-row" role="group" aria-label="Combine these ingredients">'+r.ingredients.map(x=>'<span class="ingredient">'+esc(x)+'</span>').join('')+'</div><div class="da-recipe-art" aria-hidden="true"></div></div></section>';
 return groups.map(g=>{const rows=recipes.filter(r=>r.rarity===g);return rows.length?'<section class="fusionGroup"><h2>'+g+'</h2><div class="fusionGrid">'+rows.map(card).join('')+'</div></section>':'';}).filter(Boolean).join('\n');
}
module.exports={renderFusionGroups};
