/* Store = data + validation + permissions. It is the single seam to replace with a secure backend:
   every method below becomes an authenticated API call whose rules the SERVER must enforce.
   Api = data-source seam for a real football scores API.
   DEMO ONLY: browser-side auth and the admin check are NOT secure. */
const KEY='odds24.demo.v1';
const need=(c,m)=>{if(!c)throw new Error(m)};
const V={email:s=>/^\S+@\S+\.\S+$/.test(s||''),len:(s,a,b)=>{const n=(s||'').trim().length;return n>=a&&n<=b}};
const sha=async s=>{need(window.crypto&&crypto.subtle,'Open the app via http://localhost or HTTPS');
  return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const Store={
  db:null,
  async init(){try{this.db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
    if(!this.db){this.db=await buildSeed(sha);this.save()}},
  save(){localStorage.setItem(KEY,JSON.stringify(this.db))},
  id(p){return p+Math.random().toString(36).slice(2,8)},
  by(c,id){return this.db[c].find(x=>x.id===id)},
  get me(){return this.db.users.find(u=>u.id===this.db.session&&u.status==='active')||null},
  // Permission rules live in ONE place.
  can(a,item){const m=this.me;if(!m)return false;
    if(a==='admin')return m.role==='admin';
    if(a==='edit')return !!item&&item.userId===m.id;
    if(a==='delete')return !!item&&(item.userId===m.id||m.role==='admin');
    return true},
  async register({name,email,password}){
    need(V.len(name,2,40),'Name must be 2–40 characters');need(V.email(email),'Enter a valid email address');
    need((password||'').length>=8,'Password must be at least 8 characters');
    need(!this.db.users.some(u=>u.email===email.toLowerCase()),'That email is already registered');
    const salt=this.id('s'),u={id:this.id('u'),name:name.trim(),email:email.toLowerCase(),bio:'',role:'member',status:'active',salt,passHash:await sha(salt+password),joined:Date.now()};
    this.db.users.push(u);this.db.session=u.id;this.save()},
  async login(email,pw){const u=this.db.users.find(x=>x.email===(email||'').toLowerCase());
    need(u&&u.passHash===await sha(u.salt+(pw||'')),'Wrong email or password');need(u.status==='active','This account is suspended');
    this.db.session=u.id;this.save()},
  logout(){this.db.session=null;this.save()},
  profile(d){const m=this.me;need(m,'Log in first');need(V.len(d.name,2,40),'Name must be 2–40 characters');need(V.len(d.bio,0,160),'Bio can be up to 160 characters');
    m.name=d.name.trim();m.bio=(d.bio||'').trim();this.save()},
  savePrediction(d,id){const m=this.me;need(m,'Log in to publish predictions');need(['H','D','A'].includes(d.pick),'Choose a result');need(V.len(d.note,5,140),'Explanation must be 5–140 characters');
    if(id){const p=this.by('predictions',id);need(p&&this.can('edit',p),'You can only edit your own predictions');p.pick=d.pick;p.note=d.note.trim()}
    else{const mt=this.by('matches',d.matchId);need(mt&&mt.status!=='completed','Pick a match that has not finished');
      need(!this.db.predictions.some(p=>p.userId===m.id&&p.matchId===d.matchId&&p.status!=='hidden'),'You already predicted this match — edit it instead');
      this.db.predictions.push({id:this.id('r'),userId:m.id,matchId:d.matchId,pick:d.pick,note:d.note.trim(),status:'ok',createdAt:Date.now()})}
    this.save()},
  addPost(text){const m=this.me;need(m,'Log in to post');need(V.len(text,3,500),'Posts must be 3–500 characters');
    this.db.posts.unshift({id:this.id('p'),userId:m.id,text:text.trim(),status:'ok',createdAt:Date.now()});this.save()},
  addComment(pid,text){const m=this.me;need(m,'Log in to comment');need(V.len(text,1,200),'Comments must be 1–200 characters');
    this.db.comments.push({id:this.id('c'),postId:pid,userId:m.id,text:text.trim(),status:'ok',createdAt:Date.now()});this.save()},
  like(pid){const m=this.me;need(m,'Log in to like posts');const i=this.db.likes.findIndex(l=>l.postId===pid&&l.userId===m.id);
    i>=0?this.db.likes.splice(i,1):this.db.likes.push({id:this.id('l'),postId:pid,userId:m.id});this.save()},
  report(type,targetId,reason){const m=this.me;need(m,'Log in to report content');need(V.len(reason,5,200),'Reason must be 5–200 characters');
    need(!this.db.reports.some(r=>r.userId===m.id&&r.targetId===targetId),'You already reported this');
    this.db.reports.push({id:this.id('x'),userId:m.id,type,targetId,reason:reason.trim(),status:'open',createdAt:Date.now()});this.save()},
  remove(c,id){const it=this.by(c,id);need(it,'Not found');need(this.can('delete',it),'Not allowed');this.drop(c,id)},
  drop(c,id){this.db[c]=this.db[c].filter(x=>x.id!==id);
    if(c==='posts'){this.db.comments=this.db.comments.filter(x=>x.postId!==id);this.db.likes=this.db.likes.filter(x=>x.postId!==id)}this.save()},
  // Admin operations
  mod(c,id,patch){need(this.can('admin'),'Admins only');const it=this.by(c,id);need(it,'Not found');
    need(!(c==='users'&&it.id===this.me.id),'You cannot change your own account');Object.assign(it,patch);this.save()},
  purge(c,id){need(this.can('admin'),'Admins only');this.drop(c,id)},
  resolve(id,hide){need(this.can('admin'),'Admins only');const r=this.by('reports',id);need(r,'Not found');
    if(hide){const t=this.by({post:'posts',prediction:'predictions'}[r.type],r.targetId);if(t)t.status='hidden'}
    r.status=hide?'resolved':'dismissed';this.save()}
};
/* Swap this body for fetch('https://<scores-provider>/...') later; callers stay unchanged. */
const Api={async matches(){await new Promise(r=>setTimeout(r,150));return Store.db.matches}};
