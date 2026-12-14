// Party World app: hub, free play, run flow (loaded after every game file)
// ---- branding & points
const PTS=[10,7,5,3,3,3,3];
const LOGO=['#3b9cf5','#ff5c93','#ffb02e','#3ecf6e','#a66bff'];
const rainbow=t=>[...t].map((c,i)=>c===' '?' ':`<b style="color:${LOGO[i%LOGO.length]}">${c}</b>`).join('');
$('#logo1').innerHTML=$('#logo2').innerHTML=rainbow('PARTY')+'<br>'+rainbow('WORLD!')+'<small>MINIGAME PARTY</small>';
// ---- games
// games, categories, online support and party lists all come from the registry (js/registry.js)
const raceList=()=>Games.party(online());
const ITEMS_N=Games.items().length;
const MODES=[
 {id:'board',t:'Board Party',s:'Roll the dice, race round the board and play a minigame every turn.',meta:['users','2–4'],meta2:['clock','20–40 min'],c:'#e89a16',tint:'#fff0d0',soon:1,art:['linear-gradient(#e4f7c2,#a9df86)',[['flag',14,14,1.6],['star',86,14,1.6]]]},
 {id:'team',t:'Team Trials',s:'Pair up for co-op and team-versus challenges.',meta:['users','4'],meta2:['clock','10–20 min'],c:'#3b8de8',tint:'#e3f1fd',soon:1,art:['linear-gradient(#cfeaff,#a3d2f5)',[['sparkles',14,14,1.6],['swords',86,14,1.6]]]},
 {id:'roulette',t:'Party Roulette',s:'Minigames back to back in a random order. Points add up to crown a winner!',meta:['users','1–8'],meta2:['clock','~15 min'],c:'#2fa95a',tint:'#e1f6e8',art:['linear-gradient(#d4f6c4,#a4e5b0)',[['star',14,14,1.6],['timer',86,14,1.6]]]},
 {id:'free',t:'Free Play',s:'Pick any minigame and play it as often as you like.',meta:['users','1–8'],meta2:['gamepad-2',ITEMS_N+' games'],c:'#d63f93',tint:'#fde4f1',art:['linear-gradient(#fbd3ea,#f2aad6)',[['flag',14,14,1.6],['trophy',86,14,1.6],['dices',14,86,1.6],['target',86,86,1.6]]]},
];
// mode card art: drawn scenes with the game's own characters (poses: 0 wave, 2 stand, 3 fist, 5 cheer, 7 peace, 9 thumbs up)
const CH={r:'#e8514f',b:'#3b8de8',g:'#3ebd6a',y:'#f0b429'};
const chr=(c,pose,x,b,w,flip)=>{const u=poseURL(pose,CH[c]);return u?`<img class="mch" alt="" src="${u}" style="left:${x}%;bottom:${b}%;width:${w}%${flip?';transform:translateX(-50%) scaleX(-1)':''}">`:''};
const MODE_ART={
 board:()=>`<svg class="mpath" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-5 70 C20 60 15 45 45 45 S85 35 70 20 S95 8 105 8" fill="none" stroke="#fff6e0" stroke-width="12" stroke-linecap="round"/><path d="M-5 70 C20 60 15 45 45 45 S85 35 70 20 S95 8 105 8" fill="none" stroke="#f3c97a" stroke-width="12" stroke-dasharray="1 7"/></svg><span class="mdie">${dieSVG(5)}</span>${chr('y',0,78,-2,34,1)}${chr('g',3,57,-2,36)}${chr('b',2,37,-2,38)}${chr('r',0,17,-2,40)}`,
 team:()=>`${chr('y',5,20,-2,40)}${chr('y',7,40,-2,42)}${chr('g',5,62,-2,42,1)}${chr('g',9,82,-2,40,1)}`,
 roulette:()=>`${chr('r',5,15,24,32)}${chr('b',5,38,32,32)}${chr('g',5,62,32,32,1)}${chr('y',5,85,24,32,1)}<span class="mwheel"></span>`,
 free:()=>`${chr('b',9,50,-2,74)}`};
