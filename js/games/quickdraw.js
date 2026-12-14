async function quickDraw(done){
  const box=$('#drawbox'),P=S.players,R=3,pts=Object.fromEntries(P.map(p=>[p.id,0])),best=Object.fromEntries(P.map(p=>[p.id,Infinity]));
  onCleanup(()=>{box.onpointerdown=null});
  const set=(cls,icon,txt)=>{box.className='draw '+cls;$('#drawlt').innerHTML=ic(icon);$('#drawtx').textContent=txt};
  show('s-draw');const tags=()=>P.forEach(p=>stripTag(p,pts[p.id]+' pts'));tags();
  for(let r=1;r<=R;r++){
    $('#drawmsg').textContent=`Round ${r} of ${R}`;set('wait','timer','Wait for green…');
    const t=await new Promise(res=>{
      const t={};let go=0,fin=false;
      P.filter(p=>p.bot&&owned(p)).forEach(p=>{t[p.id]=Math.random()<lvl(.2,.1,.03)?Infinity:lvl(rand(380,820),rand(260,600),rand(190,330))});
      const end=()=>{if(fin)return;fin=true;box.onpointerdown=null;S.key=null;res(t)};
      later(()=>{if(fin)return;go=performance.now();set('go','zap','TAP!!')},seeded(()=>1500+Math.random()*3000));
      const hit=()=>{if(fin)return;buzz();const m=P.find(p=>p.me);
        if(!go){t[m.id]=Infinity;set('wait','x','Too early!')}else{t[m.id]=performance.now()-go;set('done','check',Math.round(t[m.id])+' ms')}end()};
      box.onpointerdown=hit;S.key=hit});
    // online: swap reaction times with everyone (-1 = too early or no tap)
    if(online()){const g=await netGather('r'+r,Object.fromEntries(P.filter(owned).map(p=>[p.id,t[p.id]===Infinity||t[p.id]==null?-1:t[p.id]])),20000,-1);P.forEach(p=>t[p.id]=g[p.id]==null||g[p.id]<0?Infinity:g[p.id])}
    const rank=P.map(p=>({p,ms:t[p.id]??Infinity})).sort((a,b)=>a.ms-b.ms);
    rank.forEach((x,i)=>{if(x.ms!==Infinity)pts[x.p.id]+=P.length-i;if(x.ms<best[x.p.id])best[x.p.id]=x.ms});
    const mi=rank.findIndex(x=>x.p.me);tags();
    $('#drawtx').textContent=(rank[mi].ms===Infinity?'too early, 0 points':Math.round(rank[mi].ms)+' ms · '+ord(mi+1)+' place');
    await sleep(1500);
  }
  const list=[...P].sort((a,b)=>pts[b.id]-pts[a.id]||best[a.id]-best[b.id]);
  done(list.map(p=>({p,txt:pts[p.id]+' pts'+(best[p.id]===Infinity?'':' · best '+Math.round(best[p.id])+' ms')})));
}

const thDraw=()=>TH(`<circle cx="50" cy="50" r="34" fill="#2fb35e" ${sk(4)}/><path d="M55 26L38 54H50L45 74L63 46H51Z" fill="#fff" ${sk(2.5)}/>`);
registerGame({id:'draw',title:'Quick Draw',category:'ffa',difficulty:2,players:{min:2,max:8},duration:20,modes:{online:true},
  description:'Three rounds! Wait for GREEN, then tap. The fastest each round scores the most — too early and you score nothing.',
  controls:{icon:'zap',touch:'Tap the moment it turns green!',keyboard:'Press SPACE the moment it turns green!',gamepad:'Press A the moment it turns green!'},
  run:quickDraw,
  art:['#ff8fa3',[],()=>bn('draw')]});
