"use strict";
// Dashboard renderer, navigation, events and initial startup. Load last.
function overview(){
 const blocks=[["stats","Character targets",[2,4,6,7,8,9,10]],["div","Divinity",[7,8,9,13,15]],["comp","Companion",[0,1,3,4,6]],["pet",state.petName,[0,1,2,3,7]]].map(([g,title,ids])=>panel(title,"",'<div class="panel-body">'+ids.map(i=>row(GROUPS[g][i][0],fmt(g==="stats"?stat(i):sources(g,i),GROUPS[g][i][2]))).join("")+'</div>',button("goto","Edit","text-button",'data-value="'+g+'"'))).join("");
 return '<div class="notice">Level '+state.level+' targets are '+(ratio()*100).toFixed(3)+'% of the Level 160 benchmark. Equipment and module targets are mathematical estimates; check in-game eligibility and caps.</div><div class="grid-2">'+blocks+'</div>'+
 panel("Equipment & Awakening","Equipment targets and currently qualifying tiers.",table(["Equipment","Refinement","Upgrade"],EQUIPMENT.map((e,i)=>[esc(e),"+"+refLevels()[i],fmt(upgradeLevels()[i])])),button("goto","Edit","text-button",'data-value="equip"'))+
 panel("Awakening status","Tier values depend on equipment thresholds.",'<div class="panel-body grid-3">'+["ref","up","en"].map(k=>'<div class="mini"><span class="muted">'+({ref:"Refinement",up:"Upgrade",en:"Enchantment"})[k]+'</span><strong class="tier-main">'+tierLabel(k,tier(k))+'</strong><span class="positive">+'+tier(k)*10+'%</span></div>').join("")+'</div>',button("goto","View tiers","text-button",'data-value="awake"'));
}
function render(){
 $("levelInput").value=state.level;$("levelSlider").value=state.level;$("ratioLabel").textContent=(ratio()*100).toFixed(3)+"%";$("buildName").value=state.name;
 $("presets").innerHTML=[22,60,80,100,105,120,140,160].map(l=>'<button class="preset '+(l===state.level?"selected":"")+'" data-level="'+l+'">'+l+'</button>').join("");
 $("pageTitle").textContent=NAMES[state.tab];document.querySelectorAll("[data-tab]").forEach(b=>{b.classList.toggle("active",b.dataset.tab===state.tab);if(b.dataset.tab===state.tab)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 $("metrics").innerHTML=[2,7,8,10].map(i=>'<div class="metric"><div class="label">'+esc(GROUPS.stats[i][0])+'</div><strong>'+fmt(stat(i),GROUPS.stats[i][2])+'</strong><small>Level '+state.level+' target</small></div>').join("");
 $("content").innerHTML=state.tab==="summary"?overview():state.tab==="equip"?equipmentPanel():state.tab==="awake"?awakeningPanel():state.tab==="compare"?comparisonPanel():state.tab==="history"?savedPanel():statPanel(state.tab);
 persist();
}
function go(tab){state.tab=tab;render()}
function changeLevel(l){const next=Math.round(clamp(l,1,160));if(next!==state.level){const had=Object.keys(state.over).length>0;state.level=next;state.over={};if(had)toast("Numeric overrides cleared for the new Base Level.")}render()}
function resetTargets(){const old=state;state=defaults();state.level=old.level;state.name=old.name;state.tab=old.tab;state.comparison=old.comparison;render();toast("Proportional targets restored.")}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.tab){go(b.dataset.tab);return}
 if(b.dataset.level){changeLevel(b.dataset.level);return}
 const a=b.dataset.action;
 if(a==="goto")go(b.dataset.value);
 else if(a==="sheet-tab"&&["base","details","all"].includes(b.dataset.value)){sheetView=b.dataset.value;render()}
 else if(a==="sheet-edit"){sheetEditing=!sheetEditing;render()}
 else if(a==="select-equip"){state.selected=Number(b.dataset.index);render()}
 else if(a==="awake-type"){state.awakeType=b.dataset.value;render()}
 else if(a==="add-card"){if(state.cards[state.selected].length>=12)return toast("Maximum 12 simulated card slots.");state.cards[state.selected].push(0);render()}
 else if(a==="remove-card"){state.cards[state.selected].splice(Number(b.dataset.index),1);render()}
 else if(a==="apply-tier")applyTier();
 else if(a==="latest-upgrade"){LATEST_UPGRADE.forEach((v,i)=>set("u"+i,v));render();toast("Screenshot upgrade values loaded; Base Level unchanged.")}
 else if(a==="clear-comparison"){state.comparison={};render()}
 else if(a==="import")$("importFile").click();
 else if(a==="restore"){try{state=sanitize(history[Number(b.dataset.index)].build);render();toast("Saved build restored.")}catch(e){toast(e.message)}}
 else if(a==="delete-save"){history.splice(Number(b.dataset.index),1);render();toast("Snapshot deleted.")}
});
document.addEventListener("change",e=>{
 const t=e.target,d=t.dataset;
 if(d.key!==undefined){const k=d.key;if(k.startsWith("el")){const [i,j]=k.slice(2).split("-").map(Number);setEnchantLevel(i,j,t.value)}else {const integer=/^[ru][0-7]$/.test(k)||Object.entries(GROUPS).some(([g,rs])=>rs.some((r,i)=>k===g+i&&!r[2]));set(k,integer?Math.round(clamp(t.value)):t.value)}render()}
 else if(d.setting!==undefined){const k=d.setting,v=t.type==="checkbox"?t.checked:t.value;if(k.startsWith("active."))state.active[k.split(".")[1]]=v;else state[k]=["selected","targetTier"].includes(k)?Number(v):v;render()}
 else if(d.type!==undefined){state.types[d.type]=t.value;set("ev"+d.type,0);render();toast("Enter the value for the new enchantment type.")}
 else if(d.city!==undefined){state.cities[d.city]=t.value;persist()}
 else if(d.card!==undefined){state.cards[state.selected][Number(d.card)]=Number(t.value);render()}
 else if(d.text!==undefined){state[d.text]=t.value;render()}
 else if(d.raw!==undefined){state[d.raw]=clamp(t.value);render()}
 else if(d.compare!==undefined){if(t.value==="")delete state.comparison[d.compare];else state.comparison[d.compare]=clamp(t.value);render()}
});
$("levelInput").addEventListener("change",e=>changeLevel(e.target.value));
$("levelSlider").addEventListener("input",e=>changeLevel(e.target.value));
$("buildName").addEventListener("input",e=>{state.name=e.target.value;persist()});
$("resetBtn").addEventListener("click",resetTargets);
$("saveBtn").addEventListener("click",()=>{history.unshift({date:new Date().toISOString(),build:clone(state)});history=history.slice(0,40);persist();toast("Build snapshot saved.")});
$("exportBtn").addEventListener("click",download);
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(buildSummary());toast("Build summary copied.")}catch{const a=document.createElement("textarea");a.value=buildSummary();document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch{}a.remove();toast(ok?"Build summary copied.":"Clipboard unavailable — use Export JSON instead.")}});
$("importFile").addEventListener("change",async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>2e6)throw Error("Build file is too large.");state=sanitize(JSON.parse(await f.text()));render();toast("Build imported.")}catch(err){toast("Import failed: "+err.message)}finally{e.target.value=""}});
render();
