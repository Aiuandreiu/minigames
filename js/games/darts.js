const NUM=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function dartScore(x,y){
  const dx=x-.5,dy=y-.5,r=Math.hypot(dx,dy),ang=(Math.atan2(dx,-dy)*180/Math.PI+360)%360,n=NUM[Math.floor(((ang+9)%360)/18)];
  if(r<.025)return{pts:50,label:'Bullseye'};if(r<.06)return{pts:25,label:'Outer bull'};
  if(r>.40)return{pts:0,label:'Missed'};
  if(r>.37)return{pts:n*2,label:'Double '+n};
  if(r>.22&&r<.25)return{pts:n*3,label:'Triple '+n};
  return{pts:n,label:''+n};
}
function dartBoardSVG(cls){
  const P=(r,a)=>[50+r*Math.sin(a*Math.PI/180),50-r*Math.cos(a*Math.PI/180)].map(v=>v.toFixed(2)),
    seg=(r0,r1,a0,a1)=>{const A=P(r1,a0),B=P(r1,a1),C=P(r0,a1),D=P(r0,a0);return `M${A}A${r1} ${r1} 0 0 1 ${B}L${C}A${r0} ${r0} 0 0 0 ${D}Z`};
  let h=`<svg ${cls?`class="${cls}" `:''}viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="${OL}"/>`;
  for(let k=0;k<20;k++){const a0=-9+18*k,a1=a0+18,d=k%2===0,sc=d?'#34344a':'#fff1c9',rc=d?'#ef4b4b':'#2fb35e',st=`stroke="${OL}" stroke-width=".5"`;
    h+=`<path d="${seg(6,37,a0,a1)}" fill="${sc}" ${st}/><path d="${seg(22,25,a0,a1)}" fill="${rc}" ${st}/><path d="${seg(37,40,a0,a1)}" fill="${rc}" ${st}/>`;
    if(!cls||cls!=='th'){const t=P(44.4,18*k);h+=`<text x="${t[0]}" y="${t[1]}" fill="#fff" font-size="5.2" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif">${NUM[k]}</text>`}}
  h+=`<circle cx="50" cy="50" r="6" fill="#2fb35e" stroke="${OL}" stroke-width=".6"/><circle cx="50" cy="50" r="2.5" fill="#ef4b4b" stroke="${OL}" stroke-width=".5"/><circle cx="50" cy="50" r="49" fill="none" stroke="${OL}" stroke-width="1.6"/></svg>`;
  return h}
function aimHuman(){
  return new Promise(res=>{
    let phase=0,t0=performance.now(),last=t0,x=.5,cur=.5;const per=[1800,1500];
    const d=$('#aimdot');d.style.display='block';
    $('#dhint').textContent='Click / SPACE to lock the sideways position';
    const tri=u=>{u=u%1;return u<.5?u*2:2-u*2};
    const upd=t=>{const f=.12+(.5-.5*Math.cos(Math.PI*tri((t-t0)/per[phase])))*.76;cur=f;
      if(!phase){d.style.left=f*100+'%';d.style.top='50%'}else{d.style.left=x*100+'%';d.style.top=f*100+'%'}
      S.raf=requestAnimationFrame(upd)};
    const lock=()=>{const n=performance.now();if(n-last<220)return;last=n;buzz();
      if(!phase){x=cur;phase=1;t0=n-per[1]*.25;$('#dhint').textContent='Now lock the up/down position'}
      else{cancelAnimationFrame(S.raf);S.key=null;$('#s-darts').onpointerdown=null;d.style.display='none';$('#dhint').textContent='';res({x,y:cur})}};
    S.key=lock;$('#s-darts').onpointerdown=lock;onCleanup(()=>{$('#s-darts').onpointerdown=null;d.style.display='none'});S.raf=requestAnimationFrame(upd);
  });
}
// bot aim: a normal spread around the bull; difficulty sets how tight the spread is
async function aimBot(p){await sleep(600);const s=p.sig[S.diff];return{x:.5+gauss()*s,y:.5+gauss()*s}}
async function darts(done){
  const P=S.players,tot=Object.fromEntries(P.map(p=>[p.id,0])),b=$('#dboard');
  b.querySelectorAll('.dd').forEach(e=>e.remove());
  P.forEach(p=>{const u=Math.random();p.sig={easy:.10+u*.07,normal:.05+u*.06,hard:.022+u*.02}});
  const rows=()=>P.forEach(p=>stripTag(p,tot[p.id]+' pts'));
  if(!$('#dboard>svg'))$('#dboard').insertAdjacentHTML('afterbegin',dartBoardSVG());
  show('s-darts');rows();$('#dmsg').textContent='';
  for(let k=0;k<3;k++){
    for(let i=0;i<P.length;i++){const p=P[i];
      {
      stripOn(p);$('#dmsg').textContent=`${p.me?'Your':p.name+'’s'} dart ${k+1} of 3`;
      const a=await netAct('aim',p,()=>p.me?aimHuman():aimBot(p),()=>aimBot(p));
      const r=dartScore(a.x,a.y);tot[p.id]+=r.pts;
      b.insertAdjacentHTML('beforeend',`<i class="dd" style="left:${a.x*100}%;top:${a.y*100}%;--c:${pcol(p)}"></i>`);
      $('#dmsg').textContent=`${p.name}: ${r.label}${r.pts&&r.label!==''+r.pts?' · '+r.pts:''}`;rows();
      await sleep(p.me?900:600);
    }}}
  stripOn();await sleep(500);
  done([...P].sort((a,b)=>tot[b.id]-tot[a.id]).map(p=>({p,txt:tot[p.id]+' points'})));
}

const thDarts=()=>TH(`<circle cx="46" cy="54" r="34" fill="#fff4d6" ${sk(4)}/><circle cx="46" cy="54" r="21" fill="#ef4b4b" ${sk(2.5)}/><circle cx="46" cy="54" r="8" fill="#3ebd6a" ${sk(2.5)}/><path d="M48 52L80 20" fill="none" ${sk(4)}/><path d="M74 10L90 10L90 26Z" fill="#ffd23f" ${sk(2.5)}/>`);
registerGame({id:'darts',title:'Party Darts',category:'ffa',difficulty:2,players:{min:2,max:8},duration:45,modes:{online:true},
  description:'Lock the moving dot sideways, then up/down to aim. Three darts each — highest score wins!',
  controls:{icon:'crosshair',touch:'Tap to lock the sweeping dot: first sideways, then up and down.',keyboard:'Press SPACE to lock the sweeping dot: first sideways, then up and down.',gamepad:'Press A to lock the sweeping dot: first sideways, then up and down.'},
  run:darts,
  art:['#2f7fbf',[],()=>bn('darts')]});
