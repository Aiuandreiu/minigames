// Colour Word: a colour name is printed in a different ink. Tap the INK colour, not the word.
const CWC=[['RED','#ef4b4b'],['BLUE','#3a8dff'],['GREEN','#2fc266'],['YELLOW','#ffd23f']];
async function colourWord(done){
  const N=10,pts=zeroPts(),st=openMini('palette','Colour Word','#ff8fc8');
  st.innerHTML=`<div class="cw-word" id="cww"></div><div class="mg-ans cw" id="cwa">${CWC.map((c,i)=>`<button class="mg-btn" style="--c:${c[1]}"><small>${i+1}</small>${c[0]}</button>`).join('')}</div>`;
  const box=$('#cwa'),btns=[...box.children],word=$('#cww');
  for(let k=0;k<N;k++){
    tagPts(pts);$('#mmsg').textContent=`Word ${k+1} of ${N}: tap the INK colour`;
    // three words in four are printed in a different colour from what they say
    const[w,ink]=seeded(()=>{const w=Math.random()*4|0;return[w,Math.random()<.75?(w+1+(Math.random()*3|0))%4:w]}),mis=w!==ink;
    box.className='mg-ans cw';btns.forEach(b=>b.className='mg-btn');
    word.textContent=CWC[w][0];word.style.color=CWC[ink][1];
    // bots: reaction time, and how often they get tricked into tapping the word instead of the ink
    const R=answerRound(3.5,()=>({t:lvl(rand(1.1,2.1),rand(.75,1.45),rand(.5,.95)),v:Math.random()>(mis?lvl(.25,.1,.03):lvl(.05,.03,.01))}),tagRes);
    const pick=i=>{if(!btns[i]||!R.me(i===ink))return;buzz();box.classList.add('done');btns[i].classList.add('picked',i===ink?'right':'bad')};
    btns.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();pick(i)});
    S.key=e=>pick('1234'.indexOf(e.key));
    const res=await R.wait;S.key=null;box.classList.add('done');btns[ink].classList.add('right');speedPts(res,pts);
    const f=res.filter(r=>r.v===true).sort((a,b)=>a.t-b.t)[0];
    $('#mmsg').textContent=f?(f.p.me?'You were fastest!':f.p.name+' was fastest!'):'Nobody got it!';
    await sleep(1100);word.textContent='';
  }
  done(byPts(pts));
}

const thColour=()=>TH(`<rect x="10" y="24" width="80" height="52" rx="12" fill="#2b2d42" ${sk(4)}/><text x="50" y="60" text-anchor="middle" font-size="28" font-weight="900" font-family="Arial Rounded MT Bold,Arial,sans-serif" fill="#3a8dff">RED</text>`);
registerGame({id:'colour',title:'Colour Word',category:'ffa',difficulty:2,players:{min:2,max:8},duration:40,modes:{online:true},
  description:'A colour name appears, printed in a different colour. Tap the colour of the INK, not what the word says! Ten words: the fastest right answer scores the most.',
  controls:{icon:'hand',touch:'Tap the colour of the ink.',keyboard:'Press 1–4 to pick the colour of the ink.',gamepad:'Press A, B, X or Y for answers 1–4.',gamepadKeys:{a:'1',b:'2',x:'3',y:'4'}},
  run:colourWord,
  art:['#ff8fc8',[],thColour]});
