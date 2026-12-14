// ----- Memory Pairs
const MEMI=['star','heart','gem','flame','rocket','cake','tree-pine','crown'],MEMC=['#ffb020','#ef4b4b','#3a78f0','#ff7a1a','#8d7df2','#ff7eb6','#2fb35e','#c9a000'];
function memoryGame(mode,done){
  const P=S.players,me=P.find(q=>q.me)||P[0],np=mode==='ffa'?6:8;
  const deck=seeded(()=>shuffle([...Array(np).keys(),...Array(np).keys()])),board=$('#mboard');
  board.innerHTML=deck.map((v,i)=>`<button class="mc" data-i="${i}"><span class="mi"><span class="mf"><i>?</i></span><span class="mb" style="--f:${MEMC[v]}">${ic(MEMI[v])}</span></span></button>`).join('');
  const cards=[...board.children],up=new Set(),matched=new Set();
  $('#memtitle').textContent=mode==='ffa'?'Memory Pairs':mode==='duel'?'Memory Duel':'Memory 2 vs 2';
  board.style.setProperty('--mr',deck.length/4);show('s-mem');
  const flip=(i,on)=>cards[i].classList.toggle('up',on);
  const mark=(i,col)=>{cards[i].classList.add('m');cards[i].style.setProperty('--tc',col)};
  // --- free-for-all: clear your own board fastest
  if(mode==='ffa'){
    const T0=performance.now(),LIM=75,bots=P.filter(q=>q!==me),Tb=seeded(()=>Object.fromEntries(P.filter(q=>q.bot).map(q=>[q.id,lvl(rand(35,65),rand(20,48),rand(13,24))])));// seconds each bot needs to clear its board
    // online: everyone clears the same deck on their own device and sends their progress; the round ends when every human is done (or time is up)
    const prog={};
    let found=0,first=-1,busy=false,over=false,tMe=Infinity;
    const el=()=>(performance.now()-T0)/1000,bp=q=>Math.min(np,Math.floor(np*el()/Tb[q.id]));
    const isBot=q=>Tb[q.id]!=null,pg=q=>prog[q.id]||{n:0,t:null};
    const allDone=()=>P.every(q=>q.me?found===np:isBot(q)||q.bot||pg(q).t!=null);
    const side=()=>P.forEach(q=>{const n=q.me?found:isBot(q)?bp(q):pg(q).n;stripTag(q,`${n}/${np} pairs`,n===np?'ok':'')});
    const end=()=>{if(over)return;over=true;clearInterval(tick);board.onclick=null;const t=el();
      const rows=P.map(q=>q.me?{p:q,fin:found===np,tm:tMe,n:found}:isBot(q)?{p:q,fin:Tb[q.id]<=t,tm:Tb[q.id],n:bp(q)}:{p:q,fin:pg(q).t!=null,tm:pg(q).t??Infinity,n:pg(q).n});
      rows.sort((a,b)=>a.fin&&b.fin?a.tm-b.tm:a.fin?-1:b.fin?1:b.n-a.n);
      $('#memmsg').textContent=found===np?'Board cleared!':'Time up!';
      later(()=>done(rows.map(r=>({p:r.p,txt:r.fin?'Cleared in '+r.tm.toFixed(1)+'s':r.n+'/'+np+' pairs'}))),1200)};
    const tick=setInterval(()=>{if(over)return;side();if(el()>=LIM)end()},250);
    onCleanup(()=>{clearInterval(tick);board.onclick=null});
    side();
    netOn('mp',(q,d)=>{prog[q.id]=d;side();if(allDone())end()});
    board.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||busy||over)return;const i=+b.dataset.i;if(up.has(i)||matched.has(i))return;buzz();flip(i,true);up.add(i);
      if(first<0){first=i;return}
      const a=first;first=-1;
      if(deck[a]===deck[i]){matched.add(a);matched.add(i);up.delete(a);up.delete(i);mark(a,'#2fb35e');mark(i,'#2fb35e');found++;if(found===np)tMe=el();netSend('mp',{n:found,t:found===np?tMe:null});side();if(found===np){if(allDone())end();else $('#memmsg').textContent='Board cleared! Waiting for the others…'}}
      else{busy=true;later(()=>{flip(a,false);flip(i,false);up.delete(a);up.delete(i);busy=false},700)}};
    return;
  }
  // --- turn based: duel / 2 vs 2
  let A,B;
  if(mode==='duel'){const d=duelPair();A=[d.me];B=[d.opp]}
  // online the teams are drawn from the shared seed so every device agrees; solo you are always in team 1
  else{const n=Math.min(P.length,4),list=online()?seeded(()=>shuffle(P)).slice(0,n):[me,...shuffle(P.filter(q=>q!==me)).slice(0,n-1)],h=n===2?1:2;A=list.slice(0,h);B=list.slice(h)}
  const TM=[A,B],TC=[pcol(A[0]),pcol(B[0])],used=[...A,...B],sat=P.filter(q=>!used.includes(q));
  const order=[];for(let i=0;i<2;i++){if(A[i])order.push(A[i]);if(B[i])order.push(B[i])}
  if(mode==='duel'&&duelFirst(A[0],B[0]))order.reverse();
  const pp=Object.fromEntries(used.map(q=>[q.id,0])),score=[0,0],seen=new Map();let left=np;
  const side=cur=>{TM.forEach((tm,ti)=>tm.forEach(q=>chipTag(q,chipOf(TC[ti]),(mode==='2v2'?'Team '+(ti+1)+' · ':'')+score[ti]+(score[ti]===1?' pair':' pairs'))));stripOn(cur)};
  sat.forEach(q=>{stripTag(q,'Sat out');stripOut(q)});
  const reveal=i=>{flip(i,true);up.add(i);seen.set(i,deck[i])};
  // bot memory: the chance a bot remembers each card it has already seen
  const recalled=()=>[...seen].filter(([i])=>!matched.has(i)&&Math.random()<lvl(.25,.5,.9));
  const free=ex=>deck.map((_,i)=>i).filter(i=>!matched.has(i)&&i!==ex);
  const botFirst=()=>{const R=recalled();for(const[i,v]of R)if(R.some(([k,w])=>k!==i&&w===v))return i;
    const un=free(-1).filter(i=>!seen.has(i)),pool=un.length?un:free(-1);return pool[Math.random()*pool.length|0]};
  const botSecond=a=>{const R=recalled().filter(([i,v])=>i!==a&&v===deck[a]);if(R.length)return R[0][0];
    const un=free(a).filter(i=>!seen.has(i)),pool=un.length?un:free(a);return pool[Math.random()*pool.length|0]};
  const pick=()=>new Promise(res=>{board.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(up.has(i)||matched.has(i))return;board.onclick=null;res(i)}});
  onCleanup(()=>{board.onclick=null});
  return (async()=>{
    let t=0;
    while(left>0){
      const cur=order[t%order.length],ti=A.includes(cur)?0:1;side(cur);let a,b;
      // each flip comes from the device that plays `cur` (you, a bot on the host, or a remote player)
      const flipBy=async(i0)=>netAct('mf',cur,async()=>{if(cur.me){const i=await pick();buzz();return i}await sleep(i0<0?700:800);return i0<0?botFirst():botSecond(i0)},()=>i0<0?botFirst():botSecond(i0));
      $('#memmsg').textContent=cur.me?'Flip two cards':cur.name+'’s turn';a=await flipBy(-1);reveal(a);b=await flipBy(a);reveal(b)
      await sleep(900);
      if(deck[a]===deck[b]){matched.add(a);matched.add(b);up.delete(a);up.delete(b);seen.delete(a);seen.delete(b);mark(a,TC[ti]);mark(b,TC[ti]);pp[cur.id]++;score[ti]++;left--;$('#memmsg').textContent='Match! Go again';side(cur);await sleep(500)}
      else{flip(a,false);flip(b,false);up.delete(a);up.delete(b);t++;await sleep(350)}
    }
    side(null);const w=score[0]>score[1]?0:score[1]>score[0]?1:-1;
    $('#memmsg').textContent=w<0?'It’s a tie!':(mode==='duel'?wn(TM[w][0]):'Team '+(w+1)+' wins!');
    await sleep(1800);
    const sc=`${score[Math.max(w,0)]}–${score[1-Math.max(w,0)]}`;
    if(w<0)teamDone(done,used,[],sat,'Tie '+score[0]+'–'+score[1],'');else teamDone(done,TM[w],TM[1-w],sat,'Won '+sc+' pairs','Lost '+score[1-w]+'–'+score[w]+' pairs');
  })();
}

