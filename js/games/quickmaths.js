// Quick Maths: solve each sum before everyone else. Fastest right answer scores the most.
function qmQuestion(k){ // k = question number from 0, sums get harder as it goes
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),m=k<3?12:k<6?40:90;
  const op=k<3?['+','−'][r(0,1)]:k<6?['+','−','×'][r(0,2)]:Math.random()<.5?'×':['+','−'][r(0,1)];
  let a,b,ans;
  if(op==='+'){a=r(2,m);b=r(2,m);ans=a+b}
  else if(op==='−'){a=r(6,m+8);b=r(1,a-1);ans=a-b}
  else{const t=k<6?9:12;a=r(2,t);b=r(2,t);ans=a*b}
  // wrong choices sit close to the answer so guessing by size doesn't work
  const near=op==='×'?[a,-a,b,-b,10,-10,1,-1]:[1,-1,2,-2,10,-10,3,-3],c=new Set([ans]);
  for(const d of shuffle(near)){if(c.size>=4)break;if(ans+d>=0)c.add(ans+d)}
  while(c.size<4)c.add(ans+c.size*7);
  return{q:`${a} ${op} ${b}`,ans,choices:shuffle([...c]),hard:op==='×'||m>20};
}
async function quickMaths(done){
  const N=8,pts=zeroPts(),st=openMini('calculator','Quick Maths','#5ec8d8');
  st.innerHTML=`<div class="mg-q" id="qmq"></div><div class="mg-ans" id="qma"></div>`;
  for(let k=0;k<N;k++){
    const Q=seeded(()=>qmQuestion(k)),box=$('#qma');tagPts(pts);
    $('#mmsg').textContent=`Question ${k+1} of ${N}`;$('#qmq').textContent=Q.q+' = ?';
    box.className='mg-ans';box.innerHTML=Q.choices.map((c,i)=>`<button class="mg-btn"><small>${i+1}</small>${c}</button>`).join('');
    const btns=[...box.children];
    // bots: thinking time and how often they get it right both depend on difficulty; times tables take longer
    const R=answerRound(6.5,()=>({t:lvl(rand(2.4,4.6),rand(1.6,3.6),rand(.9,2.1))*(Q.hard?1.35:1),v:Math.random()<lvl(.72,.87,.96)}),tagRes);
    const pick=i=>{if(!btns[i]||!R.me(Q.choices[i]===Q.ans))return;buzz();box.classList.add('done');btns[i].classList.add('picked',Q.choices[i]===Q.ans?'right':'bad')};
    btns.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();pick(i)});
    S.key=e=>pick('1234'.indexOf(e.key));
    const res=await R.wait;S.key=null;box.classList.add('done');
    btns[Q.choices.indexOf(Q.ans)].classList.add('right');speedPts(res,pts);
    const w=res.filter(r=>r.v===true).sort((a,b)=>a.t-b.t)[0];
    $('#mmsg').textContent=w?(w.p.me?'You were fastest!':w.p.name+' was fastest!'):'Nobody got it!';
    await sleep(1400);
  }
  done(byPts(pts));
}

const thMaths=()=>TH(`<rect x="12" y="20" width="76" height="60" rx="12" fill="#fff" ${sk(4)}/><path d="M26 50h18M35 41v18" fill="none" ${sk(5)}/><path d="M57 42l14 14M71 42l-14 14" fill="none" ${sk(5)}/>`);
registerGame({id:'maths',title:'Quick Maths',category:'ffa',difficulty:2,players:{min:2,max:8},duration:50,modes:{online:true},
  description:'Eight quick sums that get harder as you go. Tap the right answer. The fastest right answer scores the most, and a wrong answer scores nothing for that sum!',
  controls:{icon:'hand',touch:'Tap the right answer.',keyboard:'Press 1–4 to pick the right answer.',gamepad:'Press A, B, X or Y for answers 1–4.',gamepadKeys:{a:'1',b:'2',x:'3',y:'4'}},
  run:quickMaths,
  art:['#5ec8d8',[],thMaths]});
