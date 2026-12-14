// ---- Connect Four (2 players)
const C4R=6,C4C=7,C4X=80/700,C4DX=90/700,C4Y=95/660,C4DY=90/660;
function c4SVG(){let d='M15 45Q15 15 45 15H655Q685 15 685 45V595Q685 625 655 625H45Q15 625 15 595Z',rings='';
  for(let r=0;r<6;r++)for(let c=0;c<7;c++){const x=80+c*90,y=95+r*90;d+=`M${x+36} ${y}a36 36 0 1 0-72 0a36 36 0 1 0 72 0Z`;rings+=`<circle cx="${x}" cy="${y}" r="42" fill="none" stroke="#2a5fd0" stroke-width="5"/>`}
  return `<svg viewBox="0 0 700 660"><rect x="60" y="600" width="110" height="46" rx="14" fill="#2a5fd0" stroke="${OL}" stroke-width="6"/><rect x="530" y="600" width="110" height="46" rx="14" fill="#2a5fd0" stroke="${OL}" stroke-width="6"/><path d="${d}" fill="#3a78f0" fill-rule="evenodd" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>${rings}</svg>`}
const C4W=(()=>{const w=[];for(let r=0;r<C4R;r++)for(let c=0;c<C4C;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const e=[];for(let k=0;k<4;k++)e.push([r+dr*k,c+dc*k]);if(e.every(([a,b])=>a>=0&&a<C4R&&b>=0&&b<C4C))w.push(e)}return w})();
const c4valid=b=>[3,2,4,1,5,0,6].filter(c=>b[0][c]<0);
const c4place=(b,c,w)=>{for(let r=C4R-1;r>=0;r--)if(b[r][c]<0){b[r][c]=w;return r}return -1};
const c4win=b=>{for(const w of C4W){const v=b[w[0][0]][w[0][1]];if(v>=0&&w.every(([r,c])=>b[r][c]===v))return w}return null};
function c4eval(b,me){let s=0;for(let r=0;r<C4R;r++)if(b[r][3]===me)s+=3;else if(b[r][3]>=0)s-=3;
  for(const w of C4W){let m=0,o=0;for(const[r,c]of w){const v=b[r][c];if(v===me)m++;else if(v>=0)o++}
    if(m===4)return 1e4;if(o===4)return -1e4;if(!o)s+=m===3?5:m===2?2:0;else if(!m)s-=o===3?5:o===2?2:0}return s}
function c4nega(b,d,me,al,be){const e=c4eval(b,me);if(Math.abs(e)>5e3)return e-(e>0?-d:d)*1;const v=c4valid(b);if(!d||!v.length)return e;
  let best=-1e9;for(const c of v){const r=c4place(b,c,me);const sc=-c4nega(b,d-1,1-me,-be,-al);b[r][c]=-1;if(sc>best)best=sc;if(best>al)al=best;if(al>=be)break}return best}
// difficulty: chance of a random drop, and how many moves ahead the bot searches
function c4bot(b,me){const v=c4valid(b),[wild,depth,noise]=lvl([.4,1,3],[.12,4,1],[0,6,.1]);if(Math.random()<wild)return v[Math.random()*v.length|0];
  let best=-1e9,pick=v[0];for(const c of v){const r=c4place(b,c,me);const sc=-c4nega(b,depth,1-me,-1e9,1e9)+Math.random()*noise;b[r][c]=-1;if(sc>best){best=sc;pick=c}}return pick}
