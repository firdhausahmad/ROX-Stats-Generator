"use strict";
// Shared numeric formatting and safe text rendering.
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,min=0,max=1e12)=>Math.min(max,Math.max(min,Number.isFinite(Number(n))?Number(n):min));
const fmt=(v,u="")=>Number(v).toLocaleString("en-US",{minimumFractionDigits:u==="%"?2:0,maximumFractionDigits:u==="%"?2:0})+u;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const num=(v,dec=2)=>String(Number(Number(v).toFixed(dec)));
