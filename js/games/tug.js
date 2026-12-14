// ----- Tug of War (with the custom character)
const HERO={cw:114,ch:168,head:[[41.5,38.5],[41.5,38.5],[41.5,38.5],[40.5,38.5],[41.5,39.5],[38.5,39.5],[71.8,38.5],[70.9,38.5],[72.3,38.5],[71.8,38.5],[72.3,38.5],[74.8,39.5]],img:sheet('assets/hero_tug.webp')};
function tugOfWar(mode,done){
  const P=S.players,me=meP();let A,B,soloSide=null;
  // online the teams come from the pair order / shared seed, so every device has the same red and blue teams
  if(mode==='duel'){const d=duelPair(),pr=online()&&myPair();A=[pr?pById(pr[0]):d.me];B=[pr?pById(pr[1]):d.opp]}
  else{const solo=seeded(()=>P[Math.random()*P.length|0]),team=P.filter(q=>q!==solo).slice(0,3);if(solo===me||online()){A=[solo];B=team;soloSide='A'}else{A=team;B=[solo];soloSide='B'}}
  const used=[...A,...B],sat=P.filter(q=>!used.includes(q));
  const PULL=mode==='duel'?.06:.028,MULT=2.6,TL=mode==='duel'?12:15,mult=sd=>soloSide===sd?MULT:1;
  const rate=Object.fromEntries(used.filter(q=>!q.me).map(q=>[q.id,(mode==='duel'?5.2:4.6)*lvl(.72,1,1.22)*(.85+Math.random()*.3)]));
  show('s-tug');
  A.forEach(q=>chipTag(q,chipOf('#ef4b4b'),'Red team'));B.forEach(q=>chipTag(q,chipOf('#3a78f0'),'Blue team'));sat.forEach(q=>{stripTag(q,'Sat out');stripOut(q)});
  $('#tugmsg').textContent=(A.includes(me)?'You pull for RED':'You pull for BLUE')+' — drag the knot over your line!';
  const go=()=>{
    const wrap=$('#tgwrap');wrap.innerHTML=`<div class="tgrope"></div><div class="tgknot">${ic('flag')}</div>`;
    const C={};
    const mk=(q,side,i)=>{const idx=P.indexOf(q),el=document.createElement('div');el.className='tgc';
      el.style.zIndex=10-i;el.style[side==='a'?'right':'left']=`calc(50% + var(--h)*${(.1+i*.36).toFixed(2)} - var(--h)*.02)`;
      el.innerHTML=`<canvas width="${HERO.cw}" height="${HERO.ch}"></canvas>${q.me?'<b class="tgyou">YOU</b>':''}`;
      const cx=el.firstChild.getContext('2d'),at=tintSheet(HERO.img,pcol(q));
      const o={el,f:0,last:0,set(f){this.f=f;const k=(side==='a'?0:6)+f;cx.clearRect(0,0,HERO.cw,HERO.ch);cx.drawImage(at,(k%6)*HERO.cw,(k>5?1:0)*HERO.ch,HERO.cw,HERO.ch,0,0,HERO.cw,HERO.ch)},
        pulse(now){this.last=now;this.set((this.f+1)%6)}};
      o.set(0);wrap.appendChild(el);C[q.id]=o};
    A.forEach((q,i)=>mk(q,'a',i));B.forEach((q,i)=>mk(q,'b',i));
    let x=0,t=TL,over=false,last=performance.now(),shown=0;
    // online: every pull (your taps, and bots on the device that plays them) is sent to everyone and applied everywhere.
    // One device decides when it ends (the duel's first player, or the host) and tells the others.
    const side=q=>A.includes(q)?'A':'B',pull=(q,now)=>{const sd=side(q);x+=(sd==='A'?-1:1)*PULL*mult(sd);if(C[q.id])C[q.id].pulse(now)};
    const judge=online()?(mode==='duel'?A[0]:pById('host')):null,auth=!online()||owned(judge);
    // easy bots tire as the clock runs, hard bots dig in harder whenever their side is losing
    const form=q=>S.diff==='easy'?Math.max(.55,1-.035*(TL-t)):S.diff==='hard'&&(A.includes(q)?x>0:x<0)?1.25:1;
    const render=()=>{shown+=(x-shown)*.3;wrap.style.setProperty('--s',shown.toFixed(4));$('#tgT').textContent=Math.max(0,Math.ceil(t))};
    const finish=win=>{if(over)return;over=true;if(online()&&auth)netSend('tend',{win},judge);cancelAnimationFrame(S.raf);S.key=null;$('#tugbtn').onpointerdown=null;x=win<0?x:win?1:-1;render();
      later(()=>win<0?teamDone(done,[...A,...B],[],sat,'Draw',''):win===0?teamDone(done,A,B,sat,'Pulled it home!','Dragged over the line'):teamDone(done,B,A,sat,'Pulled it home!','Dragged over the line'),1100)};
    const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;t-=dt;
      for(const q of used){const c=C[q.id];
        if(!q.me&&owned(q)&&Math.random()<rate[q.id]*form(q)*dt){pull(q,now);netSend('tp',1,q)}
        if(c.f&&now-c.last>280)c.set(0)}
      x=Math.max(-1,Math.min(1,x));render();
      const lw=x<=-1?0:x>=1?1:t<=0?(Math.abs(x)<.02?-1:x<0?0:1):null;
      if(lw!=null&&(auth||t<-4))finish(lw);
      if(!over)S.raf=requestAnimationFrame(loop)};
    const tap=()=>{if(over||!used.includes(me))return;buzz();pull(me,performance.now());netSend('tp',1,me)};
    netOn('tp',q=>{if(!over&&used.includes(q))pull(q,performance.now())});
    netOn('tend',(q,d)=>finish(d.win));
    $('#tugbtn').onpointerdown=tap;S.key=e=>{if(e.code==='Space'||e.key==='Enter')tap()};
    render();S.raf=requestAnimationFrame(loop);
  };
  let gone=false;onCleanup(()=>{gone=true});whenLoaded(HERO.img).then(()=>{if(!gone)go()});
}