async function connect4(done){
  const{me,opp,pl}=duelPair(),ccol=i=>{const c=pcol(pl[i]);return `--c1:${c};--c2:${mix(c,'k',.18)}`};
  const bd=Array.from({length:C4R},()=>Array(C4C).fill(-1)),wrap=$('#c4chips'),cols=$('#c4cols');
  wrap.innerHTML='';cols.innerHTML='<i></i>'.repeat(C4C);
  const cx=c=>(C4X+c*C4DX)*100+'%',ry=r=>(C4Y+r*C4DY)*100+'%';
  const side=t=>{pl.forEach((p,i)=>chipTag(p,chipOf(pcol(p)),turnTxt(p,t===i)));stripOn(pl[t])};
  $('#c4svg').innerHTML=c4SVG();show('s-c4');stripDuel(pl);$('#c4msg').textContent='';$('#c4hint').textContent='';
  const ghost=document.createElement('i');ghost.className='chip ghost';ghost.style.top='-5%';wrap.appendChild(ghost);
  let cc=3,turn=duelFirst(me,opp),result=null;
  const gset=(c,t)=>{cc=c;ghost.className='chip ghost';ghost.style.cssText+=';'+ccol(t);ghost.style.left=cx(c)};
  const human=()=>new Promise(res=>{
    gset(cc,0);ghost.style.opacity=.9;$('#c4hint').textContent='Tap a column to drop your chip';
    const fin=c=>{if(bd[0][c]>=0)return;S.key=null;cols.onpointerdown=cols.onpointermove=null;res(c)};
    const at=e=>{const r=cols.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,i=Math.min(C4C-1,Math.max(0,Math.floor((x-C4X+C4DX/2)/C4DX)));return i};
    cols.onpointermove=e=>gset(at(e),0);cols.onpointerdown=e=>{const c=at(e);gset(c,0);fin(c)};
    S.key=e=>{if(e.key==='ArrowLeft')gset(Math.max(0,cc-1),0);else if(e.key==='ArrowRight')gset(Math.min(C4C-1,cc+1),0);else if(e.key===' '||e.key==='Enter')fin(cc)};
  });
  while(!result){
    side(turn);const p=pl[turn];let c;
    $('#c4msg').textContent=p.me?'Your turn':p.name+' is thinking…';
    // online: your move is sent to your opponent; theirs arrives here (a bot takes over if they leave)
    if(p.me){c=await human();netSend('mv',c)}else{$('#c4hint').textContent='';gset(cc,turn);await sleep(500);c=owned(p)?c4bot(bd,turn):await netAct('mv',p,null,()=>c4bot(bd,turn));
      const s=c>cc?1:-1;while(cc!==c){gset(cc+s,turn);await sleep(120)}await sleep(250)}
    buzz();ghost.style.opacity=0;
    const r=c4place(bd,c,turn);
    const ch=document.createElement('i');ch.className='chip';ch.style.cssText+=';'+ccol(turn);ch.style.left=cx(c);ch.style.top='-5%';wrap.appendChild(ch);
    void ch.offsetWidth;ch.style.top=ry(r);await sleep(700);
    const w=c4win(bd);
    if(w){result={win:turn};[...wrap.querySelectorAll('.chip:not(.ghost)')].forEach(e=>{const l=parseFloat(e.style.left),t=parseFloat(e.style.top);if(w.some(([rr,cc2])=>Math.abs(l-(C4X+cc2*C4DX)*100)<.5&&Math.abs(t-(C4Y+rr*C4DY)*100)<.5))e.classList.add('win')})}
    else if(!c4valid(bd).length)result={win:-1};
    else turn=1-turn;
  }
  S.key=null;side(-1);$('#c4hint').textContent='';
  $('#c4msg').textContent=result.win<0?'It’s a draw!':pl[result.win].name+' wins!';
  await sleep(1800);
  duelResult(done,me,opp,result.win,'Connected four!','Beaten by '+(pl[result.win]||opp).name,'Draw');
}

const thC4=()=>{const m=['r','y','','y','r','y','','y','r'];return TH(`<rect x="10" y="12" width="80" height="76" rx="12" fill="#3a78f0" ${sk(4)}/>`+m.map((v,i)=>`<circle cx="${30+i%3*20}" cy="${32+(i/3|0)*18}" r="8" fill="${v==='r'?'#ef4b4b':v==='y'?'#ffd23f':'#eaf6ff'}" ${sk(2.5)}/>`).join(''))};
registerGame({id:'c4',title:'Connect Four',category:'duel',difficulty:2,players:{min:2,max:2},duration:120,modes:{online:true,pausable:true},
  description:'2 players only! Drop chips and connect four in a row before your opponent does.',
  controls:{icon:'hand',touch:'Tap a column to drop your chip.',keyboard:'Use ← → to aim and SPACE to drop.',gamepad:'Use the D-pad to aim and A to drop.'},
  run:connect4,
  art:["#6fd3b2",[],()=>bn('c4')]});
