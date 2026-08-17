'use strict';

const { ok, strictEqual, Array: assertArray } = require('node:assert');

const ALLOWED_BENCHMARKER = require('../../worker').ALLOWED_BENCHMARKER;
const ALLOWED_TYPES = ['operation', 'http'];
const ALLOWED_HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

function validateBenchmarkFixture(mod) {
  ok(mod, 'fixture must export a module');
  ok(typeof mod === 'object', 'fixture must export an object');

  ok(typeof mod.name === 'string' && mod.name.length > 0,
    'fixture.name must be a non-empty string');

  ok(Array.isArray(ALLOWED_BENCHMARKER),
    'ALLOWED_BENCHMARKER must be available');
  ok(ALLOWED_BENCHMARKER.includes(mod.benchmarker),
    `fixture.benchmarker (${mod.benchmarker}) must be one of ${ALLOWED_BENCHMARKER.join(', ')}`);

  ok(ALLOWED_TYPES.includes(mod.type),
    `fixture.type (${mod.type}) must be one of ${ALLOWED_TYPES.join(', ')}`);

  if (mod.type === 'operation') {
    ok(Array.isArray(mod.operations) && mod.operations.length > 0,
      'operation fixture must define a non-empty operations array');
    for (const [i, op] of mod.operations.entries()) {
      ok(typeof op.name === 'string' && op.name.length > 0,
        `operations[${i}].name must be a non-empty string`);
      ok(typeof op.fn === 'function',
        `operations[${i}].fn must be a function`);
    }
    return;
  }

  ok(mod.http && typeof mod.http === 'object',
    'http fixture must define an http object');
  ok(typeof mod.http.server === 'string' && mod.http.server.length > 0,
    'http.server must be a non-empty string');
  ok(typeof mod.http.serverPort === 'number' && Number.isFinite(mod.http.serverPort),
    'http.serverPort must be a finite number');
  ok(Array.isArray(mod.http.routes) && mod.http.routes.length > 0,
    'http.routes must be a non-empty array');
  for (const [i, route] of mod.http.routes.entries()) {
    ok(typeof route.path === 'string' && route.path.length > 0,
      `routes[${i}].path must be a non-empty string`);
    ok(ALLOWED_HTTP_METHODS.includes(route.method),
      `routes[${i}].method (${route.method}) must be a valid HTTP method`);
  }
}

module.exports = { validateBenchmarkFixture };
