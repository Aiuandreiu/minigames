// ---- Table games: Ping Pong & Air Hockey (hold to move, flick to hit)
function pingPong(done){return tableGame('pong',done)}
function airHockey(done){return tableGame('hockey',done)}
async function tableGame(kind,done){
  const pong=kind==='pong',M=pong?70:36;
  const{me,opp,pl}=duelPair();
  const BW=900,BH=500,R=pong?40:44,PR=24,BR=13,GR=1200,VZ=360,NETH=42,STEP=1/120,WIN=5,GY0=BH/2-110,GY1=BH/2+110;
  const COL=pl.map(p=>{const c=pcol(p);return[c,mix(c,'w',.45)]});
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
  const cv=$('#tbc'),ctx=cv.getContext('2d');
  $('#s-tb').style.setProperty('--tbbg',pong?'#ffb347':'#8d7df2');
  $('#tbtitle').innerHTML=`<i data-ic="${pong?'circle-dot':'zap'}"></i> ${pong?'Ping Pong':'Air Hockey'}`;hydrate();
  let hq=0,winnerLast=0,sc=[0,0],st='ready',tm=1.4,over=false,first=Math.random()<.5?0:1,n=0,fin=null,held=false,tg=[0,0],last=0,acc=0,botT=0,botG=[BW-130,BH/2],botBias=0,botSp=1500,botErr=0,botMiss=0,winner=-1;
  // hockey bot, re-rolled after every touch: shot speed, goalkeeping error and the chance it deliberately mis-hits
  const rollBot=()=>{const r=Math.random();botSp=lvl(r<.8?rnd(200,600):rnd(600,900),r<.5?rnd(220,600):r<.88?rnd(600,1000):rnd(1000,1500),r<.3?rnd(800,1100):rnd(1100,1550));botErr=gauss()*lvl(150,95,35);botMiss=Math.random()<lvl(.65,.42,.12)?(Math.random()<.5?-1:1)*rnd(55,100):0};
  // online vs another person: each side sees itself on the left. The pair's first player runs the ball and the score
  // (auth) and sends them ~30 times a second; both send their own paddle. The other side's view is mirrored (x → BW-x).
  const net=online()&&!owned(opp),auth=!net||(myPair()||[me.id])[0]===me.id;let rt=null,txT=0;
  const human=q=>pl[q].me||!owned(pl[q]);
  const msgN=(t,youT,pid)=>{$('#tbmsg').textContent=pid===me.id?youT:t;if(net&&auth)netSend('tm',{t,youT,pid})};
  const msg=t=>msgN(t,t),hud=()=>pl.forEach((p,i)=>chipTag(p,chipOf(COL[i][0]),sc[i]+(sc[i]===1?' point':' points')));
  msg('Get ready!');$('#tbtop').textContent=`First to ${WIN} ${pong?'points':'goals'} wins`;$('#tbhint').textContent=pong?'Press & hold to move · flick to hit — flick speed sets the distance':'Press & hold to move · flick to shoot';
  const rk=[0,1].map(i=>({x:i?BW-110:110,y:BH/2,vx:0,vy:0,h:[]}));
  const ball={x:BW/2,y:BH/2,z:0,vx:0,vy:0,vz:0,h:0,b:0,sp:0,ang:0};

  // ----- layout / transform
  let dpr=1,k=1,ox=0,oy=0,port=false,LK=5,LM=3,LS=2;
  const lay=()=>{
    port=true;const WW=BW+2*M,WH=BH+2*M,f=fitCanvas(cv,port?WH:WW,port?WW:WH);if(f)({dpr,k,ox,oy,LK,LM,LS}=f)};
  const setT=()=>port?ctx.setTransform(0,-k*dpr,k*dpr,0,(ox+M*k)*dpr,(oy+(BW+M)*k)*dpr):ctx.setTransform(k*dpr,0,0,k*dpr,(ox+M*k)*dpr,(oy+M*k)*dpr);
  const toL=e=>{const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
    return port?[BW+M-(py-oy)/k,(px-ox)/k-M]:[(px-ox)/k-M,(py-oy)/k-M]};
  cv.onpointerdown=e=>{held=true;tg=toL(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}};
  cv.onpointermove=e=>{if(held)tg=toL(e)};
  cv.onpointerup=cv.onpointercancel=()=>{held=false};
  // ----- rackets
  const bnd=q=>pong?{x0:q?BW/2+R:-M+30,x1:q?BW+M-30:BW/2-R,y0:-M+30,y1:BH+M-30}:{x0:q?BW/2+R:R,x1:q?BW-R:BW/2-R,y0:R,y1:BH-R};
  const moveR=(q,tx,ty,sp,dt)=>{const r=rk[q],dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy),m=Math.min(d,sp*dt);if(d>.01){r.x+=dx/d*m;r.y+=dy/d*m}
    const b=bnd(q);r.x=cl(r.x,b.x0,b.x1);r.y=cl(r.y,b.y0,b.y1);r.h.push([r.x,r.y]);if(r.h.length>12)r.h.shift();
    const i0=Math.max(0,r.h.length-8),c=r.h.length-1-i0;r.vx=c?(r.x-r.h[i0][0])/(c*dt):0;r.vy=c?(r.y-r.h[i0][1])/(c*dt):0};
  const spinOf=r=>{const h=r.h,m=h.length,mid=m>>1;if(m<10)return 0;
    const ax=h[mid][0]-h[0][0],ay=h[mid][1]-h[0][1],bx=h[m-1][0]-h[mid][0],by=h[m-1][1]-h[mid][1],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);
    if(la<10||lb<10)return 0;return cl((ax*by-ay*bx)/(la*lb)*2*Math.min(1,lb/((m-1-mid)*STEP)/900),-1,1)};
  // ----- points
  const point=(w,why)=>{if(st==='pause')return;winnerLast=1-w;sc[w]++;hud();st='pause';tm=1.5;buzz();
    if(sc[w]>=WIN){over=true;winner=w;msg(pl[w].name+' wins '+sc[w]+'–'+sc[1-w]+'!')}else msg(pl[w].name+' scores'+(why?' · '+why:''))};
  const newPoint=lose=>{
    if(pong){const sv=(first+n)%2;n++;ball.h=sv;ball.b=0;ball.x=sv?BW-110:BW/4;ball.y=sv?BH/2+rnd(-90,90):BH/2;ball.z=30;ball.vx=ball.vy=ball.vz=ball.sp=0;trail.length=0;
      if(human(sv)){ball.h=1-sv;st='hold';hq=sv;msgN(pl[sv].name+' serves','Your serve! Hit the ball',pl[sv].id)}else{st='ready';tm=1;msg(pl[sv].name+' serves')}}
    else{ball.x=lose===0?BW*.25:BW*.75;ball.y=BH/2;ball.vx=ball.vy=0;trail.length=0;botBias=rnd(-70,70);rollBot();st='ready';tm=.9;msg('')}};
  const launch=()=>{if(pong){const sv=ball.h,T=(VZ+Math.sqrt(VZ*VZ+2*GR*ball.z))/GR,tx=sv?rnd(BW/2-330,BW/2-150):rnd(BW/2+150,BW/2+330),ty=rnd(90,BH-90);
      ball.vx=(tx-ball.x)/T;ball.vy=(ty-ball.y)/T;ball.vz=VZ}
    st='play';msg('')};
  // ----- ping pong
  const land=()=>{const b=ball,inside=b.x>=0&&b.x<=BW&&b.y>=0&&b.y<=BH;
    if(!inside)return point(b.b>=1?b.h:1-b.h,b.b>=1?'':'Out!');
    const side=b.x<BW/2?0:1;if(side===b.h)return point(1-b.h,'Own side!');
    b.b++;if(b.b>=2)point(b.h,'')};
  const hit=q=>{const r=rk[q],b=ball,dir=q?-1:1;b.z=Math.max(b.z,20);let vz=VZ,vx,vy;
    // pong bot placement: easy plays safe to the middle but sprays, hard goes deep into the corners and rarely misses
    const bot=!human(q),er=lvl(85,55,22),tx=lvl(rnd(180,BW/2-100),rnd(90,BW/2-80),rnd(80,190))+gauss()*er,ty=(S.diff==='hard'?(Math.random()<.5?rnd(70,150):rnd(BH-150,BH-70)):rnd(80,BH-80))+gauss()*er;
    if(!bot){vx=r.vx*.85;vy=r.vy*.85;if(vx*dir<330)vx=330*dir;const sp=Math.hypot(vx,vy);if(sp>1350){vx*=1350/sp;vy*=1350/sp}buzz()}
    for(let i=0;i<4;i++){
      if(bot){const T=(vz+Math.sqrt(vz*vz+2*GR*b.z))/GR;vx=(tx-b.x)/T;vy=(ty-b.y)/T}
      const tn=(BW/2-b.x)/vx;if(tn>0){const need=(64-b.z+.5*GR*tn*tn)/tn;if(need>vz)vz=Math.min(need,900)}}
    b.vx=vx;b.vy=vy;b.vz=vz;b.h=q;b.b=0;b.sp=bot?0:spinOf(r)};
  const predict=()=>{let x=ball.x,y=ball.y,z=ball.z,vx=ball.vx,vy=ball.vy,vz=ball.vz,bn=false,sp=ball.sp;
    for(let i=0;i<240;i++){const d=1/60,a=sp*.6*d,c=Math.cos(a),s2=Math.sin(a),dr=Math.exp(-.3*d),nx=vx*c-vy*s2;vy=(vx*s2+vy*c)*dr;vx=nx*dr;sp*=Math.exp(-.25*d);x+=vx*d;y+=vy*d;vz-=GR*d;z+=vz*d;
      if(z<=0&&vz<0){z=0;vz=-vz*.84;vx*=.97;vy*=.97;{const a2=sp*.15,c2=Math.cos(a2),s3=Math.sin(a2),n2=vx*c2-vy*s3;vy=vx*s3+vy*c2;vx=n2;sp*=.55}if(x>BW/2)bn=true}
      if(bn&&vz<0&&z<=55)return[x,y];if(x>BW+250)break}
    return[x,y]};
  const stepPong=dt=>{
    if(!held)moveR(0,rk[0].x,rk[0].y,0,dt);else moveR(0,tg[0],tg[1],3000,dt);
    if(net)moveR(1,rt?rt[0]:rk[1].x,rt?rt[1]:rk[1].y,3000,dt);else{botT-=dt;if(botT<=0){botT=lvl(.2,.08,.05);botG=(st==='play'&&ball.h===0)?predict():[BW-130,BH/2];if(S.diff==='easy')botG=[botG[0]+gauss()*30,botG[1]+gauss()*45]}
    moveR(1,botG[0],botG[1],lvl(1150,1900,2600),dt)}
    if(st==='hold'){if(Math.hypot(ball.x-rk[hq].x,ball.y-rk[hq].y)<R+BR+2){hit(hq);st='play';msg('')}return}
    if(st!=='play')return;
    const b=ball,px=b.x,tn=b.sp*.6*dt,cs=Math.cos(tn),sn=Math.sin(tn),dr=Math.exp(-.3*dt);
    {const nx=b.vx*cs-b.vy*sn;b.vy=b.vx*sn+b.vy*cs;b.vx=nx}b.vx*=dr;b.vy*=dr;b.sp*=Math.exp(-.25*dt);b.ang+=b.sp*28*dt;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=GR*dt;b.z+=b.vz*dt;
    if((px-BW/2)*(b.x-BW/2)<0&&b.z<NETH){b.vx*=-.15;b.vy*=.15;return point(1-b.h,'Net!')}
    if(b.z<=0&&b.vz<0){b.z=0;b.vz=-b.vz*.84;b.vx*=.97;b.vy*=.97;{const a=b.sp*.15,c=Math.cos(a),s2=Math.sin(a),nx=b.vx*c-b.vy*s2;b.vy=b.vx*s2+b.vy*c;b.vx=nx;b.sp*=.55}land();if(st!=='play')return}
    for(const q of [0,1]){if(b.h===q||(q?b.x<BW/2-40:b.x>BW/2+40)||b.z>85)continue;
      if(Math.hypot(b.x-rk[q].x,b.y-rk[q].y)<R+BR+2){hit(q);break}}};
  // ----- air hockey
  let hc=[BW-110,BH/2,900],hT=0;
  const botHockey=dt=>{hT-=dt;if(hT<=0){hT=lvl(.3,.17,.09)+Math.random()*lvl(.15,.1,.05);const b=rk[1],u=ball;let tx,ty,sp;
    if(st!=='play'){tx=BW-110;ty=BH/2;sp=900}
    else if(u.x>BW/2-30||(Math.hypot(u.vx,u.vy)<60&&u.x>BW*.4)){
      let dx=-10-u.x,dy=BH/2+botBias-u.y;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
      const off=R+PR+8,bx=u.x-dx*off,by=u.y-dy*off,cb=bnd(1);
      const vx=u.x-b.x,vy=u.y-b.y,along=vx*dx+vy*dy,perp=Math.abs(vx*dy-vy*dx);
      if(along<=10){const sg=(u.y<BH/2?1:-1),wd=R+PR+46;tx=cl(u.x-dx*off*.7-dy*wd*sg,cb.x0,cb.x1);ty=cl(u.y-dy*off*.7+dx*wd*sg,cb.y0,cb.y1);sp=760}
      else if(along<150&&perp<30){tx=u.x+dx*90-dy*botMiss;ty=u.y+dy*90+dx*botMiss;sp=botSp}else{tx=cl(bx,cb.x0,cb.x1);ty=cl(by,cb.y0,cb.y1);sp=820}}
    else{const y=u.y+u.vy*.1;tx=BW-100;ty=cl(y+botErr,GY0-10,GY1+10);sp=lvl(320,430,620)}
    hc=[tx,ty,sp]}
    moveR(1,hc[0],hc[1],hc[2],dt)};
  const stepHockey=dt=>{
    if(!held)moveR(0,rk[0].x,rk[0].y,0,dt);else moveR(0,tg[0],tg[1],3000,dt);
    if(net)moveR(1,rt?rt[0]:rk[1].x,rt?rt[1]:rk[1].y,3000,dt);else botHockey(dt);
    if(st!=='play')return;
    const u=ball;u.x+=u.vx*dt;u.y+=u.vy*dt;const f=Math.exp(-.7*dt),s0=Math.hypot(u.vx,u.vy);if(s0>0){const s1=Math.max(0,s0-40*dt)*f;u.vx*=s1/s0;u.vy*=s1/s0}
    const wl=()=>{if(u.y<PR){u.y=PR;u.vy=Math.abs(u.vy)*.92}else if(u.y>BH-PR){u.y=BH-PR;u.vy=-Math.abs(u.vy)*.92}
      const inG=u.y>GY0&&u.y<GY1;
      if(u.x<PR&&!inG){u.x=PR;u.vx=Math.abs(u.vx)*.92}
      if(u.x>BW-PR&&!inG){u.x=BW-PR;u.vx=-Math.abs(u.vx)*.92}
      // rounded corners: the puck slides out of a corner instead of getting wedged in it
      const C=Math.min(70,GY0-PR-4);
      for(const[ex,ey]of[[0,0],[BW,0],[0,BH],[BW,BH]]){const cx=ex?BW-C:C,cy=ey?BH-C:C;
        if((ex?u.x>cx:u.x<cx)&&(ey?u.y>cy:u.y<cy)){const dx=u.x-cx,dy=u.y-cy,d=Math.hypot(dx,dy)||1,lim=C-PR;
          if(d>lim){const nx=dx/d,ny=dy/d;u.x=cx+nx*lim;u.y=cy+ny*lim;const vn=u.vx*nx+u.vy*ny;if(vn>0){u.vx-=1.92*vn*nx;u.vy-=1.92*vn*ny}}
          if(Math.hypot(u.vx,u.vy)<220){const k=-1/Math.hypot(dx,dy||1)*0+1;u.vx+=(ex?-1:1)*500*(1/60)*k;u.vy+=(ey?-1:1)*500*(1/60)*k}}}};
    wl();
    if(u.x<-4)return point(1,'Goal!');if(u.x>BW+4)return point(0,'Goal!');
    for(let q=0;q<2;q++){const r=rk[q],dx=u.x-r.x,dy=u.y-r.y,d=Math.hypot(dx,dy);
      if(d<R+PR&&d>.001){const nx=dx/d,ny=dy/d;u.x=r.x+nx*(R+PR);u.y=r.y+ny*(R+PR);
        const vn=(u.vx-r.vx)*nx+(u.vy-r.vy)*ny;if(vn<0){u.vx-=1.45*vn*nx;u.vy-=1.45*vn*ny;{const tx=-ny,ty=nx,vt=(u.vx-r.vx)*tx+(u.vy-r.vy)*ty;u.vx-=vt*.1*tx;u.vy-=vt*.1*ty}if(q===0)buzz();else rollBot()}}}
    wl();const sp=Math.hypot(u.vx,u.vy);if(sp>2400){u.vx*=2400/sp;u.vy*=2400/sp}};
  // ----- main step
  // the side that isn't auth only moves the paddles and glides the ball along between updates
  const stepView=dt=>{if(!held)moveR(0,rk[0].x,rk[0].y,0,dt);else moveR(0,tg[0],tg[1],3000,dt);
    moveR(1,rt?rt[0]:rk[1].x,rt?rt[1]:rk[1].y,3000,dt);
    if(st==='play'){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(pong){ball.vz-=GR*dt;ball.z=Math.max(0,ball.z+ball.vz*dt)}}
    if(over){tm-=dt;if(tm<=0)fin&&fin()}};
  const snap=()=>({x:ball.x,y:ball.y,z:ball.z,vx:ball.vx,vy:ball.vy,vz:ball.vz,h:ball.h,sp:ball.sp,st,sc,over,w:winner});
  if(net){netOn('tr',(q,d)=>{if(q===opp)rt=[BW-d[0],d[1]]});
    netOn('tm',(q,d)=>{if(!auth)$('#tbmsg').textContent=d.pid===me.id?d.youT:d.t});
    netOn('tb',(q,d)=>{if(auth||over)return;Object.assign(ball,{x:BW-d.x,y:d.y,z:d.z,vx:-d.vx,vy:d.vy,vz:d.vz,h:1-d.h,sp:-d.sp});st=d.st;
      if(d.sc[0]!==sc[1]||d.sc[1]!==sc[0]){sc=[d.sc[1],d.sc[0]];hud()}
      if(d.over){over=true;winner=1-d.w;st='pause';tm=1.5}})}
  const step=dt=>{if(!auth)return stepView(dt);
    if(st==='ready'){tm-=dt;if(tm<=0)launch()}
    else if(st==='pause'){tm-=dt;if(tm<=0){if(over)return fin&&fin();newPoint(winnerLast)}}
    pong?stepPong(dt):stepHockey(dt)};
  // ----- drawing
  const RR=(x,y,w,h,r)=>rrect(ctx,x,y,w,h,r);
  const OL='#1b1b2f',trail=[];
  const trailDraw=col=>{const n=trail.length;for(let i=0;i<n;i++){const q=trail[i],f=(i+1)/n;ctx.globalAlpha=.4*f;ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],(pong?BR*(1+q[2]/230):PR)*(.3+.7*f),0,7);ctx.fill()}ctx.globalAlpha=1};
  const racket=(i)=>{const r=rk[i];ctx.lineWidth=LK;ctx.strokeStyle=OL;
    if(pong){ctx.fillStyle='#d9a066';RR(i?r.x+R-8:r.x-R-28,r.y-9,36,18,6);ctx.fill();ctx.stroke()}
    drawPuck(ctx,r.x,r.y,R,COL[i][0],LK,LM,!pong)};
  const drawPong=()=>{
    ctx.fillStyle='#00000030';RR(-4,10,BW+8,BH+8,24);ctx.fill();
    ctx.fillStyle=OL;RR(-12,-12,BW+24,BH+24,26);ctx.fill();
    ctx.fillStyle='#1f9d5e';RR(0,0,BW,BH,16);ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=LK;RR(14,14,BW-28,BH-28,8);ctx.stroke();
    ctx.lineWidth=LM;ctx.beginPath();ctx.moveTo(14,BH/2);ctx.lineTo(BW-14,BH/2);ctx.stroke();
    ctx.fillStyle=OL;RR(BW/2-9,-26,18,BH+52,9);ctx.fill();ctx.fillStyle='#fff';RR(BW/2-4,-20,8,BH+40,4);ctx.fill();
    ctx.strokeStyle='#ffffff55';ctx.lineWidth=LS;for(let y=-14;y<BH+14;y+=16){ctx.beginPath();ctx.moveTo(BW/2-4,y);ctx.lineTo(BW/2+4,y+8);ctx.stroke()}
    trailDraw('#ffffff');const b=ball;ctx.fillStyle='#00000040';ctx.beginPath();ctx.ellipse(b.x+b.z*.1,b.y+b.z*.1,BR*(1-b.z/700),BR*(1-b.z/700),0,0,7);ctx.fill();
    racket(0);racket(1);
    const br=BR*(1+b.z/230);ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=LM;ctx.beginPath();ctx.arc(b.x,b.y,br,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#1b1b2f66';ctx.lineWidth=LS;ctx.beginPath();ctx.arc(b.x,b.y,br*.6,b.ang,b.ang+1.7);ctx.stroke()};
  const drawHockey=()=>{
    ctx.fillStyle='#00000030';RR(-4,10,BW+8,BH+8,32);ctx.fill();
    ctx.fillStyle=OL;RR(-14,-14,BW+28,BH+28,34);ctx.fill();
    ctx.fillStyle='#eaf7ff';RR(0,0,BW,BH,22);ctx.fill();
    ctx.lineWidth=LK;ctx.strokeStyle='#bcdcf5';for(const gx of [0,BW]){ctx.beginPath();ctx.arc(gx,BH/2,130,gx?Math.PI/2:-Math.PI/2,gx?Math.PI*1.5:Math.PI/2,false);ctx.stroke()}
    ctx.strokeStyle='#ef6b6b';ctx.beginPath();ctx.moveTo(BW/2,8);ctx.lineTo(BW/2,BH-8);ctx.stroke();
    ctx.strokeStyle='#6aa8e8';ctx.beginPath();ctx.arc(BW/2,BH/2,70,0,7);ctx.stroke();
    ctx.lineWidth=LK;ctx.strokeStyle=OL;
    ctx.fillStyle=COL[0][0];RR(-20,GY0,24,GY1-GY0,8);ctx.fill();ctx.stroke();
    ctx.fillStyle=COL[1][0];RR(BW-4,GY0,24,GY1-GY0,8);ctx.fill();ctx.stroke();
    trailDraw('#2b2b46');const u=ball;ctx.fillStyle='#00000030';ctx.beginPath();ctx.arc(u.x+4,u.y+6,PR,0,7);ctx.fill();
    racket(0);racket(1);
    ctx.fillStyle='#2b2b46';ctx.strokeStyle=OL;ctx.lineWidth=LK;ctx.beginPath();ctx.arc(u.x,u.y,PR,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#6c6c92';ctx.lineWidth=LM;ctx.beginPath();ctx.arc(u.x,u.y,PR*.55,0,7);ctx.stroke()};
  const draw=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);setT();ctx.lineJoin='round';ctx.lineCap='round';pong?drawPong():drawHockey()};
  const frame=t=>{S.raf=requestAnimationFrame(frame);lay();if(net&&t-txT>33){txT=t;netSend('tr',[rk[0].x,rk[0].y]);if(auth)netSend('tb',snap())}const dt=Math.min(.05,(t-(last||t))/1000);last=t;acc+=dt;while(acc>=STEP){step(STEP);acc-=STEP}
    if(st==='play'&&(pong||Math.hypot(ball.vx,ball.vy)>90)){trail.push([ball.x,ball.y,ball.z||0]);if(trail.length>16)trail.shift()}else if(trail.length)trail.shift();
    draw()};
  const stop=()=>{cancelAnimationFrame(S.raf);cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null};
  onCleanup(stop);
  show('s-tb');stripDuel(pl);hud();lay();if(auth){newPoint(Math.random()<.5?0:1);tm=1.4;msg('Get ready!')}else st='ready';
  S.raf=requestAnimationFrame(frame);
  await new Promise(r=>fin=r);stop();
  await sleep(300);
  duelResult(done,me,opp,winner,'Won '+sc[winner]+'–'+sc[1-winner],'Lost '+sc[1-winner]+'–'+sc[winner],'');
}

const thPong=()=>TH(`<rect x="36" y="62" width="10" height="26" rx="5" fill="#d9a066" ${sk(4)}/><circle cx="40" cy="40" r="25" fill="#ef4b4b" ${sk(4)}/><circle cx="76" cy="70" r="9" fill="#fff" ${sk(2.5)}/>`);
const thHockey=()=>TH(`<circle cx="40" cy="42" r="26" fill="#3a78f0" ${sk(4)}/><circle cx="40" cy="42" r="12" fill="#9bbcff" ${sk(2.5)}/><circle cx="76" cy="72" r="11" fill="#2b2b46" ${sk(2.5)}/>`);
registerGame({id:'pong',title:'Ping Pong',category:'duel',difficulty:2,players:{min:2,max:2},duration:120,modes:{online:true},
  description:'2 players only! Hold and drag to move your paddle. The direction of your flick aims the ball and its speed sets the distance. First to 5 wins.',
  controls:{icon:'hand',touch:'Hold & drag to move your paddle, flick to hit.'},
  run:pingPong,
  art:['#ffb347',[],()=>bn('pong')]});
registerGame({id:'hockey',title:'Air Hockey',category:'duel',difficulty:2,players:{min:2,max:2},duration:120,modes:{online:true},
  description:'2 players only! Hold and drag your mallet and flick the puck into the other goal. A faster flick sends the puck further. First to 5 goals wins.',
  controls:{icon:'hand',touch:'Hold & drag to move your mallet, flick to shoot.'},
  run:airHockey,
  art:['#8d7df2',[],()=>bn('hockey')]});
