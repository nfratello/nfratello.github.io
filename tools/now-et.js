#!/usr/bin/env node
// Prints the current time in America/New_York, e.g. "8:24 PM ET Dec 24".
// Standing rule 34: this is the only source of time for every FH timestamp
// (start lines, finish lines, ETA_LOG rows, APPROVAL_LOG rows). Never shell
// out to PowerShell/Get-Date or any other clock for this -- run
// "node tools/now-et.js" instead.
const now = new Date();

const time = now.toLocaleTimeString('en-US', {
  timeZone: 'America/New_York',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const date = now.toLocaleDateString('en-US', {
  timeZone: 'America/New_York',
  month: 'short',
  day: 'numeric',
});

console.log(`${time} ET ${date}`);
