"use strict";
// Matching additive source changes and shared stat editor for all attribute groups.
const sources=(g,i)=>state.active[g]===false?0:get(g+i,GROUPS[g][i][1],GROUPS[g][i][2]);
function statDelta(n){
 if(!state.linked)return 0;
 let delta=0;
 for(const g of ["div","comp","pet"])GROUPS[g].forEach((r,i)=>{if(r[0]===n||n==="P.ATK"&&r[0]==="P.ATK (Flat)")delta+=sources(g,i)-(r[2]==="%"?r[1]*ratio():round(r[1]*ratio()))});
 ENCHANTS.forEach((r,i)=>r.forEach((e,j)=>{if(enchantType(i,j)===n)delta+=enchantValue(i,j);if(e[0]===n)delta-=e[3]==="%"?e[1]*ratio():round(e[1]*ratio())}));
 state.cards.forEach((r,i)=>{
   r.forEach(c=>CARDS[c][1].forEach(e=>{if(e[0]===n)delta+=e[1]*(state.cardMode==="scaled"?ratio():1)}));
   CARD_BASE[i].forEach(c=>CARDS[c][1].forEach(e=>{if(e[0]===n)delta-=e[1]*ratio()}));
 });
 if(n==="Crit DMG Bonus")delta+=get("rb7",240,"%")-240*ratio();
 return delta;
}
const stat=i=>Math.max(0,get("stats"+i,GROUPS.stats[i][1],GROUPS.stats[i][2])+statDelta(GROUPS.stats[i][0]));
function statPanel(g){
 if(g==="stats")return characterSheet();
 const rows=GROUPS[g].map((r,i)=>[esc(r[0]),'<span class="muted">'+fmt(r[1],r[2])+'</span>',input(g+i,get(g+i,r[1],r[2]),r[0]+(r[2]?" (%)":""),!r[2]),'<strong>'+fmt(g==="stats"?stat(i):sources(g,i),r[2])+'</strong>']);
 const opt=g==="stats"?checkbox("linked",state.linked,"Link matching additive bonuses"):checkbox("active."+g,state.active[g],"Apply module");
 const desc=g==="stats"?"Editable proportional targets precede any linked source adjustments.":g==="pet"?"Pet level, skill and attributes are theoretical targets; PvP effects are not MVP bonuses.":"Offensive attribute targets from the reference build.";
 let top=g==="pet"?'<div class="panel-body"><label>Pet name</label><input data-text="petName" value="'+esc(state.petName)+'"><p class="hint">Reference: S Rank · Lv. 21 · Fiendblade Cleave Lv. 6</p></div>':"";
 return panel(NAMES[g],desc,top+table(["Attribute","Lv. 160 reference","Target (editable)","Adjusted / active"],rows),opt)+(g==="stats"?'<div class="notice">Linked effects apply only changes to matching additive attributes. P.ATK percentage, STR percentage, upgrade and Awakening conversions are not inferred into total combat stats.</div>':'');
}
function comparisonPanel(){
 const r=GROUPS.stats.map(([name,b,u],i)=>{const v=stat(i),mine=state.comparison[name],dif=mine===undefined?null:mine-v;return [esc(name),fmt(v,u),'<input type="number" min="0" step="0.01" data-compare="'+esc(name)+'" aria-label="My '+esc(name)+'" value="'+(mine===undefined?"":esc(mine))+'" placeholder="—">',dif===null?"—":'<span class="'+(dif>=0?"positive":"negative")+'">'+(dif>=0?"+":"")+fmt(dif,u)+(u==="%"?" pts":"")+'</span>']});
 return panel("Compare your build","Prefilled with your previously reported Wind Hawk values. Enter your latest actual values for comparison.",table(["Attribute","Target","Your build","Difference"],r),button("clear-comparison","Clear comparison"))+'<div class="notice">A higher stat is not necessarily higher DPS. The benchmark is a STR Fire build; your Wind Hawk may use DEX and Neutral. No unverified combat formula is applied.</div>';
}
