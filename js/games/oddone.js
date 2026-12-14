// Odd One Out: every tile matches except one. Tap it before anyone else.
const ooFish=(c,flip,sc=1)=>`<svg viewBox="0 0 100 70"><g transform="translate(50 35) scale(${flip?-sc:sc} ${sc}) translate(-50 -35)"><path d="M70 35L94 16V54Z" fill="${c}" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/><ellipse cx="42" cy="35" rx="32" ry="22" fill="${c}" stroke="#1b1b2f" stroke-width="4"/><circle cx="26" cy="30" r="4.5" fill="#1b1b2f"/></g></svg>`;
const ooDot=c=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="${c}" stroke="#1b1b2f" stroke-width="5"/><circle cx="36" cy="36" r="9" fill="#ffffff66"/></svg>`;
async function oddOneOut(done){
  const N=6,SIZE=[3,4,4,5,5,6],pts=zeroPts(),st=openMini('eye','Odd One Out','#7fd6a4');
  const kinds=seeded(()=>[...shuffle(['shade','flip','size']),...shuffle(['shade','flip','size'])]);
  st.innerHTML=`<div class="oo-grid" id="oog"></div>`;
  for(let k=0;k<N;k++){
    const n=SIZE[k],cells=n*n,[odd,h]=seeded(()=>[Math.random()*cells|0,Math.random()*360|0]),kind=kinds[k],grid=$('#oog');
    // the difference gets smaller every round
    const base=`hsl(${h},72%,58%)`,tile=kind==='shade'?[ooDot(base),ooDot(`hsl(${h},72%,${58+[20,15,12,10,8,7][k]}%)`)]
      :kind==='flip'?[ooFish(base),ooFish(base,true)]:[ooFish(base),ooFish(base,false,[.72,.76,.8,.83,.86,.88][k])];
    tagPts(pts);$('#mmsg').textContent=`Round ${k+1} of ${N}: find the odd one out!`;
    grid.style.setProperty('--n',n);grid.className='oo-grid';
    grid.innerHTML=Array.from({length:cells},(_,i)=>`<button class="oo">${i===odd?tile[1]:tile[0]}</button>`).join('');
    const btns=[...grid.children];
    // bots: search time grows with the grid; easy bots sometimes tap the wrong tile
    const R=answerRound(8,()=>({t:lvl(rand(2.4,5),rand(1.6,3.8),rand(.9,2.2))*(.7+cells/40),v:Math.random()<lvl(.8,.92,.98)}),tagRes);
    btns.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();if(!R.me(i===odd))return;buzz();grid.classList.add('done');b.classList.add(i===odd?'right':'bad')});
    const res=await R.wait;grid.classList.add('done');btns[odd].classList.add('right');speedPts(res,pts);
    const f=res.filter(r=>r.v===true).sort((a,b)=>a.t-b.t)[0];
    $('#mmsg').textContent=f?(f.p.me?'You found it first!':f.p.name+' found it first!'):'Nobody found it!';
    await sleep(1500);
  }
  done(byPts(pts));
}

const thOdd=()=>TH(`<rect x="12" y="12" width="76" height="76" rx="14" fill="#fff" ${sk(4)}/>${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${30+(i%3)*20}" cy="${30+Math.floor(i/3)*20}" r="7" fill="${i===5?'#ffb0b0':'#ef4b4b'}" ${sk(1.5)}/>`).join('')}`);
registerGame({id:'odd',title:'Odd One Out',category:'ffa',difficulty:2,players:{min:2,max:8},duration:45,modes:{online:true},
  description:'Every tile is the same except one: a slightly different shade, a smaller fish or one facing the other way. Tap it first! One guess per round, and the grid gets bigger each time.',
  controls:{icon:'hand',touch:'Tap the tile that is different.'},
  run:oddOneOut,
  art:['#7fd6a4',[],thOdd]});
