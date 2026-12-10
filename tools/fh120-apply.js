#!/usr/bin/env node
/* FH120 — applies the phone-story-mode include tags and the data-focus
 * markers identically across every Demo/<Industry>/index.html. The engine
 * (AL.screens.*, page skeleton) is byte-identical across industries, so one
 * find/replace list, run once per file, is enough — see Scout_Report_FH120.md
 * for why this is safe (verified by diffing the shared functions first). */
'use strict';
const fs = require('fs');
const path = require('path');
const REPO_ROOT = path.resolve(__dirname, '..');
const DEMO_DIR = path.join(REPO_ROOT, 'Intelligent_Business_Process_Hub', 'Demo');

const INDUSTRIES = ['AEC', 'Energy', 'FinancialServices', 'Health', 'HighTech',
  'Hospitality', 'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom'];

// [find, replace, label] — one per AL.screens.* function, marking the single
// element that best represents "the part of the app relevant to this moment".
// Judgment calls (documented in Scout_Report_FH120.md "Decisions made without
// asking"): dgrid/ck-m/ca-map are literal matches to the prompt's own worked
// examples (command center KPIs, the plan card, the room map); tq-m, sq-m,
// cq-cols, mq-fr and aq-fly are this session's best read of "the part a
// reader would actually look at" for each remaining screen type.
const FOCUS = [
  ['<main class="tq-m">', '<main class="tq-m" data-focus="chat">', 'teamsCopilot -> chat thread'],
  ['<div class="dgrid">', '<div class="dgrid" data-focus="command-center">', 'salesCC -> KPI/plan/work grid'],
  ['<div class="rcols">', '<div class="rcols" data-focus="record">', 'salesRec -> record body columns'],
  ['<main class="ck-m">', '<main class="ck-m" data-focus="plan">', 'cowork -> conversation + plan card'],
  ['<section class="ca-map"', '<section class="ca-map" data-focus="map"', 'canvasOps -> room map'],
  ['<div class="mq-fr">', '<div class="mq-fr" data-focus="phone">', 'mobileAgent -> guest phone app'],
  ['<div class="sq-m"><div class="sq-ah">', '<div class="sq-m" data-focus="builder"><div class="sq-ah">', 'copilotStudio -> agent builder canvas'],
  ['<div class="cq-cols">', '<div class="cq-cols" data-focus="case">', 'cswCase -> case story + summary/timeline'],
  ['<aside class="aq-fly"', '<aside class="aq-fly" data-focus="registry"', 'agent365 -> agent governance flyout'],
];

const HEAD_FIND = '<script src="/assets/js/analytics.js" async></script>';
const HEAD_CSS = '<link rel="stylesheet" href="/assets/css/demo-story-mode.css"><script src="/assets/js/analytics.js" async></script>';
const BODY_FIND = '</body>';
const BODY_JS = '<script src="/assets/js/demo-story-mode.js" defer></script>\n</body>';

function applyToFile(file) {
  let html = fs.readFileSync(file, 'utf8');
  const changes = [];

  if (!html.includes(HEAD_CSS)) {
    if (!html.includes(HEAD_FIND)) throw new Error('analytics.js include not found in ' + file);
    html = html.replace(HEAD_FIND, HEAD_CSS);
    changes.push('css+js head includes');
  }

  if (!html.includes('demo-story-mode.js')) {
    html = html.replace(BODY_FIND, BODY_JS);
    changes.push('body script include');
  } else if (!html.includes(BODY_JS)) {
    changes.push('body script include already present');
  }

  FOCUS.forEach(([find, replace, label]) => {
    if (html.includes(replace)) { changes.push('already marked: ' + label); return; }
    const count = html.split(find).length - 1;
    if (count !== 1) {
      throw new Error(`Expected exactly 1 match for "${find}" (${label}) in ${file}, found ${count}`);
    }
    html = html.replace(find, replace);
    changes.push('data-focus: ' + label);
  });

  fs.writeFileSync(file, html, 'utf8');
  return changes;
}

function main() {
  const report = {};
  INDUSTRIES.forEach((ind) => {
    const file = path.join(DEMO_DIR, ind, 'index.html');
    if (!fs.existsSync(file)) { report[ind] = ['SKIPPED: no index.html']; return; }
    report[ind] = applyToFile(file);
  });
  console.log(JSON.stringify(report, null, 2));
}

main();
