"use strict";
// Reference data transcribed in the preceding conversation. All percentages are
// percentage points, not decimals; the planner is not a verified combat formula.
const GROUPS={
 stats:[["STR",24772],["DEX",348],["P.ATK",2288273],["ASPD",10559],["Final ASPD",998.2,"%"],["CRIT",11971],["Final CRIT",184.5,"%"],["Crit DMG Bonus",1846.34,"%"],["Final P.DMG Bonus",577.1,"%"],["Fire Enhancement",1149.11,"%"],["Bonus DMG to Small",479.5,"%"],["Neutral Enhancement",86,"%"],["P.DMG Bonus",6300],["P.DMG Bonus Percentage",161.22,"%"]],
 div:[["STR",840],["AGI",105],["DEX",210],["Increase STR",16,"%"],["Increase DEX",8,"%"],["Increase LUK",8,"%"],["P.ATK (Flat)",270],["P.ATK (%)",30,"%"],["Crit DMG Bonus",294,"%"],["Final P.DMG Bonus",42,"%"],["P.DMG Bonus",6300],["P.DMG Bonus Percentage",84,"%"],["Final P.PEN",42,"%"],["Fire Enhancement",52,"%"],["Neutral Enhancement",26,"%"],["Bonus DMG to Small",52,"%"]],
 comp:[["STR",468],["Final ASPD",187.2,"%"],["Physical Lifesteal",34.36,"%"],["Final P.DMG Bonus",144,"%"],["Fire Enhancement",38.61,"%"],["Earth Enhancement",38.61,"%"],["P.DMG Bonus Percentage",77.22,"%"]],
 pet:[["Pet Level",21],["P.ATK (%)",48.36,"%"],["Crit DMG Bonus",89.34,"%"],["Final P.DMG Bonus",39.09,"%"],["Physical Lifesteal",44.57,"%"],["Max HP",82.96,"%"],["PvP Final P.DMG Bonus",29.18,"%"],["Fiendblade Cleave Level",6],["Fiendblade Cleave P.ATK multiplier",1540,"%"],["PvP Debuff Penetration (skill)",4.9,"%"]]
};
const EQUIPMENT=["Dusklight Claymore VII","Off-hand / second weapon (unknown)","Vesper's Powertrain IX","Vesper's Shield IX","Vesper's Turbine Engine IX","Shell Brooch III (1)","Shell Brooch III (2)","Prophetic Badge VI"];
const SLOT=["Weapon","Off-hand","Armor","Cloak","Shoes","Accessory 1","Accessory 2","Talisman"];
const UPGRADE=[320,320,120,120,120,80,80,80];
const LATEST_UPGRADE=[124,120,60,60,61,31,30,30];
const ENCHANTS=[
 [["Crit DMG Bonus",198,"Rachel","%"],["STR",225,"Payon",""],["STR",225,"Payon",""]],
 Array.from({length:3},()=>["Unknown",0,"Unknown",""]),
 [["Increase STR",13.2,"Rachel","%"],["STR",165,"Rachel",""],["STR",165,"Rachel",""]],
 Array.from({length:3},()=>["STR",165,"Rachel",""]),
 [["Increase STR",13.2,"Rachel","%"],["STR",165,"Rachel",""],["STR",165,"Rachel",""]],
 ...Array.from({length:3},()=>Array.from({length:3},()=>["Fire Enhancement",41.25,"Rachel","%"]))
];
const CARDS=[
 ["Empty / unknown",[]],
 ["Dr. Ochanomizu [Night]",[["Bonus DMG to Small",45,"%"],["Final P.DMG Bonus",26,"%"],["Final M.DMG Bonus",26,"%"]]],
 ["WarGreymon [Day]",[["Crit DMG Bonus",42,"%"],["Bonus DMG to Large",35,"%"]]],
 ["Ryuoumaru [Day]",[["Crit DMG Bonus",52,"%"],["Final P.DMG Bonus",38,"%"],["Final ASPD",-105,"%"],["Final Haste",-10.5,"%"]]],
 ["Uran [Day]",[["VIT",130],["Max HP",52,"%"]]],
 ["Uran [Night]",[["SP Regen per 5s",13,"%"],["Max HP",52,"%"]]],
 ["Eddga [Day]",[["Small DMG Reduction",15,"%"],["Max HP",-25,"%"]]],
 ["Emilia [Night]",[["VIT",108],["Final Magic DEF",21.5,"%"]]]
];
const CARD_BASE=[[2,3],[0,0],[4],[7],[6,5],[1,1],[1,1],[1,1]];
const ENCHANT_TYPES=["Unknown","STR","DEX","AGI","Increase STR","Increase DEX","P.ATK","ASPD","Final ASPD","CRIT","Final CRIT","Crit DMG Bonus","Final P.DMG Bonus","Fire Enhancement","Neutral Enhancement","Bonus DMG to Small"];
const ROMAN=["None","I","II","III","IV","V","VI","VII","VIII","IX","X"];
const NAMES={summary:"Build overview",stats:"Character stats",equip:"Equipment",div:"Divinity",awake:"Awakening",comp:"Companion",pet:"Pet",compare:"Build comparison",history:"Saved builds"};
const CURRENT_WIND_HAWK={"DEX":16348,"P.ATK":1559524,"Final ASPD":1538,"Final CRIT":211,"Crit DMG Bonus":1727.9,"Final P.DMG Bonus":1491.88,"Neutral Enhancement":487};
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,min=0,max=1e12)=>Math.min(max,Math.max(min,Number.isFinite(Number(n))?Number(n):min));
const fmt=(v,u="")=>Number(v).toLocaleString("en-US",{minimumFractionDigits:u==="%"?2:0,maximumFractionDigits:u==="%"?2:0})+u;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const num=(v,dec=2)=>String(Number(Number(v).toFixed(dec)));
const defaults=()=>({version:8,level:60,name:"My ROX build",tab:"summary",selected:0,awakeType:"up",targetTier:3,estimated:true,round:"nearest",cardMode:"scaled",linked:true,active:{div:true,comp:true,pet:true},over:{},types:{},cities:{},cards:clone(CARD_BASE),petName:"Thanatos SP",rawUpgrade:10000,rawRef:240,rawEnchant:41.25,comparison:clone(CURRENT_WIND_HAWK)});
const storageKey="rox-sea-planner-v8",historyKey=storageKey+"-history";
let state=defaults(),history=[];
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
const ratio=()=>state.level/160;
const round=v=>state.round==="up"?Math.ceil(v):Math.round(v);
function get(k,base,unit=""){return state.over[k]??(unit==="%"?base*ratio():round(base*ratio()))}
function set(k,v){state.over[k]=clamp(v)}
const refLevels=()=>EQUIPMENT.map((_,i)=>get("r"+i,15));
const upgradeLevels=()=>UPGRADE.map((b,i)=>get("u"+i,b));
const enchantLevel=(i,j)=>get("el"+i+"-"+j,ENCHANTS[i][j][0]==="Unknown"?0:15);
const enchantTotals=()=>EQUIPMENT.map((_,i)=>ENCHANTS[i].reduce((a,_,j)=>a+enchantLevel(i,j),0));
const enchantType=(i,j)=>state.types[i+"-"+j]||ENCHANTS[i][j][0];
const enchantUnit=(i,j)=>ENCHANT_TYPES.includes(enchantType(i,j))&&["STR","DEX","AGI","P.ATK","ASPD","CRIT","Unknown"].includes(enchantType(i,j))?"":"%";
const enchantValue=(i,j)=>get("ev"+i+"-"+j,ENCHANTS[i][j][1],enchantUnit(i,j));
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
function req(type,t,i){if(type==="up")return (i<2?40:i<5?20:10)+(i<2?20:i<5?10:5)*t;if(type==="ref")return 5+t;return 3*(5+t)}
const need=t=>Math.min(8,2*t);
const inferred=(type,t)=>type==="up"?t>=6:t>=3&&t<=9;
const awakeValues=type=>type==="up"?upgradeLevels():type==="ref"?refLevels():enchantTotals();
const eligibleTier=(type,t)=>type==="up"?(state.estimated||t<=5):(t===1||t===2||t===10||state.estimated);
function count(type,t){return awakeValues(type).filter((v,i)=>v>=req(type,t,i)).length}
function tier(type){for(let t=10;t>=1;t--)if(eligibleTier(type,t)&&count(type,t)>=need(t))return t;return 0}
function tierLabel(type,t){return t===0?"Not unlocked":"Tier "+ROMAN[t]+(inferred(type,t)?" · estimated":"")}
function plan(type,t){
 const v=awakeValues(type),gaps=v.map((x,i)=>Math.max(0,req(type,t,i)-x));
 const chosen=gaps.map((g,i)=>({g,i})).sort((a,b)=>a.g-b.g||a.i-b.i).slice(0,need(t)).map(x=>x.i);
 return {v,gaps,chosen,total:chosen.reduce((n,i)=>n+gaps[i],0)};
}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state));localStorage.setItem(historyKey,JSON.stringify(history))}catch(e){console.warn(e)}}
let timer;function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>el.classList.remove("show"),3000)}
const $=id=>document.getElementById(id);
const option=(v,label,selected)=>'<option value="'+esc(v)+'"'+(String(v)===String(selected)?" selected":"")+'>'+esc(label)+'</option>';
const input=(key,v,label,integer=false)=>'<input aria-label="'+esc(label)+'" data-key="'+esc(key)+'" type="number" min="0" step="'+(integer?"1":"0.01")+'" value="'+esc(num(v,integer?0:2))+'">';
const checkbox=(key,checked,label)=>'<label class="switch-label"><input data-setting="'+esc(key)+'" type="checkbox" '+(checked?"checked":"")+'>'+esc(label)+'</label>';
const button=(action,label,variant="secondary",attrs="")=>'<button class="button '+variant+'" data-action="'+action+'" '+attrs+'>'+esc(label)+'</button>';
const panel=(title,desc,body,extra="")=>'<section class="panel"><div class="panel-head"><div><h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':"")+'</div>'+extra+'</div>'+body+'</section>';
const table=(heads,rows)=>'<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const row=(label,value)=>'<div class="listrow"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
const progress=(a,b)=>'<div class="progress"><div class="'+(a>=b?"done":"")+'" style="width:'+Math.min(100,a/b*100)+'%"></div></div>';
function statPanel(g){
 const rows=GROUPS[g].map((r,i)=>[esc(r[0]),'<span class="muted">'+fmt(r[1],r[2])+'</span>',input(g+i,get(g+i,r[1],r[2]),r[0]+(r[2]?" (%)":""),!r[2]),'<strong>'+fmt(g==="stats"?stat(i):sources(g,i),r[2])+'</strong>']);
 const opt=g==="stats"?checkbox("linked",state.linked,"Link matching additive bonuses"):checkbox("active."+g,state.active[g],"Apply module");
 const desc=g==="stats"?"Editable proportional targets precede any linked source adjustments.":g==="pet"?"Pet level, skill and attributes are theoretical targets; PvP effects are not MVP bonuses.":"Offensive attribute targets from the reference build.";
 let top=g==="pet"?'<div class="panel-body"><label>Pet name</label><input data-text="petName" value="'+esc(state.petName)+'"><p class="hint">Reference: S Rank · Lv. 21 · Fiendblade Cleave Lv. 6</p></div>':"";
 return panel(NAMES[g],desc,top+table(["Attribute","Lv. 160 reference","Target (editable)","Adjusted / active"],rows),opt)+(g==="stats"?'<div class="notice">Linked effects apply only changes to matching additive attributes. P.ATK percentage, STR percentage, upgrade and Awakening conversions are not inferred into total combat stats.</div>':'');
}
function equipmentPanel(){
 const rows=EQUIPMENT.map((n,i)=>['<strong>'+esc(n)+'</strong><div class="muted small">'+esc(SLOT[i])+'</div>','<span class="muted">+15 / '+UPGRADE[i]+'</span>',input("r"+i,refLevels()[i],SLOT[i]+" refinement",true),input("u"+i,upgradeLevels()[i],SLOT[i]+" upgrade",true),button("select-equip","Details","text-button",'data-index="'+i+'"')]);
 const i=state.selected;
 const ench=ENCHANTS[i].map((e,j)=>'<div class="mini"><h3>Slot '+(j+1)+'</h3><div class="field-grid"><div><label>Enchantment</label><select data-type="'+i+'-'+j+'" aria-label="Enchantment type '+(j+1)+'">'+ENCHANT_TYPES.map(x=>option(x,x,enchantType(i,j))).join("")+'</select></div><div><label>Level</label>'+input("el"+i+"-"+j,enchantLevel(i,j),"Enchant level "+(j+1),true)+'</div><div><label>Value '+enchantUnit(i,j)+'</label>'+input("ev"+i+"-"+j,enchantValue(i,j),"Enchant value "+(j+1))+'</div><div><label>Location</label><input data-city="'+i+'-'+j+'" value="'+esc(state.cities[i+"-"+j]??e[2])+'" aria-label="Enchant location '+(j+1)+'"></div></div><p class="hint">Reference: '+esc(e[0])+' '+fmt(e[1],e[3])+' · '+esc(e[2])+' · Lv. '+(e[0]==="Unknown"?0:15)+'</p></div>').join("");
 const cards=state.cards[i].map((c,j)=>'<div class="mini"><div class="inline-actions"><h3>Card slot '+(j+1)+'</h3>'+button("remove-card","Remove","text-button",'data-index="'+j+'"')+'</div><select data-card="'+j+'" aria-label="Card slot '+(j+1)+'">'+CARDS.map((a,k)=>option(k,a[0],c)).join("")+'</select>'+CARDS[c][1].map(e=>row(e[0],fmt(e[1]*(state.cardMode==="scaled"?ratio():1),e[2]))).join("")+'</div>').join("");
 return panel("Equipment progression","Refinement and upgrade levels scale with the selected Base Level.",table(["Equipment","Reference + / Lv.","Refine +","Upgrade Lv.",""],rows),'<select class="small-input" data-setting="round" aria-label="Level rounding">'+option("nearest","Nearest level",state.round)+option("up","Round up",state.round)+'</select>')+
 panel("Equipment details","Edit enchantments and cards for each equipment slot.",'<div class="panel-body"><label>Equipment slot</label><select data-setting="selected">'+EQUIPMENT.map((e,k)=>option(k,e,i)).join("")+'</select><div class="spacer">'+(i===7||i===6?'<label>'+ (i===7?"Refinement Crit DMG Bonus (%)":"Refinement STR increase (%)")+'</label>'+input("rb"+i,get("rb"+i,i===7?240:48,"%"),"Refinement bonus"):'')+'</div><h3 class="spacer">Enchantments</h3><div class="spacer">'+ench+'</div><h3 class="spacer">Cards</h3><div class="spacer"><label>Card bonus mode</label><select data-setting="cardMode">'+option("scaled","Proportional bonus targets",state.cardMode)+option("fixed","Fixed card effects",state.cardMode)+'</select></div><div class="spacer">'+cards+'</div><div class="spacer">'+button("add-card","Add simulated card slot")+'</div></div>');
}
function awakeningPanel(){
 const type=state.awakeType,t=state.targetTier,p=plan(type,t),a=tier(type),rawKey=type==="up"?"rawUpgrade":type==="ref"?"rawRef":"rawEnchant",raw=state[rawKey];
 const cards=["ref","up","en"].map(k=>'<div class="mini"><span class="muted">'+({ref:"Refine",up:"Upgrade",en:"Enchant"})[k]+' Awakening</span><strong class="tier-main">'+tierLabel(k,tier(k))+'</strong><span class="positive">+'+(tier(k)*10)+'% effect</span></div>').join("");
 const rows=SLOT.map((n,i)=>[esc(n), type==="en"?'<strong>'+p.v[i]+'</strong><br><small class="muted">Edit individual enchants</small>':input((type==="up"?"u":"r")+i,p.v[i],n+" "+type,true),'<span class="num">+'+req(type,t,i)+'</span>',p.gaps[i]?'<span class="warning">+'+p.gaps[i]+'</span>':'<span class="positive">Met</span>',p.gaps[i]&&p.chosen.includes(i)?"Priority":p.gaps[i]?"Optional":"Qualified"]);
 const tierRows=Array.from({length:10},(_,i)=>i+1).map(k=>{const c=count(type,k);return ['Tier '+ROMAN[k]+(inferred(type,k)?' <span class="tag warn">Estimated</span>':''), type==="up"?req(type,k,0)+" / "+req(type,k,2)+" / "+req(type,k,5):"+"+req(type,k,0),c+" / "+need(k)+progress(c,need(k)),"+"+k*10+"%",'<span class="tag '+(c>=need(k)&&eligibleTier(type,k)?"good":"")+'">'+(!eligibleTier(type,k)?"Excluded":c>=need(k)?"Met":"Not met")+'</span>']});
 return panel("Awakening engine","Discrete unlock tiers based on individual equipment requirements, not fractional Base Level bonuses.",'<div class="panel-body"><div class="grid-3">'+cards+'</div><div class="spacer subnav">'+["ref","up","en"].map(k=>button("awake-type",({ref:"Refinement",up:"Upgrade",en:"Enchantment"})[k],"secondary",'data-value="'+k+'" aria-pressed="'+(k===type)+'"')).join("")+'</div><div class="controls spacer">'+checkbox("estimated",state.estimated,"Include inferred tiers")+(type==="up"?button("latest-upgrade","Use latest screenshot preset"):"")+'</div><p class="hint">Upgrade I–V follow screenshot-derived thresholds. VI–X are partly inferred. Refine and Enchant I, II and X were transcribed earlier; III–IX are assumed. Off-hand enchantment data is unknown.</p><div class="spacer"><label>Target tier</label><select data-setting="targetTier">'+Array.from({length:10},(_,i)=>i+1).map(k=>option(k,"Tier "+ROMAN[k]+" — "+k*10+"%"+(inferred(type,k)?" (estimated)":""),t)).join("")+'</select></div></div>'+table(["Equipment","Current","Target","Gap","Priority"],rows)+'<div class="panel-body"><div class="grid-2"><div class="mini"><span class="muted">Equipment qualified</span><strong class="tier-main">'+count(type,t)+' / '+need(t)+'</strong>'+progress(count(type,t),need(t))+'</div><div class="mini"><span class="muted">Minimum additional levels</span><strong class="tier-main warning">+'+p.total+'</strong><small class="muted">Sorted by level gap, not material cost</small></div></div><div class="spacer">'+button("apply-tier","Apply Tier "+ROMAN[t]+" minimum targets","primary",p.total===0?"disabled":"")+'</div></div>')+
 panel("Tier requirements",type==="up"?"Threshold columns: Weapon / Armor / Accessory.":"Per-equipment requirement.",table(["Tier","Threshold","Progress","Effect","Status"],tierRows))+
 panel("Awakening multiplier","Enter a raw equipment attribute before Awakening. This calculator does not alter total character stats.",'<div class="panel-body"><label>Original attribute (pre-Awakening)</label><input data-raw="'+rawKey+'" type="number" min="0" step="0.01" value="'+esc(raw)+'"><div class="grid-3 spacer"><div class="mini"><span class="muted">Multiplier</span><strong class="tier-main">×'+(1+a/10).toFixed(2)+'</strong></div><div class="mini"><span class="muted">Additional attribute</span><strong class="tier-main positive">+'+num(raw*a/10)+'</strong></div><div class="mini"><span class="muted">Final attribute</span><strong class="tier-main">'+Number(raw*(1+a/10)).toLocaleString("en-US",{maximumFractionDigits:2})+'</strong></div></div><p class="hint">Do not apply this again if your in-game tooltip already includes Awakening.</p></div>');
}
function overview(){
 const blocks=[["stats","Character targets",[2,4,6,7,8,9,10]],["div","Divinity",[7,8,9,13,15]],["comp","Companion",[0,1,3,4,6]],["pet",state.petName,[0,1,2,3,7]]].map(([g,title,ids])=>panel(title,"",'<div class="panel-body">'+ids.map(i=>row(GROUPS[g][i][0],fmt(g==="stats"?stat(i):sources(g,i),GROUPS[g][i][2]))).join("")+'</div>',button("goto","Edit","text-button",'data-value="'+g+'"'))).join("");
 return '<div class="notice">Level '+state.level+' targets are '+(ratio()*100).toFixed(3)+'% of the Level 160 benchmark. Equipment and module targets are mathematical estimates; check in-game eligibility and caps.</div><div class="grid-2">'+blocks+'</div>'+
 panel("Equipment & Awakening","Equipment targets and currently qualifying tiers.",table(["Equipment","Refinement","Upgrade"],EQUIPMENT.map((e,i)=>[esc(e),"+"+refLevels()[i],fmt(upgradeLevels()[i])])),button("goto","Edit","text-button",'data-value="equip"'))+
 panel("Awakening status","Tier values depend on equipment thresholds.",'<div class="panel-body grid-3">'+["ref","up","en"].map(k=>'<div class="mini"><span class="muted">'+({ref:"Refinement",up:"Upgrade",en:"Enchantment"})[k]+'</span><strong class="tier-main">'+tierLabel(k,tier(k))+'</strong><span class="positive">+'+tier(k)*10+'%</span></div>').join("")+'</div>',button("goto","View tiers","text-button",'data-value="awake"'));
}
function comparisonPanel(){
 const r=GROUPS.stats.map(([name,b,u],i)=>{const v=stat(i),mine=state.comparison[name],dif=mine===undefined?null:mine-v;return [esc(name),fmt(v,u),'<input type="number" min="0" step="0.01" data-compare="'+esc(name)+'" aria-label="My '+esc(name)+'" value="'+(mine===undefined?"":esc(mine))+'" placeholder="—">',dif===null?"—":'<span class="'+(dif>=0?"positive":"negative")+'">'+(dif>=0?"+":"")+fmt(dif,u)+(u==="%"?" pts":"")+'</span>']});
 return panel("Compare your build","Prefilled with your previously reported Wind Hawk values. Enter your latest actual values for comparison.",table(["Attribute","Target","Your build","Difference"],r),button("clear-comparison","Clear comparison"))+'<div class="notice">A higher stat is not necessarily higher DPS. The benchmark is a STR Fire build; your Wind Hawk may use DEX and Neutral. No unverified combat formula is applied.</div>';
}
function savedPanel(){
 const list=history.length?table(["Saved build","Base level","Saved at","Actions"],history.map((x,i)=>[esc(x.build.name),esc(x.build.level),esc(new Date(x.date).toLocaleString()),'<div class="inline-actions">'+button("restore","Restore","secondary",'data-index="'+i+'"')+button("delete-save","Delete","text-button",'data-index="'+i+'"')+'</div>'])):'<div class="empty">No saved builds yet. Select Save build to create a restorable snapshot.</div>';
 return panel("Saved builds","Snapshots are kept in this browser. Export JSON to back them up or transfer them to a different device.",list,button("import","Import JSON","primary"));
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
function setEnchantLevel(i,j,n){n=Math.round(clamp(n));set("el"+i+"-"+j,n);const e=ENCHANTS[i][j];if(enchantType(i,j)===e[0])set("ev"+i+"-"+j,e[1]*n/15)}
function applyTier(){const type=state.awakeType,t=state.targetTier,p=plan(type,t);p.chosen.forEach(i=>{if(!p.gaps[i])return;if(type==="up"||type==="ref")set((type==="up"?"u":"r")+i,Math.max(p.v[i],req(type,t,i)));else{let remaining=p.gaps[i];for(let j=0;j<3&&remaining>0;j++){const old=enchantLevel(i,j),add=Math.min(Math.max(0,15-old),remaining);setEnchantLevel(i,j,old+add);remaining-=add}}});render();toast("Minimum tier targets applied. Review assumed thresholds and unknown slots.")}
function buildSummary(){return "ROX SEA V8 — "+state.name+"\nBase Level: "+state.level+" / 160 ("+(ratio()*100).toFixed(3)+"%)\n\n"+Object.entries(GROUPS).map(([g,r])=>NAMES[g]+"\n"+r.map((a,i)=>a[0]+": "+fmt(g==="stats"?stat(i):sources(g,i),a[2])).join("\n")).join("\n\n")+"\n\nEQUIPMENT\n"+EQUIPMENT.map((e,i)=>e+" | Refine +"+refLevels()[i]+" | Upgrade "+upgradeLevels()[i]+"\n"+ENCHANTS[i].map((_,j)=>enchantType(i,j)+": "+fmt(enchantValue(i,j),enchantUnit(i,j))+" Lv."+enchantLevel(i,j)+" ("+(state.cities[i+"-"+j]??ENCHANTS[i][j][2])+")").join("\n")+"\nCards: "+state.cards[i].map(c=>CARDS[c][0]).join(", ")).join("\n\n")+"\n\nAWAKENING\n"+["ref","up","en"].map(k=>k+": "+tierLabel(k,tier(k))+" (+"+tier(k)*10+"%)").join("\n")+"\n\nHypothetical progression planner."}
function download(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="rox-build-lv-"+state.level+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Build exported.")}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.tab){go(b.dataset.tab);return}
 if(b.dataset.level){changeLevel(b.dataset.level);return}
 const a=b.dataset.action;
 if(a==="goto")go(b.dataset.value);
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
