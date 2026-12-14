// Hot Potato: pass the ticking bomb by tapping another player. Whoever holds it when it blows is out.
const BOMB=`<svg viewBox="0 0 100 100"><path d="M64 26Q72 8 86 12" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><rect x="50" y="20" width="20" height="16" rx="4" transform="rotate(35 60 28)" fill="#8a8fa3" stroke="#1b1b2f" stroke-width="4"/><circle class="bb" cx="46" cy="58" r="32" fill="#2b2d42" stroke="#1b1b2f" stroke-width="5"/><circle cx="34" cy="46" r="8" fill="#ffffff55"/><path class="spk" d="M88 0L91 7L98 8L92 12L94 19L88 15L82 19L84 12L78 8L85 7Z" fill="#ffd23f" stroke="#1b1b2f" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const BANG=`<svg viewBox="0 0 100 100"><path d="M50 2L60 30L90 14L74 42L98 54L68 62L80 92L52 74L34 98L32 68L4 74L24 50L2 30L32 32Z" fill="#ffd23f" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/><path d="M50 26L56 42L72 38L62 52L74 62L56 62L50 76L42 62L28 64L38 52L28 40L44 42Z" fill="#ff7a1a"/></svg>`;
async function hotPotato(done){
  const P=S.players,me=meP(),st=openMini('bomb','Hot Potato','#ff9b5e');
  st.innerHTML=`<div class="pot" id="pot"><div class="bomb" id="bomb">${BOMB}</div></div>`;
  const pot=$('#pot'),bomb=$('#bomb'),msg=t=>$('#mmsg').textContent=t;
  // seats: you at the bottom, everyone else spread round an oval
  const mi=P.indexOf(me),seat={};
  P.forEach((p,i)=>{const k=(i-mi+P.length)%P.length,a=Math.PI/2+k*2*Math.PI/P.length,x=50+40*Math.cos(a),y=50+38*Math.sin(a);
    const b=document.createElement('button');b.className='pseat'+(p.me?' me':'');b.style.cssText=`left:${x}%;top:${y}%;--c:${pcol(p)}`;
    b.innerHTML=av(p,3.4)+`<b>${p.me?'You':p.name}</b>`;b.onpointerdown=e=>{e.preventDefault();throwTo(p)};pot.appendChild(b);seat[p.id]={b,x,y}});
  const alive=[...P],out=[];
  let holder=null,last=null,rid=0,botT=null,t0=0,fuse=0;
  const place=p=>{const s=seat[p.id];bomb.style.left=(s.x+(50-s.x)*.42)+'%';bomb.style.top=(s.y+(50-s.y)*.42)+'%'};
  const aim=on=>{pot.classList.toggle('aim',on);P.forEach(p=>seat[p.id].b.classList.toggle('can',on&&p!==me&&alive.includes(p)))};
  // online: the host decides who starts, how long the fuse is and who blows up; whoever holds the bomb (you, or a bot
  // on the host) decides where it goes and tells everyone
  const host=online()?pById('host'):me;let round=0;
  netOn('hp',(q,d)=>{if(d.r===round&&alive.includes(q)){const to=pById(d.to);if(to&&alive.includes(to))pass(q,to,true)}});
  const pass=(from,to,remote)=>{if(!remote&&online())netSend('hp',{to:to.id,r:round},from);last=from;holder=to;stripOn(to);aim(false);place(to);buzz();const r=rid;later(()=>hold(r),330)};
  function throwTo(p){if(holder!==me||p===me||!alive.includes(p))return;pass(me,p)}
  function hold(r){if(r!==rid)return;
    if(holder===me){aim(true);msg('You have it! Tap someone to throw it!');return}
    msg(`${holder.name} has the bomb!`);if(!owned(holder))return;
    const others=alive.filter(q=>q!==holder),fresh=others.filter(q=>q!==last),warn=fuse-(performance.now()-t0)<2300;
    // easy: random target · normal: not straight back · hard: mostly at you, and gets rid of it fast when it starts to flash
    let to=lvl(shuffle(others)[0],shuffle(fresh.length?fresh:others)[0],others.includes(me)&&Math.random()<.55?me:shuffle(fresh.length?fresh:others)[0]);
    let d=lvl(rand(.7,1.6),rand(.4,1),rand(.25,.55));if(warn)d=lvl(d*1.3,d*.8,.12);
    const h=holder;cancelLater(botT);botT=later(()=>{if(r===rid&&holder===h)pass(h,to)},d*1000)}
  for(round=1;alive.length>1;round++){
    rid++;const r=rid;const rs=await netAct('hr',host,()=>({h:shuffle(alive)[0].id,f:rand(5,10)*1000}));if(!rs)return;fuse=rs.f;t0=performance.now();
    holder=pById(rs.h);last=null;bomb.innerHTML=BOMB;bomb.className='bomb';place(holder);
    msg(`Round ${round}: ${holder===me?'you start':holder.name+' starts'} with the bomb!`);await sleep(900);t0=performance.now();
    later(()=>{if(r!==rid)return;bomb.classList.add('hot');if(!holder.me&&owned(holder))hold(r)},fuse-2300);
    hold(r);
    const vid=await netAct('hx',host,()=>new Promise(res=>later(()=>res(holder.id),fuse)));
    rid++;cancelLater(botT);aim(false);
    const v=pById(vid)||holder;holder=v;bomb.innerHTML=BANG;bomb.className='bomb bang';seat[v.id].b.classList.add('boom');buzz();
    msg(v===me?'BOOM! You are out!':`BOOM! ${v.name} is out!`);
    alive.splice(alive.indexOf(v),1);out.unshift({p:v,round});stripTag(v,'Out','no');stripOut(v);
    await sleep(1500);seat[v.id].b.classList.remove('boom');seat[v.id].b.classList.add('out');
  }
  done([{p:alive[0],txt:'Survived!'},...out.map(o=>({p:o.p,txt:'Blown up in round '+o.round}))]);
}

const thPotato=()=>TH(`<path d="M60 30Q66 14 80 16" fill="none" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><rect x="48" y="24" width="18" height="14" rx="4" transform="rotate(35 57 31)" fill="#8a8fa3" ${sk(2.5)}/><circle cx="46" cy="60" r="28" fill="#2b2d42" ${sk(4)}/><circle cx="36" cy="50" r="7" fill="#ffffff55"/><path d="M84 6L87 13L94 14L88 18L90 25L84 21L78 25L80 18L74 14L81 13Z" fill="#ffd23f" ${sk(2.5)}/>`);
registerGame({id:'potato',title:'Hot Potato',category:'ffa',difficulty:1,players:{min:2,max:8},duration:45,modes:{online:true},
  description:'Pass the ticking bomb around by tapping another player. Nobody knows when it will blow, but it flashes red just before. Whoever is holding it when it explodes is out. Last one standing wins!',
  controls:{icon:'hand',touch:'When you hold the bomb, tap another player to throw it.'},
  run:hotPotato,
  art:['#ff9b5e',[],thPotato]});
