// FH89: restore Sean Galliher's pack styles on the six pack storyboard pages and add the visual upgrades.
// Usage (repo root): node tools/fh-pack/fh89_fix_pack_pages.mjs [--dry]
// Idempotent: running it twice gives the same file. Never touches the shared header or footer markup.
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const DIR=path.dirname(fileURLToPath(import.meta.url));
const ROOT=process.argv.find(a=>a.startsWith('--root='))?.slice(7)||process.cwd();
const DRY=process.argv.includes('--dry');
const CFG=JSON.parse(fs.readFileSync(path.join(DIR,'pages.json'),'utf8'));
const CHIP={'Cowork':'cowork','Copilot Cowork':'cowork','Microsoft Copilot Cowork':'cowork','Dynamics 365 Contact Center':'cc','Dynamics 365 Field Service':'fs',
 'Copilot Studio':'cs','Microsoft Copilot Studio':'cs','Dynamics 365 Supply Chain Management':'scm','Dynamics 365 Finance':'fin','Dynamics 365 Customer Service':'csvc',
 'Dynamics 365 Sales':'sales','Dynamics 365 Project Operations':'po','Dynamics 365':'d365'};
const norm=t=>t.replace(/&nbsp;|\u00a0/g,' ').replace(/<[^>]+>/g,'').trim();
let fail=0;
for(const [file,c] of Object.entries(CFG)){
  const p=path.join(ROOT,file); if(!fs.existsSync(p)){console.log('MISSING',file);fail++;continue;}
  let s=fs.readFileSync(p,'utf8'); const before=s.length; const log=[];
  // 1 title: the pack's own title (FH81 carried the Manufacturing title onto these pages)
  s=s.replace(/<title>[\s\S]*?<\/title>/,`<title>${c.title}</title>`); log.push('title ok');
  // 2 styles: one scoped block, replaced on re-run
  const css=fs.readFileSync(path.join(DIR,c.css),'utf8');
  s=s.replace(/<style id="fh-pack">[\s\S]*?<\/style>\n/,'');
  if(!s.includes('</head>')){console.log('NO </head>',file);fail++;continue;}
  s=s.replace('</head>',`<style id="fh-pack">\n${css}</style>\n</head>`); log.push('styles '+css.length);
  // 3 wrap the pack body (hero through the last section before the shared footer) in <div class="pk">
  if(!s.includes('<div class="pk">')){
    const a=s.indexOf('<section class="hero"'); if(a<0){console.log('NO hero',file);fail++;continue;}
    let b=s.indexOf('<footer',a); if(b<0) b=s.lastIndexOf('</body>');
    const lastSec=s.lastIndexOf('</section>',b); if(lastSec<a){console.log('NO sections',file);fail++;continue;}
    const end=lastSec+'</section>'.length;
    s=s.slice(0,a)+'<div class="pk">\n'+s.slice(a,end)+'\n</div><!-- /pk -->'+s.slice(end);
    log.push(`wrapped ${end-a} chars, footer ${b===s.length?'none':'found'}`);
  } else log.push('already wrapped');
  // 4 product chips: coloured dot becomes the official icon
  let n=0,miss=new Set();
  s=s.replace(/<span class="chip"><i(?: class="ci ci-[a-z0-9]+")?(?: style="[^"]*")?(?: aria-hidden="true")?><\/i>([\s\S]*?)<\/span>/g,(m,t)=>{const k=CHIP[norm(t)];
    if(!k){miss.add(norm(t));return m;} n++; return `<span class="chip"><i class="ci ci-${k}" aria-hidden="true"></i>${t}</span>`;});
  log.push(`chips ${n}`+(miss.size?` (no icon: ${[...miss].join(', ')})`:''));
  // 5 "How it works" layer heads: Dynamics 365 and Cowork get their icons (Agents keeps its colour square)
  let L=0; s=s.replace(/<div class="lh"><i(?: class="ci ci-[a-z0-9]+")?><\/i>(Dynamics(?:&nbsp;| |\u00a0)365|Cowork)<\/div>/g,(m,t)=>{L++;return `<div class="lh"><i class="ci ci-${/Cowork/.test(t)?'cowork':'d365'}"></i>${t}</div>`;});
  log.push(`layer icons ${L}`);
  console.log(file, before,'->',s.length, '|', log.join(' | '));
  if(!DRY) fs.writeFileSync(p,s);
}
process.exit(fail?1:0);
