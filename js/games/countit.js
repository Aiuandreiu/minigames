// Count It: animals run across the meadow. Count the ones you are asked for; the closest guess wins.
const CI_LEGS='<g stroke="#1b1b2f" stroke-width="4" stroke-linecap="round"><path d="M30 58v14M44 60v14M60 60v14M72 58v14"/></g>';
const CI={sheep:{n:'sheep',svg:`<svg viewBox="0 0 100 80">${CI_LEGS}<path d="M22 44a12 12 0 0 1 8-18a14 14 0 0 1 22-8a14 14 0 0 1 22 4a12 12 0 0 1 6 20a12 12 0 0 1-12 18a14 14 0 0 1-22 2a14 14 0 0 1-20-4a12 12 0 0 1-4-14z" fill="#fff" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/><ellipse cx="84" cy="36" rx="11" ry="13" fill="#3b3550" stroke="#1b1b2f" stroke-width="4"/><circle cx="88" cy="33" r="2.5" fill="#fff"/></svg>`},
  pig:{n:'pigs',svg:`<svg viewBox="0 0 100 80">${CI_LEGS}<path d="M14 40q-8-6-4-12" fill="none" stroke="#1b1b2f" stroke-width="4" stroke-linecap="round"/><ellipse cx="46" cy="44" rx="34" ry="21" fill="#ffadc6" stroke="#1b1b2f" stroke-width="4"/><circle cx="78" cy="36" r="15" fill="#ffadc6" stroke="#1b1b2f" stroke-width="4"/><path d="M73 23l4-11 7 10" fill="#ff8fb3" stroke="#1b1b2f" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="90" cy="40" rx="6" ry="5" fill="#ff8fb3" stroke="#1b1b2f" stroke-width="3"/><circle cx="79" cy="32" r="2.5" fill="#1b1b2f"/></svg>`}};
async function countIt(done){
  const P=S.players,pts=zeroPts(),r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),st=openMini('hash','Count It','#8fd16a');
  // later rounds add a second kind of animal you must NOT count
  const ROUNDS=seeded(()=>[{t:'sheep',n:r(6,10),d:0},{t:'sheep',n:r(10,15),d:0},{t:'pig',n:r(7,12),d:r(4,7)},{t:'sheep',n:r(12,18),d:r(6,10)}]);
  st.innerHTML=`<div class="meadow" id="mead"></div><div class="cguess" id="cig" hidden><div class="cnum" id="cnum">?</div><div class="keypad" id="ckp">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button class="mg-btn${k==='✓'?' ok':''}">${k}</button>`).join('')}</div></div>`;
  const mead=$('#mead'),gbox=$('#cig'),num=$('#cnum'),msg=t=>$('#mmsg').textContent=t;
  let anims=[];onCleanup(()=>anims.forEach(a=>a.cancel()));
  for(let k=0;k<ROUNDS.length;k++){
    const R0=ROUNDS[k],other=R0.t==='sheep'?'pig':'sheep',kinds=seeded(()=>shuffle([...Array(R0.n).fill(R0.t),...Array(R0.d).fill(other)])),span=4.5+kinds.length*.17;
    tagPts(pts);mead.hidden=false;gbox.hidden=true;mead.innerHTML='';
    msg(`Round ${k+1} of ${ROUNDS.length}: count the ${CI[R0.t].n}!`);await sleep(1600);
    // send them across at random heights, speeds and start times
    let end=0;anims=seeded(()=>kinds.map(t=>{const e=document.createElement('div'),w=rand(8,11),dur=rand(2.2,3.6)*1000,at=rand(0,span)*1000;
      e.className='crit';e.style.cssText=`top:${rand(26,78)}%;--w:${w};z-index:${Math.round(w*10)}`;e.innerHTML=CI[t].svg;mead.appendChild(e);end=Math.max(end,at+dur);
      return e.animate([{left:'-15%'},{left:'105%'}],{duration:dur,delay:at,fill:'both'})}));
    await sleep(end+300);mead.hidden=true;gbox.hidden=false;
    // guessing: type your number, bots lock theirs in over the first few seconds
    let typed='';num.textContent='?';msg(`How many ${CI[R0.t].n}?`);
    const sd=lvl(Math.max(1.3,R0.n*.22),Math.max(.8,R0.n*.12),Math.max(.4,R0.n*.05));
    const R=answerRound(9,()=>{let g=R0.n+Math.round(gauss()*sd);if(R0.d&&Math.random()<lvl(.35,.12,0))g+=r(1,3); // easy bots sometimes count the wrong animals too
        return{t:rand(2,6),v:Math.max(0,g)}},a=>stripTag(a.p,'locked'));
    const lock=()=>{if(typed===''||!R.me(+typed))return;buzz();gbox.classList.add('done');msg('Locked in! Waiting for the others…')};
    const key=x=>{if(gbox.classList.contains('done'))return;if(x==='✓')return lock();if(x==='⌫')typed=typed.slice(0,-1);else if(typed.length<2)typed=(typed+x).replace(/^0(?=\d)/,'');num.textContent=typed||'?';buzz()};
    [...$('#ckp').children].forEach(b=>b.onpointerdown=e=>{e.preventDefault();key(b.textContent)});
    S.key=e=>{if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('⌫');else if(e.key==='Enter')key('✓')};
    const res=await R.wait;S.key=null;gbox.classList.remove('done');
    // closest guess scores the most; equal guesses score the same; an exact count earns 2 extra
    const err=x=>x.v===undefined?Infinity:Math.abs(x.v-R0.n);
    res.forEach(x=>{const e=err(x);if(e===Infinity){stripTag(x.p,'no guess','no');return}
      pts[x.p.id]+=P.length-res.filter(y=>err(y)<e).length+(e===0?2:0);stripTag(x.p,x.v+(e===0?' ✓':''),e===0?'ok':'')});
    num.textContent=R0.n;msg(`There were ${R0.n} ${CI[R0.t].n}!`);await sleep(2300);
  }
  done(byPts(pts));
}

const thCount=()=>TH(`<rect x="8" y="16" width="84" height="68" rx="14" fill="#8fd16a" ${sk(4)}/><g transform="translate(14 28) scale(.72)">${CI.sheep.svg.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`);
registerGame({id:'count',title:'Count It',category:'ffa',difficulty:2,players:{min:2,max:8},duration:60,modes:{online:true},
  description:'Animals run across the meadow. Count the ones you are asked for (watch out, later rounds mix in other animals!). Then type your guess. The closest guess scores the most, and an exact count earns a bonus.',
  controls:{icon:'hand',touch:'Count the animals, then type your number and press ✓.',keyboard:'Count the animals, type the number and press ENTER.'},
  run:countIt,
  art:['#8fd16a',[],thCount]});
