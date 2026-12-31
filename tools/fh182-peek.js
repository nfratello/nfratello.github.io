const t = require('fs').readFileSync(process.argv[2], 'utf8');
const j = t.indexOf(process.argv[3]);
console.log(t.slice(Math.max(0, j - +process.argv[4]), j + +process.argv[5]));