// ---- modals
const DIFFNOTE={easy:'Bots are slow, sloppy and forgetful. Good for little ones.',normal:'Bots play a fair, balanced game.',hard:'Bots react fast, aim true, remember everything and think ahead.'};
if(store('vib')===false)S.vib=false;
const MODAL={
 settings:()=>`<h3>${ic('settings')} Settings</h3><div class="sw"><span>Bot difficulty</span><div class="seg" id="mdiff">${DIFFS.map(([k,t])=>`<button data-d="${k}" class="${S.diff===k?'on':''}">${t}</button>`).join('')}</div></div><p class="diffnote" id="mdnote">${DIFFNOTE[S.diff]}</p><div class="sw"><span>Vibration on tap</span><button class="pill sm" id="mvib">${S.vib?'ON':'OFF'}</button></div><div class="sw"><span>Full screen</span><button class="pill sm" id="mfs">${ic('maximize')} Toggle</button></div><button class="bigbtn b-org" id="mclose">Close</button>`,
 room:()=>`<h3>${ic('wifi')} Party room ${S.code}</h3><p class="roomcode">${S.code}</p><p>Friends open Party World, type this code under <b>Play with friends</b> and press <b>Join</b>. Up to 8 players.</p>${isHost()?'<p>You are the host: you pick the games, and you can add bots with the + button.</p>':'<p>The host picks the games.</p>'}<div class="row"><button class="bigbtn b-blue" id="mcopy">${ic('copy')} Copy invite link</button><button class="bigbtn b-pink" id="mleave">${ic('log-out')} Leave room</button></div><button class="bigbtn b-org" id="mclose">Close</button>`,
 how:()=>`<h3>${ic('circle-help')} How to Play</h3><ul><li><b>Party Roulette:</b> play every minigame in a random order. Points add up!</li><li><b>Free Play:</b> pick any single minigame.</li><li><b>Party room:</b> press <b>Create Party Room</b> and share the 4-letter code. Friends type it and press <b>Join</b>. The host picks the games; greyed-out games are Solo only for now.</li><li><b>Bot difficulty:</b> Easy, Normal or Hard in Settings. It changes how every bot plays: reaction speed, aim, memory and how far ahead they think.</li><li>On a computer you can also use SPACE and ENTER.</li></ul><button class="bigbtn b-org" id="mclose">Got it</button>`};
