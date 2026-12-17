/* Demo seed data. Every match is SIMULATED. Real data later comes through Api (store.js). */
const H=36e5;
async function buildSeed(hash){
  const T=(id,name,short,color,league)=>({id,name,short,color,league});
  const teams=[T('sim','Simba SC','SIM','#d11f2d','tpl'),T('yng','Young Africans','YAN','#1f8a3b','tpl'),T('azm','Azam FC','AZM','#1b6fd1','tpl'),T('sgd','Singida BS','SBS','#c9a227','tpl'),
    T('ars','Arsenal','ARS','#e0262d','epl'),T('che','Chelsea','CHE','#1b4fd1','epl'),T('mci','Man City','MCI','#5aa9e0','epl'),T('liv','Liverpool','LIV','#c8102e','epl'),
    T('rma','Real Madrid','RMA','#9aa3b2','lal'),T('bar','Barcelona','BAR','#a50044','lal'),T('bay','Bayern','BAY','#dc052d','ucl'),T('psg','PSG','PSG','#1c4f8a','ucl')];
  const leagues=[{id:'tpl',name:'NBC Premier League'},{id:'epl',name:'Premier League'},{id:'lal',name:'La Liga'},{id:'ucl',name:'Champions League'}];
  const M=(id,league,home,away,status,hs,as,off,min)=>({id,league,home,away,status,hs,as,min,kickoff:Date.now()+off*H,demo:true});
  const matches=[M('m1','tpl','sim','yng','live',1,1,-1.2,67),M('m2','epl','ars','che','live',2,0,-1.4,78),
    M('m3','lal','rma','bar','upcoming',0,0,3),M('m4','epl','mci','liv','upcoming',0,0,26),M('m5','tpl','azm','sgd','upcoming',0,0,5),
    M('m6','ucl','bay','psg','upcoming',0,0,50),M('m12','epl','che','mci','upcoming',0,0,75),
    M('m7','tpl','yng','azm','completed',2,1,-20),M('m8','epl','liv','ars','completed',1,1,-30),M('m9','lal','bar','rma','completed',3,2,-50),
    M('m10','ucl','psg','bay','completed',0,2,-75),M('m11','tpl','sgd','sim','completed',0,1,-28)];
  const mk=async(id,name,email,role,bio)=>{const salt='salt-'+id;return{id,name,email,role,bio,status:'active',salt,passHash:await hash(salt+'demo1234'),joined:Date.now()-90*24*H}};
  const users=[await mk('u1','Admin Demo','admin@odds24.demo','admin','Moderator account (demo).'),
    await mk('u2','Amina Said','amina@odds24.demo','member','Simba till I die. Dar es Salaam.'),
    await mk('u3','Juma Mwakyusa','juma@odds24.demo','member','Arsenal fan from Mbeya.')];
  const P=(id,userId,text,h)=>({id,userId,text,status:'ok',createdAt:Date.now()-h*H});
  return{session:null,users,teams,leagues,matches,
    posts:[P('p1','u2','Derby day is close. Who takes it, Simba or Yanga?',2),P('p2','u3','Arsenal looking sharp tonight. Title race is on.',1),P('p3','u2','Anyone watching Real Madrid v Barcelona this evening?',5)],
    comments:[{id:'c1',postId:'p1',userId:'u3',text:'Yanga for me, but it will be close.',status:'ok',createdAt:Date.now()-1*H}],
    likes:[{id:'l1',postId:'p1',userId:'u3'},{id:'l2',postId:'p2',userId:'u2'}],
    predictions:[{id:'r1',userId:'u2',matchId:'m3',pick:'D',note:'Both sides cancel each other out.',status:'ok',createdAt:Date.now()-3*H},
      {id:'r2',userId:'u3',matchId:'m4',pick:'H',note:'City at home are hard to stop.',status:'ok',createdAt:Date.now()-2*H}],
    reports:[{id:'x1',userId:'u3',type:'post',targetId:'p3',reason:'Sample report for the moderation demo.',status:'open',createdAt:Date.now()-H}]};
}
