// Party World: the game registry. Every file in js/games/ calls registerGame({...}) once per game.
// Menus, filters, party lists, player limits, control prompts and online support all read from here,
// so adding a game never means editing a list somewhere else. The full contract is in ARCHITECTURE.md.

const G=[];                 // registered games, in script-tag order (= menu order)
const MAX_PLAYERS=8;
const CATEGORIES={
  ffa:{label:'Free-for-All',icon:'users',players:'Everyone plays'},
  '1v3':{label:'1 vs 3',icon:'users',players:'1 vs 3 (4 players)'},
  '2v2':{label:'2 vs 2',icon:'users-round',players:'2 vs 2 (4 players)'},
  duel:{label:'Duel',icon:'swords',players:'2 players'}};
const INPUTS=['touch','mouse','keyboard','gamepad'];
// errors are loud while developing (localhost / file://) and quiet warnings on the live site
const DEV=location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

// mouse wording is derived from the touch wording unless a game gives its own
const toMouse=t=>t.replace(/Press & hold/g,'Hold the mouse button').replace(/your finger/g,'the cursor')
  .replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click');

function registerGame(def){
  const id=def&&def.id,errs=[],need=(k,ok,what)=>{if(!ok)errs.push(`"${k}" ${what}`)};
  need('id',typeof id==='string'&&/^[a-z0-9-]+$/.test(id),'must be a short lowercase id, for example id:\'tap\'');
  const dup=id&&G.find(g=>g.id===id);if(dup)errs.push(`id is already used by "${dup.title}"`);
  need('title',typeof def.title==='string'&&def.title.trim(),'is required');
  need('category',def.category in CATEGORIES,'must be one of '+Object.keys(CATEGORIES).join(', '));
  need('description',typeof def.description==='string'&&def.description.trim(),'is required: the rules shown before the game');
  need('run',typeof def.run==='function','must be a function run(done) that calls done(order) once');
  need('art',Array.isArray(def.art)&&def.art.length>=2&&Array.isArray(def.art[1]),'must be [background, [[icon,x,y,size],…], optional painter]');
  need('controls',def.controls&&typeof def.controls.touch==='string','needs at least controls.touch');
  const p=def.players||{};
  need('players',Number.isInteger(p.min)&&Number.isInteger(p.max)&&p.min>=1&&p.min<=p.max&&p.max<=MAX_PLAYERS,`must be {min,max} with 1 ≤ min ≤ max ≤ ${MAX_PLAYERS}`);
  // optional metadata: checked only when given
  if(def.difficulty!=null)need('difficulty',[1,2,3].includes(def.difficulty),'must be 1, 2 or 3');
  if(def.duration!=null)need('duration',def.duration>0,'must be a number of seconds');
  if(def.group!=null)need('group',def.group.id&&def.group.title&&def.group.mode,'needs {id, title, mode}');
  if(def.modes!=null)need('modes',typeof def.modes==='object','must be an object such as {online:true}');
  if(errs.length){
    errs.forEach(e=>(DEV?console.error:console.warn)(`[registerGame] ${id?`"${id}"`:'(no id)'}: ${e}`));
    if(DEV)addEventListener('load',()=>toast(`Game "${id||'?'}" was not registered: ${errs[0]}`));
    return null}
  const g={difficulty:2,duration:60,group:null,...def,
    // party: can Party Roulette pick it · online: works in party rooms · pausable: solo games that can freeze safely
    modes:{party:true,online:false,pausable:false,...def.modes},
    controls:{icon:'hand',...def.controls}};
  g.controls.mouse=g.controls.mouse||toMouse(g.controls.touch);
  g.controls.supported=INPUTS.filter(i=>g.controls[i]);
  G.push(g);return g}

const Games={
  all:()=>G,
  get:id=>G.find(g=>g.id===id),
  // why a game can't start right now ('' = it can): online support and player count
  blocker(g,{online:on=false,count=S.players.length}={}){
    if(on&&!g.modes.online)return g.title+' is Solo only for now';
    if(count<g.players.min)return `${g.title} needs at least ${g.players.min} players`;
    return ''},
  // games Party Roulette can pick
  party:on=>G.filter(g=>g.modes.party&&(!on||g.modes.online)&&!Games.blocker(g,{online:on})),
  // Free Play cards: games that share a group become one card with a mode picker
  items(){
    if(Games._items)return Games._items;
    const out=[];
    G.forEach(g=>{
      const gid=g.group?g.group.id:g.id;let it=out.find(x=>x.id===gid);
      if(!it)out.push(it={id:gid,title:g.group?g.group.title:g.title,members:[],art:g.art,difficulty:g.difficulty,controls:g.controls,description:g.description});
      it.members.push(g);it.difficulty=Math.max(it.difficulty,g.difficulty)});
    out.forEach(it=>{it.categories=[...new Set(it.members.map(m=>m.category))];
      it.online=it.members.some(m=>m.modes.online);
      if(it.members.length>1)it.description='Pick a mode when you press Play: '+it.members.map(m=>m.group.mode).join(', ')+'.'});
    return Games._items=out}};