function openModal(k){$('#mbox').innerHTML=MODAL[k]();$('#modal').classList.add('on');
  $('#mclose').onclick=()=>$('#modal').classList.remove('on');
  if(k==='room'){$('#mleave').onclick=()=>{$('#modal').classList.remove('on');leaveRoom(isHost()?'You closed the room.':'You left the room.')};
    $('#mcopy').onclick=()=>{const u=location.origin+location.pathname+'?room='+S.code;(navigator.share?navigator.share({title:'Party World',text:'Join my Party World room: '+S.code,url:u}):navigator.clipboard.writeText(u).then(()=>toast('Invite link copied!'))).catch(()=>{})}}
  if(k==='settings'){if(isGuest()){$('#mdnote').remove();$('#mdiff').closest('.sw').outerHTML='<p class="diffnote">The host sets the bot difficulty.</p>'}
    $('#mvib').onclick=e=>{S.vib=!S.vib;store('vib',S.vib);e.target.textContent=S.vib?'ON':'OFF'};
    if($('#mdiff'))$('#mdiff').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;S.diff=b.dataset.d;store('botDiff',S.diff);$$('#mdiff button').forEach(x=>x.classList.toggle('on',x===b));$('#mdnote').textContent=DIFFNOTE[S.diff];online()?pushLobby():renderDocks();if($('#s-free').classList.contains('active'))openFree()};
    if(!document.documentElement.requestFullscreen)$('#mfs').closest('.sw').remove();$('#mfs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}}
$('#modal').onclick=e=>{if(e.target.id==='modal')e.target.classList.remove('on')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-modal]');if(b)openModal(b.dataset.modal)});

// ---- home
function renderPick(){keepFocus(renderPick0)}
function renderPick0(){$('#cols').innerHTML=PAL.map((c,i)=>`<button class="cs${i===S.col?' sel':''}" data-i="${i}" style="--c:${c[0]}" aria-label="Colour ${i+1}" aria-pressed="${i===S.col}"></button>`).join('');
  $('#avs').innerHTML=Array.from({length:POSE.n},(_,i)=>{const u=poseURL(i,PAL[S.col][0]);return `<div class="av${i===S.pose?' sel':''}" data-i="${i}" role="button" tabindex="0" aria-label="Character ${i+1}" aria-pressed="${i===S.pose}">${u?`<img alt="" src="${u}">`:''}</div>`}).join('')}
// profile: saved on this device, edited in the pop-up panel; the title screen shows it as a chip
{const p=store('profile');if(p){if(typeof p.name==='string')$('#name').value=p.name.slice(0,10);if(p.pose>=0&&p.pose<POSE.n)S.pose=p.pose;if(p.col>=0&&p.col<PAL.length)S.col=p.col}}
function renderChip(){const p={name:$('#name').value.trim()||'Player',pose:S.pose,ci:S.col};$('#profname').textContent=p.name;$('#profav').innerHTML=av(p,2.6)}
function saveProfile(){store('profile',{name:$('#name').value.trim(),pose:S.pose,col:S.col});renderChip()}
const openProfile=()=>{$('#profile').classList.add('on');setTimeout(()=>$('#name').focus(),50)};
const closeProfile=()=>{$('#profile').classList.remove('on');saveProfile();$('#profchip').focus()};
$('#profchip').onclick=openProfile;$('#profok').onclick=closeProfile;
$('#profile').onclick=e=>{if(e.target.id==='profile')closeProfile()};
$('#profile').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeProfile()}else if(e.key==='Enter'&&e.target.id==='name')closeProfile()};
$('#name').oninput=renderChip;
renderPick();renderChip();
POSE.img.addEventListener('load',()=>{POSE.url={};renderPick();renderChip();if($('#s-hub').classList.contains('active'))renderCards();if(S.players.length){renderDocks();const a=$('.screen.active');if(a&&a.classList.contains('fs')&&a.id!=='s-mode')renderStrip()}});
$('#avs').onclick=e=>{const a=e.target.closest('.av');if(!a)return;S.pose=+a.dataset.i;renderPick();renderChip()};
$('#cols').onclick=e=>{const c=e.target.closest('.cs');if(!c)return;S.col=+c.dataset.i;renderPick();renderChip()};
// the first time, pick a name and character before playing
const needProfile=()=>{if(store('profile'))return false;openProfile();toast('Pick a name and character first');return true};
const mk=()=>({id:'me',name:$('#name').value.trim()||'You',pose:S.pose,ci:S.col,score:0,me:true});
function addBot(){if(S.players.length>=8)return false;
  const pick=(all,used)=>{const f=all.filter(x=>!used.includes(x));return(f.length?f:all)[Math.random()*(f.length?f.length:all.length)|0]};
  const nm=pick(BOTN,S.players.map(q=>q.name)),ci=pick([...PAL.keys()],S.players.map(q=>q.ci)),ps=pick([...Array(POSE.n).keys()],S.players.map(q=>q.pose));
  S.players.push({id:'b'+S.players.length+nm,name:nm,pose:ps,ci,score:0,bot:true});return true}
$('#solo').onclick=()=>{if(needProfile())return;clearT();S.mode='solo';S.code='';S.players=[mk()];for(let i=0;i<S.nbots;i++)addBot();openHub()};
$('#create').onclick=()=>{if(!needProfile())hostRoom()};
$('#join').onclick=()=>{if(needProfile())return;const c=$('#joincode').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length<4)return $('#joincode').focus();joinRoom(c)};
$('#joincode').onkeydown=e=>{if(e.key==='Enter')$('#join').click()};
// a shared link like ...?room=ABCD fills in the code
{const c=new URLSearchParams(location.search).get('room');if(c&&/^[A-Za-z]{4}$/.test(c))$('#joincode').value=c.toUpperCase()}
const guestBlock=()=>{if(isGuest()){toast('The host picks the game');return true}return false};

