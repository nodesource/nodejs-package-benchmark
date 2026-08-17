'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { validateBenchmarkFixture } = require('../helpers/benchmark-fixture');

const SRC_DIR = path.resolve(__dirname, '..', '..', 'src');
const FIXTURE_PATTERN = /-benchmark\.js$/;
// fastify-benchmark-disabled.js is intentionally inactive (README lists
// fastify as "Temporary disabled"); skip its shape check.
const SKIP_FILES = new Set(['fastify-benchmark-disabled.js']);

const fixtureFiles = fs
  .readdirSync(SRC_DIR)
  .filter((f) => FIXTURE_PATTERN.test(f))
  .filter((f) => !SKIP_FILES.has(f));

test('discovered at least one active benchmark fixture', () => {
  assert.ok(fixtureFiles.length > 0,
    'expected to find src/*-benchmark.js fixtures to validate');
});

for (const file of fixtureFiles) {
  test(`fixture ${file} satisfies the benchmark contract`, () => {
    const mod = require(path.join(SRC_DIR, file));
    validateBenchmarkFixture(mod);
  });
}

test('skipped fixtures are explicitly tracked', () => {
  // Guardrail: if fastify is re-enabled in the future, this test will
  // remind the maintainer to re-add it to the active fixture list.
  const disabledPath = path.join(SRC_DIR, 'fastify-benchmark-disabled.js');
  assert.ok(
    fs.existsSync(disabledPath),
    'fastify-benchmark-disabled.js must still exist if listed as skipped');
});
