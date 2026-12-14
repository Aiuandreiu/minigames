// ----- Chess
const CHV={p:100,n:320,b:330,r:500,q:900,k:0},CHG={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟\uFE0E'};
const CHN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],CHK=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],CHD=[[-1,-1],[-1,1],[1,-1],[1,1]],CHO=[[-1,0],[1,0],[0,-1],[0,1]];
const chW=p=>p===p.toUpperCase();
function chNew(){const b=Array(64).fill(''),bk='rnbqkbnr';for(let c=0;c<8;c++){b[c]=bk[c];b[8+c]='p';b[48+c]='P';b[56+c]=bk[c].toUpperCase()}return{b,t:'w',cs:{K:1,Q:1,k:1,q:1},ep:-1,hm:0,fm:1}}
function chAtt(b,sq,w){const r=sq>>3,c=sq&7,pr=w?r+1:r-1,pp=w?'P':'p';
  for(const dc of[-1,1]){const cc=c+dc;if(pr>=0&&pr<8&&cc>=0&&cc<8&&b[pr*8+cc]===pp)return true}
  const kn=w?'N':'n',kg=w?'K':'k';
  for(const[dr,dc]of CHN){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kn)return true}
  for(const[dr,dc]of CHK){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kg)return true}
  const bq=w?['B','Q']:['b','q'],rq=w?['R','Q']:['r','q'];
  for(const[dirs,pc]of[[CHD,bq],[CHO,rq]])for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===pc[0]||p===pc[1])return true;break}rr+=dr;cc+=dc}}
  return false}
const chInCheck=(b,w)=>{const k=b.indexOf(w?'K':'k');return k>=0&&chAtt(b,k,!w)};
function chPseudo(s){const b=s.b,w=s.t==='w',out=[];
  for(let i=0;i<64;i++){const p=b[i];if(!p||chW(p)!==w)continue;const r=i>>3,c=i&7,k=p.toLowerCase();
    if(k==='p'){const d=w?-1:1,st=w?6:1,la=w?0:7,rr=r+d;
      if(rr>=0&&rr<8){const f=rr*8+c;if(!b[f]){out.push({f:i,t:f,pr:rr===la?1:0});if(r===st&&!b[f+d*8])out.push({f:i,t:f+d*8,dbl:1})}
        for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=rr*8+cc;if(b[to]&&chW(b[to])!==w)out.push({f:i,t:to,pr:rr===la?1:0});else if(to===s.ep)out.push({f:i,t:to,ep:1})}}}
    else if(k==='n'||k==='k'){
      for(const[dr,dc]of k==='n'?CHN:CHK){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(!b[to]||chW(b[to])!==w)out.push({f:i,t:to})}
      if(k==='k'&&i===(w?60:4)&&!chAtt(b,i,!w)){const row=w?56:0,kk=w?'K':'k',qq=w?'Q':'q',rk=w?'R':'r';
        if(s.cs[kk]&&b[row+7]===rk&&!b[row+5]&&!b[row+6]&&!chAtt(b,row+5,!w)&&!chAtt(b,row+6,!w))out.push({f:i,t:row+6,ca:1});
        if(s.cs[qq]&&b[row]===rk&&!b[row+1]&&!b[row+2]&&!b[row+3]&&!chAtt(b,row+3,!w)&&!chAtt(b,row+2,!w))out.push({f:i,t:row+2,ca:1})}}
    else{const dirs=k==='b'?CHD:k==='r'?CHO:CHD.concat(CHO);
      for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc;if(!b[to])out.push({f:i,t:to});else{if(chW(b[to])!==w)out.push({f:i,t:to});break}rr+=dr;cc+=dc}}}}
  return out}