// ---- dock
function renderDocks(){keepFocus(renderDocks0)}
function renderDocks0(){
  const solo=S.mode==='solo',ctl=solo||isHost(),nb=S.players.filter(p=>p.bot).length;
  const html=S.players.map((p,i)=>`<div class="pcard${p.me?' me':''}" style="--c:${pc(p)[0]};--tint:${pc(p)[1]}">${av(p,S.players.length>5?2.5:3.2)}<div class="tx"><b>${p.name.toUpperCase()}</b>${online()?`<small>${p.id==='host'?'Host':p.bot?'Bot':p.me?'You':'Online'}</small>`:''}</div></div>`).join('')+
   (ctl?`<div class="botctl"><button id="bp" aria-label="Add bot">${ic('plus')}</button><button id="bm" aria-label="Remove bot">${ic('minus')}</button></div>`:'');
  $$('.dockp').forEach(d=>{d.innerHTML=html;d.classList.toggle('many',S.players.length>5);d.classList.toggle('crowd',S.players.length>3)});
  if(ctl){$$('#bp').forEach(b=>b.onclick=()=>{if(addBot()){if(solo)S.nbots=S.players.length-1;solo?renderDocks():pushLobby()}});
    $$('#bm').forEach(b=>b.onclick=()=>{if(solo){if(S.players.length>2){S.players.pop();S.nbots=S.players.length-1;renderDocks()}}else{const i=S.players.map(p=>!!p.bot).lastIndexOf(true);if(i>=0){S.players.splice(i,1);pushLobby()}}})}
  $('#roompill').innerHTML=solo?`${ic('bot')} SOLO · ${S.players.length} PLAYERS · ${diffName().toUpperCase()} BOTS`:`${ic('wifi')} ROOM ${S.code} · ${S.players.length} PLAYERS${nb?' · '+diffName().toUpperCase()+' BOTS':''}`;
  $('#roompill').dataset.modal=online()?'room':'settings';
}

// ---- hub
function openHub(){clearT();if(isHost()){N.inRun=false;toAll({t:'hub'})}S.players.forEach(p=>p.score=0);S.from='hub';renderCards();renderDocks();show('s-hub')}
function renderCards(){keepFocus(renderCards0)}
function renderCards0(){
  $('#cards').innerHTML=MODES.map(m=>`<div class="mcard${m.soon?' soon':''}${S.sel===m.id?' sel':''}" data-id="${m.id}" role="button" tabindex="0" aria-pressed="${S.sel===m.id}"${m.soon?' aria-disabled="true"':''} style="--c:${m.c};--tint:${m.tint}">${scene(m.art[0],m.art[1],MODE_ART[m.id])}${m.soon?`<span class="mlock">${ic('lock')} COMING SOON</span>`:''}<h3>${m.t}</h3><div class="mfoot"><p>${m.s}</p><span class="mmeta">${ic(m.meta[0])} ${m.meta[1]}<span>·</span>${ic(m.meta2[0])} ${m.meta2[1]}</span></div></div>`).join('');
  $('#hubgo').classList.toggle('off',!!MODES.find(x=>x.id===S.sel).soon)}
$('#cards').onclick=e=>{const c=e.target.closest('.mcard');if(!c||guestBlock())return;const m=MODES.find(x=>x.id===c.dataset.id);
  if(m.soon)return toast(m.t+' is coming soon!');if(S.sel===m.id)return startHub();S.sel=m.id;renderCards()};
function startHub(){if(guestBlock())return;if(S.sel==='roulette')go(shuffle(raceList()));else if(S.sel==='free')openFree()}
$('#hubgo').onclick=()=>{if(guestBlock())return;const m=MODES.find(x=>x.id===S.sel);m.soon?toast(m.t+' is coming soon!'):startHub()};

