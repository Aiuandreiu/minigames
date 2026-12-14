// Party World online rooms (loaded after core.js, before the games).
//
// How it works
// - Peer-to-peer over WebRTC using PeerJS. Its free public server only introduces the devices; game traffic then
//   goes straight between them. The host's device IS the room: room code ABCD = peer id "partyworld-abcd".
// - Star network: every guest talks to the host, and the host relays game messages to everyone else.
// - The host decides everything that has to be the same for everyone: who is in the room, which game is played,
//   the random seed, duel pairings, every bot's actions, and the final results of every round.
// - Each device "owns" some players: itself, plus (on the host) the bots. Only the owner decides what an owned
//   player does and sends it to the others (netAct / netGather / answerRound / stripTag mirroring).
// - Content that must be the same everywhere (questions, the target time, the ball's cup…) is made inside
//   seeded(fn), which swaps Math.random for the round's shared seed while fn runs.
//
// Offline (Solo vs Bots) every helper here falls back to plain local play, so games need no special cases.

const PEERJS_URL='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const ROOM_PREFIX='partyworld-';
const CODE_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ';
const N={peer:null,host:null,conns:new Map(),ri:0,q:new Map(),wait:new Map(),on:new Map(),own:null,pairs:null,res:null,reports:null};

const online=()=>S.mode==='room';
const isHost=()=>online()&&S.role==='host';
const isGuest=()=>online()&&S.role==='guest';
// does this device decide what player p does?
const owned=p=>!online()?(p.me||p.bot):N.own?N.own[p.id]===S.myId:(p.me||(p.bot&&isHost()));
const pById=id=>S.players.find(p=>p.id===id);

// ---- seeded randomness shared by everyone in the room
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function seeded(fn){if(!online()||!N.rng)return fn();const real=Math.random;Math.random=N.rng;try{return fn()}finally{Math.random=real}}
// which player of a duel pair goes first: pair order online, a coin toss offline
const duelFirst=(me,opp)=>online()&&N.pairs?(N.pairs.find(pr=>pr.includes(me.id))||[me.id])[0]===me.id?0:1:Math.random()<.5?0:1;

// ---- loading PeerJS (only when someone creates or joins a room)
let peerLib=null;
const loadPeer=()=>peerLib||(peerLib=new Promise((ok,no)=>{if(window.Peer)return ok();const s=document.createElement('script');s.src=PEERJS_URL;s.onload=ok;s.onerror=()=>{peerLib=null;no(new Error('Could not load the online-play library. Check your internet connection.'))};document.head.appendChild(s)}));
const newCode=()=>Array.from({length:4},()=>CODE_ABC[Math.random()*CODE_ABC.length|0]).join('');
const profile=()=>({name:$('#name').value.trim()||'Player',pose:S.pose,ci:S.col});

// ---- sending
const send=(c,m)=>{try{c&&c.open&&c.send(m)}catch(e){}};
const toAll=(m,except)=>N.conns.forEach((c,id)=>{if(id!==except)send(c,m)});
function netSend(k,d,p){if(!online())return;const m={t:'g',k,d,from:(p||meP()).id,ri:N.ri};isHost()?toAll(m):send(N.host,m)}

// ---- receiving game messages: per round (ri), per kind (k) and per sender, queued until someone asks
const qkey=(k,from)=>k+'|'+from;
function gotGame(m){if(m.ri<N.ri)return;
  if(m.ri>N.ri){(N.future||(N.future=[])).push(m);return}
  const p=pById(m.from);if(!p)return;
  const h=N.on.get(m.k);if(h){h(p,m.d);return}
  const key=qkey(m.k,m.from),w=N.wait.get(key);
  if(w&&w.length){w.shift()(m.d);return}
  if(!N.q.has(key))N.q.set(key,[]);N.q.get(key).push(m.d)}
// next message of kind k from player p (resolves undefined if p leaves the room)
function netNext(k,p){const key=qkey(k,p.id),q=N.q.get(key);if(q&&q.length)return Promise.resolve(q.shift());
  return new Promise(r=>{if(!N.wait.has(key))N.wait.set(key,[]);N.wait.get(key).push(r)})}
