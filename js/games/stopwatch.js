// ---- Stop Watcher (2-8 players): stop your clock exactly on the target time
const SW={cw:192,ch:307,hy:[65.6,69.6,72,72,65.6,65.6],img:sheet('assets/sw_btn.webp'),at:{}};
const swAtlas=col=>{if(SW.at[col])return SW.at[col];const w=SW.img.naturalWidth,h=SW.img.naturalHeight;if(!w)return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(SW.img,0,0);
  const m=/^#?(..)(..)(..)$/.exec(col),cr=parseInt(m[1],16),cg=parseInt(m[2],16),cb=parseInt(m[3],16);
  try{const d=x.getImageData(0,0,w,h),p=d.data;
    for(let i=0;i<p.length;i+=4){if(p[i+3]<8)continue;const r=p[i],g=p[i+1],b=p[i+2],mn=Math.min(r,g,b),mx=Math.max(r,g,b);
      if(mx-mn<30&&mn>180){const k=Math.min(1,(mn-180)/50);p[i]=r*(1-k)+r*cr/255*k;p[i+1]=g*(1-k)+g*cg/255*k;p[i+2]=b*(1-k)+b*cb/255*k}}
    x.putImageData(d,0,0)}
  catch(_){x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.drawImage(SW.img,0,0)}
  return SW.at[col]=c};
