// Party World service worker: saves every app file on the device so the game works offline.
// Online it always tries the network first (so updates show up straight away) and falls back to the saved copy.
// The list below is generated: run `node tools/build-sw.mjs` after adding or changing files.
const VERSION='008a0ccb99';
const FILES=['./',
  'assets/b_bg.webp',
  'assets/b_c4.webp',
  'assets/b_cat.webp',
  'assets/b_chess.webp',
  'assets/b_darts.webp',
  'assets/b_draw.webp',
  'assets/b_hockey.webp',
  'assets/b_ludo.webp',
  'assets/b_mem.webp',
  'assets/b_pong.webp',
  'assets/b_pop.webp',
  'assets/b_rps.webp',
  'assets/b_ship.webp',
  'assets/b_sling.webp',
  'assets/b_tap.webp',
  'assets/b_ttt.webp',
  'assets/b_tug.webp',
  'assets/bg_landscape.webp',
  'assets/bg_portrait.webp',
  'assets/go.webp',
  'assets/hero_tug.webp',
  'assets/hero_walk.webp',
  'assets/kenney/License.txt',
  'assets/poses.webp',
  'assets/sw_btn.webp',
  'css/style.css',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'index.html',
  'js/app.js',
  'js/core.js',
  'js/games/backgammon.js',
  'js/games/bullseye.js',
  'js/games/catmice.js',
  'js/games/chess.js',
  'js/games/colourword.js',
  'js/games/connect4.js',
  'js/games/countit.js',
  'js/games/cups.js',
  'js/games/darts.js',
  'js/games/ludo.js',
  'js/games/memory.js',
  'js/games/naval.js',
  'js/games/oddone.js',
  'js/games/potato.js',
  'js/games/quickdraw.js',
  'js/games/quickmaths.js',
  'js/games/rps.js',
  'js/games/simon.js',
  'js/games/slingduel.js',
  'js/games/stopwatch.js',
  'js/games/table.js',
  'js/games/tap.js',
  'js/games/targetpop.js',
  'js/games/tictactoe.js',
  'js/games/tug.js',
  'js/input.js',
  'js/net.js',
  'js/prompts.js',
  'js/registry.js',
  'js/session.js',
  'manifest.webmanifest'
];
const CACHE='party-world-'+VERSION;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('party-world-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; // online-play servers and CDNs are never cached
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)cache.put(r,res.clone());return res});
    const slow=new Promise(ok=>setTimeout(ok,3500));
    try{const res=await Promise.race([net,slow.then(()=>{throw 0})]);return res}
    catch{const hit=await cache.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await cache.match('./'));if(hit){net.catch(()=>{});return hit}return net}
  })());
});
