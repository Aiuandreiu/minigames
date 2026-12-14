// ---- Naval Battle (2 players)
const BS=[['carrier',5,'Carrier'],['battleship',4,'Battleship'],['cruiser',3,'Cruiser'],['sub',3,'Submarine'],['boat',2,'Patrol Boat']];
const BX=59/430,BD=38/430;
function bSVG(){let h=`<svg class="bsvg" viewBox="0 0 430 430"><defs><pattern id="ck" x="40" y="40" width="76" height="76" patternUnits="userSpaceOnUse"><rect width="76" height="76" fill="#5cc8f0"/><rect width="38" height="38" fill="#73d6f7"/><rect x="38" y="38" width="38" height="38" fill="#73d6f7"/></pattern></defs><rect x="4" y="4" width="422" height="422" rx="30" fill="#1d4f91" stroke="${OL}" stroke-width="6"/><rect x="40" y="40" width="380" height="380" rx="8" fill="url(#ck)" stroke="${OL}" stroke-width="5"/>`;
  for(let i=0;i<10;i++)h+=`<text x="22" y="${59+i*38}" fill="#fff" font-size="21" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif">${'ABCDEFGHIJ'[i]}</text><text x="${59+i*38}" y="23" fill="#fff" font-size="19" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif">${i+1}</text>`;
  return h+'</svg>'}
function shipSVG(name,L,cls,attrs){
  const W=L*100,E=W-6,K=OL,bl=Math.min(64,W*.3),tr=(x,y,r)=>`<path d="M${x} ${y-5}h${r*1.9}M${x} ${y+5}h${r*1.9}" stroke="${K}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="#7d8798" stroke="${K}" stroke-width="5"/><circle cx="${x-r*.25}" cy="${y-r*.3}" r="${r*.35}" fill="#fff" opacity=".35"/>`;
  const C={carrier:['#5d7aa3','#4a5a70'],battleship:['#7a8699','#b4bece'],cruiser:['#2a9488','#d6f2ee'],sub:['#2d4a85','#3d63ad'],boat:['#2fae63','#f6fff7']}[name];
  const y0=name==='carrier'?14:22,y1=100-y0;
  const hull=`<path d="M14 ${y0}H${E-bl}C${E-bl*.3} ${y0} ${E} 36 ${E} 50C${E} 64 ${E-bl*.3} ${y1} ${E-bl} ${y1}H14Q5 ${y1} 5 ${y1-9}V${y0+9}Q5 ${y0} 14 ${y0}Z" fill="${C[0]}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
  const E2=E-13,b2=bl-6,deck=`<path d="M22 ${y0+10}H${E2-b2}C${E2-b2*.3} ${y0+10} ${E2} 40 ${E2} 50C${E2} 60 ${E2-b2*.3} ${y1-10} ${E2-b2} ${y1-10}H22Q14 ${y1-10} 14 ${y1-18}V${y0+18}Q14 ${y0+10} 22 ${y0+10}Z" fill="${C[1]}" stroke="${K}" stroke-opacity=".55" stroke-width="3"/><path d="M20 ${y0+4}H${E-bl-6}" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`;
  let d;
  if(name==='sub')d=`<path d="M${W*.4} 24V8Q${W*.4} 2 ${W*.4+8} 2H${W*.4+22}" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M12 36L-2 20V44ZM12 64L-2 80V56Z" fill="#244073" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-4" cy="50" rx="6" ry="16" fill="#b7c3d6" stroke="${K}" stroke-width="4"/><rect x="5" y="22" width="${W-12}" height="56" rx="28" fill="${C[0]}" stroke="${K}" stroke-width="7"/><rect x="26" y="30" width="${W-70}" height="9" rx="4.5" fill="#fff" opacity=".28"/><rect x="${W*.34}" y="14" width="56" height="30" rx="10" fill="${C[1]}" stroke="${K}" stroke-width="5"/><circle cx="${W*.62}" cy="52" r="7" fill="#bfe6ff" stroke="${K}" stroke-width="4"/><circle cx="${W*.78}" cy="52" r="7" fill="#bfe6ff" stroke="${K}" stroke-width="4"/>`;
  else if(name==='carrier')d=hull+deck+`<path d="M34 50H${E-90}" stroke="#fff" stroke-width="5" stroke-dasharray="26 18" stroke-linecap="round"/><path d="M34 33H${E-70}M34 67H${E-70}" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><rect x="${W*.56}" y="22" width="60" height="22" rx="7" fill="#8fa8c8" stroke="${K}" stroke-width="5"/><circle cx="${W*.56+18}" cy="33" r="5" fill="#cfe6ff" stroke="${K}" stroke-width="3"/><g transform="translate(${W*.2} 62)"><rect x="-22" y="-5" width="44" height="10" rx="5" fill="#ffd23f" stroke="${K}" stroke-width="3.5"/><rect x="-5" y="-17" width="10" height="34" rx="5" fill="#ffd23f" stroke="${K}" stroke-width="3.5"/></g><g transform="translate(${W*.36} 38)"><rect x="-22" y="-5" width="44" height="10" rx="5" fill="#ef4b4b" stroke="${K}" stroke-width="3.5"/><rect x="-5" y="-17" width="10" height="34" rx="5" fill="#ef4b4b" stroke="${K}" stroke-width="3.5"/></g>`;
  else if(name==='battleship')d=hull+deck+tr(W*.14,50,14)+tr(W*.28,50,12)+tr(W*.8,50,13)+`<rect x="${W*.44}" y="32" width="${W*.17}" height="36" rx="8" fill="#cfd6e2" stroke="${K}" stroke-width="5"/><path d="M${W*.47} 44H${W*.58}" stroke="#4a5a70" stroke-width="5" stroke-linecap="round"/><circle cx="${W*.66}" cy="50" r="9" fill="#7d8798" stroke="${K}" stroke-width="4"/>`;
  else if(name==='cruiser')d=hull+deck+tr(W*.17,50,13)+tr(W*.72,50,12)+`<rect x="${W*.38}" y="31" width="${W*.24}" height="38" rx="9" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M${W*.42} 44H${W*.58}" stroke="#2a9488" stroke-width="6" stroke-linecap="round"/><circle cx="${W*.5}" cy="58" r="4" fill="#2a9488"/>`;
  else d=hull+deck+`<rect x="${W*.34}" y="31" width="${W*.32}" height="38" rx="10" fill="#fff" stroke="${K}" stroke-width="5"/><rect x="${W*.4}" y="38" width="${W*.2}" height="12" rx="4" fill="#7fd0f5" stroke="${K}" stroke-width="3"/><circle cx="${W*.78}" cy="50" r="10" fill="#7d8798" stroke="${K}" stroke-width="4"/><circle cx="${W*.18}" cy="50" r="9" fill="none" stroke="#ff8a3d" stroke-width="6"/>`;
  return `<svg ${cls?`class="${cls}" `:''}viewBox="0 0 ${W} 100" preserveAspectRatio="none"${attrs?' '+attrs:''}>${d.replace(/stroke-width="([\d.]+)"/g,'stroke-width="$1" style="stroke-width:$1px;vector-effect:none"')}</svg>`}
