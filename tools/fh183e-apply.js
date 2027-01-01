const fs=require('fs'),path=require('path');const {listHtmlFiles,REPO_ROOT}=require('./lib');
const pos=JSON.parse(fs.readFileSync(path.join(__dirname,'fh183e-positions.json'),'utf8'));let n=0;
for(const f of listHtmlFiles(path.join(REPO_ROOT,'next'))){const m=/Outcomes[\\/]([^\\/]+)[\\/]index\.html$/.exec(f);if(!m||!pos[m[1]])continue;const p=pos[m[1]];
let t=fs.readFileSync(f,'utf8');const u=t.replace(/(class="ph" style="background-image:url\(\.\.\/\.\.\/\.\.\/assets\/img\/)[^)]*(\);--bpd:)[^;]*(;--bpn:)[^"]*"/,(a,x,y,z)=>`${x}${p.img||/assets\/img\/([^)]+)\)/.exec(a)[1]}${y}${p.bpd}${z}${p.bpn}"`);
if(u!==t){fs.writeFileSync(f,u);n++}}
console.log('pages updated',n);