// ---- Sling Puck (2 players, real time): clear every puck off your half, using your sling
async function slingDuel(done){
  const{me,opp,pl}=duelPair(),col=[pcol(me),pcol(opp)];
  const BW=600,BH=900,FW=26,PR=27,MID=BH/2,WT=26,GL=205,GR=395,FR=1.15,MAXP=150,KP=6,N=3,TL=90;
  const CR=[[300,BH-FW-118],[300,FW+118]],PO=88;
  const cv=$('#sdc'),ctx=cv.getContext('2d');
  const pk=[],side=u=>u.y>MID?0:1,cnt=o=>pk.filter(u=>side(u)===o).length;
  for(let o=0;o<2;o++){let tries=0;while(pk.filter(u=>u.o===o).length<N&&tries++<500){
      const x=FW+PR+25+Math.random()*(BW-2*(FW+PR+25)),d=PR+WT/2+45+Math.random()*(BH/2-FW-2*PR-WT/2-80),y=o===0?MID+d:MID-d;
      if(!pk.some(u=>Math.hypot(u.x-x,u.y-y)<PR*2.6)&&Math.hypot(x-CR[o][0],y-CR[o][1])>PR*3.2)pk.push({o,x,y,vx:0,vy:0,held:false})}}

  const ld=[null,null];let aim=[null,null],dpr=1,k=1,ox=0,oy=0,LK=5,LM=3,LS=2,acc=0,last=0,over=false,trail=[],el=0,empt=[0,0],endRes=null,fin=false,lastRow=0;
  const msg=t=>$('#sdmsg').textContent=t;
  // online vs another person: each side sees its own half at the bottom (the other view is turned 180°). The pair's first
  // player runs the pucks (auth) and sends them ~30 times a second; the other side sends what it does with its own pucks.
  const net=online()&&!owned(opp),auth=!net||(myPair()||[me.id])[0]===me.id;let txT=0;
  const tell=(k,u,a)=>{if(net&&!auth)netSend('sv',{k,i:pk.indexOf(u),x:u.x,y:u.y,a})};
  const rows=()=>pl.forEach((p,i)=>chipTag(p,chipOf(col[i]),cnt(i)+' left'));
  const lay=()=>{const f=fitCanvas(cv,BW,BH);if(f)({dpr,k,ox,oy,LK,LM,LS}=f)};
  const toL=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/k,(e.clientY-r.top-oy)/k]};
  const wallHit=(u,x0,x1)=>{const cx=Math.max(x0,Math.min(u.x,x1)),cy=Math.max(MID-WT/2,Math.min(u.y,MID+WT/2));let dx=u.x-cx,dy=u.y-cy,d=Math.hypot(dx,dy);
    if(d<PR){if(d<.001){dx=0;dy=u.y>=MID?1:-1;d=1}const nx=dx/d,ny=dy/d;u.x=cx+nx*PR;u.y=cy+ny*PR;const vn=u.vx*nx+u.vy*ny;if(vn<0){u.vx-=1.8*vn*nx;u.vy-=1.8*vn*ny}}};
  const sim=dt=>{
    for(const u of pk){if(u.held)continue;const sp=Math.hypot(u.vx,u.vy);if(sp>0){const f=Math.exp(-FR*dt);u.vx*=f;u.vy*=f;if(sp<9)u.vx=u.vy=0}
      u.x+=u.vx*dt;u.y+=u.vy*dt;
      if(u.x<FW+PR){u.x=FW+PR;u.vx=Math.abs(u.vx)*.8}if(u.x>BW-FW-PR){u.x=BW-FW-PR;u.vx=-Math.abs(u.vx)*.8}
      if(u.y<FW+PR){u.y=FW+PR;u.vy=Math.abs(u.vy)*.8}if(u.y>BH-FW-PR){u.y=BH-FW-PR;u.vy=-Math.abs(u.vy)*.8}
      wallHit(u,FW,GL);wallHit(u,GR,BW-FW)}
    for(let i=0;i<pk.length;i++)for(let j=i+1;j<pk.length;j++){const a=pk[i],b=pk[j];if(a.held||b.held)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<2*PR&&d>.001){const nx=dx/d,ny=dy/d,ov=2*PR-d;a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(vn<0){const j2=-1.85*vn/2;a.vx-=j2*nx;a.vy-=j2*ny;b.vx+=j2*nx;b.vy+=j2*ny}}}};
  const draw=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(k*dpr,0,0,k*dpr,ox*dpr,oy*dpr);ctx.lineJoin='round';ctx.lineCap='round';
    const RR=(x,y,w,h,r)=>rrect(ctx,x,y,w,h,r);
    ctx.fillStyle='#d9a05f';ctx.strokeStyle=OL;ctx.lineWidth=LK;RR(0,0,BW,BH,34);ctx.fill();ctx.stroke();
    ctx.fillStyle='#efc990';ctx.lineWidth=LM;RR(FW,FW,BW-2*FW,BH-2*FW,14);ctx.fill();ctx.stroke();
    ctx.globalAlpha=.3;ctx.fillStyle=col[1];RR(FW,FW,BW-2*FW,BH/2-FW-WT/2,14);ctx.fill();ctx.fillStyle=col[0];RR(FW,MID+WT/2,BW-2*FW,BH/2-FW-WT/2,14);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle='#d9a05f';ctx.strokeStyle=OL;ctx.lineWidth=LM;
    RR(FW-4,MID-WT/2,GL-FW+4,WT,8);ctx.fill();ctx.stroke();RR(GR,MID-WT/2,BW-FW-GR+4,WT,8);ctx.fill();ctx.stroke();
    for(const t of trail){ctx.globalAlpha=t[3]*.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(t[0],t[1],PR*.55*t[3],0,7);ctx.fill()}ctx.globalAlpha=1;
    // slings
    for(let o=0;o<2;o++){const[cx,cy]=CR[o],u=ld[o],px=u?u.x:cx,py=u?u.y:cy+(o?-14:14);
      ctx.strokeStyle='#8a4b2a';ctx.lineWidth=LK;ctx.beginPath();ctx.moveTo(cx-PO,cy-(o?-8:8));ctx.lineTo(px,py);ctx.lineTo(cx+PO,cy-(o?-8:8));ctx.stroke();
      ctx.strokeStyle=OL;ctx.lineWidth=LM;ctx.beginPath();ctx.moveTo(cx-PO,cy-(o?-8:8));ctx.lineTo(px,py);ctx.lineTo(cx+PO,cy-(o?-8:8));ctx.stroke();
      ctx.fillStyle=col[o];ctx.strokeStyle=OL;ctx.lineWidth=LM;for(const sx of[-PO,PO]){ctx.beginPath();ctx.arc(cx+sx,cy-(o?-8:8),13,0,7);ctx.fill();ctx.stroke()}
      if(!u){ctx.setLineDash([10,9]);ctx.strokeStyle=OL;ctx.lineWidth=LS;ctx.beginPath();ctx.arc(cx,cy,PR+6,0,7);ctx.stroke();ctx.setLineDash([])}}
    if(aim[0]&&ld[0]){const u=ld[0],l=Math.hypot(aim[0][0],aim[0][1]);if(l>4){const dx=-aim[0][0]/l,dy=-aim[0][1]/l,len=l*KP/FR;ctx.setLineDash([16,12]);ctx.strokeStyle=OL;ctx.lineWidth=LM;ctx.beginPath();ctx.moveTo(CR[0][0],CR[0][1]);ctx.lineTo(CR[0][0]+dx*len,CR[0][1]+dy*len);ctx.stroke();ctx.setLineDash([])}}
    for(const u of pk){const c=col[u.o],gr=!u.held&&side(u)===0&&Math.hypot(u.vx,u.vy)<80&&!fin;
      if(gr){ctx.strokeStyle='#ffd23f';ctx.lineWidth=LM;ctx.beginPath();ctx.arc(u.x,u.y,PR+8,0,7);ctx.stroke()}
      drawPuck(ctx,u.x,u.y,PR,c,LK,LM)}};
  const finish=w=>{if(fin)return;fin=true;if(net&&auth)netSend('sb',snap(w));endRes&&endRes(w)};
  const snap=w=>({p:pk.map(u=>[u.o,u.x,u.y,u.vx,u.vy,u.held?1:0]),ld:ld.map(u=>pk.indexOf(u)),el,fin,w});
  const frame=now=>{S.raf=requestAnimationFrame(frame);lay();const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(net&&!auth){if(!fin){el+=dt;for(const u of pk)if(!u.held){u.x+=u.vx*dt;u.y+=u.vy*dt}$('#sdtime').textContent=Math.max(0,Math.ceil(TL-el));if(now-lastRow>250){lastRow=now;rows()}}}
    else if(!fin){if(net&&now-txT>33){txT=now;netSend('sb',snap())}acc+=dt;while(acc>=1/120){sim(1/120);acc-=1/120}el+=dt;
      for(const u of pk)if(!u.held&&Math.hypot(u.vx,u.vy)>120)trail.push([u.x,u.y,1,0]);
      for(let o=0;o<2;o++){if(cnt(o)===0)empt[o]+=dt;else empt[o]=0}
      if(empt[0]>.45||empt[1]>.45)finish(empt[0]>=empt[1]?0:1);
      else if(el>=TL)finish(cnt(0)<cnt(1)?0:cnt(1)<cnt(0)?1:-1);
      $('#sdtime').textContent=Math.max(0,Math.ceil(TL-el));if(now-lastRow>250){lastRow=now;rows()}}
    trail=trail.filter(t=>(t[2]-=dt*3.2)>0).map(t=>{t[3]=t[2];return t});
    draw()};
  // ---- human: carry a puck into the sling, then pull back and let go
  let mode=null,sel=null;
  const shoot=(o,u,a)=>{if(o===0)tell('s',u,a);u.x=CR[o][0];u.y=CR[o][1];u.vx=-a[0]*KP;u.vy=-a[1]*KP;u.held=false;ld[o]=null;aim[o]=null;buzz()};
  cv.onpointerdown=e=>{if(fin)return;const q=toL(e);const L=ld[0];
    if(L&&Math.hypot(q[0]-L.x,q[1]-L.y)<PR*2){mode='pull';sel=L;aim[0]=[0,0];try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
    let b=null,bd=PR*2.4;for(const u of pk)if(!u.held&&side(u)===0&&Math.hypot(u.vx,u.vy)<80){const d=Math.hypot(u.x-q[0],u.y-q[1]);if(d<bd){bd=d;b=u}}
    if(b){mode='carry';sel=b;b.held=true;b.vx=b.vy=0;tell('g',b);try{cv.setPointerCapture(e.pointerId)}catch(_){}}};
  cv.onpointermove=e=>{if(!mode||!sel)return;const q=toL(e);
    if(mode==='carry'){sel.x=Math.max(FW+PR,Math.min(BW-FW-PR,q[0]));sel.y=Math.max(MID+WT/2+PR,Math.min(BH-FW-PR,q[1]));tell('m',sel)}
    else{let dx=q[0]-CR[0][0],dy=q[1]-CR[0][1];const l=Math.hypot(dx,dy);if(l>MAXP){dx*=MAXP/l;dy*=MAXP/l}aim[0]=[dx,dy];sel.x=Math.max(FW+PR,Math.min(BW-FW-PR,CR[0][0]+dx));sel.y=Math.max(FW+PR,Math.min(BH-FW-PR,CR[0][1]+dy));tell('m',sel,aim[0])}};
  cv.onpointerup=cv.onpointercancel=()=>{if(!mode||!sel)return;const u=sel;
    if(mode==='carry'){if(!ld[0]&&Math.hypot(u.x-CR[0][0],u.y-CR[0][1])<PR*2.6){u.x=CR[0][0];u.y=CR[0][1];ld[0]=u;buzz();tell('l',u)}else{u.held=false;tell('u',u)}}
    else{const a=aim[0]||[0,0];if(Math.hypot(a[0],a[1])<26){u.x=CR[0][0];u.y=CR[0][1];aim[0]=null;tell('l',u)}else shoot(0,u,a)}
    mode=null;sel=null};
  // ---- bot: grabs a puck, loads its sling, pulls back and fires
  const tw=async(u,tx,ty,ms)=>{const x0=u.x,y0=u.y,n=Math.max(1,ms/16|0);for(let i=1;i<=n;i++){if(over)return;const t=i/n,e=t*t*(3-2*t);u.x=x0+(tx-x0)*e;u.y=y0+(ty-y0)*e;await sleep(16)}};
  // bot difficulty: thinking pause, hand speed, how close to the gap's centre it aims and how much its angle and power wobble
  const AI=lvl({think:[900,1800],hand:1.5,spread:120,ang:.16,pow:.16,pickBest:.5},{think:[300,1000],hand:1,spread:80,ang:.08,pow:.09,pickBest:.7},{think:[120,420],hand:.7,spread:36,ang:.035,pow:.05,pickBest:1});
  const botLoop=async()=>{await sleep(1200);
    while(!over&&!fin){await sleep(rand(...AI.think));
      const m=pk.filter(u=>!u.held&&side(u)===1&&Math.hypot(u.vx,u.vy)<40);if(!m.length){await sleep(300);continue}
      m.sort((a,b)=>Math.hypot(a.x-CR[1][0],a.y-CR[1][1])-Math.hypot(b.x-CR[1][0],b.y-CR[1][1]));const u=Math.random()<AI.pickBest?m[0]:m[Math.random()*m.length|0];
      u.held=true;u.vx=u.vy=0;await tw(u,CR[1][0],CR[1][1],(450+Math.random()*250)*AI.hand);if(over)return;ld[1]=u;await sleep(200+Math.random()*300);
      const gx=(GL+GR)/2+(Math.random()-.5)*AI.spread,dx=gx-CR[1][0],dy=MID-CR[1][1],d1=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)+gauss()*AI.ang,D=(d1+PR*2+50+Math.random()*160)*(1+gauss()*AI.pow);
      const sp=Math.min(MAXP*KP,FR*D),pull=sp/KP,a=[-Math.cos(ang)*pull,-Math.sin(ang)*pull];aim[1]=a;
      await tw(u,CR[1][0]+a[0],CR[1][1]+a[1],(350+Math.random()*250)*AI.hand);if(over)return;await sleep(120);
      shoot(1,u,a)}};
  if(net){
    // auth: apply what the other player does with their pucks (their view is turned 180°)
    netOn('sv',(q,d)=>{if(!auth||q!==opp||fin)return;const u=pk[d.i];if(!u)return;
      if(d.k==='g'){u.held=true;u.vx=u.vy=0}
      else if(d.k==='m'){u.held=true;u.x=BW-d.x;u.y=BH-d.y;aim[1]=d.a?[-d.a[0],-d.a[1]]:aim[1]}
      else if(d.k==='u'){u.held=false;u.x=BW-d.x;u.y=BH-d.y}
      else if(d.k==='l'){u.held=true;u.x=CR[1][0];u.y=CR[1][1];ld[1]=u;aim[1]=null}
      else if(d.k==='s')shoot(1,u,[-d.a[0],-d.a[1]])});
    // the other side: take the pucks from auth, except the ones in your own hand or sling
    netOn('sb',(q,d)=>{if(auth||q!==opp||fin)return;
      d.p.forEach(([o,x,y,vx,vy,h],i)=>{let u=pk[i];if(!u)u=pk[i]={};if(u===sel||u===ld[0])return;Object.assign(u,{o:1-o,x:BW-x,y:BH-y,vx:-vx,vy:-vy,held:!!h})});
      pk.length=d.p.length;ld[1]=d.ld[0]>=0?pk[d.ld[0]]:null;el=d.el;
      if(d.fin)finish(d.w<0?-1:1-d.w)})}
  if(net&&!auth)pk.length=0;
  onCleanup(()=>{over=true;cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;endRes=null});
  show('s-sling2');stripDuel(pl);rows();msg('Drag a puck into your sling, pull back and let go!');lay();S.raf=requestAnimationFrame(frame);
  if(!net)botLoop();
  const win=await new Promise(r=>{endRes=r});if(over)return;
  rows();msg(win<0?'Time! It’s a draw!':win===0?wn(me)+'!':wn(opp)+'!');await sleep(1700);if(over)return;
  duelResult(done,me,opp,win,'Cleared their side first!','Opponent cleared their side first','Draw');
}

registerGame({id:'sling2',title:'Sling Puck',category:'duel',difficulty:2,players:{min:2,max:2},duration:90,modes:{online:true},
  description:'2 players, real time! Grab a puck, drop it into your sling, then pull back and let go to fire it through the little gap. Clear every puck off your half — yours and your opponent’s — before they clear theirs!',
  controls:{icon:'hand',touch:'Drag a puck into your sling, pull back and let go.'},
  run:slingDuel,
  art:['#ff9a3c',[],()=>bn('sling')]});