function fleetNew(){const g=Array.from({length:10},()=>Array(10).fill(-1)),ships=[];
  BS.forEach((t,i)=>{for(;;){const v=Math.random()<.5,L=t[1],r=Math.random()*(v?11-L:10)|0,c=Math.random()*(v?10:11-L)|0;let ok=true;
    for(let k=0;k<L;k++)if(g[r+(v?k:0)][c+(v?0:k)]>=0){ok=false;break}if(!ok)continue;
    for(let k=0;k<L;k++)g[r+(v?k:0)][c+(v?0:k)]=i;ships.push({i,name:t[0],nm:t[2],len:L,r,c,v,hits:0});break}});
  return{g,ships,shot:Array.from({length:10},()=>Array(10).fill(0))}}
const bSunk=(B,i)=>B.ships[i].hits>=B.ships[i].len;
const bAll=B=>B.ships.every(s=>s.hits>=s.len);
function bFire(B,r,c){B.shot[r][c]=1;const i=B.g[r][c];if(i<0)return{hit:false};B.shot[r][c]=2;const s=B.ships[i];s.hits++;return{hit:true,sunk:s.hits>=s.len?s:null}}
// hard bot: probability map of every place the remaining ships could still be (cells next to open hits weigh much more)
function bDensity(B){const H=new Float64Array(100),blocked=(r,c)=>B.shot[r][c]===1||(B.shot[r][c]===2&&bSunk(B,B.g[r][c]));
  for(const L of B.ships.filter(s=>s.hits<s.len).map(s=>s.len))for(let v=0;v<2;v++)for(let r=0;r<(v?11-L:10);r++)for(let c=0;c<(v?10:11-L);c++){let ok=true,hits=0;
    for(let k=0;k<L;k++){const rr=r+(v?k:0),cc=c+(v?0:k);if(blocked(rr,cc)){ok=false;break}if(B.shot[rr][cc]===2)hits++}
    if(!ok)continue;const w=1+hits*20;for(let k=0;k<L;k++){const rr=r+(v?k:0),cc=c+(v?0:k);if(!B.shot[rr][cc])H[rr*10+cc]+=w}}
  let m=-1,best=[];for(let i=0;i<100;i++){if(B.shot[i/10|0][i%10])continue;if(H[i]>m){m=H[i];best=[i]}else if(H[i]===m)best.push(i)}
  const k=best[Math.random()*best.length|0];return[k/10|0,k%10]}
