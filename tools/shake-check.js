#!/usr/bin/env node
/* tools/shake-check.js — FH139. Samples 3 scene windows per outcome video
 * and fails if background jitter exceeds 0.15px (measured by
 * tools/measure-jitter.py, phase-correlation residual after removing the
 * intended Ken-Burns trend). Windows are hand-picked clean mid-scene spots
 * (not transitions) per video so crossfades don't register as false jitter.
 *
 * Add new videos to VIDEOS below as they are fixed/verified under FH139
 * Part B. Usage: node tools/shake-check.js */
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const THRESHOLD_PX = 0.15;

const VIDEOS = [
  {
    label: 'Manufacturing m1 (Order-to-cash)',
    file: 'Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_1_Order_to_Cash_With_Promise_Dates.mp4',
    windows: [
      { start: 10, duration: 2 },
      { start: 30, duration: 2 },
      { start: 45, duration: 2 },
    ],
  },
  {
    label: 'Manufacturing m2 (Order-to-delivery)',
    file: 'Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_2_Order_to_Delivery_Exceptions.mp4',
    windows: [
      { start: 10, duration: 2 },
      { start: 16, duration: 2 },
      { start: 20, duration: 2 },
    ],
  },
];

let anyFail = false;
for (const v of VIDEOS) {
  const abs = path.join(ROOT, v.file);
  for (const w of v.windows) {
    let result;
    try {
      const out = execFileSync('python', [
        path.join(__dirname, 'measure-jitter.py'),
        abs,
        '--start', String(w.start),
        '--duration', String(w.duration),
        '--fps', '15',
      ], { encoding: 'utf8' });
      result = JSON.parse(out);
    } catch (e) {
      console.log(`FAIL  ${v.label} @${w.start}s: could not measure (${e.message})`);
      anyFail = true;
      continue;
    }
    const jitter = result.jitter_px;
    const pass = typeof jitter === 'number' && jitter <= THRESHOLD_PX;
    if (!pass) anyFail = true;
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${v.label} @${w.start}s: jitter=${jitter}px (threshold ${THRESHOLD_PX}px)`);
  }
}

console.log(anyFail ? 'SHAKE CHECK: FAIL' : 'SHAKE CHECK: PASS');
process.exit(anyFail ? 1 : 0);
