"use strict";
const ENCHANTS=[
 [["Crit DMG Bonus",198,"Rachel","%"],["STR",225,"Payon",""],["STR",225,"Payon",""]],
 Array.from({length:3},()=>["Unknown",0,"Unknown",""]),
 [["Increase STR",13.2,"Rachel","%"],["STR",165,"Rachel",""],["STR",165,"Rachel",""]],
 Array.from({length:3},()=>["STR",165,"Rachel",""]),
 [["Increase STR",13.2,"Rachel","%"],["STR",165,"Rachel",""],["STR",165,"Rachel",""]],
 ...Array.from({length:3},()=>Array.from({length:3},()=>["Fire Enhancement",41.25,"Rachel","%"]))
];
const ENCHANT_TYPES=["Unknown","STR","DEX","AGI","Increase STR","Increase DEX","P.ATK","ASPD","Final ASPD","CRIT","Final CRIT","Crit DMG Bonus","Final P.DMG Bonus","Fire Enhancement","Neutral Enhancement","Bonus DMG to Small"];
