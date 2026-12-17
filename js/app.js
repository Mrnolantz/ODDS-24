/* ODDS 24 — router + pages. Pages return HTML; events are delegated via data-act / data-form / data-f. */
const F={st:'all',lg:'all',q:'',day:'all',edit:null,open:null};
const R={};let CUR;
const teamOf=id=>Store.db.teams.find(t=>t.id===id);
const lgName=id=>(Store.db.leagues.find(l=>l.id===id)||{}).name||id;
const pickLbl=(m,p)=>p==='H'?teamOf(m.home).name:p==='A'?teamOf(m.away).name:'Draw';
const vis=x=>x.status!=='hidden';
const draw=h=>{$('#view').innerHTML=h};
const dd=m=>Math.floor((m.kickoff-new Date().setHours(0,0,0,0))/864e5);
const dayOk=m=>({all:1,today:dd(m)===0,tmr:dd(m)===1,yday:dd(m)===-1,week:m.status==='completed'?dd(m)>=-6:dd(m)<=6})[F.day];
const NAV=[['home','Home','⌂'],['live','Live','●'],['fixtures','Fixtures','▦'],['results','Results','✓'],['predictions','Predict','◎'],['community','Community','☰']];

/* ---------- components ---------- */
const row=(t,s,show)=>`<div class="tr">${crest(t)}<span>${esc(t.name)}</span><b>${show?s:'–'}</b></div>`;
const card=m=>{const sh=m.status!=='upcoming';return`<a class="mc ${m.status}" href="#/match/${m.id}"><div class="lg"><span>${esc(lgName(m.league))}</span><span class="st ${m.status}">${m.status==='live'?'● LIVE '+m.min+"'":m.status==='completed'?'FT':fmtT(m.kickoff)}</span></div>${row(teamOf(m.home),m.hs,sh)}${row(teamOf(m.away),m.as,sh)}<i class="demo">DEMO</i></a>`};
const cards=(ms,t,s)=>ms.length?`<div class="grid">${ms.map(card).join('')}</div>`:empty('⚽',t,s);
const av=u=>`<a class="av" href="#/profile/${u.id}">${esc(u.name[0])}</a>`;
const predCard=p=>{const u=Store.by('users',p.userId),m=Store.by('matches',p.matchId),me=Store.me,own=me&&p.userId===me.id;
  return`<article class="post"><header>${av(u)}<div><a href="#/profile/${u.id}"><b>${esc(u.name)}</b></a><small>${ago(p.createdAt)}</small></div></header>
  <div class="pm"><a href="#/match/${m.id}">${esc(teamOf(m.home).short)} v ${esc(teamOf(m.away).short)}</a><span class="pill">${esc(pickLbl(m,p.pick))}</span></div><p>${esc(p.note)}</p>
  <footer>${own?`<button data-act="editPred" data-id="${p.id}">Edit</button><button data-act="delPred" data-id="${p.id}">Delete</button>`:''}<button data-act="report" data-t="prediction" data-id="${p.id}">⚑ Report</button></footer></article>`};
const postCard=p=>{const u=Store.by('users',p.userId),likes=Store.db.likes.filter(l=>l.postId===p.id),cs=Store.db.comments.filter(c=>c.postId===p.id&&vis(c)),me=Store.me,liked=me&&likes.some(l=>l.userId===me.id);
  return`<article class="post"><header>${av(u)}<div><a href="#/profile/${u.id}"><b>${esc(u.name)}</b></a><small>${ago(p.createdAt)}</small></div></header><p>${esc(p.text)}</p>
  <footer><button data-act="like" data-id="${p.id}" class="${liked?'on':''}" aria-label="Like">♥ ${likes.length}</button>
  <details ${F.open===p.id?'open':''}><summary>💬 ${cs.length}</summary>${cs.map(c=>`<div class="cm"><b>${esc(Store.by('users',c.userId).name)}</b> ${esc(c.text)}</div>`).join('')}
  ${me?`<form class="inl" data-form="comment" data-id="${p.id}"><input name="text" maxlength="200" placeholder="Write a comment" required><button class="btn sm">Send</button></form>`:'<a class="lnk" href="#/login">Log in to comment</a>'}</details>
  <button data-act="report" data-t="post" data-id="${p.id}">⚑ Report</button>${me&&p.userId===me.id?`<button data-act="delPost" data-id="${p.id}">Delete</button>`:''}</footer></article>`};
const sec=(t,l,h)=>`<section><div class="sh"><h2>${t}</h2>${l?`<a href="${l}">See all</a>`:''}</div>${h}</section>`;

