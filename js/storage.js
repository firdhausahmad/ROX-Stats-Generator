"use strict";
// Validate imported builds and persist snapshots in the current browser.
function sanitize(input){
 if(!input||typeof input!=="object"||Array.isArray(input)||input.version!==8)throw Error("Choose a V8 ROX build JSON file.");
 const s=defaults(); s.level=Math.round(clamp(input.level,1,160));s.name=String(input.name??s.name).slice(0,100);s.petName=String(input.petName??s.petName).slice(0,100);
 for(const k of ["tab","awakeType","round","cardMode"]){const allowed={tab:Object.keys(NAMES),awakeType:["up","ref","en"],round:["nearest","up"],cardMode:["scaled","fixed"]}[k];if(allowed.includes(input[k]))s[k]=input[k]}
 s.selected=Math.round(clamp(input.selected,0,7));s.targetTier=Math.round(clamp(input.targetTier,1,10));s.estimated=input.estimated!==false;s.linked=input.linked!==false;
 for(const k of Object.keys(s.active))s.active[k]=input.active?.[k]!==false;
 for(const [k,v] of Object.entries(input.over||{})){if(/^(stats|div|comp|pet)\d{1,2}$|^[ru][0-7]$|^e[lv][0-7]-[0-2]$|^rb[67]$/.test(k)&&Number.isFinite(Number(v)))s.over[k]=clamp(v)}
 for(const [k,v] of Object.entries(input.types||{}))if(/^[0-7]-[0-2]$/.test(k)&&ENCHANT_TYPES.includes(v))s.types[k]=v;
 for(const [k,v] of Object.entries(input.cities||{}))if(/^[0-7]-[0-2]$/.test(k))s.cities[k]=String(v).slice(0,80);
 if(Array.isArray(input.cards)&&input.cards.length===8)s.cards=input.cards.map((r,i)=>Array.isArray(r)&&r.length<=12?r.map(x=>Math.round(clamp(x,0,CARDS.length-1))):clone(CARD_BASE[i]));
 for(const k of ["rawUpgrade","rawRef","rawEnchant"])s[k]=clamp(input[k]??s[k]);
 for(const [k,v] of Object.entries(input.comparison||{}))if(GROUPS.stats.some(r=>r[0]===k)&&Number.isFinite(Number(v)))s.comparison[k]=clamp(v);
 return s;
}
try{const x=localStorage.getItem(storageKey);if(x)state=sanitize(JSON.parse(x));const h=JSON.parse(localStorage.getItem(historyKey)||"[]");if(Array.isArray(h))history=h.filter(x=>x&&x.build&&x.build.version===8).slice(0,40)}catch(e){console.warn("Local storage unavailable or invalid.",e)}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state));localStorage.setItem(historyKey,JSON.stringify(history))}catch(e){console.warn(e)}}
function savedPanel(){
 const list=history.length?table(["Saved build","Base level","Saved at","Actions"],history.map((x,i)=>[esc(x.build.name),esc(x.build.level),esc(new Date(x.date).toLocaleString()),'<div class="inline-actions">'+button("restore","Restore","secondary",'data-index="'+i+'"')+button("delete-save","Delete","text-button",'data-index="'+i+'"')+'</div>'])):'<div class="empty">No saved builds yet. Select Save build to create a restorable snapshot.</div>';
 return panel("Saved builds","Snapshots are kept in this browser. Export JSON to back them up or transfer them to a different device.",list,button("import","Import JSON","primary"));
}
