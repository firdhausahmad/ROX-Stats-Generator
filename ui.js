"use strict";
// Shared DOM and layout helpers.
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
