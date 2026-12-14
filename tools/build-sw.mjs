// Rewrites the file list and version in sw.js. Run after adding, removing or changing files:
//   node tools/build-sw.mjs
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const skip=new Set(['sw.js','tools','UI-RULES.md','.git','.github','.claude','README.md','TODO.md','ROADMAP.md','ARCHITECTURE.md','CREDITS.md']);
const files=[];
(function walk(d){for(const n of readdirSync(d)){if(skip.has(n)||n.startsWith('.'))continue;const p=join(d,n);statSync(p).isDirectory()?walk(p):files.push(relative(root,p).replace(/\\/g,'/'))}})(root);
files.sort();
const h=createHash('sha256');files.forEach(f=>h.update(f).update(readFileSync(join(root,f))));
const ver=h.digest('hex').slice(0,10);
let sw=readFileSync(join(root,'sw.js'),'utf8');
sw=sw.replace(/const VERSION='[^']*';/,`const VERSION='${ver}';`).replace(/const FILES=\[[\s\S]*?\];/,`const FILES=['./',\n${files.map(f=>`  '${f}'`).join(',\n')}\n];`);
writeFileSync(join(root,'sw.js'),sw);
console.log(`sw.js: version ${ver}, ${files.length} files`);
