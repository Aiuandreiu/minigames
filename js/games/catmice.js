// ----- Cat & Mice (procedural maps + characters)
const WALK={cw:81,ch:112,d:44,head:[[38.4,26],[40,26],[40,26],[40.2,28.1],[39.1,27],[37.4,26],[41.8,26.1],[40.8,25.9],[42.9,25.1],[40.6,27.9],[41.2,26.1],[43.4,26.9],[40.3,30]],img:sheet('assets/hero_walk.webp')};
function genMap(extra=0){
  const rI=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),N4=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let tr=0;tr<80;tr++){
    const W=rI(18,28)+extra*3,H=rI(14,22)+extra*2,g=Array.from({length:H},()=>Array(W).fill(1)),kind=Math.random()<.5?'rooms':'cave';
    const carve=(x,y)=>{if(x>=1&&y>=1&&x<=W-2&&y<=H-2)g[y][x]=0};
    if(kind==='rooms'){
      const rooms=[],nr=rI(5,8)+extra*2;
      for(let i=0;i<90+extra*80&&rooms.length<nr;i++){const w=rI(4,8),h=rI(4,7),x=rI(1,W-w-1),y=rI(1,H-h-1);
        if(rooms.some(r=>x<r.x+r.w+1&&x+w+1>r.x&&y<r.y+r.h+1&&y+h+1>r.y))continue;rooms.push({x,y,w,h})}
      if(rooms.length<4)continue;
      rooms.forEach(r=>{for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)carve(x,y)});
      const cx=r=>r.x+(r.w>>1),cy=r=>r.y+(r.h>>1),link=(a,b)=>{let x=cx(a),y=cy(a);const tx=cx(b),ty=cy(b);
        while(x!==tx){carve(x,y);carve(x,y+1);x+=Math.sign(tx-x)}
        while(y!==ty){carve(x,y);carve(x+1,y);y+=Math.sign(ty-y)}
        carve(x,y);carve(x+1,y);carve(x,y+1);carve(x+1,y+1)};
      const o=shuffle(rooms);for(let i=0;i<o.length;i++)link(o[i],o[(i+1)%o.length]);
      for(let i=rI(1,3);i>0;i--){const a=rooms[rI(0,rooms.length-1)],b=rooms[rI(0,rooms.length-1)];if(a!==b)link(a,b)}
      rooms.forEach(r=>{if(r.w>=5&&r.h>=5&&Math.random()<.65){for(let i=rI(1,3);i>0;i--){g[rI(r.y+2,r.y+r.h-3)][rI(r.x+2,r.x+r.w-3)]=1}}});
    }else{
      const w2=W>>1,h2=H>>1,bd=(x,y)=>x===0||y===0||x===w2-1||y===h2-1;
      let a=Array.from({length:h2},(_,y)=>Array.from({length:w2},(_,x)=>bd(x,y)||Math.random()<.45?1:0));
      for(let it=0;it<4;it++)a=a.map((row,y)=>row.map((v,x)=>{if(bd(x,y))return 1;let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)n+=a[y+dy][x+dx];return n>=5?1:0}));
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)g[y][x]=(y>>1)<h2&&(x>>1)<w2?a[y>>1][x>>1]:1;
    }
    // keep only the largest connected floor region
    const seen=new Int16Array(W*H).fill(-1);let best=[],id=0;
    for(let i=0;i<W*H;i++){if(g[(i/W)|0][i%W]||seen[i]>=0)continue;const comp=[i];seen[i]=id;
      for(let j=0;j<comp.length;j++){const c=comp[j],cx=c%W,cy=(c/W)|0;for(const[dx,dy]of N4){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H||g[ny][nx]||seen[ny*W+nx]>=0)continue;seen[ny*W+nx]=id;comp.push(ny*W+nx)}}
      if(comp.length>best.length)best=comp;id++}
    const keep=new Set(best);for(let i=0;i<W*H;i++)if(!g[(i/W)|0][i%W]&&!keep.has(i))g[(i/W)|0][i%W]=1;
    let x0=W,x1=0,y0=H,y1=0;for(const c of best){const cx=c%W,cy=(c/W)|0;x0=Math.min(x0,cx);x1=Math.max(x1,cx);y0=Math.min(y0,cy);y1=Math.max(y1,cy)}
    if(best.length/(W*H)<.3||best.length<120||x1-x0<9||y1-y0<7)continue;
    return{g,W,H,kind};
  }
  const W=22,H=16,g=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===W-1||y===H-1||((x%6===3)&&(y%5===2))?1:0));
  return{g,W,H,kind:'box'};
}
function catMice(done){
  const P=S.players,me=meP();
  // bot difficulty. cat: speed, how far ahead it leads a fleeing mouse, sight range, how often it re-plans its route.
  // mice: chance of a panicked bad move, how often they re-think, how much they avoid dead ends
  const AI=lvl({cs:.78,lead:0,sight:3,cre:.35,panic:.25,mre:.6,dead:0},{cs:.93,lead:.22,sight:5,cre:.14,panic:.08,mre:.3,dead:6},{cs:1,lead:.4,sight:8,cre:.08,panic:.02,mre:.18,dead:12});
  // online: the cat, the map and the spawns come from the round's shared seed, so every device builds the same world
  const real=Math.random;if(online()&&N.rng)Math.random=N.rng;
  const cat=P[Math.random()*P.length|0],mice=P.filter(q=>q!==cat),sat=[];
  const T=40,M=24,TL=15,need=mice.length,SX=1.5;
  const MP=genMap(Math.max(0,P.length-4)),W=MP.W,H=MP.H,g=MP.g,AW=W*T,AH=H*T,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const solid=(tx,ty)=>tx<0||ty<0||tx>=W||ty>=H||g[ty][tx]===1;
  const N4=[[1,0],[-1,0],[0,1],[0,-1]],N8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const ok8=(cx,cy,dx,dy)=>!solid(cx+dx,cy+dy)&&(!dx||!dy||(!solid(cx+dx,cy)&&!solid(cx,cy+dy)));
  const tileOf=e=>cl(Math.floor(e.y/T),0,H-1)*W+cl(Math.floor(e.x/T),0,W-1);
  const bfs=(srcs,lim)=>{const d=new Int16Array(W*H).fill(-1),par=new Int16Array(W*H).fill(-1),q=[];for(const s0 of srcs){d[s0]=0;q.push(s0)}
    for(let i=0;i<q.length;i++){const c=q[i],cx=c%W,cy=(c/W)|0;if(lim&&d[c]>=lim)continue;
      for(const[dx,dy]of N4){const nx=cx+dx,ny=cy+dy;if(solid(nx,ny))continue;const n=ny*W+nx;if(d[n]>=0)continue;d[n]=d[c]+1;par[n]=c;q.push(n)}}
    return{d,par,q}};
  const floor=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!g[y][x])floor.push(y*W+x);
  const open=new Uint8Array(W*H);for(const t of floor){let n=0;for(const[dx,dy]of N8)if(!solid((t%W)+dx,((t/W)|0)+dy))n++;open[t]=n}
  const ctr=t=>[(t%W)*T+T/2,((t/W)|0)*T+T/2];
  // ---- spawns
  const ct0=floor[Math.random()*floor.length|0],f0=bfs([ct0]);let mx=0;for(const t of f0.q)mx=Math.max(mx,f0.d[t]);
  const cand=shuffle(f0.q.filter(t=>f0.d[t]>=Math.max(7,mx*.4)&&open[t]>=7)).slice(0,50+mice.length*12).map(t=>{const f=bfs([t]);let n=0;for(const x of f.q)if(f.d[x]*1.15<f0.d[x])n++;return[t,n]}).sort((a,b)=>b[1]-a[1]);
  const NM=mice.length,sp3=[];
  for(const[t]of cand){if(sp3.length>=NM)break;const[a,b]=ctr(t);if(sp3.every(u=>{const[c,d]=ctr(u);return Math.hypot(a-c,b-d)>T*(NM>4?3:5)}))sp3.push(t)}
  for(const t of shuffle(f0.q.filter(t=>f0.d[t]>=5))){if(sp3.length>=NM)break;if(!sp3.includes(t))sp3.push(t)}
  const E=[{p:cat,cat:1,x:ctr(ct0)[0],y:ctr(ct0)[1],r:19,sp:215,vx:0,vy:0,wd:0,row:0,fl:false,mv:false},
    ...mice.map((q,i)=>({p:q,x:ctr(sp3[i])[0],y:ctr(sp3[i])[1],r:14,sp:228,vx:0,vy:0,wd:0,row:0,fl:false,mv:false,caught:false,tc:0,aiT:Math.random()*.3,path:[],pk:0}))];
  Math.random=real;
  // online: each device moves the characters it plays (you; the host also moves the bots) and sends them ~20 times a
  // second. The host decides catches and when the round ends.
  const judge=!online()||isHost();let txT=0;
  const catchM=(m,tc)=>{if(m.caught)return;m.caught=true;m.tc=tc;caught++;flash.push([m.x,m.y,0]);buzz();info();stripTag(m.p,'Caught','no');stripOut(m.p);if(m===mine)$('#cathint').textContent='You were caught! Watching the cat…'};
  if(online()){
    netOn('cp',(q,d)=>d.forEach(([i,x,y,vx,vy])=>{const e=E[i];if(!e||owned(e.p))return;const mv=Math.hypot(x-e.x,y-e.y);e.wd+=mv;e.x=x;e.y=y;e.vx=vx;e.vy=vy;e.mv=Math.hypot(vx,vy)>20}));
    netOn('cc',(q,d)=>{if(!judge){const m=E[d.i];if(m)catchM(m,d.tc)}});
    netOn('ce',()=>{if(!judge){st='end';finish()}})}
  const CT=E[0],MI=E.slice(1),mine=E.find(e=>e.p===me),foc=()=>mine&&!mine.caught?mine:CT;
  const cv=$('#catc'),ctx=cv.getContext('2d'),wrap=$('#catbox');
  let st='ready',tm=1.6,t=0,caught=0,held=false,hp=[0,0],last=0,acc=0,over=false,flash=[],dpr=1,s=1,camx=0,camy=0,cw=1,ch=1,rp=16,sMap=0,camInit=false,LMw=3,LKw=5;
  const msg=m=>$('#catmsg').textContent=m;
  $('#cathint').textContent=cat===me?`Press & hold to chase — catch ALL ${mice.length} mice before time runs out!`:'Press & hold to run — survive until the timer runs out!';
  const info=()=>{$('#catinfo').textContent=(cat===me?'You are the CAT':'You are a MOUSE')+` · caught ${caught}/${need}`;$('#cattime').textContent=Math.max(0,Math.ceil(TL-t))};
  const roles=()=>{stripTag(cat,'Cat','');mice.forEach(q=>stripTag(q,'Mouse'))};
  // ---- static map picture
  let mapImg=null;
  const buildMap=()=>{sMap=s;mapImg=document.createElement('canvas');mapImg.width=AW*SX;mapImg.height=AH*SX;
  {const x=mapImg.getContext('2d');x.scale(SX,SX);x.lineJoin='round';
    for(const tt of floor){const tx=tt%W,ty=(tt/W)|0;x.fillStyle=(tx+ty)%2?'#d9eefb':'#e8f6ff';x.fillRect(tx*T,ty*T,T,T)}
    for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){if(!g[ty][tx])continue;let near=false;for(const[dx,dy]of N8)if(!solid(tx+dx,ty+dy)){near=true;break}if(!near)continue;
      const fb=!solid(tx,ty+1),X=tx*T,Y=ty*T;x.fillStyle='#8a5a2b';x.strokeStyle=OL;x.lineWidth=.3*rp/s;
      x.beginPath();x.rect(X+1.5,Y+1.5,T-3,T-3);x.fill();x.stroke();
      x.fillStyle='#c58a52';x.fillRect(X+4,Y+4,T-8,fb?T-17:T-8);x.fillStyle='#d9a066';x.fillRect(X+7,Y+7,T-14,fb?T-23:T-14)}}};
  // ---- input
  // the field box is always 16:10 and always shows the same 16 x 10 tiles, on every device and screen size
  const lay=()=>{
    const r=cv.getBoundingClientRect();if(!r.width)return;dpr=Math.min(2,devicePixelRatio||1);cw=r.width;ch=r.height;const w=Math.round(cw*dpr),h=Math.round(ch*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    s=cw/(16*T);rp=remPx();if(!sMap||Math.abs(s-sMap)/sMap>.12)buildMap()};
  const camTo=(dt,snap)=>{const f=foc(),vw=cw/s,vh=ch/s,tx=vw>=AW+2*M?-(vw-AW)/2:cl(f.x-vw/2,-M,AW+M-vw),ty=vh>=AH+2*M?-(vh-AH)/2:cl(f.y-vh/2,-M,AH+M-vh);
    if(snap){camx=tx;camy=ty}else{const k=Math.min(1,dt*9);camx+=(tx-camx)*k;camy+=(ty-camy)*k}};
  const toW=()=>[hp[0]/s+camx,hp[1]/s+camy];
  const pp=e=>{const r=cv.getBoundingClientRect();hp=[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{held=true;pp(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}};
  cv.onpointermove=e=>{if(held)pp(e)};cv.onpointerup=cv.onpointercancel=()=>{held=false};
  // ---- movement
  const collide=e=>{for(let it=0;it<2;it++){const tx=Math.floor(e.x/T),ty=Math.floor(e.y/T);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=tx+dx,Y=ty+dy;if(!solid(X,Y))continue;
      const cx=cl(e.x,X*T,X*T+T),cy=cl(e.y,Y*T,Y*T+T),ddx=e.x-cx,ddy=e.y-cy,d=Math.hypot(ddx,ddy);
      if(d<e.r){if(d>.001){e.x=cx+ddx/d*e.r;e.y=cy+ddy/d*e.r}else e.y-=e.r}}}};
  const moveE=(e,tx,ty,dt,sp)=>{const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),x0=e.x,y0=e.y;
    if(d>3){const m=Math.min(d,sp*dt);e.x+=dx/d*m;e.y+=dy/d*m}collide(e);
    const mv=Math.hypot(e.x-x0,e.y-y0);e.mv=mv>sp*dt*.25;if(e.mv){e.vx=(e.x-x0)/dt;e.vy=(e.y-y0)/dt;e.wd+=mv}else{e.vx=e.vy=0}};
  const los=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/10);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(solid(Math.floor(x/T),Math.floor(y/T)))return false}return true};
  // ---- bots
  let cd=null,cdT=0,cf=null,cfT=0;
  const stepCat=dt=>{
    if(cat===me){if(held){const[a,b]=toW();moveE(CT,a,b,dt,CT.sp)}else{CT.vx=CT.vy=0;CT.mv=false}return}
    if(!owned(cat))return;
    cdT-=dt;if(cdT<=0){cdT=AI.cre;const live=MI.filter(m=>!m.caught);cd=live.length?bfs(live.map(tileOf)).d:null}
    const live=MI.filter(m=>!m.caught);if(!live.length||!cd)return;
    let nm=live[0],nd=1e9;for(const m of live){const d=Math.hypot(m.x-CT.x,m.y-CT.y);if(d<nd){nd=d;nm=m}}
    let tx,ty;
    if(nd<T*AI.sight&&los(CT.x,CT.y,nm.x,nm.y)){tx=nm.x+nm.vx*AI.lead;ty=nm.y+nm.vy*AI.lead}
    else{const c=tileOf(CT),cx=c%W,cy=(c/W)|0;let bt=c,bv=cd[c]<0?1e9:cd[c];
      for(const[dx,dy]of N8)if(ok8(cx,cy,dx,dy)){const n=(cy+dy)*W+cx+dx,v=cd[n];if(v>=0&&v<bv){bv=v;bt=n}}[tx,ty]=ctr(bt)}
    moveE(CT,tx,ty,dt,CT.sp*AI.cs)};
  const stepMouse=(m,dt)=>{
    if(m.caught)return;
    if(m.p===me&&cat!==me){if(held){const[a,b]=toW();moveE(m,a,b,dt,m.sp)}else{m.vx=m.vy=0;m.mv=false}return}
    if(!owned(m.p))return;
    cfT-=dt;if(cfT<=0){cfT=.2;cf=bfs([tileOf(CT)])}
    m.aiT-=dt;
    if(m.aiT<=0){m.aiT=AI.mre+Math.random()*.2;const src=tileOf(m),mf=bfs([src],20);let best=src,bs=-1e9;const panic=Math.random()<AI.panic;
      for(const tt of mf.q){const dm=mf.d[tt],dc=cf.d[tt];if(dc<0)continue;let sc=dc-dm*.3;if(dm*1.1+1.5>=dc)sc-=30+(dm*1.1+1.5-dc)*2;if(open[tt]<=3)sc-=AI.dead;for(const o of MI){if(o===m||o.caught||o.goalT===undefined)continue;const gd=Math.hypot((tt%W)-(o.goalT%W),((tt/W)|0)-((o.goalT/W)|0));if(gd<6)sc-=(6-gd)*4}sc+=Math.random()*(panic?40:2);if(sc>bs){bs=sc;best=tt}}
      m.goalT=best;const path=[];let u=best;while(u!==src&&u!==-1){path.push(u);u=mf.par[u]}path.reverse();m.path=path;m.pk=0}
    if(m.pk<m.path.length){const[a,b]=ctr(m.path[m.pk]);if(Math.hypot(a-m.x,b-m.y)<10)m.pk++}
    if(m.pk<m.path.length){const[a,b]=ctr(m.path[m.pk]);moveE(m,a,b,dt,m.sp)}else{m.vx=m.vy=0;m.mv=false}};
  const finish=()=>{if(over)return;over=true;cancelAnimationFrame(S.raf);cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;
    const cw2=caught>=need;msg(cw2?(cat===me?'You win!':cat.name+' wins!'):'The mice escape!');
    const mrows=[...MI].sort((a,b)=>(b.caught?b.tc:TL+1)-(a.caught?a.tc:TL+1)).map(m=>({p:m.p,txt:m.caught?'Caught after '+m.tc.toFixed(0)+'s':'Escaped!'}));
    const crow={p:cat,txt:cw2?'Caught all '+caught+' mice!':'Only caught '+caught};
    later(()=>done([...(cw2?[crow,...mrows]:[...mrows,crow]),...sat.map(q=>({p:q,txt:'Sat out'}))]),1800)};
  const step=dt=>{
    if(st==='ready'){tm-=dt;if(tm<=0){st='play';msg('')}for(const m of MI)stepMouse(m,dt);return}
    if(st!=='play')return;t+=dt;stepCat(dt);for(const m of MI)stepMouse(m,dt);
    if(judge)for(const m of MI){if(m.caught)continue;if(Math.hypot(m.x-CT.x,m.y-CT.y)<CT.r+m.r-3){catchM(m,t);netSend('cc',{i:E.indexOf(m),tc:t})}}
    info();if(judge?caught>=need||t>=TL:t>=TL+6){if(judge)netSend('ce',1);st='end';finish()}};
  // ---- drawing
  const drawChar=e=>{
    const col=pcol(e.p),at=tintSheet(WALK.img,col),sc=(e.cat?96:70)/WALK.ch;
    if(e.mv){if(Math.abs(e.vx)>=Math.abs(e.vy)*.8){e.row=0;e.fl=e.vx>0}else e.row=e.vy<0?1:0}
    const f=Math.floor(e.wd/(T*.5))%6,idx=e.mv?e.row*6+f:12,px=e.x,py=e.y+e.r*.75,hd=WALK.head[idx],rd=WALK.d/2*sc;
    ctx.globalAlpha=e.caught?.35:1;
    ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.55,e.r*1.05,e.r*.5,0,0,7);ctx.fill();
    if(e===mine&&!e.caught){ctx.strokeStyle='#ffd23f';ctx.lineWidth=LMw;ctx.setLineDash([8,6]);ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.55,e.r*1.5,e.r*.8,0,0,7);ctx.stroke();ctx.setLineDash([])}
    ctx.save();ctx.translate(px,py);if(e.fl&&idx<6)ctx.scale(-1,1);
    const hx=(hd[0]-WALK.cw/2)*sc,hy=(hd[1]-WALK.ch)*sc;ctx.lineWidth=LMw;ctx.strokeStyle=OL;
    if(e.cat){ctx.fillStyle=col;for(const sg of[-1,1]){ctx.beginPath();ctx.moveTo(hx+sg*rd*.95,hy-rd*.35);ctx.lineTo(hx+sg*rd*.75,hy-rd*1.35);ctx.lineTo(hx+sg*rd*.15,hy-rd*.9);ctx.closePath();ctx.fill();ctx.stroke()}}
    else{ctx.fillStyle='#c9d1de';for(const sg of[-1,1]){ctx.beginPath();ctx.arc(hx+sg*rd*.85,hy-rd*.72,rd*.4,0,7);ctx.fill();ctx.stroke()}
      ctx.beginPath();ctx.moveTo(WALK.cw*sc*.18,-WALK.ch*sc*.12);ctx.quadraticCurveTo(WALK.cw*sc*.55,-WALK.ch*sc*.05,WALK.cw*sc*.62,-WALK.ch*sc*.3);ctx.strokeStyle=OL;ctx.lineWidth=LMw;ctx.stroke()}
    ctx.drawImage(at,(idx%6)*WALK.cw,Math.floor(idx/6)*WALK.ch,WALK.cw,WALK.ch,-WALK.cw*sc/2,-WALK.ch*sc,WALK.cw*sc,WALK.ch*sc);
    ctx.restore();
    
    ctx.globalAlpha=1};
  const arrows=()=>{ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';const ins=Math.max(18,rp*1.4),cx=cw/2,cy=ch/2;
    for(const e of E){if(e.caught)continue;const sx=(e.x-camx)*s,sy=(e.y-camy)*s;if(sx>=0&&sx<=cw&&sy>=0&&sy<=ch)continue;
      const dx=sx-cx,dy=sy-cy,kk=Math.min((cx-ins)/Math.abs(dx||1e-6),(cy-ins)/Math.abs(dy||1e-6)),ax=cx+dx*kk,ay=cy+dy*kk,an=Math.atan2(dy,dx),L=rp*1.1*(e.cat?1.3:1);
      ctx.save();ctx.translate(ax,ay);ctx.rotate(an);ctx.beginPath();ctx.moveTo(L,0);ctx.lineTo(-L*.55,-L*.8);ctx.lineTo(-L*.2,0);ctx.lineTo(-L*.55,L*.8);ctx.closePath();
      ctx.fillStyle=pcol(e.p);ctx.strokeStyle=OL;ctx.lineWidth=.18*rp;ctx.fill();ctx.stroke();ctx.restore()}};
  const draw=()=>{LMw=.18*rp/s;LKw=.3*rp/s;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(s*dpr,0,0,s*dpr,-camx*s*dpr,-camy*s*dpr);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.drawImage(mapImg,0,0,AW,AH);
    for(const e of [...E].sort((a,b)=>a.y-b.y))drawChar(e);
    for(const f of flash){f[2]+=.05;ctx.globalAlpha=Math.max(0,1-f[2]*2);ctx.strokeStyle='#fff';ctx.lineWidth=LKw;ctx.beginPath();ctx.arc(f[0],f[1],20+f[2]*120,0,7);ctx.stroke();ctx.globalAlpha=1}
    flash=flash.filter(f=>f[2]<.5);arrows()};
  const frame=now=>{S.raf=requestAnimationFrame(frame);lay();
    if(online()&&now-txT>50){txT=now;const d=E.map((e,i)=>owned(e.p)?[i,e.x,e.y,e.vx,e.vy]:null).filter(Boolean);if(d.length)netSend('cp',d)}const dt=Math.min(.05,(now-(last||now))/1000);last=now;camTo(dt,!camInit);camInit=true;acc+=dt*(S.simx||1);while(acc>=1/120){step(1/120);acc-=1/120}draw()};

  onCleanup(()=>{cancelAnimationFrame(S.raf);cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;gone=true});
  show('s-cat');roles();info();msg('Run!');
  function go(){lay();S.raf=requestAnimationFrame(frame)}
  let gone=false;whenLoaded(WALK.img).then(()=>{if(!gone)go()});
}

const thCat=()=>TH(`<path d="M20 46L24 16L46 30Z" fill="#ff9a3d" ${sk(4)}/><path d="M80 46L76 16L54 30Z" fill="#ff9a3d" ${sk(4)}/><circle cx="50" cy="54" r="30" fill="#ff9a3d" ${sk(4)}/><circle cx="40" cy="52" r="4" fill="${OL}"/><circle cx="60" cy="52" r="4" fill="${OL}"/><circle cx="82" cy="82" r="10" fill="#cfd6e6" ${sk(2.5)}/>`);
registerGame({id:'cat',title:'Cat & Mice',category:'1v3',difficulty:2,players:{min:2,max:8},duration:25,modes:{online:true},
  description:'One cat hunts all the other players. The cat must catch EVERY mouse within 15 seconds — if the timer runs out the mice escape! More players means a bigger map.',
  controls:{icon:'hand',touch:'Press & hold to run toward your finger.'},
  run:catMice,
  art:['#a8d86a',[],()=>bn('cat')]});
