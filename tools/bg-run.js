// Usage: node tools\bg-run.js <name> <command...>
// Starts the command detached, logs all output plus a final "EXIT <code>" line, returns immediately.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const LOG_DIR = 'C:\\Users\\nifra\\OneDrive - Microsoft\\Documents\\Cowork\\Frontier Hub\\Handoff\\From Scout\\logs';
const [name, ...cmd] = process.argv.slice(2);
if (!name || !cmd.length) {
  console.error('Usage: node tools\\bg-run.js <name> <command...>');
  process.exit(2);
}
fs.mkdirSync(LOG_DIR, { recursive: true });
const log = path.join(LOG_DIR, name + '.log');

const workerSrc = `
const { spawn } = require('child_process');
const fs = require('fs');
const out = fs.openSync(${JSON.stringify(log)}, 'w');
const c = spawn(${JSON.stringify(cmd[0])}, ${JSON.stringify(cmd.slice(1))}, { stdio: ['ignore', out, out], cwd: ${JSON.stringify(process.cwd())}, windowsHide: true });
c.on('error', e => { fs.writeSync(out, 'ERROR ' + e.message + '\\n'); fs.writeSync(out, 'EXIT 1\\n'); process.exit(1); });
c.on('close', code => { fs.writeSync(out, '\\nEXIT ' + (code === null ? 1 : code) + '\\n'); process.exit(0); });
`;
const w = spawn(process.execPath, ['-e', workerSrc], { detached: true, stdio: 'ignore', windowsHide: true });
w.unref();
console.log('started ' + name + ' pid ' + w.pid + ' log ' + log);
