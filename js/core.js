// Party World core: icons, state, players, shared helpers
const ICONS={"gamepad-2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" /> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" /> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" /> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" /> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\" />","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","circle-help":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\" /> <path d=\"M12 17h.01\" />","wifi":"<path d=\"M12 20h.01\" /> <path d=\"M2 8.82a15 15 0 0 1 20 0\" /> <path d=\"M5 12.859a10 10 0 0 1 14 0\" /> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\" />","bot":"<path d=\"M12 8V4H8\" /> <rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" /> <path d=\"M2 14h2\" /> <path d=\"M20 14h2\" /> <path d=\"M15 13v2\" /> <path d=\"M9 13v2\" />","party-popper":"<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\" /> <path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\" /> <path d=\"M15 2h.01\" /> <path d=\"M21 16h.01\" /> <path d=\"M22 11.764a3 3 0 0 0-4.246.247\" /> <path d=\"M22 7h.01\" /> <path d=\"M3.828 15.828 8.13 20.13\" /> <path d=\"m5.46 11.462 7.001 7\" /> <path d=\"M6 3h.01\" /> <path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\" />","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />","swords":"<path d=\"m13 19 6-6\" /> <path d=\"M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5\" /> <path d=\"m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586\" /> <path d=\"m16 16 4 4\" /> <path d=\"m19 21 2-2\" /> <path d=\"m5 14 4 4\" /> <path d=\"m5 21-2-2\" /> <path d=\"M7.5 16.5 4 20\" />","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\" />","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />","arrow-left":"<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />","target":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />","hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2\" /> <path d=\"M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2\" /> <path d=\"M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8\" /> <path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\" />","trophy":"<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /> <path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /> <path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /> <path d=\"M4 22h16\" /> <path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /> <path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" />","dices":"<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\" /> <path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\" /> <path d=\"M6 18h.01\" /> <path d=\"M10 14h.01\" /> <path d=\"M15 6h.01\" /> <path d=\"M18 9h.01\" />","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />","users-round":"<path d=\"M18 21a8 8 0 0 0-16 0\" /> <circle cx=\"10\" cy=\"8\" r=\"5\" /> <path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\" />","ferris-wheel":"<circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M12 2v4\" /> <path d=\"m6.8 15-3.5 2\" /> <path d=\"m20.7 7-3.5 2\" /> <path d=\"M6.8 9 3.3 7\" /> <path d=\"m20.7 17-3.5-2\" /> <path d=\"m9 22 3-8 3 8\" /> <path d=\"M8 22h8\" /> <path d=\"M18 18.7a9 9 0 1 0-12 0\" />","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\" />","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /> <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /> <circle cx=\"12\" cy=\"14\" r=\"8\" />","medal":"<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\" /> <path d=\"M11 12 5.12 2.2\" /> <path d=\"m13 12 5.88-9.8\" /> <path d=\"M8 7h8\" /> <circle cx=\"12\" cy=\"17\" r=\"5\" /> <path d=\"M12 18v-2h-.5\" />","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />","maximize":"<path d=\"M8 3H5a2 2 0 0 0-2 2v3\" /> <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\" /> <path d=\"M3 16v3a2 2 0 0 0 2 2h3\" /> <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\" />","vibrate":"<path d=\"m2 8 2 2-2 2 2 2-2 2\" /> <path d=\"m22 8-2 2 2 2-2 2 2 2\" /> <rect x=\"8\" y=\"5\" width=\"8\" height=\"14\" rx=\"2\" />","plus":"<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />","minus":"<path d=\"M5 12h14\" />","rocket":"<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\" /> <path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\" /> <path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\" /> <path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\" />","cake":"<path d=\"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8\" /> <path d=\"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1\" /> <path d=\"M2 21h20\" /> <path d=\"M7 8v3\" /> <path d=\"M12 8v3\" /> <path d=\"M17 8v3\" /> <path d=\"M7 4h.01\" /> <path d=\"M12 4h.01\" /> <path d=\"M17 4h.01\" />","mountain":"<path d=\"M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z\" />","flame":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />","ship":"<path d=\"M12 2v2\" /> <path d=\"M12 9.189V13\" /> <path d=\"M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6\" /> <path d=\"M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76\" /> <path d=\"M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" />","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\" />","brain":"<path d=\"M12 18V5\" /> <path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\" /> <path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\" /> <path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\" /> <path d=\"M18 18a4 4 0 0 0 2-7.465\" /> <path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\" /> <path d=\"M6 18a4 4 0 0 1-2-7.465\" /> <path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\" />","tree-pine":"<path d=\"m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7z\" /> <path d=\"M12 22v-3\" />","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />","gem":"<path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\" /> <path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\" /> <path d=\"M2 9h20\" />","circle-dot":"<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />","crosshair":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"22\" x2=\"18\" y1=\"12\" y2=\"12\" /> <line x1=\"6\" x2=\"2\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"6\" y2=\"2\" /> <line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"18\" />","x":"<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />","crown":"<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />","check":"<path d=\"M20 6 9 17l-5-5\" />"};
// extra icons for the quick party games (Lucide)
Object.assign(ICONS,{download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  bomb:'<circle cx="11" cy="13" r="9"/><path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.96 1.96"/><path d="m22 2-1.5 1.5"/>',
  eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  hash:'<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  calculator:'<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>',
  palette:'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>'});