const thTug=()=>TH(`<path d="M12 56H88" fill="none" ${sk(6)}/><path d="M12 56H88" fill="none" stroke="#d9a066" stroke-width="2.5"/><path d="M50 56V26" fill="none" ${sk(4)}/><path d="M50 26L68 33L50 40Z" fill="#ef4b4b" ${sk(2.5)}/><circle cx="18" cy="56" r="11" fill="#ef4b4b" ${sk(4)}/><circle cx="82" cy="56" r="11" fill="#3a78f0" ${sk(4)}/>`);
registerGame({id:'tug',title:'Tug of War: Duel',category:'duel',difficulty:1,players:{min:2,max:2},duration:15,modes:{party:false,online:true},group:{id:'tug',title:'Tug of War',mode:'Duel'},
  description:'2 players only! Tap as fast as you can and drag the knot over your line.',
  controls:{icon:'hand',touch:'Tap as fast as you can to pull!',keyboard:'Press SPACE as fast as you can to pull!',gamepad:'Press A as fast as you can to pull!'},
  run:d=>tugOfWar('duel',d),
  art:['#5ec8d8',[],()=>bn('tug')]});
registerGame({id:'tug13',title:'Tug of War: 1 vs 3',category:'1v3',difficulty:2,players:{min:2,max:4},duration:20,modes:{online:true},group:{id:'tug',title:'Tug of War',mode:'1 vs 3'},
  description:'One player pulls against a team of three (but pulls extra hard). Drag the knot over your line!',
  controls:{icon:'hand',touch:'Tap as fast as you can to pull!',keyboard:'Press SPACE as fast as you can to pull!',gamepad:'Press A as fast as you can to pull!'},
  run:d=>tugOfWar('1v3',d),
  art:['#5ec8d8',[],()=>bn('tug')]});
