'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const BENCH_IT = path.resolve(__dirname, '..', '..', 'bench-it.js');

function runCli(args, cwd) {
  return spawnSync(process.execPath, [BENCH_IT, ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 5000,
  });
}

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'bench-it-test-'));
}

test('bench-it exits with code 1 and prints usage when no binary argument is given', () => {
  const cwd = makeTempDir();
  const res = runCli([], cwd);
  assert.strictEqual(res.status, 1, 'must exit non-zero');
  assert.ok(
    res.stdout.includes('You must pass the binary as argument'),
    'must print usage message');
  assert.ok(res.stdout.includes('bench-it'), 'must mention bench-it in example');
});

test('bench-it exits with code 1 when baseline branch is not used and baseline.out is missing', () => {
  const cwd = makeTempDir();
  assert.ok(!fs.existsSync(path.join(cwd, 'baseline.out')),
    'temp cwd must start without baseline.out');
  // Use a binary path that exists but won't actually be executed in this branch
  const res = runCli([process.execPath], cwd);
  assert.strictEqual(res.status, 1, 'must exit non-zero when baseline is missing');
  assert.ok(
    res.stdout.includes('baseline.out does not exist'),
    'must explain that baseline.out is missing');
  assert.ok(
    res.stdout.includes('baseline'),
    'must hint how to generate the baseline');
});
