// ---- Ludo (2 players)
const LTRK=(()=>{const a=[],add=(x,y)=>a.push([x,y]);
  for(let x=1;x<=5;x++)add(x,6);for(let y=5;y>=0;y--)add(6,y);add(7,0);add(8,0);for(let y=1;y<=5;y++)add(8,y);for(let x=9;x<=14;x++)add(x,6);add(14,7);add(14,8);
  for(let x=13;x>=9;x--)add(x,8);for(let y=9;y<=14;y++)add(8,y);add(7,14);add(6,14);for(let y=13;y>=9;y--)add(6,y);for(let x=5;x>=0;x--)add(x,8);add(0,7);add(0,6);return a})();
const LSAFE=new Set([0,8,13,21,26,34,39,47]);
async function ludo(done){
  const{me,opp,pl}=duelPair(),SI=[0,26],col=[pcol(me),pcol(opp)];
  const HC=[[[1,7],[2,7],[3,7],[4,7],[5,7]],[[13,7],[12,7],[11,7],[10,7],[9,7]]];
  const BS=[[[1.9,1.9],[4.1,1.9],[1.9,4.1],[4.1,4.1]],[[10.9,10.9],[13.1,10.9],[10.9,13.1],[13.1,13.1]]];
  const FIN=[[[6.55,6.85],[6.55,8.15],[7.05,7.5],[6.25,7.5]],[[8.45,6.85],[8.45,8.15],[7.95,7.5],[8.75,7.5]]];
  const NEU='#e3e9f2',tok=[[-1,-1,-1,-1],[-1,-1,-1,-1]];
  const board=$('#lboard'),btn=$('#lroll'),dieEl=$('#ldie'),msg=t=>$('#lmsg').textContent=t;
  let g='';
  const base=(x,y,c)=>g+=`<rect x="${x}" y="${y}" width="6" height="6" fill="${c}" stroke="#1b1b2f" stroke-width="2"/>`;
  base(0,0,mix(col[0],'w',.65));base(9,0,NEU);base(0,9,NEU);base(9,9,mix(col[1],'w',.65));
  [[0,0],[9,0],[0,9],[9,9]].forEach(([x,y],bi)=>{for(const[a,b]of[[1.9,1.9],[4.1,1.9],[1.9,4.1],[4.1,4.1]])g+=`<circle cx="${x+a}" cy="${y+b}" r=".6" fill="#fff" stroke="#1b1b2f" stroke-width="1.5"/>`});
  const cell=(x,y,f)=>g+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${f}" stroke="#1b1b2f" stroke-width="1.5"/>`;
  LTRK.forEach(([x,y],i)=>cell(x,y,i===0?mix(col[0],'w',.4):i===26?mix(col[1],'w',.4):LSAFE.has(i)&&i%13===0?NEU:'#fff'));
  HC.forEach((h,p)=>h.forEach(([x,y])=>cell(x,y,mix(col[p],'w',.4))));
  for(let y=1;y<=5;y++){cell(7,y,NEU);cell(7,y+8,NEU)}
  LTRK.forEach(([x,y],i)=>{if(LSAFE.has(i)&&i%13!==0)g+=`<path d="M${x+.5} ${y+.15}L${x+.64} ${y+.4}L${x+.9} ${y+.45}L${x+.7} ${y+.63}L${x+.76} ${y+.88}L${x+.5} ${y+.74}L${x+.24} ${y+.88}L${x+.3} ${y+.63}L${x+.1} ${y+.45}L${x+.36} ${y+.4}Z" fill="#ffd23f" stroke="#1b1b2f" stroke-width="1.5"/>`});
  g+=`<path d="M6 6L9 6L7.5 7.5Z" fill="${NEU}" stroke="#1b1b2f" stroke-width="2"/><path d="M6 9L9 9L7.5 7.5Z" fill="${NEU}" stroke="#1b1b2f" stroke-width="2"/><path d="M6 6L6 9L7.5 7.5Z" fill="${col[0]}" stroke="#1b1b2f" stroke-width="2"/><path d="M9 6L9 9L7.5 7.5Z" fill="${col[1]}" stroke="#1b1b2f" stroke-width="2"/>`;
  const tk=[0,1].map(p=>[0,1,2,3].map(i=>`<g class="lt" data-p="${p}" data-i="${i}"><circle class="rg" r=".52" fill="none" stroke="#ffd23f" stroke-width="2.5"/><circle r=".36" fill="${col[p]}" stroke="#1b1b2f" stroke-width="2.5"/><circle r=".15" fill="${mix(col[p],'w',.55)}"/></g>`).join('')).join('');
  board.innerHTML=`<svg viewBox="-.1 -.1 15.2 15.2">${g}<rect x="0" y="0" width="15" height="15" fill="none" stroke="#1b1b2f" stroke-width="4"/>${tk}</svg>`;
  const posOf=(p,i)=>{const q=tok[p][i];if(q<0)return BS[p][i];if(q>=56)return FIN[p][i];if(q<=50){const c=LTRK[(SI[p]+q)%52];return[c[0]+.5,c[1]+.5]}const c=HC[p][q-51];return[c[0]+.5,c[1]+.5]};
  const place=ok=>{const seen={};for(const p of[0,1])for(let i=0;i<4;i++){const el=board.querySelector(`.lt[data-p="${p}"][data-i="${i}"]`),q=tok[p][i];let[x,y]=posOf(p,i);
      if(q>=0&&q<56){const kk=x+','+y;seen[kk]=(seen[kk]||0)+1;if(seen[kk]>1){x+=.18*(seen[kk]-1);y-=.18*(seen[kk]-1)}}
      el.style.transform=`translate(${x}px,${y}px)`;el.classList.toggle('ok',!!ok&&ok.p===p&&ok.m.includes(i))}};
  const side=t=>{pl.forEach((p,i)=>chipTag(p,chipOf(col[i]),tok[i].filter(q=>q>=56).length+'/4 home'));stripOn(pl[t])};
  const moves=(p,r)=>{const m=[];tok[p].forEach((q,i)=>{if(q<0){if(r===6)m.push(i)}else if(q+r<=56)m.push(i)});return m};
  // bot: easy mostly moves any token; normal weighs captures, safe squares and progress; hard also
  // avoids landing within dice reach of an opponent and runs from tokens that are under threat
  const threatened=(p,a)=>{const o=1-p;return !LSAFE.has(a)&&tok[o].some(t=>{if(t<0||t>50)return false;const d=(a-(SI[o]+t)%52+52)%52;return d>=1&&d<=6&&t+d<=50})};
  const botPick=(p,r,m)=>{if(S.diff==='easy'&&Math.random()<.65)return m[Math.random()*m.length|0];
    let bi=m[0],bs=-1e9;for(const i of m){const q=tok[p][i],nq=q<0?0:q+r;let s=Math.random()*lvl(25,3,.5);if(nq===56)s+=100;
      if(S.diff==='hard'){if(nq<=50&&threatened(p,(SI[p]+nq)%52))s-=35;if(q>=0&&q<=50&&threatened(p,(SI[p]+q)%52))s+=22}
      if(nq<=50){const a=(SI[p]+nq)%52,o=1-p;if(!LSAFE.has(a)&&tok[o].some(t=>t>=0&&t<=50&&(SI[o]+t)%52===a))s+=60;if(LSAFE.has(a))s+=18}
      if(q<0)s+=40;if(q>=0&&nq>50)s+=25;s+=nq*.3;if(s>bs){bs=s;bi=i}}return bi};
  let pickRes=null;
  board.onclick=e=>{const t=e.target.closest('.lt.ok');if(!t||!pickRes)return;const r=pickRes;pickRes=null;r(+t.dataset.i)};
  onCleanup(()=>{board.onclick=null;btn.onclick=null;pickRes=null});
  show('s-ludo');stripDuel(pl);place();
  // online: the player whose turn it is rolls and picks, and sends both; the board is the same from each side, just rotated
  let turn=duelFirst(me,opp),res=-1,sixes=0;const remote=t=>t===1&&!owned(opp);
  while(res<0){
    side(turn);
    if(turn===0){msg('Your turn — roll the dice!');btn.disabled=false;await new Promise(rs=>{btn.onclick=()=>{btn.onclick=null;S.key=null;rs()};S.key=()=>btn.click()});btn.disabled=true}
    else{msg(`${pl[1].name} is rolling…`);if(!remote(turn))await sleep(800)}
    const r=remote(turn)?await netAct('lr',opp,null,()=>1+Math.random()*6|0):1+Math.random()*6|0;if(turn===0)netSend('lr',r,me);for(let n=0;n<5;n++){dieEl.innerHTML=dieSVG(1+Math.random()*6|0);await sleep(70)}dieEl.innerHTML=dieSVG(r);buzz();
    const m=moves(turn,r);
    if(!m.length){msg(`${pl[turn].name} rolled ${r} — no moves`);await sleep(1000);turn=1-turn;sixes=0;continue}
    let pick;
    if(turn===0){place({p:0,m});if(m.length===1){msg('Moving…');await sleep(500);pick=m[0]}else{msg('Tap a token to move it');pick=await new Promise(rs=>{pickRes=rs})}}
    else if(remote(turn))pick=await netAct('lp',opp,null,()=>botPick(1,r,m));
    else{await sleep(600);pick=botPick(1,r,m)}
    if(turn===0)netSend('lp',pick,me);
    place();const q=tok[turn][pick];tok[turn][pick]=q<0?0:q+r;const nq=tok[turn][pick];let hit=false;
    if(nq<=50){const a=(SI[turn]+nq)%52,o=1-turn;if(!LSAFE.has(a))for(let j=0;j<4;j++){const t=tok[o][j];if(t>=0&&t<=50&&(SI[o]+t)%52===a){tok[o][j]=-1;hit=true}}}
    place();if(hit)msg(`${pl[turn].name} sends a token home!`);await sleep(hit?900:520);
    if(tok[turn].every(t=>t>=56)){res=turn;break}
    if(r===6||hit||nq===56){sixes=r===6?sixes+1:0;if(sixes>=3){turn=1-turn;sixes=0}}else{turn=1-turn;sixes=0}
  }
  side(-1);msg(wn(pl[res])+'!');await sleep(1800);
  duelResult(done,me,opp,res,'All four tokens home!','Opponent got home first',' ');
}

const thLudo=()=>TH(`<rect x="12" y="14" width="56" height="56" rx="12" fill="#fff" ${sk(4)}/><circle cx="28" cy="30" r="5" fill="${OL}"/><circle cx="40" cy="42" r="5" fill="${OL}"/><circle cx="52" cy="54" r="5" fill="${OL}"/><circle cx="70" cy="72" r="18" fill="#ef4b4b" ${sk(4)}/><circle cx="70" cy="72" r="7" fill="#ff9a9a" ${sk(2.5)}/>`);
registerGame({id:'ludo',title:'Ludo',category:'duel',difficulty:2,players:{min:2,max:2},duration:300,modes:{party:false,online:true,pausable:true},
  description:'2 players only! Roll a 6 to bring a token out, race all four around the board and home. Land on an opponent to send them back to base. A 6 gives you another roll.',
  controls:{icon:'hand',touch:'Tap Roll, then tap a token to move it.'},
  run:ludo,
  art:['#ffcf6b',[],()=>bn('ludo')]});