const ic=(n,s,x)=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="${s?'font-size:'+s+'rem;':''}${x||''}">${ICONS[n]||''}</svg>`;
const hydrate=(r=document)=>r.querySelectorAll('i[data-ic]').forEach(e=>e.outerHTML=ic(e.dataset.ic));
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const OL='#1b1b2f';
const PAL=[['#3b8de8','#e2eefc'],['#e8514f','#fde4e3'],['#f0b429','#fff3d1'],['#3ebd6a','#def5e6'],['#a66bff','#eee3ff'],['#ff8a3d','#ffe8d6'],['#ec5fa8','#fde3f1'],['#22b8c7','#dcf5f8'],['#8a5a2b','#efe2d1'],['#8fcf2f','#eaf7d2']];
const mix=(h,t,f)=>{const n=parseInt(h.slice(1),16),a=[n>>16&255,n>>8&255,n&255],b=t==='w'?255:0;return '#'+a.map(v=>Math.round(v+(b-v)*f).toString(16).padStart(2,'0')).join('')};
const BOTN=['Mia','Leo','Sam','Zed','Kiko','Nova','Pip','Juno','Rex','Lulu','Otto','Bea','Milo','Ziggy','Tara','Finn','Coco','Max','Ruby','Ivy','Remy','Sunny','Bo','Dax'];
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]);localStorage[k]=JSON.stringify(v)}catch(e){}};

Object.assign(ICONS,{keyboard:'<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>','mouse-pointer':'<path d="M12.586 12.586 19 19"/><path d="M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z"/>',pause:'<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>','rotate-ccw':'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'});
// Lucide icons (ISC) used by the title screen and Free Play
Object.assign(ICONS,{"pencil":'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
"user-round":'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
"search":'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
"shuffle":'<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
"history":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
"clock":'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
"house":'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
"chevron-right":'<path d="m9 18 6-6-6-6"/>'});
// escape text typed by the player before putting it into HTML
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ---- state
let S={pose:0,col:0,mode:'solo',players:[],code:'',queue:[],idx:0,nbots:3,sel:'roulette',gsel:null,filter:'all',from:'hub',vib:true,key:null,
  favs:store('favs')||[],diff:['easy','normal','hard'].includes(store('botDiff'))?store('botDiff'):'normal'};

// ---- bot difficulty: lvl(easy,normal,hard) picks the value for the current setting
const DIFFS=[['easy','Easy'],['normal','Normal'],['hard','Hard']];
const lvl=(e,n,h)=>S.diff==='easy'?e:S.diff==='hard'?h:n;
const diffName=()=>DIFFS.find(d=>d[0]===S.diff)[1];


// ---- sprite sheets: tint a sheet to a player colour (cached per image + colour)
const TINT=new Map();
function tintSheet(img,col){let m=TINT.get(img);if(!m)TINT.set(img,m={});if(m[col])return m[col];
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');
  x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);
  return m[col]=c}
const sheet=src=>{const i=new Image();i.src=src;return i};
const whenLoaded=img=>img.complete&&img.naturalWidth?Promise.resolve():new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true})});

// ---- players & avatars
const POSE={cell:128,n:10,img:sheet('assets/poses.webp'),url:{}};
const poseURL=(i,col)=>{const k=i+'|'+col;if(POSE.url[k])return POSE.url[k];if(!POSE.img.naturalWidth)return '';
  const C=POSE.cell,c=document.createElement('canvas');c.width=c.height=C;c.getContext('2d').drawImage(tintSheet(POSE.img,col),(i%5)*C,Math.floor(i/5)*C,C,C,0,0,C,C);
  return POSE.url[k]=c.toDataURL()};
const pidx=p=>Math.max(0,S.players.indexOf(p));
const pc=p=>PAL[p.ci!==undefined?p.ci:pidx(p)%PAL.length];
const pcol=p=>pc(p)[0];
const av=(p,sz)=>{const c=pcol(p),u=poseURL(p.pose||0,c);return `<span class="pav" style="--pc:${c};font-size:${sz||2}rem">${u?`<img alt="" src="${u}">`:''}</span>`};
const meP=()=>S.players.find(p=>p.me)||S.players[0];
// 2-player games: you against one random bot
// online: the host's pairing decides; `me` is the player this device controls in its pair
const duelPair=()=>{if(typeof online==='function'&&online()&&N.pairs){const pr=myPair();if(pr){const a=pById(pr[0]),b=pById(pr[1]),me=owned(a)&&!a.bot?a:owned(b)&&!b.bot?b:owned(a)?a:b,opp=me===a?b:a;return{me,opp,pl:[me,opp]}}}
  const me=meP(),opp=shuffle(S.players.filter(p=>p!==me))[0];return{me,opp,pl:[me,opp]}};
// side-panel player row used by the duel games
const chipOf=col=>`<i class="cc" style="--c1:${col};--c2:${mix(col,'k',.18)}"></i>`;
const turnTxt=(p,on)=>on?(p.me?'Your turn':'Thinking…'):'';

// ---- screens & timers
function renderStrip(){const race=S.queue&&S.queue.length>1,many=S.players.length>5;$('#pstrip').classList.toggle('many',many);$('#pstrip').innerHTML=S.players.map(p=>`<div class="scard${p.me?' me':''}" data-id="${p.id}" style="--c:${pc(p)[0]};--tint:${pc(p)[1]}">${av(p,many?1.9:2.3)}<b>${p.name}</b>${race?`<i class="spt">${p.score}</i>`:''}<em class="stag"></em></div>`).join('')}
// screen changes into and out of games get a coloured wipe (skipped with reduced motion)
const WIPE_IN=new Set(['s-intro','s-res','s-final']);
function wipe(){const w=$('#wipe');if(!w||matchMedia('(prefers-reduced-motion:reduce)').matches)return;w.classList.remove('run');void w.offsetWidth;w.classList.add('run');w.lastElementChild.onanimationend=()=>w.classList.remove('run')}
function show(id){const was=$('.screen.active');if(WIPE_IN.has(id)&&(!was||was.id!==id))wipe();$$('.screen').forEach(e=>e.classList.toggle('active',e.id===id));
  {const sc=$('#'+id),ps=$('#pstrip');if(sc.classList.contains('fs')&&id!=='s-mode'){const pl=sc.querySelector(':scope>.plank');pl?pl.after(ps):sc.prepend(ps);renderStrip();ps.style.display=''}else ps.style.display='none'}
  $('#gback').style.display=(id==='s-home'||id==='s-free')?'none':'flex'}
// later(), sleep(), clearT(), onCleanup() and listen() live in session.js (the game lifecycle)
// re-rendering a list keeps keyboard focus on the same item (by id, data-id, data-i or data-f)
function keepFocus(render){
  const a=document.activeElement,on=a&&a!==document.body&&a.isConnected;
  const sel=on?(a.id?'#'+CSS.escape(a.id):['id','i','f'].filter(k=>a.dataset[k]!=null).map(k=>`[data-${k}="${a.dataset[k]}"]`)[0]):null;
  const scope=on&&a.parentElement&&a.parentElement.closest('[id]'),sid=scope&&scope.id;
  render();
  if(sel&&!a.isConnected){const n=((sid&&document.getElementById(sid))||document).querySelector(sel);n&&n.focus({preventScroll:true})}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)}
const buzz=()=>S.vib&&navigator.vibrate&&navigator.vibrate(8);
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
const rand=(a,b)=>a+Math.random()*(b-a);
const gauss=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random());
const ord=n=>n+(['st','nd','rd'][n-1]||'th');

// ---- results
const wn=p=>p.name+(p.name==='You'?' win':' wins');
const satOut=(...inGame)=>S.players.filter(q=>!inGame.includes(q)).map(q=>({p:q,txt:'Sat out',k:-1}));
// k ranks results when several duels are merged online: win 2, draw 1, loss 0
const duelResult=(done,me,opp,win,tw,tl,td)=>done(win<0?[{p:me,txt:td,k:1},{p:opp,txt:td,k:1},...satOut(me,opp)]:[{p:win?opp:me,txt:tw,k:2},{p:win?me:opp,txt:tl,k:0},...satOut(me,opp)]);
// k ranks the rows (online, each device reports only its own players, so the host needs it to merge them): winners 2, a draw 1, losers 0
const teamDone=(done,W,L,sat,tw,tl)=>done([...W.map(q=>({p:q,txt:tw,k:L.length?2:1})),...L.map(q=>({p:q,txt:tl,k:0})),...sat.map(q=>({p:q,txt:'Sat out',k:-1}))]);

// ---- canvas helpers
const remPx=()=>parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
// size a canvas to its box at device resolution and fit a W x H world into it (letterboxed)
function fitCanvas(cv,W,H){const r=cv.getBoundingClientRect();if(!r.width)return null;const dpr=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const k=Math.min(r.width/W,r.height/H),rp=remPx();return{dpr,k,ox:(r.width-W*k)/2,oy:(r.height-H*k)/2,cw:r.width,ch:r.height,LK:.3*rp/k,LM:.18*rp/k,LS:.1*rp/k}}
const rrect=(ctx,x,y,w,h,r)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)};
// flat puck / mallet: drop shadow, outlined disc, optional lighter inner ring
function drawPuck(ctx,x,y,r,col,LK,LM,inner=true){ctx.fillStyle='#0003';ctx.beginPath();ctx.arc(x+4,y+7,r,0,7);ctx.fill();
  ctx.fillStyle=col;ctx.strokeStyle=OL;ctx.lineWidth=LK;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
  if(inner){ctx.fillStyle=mix(col,'w',.45);ctx.lineWidth=LM;ctx.beginPath();ctx.arc(x,y,r*.5,0,7);ctx.fill();ctx.stroke()}}

// ---- shared art
const dieSVG=(n,dim)=>{const Q={1:[[20,20]],2:[[11,11],[29,29]],3:[[11,11],[20,20],[29,29]],4:[[11,11],[29,11],[11,29],[29,29]],5:[[11,11],[29,11],[20,20],[11,29],[29,29]],6:[[11,11],[29,11],[11,20],[29,20],[11,29],[29,29]]};
  return `<svg viewBox="0 0 40 40" class="dsv${dim?' dim':''}"><rect x="3" y="3" width="34" height="34" rx="8" fill="#fff" stroke="#1b1b2f" stroke-width="4"/>${(Q[n]||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#1b1b2f"/>`).join('')}</svg>`};
const bn=k=>`<img class="bn" src="assets/b_${k}.webp" alt="" draggable="false">`;
// scene: soft gradient with big icon(s). items: [icon,x%,y%,sizeRem,rot]; first = main
const scene=(g,items,x)=>`<div class="scene" style="background:${g}">${x?x():''}${items.map(([n,x,y,s,r=0],i)=>ic(n,s,`left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${r}deg)`).replace('class="ic"',i?'class="ic"':'class="ic main"')).join('')}</div>`;
// standard thumbnails: one subject, flat fills, 3 line weights only (4 thick / 2.5 medium / 1.5 small)
const TH=b=>`<svg class="th" viewBox="0 0 100 100">${b}</svg>`;
const sk=(w,x)=>`stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x?' '+x:''}`;


// ---- quick party games (simon, potato, maths, odd one out, count it, colour word) share one screen
function openMini(icon,title,bg){$('#mplank').innerHTML=ic(icon)+' '+title;$('#s-mini').style.setProperty('--mbg',bg);const st=$('#mstage');st.innerHTML='';$('#mmsg').textContent='';show('s-mini');return st}
// ---- the top player strip is the ONLY place for player info (see UI-RULES.md)
const stripCard=p=>document.querySelector(`#pstrip .scard[data-id="${p.id}"]`);
// small label next to a player ("✓ 1.2s", "3 pts", "Sat out"); html=true allows a colour chip
const stripTag=(p,txt='',cls='',html=false)=>{const c=stripCard(p),e=c&&c.querySelector('.stag');if(e){e[html?'innerHTML':'textContent']=txt;e.className='stag'+(cls?' '+cls:'')}};
const stripOn=(...ps)=>S.players.forEach(q=>{const c=stripCard(q);if(c)c.classList.toggle('on',ps.includes(q))});
const stripOut=(p,on=true)=>{const c=stripCard(p);if(c)c.classList.toggle('out',on)};
// duels: everyone not playing sits out
const stripDuel=pl=>S.players.forEach(q=>{if(!pl.includes(q)){const busy=typeof online==='function'&&online()&&N.pairs&&N.pairs.some(pr=>pr.includes(q.id));stripTag(q,busy?'Other duel':'Sat out');stripOut(q)}});
const chipTag=(p,chip,txt='')=>stripTag(p,chip+(txt?' '+txt:''),'',true);
// everyone answers once: each bot after its own delay (botFn(p) -> {t:seconds,v} or null), you through r.me(v).
// r.wait resolves with [{p,t,v}] (t=Infinity when no answer) once all have answered or `limit` seconds pass
// online: bots answer on the host only, and every answer (with the time it took) is sent to everyone
function answerRound(limit,botFn,onAns){const P=S.players,t0=performance.now(),A=new Map(),n='ans'+(N.ansN=(N.ansN||0)+1);let fin=false,res;
  const wait=new Promise(r=>res=r),end=()=>{if(fin)return;fin=true;res(P.map(p=>A.get(p)||{p,t:Infinity,v:undefined}))};
  const put=(p,v,t)=>{if(fin||A.has(p))return false;const r={p,t:t??(performance.now()-t0)/1000,v};A.set(p,r);onAns&&onAns(r);if(A.size===P.length)later(end,450);return true};
  P.forEach(p=>{if(p.bot&&owned(p)){const b=botFn(p);if(b)later(()=>{if(put(p,b.v,b.t))netSend(n,{v:b.v,t:b.t},p)},b.t*1000)}});
  netOn(n,(p,d)=>put(p,d.v,d.t));
  later(end,(limit+(online()?.6:0))*1000);
  return{wait,me:v=>{const m=meP();if(!put(m,v))return false;netSend(n,{v,t:A.get(m).t});return true},has:p=>A.has(p)}}
// right answers ranked by speed: the fastest scores the most
const speedPts=(res,pts)=>res.filter(r=>r.v===true).sort((a,b)=>a.t-b.t).forEach((r,i)=>pts[r.p.id]+=S.players.length-i);
const tagRes=r=>stripTag(r.p,r.v?'✓ '+r.t.toFixed(1)+'s':'✗',r.v?'ok':'no');
const tagPts=pts=>S.players.forEach(p=>stripTag(p,pts[p.id]+' pts'));
const zeroPts=()=>Object.fromEntries(S.players.map(p=>[p.id,0]));
const byPts=pts=>[...S.players].sort((a,b)=>pts[b.id]-pts[a.id]).map(p=>({p,txt:pts[p.id]+' pts'}));
