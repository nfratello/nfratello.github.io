const fs = require('fs'), p = require('path');
const d = __dirname;
for (const f of fs.readdirSync(d)) if (/^fh178-(probe\d*|ctx)\.js$/.test(f)) { fs.unlinkSync(p.join(d, f)); console.log('deleted', f); }
