#!/usr/bin/env node
// Runs a small set of named git checks and prints each one with its own
// label, so a run that needs several git/status checks together uses this
// one script instead of chaining commands with ; or && (standing rule 34).
// Usage: node tools/git-check.js [status|log|remote|reflog|fsck|all]
const path = require('path');
const { execSync } = require('child_process');

// Each tool call runs in a fresh process that starts in the session's
// working directory, not the repo, and this rule bans "cd repo && git ...".
// So this script locates the repo from its own file location (tools/ is a
// repo subfolder) and runs every git command with that as cwd, regardless
// of where the process itself was launched from.
const repoRoot = path.resolve(__dirname, '..');

function run(label, cmd) {
  console.log(`--- ${label} ---`);
  try {
    const out = execSync(cmd, { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    console.log(out.trim() || '(no output)');
  } catch (err) {
    console.log(`(failed: ${err.message.split('\n')[0]})`);
  }
  console.log('');
}

const checks = {
  status: () => run('git status', 'git status'),
  log: () => run('git log --oneline -10', 'git log --oneline -10'),
  remote: () => run('git ls-remote origin main', 'git ls-remote origin main'),
  reflog: () => run('git reflog -30', 'git reflog -30'),
  fsck: () => run('git fsck --unreachable --no-reflogs', 'git fsck --unreachable --no-reflogs'),
};

const which = process.argv[2] || 'all';
if (which === 'all') {
  Object.values(checks).forEach((fn) => fn());
} else if (checks[which]) {
  checks[which]();
} else {
  console.log(`Unknown check "${which}". Known: ${Object.keys(checks).join(', ')}, all`);
  process.exitCode = 1;
}
