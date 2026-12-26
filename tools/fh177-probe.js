const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'next');
for (const f of ['Activate/index.html', 'functions/sales/index.html', 'Salesforce/index.html']) {
  const t = fs.readFileSync(path.join(root, f), 'utf8');
  console.log(f, t.length);
  const re = /[^<>]{0,60}(customer stor|public Microsoft|fictional)[^<>]{0,60}/gi;
  let m, n = 0;
  while ((m = re.exec(t)) && n++ < 4) console.log('  ', m[0].trim());
  console.log('  tail:', t.slice(-300).replace(/\s+/g, ' '));
}
