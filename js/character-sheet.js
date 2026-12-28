"use strict";
// Original planner presentation; references remain in data/character.js.
// View state is deliberately independent of saved build data.
let sheetView="base", sheetEditing=false;
const SHEET_GROUPS={
 base:[["Primary attributes",[0,1]],["Physical attributes",[2,3,5,12]]],
 details:[["Advanced Stats",[4,6,7,8,13]],["Elemental Enhancement",[11,9]],["Size Counter",[10]]]
};
function sheetStat(i){
 const [label,reference,unit]=GROUPS.stats[i];
 const target=get("stats"+i,reference,unit),adjusted=stat(i);
 return '<div class="sheet-stat" data-stat-index="'+i+'"><div class="sheet-stat-top"><span class="sheet-stat-label">'+esc(label)+'</span><strong class="sheet-stat-number">'+fmt(adjusted,unit)+'</strong></div>'+
 '<div class="sheet-stat-reference">Lv. 160 reference <span>'+fmt(reference,unit)+'</span></div>'+
 (sheetEditing?'<div class="sheet-stat-edit"><label>Target '+(unit||"")+'</label>'+input("stats"+i,target,"Edit "+label+(unit?" (%)":""),!unit)+'</div>':'')+'</div>';
}
function sheetSection(group){
 return '<section class="sheet-section"><h3>'+esc(group[0])+'</h3><div class="sheet-stat-grid">'+group[1].map(sheetStat).join("")+'</div></section>';
}
function gearSnapshot(){
 return '<aside class="sheet-equipment"><div class="sheet-equipment-head"><h3>Equipment</h3>'+button("goto","Edit gear","text-button",'data-value="equip"')+'</div><p class="sheet-secondary">Refinement / Upgrade Lv.</p><div class="sheet-gear-grid">'+SLOT.map((slot,i)=>'<div class="sheet-gear" title="'+esc(EQUIPMENT[i])+'"><span>'+esc(slot)+'</span><strong>+'+refLevels()[i]+' <small>/ '+upgradeLevels()[i]+'</small></strong></div>').join("")+'</div></aside>';
}
function characterSheet(){
 const tabs=[["base","Base Stats"],["details","Details"],["all","All stats"]];
 const navigation='<div class="sheet-tabs" role="group" aria-label="Character stats view">'+tabs.map(([key,label])=>'<button class="sheet-tab" data-action="sheet-tab" data-value="'+key+'" aria-pressed="'+(sheetView===key)+'">'+label+'</button>').join("")+'</div>';
 const level='<div class="sheet-level"><div><span>Base Lv.</span><strong>'+state.level+'</strong></div><div class="sheet-level-ratio"><span>Target progression</span><strong>'+num(ratio()*100,2)+'%</strong></div><div class="sheet-level-track" role="progressbar" aria-label="Target base level progression" aria-valuenow="'+num(ratio()*100,2)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.min(100,ratio()*100)+'%"></i></div></div>';
 const tableView=()=>table(["Attribute","Lv. 160 reference","Target (editable)","Adjusted / active"],GROUPS.stats.map((r,i)=>[esc(r[0]),'<span class="muted">'+fmt(r[1],r[2])+'</span>',input("stats"+i,get("stats"+i,r[1],r[2]),r[0]+(r[2]?" (%)":""),!r[2]),'<strong>'+fmt(stat(i),r[2])+'</strong>']));
 return '<section class="panel character-sheet"><div class="sheet-heading"><div><h2>Character Stats</h2><p>'+esc(state.name)+' · Target build</p></div><div class="sheet-heading-controls">'+checkbox("linked",state.linked,"Link matching bonuses")+(sheetView!=="all"?button("sheet-edit",sheetEditing?"Done editing":"Edit targets",sheetEditing?"secondary":"primary"):'')+'</div></div>'+navigation+
 (sheetView==="all"?'<div class="sheet-table-note">Edit targets directly in the table. Adjusted values include linked matching bonuses.</div>'+tableView():'<div class="sheet-layout"><div class="sheet-main">'+level+'<div class="sheet-caption">'+(sheetEditing?'Edit target values. Bold values are adjusted totals.':'Adjusted target values')+'</div>'+SHEET_GROUPS[sheetView].map(sheetSection).join("")+'</div>'+gearSnapshot()+'</div>')+
 '<div class="sheet-footnote">Only tracked attributes are shown. Values are proportional planning estimates, not live ROX stats.</div></section><div class="notice">Linked effects apply only changes to matching additive attributes. P.ATK percentage, STR percentage, upgrade and Awakening conversions are not inferred into total combat stats.</div>';
}
