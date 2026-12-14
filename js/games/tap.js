function tapRace(done){
  const P=S.players,prog=Object.fromEntries(P.map(p=>[p.id,0])),fin=[],m=P.find(p=>p.me);
  // bot tap rate (in % of the track per second ÷ 2.2) and how much it wobbles from frame to frame
  const speed=Object.fromEntries(P.filter(p=>p.bot&&owned(p)).map(p=>[p.id,lvl(rand(3.4,5.4),rand(5.5,9),rand(7.6,9.6))])),wob=lvl(.9,.8,.3);
  $('#track').innerHTML=P.map((p,i)=>`<div class="lane${p.me?' me':''}"><span class="nm">${p.name}</span><div class="runner" id="r-${p.id}" style="--c:${pcol(p)}">${av(p,2.2)}</div></div>`).join('');
  show('s-tap');$('#tapmsg').textContent='Tap as fast as you can — first to the flag wins!';
  const render=()=>P.forEach(p=>$('#r-'+p.id).style.setProperty('--p',prog[p.id]/100));
  let over=false,last=performance.now();
  const finish=()=>{if(over)return;over=true;cancelAnimationFrame(S.raf);S.key=null;$('#tapbtn').onpointerdown=null;
    const rest=P.filter(p=>!fin.includes(p)).sort((a,b)=>prog[b.id]-prog[a.id]);
    later(()=>done([...fin,...rest].map(p=>({p,txt:fin.includes(p)?'Finished!':Math.round(prog[p.id])+'% of the way'}))),700)};
  const step=(p,d)=>{if(prog[p.id]>=100)return;prog[p.id]=Math.min(100,prog[p.id]+d);if(prog[p.id]>=100){fin.push(p);stripTag(p,ord(fin.length),fin.length===1?'ok':'');render();if(p.me||fin.length===P.length)finish()}};
  // online: owned players send their progress (a few times a second), everyone else's arrives here
  const sent={};const share=p=>{if(online()&&owned(p)&&(prog[p.id]>=100||prog[p.id]-(sent[p.id]||0)>=2)){sent[p.id]=prog[p.id];netSend('pr',prog[p.id],p)}};
  netOn('pr',(p,v)=>{if(v>prog[p.id])step(p,v-prog[p.id]);render()});
  const loop=t=>{const dt=(t-last)/1000;last=t;P.filter(p=>p.bot&&owned(p)).forEach(p=>{step(p,speed[p.id]*dt*(1-wob/2+Math.random()*wob)*2.2);share(p)});render();if(!over)S.raf=requestAnimationFrame(loop)};
  const tap=()=>{if(over)return;buzz();step(m,2.4);share(m);render()};
  $('#tapbtn').onpointerdown=tap;S.key=e=>{if(e.code==='Space'||e.key==='Enter')tap()};
  render();S.raf=requestAnimationFrame(loop);
}

const thTap=()=>TH(`<circle cx="50" cy="56" r="32" fill="#ffd23f" ${sk(4)}/><circle cx="50" cy="56" r="18" fill="#fff0a8" ${sk(2.5)}/><path d="M18 24L26 32M50 12V22M82 24L74 32" fill="none" ${sk(2.5)}/>`);
registerGame({id:'tap',title:'Sprint Tap',category:'ffa',difficulty:1,players:{min:2,max:8},duration:15,modes:{online:true},
  description:'Tap as fast as you can. First to the flag wins!',
  controls:{icon:'hand',touch:'Tap the button as fast as you can to run!',keyboard:'Press SPACE as fast as you can to run!',gamepad:'Press A as fast as you can to run!'},
  run:tapRace,
  art:['#6fd08c',[],()=>bn('tap')]});