/* ---------- list pages with filters ---------- */
const chips=(k,o)=>`<div class="chips">${o.map(([v,l])=>`<button class="chip ${F[k]===v?'on':''}" data-f="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const bar=k=>(k==='live'?chips('st',[['all','All'],['live','Live'],['upcoming','Upcoming'],['completed','Completed']]):
  chips('day',k==='upcoming'?[['all','All dates'],['today','Today'],['tmr','Tomorrow'],['week','7 days']]:[['all','All dates'],['today','Today'],['yday','Yesterday'],['week','7 days']]))+
  `<div class="row2"><select data-f="lg" aria-label="Competition"><option value="all">All competitions</option>${Store.db.leagues.map(l=>`<option value="${l.id}" ${F.lg===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select>
  <input type="search" data-f="q" placeholder="Search team" value="${esc(F.q)}" aria-label="Search team"></div>`;
function filt(ms,k){const q=F.q.trim().toLowerCase();
  return ms.filter(m=>(k==='live'?F.st==='all'||m.status===F.st:m.status===k)&&(F.lg==='all'||m.league===F.lg)&&(k==='live'||dayOk(m))&&
    (!q||teamOf(m.home).name.toLowerCase().includes(q)||teamOf(m.away).name.toLowerCase().includes(q)))
   .sort((a,b)=>k==='completed'?b.kickoff-a.kickoff:a.kickoff-b.kickoff)}
function paint(full){if(full)$('#bar').innerHTML=bar(CUR.k);$('#list').innerHTML=cards(filt(CUR.ms,CUR.k),'No matches found','Try another filter or a different search.')}
async function listPage(k,title,sub){CUR={k,ms:await Api.matches()};
  draw(`<h1>${title}</h1><p class="sub">${sub}</p><div class="notice">Simulated demo data — not real scores.</div><div id="bar"></div><div id="list"></div>`);paint(1)}
R.live=()=>listPage('live','Live scores','Live, upcoming and finished matches in one place.');
R.fixtures=()=>listPage('upcoming','Fixtures','Upcoming matches.');
R.results=()=>listPage('completed','Results','Completed matches.');

/* ---------- pages ---------- */
R.home=async()=>{const ms=await Api.matches(),db=Store.db,by=s=>ms.filter(m=>m.status===s),up=by('upcoming').sort((a,b)=>a.kickoff-b.kickoff),f=up[0],
  preds=db.predictions.filter(vis).slice(-3).reverse(),posts=db.posts.filter(vis).slice(0,3);
  draw(`<div class="hero"><div><h1>FOOTBALL NEVER STOPS.</h1><p>Scores, fixtures, results and a fan community. Built for Tanzania and East Africa.</p><a class="btn" href="#/live">Open live scores</a></div>
  ${f?`<a class="feat" href="#/match/${f.id}"><small>Featured · ${esc(lgName(f.league))}</small><div>${crest(teamOf(f.home),1)}<b>vs</b>${crest(teamOf(f.away),1)}</div><strong>${esc(teamOf(f.home).name)} v ${esc(teamOf(f.away).name)}</strong><small>${fmtT(f.kickoff)}</small></a>`:''}</div>
  <div class="notice">Demo build — all matches are simulated.</div>
  ${sec('Live now','#/live',cards(by('live'),'No live matches','Check fixtures for what is next.'))}
  ${sec('Upcoming fixtures','#/fixtures',cards(up.slice(0,4),'No fixtures yet'))}
  ${sec('Latest results','#/results',cards(by('completed').sort((a,b)=>b.kickoff-a.kickoff).slice(0,4),'No results yet'))}
  ${sec('Community predictions','#/predictions',preds.length?preds.map(predCard).join(''):empty('◎','No predictions yet','Be the first to make one.'))}
  ${sec('Latest posts','#/community',posts.length?posts.map(postCard).join(''):empty('☰','No posts yet','Start the conversation.'))}`)};

R.match=async id=>{const m=(await Api.matches()).find(x=>x.id===id);if(!m)return R.nf();
  const h=teamOf(m.home),a=teamOf(m.away),ps=Store.db.predictions.filter(p=>p.matchId===id&&vis(p)),n=k=>ps.filter(p=>p.pick===k).length,sh=m.status!=='upcoming';
  draw(`<a class="back" href="javascript:history.back()">← Back</a><div class="mhero"><small>${esc(lgName(m.league))} · <span class="st ${m.status}">${m.status==='live'?'● LIVE '+m.min+"'":m.status==='completed'?'Full time':'Upcoming'}</span></small>
  <div class="mh"><div>${crest(h,1)}<b>${esc(h.name)}</b></div><div class="big">${sh?m.hs+' – '+m.as:'v'}</div><div>${crest(a,1)}<b>${esc(a.name)}</b></div></div>
  <small>${new Date(m.kickoff).toLocaleString([],{dateStyle:'full',timeStyle:'short'})}</small><i class="demo">DEMO · simulated</i></div>
  ${m.status!=='completed'?`<p class="c"><a class="btn" href="#/predictions/${m.id}">Predict this match</a></p>`:''}
  ${sec('Community picks ('+ps.length+')','',`<p class="sub">${esc(h.short)} win ${n('H')} · Draw ${n('D')} · ${esc(a.short)} win ${n('A')}</p>${ps.length?ps.map(predCard).join(''):empty('◎','No predictions for this match','Be the first.')}`)}`)};

R.predictions=async pre=>{const ms=await Api.matches(),me=Store.me,ed=F.edit&&Store.by('predictions',F.edit),open=ms.filter(m=>m.status!=='completed'),
  all=Store.db.predictions.filter(vis).slice().reverse(),sel=ed?ed.matchId:pre;
  const form=me?`<form class="card" data-form="pred"><h3>${ed?'Edit prediction':'New prediction'}</h3>
  <label>Match<select name="matchId" ${ed?'disabled':''}>${open.map(m=>`<option value="${m.id}" ${sel===m.id?'selected':''}>${esc(teamOf(m.home).name)} v ${esc(teamOf(m.away).name)}</option>`).join('')}</select></label>
  <fieldset><legend>Your pick</legend><div class="picks">${[['H','Home win'],['D','Draw'],['A','Away win']].map(([v,l])=>`<label class="pk"><input type="radio" name="pick" value="${v}" ${ed&&ed.pick===v?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>
  <label>Why? (5–140 characters)<textarea name="note" maxlength="140" rows="2" required>${ed?esc(ed.note):''}</textarea></label>
  <button class="btn">${ed?'Save changes':'Publish prediction'}</button>${ed?' <button type="button" class="btn ghost" data-act="cancelEdit">Cancel</button>':''}</form>`
  :`<div class="card c"><p>Log in to publish your own predictions.</p><a class="btn" href="#/login">Log in</a></div>`;
  draw(`<h1>Predictions</h1><p class="sub">Just for fun. No betting, no money.</p>${form}${sec('From the community','',all.length?all.map(predCard).join(''):empty('◎','No predictions yet','Publish the first one.'))}`)};

R.community=()=>{const me=Store.me,ps=Store.db.posts.filter(vis);
  draw(`<h1>Community</h1><p class="sub">Talk football with other fans.</p>
  ${me?`<form class="card" data-form="post"><label>Share something<textarea name="text" maxlength="500" rows="3" placeholder="What's the football talk today?" required></textarea></label><button class="btn">Post</button></form>`:`<div class="card c"><p>Log in to post and comment.</p><a class="btn" href="#/login">Log in</a></div>`}
  ${ps.length?ps.map(postCard).join(''):empty('☰','No posts yet','Start the conversation.')}`)};

R.profile=id=>{const me=Store.me;if(id==='me'){if(!me)return location.hash='#/login';id=me.id}
  const u=Store.by('users',id);if(!u)return R.nf();const own=me&&me.id===id,ps=Store.db.posts.filter(p=>p.userId===id&&vis(p)),pr=Store.db.predictions.filter(p=>p.userId===id&&vis(p));
  draw(`<div class="mhero"><span class="av lg">${esc(u.name[0])}</span><h1>${esc(u.name)}</h1><p class="sub">${esc(u.bio||'No bio yet.')}</p><small>Joined ${new Date(u.joined).toLocaleDateString()} · ${ps.length} posts · ${pr.length} predictions</small></div>
  ${own?`<form class="card" data-form="profile"><h3>Edit profile</h3><label>Name<input name="name" value="${esc(u.name)}" maxlength="40" required></label><label>Bio<textarea name="bio" maxlength="160" rows="2">${esc(u.bio)}</textarea></label>
  <button class="btn">Save profile</button> <button type="button" class="btn ghost" data-act="logout">Log out</button></form>`:''}
  ${sec('Predictions','',pr.length?pr.map(predCard).join(''):empty('◎','No predictions yet'))}${sec('Posts','',ps.length?ps.map(postCard).join(''):empty('☰','No posts yet'))}`)};

const authForm=(k,t,fields,alt)=>draw(`<form class="card auth" data-form="${k}"><h1>${t}</h1><p class="notice">Demo sign-in only — stored in this browser, not production-secure.</p>${fields}<button class="btn">${t}</button><p class="c">${alt}</p>
  ${k==='login'?'<p class="fine">Try amina@odds24.demo or admin@odds24.demo · password demo1234</p>':''}</form>`);
R.login=()=>authForm('login','Log in','<label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label>','New here? <a href="#/register">Create an account</a>');
R.register=()=>authForm('register','Create account','<label>Name<input name="name" maxlength="40" required></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password (8+ characters)<input name="password" type="password" minlength="8" required autocomplete="new-password"></label>','Have an account? <a href="#/login">Log in</a>');
R.nf=()=>draw(empty('🧭','Page not found','Use the menu to get back on track.')+'<p class="c"><a class="btn" href="#/">Go home</a></p>');

/* ---------- chrome, router ---------- */
function chrome(){const me=Store.me,p=(location.hash.slice(2)||'home').split('/')[0];
  $('#nav').innerHTML=NAV.map(([k,l])=>`<a href="#/${k==='home'?'':k}" class="${p===k?'on':''}">${l}</a>`).join('');
  $('#tabs').innerHTML=NAV.map(([k,l,i])=>`<a href="#/${k==='home'?'':k}" class="${p===k?'on':''}"><span>${i}</span>${l}</a>`).join('');
  $('#acct').innerHTML=me?`${me.role==='admin'?'<a class="btn sm ghost" href="admin.html">Admin</a>':''}<a class="av" href="#/profile/me" title="${esc(me.name)}">${esc(me.name[0])}</a>`:'<a class="btn sm" href="#/login">Log in</a>'}
async function route(quiet){const[p,a]=(location.hash.slice(2)||'home').split('/');chrome();
  if(!quiet)draw('<div class="skel"></div><div class="skel"></div><div class="skel"></div>');
  try{await(R[p]||R.nf)(a)}catch(e){draw(empty('⚠️','Something went wrong',e.message))}
  if(!quiet)scrollTo(0,0)}

/* ---------- events ---------- */
const A={like:id=>Store.like(id),
  report:(id,el)=>{const r=prompt('Why are you reporting this? (5–200 characters)');if(r===null)return;Store.report(el.dataset.t,id,r);toast('Report sent. Thank you.')},
  delPost:id=>confirm('Delete this post?')&&Store.remove('posts',id),delPred:id=>confirm('Delete this prediction?')&&Store.remove('predictions',id),
  editPred:id=>{F.edit=id;scrollTo(0,0)},cancelEdit:()=>{F.edit=null},
  logout:()=>{Store.logout();toast('Logged out');location.hash='#/'},
  reset:()=>{localStorage.removeItem(KEY);location.hash='#/';location.reload()}};
const Fm={async login(d){await Store.login(d.email,d.password);toast('Welcome back');location.hash='#/'},
  async register(d){await Store.register(d);toast('Account created');location.hash='#/'},
  pred(d){Store.savePrediction(d,F.edit);F.edit=null;toast('Prediction saved')},
  post(d){Store.addPost(d.text);toast('Posted')},comment(d,f){Store.addComment(f.dataset.id,d.text);F.open=f.dataset.id},
  profile(d){Store.profile(d);toast('Profile updated')}};
document.addEventListener('click',async e=>{const c=e.target.closest('[data-f][data-v]');if(c){F[c.dataset.f]=c.dataset.v;return paint(1)}
  const b=e.target.closest('[data-act]');if(!b)return;e.preventDefault();
  try{await A[b.dataset.act](b.dataset.id,b);route(true)}catch(x){toast(x.message,1)}});
document.addEventListener('input',e=>{if(e.target.dataset.f==='q'){F.q=e.target.value;paint()}});
document.addEventListener('change',e=>{if(e.target.dataset.f==='lg'){F.lg=e.target.value;paint(1)}});
document.addEventListener('submit',async e=>{const f=e.target,n=f.dataset.form;if(!n)return;e.preventDefault();
  const btn=$('button:not([type=button])',f);btn&&(btn.disabled=true);
  try{await Fm[n](Object.fromEntries(new FormData(f)),f);route(true)}catch(x){toast(x.message,1)}finally{btn&&(btn.disabled=false)}});
addEventListener('hashchange',()=>{Object.assign(F,{st:'all',lg:'all',q:'',day:'all',edit:null,open:null});route()});
(async()=>{try{await Store.init()}catch(e){return draw(empty('⚠️','Could not start',e.message))}
  route();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
