const rpsSVG=k=>({
  rock:`<svg viewBox="0 0 100 100"><path d="M16 64L24 36L48 22L76 30L88 54L78 78L44 86L22 80Z" fill="#a3adbf" stroke="#1b1b2f" stroke-width="5" stroke-linejoin="round"/><path d="M30 46L50 36M58 64L74 60M36 68L48 72" stroke="#7a8599" stroke-width="4" stroke-linecap="round"/></svg>`,
  paper:`<svg viewBox="0 0 100 100"><path d="M24 12H62L82 32V88H24Z" fill="#fff" stroke="#1b1b2f" stroke-width="5" stroke-linejoin="round"/><path d="M62 12V32H82" fill="#d9e6f7" stroke="#1b1b2f" stroke-width="5" stroke-linejoin="round"/><path d="M34 50H72M34 62H72M34 74H58" stroke="#8aa0c4" stroke-width="5" stroke-linecap="round"/></svg>`,
  scissors:`<svg viewBox="0 0 100 100"><g stroke-linecap="round" fill="none"><path d="M50 54L28 10M50 54L72 10" stroke="#1b1b2f" stroke-width="15"/><path d="M50 54L28 10M50 54L72 10" stroke="#d3dae8" stroke-width="7"/><path d="M50 54L35 74M50 54L65 74" stroke="#1b1b2f" stroke-width="13"/><path d="M50 54L35 74M50 54L65 74" stroke="#ef4b4b" stroke-width="6"/><circle cx="33" cy="80" r="11" stroke="#1b1b2f" stroke-width="12"/><circle cx="33" cy="80" r="11" stroke="#ef4b4b" stroke-width="6"/><circle cx="67" cy="80" r="11" stroke="#1b1b2f" stroke-width="12"/><circle cx="67" cy="80" r="11" stroke="#ef4b4b" stroke-width="6"/></g><circle cx="50" cy="54" r="6" fill="#ffd23f" stroke="#1b1b2f" stroke-width="3"/></svg>`})[k];
// ----- Rock Paper Scissors
async function rockPaperScissors(done){
  const{me,opp,pl}=duelPair(),K=['rock','paper','scissors'],NM=['Rock','Paper','Scissors'];
  const sc=[0,0],hist=[],fav=Math.random()*3|0;
  // easy: has a favourite it throws most of the time · normal: purely random · hard: learns your habits (what you throw after each throw) and counters them
  const botMove=()=>{if(S.diff==='easy')return Math.random()<.6?fav:Math.random()*3|0;
    if(S.diff==='hard'&&hist.length&&Math.random()<.8){const last=hist[hist.length-1],cnt=[0,0,0];hist.forEach((h,i)=>{cnt[h]++;if(i&&hist[i-1]===last)cnt[h]+=2});return(cnt.indexOf(Math.max(...cnt))+1)%3}
    return Math.random()*3|0};
  const heads=()=>pl.forEach((p,i)=>{stripTag(p,sc[i]+(sc[i]===1?' win':' wins'));$('#rpn'+i).textContent=p.me?'You':p.name});
  const hand=(i,k,cls)=>{const h=$('#rph'+i);h.className='rpshand'+(cls?' '+cls:'');h.innerHTML=rpsSVG(k)};
  $('#rpsch').innerHTML=K.map((k,i)=>`<button data-k="${i}" aria-label="${NM[i]}">${rpsSVG(k)}</button>`).join('');
  show('s-rps');stripDuel(pl);heads();hand(0,'rock');hand(1,'rock');
  const ch=$('#rpsch'),pick=()=>new Promise(res=>{ch.querySelectorAll('button').forEach(b=>b.disabled=false);
    ch.onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled)return;ch.onclick=null;S.key=null;ch.querySelectorAll('button').forEach(x=>x.disabled=true);res(+b.dataset.k)};
    S.key=e=>{const i={'1':0,'2':1,'3':2,r:0,p:1,s:2}[e.key.toLowerCase()];if(i!==undefined){ch.onclick=null;S.key=null;ch.querySelectorAll('button').forEach(x=>x.disabled=true);res(i)}}});
  onCleanup(()=>{ch.onclick=null});
  while(sc[0]<2&&sc[1]<2){
    hand(0,'rock');hand(1,'rock');$('#rpsmsg').textContent='Choose!';
    const mine=await pick();buzz();netSend('mv',mine);
    if(!owned(opp))$('#rpsmsg').textContent='Waiting for '+opp.name+'…';
    const theirs=owned(opp)?botMove():await netAct('mv',opp,null,botMove);hist.push(mine);
    hand(0,'rock','shake');hand(1,'rock','shake');
    for(const w of ['Rock…','Paper…','Scissors…']){$('#rpsmsg').textContent=w;await sleep(430)}
    $('#rpsmsg').textContent='Shoot!';await sleep(250);
    const w=mine===theirs?-1:(mine-theirs+3)%3===1?0:1;
    hand(0,K[mine],w===0?'win':'');hand(1,K[theirs],w===1?'win':'');
    if(w>=0)sc[w]++;heads();
    $('#rpsmsg').textContent=w<0?`Both chose ${NM[mine]} — again!`:`${NM[w?theirs:mine]} beats ${NM[w?mine:theirs]}!`;
    await sleep(1500);
  }
  const win=sc[0]>sc[1]?0:1;$('#rpsmsg').textContent=wn(pl[win])+'!';await sleep(1500);
  duelResult(done,me,opp,win,'Won '+sc[win]+'–'+sc[1-win],'Lost '+sc[1-win]+'–'+sc[win],'Draw');
}

const thRps=()=>TH(`<circle cx="30" cy="68" r="16" fill="#a8b2c4" ${sk(4)}/><rect x="52" y="36" width="34" height="44" rx="6" fill="#fff" ${sk(4)}/><path d="M18 14L42 46M42 14L18 46" fill="none" ${sk(4)}/><circle cx="18" cy="14" r="5" fill="#ef4b4b" ${sk(2.5)}/><circle cx="42" cy="14" r="5" fill="#ef4b4b" ${sk(2.5)}/>`);
registerGame({id:'rps',title:'Rock Paper Scissors',category:'duel',difficulty:1,players:{min:2,max:2},duration:30,modes:{online:true},
  description:'2 players only! Rock beats scissors, scissors beats paper, paper beats rock. First to 2 wins.',
  controls:{icon:'hand',touch:'Tap rock, paper or scissors.',keyboard:'Press 1, 2 or 3 (or R, P, S).',gamepad:'Press A for rock, B for paper, X for scissors.',gamepadKeys:{a:'1',b:'2',x:'3'}},
  run:rockPaperScissors,
  art:['#8ec5ff',[],()=>bn('rps')]});
