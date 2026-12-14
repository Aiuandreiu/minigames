// Simon Sequence: watch a growing pattern on four pads and repeat it. The longest streak wins.
const SIMON=[['#ef4b4b','#ffb0b0'],['#3a78f0','#b3d0ff'],['#2fb35e','#a6efc0'],['#ffc928','#fff0a8']];
async function simonSays(done){
  const P=S.players,me=meP(),st=openMini('brain','Simon Sequence','#9b8cff');
  st.innerHTML=`<div class="simon" id="spads">${SIMON.map((c,i)=>`<button class="spad" style="--c:${c[0]};--l:${c[1]}"><small>${i+1}</small></button>`).join('')}</div>`;
  const pads=[...st.querySelectorAll('.spad')],box=$('#spads'),msg=t=>$('#mmsg').textContent=t;
  // how long a pattern each bot can hold in its head; it starts slipping around that length
  const cap=Object.fromEntries(P.filter(p=>p.bot&&owned(p)).map(p=>[p.id,lvl(rand(3.5,6.5),rand(6,9.5),rand(9.5,14))]));
  const best=Object.fromEntries(P.map(p=>[p.id,0])),alive=new Set(P),MAX=20,seq=seeded(()=>[Math.random()*4|0,Math.random()*4|0]);
  const tagAll=()=>P.forEach(p=>{stripTag(p,alive.has(p)?'streak '+best[p.id]:'out · '+best[p.id],alive.has(p)?'':'no');stripOut(p,!alive.has(p))});
  const flash=(i,ms)=>{const b=pads[i];b.classList.add('lit');later(()=>b.classList.remove('lit'),ms)};
  let input=null;
  const press=i=>{if(!input)return;buzz();flash(i,170);input(i)};
  pads.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();press(i)});
  S.key=e=>{const i='1234'.indexOf(e.key);if(i>=0)press(i)};
  tagAll();msg('Watch the pattern…');await sleep(900);
  for(let L=3;L<=MAX&&alive.size;L++){
    seq.push(seeded(()=>Math.random()*4|0));
    const was=new Set(alive);
    if(alive.has(me)){
      box.classList.add('watch');msg(`Watch… (${L})`);await sleep(450);
      const sp=Math.max(300,620-L*24);
      for(const i of seq){flash(i,sp*.62);await sleep(sp)}
      box.classList.remove('watch');msg('Your turn!');
      // you have 4 seconds for each press
      const ok=await new Promise(res=>{let k=0,to;const stop=v=>{input=null;cancelLater(to);res(v)},arm=()=>{cancelLater(to);to=later(()=>stop(false),4000)};
        input=i=>{if(i!==seq[k])return stop(false);if(++k===seq.length)stop(true);else arm()};arm()});
      if(ok){best[me.id]=L;msg('Nice!')}else{alive.delete(me);box.classList.add('bad');later(()=>box.classList.remove('bad'),500);msg(`Wrong pad! Your streak: ${best[me.id]}`)}
    }else{msg(`The others keep going… (${L})`)}
    // each bot repeats this length or slips, depending on its memory
    P.forEach(p=>{if(p.bot&&owned(p)&&alive.has(p)){if(Math.random()<1/(1+Math.exp((L-cap[p.id])*1.5)))best[p.id]=L;else alive.delete(p)}});
    // online: everyone still in reports whether they got this length right
    if(online()){if(alive.has(me))msg('Nice! Waiting for the others…');
      const g=await netGather('L'+L,Object.fromEntries(P.filter(p=>owned(p)&&was.has(p)).map(p=>[p.id,alive.has(p)])),4000*L+15000,false,P.filter(p=>was.has(p)));
      P.forEach(p=>{if(!owned(p)&&was.has(p)){if(g[p.id])best[p.id]=L;else alive.delete(p)}})}
    tagAll();
    await sleep(alive.has(me)?750:alive.size?650:900);
  }
  done([...P].sort((a,b)=>best[b.id]-best[a.id]).map(p=>({p,txt:best[p.id]?'Streak of '+best[p.id]:'No streak'})));
}

const thSimon=()=>TH(`<rect x="14" y="14" width="72" height="72" rx="16" fill="#2b2d42" ${sk(4)}/>${SIMON.map((c,i)=>`<rect x="${i%2?52:22}" y="${i<2?22:52}" width="26" height="26" rx="7" fill="${i===2?c[1]:c[0]}" ${sk(2.5)}/>`).join('')}`);
registerGame({id:'simon',title:'Simon Sequence',category:'ffa',difficulty:2,players:{min:2,max:8},duration:60,modes:{online:true},
  description:'Watch the pads light up, then repeat the pattern. It gets one step longer every round. One wrong pad and you are out. The longest streak wins!',
  controls:{icon:'hand',touch:'Watch the pads light up, then tap them in the same order.',keyboard:'Watch the pads light up, then press 1–4 in the same order.',gamepad:'Watch the pads light up, then press A, B, X, Y (pads 1–4) in the same order.',gamepadKeys:{a:'1',b:'2',x:'3',y:'4'}},
  run:simonSays,
  art:['#9b8cff',[],thSimon]});
