"use strict";
// Preserve V8 JSON schema and shared storage keys for backward compatibility.
const defaults=()=>({version:8,level:60,name:"My ROX build",tab:"summary",selected:0,awakeType:"up",targetTier:3,estimated:true,round:"nearest",cardMode:"scaled",linked:true,active:{div:true,comp:true,pet:true},over:{},types:{},cities:{},cards:clone(CARD_BASE),petName:"Thanatos SP",rawUpgrade:10000,rawRef:240,rawEnchant:41.25,comparison:clone(CURRENT_WIND_HAWK)});
const storageKey="rox-sea-planner-v8",historyKey=storageKey+"-history";
let state=defaults(),history=[];