// handler for every message of kind k (live progress, taps…). Removed when the round ends.
function netOn(k,fn){N.on.set(k,fn);[...N.q.keys()].filter(x=>x.startsWith(k+'|')).forEach(key=>{const from=key.slice(k.length+1),p=pById(from);(N.q.get(key)||[]).forEach(d=>p&&fn(p,d));N.q.delete(key)})}
// one player's action: the owner works it out (localFn) and tells everyone; the others wait for it.
// If that player leaves mid-game they become a bot and botFn takes over.
async function netAct(k,p,localFn,botFn){
  if(!online()||owned(p)){const v=await localFn();if(online())netSend(k,v,p);return v}
  const v=await netNext(k,p);if(v===undefined&&botFn){const b=await botFn();return b}return v}
// everyone at once: each device sends the values of the players it owns, then waits for all the others.
// vals: {playerId:value} for owned players. Missing players count as `fallback` after `ms`. who: the players to wait for.
async function netGather(k,vals,ms=20000,fallback=null,who=S.players){const out={...vals};if(!online())return out;
  Object.entries(vals).forEach(([id,v])=>netSend(k,v,pById(id)));
  const rest=who.filter(p=>!(p.id in out));
  await Promise.all(rest.map(p=>Promise.race([netNext(k,p),new Promise(r=>later(()=>r(undefined),ms))]).then(v=>{out[p.id]=v===undefined?fallback:v})));
  return out}
function netRoundReset(){N.q.clear();N.on.clear();N.wait.forEach(ws=>ws.forEach(r=>r(undefined)));N.wait.clear();
  const f=N.future||[];N.future=[];f.forEach(gotGame)}

// ---- room screens
function setNetStatus(t){const e=$('#netwait');if(!e)return;e.hidden=!t;$('#netwaitt').textContent=t||''}
function leaveRoom(msg){const was=online();N.leaving=true;try{N.peer&&N.peer.destroy()}catch(e){}
  N.peer=null;N.host=null;N.conns.clear();N.own=N.pairs=N.res=N.reports=null;N.leaving=false;
  S.mode='solo';S.role=null;S.code='';setNetStatus('');clearT();show('s-home');if(was&&msg)toast(msg)}
const lobbyMsg=()=>({t:'lobby',players:S.players.map(({id,name,pose,ci,bot})=>({id,name,pose,ci,bot:!!bot})),diff:S.diff,code:S.code});
// player objects are updated in place: a running game keeps references to them
function applyLobby(m){const old=new Map(S.players.map(p=>[p.id,p]));
  S.players=m.players.map(q=>Object.assign(old.get(q.id)||{score:0},q,{me:q.id===S.myId,bot:!!q.bot,remote:!q.bot&&q.id!==S.myId}));
  S.diff=m.diff;S.code=m.code;renderDocks();const a=$('.screen.active');if(a&&a.classList.contains('fs')&&a.id!=='s-mode')renderStrip();if(a&&a.id==='s-free')$('#fsub').textContent='Host picks the game • '+S.players.length+' Players'}
const pushLobby=()=>{if(!isHost())return;toAll(lobbyMsg());renderDocks();const a=$('.screen.active');if(a&&a.classList.contains('fs')&&a.id!=='s-mode')renderStrip()};

// ---- host
async function hostRoom(){
  setNetStatus('Opening a room…');
  try{await loadPeer()}catch(e){setNetStatus('');return toast(e.message)}
  const open=code=>new Promise((ok,no)=>{const peer=new Peer(ROOM_PREFIX+code.toLowerCase());
    peer.on('open',()=>ok(peer));peer.on('error',e=>{peer.destroy();no(e)})});
  let peer,code;for(let i=0;i<4&&!peer;i++){code=newCode();try{peer=await open(code)}catch(e){if(e.type!=='unavailable-id'){setNetStatus('');return toast('Could not open a room: '+(e.type==='network'||e.type==='server-error'?'no connection to the online server.':e.message||e.type))}}}
  if(!peer){setNetStatus('');return toast('Could not open a room. Try again.')}
  clearT();N.peer=peer;S.mode='room';S.role='host';S.code=code;S.myId='host';
  S.players=[{id:'host',...profile(),score:0,me:true}];setNetStatus('');
  peer.on('connection',c=>{
    c.on('data',m=>hostGot(c,m));
    c.on('close',()=>hostLost(c));c.on('error',()=>hostLost(c))});
  peer.on('disconnected',()=>{if(!N.leaving)try{peer.reconnect()}catch(e){}});
  openHub();toast('Room '+code+' is open! Share the code.')}
