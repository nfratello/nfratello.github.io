// FH173b item 11: scale the click-to-open ?mini=1 preview to fit #dPv (same 1600x900 model as Hospitality).
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', 'next');
const OLD = "frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';";
const NEW = "frame.style.cssText = 'position:absolute;inset:0;width:1600px;height:900px;border:0;transform-origin:0 0';";
let n = 0;
for (const ind of ['Energy', 'FinancialServices', 'Health', 'HighTech', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom']) {
  const f = path.join(ROOT, ind, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  const nl = s.includes('\r\n') ? '\r\n' : '\n';
  const append = 'pv.appendChild(frame);';
  const key = '  function openFrame(moment) {';
  if (!s.includes(OLD) || !s.includes(key) || s.includes('fitFrame')) { console.log('SKIP', ind); continue; }
  s = s.replace(OLD + nl + '    ' + append, NEW + nl + '    ' + append + nl + '    fitFrame();');
  const fn = '  function fitFrame() { if (frame) frame.style.transform = "scale(" + (pv.clientWidth / 1600) + ")"; }' + nl +
    '  window.addEventListener("resize", fitFrame);' + nl;
  s = s.replace(key, fn + key);
  fs.writeFileSync(f, s);
  n++;
}
console.log('updated', n);