const thMem=()=>TH(`<rect x="12" y="14" width="34" height="34" rx="8" fill="#f6a1d8" ${sk(4)}/><rect x="54" y="14" width="34" height="34" rx="8" fill="#fff" ${sk(4)}/><circle cx="71" cy="31" r="8" fill="#ffd23f" ${sk(2.5)}/><rect x="12" y="54" width="34" height="34" rx="8" fill="#fff" ${sk(4)}/><circle cx="29" cy="71" r="8" fill="#3a78f0" ${sk(2.5)}/><rect x="54" y="54" width="34" height="34" rx="8" fill="#f6a1d8" ${sk(4)}/>`);
registerGame({id:'mem',title:'Memory Pairs',category:'ffa',difficulty:1,players:{min:2,max:8},duration:60,modes:{online:true},group:{id:'mem',title:'Memory Pairs',mode:'Free-for-All'},
  description:'Match all the pairs as fast as you can. Fastest board wins!',
  controls:{icon:'hand',touch:'Tap two cards to find a pair.'},
  run:d=>memoryGame('ffa',d),
  art:['#f6a1d8',[],()=>bn('mem')]});
registerGame({id:'memd',title:'Memory Pairs: Duel',category:'duel',difficulty:2,players:{min:2,max:2},duration:150,modes:{party:false,online:true,pausable:true},group:{id:'mem',title:'Memory Pairs',mode:'Duel'},
  description:'2 players only! Take turns flipping two cards. A match earns a point and another turn. Most pairs wins.',
  controls:{icon:'hand',touch:'Tap two cards to find a pair.'},
  run:d=>memoryGame('duel',d),
  art:['#f6a1d8',[],()=>bn('mem')]});
registerGame({id:'mem22',title:'Memory Pairs: 2 vs 2',category:'2v2',difficulty:2,players:{min:2,max:4},duration:150,modes:{party:false,online:true,pausable:true},group:{id:'mem',title:'Memory Pairs',mode:'2 vs 2'},
  description:'Two teams of two take turns flipping cards. Pairs count for the whole team.',
  controls:{icon:'hand',touch:'Tap two cards to find a pair.'},
  run:d=>memoryGame('2v2',d),
  art:['#f6a1d8',[],()=>bn('mem')]});
