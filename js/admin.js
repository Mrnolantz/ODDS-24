/* Admin dashboard. DEMO NOTE: the admin check here runs in the browser, so it is NOT real protection.
   In production every action below must be an authenticated API call authorised on the server. */
let tab='users';
const pill=(s)=>`<span class="pill ${s}">${esc(s)}</span>`;
const item=(t,meta,acts)=>`<div class="card it"><div><b>${t}</b><small>${meta}</small></div><div class="acts">${acts}</div></div>`;
const btn=(a,c,id,l,extra='')=>`<button class="btn sm ghost" data-a="${a}" data-c="${c}" data-id="${id}" ${extra}>${l}</button>`;
function render(){const root=$('#admin');
  if(!Store.can('admin')){root.innerHTML=empty('🔒','Admins only','Log in with an admin account on the main site, then come back.')+'<p class="c"><a class="btn" href="index.html#/login">Log in</a></p>';return}
  const db=Store.db,u=id=>(Store.by('users',id)||{name:'?'}).name,openR=db.reports.filter(r=>r.status==='open');
  const stats=[['Users',db.users.length],['Posts',db.posts.length],['Predictions',db.predictions.length],['Open reports',openR.length]];
  const lists={
    users:db.users.map(x=>item(esc(x.name),esc(x.email)+' · '+x.role,pill(x.status)+(x.id===Store.me.id?'':btn('mod','users',x.id,x.status==='active'?'Suspend':'Reactivate',`data-v="${x.status==='active'?'suspended':'active'}"`)))),
    posts:db.posts.map(x=>item(esc(x.text.slice(0,80)),'by '+esc(u(x.userId)),pill(x.status)+btn('mod','posts',x.id,x.status==='hidden'?'Show':'Hide',`data-v="${x.status==='hidden'?'ok':'hidden'}"`)+btn('purge','posts',x.id,'Delete'))),
    predictions:db.predictions.map(x=>item(esc(x.note.slice(0,80)),'by '+esc(u(x.userId)),pill(x.status)+btn('mod','predictions',x.id,x.status==='hidden'?'Show':'Hide',`data-v="${x.status==='hidden'?'ok':'hidden'}"`)+btn('purge','predictions',x.id,'Delete'))),
    reports:db.reports.slice().reverse().map(x=>{const t=Store.by({post:'posts',prediction:'predictions'}[x.type],x.targetId);
      return item(esc(x.reason),`${x.type}: ${esc(t?(t.text||t.note).slice(0,50):'(deleted)')} · reported by ${esc(u(x.userId))}`,pill(x.status)+(x.status==='open'?btn('resolve','reports',x.id,'Hide content')+btn('dismiss','reports',x.id,'Dismiss'):''))})};
  const l=lists[tab];
  root.innerHTML=`<div class="stats">${stats.map(([k,v])=>`<div class="card"><b>${v}</b><small>${k}</small></div>`).join('')}</div>
  <div class="chips">${Object.keys(lists).map(k=>`<button class="chip ${tab===k?'on':''}" data-tab="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
  ${l.length?l.join(''):empty('✓','Nothing here yet','Items will appear as members use the app.')}`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;return render()}
  const b=e.target.closest('[data-a]');if(!b)return;const{a,c,id,v}=b.dataset;
  try{if(a==='mod')Store.mod(c,id,{status:v});else if(a==='purge'){if(!confirm('Delete permanently?'))return;Store.purge(c,id)}else Store.resolve(id,a==='resolve');toast('Done');render()}catch(x){toast(x.message,1)}});
(async()=>{try{await Store.init()}catch(e){return $('#admin').innerHTML=empty('⚠️','Could not start',e.message)}render()})();
