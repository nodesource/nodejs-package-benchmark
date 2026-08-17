'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { asNumber, findMedian } = require('../../worker');
const { ALLOWED_BENCHMARKER } = require('../../benchmarkers');

test('ALLOWED_BENCHMARKER lists the three supported runners', () => {
  assert.deepEqual(ALLOWED_BENCHMARKER, ['autocannon', 'tinybench', 'bench-node']);
});

test('asNumber stringifies numeric stats via toLocaleString and preserves keys', () => {
  const input = { a: 1234.5, b: 0, c: 0.0001 };
  const out = asNumber(input);

  assert.deepStrictEqual(Object.keys(out).sort(), Object.keys(input).sort(),
    'asNumber preserves the same keys');

  for (const k of Object.keys(input)) {
    assert.strictEqual(typeof out[k], 'string',
      `asNumber[${k}] must be a string`);
    assert.strictEqual(
      out[k],
      input[k].toLocaleString(undefined, { maximumFractionDigits: 20 }),
      `asNumber[${k}] must match toLocaleString output`);
  }
});

test('asNumber does not mutate its input', () => {
  const input = { a: 100 };
  const snapshot = { ...input };
  asNumber(input);
  assert.deepStrictEqual(input, snapshot, 'input object must not be mutated');
});

test('findMedian returns the middle element for odd-length arrays', () => {
  const aggregated = {
    sortKey: 'opsSec',
    lodash: [
      { opsSec: 10, name: 'low' },
      { opsSec: 50, name: 'mid' },
      { opsSec: 90, name: 'high' },
    ],
  };
  const results = findMedian(aggregated);
  assert.strictEqual(results.length, 1);
  assert.strictEqual(results[0].opsSec, 50);
  assert.strictEqual(results[0].name, 'mid');
});

test('findMedian picks the lower-middle element for even-length arrays', () => {
  const aggregated = {
    sortKey: 'opsSec',
    lib: [
      { opsSec: 10 },
      { opsSec: 20 },
      { opsSec: 30 },
      { opsSec: 40 },
    ],
  };
  const results = findMedian(aggregated);
  assert.strictEqual(results.length, 1);
  // Math.floor(4 / 2) === 2 → index 2 after ascending sort
  assert.strictEqual(results[0].opsSec, 30);
});

test('findMedian sorts ascending by sortKey before picking (odd, distinguishing input)', () => {
  // Input order is deliberately non-monotonic. A correct numeric
  // comparator yields sorted [1..9] with index floor(9/2)=4 → 5.
  // The previous boolean comparator (a>b coerced to 0/1) cannot
  // sort and leaves index 4 at the original value 1, so this test
  // only passes when the sort actually works.
  const aggregated = {
    sortKey: 'opsSec',
    lib: [
      { opsSec: 9 }, { opsSec: 7 }, { opsSec: 5 }, { opsSec: 3 }, { opsSec: 1 },
      { opsSec: 8 }, { opsSec: 6 }, { opsSec: 4 }, { opsSec: 2 },
    ],
  };
  const results = findMedian(aggregated);
  assert.strictEqual(results.length, 1);
  assert.strictEqual(results[0].opsSec, 5);
});

test('findMedian sorts ascending by sortKey before picking (even, descending input)', () => {
  // Descending input: only a working sort can re-order it ascending.
  // Sorted: [10,20,30,40], floor(4/2)=2 → index 2 → 30.
  // The broken boolean comparator would leave the array descending
  // and pick index 2 = 20, failing this assertion.
  const aggregated = {
    sortKey: 'opsSec',
    lib: [{ opsSec: 40 }, { opsSec: 30 }, { opsSec: 20 }, { opsSec: 10 }],
  };
  const results = findMedian(aggregated);
  assert.strictEqual(results.length, 1);
  assert.strictEqual(results[0].opsSec, 30);
});

test('findMedian skips the sortKey marker entry and handles multiple keys', () => {
  const aggregated = {
    sortKey: 'opsSec',
    a: [{ opsSec: 1 }, { opsSec: 2 }, { opsSec: 3 }],
    b: [{ opsSec: 10 }, { opsSec: 20 }, { opsSec: 30 }],
  };
  const results = findMedian(aggregated);
  assert.strictEqual(results.length, 2);
  const byName = Object.fromEntries(results.map(r => [r.name, r]));
  assert.ok(byName.a, 'result for key "a" present');
  assert.ok(byName.b, 'result for key "b" present');
  assert.strictEqual(byName.a.opsSec, 2);
  assert.strictEqual(byName.b.opsSec, 20);
});
