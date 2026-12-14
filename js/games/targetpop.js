const TCOL=['#ef4b4b','#3a78f0','#2fb35e','#ff9f1a'];
const targetSVG=c=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}" stroke="#1b1b2f" stroke-width="5"/><circle cx="50" cy="50" r="31" fill="#fff" stroke="#1b1b2f" stroke-width="4"/><circle cx="50" cy="50" r="17" fill="${c}" stroke="#1b1b2f" stroke-width="4"/><circle cx="50" cy="50" r="6" fill="#fff" stroke="#1b1b2f" stroke-width="3"/></svg>`;
function targetPop(done){
  const A=$('#arena'),T=10000,sc={};S.players.forEach(p=>sc[p.id]=0);
  const bots=S.players.filter(p=>p.bot&&owned(p)),rate=Object.fromEntries(bots.map(p=>[p.id,lvl(rand(.5,.9),rand(.9,1.8),rand(1.6,2.3))]));
  A.querySelectorAll('.target,.burst').forEach(e=>e.remove());show('s-pop');$('#popmsg').textContent='Pop as many targets as you can!';
  const t0=performance.now(),tags=()=>{S.players.forEach(p=>stripTag(p,sc[p.id]+' pops'));$('#poptime').textContent=Math.max(0,Math.ceil((T-(performance.now()-t0))/1000))};tags();
  const me=meP();let over=false,miss;
  const spawn=()=>{if(over)return;A.querySelectorAll('.target').forEach(e=>e.remove());
    const b=document.createElement('button'),x=8+Math.random()*84,y=22+Math.random()*68;b.className='target';b.innerHTML=targetSVG(TCOL[Math.random()*4|0]);
    b.style.left=x+'%';b.style.top=y+'%';
    b.onpointerdown=e=>{e.stopPropagation();buzz();sc[me.id]++;netSend('n',sc[me.id]);tags();
      const f=document.createElement('i');f.className='burst';f.style.left=x+'%';f.style.top=y+'%';A.appendChild(f);setTimeout(()=>f.remove(),400);spawn()};
    A.appendChild(b);cancelLater(miss);miss=later(spawn,1100)};
  spawn();netOn('n',(p,n)=>{sc[p.id]=Math.max(sc[p.id],n);tags()});
  const tick=setInterval(()=>{bots.forEach(p=>{if(Math.random()<rate[p.id]*.12){sc[p.id]++;netSend('n',sc[p.id],p)}});tags()},100);
  onCleanup(()=>clearInterval(tick));
  later(async()=>{over=true;clearInterval(tick);A.querySelectorAll('.target').forEach(e=>e.remove());
    // online: everyone's final count, so a pop sent in the last moment still counts
    Object.assign(sc,await netGather('end',Object.fromEntries(S.players.filter(owned).map(p=>[p.id,sc[p.id]])),4000,0));
    done(S.players.map(p=>({p,n:sc[p.id]})).sort((a,b)=>b.n-a.n).map(x=>({p:x.p,txt:x.n+' pops'})))},T);
}

const thPop=()=>TH(`<circle cx="50" cy="50" r="34" fill="#3a78f0" ${sk(4)}/><circle cx="50" cy="50" r="21" fill="#fff" ${sk(2.5)}/><circle cx="50" cy="50" r="8" fill="#ef4b4b" ${sk(2.5)}/><path d="M80 12L84 22L94 26L84 30L80 40L76 30L66 26L76 22Z" fill="#ffd23f" ${sk(2.5)}/>`);
registerGame({id:'pop',title:'Target Pop',category:'ffa',difficulty:2,players:{min:2,max:8},duration:15,modes:{online:true},
  description:'Pop as many targets as you can in 10 seconds.',
  controls:{icon:'crosshair',touch:'Tap the targets before they move!'},
  run:targetPop,
  art:['#ffd966',[],()=>bn('pop')]});