function chApply(s,m){const b=s.b.slice(),p=b[m.f],w=chW(p),cs={...s.cs},cap=b[m.t];
  b[m.t]=m.pr?(w?'Q':'q'):p;b[m.f]='';
  if(m.ep)b[m.t+(w?8:-8)]='';
  if(m.ca){if(m.t%8===6){b[m.t-1]=b[m.t+1];b[m.t+1]=''}else{b[m.t+1]=b[m.t-2];b[m.t-2]=''}}
  if(p==='K'){cs.K=0;cs.Q=0}if(p==='k'){cs.k=0;cs.q=0}
  for(const[sq,key]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===sq||m.t===sq)cs[key]=0;
  return{b,t:w?'b':'w',cs,ep:m.dbl?(m.f+m.t)/2:-1,hm:(p.toLowerCase()==='p'||cap)?0:s.hm+1,fm:s.fm+(w?0:1)}}
const chLegal=s=>chPseudo(s).filter(m=>!chInCheck(chApply(s,m).b,s.t==='w'));
function chEval(b){let v=0;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const k=p.toLowerCase(),w=chW(p),r=i>>3,c=i&7,cen=3-Math.max(Math.abs(c-3.5),Math.abs(r-3.5))+.5;
    let x=CHV[k];if(k==='n'||k==='b')x+=cen*10;else if(k==='p')x+=(w?6-r:r-1)*6+cen*3;else if(k==='q')x+=cen*2;
    v+=w?x:-x}
  return v}
let CH_DL=Infinity;const CH_ABORT={};
function chSearch(s,d,a,bb,ply){if(performance.now()>CH_DL)throw CH_ABORT;
  if(d===0){const e=chEval(s.b);return s.t==='w'?e:-e}
  const ms=chLegal(s);if(!ms.length)return chInCheck(s.b,s.t==='w')?-100000+ply:0;
  ms.sort((x,y)=>(s.b[y.t]?CHV[s.b[y.t].toLowerCase()]:0)-(s.b[x.t]?CHV[s.b[x.t].toLowerCase()]:0));
  for(const m of ms){const v=-chSearch(chApply(s,m),d-1,-bb,-a,ply+1);if(v>=bb)return v;if(v>a)a=v}
  return a}
// difficulty: easy looks one move ahead with lots of noise (and sometimes plays any move), normal searches 3 plies,
// hard deepens to 4 plies within a time budget with almost no noise
function chBest(s){const ms=chLegal(s),[wild,maxD,noise,budget]=lvl([.2,0,120,0],[0,2,30,0],[0,3,4,1600]);
  if(Math.random()<wild)return ms[Math.random()*ms.length|0];
  const root=d=>{let best=null,bv=-1e9;for(const m of ms){const v=-chSearch(chApply(s,m),d,-1e9,1e9,1)+Math.random()*noise;if(v>bv){bv=v;best=m}}return best};
  if(!budget)return root(maxD);
  let best=root(1);CH_DL=performance.now()+budget;
  try{for(let d=2;d<=maxD;d++)best=root(d)}catch(e){if(e!==CH_ABORT)throw e}finally{CH_DL=Infinity}
  return best}
