/* FH180: Predictive maintenance and Installed equipment service run on Field Service (per their stories), not Customer Service. */
'use strict';
const fs = require('fs'), path = require('path');
const p = path.join(__dirname, '..', 'next', 'Manufacturing', 'index.html');
let h = fs.readFileSync(p, 'utf8');
const OLD = '<img class="ao1" src="../assets/img/hubhome-0027a7a3ae702f49.svg"></div><span>Customer Service</span>';
const NEW = '<img class="ao1" src="../assets/img/dyn365-fieldservice.svg"></div><span>Field&nbsp;Service</span>';
let n = 0;
h = h.split(/(?=<tr )/).map(r => {
  if (/data-outcome="(predictive-maintenance|installed-equipment-service)"/.test(r) && r.includes(OLD)) { n++; return r.replace(OLD, NEW); }
  return r;
}).join('');
fs.writeFileSync(p, h);
console.log('changed rows', n);
