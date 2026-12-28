"use strict";
// Master Base Level scaling and numerical overrides.
const ratio=()=>state.level/160;
const round=v=>state.round==="up"?Math.ceil(v):Math.round(v);
function get(k,base,unit=""){return state.over[k]??(unit==="%"?base*ratio():round(base*ratio()))}
function set(k,v){state.over[k]=clamp(v)}