// easy: random shots, follows up a hit only half the time · normal: hunt on a checkerboard, then finish the ship · hard: probability map
function bPick(B){if(S.diff==='hard')return bDensity(B);const easy=S.diff==='easy',hs=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(B.shot[r][c]===2&&!bSunk(B,B.g[r][c]))hs.push([r,c]);
  const isH=(r,c)=>r>=0&&r<10&&c>=0&&c<10&&B.shot[r][c]===2&&!bSunk(B,B.g[r][c]);
  if(hs.length&&!(easy&&Math.random()<.5)){const cand=new Map();for(const[r,c]of hs)for(const[dr,dc]of[[0,1],[0,-1],[1,0],[-1,0]]){const a=r+dr,b=c+dc;
      if(a<0||a>9||b<0||b>9||B.shot[a][b])continue;const k=a*10+b;cand.set(k,(cand.get(k)||0)+1+(isH(r-dr,c-dc)?3:0))}
    if(cand.size){let m=Math.max(...cand.values());const t=[...cand].filter(x=>x[1]===m);const k=t[Math.random()*t.length|0][0];return[k/10|0,k%10]}}
  let all=[],par=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(!B.shot[r][c]){all.push([r,c]);if((r+c)%2===0)par.push([r,c])}
  const L=par.length&&!easy?par:all;return L[Math.random()*L.length|0]}
