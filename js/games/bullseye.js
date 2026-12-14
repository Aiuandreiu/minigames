// ---- Sling Puck (everyone plays): pull back anywhere and release to sling your puck at the target
async function slingPuck(done){
  const P=S.players,BW=600,BH=900,PR=26,TX=300,TY=250,RB=[46,108,172],RV=[10,5,2],LX=300,LY=790,FR=1.1,MAXP=170,KP=5.4;
  const PER=P.length<=3?3:P.length<=5?2:1;
  const cv=$('#slc'),ctx=cv.getContext('2d');
  const pk=[];let cur=null,aim=null,st='idle',restRes=null,dpr=1,k=1,ox=0,oy=0,LK=5,LM=3,LS=2,acc=0,last=0,simT=0,over=false;
  const val=u=>{const d=Math.hypot(u.x-TX,u.y-TY);return d<=RB[0]?RV[0]:d<=RB[1]?RV[1]:d<=RB[2]?RV[2]:0};
  const score=p=>pk.filter(u=>u.p===p&&u.on).reduce((a,u)=>a+val(u),0);
  const msg=t=>$('#slmsg').textContent=t;
  const rows=()=>{P.forEach(p=>stripTag(p,score(p)+' pts'));stripOn(cur)};
  const lay=()=>{const f=fitCanvas(cv,BW,BH);if(f)({dpr,k,ox,oy,LK,LM,LS}=f)};
  const toL=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/k,(e.clientY-r.top-oy)/k]};
  const sim=dt=>{let mv=false;
    for(const u of pk){if(!u.on)continue;const sp=Math.hypot(u.vx,u.vy);if(sp>0){const f=Math.exp(-FR*dt);u.vx*=f;u.vy*=f;if(sp<9)u.vx=u.vy=0;else mv=true}
      u.x+=u.vx*dt;u.y+=u.vy*dt;
      if(u.x<PR){u.x=PR;u.vx=Math.abs(u.vx)*.82}if(u.x>BW-PR){u.x=BW-PR;u.vx=-Math.abs(u.vx)*.82}if(u.y<PR){u.y=PR;u.vy=Math.abs(u.vy)*.82}if(u.y>BH-PR){u.y=BH-PR;u.vy=-Math.abs(u.vy)*.82}}
    for(let i=0;i<pk.length;i++)for(let j=i+1;j<pk.length;j++){const a=pk[i],b=pk[j];if(!a.on||!b.on)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<2*PR&&d>.001){const nx=dx/d,ny=dy/d,ov=2*PR-d;a.x-=nx*ov/2;a.y-=ny*ov/2;b.x+=nx*ov/2;b.y+=ny*ov/2;const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(vn<0){const j2=-(1.9)*vn/2;a.vx-=j2*nx;a.vy-=j2*ny;b.vx+=j2*nx;b.vy+=j2*ny}mv=true}}
    return mv};
  const draw=()=>{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(k*dpr,0,0,k*dpr,ox*dpr,oy*dpr);ctx.lineJoin='round';ctx.lineCap='round';
    const RR=(x,y,w,h,r)=>rrect(ctx,x,y,w,h,r);
    ctx.fillStyle='#e6f5ff';RR(0,0,BW,BH,26);ctx.fill();
    ctx.save();RR(0,0,BW,BH,26);ctx.clip();ctx.strokeStyle='#cfe6f7';ctx.lineWidth=LS;for(let y=60;y<BH;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(BW,y);ctx.stroke()}ctx.restore();
    [[RB[2],'#9bbcff'],[RB[1],'#ffffff'],[RB[0],'#ef4b4b']].forEach(([r,c])=>{ctx.fillStyle=c;ctx.strokeStyle=OL;ctx.lineWidth=LM;ctx.beginPath();ctx.arc(TX,TY,r,0,7);ctx.fill();ctx.stroke()});
    ctx.fillStyle=OL;ctx.font='bold 26px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('10',TX,TY);ctx.fillText('5',TX,TY-(RB[0]+RB[1])/2);ctx.fillText('2',TX,TY-(RB[1]+RB[2])/2);
    ctx.setLineDash([14,12]);ctx.strokeStyle='#6aa8e8';ctx.lineWidth=LM;ctx.beginPath();ctx.moveTo(10,LY+PR+18);ctx.lineTo(BW-10,LY+PR+18);ctx.stroke();ctx.setLineDash([]);
    if(aim&&cur){const l=Math.hypot(aim[0],aim[1]);ctx.strokeStyle=pcol(cur);ctx.lineWidth=LK;ctx.beginPath();ctx.moveTo(LX,LY);ctx.lineTo(LX+aim[0],LY+aim[1]);ctx.stroke();
      const dx=-aim[0]/l,dy=-aim[1]/l,len=l*2.2;ctx.setLineDash([16,12]);ctx.strokeStyle=OL;ctx.lineWidth=LM;ctx.beginPath();ctx.moveTo(LX,LY);ctx.lineTo(LX+dx*len,LY+dy*len);ctx.stroke();ctx.setLineDash([])}
    const puck=(u,x,y)=>drawPuck(ctx,x,y,PR,pcol(u.p),LK,LM);
    for(const u of pk)if(u.on)puck(u,u.x,u.y);
    if(cur&&st==='aim')puck({p:cur},LX,LY)};
  const frame=now=>{S.raf=requestAnimationFrame(frame);lay();const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(st==='sim'){acc+=dt;let mv=false;while(acc>=1/120){mv=sim(1/120);acc-=1/120}simT+=dt;if(!mv||simT>7){for(const u of pk){u.vx=u.vy=0}st='idle';if(restRes){const r=restRes;restRes=null;r()}}}
    draw()};
  const aimHuman=()=>new Promise(res=>{let down=null,pull=[0,0];
    cv.onpointerdown=e=>{down=toL(e);pull=[0,0];aim=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}};
    cv.onpointermove=e=>{if(!down)return;const q=toL(e);let dx=q[0]-down[0],dy=q[1]-down[1];const l=Math.hypot(dx,dy);if(l>MAXP){dx*=MAXP/l;dy*=MAXP/l}pull=[dx,dy];aim=pull};
    cv.onpointerup=cv.onpointercancel=()=>{if(!down)return;const l=Math.hypot(pull[0],pull[1]);down=null;if(l<24){aim=null;return}
      const v=[-pull[0]*KP,-pull[1]*KP];aim=null;cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;res(v)}});
  // bot sling: aims at the bullseye with a spread set by difficulty; a hard bot instead knocks out the best rival puck
  // sitting in the scoring rings when it isn't already winning the middle
  const sig=Object.fromEntries(P.map(p=>[p.id,lvl(rand(.14,.24),rand(.06,.14),rand(.025,.05))]));
  const aimBot=async p=>{await sleep(650);const sg=sig[p.id];let gx=TX,gy=TY,extra=0;
    if(S.diff==='hard'){const dist=u=>Math.hypot(u.x-TX,u.y-TY),riv=pk.filter(u=>u.on&&u.p!==p&&val(u)>=5).sort((a,b)=>dist(a)-dist(b))[0],mine=pk.filter(u=>u.on&&u.p===p).sort((a,b)=>dist(a)-dist(b))[0];
      if(riv&&(!mine||dist(riv)<dist(mine))){gx=riv.x;gy=riv.y;extra=90}}
    const d=(Math.hypot(gx-LX,gy-LY)+extra)*(1+gauss()*sg),a=Math.atan2(gy-LY,gx-LX)+gauss()*sg*.5,sp=Math.min(MAXP*KP,FR*d);return[Math.cos(a)*sp,Math.sin(a)*sp]};
  onCleanup(()=>{over=true;cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;restRes=null});
  show('s-sling');rows();msg('Get ready');lay();S.raf=requestAnimationFrame(frame);
  const order=[];for(let n=0;n<PER;n++)P.forEach(p=>order.push([p,n]));
  for(const[p,n]of order){if(over)return;cur=p;st='aim';rows();
    msg(p.me?`Your puck ${n+1}/${PER}: pull back anywhere and release`:`${p.name} · puck ${n+1}/${PER}`);
    // online: the shooter's device sends the shot; everyone runs the same slide, then the host's resting positions are final
    const v=await netAct('shot',p,()=>p.me?aimHuman():aimBot(p),()=>aimBot(p));if(over||!v)return;buzz();
    const u={p,x:LX,y:LY,vx:v[0],vy:v[1],on:true};pk.push(u);st='sim';simT=0;acc=0;
    await new Promise(r=>{restRes=r});
    if(online()){const ps=await netAct('rest',pById('host'),()=>pk.map(u=>[u.x,u.y]));if(over)return;if(ps)ps.forEach(([x,y],i)=>{if(pk[i])Object.assign(pk[i],{x,y,vx:0,vy:0})})}
    rows();msg(`${p.name}: ${val(u)} points`);await sleep(p.me?700:450)}
  cur=null;st='idle';rows();msg('Final scores!');await sleep(1200);
  const best=p=>Math.min(...pk.filter(u=>u.p===p).map(u=>Math.hypot(u.x-TX,u.y-TY)));
  done([...P].sort((a,b)=>score(b)-score(a)||best(a)-best(b)).map(p=>({p,txt:score(p)+' points'})));
}

const thSling=()=>TH(`<circle cx="60" cy="38" r="28" fill="#9bbcff" ${sk(4)}/><circle cx="60" cy="38" r="17" fill="#fff" ${sk(2.5)}/><circle cx="60" cy="38" r="7" fill="#ef4b4b" ${sk(2.5)}/><circle cx="36" cy="76" r="14" fill="#3a78f0" ${sk(4)}/><circle cx="36" cy="76" r="6" fill="#9bbcff" ${sk(2.5)}/><path d="M44 62L50 54" fill="none" ${sk(2.5)}/>`);
registerGame({id:'sling',title:'Bullseye Slide',category:'ffa',difficulty:2,players:{min:2,max:8},duration:60,modes:{online:true},
  description:'Pull back anywhere on the ice and let go to sling your puck at the target. Closest to the bullseye scores most — and pucks can knock each other away!',
  controls:{icon:'hand',touch:'Pull back anywhere and let go to slide your puck.'},
  run:slingPuck,
  art:['#8ec5ff',[],()=>thSling()]});
