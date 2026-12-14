const markX=(c='#ef4b4b',w)=>`<svg viewBox="0 0 100 100" style="${w?'--mw:'+w+';':''}overflow:visible"><path class="mo" d="M24 24L76 76M76 24L24 76"/><path class="mf2" style="stroke:${c}" d="M24 24L76 76M76 24L24 76"/></svg>`;
const markO=(c='#3a78f0',w)=>`<svg viewBox="0 0 100 100" style="${w?'--mw:'+w+';':''}overflow:visible"><circle class="mo" cx="50" cy="50" r="28"/><circle class="mf2" style="stroke:${c}" cx="50" cy="50" r="28"/></svg>`;
// ----- Tic Tac Toe
const TLN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const tWin=b=>{for(const l of TLN)if(b[l[0]]>=0&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return l;return null};
function tMini(b,t){const w=tWin(b),e=b.filter(x=>x<0).length;if(w)return[b[w[0]]===1?10+e:-10-e,-1];if(!e)return[0,-1];
  let best=null,bv=t===1?-99:99;
  for(let i=0;i<9;i++)if(b[i]<0){b[i]=t;const v=tMini(b,1-t)[0];b[i]=-1;if(t===1?v>bv:v<bv){bv=v;best=i}}
  return[bv,best]}
async function ticTacToe(done){
  const{me,opp,pl}=duelPair();
  const box=$('#ttb'),wins=[0,0],first=duelFirst(me,opp);
  onCleanup(()=>{box.onclick=null});
  show('s-ttt');stripDuel(pl);
  const human=()=>new Promise(res=>{box.onclick=e=>{const d=e.target.closest('[data-i]');if(!d||d.disabled)return;box.onclick=null;res(+d.dataset.i)}});
  for(let r=1;r<=3||(wins[0]===wins[1]&&r<=5);r++){
    const b=Array(9).fill(-1);let turn=(first+r-1)%2,win=null,res=-2;
    const paint=()=>{box.innerHTML=b.map((v,i)=>`<button data-i="${i}" ${v>=0||win?'disabled':''} class="${win&&win.includes(i)?'win':''}">${v===0?markX(pcol(pl[0])):v===1?markO(pcol(pl[1])):''}</button>`).join('')};
    const side=t=>{pl.forEach((p,i)=>chipTag(p,`<i class="cc" style="display:inline-grid;place-items:center">${i?markO(pcol(pl[1]),'.3rem'):markX(pcol(pl[0]),'.3rem')}</i>`,wins[i]+(wins[i]===1?' win':' wins')));stripOn(pl[t])};
    paint();side(-1);$('#ttmsg').textContent=r>3?'Tiebreak round!':`Round ${r} of 3`;await sleep(900);
    while(res===-2){
      side(turn);let m;
      if(turn===0){$('#ttmsg').textContent=`Round ${r>3?'tiebreak':r+' of 3'} · tap a square`;m=await human();buzz();netSend('mv',m)}
      else{$('#ttmsg').textContent=`Round ${r>3?'tiebreak':r+' of 3'}`+(owned(pl[1])?'':' · '+pl[1].name+'’s turn');await sleep(600);const em=b.map((v,i)=>v<0?i:-1).filter(i=>i>=0),bot=()=>Math.random()<lvl(.55,.2,0)?em[Math.random()*em.length|0]:tMini(b.slice(),1)[1];m=owned(pl[1])?bot():await netAct('mv',pl[1],null,bot)}
      b[m]=turn;win=tWin(b);paint();
      if(win)res=turn;else if(b.every(v=>v>=0))res=-1;else turn=1-turn;
    }
    if(res>=0)wins[res]++;
    side(-1);$('#ttmsg').textContent=res<0?'Round drawn!':wn(pl[res])+' the round!';await sleep(1600);
  }
  const w=wins[0]>wins[1]?0:wins[1]>wins[0]?1:-1;
  $('#ttmsg').textContent=w<0?'It’s a draw!':wn(pl[w])+' the game!';
  await sleep(1200);duelResult(done,me,opp,w,'Won '+wins[Math.max(w,0)]+'–'+wins[1-Math.max(w,0)],'Lost '+wins[1-Math.max(w,0)]+'–'+wins[Math.max(w,0)],'Draw');
}

const thTtt=()=>TH(`<path d="M38 14V86M62 14V86M14 38H86M14 62H86" fill="none" ${sk(4)}/><path d="M18 18L32 32M32 18L18 32" fill="none" stroke="#ef4b4b" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="7" fill="none" stroke="#3a78f0" stroke-width="4"/><path d="M68 68L82 82M82 68L68 82" fill="none" stroke="#ef4b4b" stroke-width="4" stroke-linecap="round"/>`);
registerGame({id:'ttt',title:'Tic Tac Toe',category:'duel',difficulty:1,players:{min:2,max:2},duration:60,modes:{online:true,pausable:true},
  description:'2 players only! Three rounds — get three in a row to win a round. Most round wins takes the game.',
  controls:{icon:'hand',touch:'Tap an empty square.'},
  run:ticTacToe,
  art:['#c59bf5',[],()=>bn('ttt')]});