function hostGot(c,m){
  if(m.t==='hello'){
    if(S.players.length>=8){send(c,{t:'full'});return setTimeout(()=>c.close(),300)}
    if(N.inRun){send(c,{t:'busy'});return setTimeout(()=>c.close(),300)}
    const id='p'+(N.nextId=(N.nextId||0)+1);c.pid=id;N.conns.set(id,c);
    const taken=S.players.map(p=>p.ci),ci=taken.includes(m.prof.ci)?[...PAL.keys()].find(i=>!taken.includes(i))??m.prof.ci:m.prof.ci;
    // a new human replaces a bot if the room is full of bots
    S.players.push({id,name:String(m.prof.name||'Player').slice(0,10),pose:m.prof.pose|0,ci,score:0,remote:true});
    send(c,{t:'welcome',you:id});pushLobby();toast(S.players.at(-1).name+' joined!');return}
  if(!c.pid)return;
  // a guest may only speak for itself and for the bots it plays (a duel opponent)
  if(m.t==='g'){if(m.from!==c.pid&&!(N.own&&N.own[m.from]===c.pid))return;toAll(m,c.pid);gotGame(m);return}
  if(m.t==='rep')hostReport(c.pid,m)}
function hostLost(c){if(!c.pid||!N.conns.has(c.pid))return;N.conns.delete(c.pid);const p=pById(c.pid);if(!p)return;
  if(N.inRun){p.remote=false;p.bot=true;if(N.own)Object.keys(N.own).forEach(k=>{if(N.own[k]===c.pid)N.own[k]='host'});
    toast(p.name+' left. A bot takes over.');toAll({t:'gone',id:p.id});
    N.wait.forEach((ws,key)=>{if(key.endsWith('|'+p.id)){ws.forEach(r=>r(undefined));N.wait.delete(key)}});
    if(N.reports)hostReport(null)}
  else{S.players=S.players.filter(q=>q!==p);toast(p.name+' left the room')}
  pushLobby()}

// ---- guest
async function joinRoom(code){
  code=code.toUpperCase();setNetStatus('Joining room '+code+'…');
  try{await loadPeer()}catch(e){setNetStatus('');return toast(e.message)}
  const peer=new Peer();
  peer.on('error',e=>{if(N.leaving)return;setNetStatus('');
    if(e.type==='peer-unavailable')toast('No room with code '+code+'. Check the code.');
    else toast('Connection problem: '+(e.type||e.message));
    if(!N.host||!N.host.open){try{peer.destroy()}catch(_){}if(S.role==='guest')leaveRoom()}});
  peer.on('open',()=>{const c=peer.connect(ROOM_PREFIX+code.toLowerCase(),{reliable:true});
    const to=setTimeout(()=>{if(!c.open){setNetStatus('');toast('No answer from room '+code+'.');try{peer.destroy()}catch(_){}}},12000);
    c.on('open',()=>{clearTimeout(to);send(c,{t:'hello',prof:profile()})});
    c.on('data',m=>guestGot(c,peer,code,m));
    c.on('close',()=>{if(!N.leaving&&S.role==='guest')leaveRoom('The host closed the room.')})})}
function guestGot(c,peer,code,m){
  if(m.t==='full'||m.t==='busy'){setNetStatus('');toast(m.t==='full'?'That room is full (8 players).':'That room is in the middle of a game. Try again in a moment.');N.leaving=true;try{peer.destroy()}catch(_){}N.leaving=false;return}
  if(m.t==='welcome'){clearT();N.peer=peer;N.host=c;S.mode='room';S.role='guest';S.code=code;S.myId=m.you;setNetStatus('');S.players=[];openHub();toast('Joined room '+code+'!');return}
  if(m.t==='lobby')return applyLobby(m);
  if(m.t==='g')return gotGame(m);
  if(m.t==='run')return guestRun(m);
  if(m.t==='res')return showNetResults(m);
  if(m.t==='next')return netNextStep(m);
  if(m.t==='hub'){clearT();setNetStatus('');return m.free?openFree():openHub()}
  if(m.t==='gone'){const p=pById(m.id);if(p){p.remote=false;p.bot=true;toast(p.name+' left. A bot takes over.');
    N.wait.forEach((ws,key)=>{if(key.endsWith('|'+p.id)){ws.forEach(r=>r(undefined));N.wait.delete(key)}})}}}

