/* Shared UI helpers (used by the public site and the admin page). */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'now':m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d'};
const fmtT=t=>new Date(t).toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'});
const toast=(m,bad)=>{const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',2800)};
const empty=(i,t,s='')=>`<div class="empty"><div class="ei">${i}</div><h3>${esc(t)}</h3><p>${esc(s)}</p></div>`;
const crest=(t,big)=>`<span class="crest${big?' big':''}" style="--c:${t.color}">${esc(t.short.slice(0,2))}</span>`;