// ---- free play
// [filter, icon, label, colour, short label for phones]
const TABS=[['all','layout-grid','All','#f39a1e','All'],['ffa','users','Free-for-All','#3d86e6','Free'],['1v3','users','1 vs 3','#22aeb0','1v3'],['2v2','users-round','2 vs 2','#3aae4c','2v2'],['duel','swords','Duel','#e2474c','Duel'],['fav','star','Favorites','#f1b316','Favs'],['recent','history','Recent','#8a5ae6','Last']];
// recently played Free Play cards, newest first (saved on this device)
S.recent=store('recent')||[];
const markPlayed=q=>{const ids=[...new Set(q.map(g=>(ITEMS.find(it=>it.members.includes(g))||{}).id).filter(Boolean))];if(!ids.length)return;S.recent=[...ids,...S.recent.filter(x=>!ids.includes(x))].slice(0,8);store('recent',S.recent)};
// the facts shown for a card: players, length, where it can be played, which inputs work
function itemFacts(it){const ms=it.members,mn=Math.min(...ms.map(m=>m.players.min)),mx=Math.max(...ms.map(m=>m.players.max));
  const ds=ms.map(m=>m.duration),lo=Math.min(...ds),hi=Math.max(...ds),t=s=>s<60?s+' s':Math.round(s/60)+' min';
  const inp=[['touch','tap'],['mouse','click'],['keyboard','space'],['gamepad','a']].filter(([d])=>ms.some(m=>m.controls[d]));
  return{players:mn===mx?mn+'':mn+'–'+mx,time:lo===hi?'~'+t(lo):t(lo)+'–'+t(hi),where:it.online?'Solo & online':'Solo only',inputs:inp}}
