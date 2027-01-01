// FH183d: rebuild section 2 "Before and after" rows as icon lists and add the Copilot and Dynamics 365 lockup.
const fs = require('fs');
const path = require('path');
const { listHtmlFiles, REPO_ROOT } = require('./lib');

const li = rows => rows.map(r => `<li>${r}</li>`).join('');
let n = 0;
for (const f of listHtmlFiles(path.join(REPO_ROOT, 'next'))) {
  if (!/Outcomes[\\/][^\\/]+[\\/]index\.html$/.test(f)) continue;
  let t = fs.readFileSync(f, 'utf8');
  if (t.includes('class="ba-list')) continue;
  const todo = /(TODAY<\/div>\s*)<div style="margin-top:8px;line-height:1\.9;color:#475569">(.*?)<\/div>/s;
  const after = /(WITH COPILOT AND DYNAMICS 365<\/div>\s*)<div style="margin-top:8px;line-height:1\.9">(.*?)<\/div>(<\/div><\/div>)/s;
  if (!todo.test(t) || !after.test(t)) { console.log('SKIP', f); continue; }
  t = t.replace(todo, (m, a, rows) => `${a}<ul class="ba-list ba-no" style="color:#475569">${li(rows.split('<br>'))}</ul>`);
  t = t.replace(after, (m, a, rows, z) => `${a}<div class="ba-after"><ul class="ba-list ba-yes">${li(rows.split('<br>'))}</ul><img class="ba-logo" src="../../../logos/lockup-copilot-dynamics365.png" alt="Copilot and Dynamics 365" width="760" height="112"></div>${z}`);
  fs.writeFileSync(f, t);
  n++;
}
console.log('pages updated', n);
