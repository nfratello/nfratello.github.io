const fs = require('fs');
const f = process.argv[2];
const s = fs.readFileSync(f, 'utf8');
s.split('\n').forEach((l, i) => {
  if (/\.lw|\.ind[ {.>]|\.n\{|\.tip|\.pop|\.pc\b|mouseenter|mouseover|:hover|class="n"/.test(l) && !/^<div id="on365"/.test(l)) console.log(i + 1, l.length, l.slice(0, 400));
});
const i = s.indexOf('id="wall-hospitality"');
console.log('----');
console.log(s.slice(i, i + 1500));