// why the selected card can't be played right now, if it can't
const whyNot=it=>{if(online()&&!it.online)return it.title+' can only be played solo for now. Leave the room to play it with bots.';const ms=it.members.filter(m=>!Games.blocker(m,{online:online()}));return ms.length?'':Games.blocker(it.members[0],{online:online()})};
const ITEMS=Games.items();
// a card's colour: the first colour in its art background
const artCol=it=>(String(it.art[0]).match(/#[0-9a-f]{3,6}\b/i)||['#e8b04a'])[0];
function openFree(){clearT();if(isHost()){N.inRun=false;toAll({t:'hub',free:1})}S.from='free';if(!ITEMS.find(x=>x.id===S.gsel))S.gsel=ITEMS[0].id;
  $('#fsub').textContent=isGuest()?'The host picks the game • '+S.players.length+' Players':'Choose any game to play! • '+S.players.length+' Players • '+diffName()+' bots';
  renderFree();renderDocks();show('s-free')}
function renderFree(){keepFocus(renderFree0)}
function renderFree0(){
  $('#tabs').innerHTML=TABS.map(t=>`<button class="tab${S.filter===t[0]?' on':''}" data-f="${t[0]}" aria-pressed="${S.filter===t[0]}" aria-label="${t[2]}" style="--tc:${t[3]}">${ic(t[1])}<span class="tl">${t[2]}</span><span class="ts">${t[4]}</span></button>`).join('');
  const q=(S.q||'').trim().toLowerCase();
  let list=S.filter==='recent'?S.recent.map(id=>ITEMS.find(x=>x.id===id)).filter(Boolean):ITEMS.filter(it=>S.filter==='all'||(S.filter==='fav'?S.favs.includes(it.id):it.categories.includes(S.filter)));
  if(q)list=list.filter(it=>(it.title+' '+it.description+' '+it.members.map(m=>m.title).join(' ')).toLowerCase().includes(q));
  S.flist=list;
  const solo=it=>online()&&!it.online;
  // re-rendering the grid would jump back to the top: keep the scroll position
  const gy=$('#ggrid').scrollTop;
  $('#ggrid').innerHTML=list.length?list.map(it=>`<div class="gcard${S.gsel===it.id?' sel':''}${solo(it)?' solo':''}" data-id="${it.id}" style="--gc:${artCol(it)}" role="button" tabindex="0" aria-pressed="${S.gsel===it.id}"${solo(it)?' aria-disabled="true"':''}>${solo(it)?'<span class="ribbon">SOLO ONLY</span>':''}${S.favs.includes(it.id)?`<span class="fav">${ic('star')}</span>`:''}${scene(...it.art)}<h4>${it.title}</h4><small>${ic(CATEGORIES[it.categories[0]].icon)} ${it.members.length>1?it.members.length+' modes':CATEGORIES[it.categories[0]].label}</small></div>`).join(''):`<p class="gempty">${q?`No games match “${esc(S.q.trim())}”.`:S.filter==='recent'?'Games you play show up here.':S.filter==='fav'?'Tap ☆ Add to favorites on a game to keep it here.':'No games here yet.'}</p>`;
  $('#ggrid').scrollTop=gy;
  const g=ITEMS.find(x=>x.id===S.gsel)||ITEMS[0],fv=S.favs.includes(g.id);
  $('#preview').innerHTML=`<h5>GAME PREVIEW</h5>${scene(...g.art)}<h4 style="margin:0;font-size:1.5rem">${g.title}</h4><div>Difficulty: <span class="stars" role="img" aria-label="${g.difficulty} of 3">${[1,2,3].map(i=>ic('star',1.1).replace('class="ic"',i>g.difficulty?'class="ic off"':'class="ic"')).join('')}</span></div>${(f=>`<div class="facts"><span title="Players">${ic('users')} ${f.players}</span><span title="Length">${ic('clock')} ${f.time}</span><span title="Where">${ic(g.online?'wifi':'bot')} ${f.where}</span><span class="inputs" title="Works with">${f.inputs.map(([d,k])=>kp(k,1.5).replace('class="kp"',`class="kp" aria-label="${d}"`)).join('')}</span></div>`)(itemFacts(g))}<div class="ctl">${g.members.length>1?`${ic(g.controls.icon)}<span>${g.members.map(m=>m.group.mode).join(' · ')}</span>`:promptHTML(controlPrompt(g))}</div><p>${g.description}</p>${whyNot(g)?`<p class="whynot">${ic('lock')} ${whyNot(g)}</p>`:''}<button class="pill sm" id="favbtn">${ic('star').replace('class="ic"',fv?'class="ic f"':'class="ic"')} ${fv?'Favorited':'Add to favorites'}</button>`;
  $('#favbtn').onclick=()=>{S.favs=fv?S.favs.filter(x=>x!==g.id):[...S.favs,g.id];store('favs',S.favs);renderFree()};
  $('#freego').classList.toggle('off',solo(g)||isGuest());
}
$('#tabs').onclick=e=>{const t=e.target.closest('.tab');if(t){S.filter=t.dataset.f;$('#ggrid').scrollTop=0;renderFree()}};
$('#fq').oninput=e=>{S.q=e.target.value;$('#ggrid').scrollTop=0;renderFree()};
$('#fq').onkeydown=e=>{if(e.key==='Escape'&&e.target.value){e.stopPropagation();e.target.value='';S.q='';renderFree()}else if(e.key==='Enter'&&S.flist&&S.flist.length){S.gsel=S.flist[0].id;renderFree();e.target.blur()}};
// Random: pick a playable game from the cards shown and bring it into view
$('#frand').onclick=()=>{if(guestBlock())return;const ok=(S.flist&&S.flist.length?S.flist:ITEMS).filter(it=>!whyNot(it)),pool=ok.length>1?ok.filter(it=>it.id!==S.gsel):ok;if(!pool.length)return toast('No playable games here');
  S.gsel=pool[Math.random()*pool.length|0].id;renderFree();const c=$(`.gcard[data-id="${S.gsel}"]`);c&&c.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('#ggrid').onclick=e=>{const c=e.target.closest('.gcard');if(!c)return;if(isGuest())return toast('The host picks the game');const same=S.gsel===c.dataset.id;S.gsel=c.dataset.id;renderFree();if(same)$('#freego').click()};
$('#freego').onclick=()=>{if(guestBlock())return;const it=ITEMS.find(x=>x.id===S.gsel)||ITEMS[0];if(online()&&!it.online)return toast(it.title+' is Solo only for now');
  const ms=it.members.filter(m=>!Games.blocker(m,{online:online()}));if(!ms.length)return toast(Games.blocker(it.members[0],{online:online()}));ms.length>1?openModes(it):go([ms[0]])};
// start games: in a room the host tells everyone
const go=q=>{if(S.from==='free')markPlayed(q);return isHost()?hostRun(q):startRun(q)};
function openModes(it){clearT();S.modeItem=it;$('#modetitle').textContent=it.title;
  $('#modegrid').innerHTML=it.members.map((m,i)=>`<div class="mcd" data-i="${i}" role="button" tabindex="0">${scene(...m.art)}<h4>${m.group.mode}</h4><small>${ic(CATEGORIES[m.category].icon)} ${CATEGORIES[m.category].players}</small><p>${m.description}</p><button class="pill">${ic('gamepad-2')} Play</button></div>`).join('');
  show('s-mode')}
$('#modegrid').onclick=e=>{const c=e.target.closest('.mcd');if(!c)return;const m=S.modeItem.members[+c.dataset.i];{const why=Games.blocker(m,{online:online()});if(why)return toast(why)}go([m])};
$('#fback').onclick=openHub;
$('#hubback').onclick=()=>$('#gback').click();
$('#gback').onclick=()=>{const id=$('.screen.active').id;
  if(online()){if(id==='s-hub'||id==='s-free'||isGuest())return openModal('room');clearT();setNetStatus('');return S.from==='free'?openFree():openHub()}
  if(id==='s-hub'){clearT();show('s-home')}else if(id==='s-free')openHub();else{clearT();S.from==='free'?openFree():openHub()}};

// ---- run flow
function startRun(q){S.queue=q;S.idx=0;S.players.forEach(p=>p.score=0);playRound()}
async function playRound(){
  const g=S.queue[S.idx],race=S.queue.length>1;
  $('#roundlbl').textContent=race?`Round ${S.idx+1} of ${S.queue.length}`:'Get ready!';
  // one session per round: initialize ends any previous game and checks this one may run
  const s=new GameSession(g,{onFinish:order=>netDone(g,order),onFail:()=>online()?netDone(g,S.players.map(p=>({p,txt:'—',k:0}))):(S.from==='free'?openFree():openHub())});
  try{s.initialize()}catch(e){toast(e.message);return S.from==='free'?openFree():openHub()}
  $('#iscene').innerHTML=scene(...g.art);$('#gtitle').textContent=g.title;{const it=ITEMS.find(x=>x.members.includes(g)),f=it&&itemFacts({...it,members:[g]});$('#gfacts').innerHTML=f?`<span>${ic(CATEGORIES[g.category].icon)} ${CATEGORIES[g.category].label}</span><span>${ic('users')} ${f.players}</span><span>${ic('clock')} ${f.time}</span>`:''}$('#ghow').textContent=g.description;$('#count').textContent='';
  introControls(g);show('s-intro');
  const ready=netBeforeRound(g);
  for(const n of [3,2,1]){$('#count').textContent=n;await sleep(900)}
  if(!await ready)return;
  $('#count').textContent='GO!';await sleep(400);
  // online duels are played in pairs: a player without a pair waits for the others
  if(online()&&g.category==='duel'&&!myPair()){show('s-intro');$('#count').textContent='';$('#ghow').textContent='You sit this duel out. Watch the scores!';return netDone(g,[])}
  s.start();
}
// how to play this game on the device in use (updates if the player switches to keyboard or a gamepad)
function introControls(g){$('#gctl').innerHTML=promptHTML(controlPrompt(g))}
Input.onDevice(()=>{if(SESSION&&$('#s-intro').classList.contains('active'))introControls(SESSION.game)});
const badge=i=>`<span class="plc" aria-label="Place ${i+1}">${i===0?ic('trophy'):i<3?ic('medal'):''}<b>${i+1}</b></span>`;
function results(g,order){
  S.key=null;const race=S.queue.length>1;
  // shared result format (session.js): equal k = same place = same points; sat-out players score 0
  const R=normalizeResults(g,order,SESSION&&SESSION.id);S.lastResults=R;if(SESSION&&SESSION.game===g)SESSION.results=R;  // online: the host's final order
  R.entries.forEach(e=>{e.pts=e.place?PTS[e.place-1]||3:0;e.player.score+=e.pts});
  $('#restitle').textContent=g.title;$('#ressub').textContent=race?`Round ${S.idx+1} of ${S.queue.length}`:'Results';
  $('#reslist').innerHTML=R.entries.map((e,i)=>`<div class="rank${e.player.me?' me':''}" style="animation-delay:${i*.12}s"><span class="n">${e.place?badge(e.place-1):'–'}</span><span class="nm">${av(e.player,2.3)} ${e.player.name}<small>${e.label}</small></span>${race?`<span class="pt">+${e.pts}</span>`:''}</div>`).join('');
  // winner callout: first place (or everyone tied for first)
  {const W=R.entries.filter(e=>e.place===1).map(e=>e.player),all=R.entries.length;
   $('#winner').innerHTML=W.length&&W.length<all?`<div class="wavs">${W.slice(0,4).map(p=>av(p,3.6)).join('')}</div><b>${W.length>1?W.map(p=>esc(p.name)).join(' & ')+' tie!':esc(wn(W[0]))+'!'}</b>`:all&&W.length===all?'<b>It&#39;s a draw!</b>':'';
   $('#winner').classList.toggle('me',W.some(p=>p.me))}
  $('#next').innerHTML=race?(S.idx===S.queue.length-1?`${ic('trophy')} Final results`:`Next ${ic('chevron-right')}`):`${ic('rotate-ccw')} Play again`;
  $('#menubtn').style.display=race?'none':'';
  const gw=isGuest();$('#next').style.display=gw?'none':'';if(gw)$('#menubtn').style.display='none';$('#reswait').hidden=!gw;
  show('s-res');
}
$('#next').onclick=()=>{if(isGuest())return;if(S.queue.length===1){S.players.forEach(p=>p.score=0);if(isHost())toAll({t:'next',step:'again',ri:N.ri+1});return playRound()}if(isHost())toAll({t:'next',step:'next',ri:N.ri+1});S.idx++;S.idx>=S.queue.length?final():playRound()};
$('#menubtn').onclick=()=>S.from==='free'?openFree():openHub();
function final(){
  const L=[...S.players].sort((a,b)=>b.score-a.score),cols=['#ffd23f','#d5dde8','#e0985a'],hs=[200,150,110],po=[1,0,2];
  $('#finsub').innerHTML=`${ic('trophy')} ${L[0].name} wins!`;
  $('#podium').innerHTML=po.filter(i=>L[i]).map(i=>`<div class="pod" style="height:${hs[i]/16}rem;background:${cols[i]};animation-delay:${(2-i)*.4}s"><span class="e">${av(L[i],3.4)}</span><b>${L[i].name}</b><span class="t">${L[i].score} pts</span></div>`).join('');
  $('#finlist').innerHTML=L.map((p,i)=>`<div class="rank${p.me?' me':''}"><span class="n">${i+1}</span><span class="nm">${av(p,2.3)} ${p.name}</span><span class="pt">${p.score} pts</span></div>`).join('');
  $('#again').style.display=$('#fmenu').style.display=isGuest()?'none':'';$('#finwait').hidden=!isGuest();
  show('s-final')}
$('#again').onclick=()=>go(shuffle(raceList()));
$('#fmenu').onclick=openHub;
// pause overlay (session.js): resume, restart this round from its intro, or leave
$('#presume').onclick=()=>SESSION&&SESSION.resume();
$('#prestart').onclick=()=>{showPause(false);playRound()};
$('#pquit').onclick=()=>{clearT();S.from==='free'?openFree():openHub()};
hydrate();

// ---- installable app (PWA): offline files + install button
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(()=>{$('#offline').hidden=false}).catch(()=>{}));
{const standalone=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let prompt=null;const btn=$('#install');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;if(!standalone)btn.hidden=false});
 addEventListener('appinstalled',()=>{btn.hidden=true;toast('Party World installed!')});
 if(ios&&!standalone)btn.hidden=false;
 btn.onclick=async()=>{if(prompt){prompt.prompt();const r=await prompt.userChoice;prompt=null;if(r.outcome==='accepted')btn.hidden=true}
   else if(ios){$('#mbox').innerHTML=`<h3>${ic('download')} Install on iPhone / iPad</h3><ul><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow).</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li></ul><button class="bigbtn b-org" id="mclose">Got it</button>`;$('#modal').classList.add('on');$('#mclose').onclick=()=>$('#modal').classList.remove('on')}}}
