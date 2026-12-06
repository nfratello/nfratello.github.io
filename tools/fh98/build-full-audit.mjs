// Build the full Part-2 icon audit across every Hub page with app-window mockups:
// (a) the .win/.mk "pack" template windows (icon via .wic<img>)
// (b) the .screen/.sbar windows (icon via .wic<img> or Needs Nick / plain text)
import fs from 'fs';

const packPages = ['AEC', 'FinancialServices', 'Health', 'Manufacturing', 'Retail', 'Telecom']
  .map((x) => ['Intelligent_Business_Process_Hub/' + x + '/index.html', x]);
packPages.push(['Intelligent_Business_Process_Hub/Hospitality/Outcomes/index.html', 'Hospitality/Outcomes']);

const sbarPages = ['Legal', 'Office_of_the_CFO', 'Marketing', 'HR', 'IT_and_Developers', 'Security',
  'Education', 'Energy', 'Government', 'HighTech', 'Mobility', 'ProfessionalServices']
  .map((x) => ['Intelligent_Business_Process_Hub/' + x + '/index.html', x]);

const rows = [];

for (const [f, name] of packPages) {
  const h = fs.readFileSync(f, 'utf8');
  const re = /<div class="win [^"]*"><div class="bar"><span class="wic"><img src="[^"]*\/icons\/([^"]+)" alt="" aria-hidden="true"><\/span>([^<]+)<\/div>/g;
  let m;
  while ((m = re.exec(h))) rows.push([name, m[2].replace(/\u00a0/g, ' '), m[1], 'ok']);
  const reMissing = /<div class="win [^"]*"><div class="bar">(?!<span class="wic")/g;
  while ((m = reMissing.exec(h))) rows.push([name, '(unparsed bar)', 'none', 'REVIEW']);
}

for (const [f, name] of sbarPages) {
  const h = fs.readFileSync(f, 'utf8');
  const reIcon = /<div class="sbar dk"><span class="wic"><img src="[^"]*\/icons\/([^"]+)" alt="" aria-hidden="true"><\/span>([^<]+)<\/div>/g;
  const reText = /<div class="sbar dk">([^<]+)<\/div>/g;
  let m;
  while ((m = reIcon.exec(h))) rows.push([name, m[2].replace(/\u00a0/g, ' '), m[1], 'ok']);
  while ((m = reText.exec(h))) rows.push([name, m[1].replace(/\u00a0/g, ' '), 'none', 'Needs Nick']);
}

rows.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]));
let out = 'page | window title | icon | status\n';
out += '-----|--------------|------|-------\n';
for (const r of rows) out += r.join(' | ') + '\n';
out += '\nTotal windows: ' + rows.length + '\n';
out += 'ok: ' + rows.filter((r) => r[3] === 'ok').length + '\n';
out += 'Needs Nick: ' + rows.filter((r) => r[3] === 'Needs Nick').length + '\n';
out += 'REVIEW (unexpected): ' + rows.filter((r) => r[3] === 'REVIEW').length + '\n';
fs.writeFileSync('tools/fh98/full-icon-audit.txt', out);
console.log(out);