// ---- starting games: the host picks, everyone plays
// pairs for duel games: humans play humans; an odd human out plays a bot; spare players sit out
function makePairs(){const H=shuffle(S.players.filter(p=>!p.bot)),B=shuffle(S.players.filter(p=>p.bot)),pairs=[];
  while(H.length>=2)pairs.push([H.shift().id,H.shift().id]);
  if(H.length&&B.length)pairs.push(shuffle([H.shift().id,B.shift().id]));
  if(!pairs.length&&B.length>=2)pairs.push([B.shift().id,B.shift().id]);
  return pairs}
function ownersFor(g,pairs){const own={};S.players.forEach(p=>own[p.id]=p.bot?'host':p.id);
  if(g.category==='duel'&&pairs)pairs.forEach(pr=>{const h=pr.find(id=>!pById(id).bot);if(h)pr.forEach(id=>{if(pById(id).bot)own[id]=h})});
  return own}
function hostRun(queue){N.inRun=true;S.players.forEach(p=>p.score=0);N.ids=queue.map(g=>g.id);N.from=S.from;
  toAll({t:'run',ids:N.ids,from:S.from,ri:N.ri+1});startRun(queue)}
function guestRun(m){clearT();setNetStatus('');S.from=m.from||'hub';N.ri=m.ri-1;startRun(m.ids.map(id=>G.find(g=>g.id===id)).filter(Boolean))}
// called by playRound before each game: the host decides seed + pairs and sends them; guests wait for them
async function netBeforeRound(g){if(!online())return true;
  N.ri++;N.ansN=0;netRoundReset();N.res=null;N.reports=null;
  if(isHost()){const pairs=g.category==='duel'?makePairs():null;N.round={seed:Math.random()*2**31|0,pairs,own:ownersFor(g,pairs)};toAll({t:'g',k:'round',d:N.round,from:'host',ri:N.ri})}
  else N.round=await netNext('round',pById('host')||{id:'host'});
  if(!N.round)return false;
  N.rng=mulberry(N.round.seed);N.pairs=N.round.pairs;N.own=N.round.own;return true}
// the pair this device plays in, or null if it sits this duel out
const myPair=()=>N.pairs&&N.pairs.find(pr=>pr.includes(S.myId)||pr.some(id=>N.own[id]===S.myId));

// ---- results: the host's are final
// most games run the same everywhere, so the host just sends its own results.
// duels are played in separate pairs, so every device reports its own pair and the host merges them.
function netDone(g,order){
  if(!online())return results(g,order);
  if(g.category==='duel'){
    const mine=order.filter(o=>owned(o.p)&&o.txt!=='Sat out').map(o=>({id:o.p.id,txt:o.txt,k:o.k??0}));
    setNetStatus('Waiting for the other duels to finish…');
    if(isHost())hostReport('host',{entries:mine});else send(N.host,{t:'rep',entries:mine,ri:N.ri});
    return}
  if(isHost()){const m={t:'res',ri:N.ri,order:order.map(o=>o.k==null?{id:o.p.id,txt:o.txt}:{id:o.p.id,txt:o.txt,k:o.k})};toAll(m);showNetResults(m)}
  else{if(N.res)return;setNetStatus('Waiting for the host…')}}
function hostReport(from,m){if(!N.reports)N.reports=new Map();if(from&&m)N.reports.set(from,m.entries);
  const g=S.queue[S.idx],humans=S.players.filter(p=>!p.bot&&(p.id==='host'||N.conns.has(p.id)));
  if(!humans.every(p=>N.reports.has(p.id)))return;
  const got=new Map();N.reports.forEach(es=>es.forEach(e=>{if(!got.has(e.id))got.set(e.id,e)}));
  const order=S.players.map(p=>got.get(p.id)||{id:p.id,txt:'Sat out',k:-1}).sort((a,b)=>b.k-a.k);
  const res={t:'res',ri:N.ri,order};N.reports=null;toAll(res);showNetResults(res)}
function showNetResults(m){if(m.ri!==N.ri||N.res)return;N.res=m;clearT();setNetStatus('');
  const g=S.queue[S.idx];results(g,m.order.map(o=>({p:pById(o.id),txt:o.txt,k:o.k==null?undefined:o.k})).filter(o=>o.p))}
// "Next" / "Play again" / back to menu are the host's buttons; guests follow
function netNextStep(m){clearT();setNetStatus('');if(m.ri)N.ri=m.ri-1;
  if(m.step==='again'){S.players.forEach(p=>p.score=0);playRound()}
  else if(m.step==='next'){S.idx++;S.idx>=S.queue.length?final():playRound()}
  else if(m.step==='newrun'){guestRun(m)}}
