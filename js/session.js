// Party World: the game lifecycle. Every round runs inside one GameSession:
//   initialize(context) → start() → [pause() / resume()] → finish → getResults() → cleanup()
// Games keep their own gameplay code; the session owns everything that must not outlive a round:
// timers, the frame loop, key handlers, listeners and cleanup callbacks. See ARCHITECTURE.md.

// ---- timers owned by the current screen or game: cleared by clearT(), frozen while paused
const TIMERS=new Set();
function later(fn,ms){const t={fn,left:ms,at:performance.now(),id:0};
  t.id=setTimeout(()=>{TIMERS.delete(t);fn()},ms);TIMERS.add(t);return t}
function cancelLater(t){if(t&&TIMERS.has(t)){clearTimeout(t.id);TIMERS.delete(t)}}
const sleep=ms=>new Promise(r=>later(r,ms));
function freezeTimers(){const now=performance.now();TIMERS.forEach(t=>{clearTimeout(t.id);t.left=Math.max(0,t.left-(now-t.at))})}
function thawTimers(){TIMERS.forEach(t=>{t.at=performance.now();t.id=setTimeout(()=>{TIMERS.delete(t);t.fn()},t.left)})}

// ---- cleanup callbacks and listeners that belong to the current game
const CLEANUPS=[];
function onCleanup(fn){CLEANUPS.push(fn)}
// a listener on window/document (or anything that outlives the game screen): removed on cleanup
function listen(target,type,fn,opts){target.addEventListener(type,fn,opts);onCleanup(()=>target.removeEventListener(type,fn,opts))}

// stop everything the current screen or game started. Safe to call any number of times.
function clearT(){
  TIMERS.forEach(t=>clearTimeout(t.id));TIMERS.clear();cancelAnimationFrame(S.raf);S.key=null;
  CLEANUPS.splice(0).forEach(fn=>{try{fn()}catch(e){console.error('[cleanup]',e)}});
  if(SESSION)SESSION._end()}

// ---- sessions
let SESSION=null,SESSION_SEQ=0;
class GameSession{
  constructor(game,{onFinish,onFail}={}){this.game=game;this.id=++SESSION_SEQ;this.state='new';this.onFinish=onFinish;this.onFail=onFail;this.results=null;this.run=0}
  // initialize(context): end any other game, check the game may run, and build its shared context
  initialize(context={}){
    if(SESSION&&SESSION!==this)SESSION.cleanup();   // never two active games
    SESSION=this;
    const why=Games.blocker(this.game,{online:online()});
    if(why){this.state='failed';throw new Error(why)}
    this.context={players:S.players,me:meP(),difficulty:S.diff,online:online(),round:N.ri,input:Input,...context};
    this.state='ready';return this.context}
  // start(): run the game. A throw or a rejected promise stops it cleanly instead of leaving the app stuck.
  start(){
    if(this.state!=='ready')return false;
    const run=this.run=++SESSION_SEQ;this.state='running';
    document.body.classList.add('playing');Input.beginGame(this.game);
    const fail=e=>{if(this.run===run)this.fail(e)};
    try{const r=this.game.run(order=>{if(this.run===run)this.finish(order)});if(r&&typeof r.catch==='function')r.catch(fail)}
    catch(e){fail(e)}
    return true}
  // pause()/resume(): solo games marked modes.pausable (turn-based) freeze their timers and input
  pause(){if(this.state!=='running'||!this.game.modes.pausable||online())return false;
    this.state='paused';freezeTimers();Input.hold(true);showPause(true);return true}
  resume(){if(this.state!=='paused')return false;
    this.state='running';thawTimers();Input.hold(false);showPause(false);return true}
  // reset(): clean up and start the same game again from its starting state
  reset(){clearT();const s=new GameSession(this.game,{onFinish:this.onFinish,onFail:this.onFail});s.initialize(this.context);s.start();return s}
  // finish(order): called once by the game through done(order); later calls are ignored
  finish(order){
    if(this.state!=='running')return;
    this.state='finished';S.key=null;Input.endGame();document.body.classList.remove('playing');
    this.results=normalizeResults(this.game,order,this.id);
    this.onFinish&&this.onFinish(order)}
  fail(e){
    console.error(`[${this.game.id}]`,e);
    if(this.state==='finished'||this.state==='ended')return;
    this.cleanup();this.state='failed';
    toast(this.game.title+' hit a problem and was stopped');
    this.onFail&&this.onFail(e)}
  getResults(){return this.results}
  cleanup(){if(SESSION===this)clearT();else this._end()}
  _end(){if(this.state==='running'||this.state==='paused'||this.state==='ready')this.state='ended';
    if(SESSION===this)SESSION=null;document.body.classList.remove('playing');Input.endGame();showPause(false)}}

// ---- the shared result format (what the results screen, scoring and records read)
// order: [{p, txt, k?}] best first, as games pass it to done(). k ranks ties (equal k = same place).
// → {game, session, entries:[{id, player, label, k, place, satOut}]} with place null for sat-out players
function normalizeResults(g,order,session){
  const entries=order.map((o,i)=>{const satOut=o.k===-1||o.txt==='Sat out';
    const j=o.k!=null?order.findIndex(x=>x.k===o.k):i;
    return{id:o.p.id,player:o.p,label:o.txt||'',k:o.k??null,place:satOut?null:j+1,satOut}});
  return{game:g.id,session,entries}}

// ---- pause overlay (solo, pausable games): app goes to the background, ESC, or gamepad START
function showPause(on){const el=$('#pause');if(el)el.hidden=!on}
function togglePause(){if(!SESSION)return;SESSION.state==='paused'?SESSION.resume():SESSION.pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SESSION)SESSION.pause()});
