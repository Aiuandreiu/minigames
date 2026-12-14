// Party World: shared input. Keyboard and gamepads become one stream of key events for the running
// game's S.key handler; touch and mouse stay with each game's own elements (pointer events only, so a
// tap never also fires a mouse event). Input also tracks the device in use for the control prompts.
const Input={
  device:matchMedia('(pointer:coarse)').matches?'touch':'mouse',
  held:false,          // true while paused: game input is ignored
  game:null,
  watchers:[],
  setDevice(d){if(d===this.device)return;this.device=d;document.documentElement.dataset.input=d;this.watchers.forEach(f=>f(d))},
  onDevice(f){this.watchers.push(f)},
  hold(on){this.held=on},
  beginGame(g){this.game=g;this.held=false;padIgnoreHeld()},
  endGame(){this.game=null;this.held=false},
  // send a key to the game (from the keyboard or a gamepad)
  key(e){if(!S.key||this.held)return false;S.key(e);return true}};
document.documentElement.dataset.input=Input.device;

// ---- device detection
addEventListener('pointerdown',e=>Input.setDevice(e.pointerType==='mouse'?'mouse':'touch'),{capture:true,passive:true});

// ---- keyboard
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  Input.setDevice('keyboard');
  const t=e.target;if(!S.key&&(e.key==='Enter'||e.key===' ')&&t.getAttribute&&t.getAttribute('role')==='button'&&t.tagName!=='BUTTON'){e.preventDefault();return t.click()}
  if(e.key==='Escape'&&SESSION&&SESSION.game.modes.pausable){e.preventDefault();return togglePause()}
  if(S.key){if(!e.repeat){e.preventDefault();Input.key(e)}return}
  if(SESSION&&SESSION.state==='paused')return;
  menuKey(e.key)});
// Enter on the hub / free play screens presses the big Play button
function menuKey(k){if(k!=='Enter'||document.activeElement&&document.activeElement.tagName==='BUTTON')return;
  const a=$('.screen.active');if(!a)return;if(a.id==='s-hub')$('#hubgo').click();else if(a.id==='s-free')$('#freego').click()}

// ---- gamepads (standard mapping): A = SPACE, D-pad / left stick = arrows, START = pause.
// A game can map buttons to its own keys with controls.gamepadKeys, e.g. {a:'1',b:'2',x:'3',y:'4'}.
const PAD_BTN={0:'a',1:'b',2:'x',3:'y',9:'start',12:'up',13:'down',14:'left',15:'right'};
const PAD_KEY={a:[' ','Space'],up:['ArrowUp','ArrowUp'],down:['ArrowDown','ArrowDown'],left:['ArrowLeft','ArrowLeft'],right:['ArrowRight','ArrowRight']};
let padDown=new Set(),padRaf=0;
// buttons already held when a game starts must be released first (no carry-over from the last screen)
function padIgnoreHeld(){padDown=new Set([...padDown,...padPressed()])}
function padPressed(){const out=[];for(const gp of navigator.getGamepads?navigator.getGamepads():[]){if(!gp)continue;
  gp.buttons.forEach((b,i)=>{if(b.pressed&&PAD_BTN[i])out.push(PAD_BTN[i])});
  const[x=0,y=0]=gp.axes;if(x<-.6)out.push('left');if(x>.6)out.push('right');if(y<-.6)out.push('up');if(y>.6)out.push('down')}
  return out}
function padPress(b){
  Input.setDevice('gamepad');
  if(b==='start'){if(SESSION&&SESSION.game.modes.pausable)togglePause();return}
  const own=Input.game&&Input.game.controls.gamepadKeys||{},k=own[b]!=null?[own[b],own[b]===' '?'Space':own[b]]:PAD_KEY[b];
  if(!k)return;
  if(!Input.key({key:k[0],code:k[1],repeat:false,gamepad:true,target:document.body,preventDefault(){}})&&b==='a')menuKey('Enter')}
function padLoop(){const now=new Set(padPressed());now.forEach(b=>{if(!padDown.has(b))padPress(b)});padDown=now;
  padRaf=[...(navigator.getGamepads?navigator.getGamepads():[])].some(Boolean)?requestAnimationFrame(padLoop):0}
addEventListener('gamepadconnected',()=>{if(!padRaf)padRaf=requestAnimationFrame(padLoop)});

// ---- no page gestures while a game is running (scrolling, text selection, long-press menus)
addEventListener('contextmenu',e=>{if(document.body.classList.contains('playing'))e.preventDefault()});

// ---- control prompts: the line for the device in use, or a note when the game can't use it
function controlPrompt(g){
  const c=g.controls,d=Input.device;
  const out=c[d]?{device:d,text:c[d],ok:true}:{device:matchMedia('(pointer:coarse)').matches?'touch':'mouse',ok:false,note:'This game needs a touch screen or mouse.'};
  if(!out.text)out.text=c[out.device];
  out.glyphs=promptGlyphs(out.device,out.text);return out}
// which Kenney glyphs (js/prompts.js) illustrate a prompt, read from its wording
function promptGlyphs(d,t){
  if(d==='keyboard'){const g=[];if(/←|→|arrow/i.test(t))g.push('arrows');if(/1–4|1-4/.test(t))g.push('k1','k2','k3','k4');else if(/1, 2 or 3/.test(t))g.push('k1','k2','k3');
    if(/SPACE/.test(t))g.push('space');if(/ENTER/.test(t))g.push('enter');return g.length?g:['space']}
  if(d==='gamepad'){const g=[];if(/D-pad/i.test(t))g.push('dpad');if(/A, B, X or Y|A, B, X, Y/.test(t))g.push('a','b','x','y');else if(/\bB\b/.test(t)&&/\bX\b/.test(t))g.push('a','b','x');else if(/\bA\b/.test(t))g.push('a');return g}
  if(d==='mouse')return[/drag|Pull back|flick/i.test(t)?'drag':'click'];
  return[/hold/i.test(t)?'hold':/drag|Pull back|flick/i.test(t)?'drag':'tap']}
// a prompt as HTML: glyphs, then the words (and why it can't be used, if so)
const promptHTML=c=>`<span class="kps">${c.glyphs.map(k=>kp(k)).join('')}</span><span>${c.text}${c.ok?'':` <small>${c.note}</small>`}</span>`;
