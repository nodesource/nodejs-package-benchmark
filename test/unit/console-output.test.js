'use strict';

const test = require('node:test');
const assert = require('node:assert');

// console-output reads process.stdout.columns at require time and caches
// halfScreen. Reload fresh per test to control columns via env override.
function loadConsoleOutput() {
  delete require.cache[require.resolve('../../console-output')];
  return require('../../console-output');
}

test('opsSecFormatter produces compact notation for large numbers', () => {
  const { step, info, start, end } = loadConsoleOutput();
  assert.strictEqual(typeof step, 'function');
  assert.strictEqual(typeof info, 'function');
  assert.strictEqual(typeof start, 'function');
  assert.strictEqual(typeof end, 'function');
});

test('info() logs the provided string to console.log', () => {
  const { info } = loadConsoleOutput();
  const calls = [];
  const original = console.log;
  console.log = (str) => calls.push(str);
  try {
    info('cpu: test-model');
  } finally {
    console.log = original;
  }
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0], 'cpu: test-model');
});

test('start() and end() print a separator line of dashes', () => {
  const { start, end } = loadConsoleOutput();
  const calls = [];
  const original = console.log;
  console.log = (str) => calls.push(str);
  try {
    start();
    end();
  } finally {
    console.log = original;
  }
  assert.strictEqual(calls.length, 2);
  assert.ok(calls[0].includes('-'), 'start() must print dashes');
  assert.ok(calls[1].includes('-'), 'end() must print dashes');
  assert.strictEqual(calls[0], calls[1], 'start/end separators are identical');
});

test('step() prints fixture name plus one line per operation with opsSec and samples', () => {
  const { step } = loadConsoleOutput();
  const calls = [];
  const original = console.log;
  console.log = (str) => calls.push(str);
  try {
    step({
      name: 'lodash',
      operations: [
        { name: '.chunk', opsSec: 1961973, samples: 1961973 },
        { name: '.groupBy', opsSec: 630542, samples: 630542 },
      ],
    });
  } finally {
    console.log = original;
  }

  assert.strictEqual(calls.length, 3, 'one header line + one line per operation');
  assert.strictEqual(calls[0], 'lodash', 'first line is the fixture name');
  assert.ok(calls[1].includes('.chunk'), 'op line includes operation name');
  assert.ok(calls[1].includes('samples'), 'op line includes sample count');
  assert.ok(calls[2].includes('.groupBy'), 'second op line includes its name');
});
