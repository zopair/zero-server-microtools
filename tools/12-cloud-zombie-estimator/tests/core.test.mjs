import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '12-cloud-zombie-estimator', 'index.html'));
const HEAD = 'resource_id,type,state,age_days,cpu_avg_pct,monthly_cost,attached,last_used_days,owner';
const ids = (r) => r.candidates.map((c) => c.id);
const byId = (r, id) => r.candidates.find((c) => c.id === id);
const near = (a, b, eps = 0.011) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('the shipped example finds the zombies and prices the waste', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  assert.equal(r.resourcesRead, 9);
  assert.deepEqual(ids(r).sort(), ['gpu-77ee88ff', 'i-0a1b2c3d', 'i-0c7d8e9f', 'i-5e6f7a8b', 'snap-99ff00aa', 'vol-11aa22bb']);
  near(r.monthly, 1877.5);
  near(r.annual, 22530);
  assert.equal(r.keptCount, 3);
});

test('a stopped instance that still bills is high confidence', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  const gpu = byId(r, 'gpu-77ee88ff');
  assert.equal(gpu.confidence, 'high');
  assert.ok(gpu.reasons.some((x) => x.code === 'stopped_billing'));
  assert.equal(gpu.step, 1, 'the biggest cost should be first in the shutdown order');
});

test('an idle running instance is caught by the CPU line and a busy one is not', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  assert.ok(byId(r, 'i-0a1b2c3d').reasons.some((x) => x.code === 'idle_running'));
  assert.equal(byId(r, 'i-0e4f5a6b'), undefined, 'a 42.5% instance must not be called a zombie');
});

test('unattached storage is a candidate and attached storage is not', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  assert.ok(byId(r, 'vol-11aa22bb').reasons.some((x) => x.code === 'unattached'));
  assert.equal(byId(r, 'vol-33cc44dd'), undefined);
});

test('snapshot age threshold decides, and can be moved', () => {
  const loose = byId(CORE.estimate(CORE.SAMPLE), 'snap-99ff00aa');
  assert.ok(loose.reasons.some((x) => x.code === 'old_snapshot'));
  const tight = byId(CORE.estimate(CORE.SAMPLE, { snapshotDays: 900 }), 'snap-99ff00aa');
  assert.ok(tight, 'the row is still stale, so it stays a candidate');
  assert.deepEqual(tight.reasons.map((x) => x.code), ['stale']);
});

test('custom thresholds are honoured and an impossible CPU line is refused', () => {
  const strict = CORE.estimate(CORE.SAMPLE, { cpuIdlePct: 50 });
  assert.ok(byId(strict, 'i-0e4f5a6b'), 'a 50% idle line should catch the 42.5% instance');
  assert.throws(() => CORE.estimate(CORE.SAMPLE, { cpuIdlePct: 140 }), /between 0 and 100/);
});

test('shutdown order is by monthly cost, descending', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  const costs = r.candidates.map((c) => c.cost);
  assert.deepEqual(costs, costs.slice().sort((a, b) => b - a));
  assert.deepEqual(r.candidates.map((c) => c.step), costs.map((_, i) => i + 1));
});

test('owners are rolled up with a worst item each', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  const ml = r.owners.find((o) => o.owner === 'ml@acme.test');
  assert.equal(ml.count, 2);
  near(ml.monthly, 1442.5);
  assert.equal(ml.worst.id, 'gpu-77ee88ff');
  assert.equal(r.owners[0].owner, 'ml@acme.test');
});

test('a running resource with no utilisation is a data gap, not a zombie', () => {
  const r = CORE.estimate(CORE.SAMPLE);
  assert.equal(byId(r, 'i-1a2b3c4d'), undefined);
  assert.ok(r.warnings.some((w) => w.kind === 'no_utilisation' && w.resource === 'i-1a2b3c4d'));
});

test('an unreadable cost is excluded from every total and reported', () => {
  const r = CORE.estimate(HEAD + '\nx1,instance,stopped,200,,not-a-number,,100,ops@acme.test');
  assert.equal(r.candidates.length, 0);
  assert.equal(r.warnings[0].kind, 'unreadable_cost');
  near(r.monthly, 0);
});

test('a missing column is named in the error', () => {
  assert.throws(() => CORE.estimate('resource_id,type,state\nx1,instance,running'), /Missing column "monthly_cost"/);
});

test('an empty export is an error, not a zero-waste answer', () => {
  assert.throws(() => CORE.estimate(''), /header row and at least one resource row/);
  assert.throws(() => CORE.estimate(HEAD), /header row and at least one resource row/);
});

test('a clean export says so instead of inventing waste', () => {
  const r = CORE.estimate(HEAD + '\nx1,instance,running,30,55,120,,0,ops@acme.test');
  assert.equal(r.candidates.length, 0);
  assert.match(r.verdict, /No zombie found/);
});

test('dollar signs and thousands separators in the cost column are read', () => {
  const r = CORE.estimate(HEAD + '\nx1,instance,stopped,200,, "$1,240.50",,100,ops@acme.test');
  near(r.candidates[0].cost, 1240.5);
});
