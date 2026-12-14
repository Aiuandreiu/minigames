// ---- Backgammon (2 players)
async function backgammon(done){
  const{me,opp,pl}=duelPair(),col=[pcol(me),pcol(opp)];
  const board=$('#bgboard'),btn=$('#bgroll'),offb=$('#bgoff'),diceEl=$('#bgdice'),msg=t=>$('#bgmsg').textContent=t;
  const own=(p,v)=>p===0?v>0:v<0;
  let st={pts:Array(24).fill(0),bar:[0,0],off:[0,0]};
  st.pts[0]=2;st.pts[11]=5;st.pts[16]=3;st.pts[18]=5;st.pts[23]=-2;st.pts[12]=-5;st.pts[7]=-3;st.pts[5]=-5;
  const blk=(s,p,to)=>p===0?s.pts[to]<=-2:s.pts[to]>=2;
  const allHome=(s,p)=>{if(s.bar[p])return false;for(let i=0;i<24;i++)if(own(p,s.pts[i])&&(p===0?i<18:i>5))return false;return true};
  const gen=(s,p,d)=>{const r=[];
    if(s.bar[p]>0){const to=p===0?d-1:24-d;if(!blk(s,p,to))r.push([-1,to,d]);return r}
    const home=allHome(s,p);
    for(let i=0;i<24;i++){if(!own(p,s.pts[i]))continue;const to=i+(p?-d:d);
      if(to>=0&&to<=23){if(!blk(s,p,to))r.push([i,to,d])}
      else if(home){const dist=p?i+1:24-i;if(dist===d)r.push([i,99,d]);else if(d>dist){let far=true;for(let j=0;j<24;j++)if(own(p,s.pts[j])&&(p?j+1:24-j)>dist){far=false;break}if(far)r.push([i,99,d])}}}
    return r};
  const apply=(s,p,m)=>{const n={pts:s.pts.slice(),bar:s.bar.slice(),off:s.off.slice()},f=m[0],t=m[1];
    if(f<0)n.bar[p]--;else n.pts[f]+=p?1:-1;
    if(t===99)n.off[p]++;else{if(n.pts[t]===(p?1:-1)){n.pts[t]=0;n.bar[1-p]++}n.pts[t]+=p?-1:1}
    return n};
  const keyS=s=>s.pts.join(',')+'|'+s.bar+'|'+s.off;
  let memo=new Map();
  const maxLen=(s,p,left)=>{if(!left.length)return 0;const kk=keyS(s)+'|'+p+'|'+[...left].sort().join('');if(memo.has(kk))return memo.get(kk);let b=0;
    for(let i=0;i<left.length;i++){const d=left[i];if(i&&left.indexOf(d)<i)continue;const rest=left.filter((_,j)=>j!==i);for(const m of gen(s,p,d)){const v=1+maxLen(apply(s,p,m),p,rest);if(v>b)b=v}}
    memo.set(kk,b);return b};
  const optsFor=(s,p,left)=>{const L=maxLen(s,p,left);if(!L)return[];const o=new Map();
    for(let i=0;i<left.length;i++){const d=left[i];if(i&&left.indexOf(d)<i)continue;const rest=left.filter((_,j)=>j!==i);
      for(const m of gen(s,p,d))if(1+maxLen(apply(s,p,m),p,rest)===L){const kk=m[0]+'>'+m[1],ex=o.get(kk);if(!ex||m[2]<ex[2])o.set(kk,m)}}
    let list=[...o.values()];
    if(L===1&&left.length===2&&left[0]!==left[1]){const mx=Math.max(...left),big=list.filter(m=>m[2]===mx);if(big.length)list=big}
    return list};
  const pip=(s,p)=>{let t=s.bar[p]*25;for(let i=0;i<24;i++)if(own(p,s.pts[i]))t+=Math.abs(s.pts[i])*(p?i+1:24-i);return t};
  const evalS=(s,p)=>{const o=1-p;let v=pip(s,o)-pip(s,p)+s.off[p]*14-s.off[o]*14+s.bar[o]*18-s.bar[p]*20;
    for(let i=0;i<24;i++){const c=Math.abs(s.pts[i]);if(!c||!own(p,s.pts[i]))continue;
      if(c>=2)v+=2.2;else{let risk=s.bar[o]>0;for(let j=0;j<24&&!risk;j++)if(own(o,s.pts[j])&&(o===0?i-j:j-i)>0&&(o===0?i-j:j-i)<=12)risk=true;v-=risk?6:1}}
    // hard bots also value blocking walls (primes) of consecutive made points
    if(S.diff==='hard'){let run=0;for(let i=0;i<24;i++){if(own(p,s.pts[i])&&Math.abs(s.pts[i])>=2){run++;if(run>=2)v+=run*1.5}else run=0}}
    return v};
  const botBest=(s,p,dice)=>{let bestLen=-1,cands=new Map();const seen=new Set();
    const rec=(x,left,path)=>{const kk=keyS(x)+'|'+[...left].sort().join('');if(seen.has(kk))return;seen.add(kk);let any=false;
      for(let i=0;i<left.length;i++){const d=left[i];if(i&&left.indexOf(d)<i)continue;for(const m of gen(x,p,d)){any=true;rec(apply(x,p,m),left.filter((_,j)=>j!==i),[...path,m])}}
      if(!any){if(path.length>bestLen){bestLen=path.length;cands=new Map()}if(path.length===bestLen){const ks=keyS(x);if(!cands.has(ks))cands.set(ks,{s:x,path})}}};
    rec(s,dice,[]);let list=[...cands.values()];
    if(bestLen===1&&dice[0]!==dice[1]){const mx=Math.max(...dice),big=list.filter(c=>c.path[0][2]===mx);if(big.length)list=big}
    // difficulty: easy often picks any legal play and judges the rest roughly, hard judges every play exactly
    if(S.diff==='easy'&&Math.random()<.5)return list[Math.random()*list.length|0];
    let b=null,bs=-1e9;for(const c of list){const v=evalS(c.s,p)+Math.random()*lvl(30,2,0);if(v>bs){bs=v;b=c}}return b};
  // ---- drawing
  const ui={hl:[],sel:null,dst:[]};let dv=[],left=[];
  const cx0=c=>c<6?6+c*10:74+(c-6)*10;
  const render=()=>{let h=`<svg viewBox="0 0 140 100" class="bgsv"><rect x="0" y="0" width="140" height="100" fill="#c58a52"/><rect x="6" y="5" width="60" height="90" fill="#f4e2b8" stroke-width="2" stroke="#1b1b2f"/><rect x="74" y="5" width="60" height="90" fill="#f4e2b8" stroke-width="2" stroke="#1b1b2f"/><rect x="66" y="0" width="8" height="100" fill="#a8643a" stroke-width="2" stroke="#1b1b2f"/>`;
    for(let i=0;i<24;i++){const top=i>=12,c=top?i-12:11-i,x=cx0(c),y0=top?5:95,y1=top?44:56;
      h+=`<path d="M${x} ${y0}L${x+10} ${y0}L${x+5} ${y1}Z" fill="${(i%2)?'#a8643a':'#6b8f5e'}" stroke="#1b1b2f" stroke-width="1.5"/>`;
      const hl=ui.hl.includes(i),ds=ui.dst.includes(i),sel=ui.sel===i;
      h+=`<rect data-pt="${i}" x="${x}" y="${top?5:55}" width="10" height="40" fill="${ds?'#7ee8a2aa':sel?'#ffd23fbb':hl?'#ffd23f88':'transparent'}"/>`}
    const chk=(p,x,y,pt,top)=>{const on=top&&(ui.hl.includes(pt)||ui.sel===pt);return `<g data-pt="${pt}">${on?`<circle cx="${x}" cy="${y}" r="7" fill="#ffd23f" ${ui.sel===pt?'opacity=".95"':'class="hlr"'}/>`:''}<circle cx="${x}" cy="${y}" r="4.5" fill="${col[p]}" stroke="#1b1b2f" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2" fill="${mix(col[p],'w',.5)}"/></g>`};
    for(let i=0;i<24;i++){const n=Math.abs(st.pts[i]);if(!n)continue;const p=st.pts[i]>0?0:1,top=i>=12,x=cx0(top?i-12:11-i)+5,sp=n<=4?9.4:(36-9)/(n-1);
      for(let j=0;j<n;j++)h+=chk(p,x,top?10+j*sp:90-j*sp,i,j===n-1);if(n>5)h+=`<text x="${x}" y="${top?10+(n-1)*sp+1.6:90-(n-1)*sp+1.6}" text-anchor="middle" font-size="5" font-weight="900" fill="#fff" stroke="none">${n}</text>`}
    for(let j=0;j<st.bar[0];j++)h+=chk(0,70,60+j*9.4,-1,j===st.bar[0]-1);for(let j=0;j<st.bar[1];j++)h+=chk(1,70,40-j*9.4,-2,false);
    h+=`<rect data-pt="-1" x="66" y="0" width="8" height="100" fill="${ui.hl.includes(-1)?'#ffd23f88':'transparent'}"/></svg>`;
    board.innerHTML=h;
    diceEl.innerHTML=dv.map((d,i)=>dieSVG(d,!(dv.slice(0,i).filter(x=>x===d).length<left.filter(x=>x===d).length))).join('');
    offb.classList.toggle('on',ui.dst.includes(99));offb.textContent=`Bear off  (${st.off[0]}/15)`;
    pl.forEach((p,i)=>chipTag(p,chipOf(col[i]),`off ${st.off[i]}/15${st.bar[i]?' · bar '+st.bar[i]:''}`));stripOn(turn>=0?pl[turn]:null)};
  // online: the player whose turn it is sends the dice, then the moves they made. Each side sees itself as player 0,
  // so a remote move is mirrored: point i on their board is point 23-i on ours (bar -1 and off 99 stay put)
  let turn=duelFirst(me,opp),clickRes=null;const remote=()=>turn===1&&!owned(opp),mir=x=>x<0||x>23?x:23-x;
  board.onclick=e=>{const t=e.target.closest('[data-pt]');if(!t||!clickRes)return;const r=clickRes;clickRes=null;r(+t.dataset.pt)};
  offb.onclick=()=>{if(clickRes&&ui.dst.includes(99)){const r=clickRes;clickRes=null;r(99)}};
  onCleanup(()=>{board.onclick=null;btn.onclick=null;offb.onclick=null;clickRes=null});
  const choose=async opts=>{let sel=null;const froms=[...new Set(opts.map(o=>o[0]))];
    for(;;){ui.hl=sel===null?froms:[];ui.sel=sel;ui.dst=sel===null?[]:opts.filter(o=>o[0]===sel).map(o=>o[1]);render();
      const c=await new Promise(r=>{clickRes=r});
      if(sel!==null){const o=opts.find(o=>o[0]===sel&&o[1]===c);if(o){ui.hl=[];ui.sel=null;ui.dst=[];return o}}
      sel=froms.includes(c)&&c!==sel?c:null}};
  show('s-bg');stripDuel(pl);render();
  let winner=-1;
  while(winner<0){
    memo=new Map();
    if(turn===0){msg('Your turn — roll the dice!');dv=[];left=[];render();btn.disabled=false;await new Promise(rs=>{btn.onclick=()=>{btn.onclick=null;S.key=null;rs()};S.key=()=>btn.click()});btn.disabled=true}
    else{msg(`${pl[1].name} is rolling…`);dv=[];left=[];render();if(!remote())await sleep(800)}
    const roll=()=>[1+Math.random()*6|0,1+Math.random()*6|0];
    const[a,b]=remote()?await netAct('bd',opp,null,roll):roll();if(turn===0)netSend('bd',[a,b],me);dv=a===b?[a,a,a,a]:[a,b];left=[...dv];buzz();render();
    if(turn===0){
      let steps=0;const made=[];
      for(;;){const opts=optsFor(st,0,left);if(!opts.length){msg(steps?'No more moves':'No legal moves');await sleep(900);break}
        msg(left.length>1?'Move a checker':'Last die — move a checker');
        const m=await choose(opts);made.push(m);st=apply(st,0,m);left.splice(left.indexOf(m[2]),1);steps++;render();
        if(st.off[0]>=15||!left.length)break}
      netSend('bm',made,me);
    }else{
      let fb=false;const best=remote()?await netAct('bm',opp,null,()=>{fb=true;const x=botBest(st,1,[...dv]);return x?x.path:[]}).then(p=>({path:fb?p:p.map(([f,t,d])=>[mir(f),mir(t),d])})):botBest(st,1,[...dv]);
      if(!best||!best.path.length){msg(`${pl[1].name} can't move`);await sleep(1000)}
      else for(const m of best.path){await sleep(650);st=apply(st,1,m);const di=left.indexOf(m[2]);if(di>=0)left.splice(di,1);render()}
    }
    ui.hl=[];ui.dst=[];ui.sel=null;render();
    if(st.off[0]>=15)winner=0;else if(st.off[1]>=15)winner=1;else{turn=1-turn;await sleep(350)}
  }
  msg(wn(pl[winner])+'!');await sleep(1800);
  duelResult(done,me,opp,winner,'Bore off all 15 checkers!','Opponent bore off first',' ');
}

const thBg=()=>TH(`<path d="M10 86L28 20L46 86Z" fill="#a8643a" ${sk(4)}/><path d="M46 86L64 20L82 86Z" fill="#6b8f5e" ${sk(4)}/><circle cx="28" cy="72" r="11" fill="#ef4b4b" ${sk(4)}/><circle cx="64" cy="72" r="11" fill="#3a78f0" ${sk(4)}/><circle cx="64" cy="48" r="11" fill="#3a78f0" ${sk(4)}/>`);
registerGame({id:'bg',title:'Backgammon',category:'duel',difficulty:3,players:{min:2,max:2},duration:300,modes:{party:false,online:true,pausable:true},
  description:'2 players only! Roll the dice and move your checkers around the board and home. Hit single checkers to send them to the bar. First to bear off all 15 checkers wins.',
  controls:{icon:'hand',touch:'Tap Roll, then tap a checker and where to move it.'},
  run:backgammon,
  art:['#9ad9a0',[],()=>bn('bg')]});
