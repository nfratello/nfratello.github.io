const fs = require('fs');
const pj = 'tools/fh183e-positions.json';
const p = JSON.parse(fs.readFileSync(pj, 'utf8'));
p['group-events-sales'] = { img: 'hospitality-group-events-sales-hero-bg.jpg', orig: 'outcome2-8db0d80ab7e65b6f.jpg', bpd: '80% 18%', bpn: '80% 18%' };
p['procure-to-pay'] = { img: 'hospitality-procure-to-pay-hero-bg.jpg', orig: 'outcome3-2ab995dcea23c2d7.jpg', bpd: '80% 18%', bpn: '80% 18%' };
fs.writeFileSync(pj, JSON.stringify(p));
const th = { 'group-events-sales': ['outcome2-8db0d80ab7e65b6f.jpg', 'outcome2-1323e023dfb4be3b.jpg'], 'procure-to-pay': ['outcome3-2ab995dcea23c2d7.jpg', 'outcome3-361a1b434d3b790b.jpg'] };
for (const k in th) {
  const f = 'next/Hospitality/Outcomes/' + k + '/index.html';
  let t = fs.readFileSync(f, 'utf8');
  const a = 'class="vi"><img src="../../../assets/img/' + th[k][0];
  console.log(k, t.includes(a));
  t = t.replace(a, 'class="vi"><img src="../../../assets/img/' + th[k][1]);
  fs.writeFileSync(f, t);
}