async function stopWatcher(done){
  const P=S.players,T=seeded(()=>+(4.5+Math.random()*5).toFixed(2)),SHOW=3000,VIS=1.4,LIM=T+4,n=P.length;
  const mi=Math.max(0,P.findIndex(p=>p.me)),others=P.map((_,i)=>i).filter(i=>i!==mi),lc=Math.floor(others.length/2),L=others.slice(0,lc),Rr=others.slice(lc);
  const grid=$('#swgrid'),msg=t=>$('#swmsg').textContent=t;
  const pod=i=>{const p=P[i],big=i===mi;return `<div class="spod${big?' me':''}" data-i="${i}" style="--pc:${mix(pcol(p),'w',.4)}"><div class="spdisp" id="spd${i}">--.--</div><canvas class="spch" width="${SW.cw}" height="${SW.ch}"></canvas><div class="spname"><b>${big?'You':p.name}</b><i class="spbadge"></i></div></div>`};
  const sc=Math.max(L.length,Rr.length)>2?2:1,rows=Math.ceil(Math.max(L.length,Rr.length,1)/sc);
  grid.style.setProperty('--sc',sc);grid.style.setProperty('--rows',rows);
  grid.innerHTML=`<div class="swcol swl">${L.map(pod).join('')}</div><div class="swc">${pod(mi)}</div><div class="swcol swr">${Rr.map(pod).join('')}</div>`;
  const cvs=P.map((_,i)=>grid.querySelector(`.spod[data-i="${i}"] .spch`));
  const draw=(i,f)=>{const cv=cvs[i],x=cv.getContext('2d'),at=swAtlas(pcol(P[i]));x.clearRect(0,0,cv.width,cv.height);if(!at)return;
    x.drawImage(at,f*SW.cw,0,SW.cw,SW.ch,0,0,SW.cw,SW.ch);};
  const drawAll=f=>P.forEach((_,i)=>draw(i,f));
  {let left=false;onCleanup(()=>{left=true});await Promise.race([whenLoaded(SW.img),new Promise(r=>setTimeout(r,1500))]);if(left)return}
  const R=P.map(p=>({p,t:null})),disp=i=>$('#spd'+i),fmt=v=>v.toFixed(2);
  let start=0,phase='show',allRes=null,over=false;
  const setD=(i,t,hid)=>{const d=disp(i);d.textContent=t;d.classList.toggle('hid',!!hid)};
  const press=i=>{draw(i,1);later(()=>draw(i,2),70);later(()=>draw(i,3),150)};
  // online: a player's own device times them and sends the time; tt is a time received from another device
  const stop=(i,forced,tt)=>{const r=R[i];if(r.t!==null||phase!=='run')return;r.t=tt!==undefined?tt:forced?LIM:(performance.now()-start)/1000;if(tt===undefined)netSend('st',r.t,r.p);
    grid.querySelector(`.spod[data-i="${i}"]`).classList.add('stopped');setD(i,'STOP',false);press(i);if(r.p.me)buzz();
    if(R.every(x=>x.t!==null))allRes&&allRes()};
  grid.onpointerdown=e=>{if(e.target.closest('.spod')?.dataset.i==String(mi)&&e.target.closest('.spch'))stop(mi)};
  S.key=()=>stop(mi);
  onCleanup(()=>{over=true;S.key=null;grid.onpointerdown=null;allRes=null});
  show('s-sw');drawAll(0);
  R.forEach((_,i)=>setD(i,fmt(T),false));msg('Remember the time!');
  await sleep(SHOW);if(over)return;
  phase='run';start=performance.now();msg('Press the button when the clock hits '+fmt(T)+'!');
  // bots: timing spread (seconds) and a habit of pressing early or late, both set by difficulty
  netOn('st',(p,t)=>stop(P.indexOf(p),false,t));
  P.forEach((p,i)=>{if(p.bot&&owned(p)){const sd=lvl(rand(.3,.7),rand(.1,.42),rand(.04,.14)),bias=(Math.random()-.45)*lvl(.6,.2,.08);later(()=>stop(i),Math.max(600,(T+bias+gauss()*sd)*1000))}});
  later(()=>{if(phase==='run')R.forEach((r,i)=>owned(r.p)&&stop(i,true))},LIM*1000);
  later(()=>{if(phase==='run')R.forEach((r,i)=>stop(i,true,LIM))},(LIM+3)*1000);
  const tick=()=>{if(over||phase!=='run')return;S.raf=requestAnimationFrame(tick);const e=(performance.now()-start)/1000;
    R.forEach((r,i)=>{if(r.t===null){if(e<VIS)setD(i,fmt(e),false);else setD(i,'?.??',true)}})};
  tick();
  await new Promise(r=>{allRes=r});if(over)return;
  phase='reveal';cancelAnimationFrame(S.raf);
  const rank=[...R].sort((a,b)=>Math.abs(a.t-T)-Math.abs(b.t-T));
  msg('Target time: '+fmt(T));await sleep(800);if(over)return;
  for(const r of [...rank].reverse()){const i=R.indexOf(r),pos=rank.indexOf(r),el=grid.querySelector(`.spod[data-i="${i}"]`),d=r.t-T;
    setD(i,r.t>=LIM?'—':fmt(r.t),false);
    el.querySelector('.spbadge').textContent=ord(pos+1)+' · '+(r.t>=LIM?'too slow':(d>=0?'+':'−')+Math.abs(d).toFixed(2));
    el.classList.toggle('win',pos===0);el.classList.add('shown');buzz();await sleep(pos===0?700:500);if(over)return}
  const w=rank[0];msg(wn(w.p)+'! '+fmt(w.t)+' vs '+fmt(T));await sleep(3200);if(over)return;
  done(rank.map(r=>({p:r.p,txt:r.t>=LIM?'Too slow':fmt(r.t)+' s ('+(r.t-T>=0?'+':'−')+Math.abs(r.t-T).toFixed(2)+')'})));
}

const thSw=()=>TH(`<rect x="43" y="8" width="14" height="10" rx="3" fill="#ffd23f" ${sk(4)}/><circle cx="50" cy="56" r="34" fill="#fff" ${sk(4)}/><circle cx="50" cy="56" r="26" fill="#9bf0d8" ${sk(2.5)}/><path d="M50 56L50 38M50 56L63 64" fill="none" ${sk(4)}/><circle cx="50" cy="56" r="4" fill="#1b1b2f"/><path d="M76 24L83 17" fill="none" ${sk(4)}/>`);
registerGame({id:'stopw',title:'Stop Watcher',category:'ffa',difficulty:2,players:{min:2,max:8},duration:30,modes:{online:true},
  description:'2–8 players! Memorise the target time on your clock. Then it hides — press your button exactly when you think that time has passed. The closest to the target wins!',
  controls:{icon:'hand',touch:'Tap your button when you think the target time has passed.',keyboard:'Press SPACE when you think the target time has passed.',gamepad:'Press A when you think the target time has passed.'},
  run:stopWatcher,
  art:['#5fd0c8',[],()=>thSw()]});