async function battleship(done){
  const{me,opp,pl}=duelPair();
  // online: each player places their own fleet, then the two fleets are swapped; every shot is sent to the opponent
  const human=me.me;let E=fleetNew(),M=fleetNew(),winner=-1,last=null;
  const shipEl=()=>s=>{const L=s.len,x=BX+(s.c+(s.v?0:(L-1)/2))*BD,y=BX+(s.r+(s.v?(L-1)/2:0))*BD;
    return shipSVG(s.name,L,'sh',`data-i="${s.i}" style="--len:${L};--rot:${s.v?90:0}deg;--x:${x};--y:${y}"`)};
  const cells=(B,id)=>{let h='';for(let r=0;r<10;r++)for(let c=0;c<10;c++){const v=B.shot[r][c];h+=`<div data-r="${r}" data-c="${c}">${v?`<i class="mk ${v===2?'hit':'miss'}${last&&last[0]===B&&last[1]===r&&last[2]===c?' new':''}"></i>`:''}</div>`}$(id).innerHTML=h};
  const paint=(reveal)=>{
    $('#bEs').innerHTML=E.ships.filter(s=>reveal||s.hits>=s.len).map(shipEl()).join('');
    $('#bMs').innerHTML=M.ships.map(shipEl()).join('');cells(E,'#bEc');cells(M,'#bMc');
    const left=B=>B.ships.filter(s=>s.hits<s.len).length;
    stripTag(me,left(M)+'/'+M.ships.length+' ships');stripTag(opp,left(E)+'/'+E.ships.length+' ships')};
  for(const id of ['#bE','#bM'])if(!$(id+'>svg'))$(id).insertAdjacentHTML('afterbegin',bSVG());
  show('s-ship');stripDuel(pl);$('.bstage').classList.add('placing');$('#bact').innerHTML='';$('#bE').classList.add('dim');$('#bEc').classList.remove('fire');paint();
  $('#bmsg').textContent='Place your fleet';$('#bhint').textContent='Drag your ships to move them · tap a ship to rotate it';
  $('#bact').innerHTML='<button class="pill" id="bsh">Shuffle</button><button class="pill" id="bgo" style="background:#ffd23f">Start battle</button>';
  const regrid=B=>{B.g.forEach(r=>r.fill(-1));B.ships.forEach(s=>{for(let k=0;k<s.len;k++)B.g[s.r+(s.v?k:0)][s.c+(s.v?0:k)]=s.i})};
  const fits=(s,r,c,v)=>{if(r<0||c<0||(v?r+s.len>10||c>9:r>9||c+s.len>10))return false;
    for(let k=0;k<s.len;k++){const o=M.g[r+(v?k:0)][c+(v?0:k)];if(o>=0&&o!==s.i)return false}return true};
  const mc=$('#bMc'),ms=$('#bMs');let drag=null;
  const cellAt=e=>{const R=mc.getBoundingClientRect();return[Math.floor((e.clientY-R.top)/R.height*10),Math.floor((e.clientX-R.left)/R.width*10)]};
  const mv=e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;if(!drag.moved)return;
    const[r,c]=cellAt(e),s=drag.s,nr=r-drag.dr,nc=c-drag.dc;if((nr!==s.r||nc!==s.c)&&fits(s,nr,nc,s.v)){s.r=nr;s.c=nc;regrid(M);paint()}};
  const up=()=>{if(drag&&!drag.moved){const s=drag.s,v=!s.v;
      for(const[r,c]of[[s.r,s.c],[Math.min(s.r,10-s.len),Math.min(s.c,10-s.len)],[Math.min(s.r,10-s.len),s.c],[s.r,Math.min(s.c,10-s.len)]])
        if(fits(s,r,c,v)){s.r=r;s.c=c;s.v=v;regrid(M);paint();drag=null;return}
      toast('No room to rotate there')}drag=null};
  onCleanup(()=>{ms.onpointerdown=null;$('#bEc').onclick=null});
  ms.classList.add('place');
  ms.onpointerdown=e=>{const el=e.target.closest('.sh');if(!el)return;e.preventDefault();const s=M.ships[+el.dataset.i],[r,c]=cellAt(e);drag={s,dr:r-s.r,dc:c-s.c,x:e.clientX,y:e.clientY,moved:false}};
  listen(window,'pointermove',mv);listen(window,'pointerup',up);
  if(human)await new Promise(res=>{$('#bsh').onclick=()=>{M=fleetNew();paint()};$('#bgo').onclick=res;S.key=e=>{if(e.key==='Enter'||e.key===' ')res()}});
  ms.classList.remove('place');ms.onpointerdown=null;
  S.key=null;$('#bact').innerHTML='';
  const pack=B=>B.ships.map(s=>[s.r,s.c,s.v?1:0]),unpack=a=>{const B=fleetNew();a.forEach(([r,c,v],i)=>{const s=B.ships[i];s.r=r;s.c=c;s.v=!!v});regrid(B);return B};
  if(online()){netSend('fleet',pack(M),me);
    if(!owned(opp)){$('#bmsg').textContent='Waiting for '+opp.name+' to place their fleet…';$('#bhint').textContent='';E=unpack(await netAct('fleet',opp,null,()=>pack(fleetNew())))}}
  $('.bstage').classList.remove('placing');$('#bact').innerHTML='';$('#bE').classList.remove('dim');$('#bhint').textContent='Fire at the big board · your own fleet is on the small one';
  const nm=(r,c)=>'ABCDEFGHIJ'[r]+(c+1);
  let turn=duelFirst(me,opp);
  while(winner<0){
    let B,r,c,who=pl[turn];stripOn(who);
    if(turn===0&&!human){B=E;$('#bmsg').textContent=who.name+' is aiming…';await sleep(900);[r,c]=bPick(E)}
    else if(turn===0){B=E;$('#bmsg').textContent='Your turn — tap a square to fire!';$('#bEc').classList.add('fire');
      [r,c]=await new Promise(res=>{$('#bEc').onclick=ev=>{const d=ev.target.closest('[data-r]');if(!d)return;const a=+d.dataset.r,b=+d.dataset.c;if(E.shot[a][b])return;res([a,b])}});
      $('#bEc').onclick=null;$('#bEc').classList.remove('fire');buzz();netSend('shot',[r,c],me)}
    else{B=M;$('#bmsg').textContent=who.name+' is aiming…';if(owned(who)){await sleep(900);[r,c]=bPick(M)}else[r,c]=await netAct('shot',who,null,()=>bPick(M))}
    const o=bFire(B,r,c);last=[B,r,c];paint();
    $('#bmsg').textContent=`${who.name} → ${nm(r,c)}: `+(o.hit?(o.sunk?`sunk the ${o.sunk.nm}! Shoot again!`:'Hit! Shoot again!'):'Miss');
    if(bAll(B)){winner=turn;break}
    await sleep(o.hit?800:1100);if(!o.hit)turn=1-turn;
  }
  paint(true);stripOn();$('#bmsg').textContent=wn(pl[winner])+'!';await sleep(2200);
  duelResult(done,me,opp,winner,'Sank the whole fleet!','Fleet sunk','');
}

const thShip=()=>TH(`<path d="M12 56H88L76 76H24Z" fill="#5a6e8a" ${sk(4)}/><rect x="36" y="38" width="28" height="18" rx="4" fill="#fff" ${sk(2.5)}/><rect x="46" y="24" width="8" height="14" rx="2" fill="#ef4b4b" ${sk(2.5)}/><path d="M10 86q10-8 20 0t20 0t20 0t20 0" fill="none" ${sk(2.5)}/>`);
registerGame({id:'ship',title:'Naval Battle',category:'duel',difficulty:3,players:{min:2,max:2},duration:300,modes:{online:true,pausable:true},
  description:'2 players only! Take turns firing — a hit lets you shoot again. Sink every enemy ship to win.',
  controls:{icon:'crosshair',touch:'Drag your ships into place, then tap a square on the enemy board to fire.'},
  run:battleship,
  art:['#3fb6e6',[],()=>bn('ship')]});
