import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '03-token-spend-calculator', 'index.html'));
const HEAD = 'model,input_price_per_mtok,output_price_per_mtok,requests_per_day,avg_input_tokens,avg_output_tokens,cache_hit_rate,cache_read_price_per_mtok';
const near = (a, b, eps = 0.011) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('base arithmetic matches a hand calculation', () => {
  const r = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0,', { budget: 1000, days: 30 });
  near(r.models[0].inputCost, 90);      // 30M input tokens at $3/M
  near(r.models[0].outputCost, 225);    // 15M output tokens at $15/M
  near(r.totalMonthly, 315);
  near(r.costPerRequest, 0.0105);
  near(r.blendedPerMtok, 7);
  assert.equal(r.over, false);
  near(r.headroom, 685);
});

test('cached input is billed at the cache rate and the saving is reported', () => {
  const r = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0.5,0.3', { budget: 1000, days: 30 });
  near(r.models[0].inputCost, 49.5);   // 15M fresh at $3 + 15M cached at $0.30
  near(r.totalMonthly, 274.5);
  near(r.models[0].cacheSaving, 40.5);
});

test('an empty cache price falls back to 25% of input price', () => {
  const r = CORE.compute(HEAD + '\nonly,4,8,100,1000,100,0.5,', { budget: 100, days: 30 });
  assert.equal(r.models[0].cachePrice, 1);
});

test('over-budget and the request cap', () => {
  const r = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0,', { budget: 200, days: 30 });
  assert.equal(r.over, true);
  near(r.headroom, -115);
  assert.equal(r.maxRequestsPerDay, 634); // 2000/315 * 1000, floored
});

test('a budget that matches the spend leaves the volume unchanged', () => {
  const r = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0,', { budget: 315, days: 30 });
  assert.equal(r.maxRequestsPerDay, 1000);
});

test('break-even cache hit rate solves for the budget', () => {
  const r = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0,0.3', { budget: 250, days: 30 });
  assert.equal(r.over, true);
  // input cost at hit rate h: 90 - h*(30M/1e6)*(3-0.3) = 90 - 81h ; total 315 - 81h = 250 -> h = 0.8025
  assert.ok(Math.abs(r.models[0].breakEvenHitRate - 65 / 81) < 0.001);
  const reachable = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0,0.3', { budget: 250, days: 30 });
  const withRate = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,' + reachable.models[0].breakEvenHitRate + ',0.3', { budget: 250, days: 30 });
  assert.equal(withRate.over, false);
});

test('percent-style hit rates are accepted', () => {
  const a = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,45,0.3', { budget: 1000, days: 30 });
  const b = CORE.compute(HEAD + '\nonly,3,15,1000,1000,500,0.45,0.3', { budget: 1000, days: 30 });
  near(a.totalMonthly, b.totalMonthly);
});

test('quoted CSV fields survive', () => {
  const rows = CORE.parseCsv('a,"b,with comma",c\n1,2,3');
  assert.deepEqual(rows[0], ['a', 'b,with comma', 'c']);
  assert.deepEqual(rows[1], ['1', '2', '3']);
});

test('a missing column is an error, not a zero', () => {
  assert.throws(() => CORE.compute('model,input_price_per_mtok\nx,1', { budget: 10 }), /Missing column/);
});

test('the shipped example computes a stable total', () => {
  const r = CORE.compute(CORE.SAMPLE, { budget: 2000, days: 30 });
  assert.equal(r.models.length, 3);
  near(r.totalMonthly, 1811.74);
  assert.equal(r.over, false);
});