function chInsuff(b){const l=b.filter(p=>p&&p.toLowerCase()!=='k').map(p=>p.toLowerCase());return !l.length||(l.length===1&&(l[0]==='n'||l[0]==='b'))}
async function chess(done){
  const{me,opp,pl}=duelPair();
  // online the pair order decides colours (first = White); offline you are always White
  const myW=!online()||duelFirst(me,opp)===0,mi=t=>(t==='w')===myW?0:1;
  let st=chNew(),last=null,sel=-1,cur=[],end=null;const board=$('#chb');
  const paint=()=>{const chk=chInCheck(st.b,st.t==='w')?st.b.indexOf(st.t==='w'?'K':'k'):-1;let h='';
    for(let j=0;j<64;j++){const i=myW?j:63-j,r=i>>3,c=i&7,p=st.b[i],mv=cur.find(m=>m.t===i);
      const cls=[(r+c)%2?'d':'l',sel===i?'sel':'',mv?'mv'+(p||mv.ep?' cap':''):'',last&&(i===last.f||i===last.t)?'last':'',i===chk?'chk':''].join(' ');
      h+=`<div class="${cls}" data-i="${i}">${p?`<b class="pc ${chW(p)?'pcw':'pcb'}">${CHG[p.toLowerCase()]}</b>`:''}</div>`}
    board.innerHTML=h};
  const side=t=>{pl.forEach((p,i)=>{const w=(i===0)===myW;chipTag(p,`<i class="cc ${w?'w':'k'}"></i>`,w?'White':'Black')});stripOn(pl[t])};
  show('s-chess');stripDuel(pl);$('#chres').style.display='';
  const human=ms=>new Promise(res=>{sel=-1;cur=[];paint();
    board.onclick=e=>{const d=e.target.closest('[data-i]');if(!d)return;const i=+d.dataset.i,mv=cur.find(m=>m.t===i);
      if(mv){board.onclick=null;$('#chres').onclick=null;res(mv)}
      else if(st.b[i]&&chW(st.b[i])===myW){sel=i;cur=ms.filter(m=>m.f===i);paint()}else{sel=-1;cur=[];paint()}};
    $('#chres').onclick=()=>{board.onclick=null;$('#chres').onclick=null;res('resign')}});
  onCleanup(()=>{board.onclick=null;$('#chres').onclick=null});
  while(!end){
    sel=-1;cur=[];paint();side(st.t?mi(st.t):0);
    const ms=chLegal(st),check=chInCheck(st.b,st.t==='w');
    if(!ms.length){end=check?{win:1-mi(st.t),txt:'Checkmate'}:{win:-1,txt:'Stalemate'};break}
    if(st.hm>=100||chInsuff(st.b)){end={win:-1,txt:'Draw'};break}
    if(st.fm>40&&st.t==='w'){let d=0;for(const p of st.b)if(p)d+=(chW(p)?1:-1)*CHV[p.toLowerCase()];end=d>=200?{win:mi('w'),txt:'Move limit'}:d<=-200?{win:mi('b'),txt:'Move limit'}:{win:-1,txt:'Move limit'};break}
    let m;
    if(mi(st.t)===0){$('#chmsg').textContent=check?'Check! Your move':'Your move';m=await human(ms);netSend('mv',m==='resign'?-1:ms.indexOf(m));if(m==='resign'){end={win:1,txt:'Resigned'};break}buzz()}
    else{$('#chmsg').textContent=(check?'Check! ':'')+opp.name+' is thinking…';await sleep(450);
      // online: the opponent's move arrives as its number in the legal-move list (-1 = they resigned)
      if(owned(opp))m=chBest(st);else{const k=await netAct('mv',opp,null,()=>ms.indexOf(chBest(st)));if(k<0){end={win:0,txt:'Resigned'};break}m=ms[k]}}
    last=m;st=chApply(st,m);
  }
  paint();side(-1);$('#chres').style.display='none';$('#chmsg').textContent=end.win<0?end.txt+' — draw!':end.txt+'! '+wn(pl[end.win]);
  await sleep(2200);duelResult(done,me,opp,end.win,end.txt==='Checkmate'?'Checkmate!':'Won ('+end.txt.toLowerCase()+')','Lost ('+end.txt.toLowerCase()+')','Draw ('+end.txt.toLowerCase()+')');
}

const thChess=()=>TH(`<circle cx="50" cy="30" r="13" fill="#fff4d6" ${sk(4)}/><path d="M41 74C41 60 43 52 50 44C57 52 59 60 59 74Z" fill="#fff4d6" ${sk(4)}/><rect x="30" y="74" width="40" height="13" rx="6" fill="#fff4d6" ${sk(4)}/>`);
registerGame({id:'chess',title:'Chess',category:'duel',difficulty:3,players:{min:2,max:2},duration:600,modes:{online:true,pausable:true},
  description:'2 players only! Full chess rules: checkmate the other king. White moves first (you are White against a bot). After 40 moves the player with more material wins.',
  controls:{icon:'hand',touch:'Tap a piece, then tap where to move it.'},
  run:chess,
  art:['#d8a15f',[],()=>bn('chess')]});
