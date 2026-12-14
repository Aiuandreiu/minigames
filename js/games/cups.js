// ---- Cup Shuffle (everyone plays): follow the ball, 5 rounds, faster every round
const cupSVG=c=>`<svg class="cup" viewBox="0 0 100 120"><path d="M24 8H76Q85 8 87 19L97 112H3L13 19Q15 8 24 8Z" fill="${c}" stroke="#1b1b2f" stroke-width="4"/><path d="M9 86H91" fill="none" stroke="${mix(c,'k',.2)}" stroke-width="6" stroke-linecap="round"/><path d="M26 24L19 70" fill="none" stroke="#ffffff99" stroke-width="6" stroke-linecap="round"/></svg>`;
async function cupShuffle(done){
  const P=S.players,NR=5,SN=[6,7,8,9,10],ST=[640,520,420,330,260],ACC=[.9,.8,.68,.56,.45],CC=['#ef4b4b','#ef4b4b','#ef4b4b'];
  const stage=$('#cupstage'),picks=$('#cuppicks'),msg=t=>$('#cupmsg').textContent=t;
  const pts=Object.fromEntries(P.map(p=>[p.id,0])),tm=Object.fromEntries(P.map(p=>[p.id,0]));
  let over=false;const slotOf=[0,1,2];
  onCleanup(()=>{over=true;stage.onpointerdown=null;stage.classList.remove('pick')});
  stage.innerHTML='';stage.classList.remove('pick');picks.innerHTML='';
  const cups=[0,1,2].map(i=>{const el=document.createElement('div');el.className='cupw';el.innerHTML=`<i class="cball"></i>${cupSVG(CC[i])}`;stage.appendChild(el);return el});
  const pitch=()=>stage.clientWidth/3,slotX=k=>k*pitch()+pitch()*.14;
  const place=()=>cups.forEach((el,i)=>{el.style.transform=`translate(${slotX(slotOf[i])}px,0)`;el.style.zIndex=1});
  const swap=async(a,b,ms)=>{const xa=slotX(slotOf[a]),xb=slotX(slotOf[b]),dy=pitch()*.26;
    [slotOf[a],slotOf[b]]=[slotOf[b],slotOf[a]];
    const mv=(el,x0,x1,d)=>{el.style.zIndex=d>0?3:2;el.style.transform=`translate(${x1}px,0)`;return el.animate([{transform:`translate(${x0}px,0)`},{transform:`translate(${(x0+x1)/2}px,${d}px)`},{transform:`translate(${x1}px,0)`}],{duration:ms,easing:'ease-in-out'}).finished.catch(()=>{})};
    await Promise.all([mv(cups[a],xa,xb,dy),mv(cups[b],xb,xa,-dy)])};
  const board=()=>P.forEach(p=>stripTag(p,pts[p.id]+' pts'));
  show('s-cup');board();place();
  for(let r=0;r<NR;r++){
    if(over)return;
    const ball=seeded(()=>Math.random()*3|0);slotOf[0]=0;slotOf[1]=1;slotOf[2]=2;place();picks.innerHTML='';
    cups.forEach((c,i)=>{c.classList.remove('up');c.querySelector('.cball').style.display=i===ball?'block':'none'});
    msg(`Round ${r+1} of ${NR} — watch the ball!`);await sleep(700);if(over)return;
    cups[ball].classList.add('up');await sleep(1400);if(over)return;cups[ball].classList.remove('up');await sleep(500);if(over)return;
    msg(`Round ${r+1} of ${NR} — shuffling!`);let pa=-1;
    for(let k=0;k<SN[r];k++){let a,b;seeded(()=>{do{a=Math.random()*3|0;b=Math.random()*3|0}while(a===b||(a+b)*10+Math.abs(a-b)===pa)});pa=(a+b)*10+Math.abs(a-b);
      await swap(a,b,ST[r]);if(over)return;await sleep(r>=3?10:50)}
    msg('Where is the ball? Pick a cup!');
    const ch={};P.forEach(p=>{if(p.bot&&owned(p)){const ok=Math.random()<Math.min(.97,ACC[r]*lvl(.65,1,1.15)),wr=[0,1,2].filter(x=>x!==ball);ch[p.id]={c:ok?ball:wr[Math.random()*2|0],t:lvl(rand(2,5),rand(1,4),rand(.6,1.8))}}});
    const t0=performance.now();stage.classList.add('pick');
    const me=await new Promise(res=>{stage.onpointerdown=e=>{const w=e.target.closest('.cupw');if(w){buzz();res({c:cups.indexOf(w),t:(performance.now()-t0)/1000})}};later(()=>res({c:-1,t:8}),8000)});
    stage.onpointerdown=null;stage.classList.remove('pick');if(over)return;
    P.forEach(p=>{if(p.me)ch[p.id]=me});
    if(online()){msg('Waiting for the others…');Object.assign(ch,await netGather('c'+r,Object.fromEntries(P.filter(owned).map(p=>[p.id,ch[p.id]])),12000,{c:-1,t:8}));if(over)return}
    cups.forEach(c=>c.classList.add('up'));
    picks.innerHTML=[0,1,2].map(k=>`<div class="cpslot" data-k="${k}"></div>`).join('');
    P.forEach(p=>{const c=ch[p.id];if(!c||c.c<0)return;const ok=c.c===ball,d=picks.children[slotOf[c.c]];d.insertAdjacentHTML('beforeend',`<span class="cpa ${ok?'ok':'no'}">${av(p,2)}</span>`);if(ok){pts[p.id]++;tm[p.id]+=c.t}else tm[p.id]+=c.t+5});
    const mc=ch[P.find(p=>p.me).id];msg(mc.c<0?'Too slow!':mc.c===ball?'Correct!':'Missed it!');board();await sleep(2200);if(over)return;
  }
  const list=[...P].sort((a,b)=>pts[b.id]-pts[a.id]||tm[a.id]-tm[b.id]);
  done(list.map(p=>({p,txt:pts[p.id]+'/'+NR+' correct'})));
}

const thCup=()=>TH(`<path d="M30 22H66Q73 22 75 30L84 82H12L21 30Q23 22 30 22Z" fill="#ef4b4b" ${sk(4)}/><path d="M15 66H81" fill="none" stroke="#b02828" ${sk(2.5)}/><path d="M32 33L27 56" fill="none" stroke="#fff" opacity=".6" ${sk(4)}/><circle cx="48" cy="90" r="9" fill="#fff" ${sk(4)}/>`);
registerGame({id:'cups',title:'Cup Shuffle',category:'ffa',difficulty:2,players:{min:2,max:8},duration:60,modes:{online:true},
  description:'Watch where the ball is hidden, then follow the cup as the cups shuffle. Tap the cup with the ball! Five rounds, and the shuffling gets faster every time.',
  controls:{icon:'hand',touch:'Follow the ball, then tap the right cup.'},
  run:cupShuffle,
  art:['#c995ff',[],()=>thCup()]});
