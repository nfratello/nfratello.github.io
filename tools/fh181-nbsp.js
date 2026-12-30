const fs=require('fs'),path=require('path');
function w(d,o){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?w(p,o):p.endsWith('.html')&&o.push(p)}return o}
let n=0;for(const f of w('next',[])){const s=fs.readFileSync(f,'utf8');const t=s.split('<span>Customer Service</span>').join('<span>Customer&nbsp;Service</span>');if(t!==s){fs.writeFileSync(f,t);n++}}
console.log(n)
