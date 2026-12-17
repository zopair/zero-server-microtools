import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '04-saas-sprawl-analyzer', 'index.html'));
const HEAD = 'vendor,plan,category,seats,monthly_cost,billing_cycle,owner,last_login_days,renewal_date,status';
const OPTS = { today: '2026-12-17', window: 60 };

test('vendor names normalise across suffixes and case', () => {
  assert.equal(CORE.normalizeVendor('Acme Cloud Inc'), CORE.normalizeVendor('acme cloud'));
  assert.equal(CORE.normalizeVendor('Zoom, Inc.'), CORE.normalizeVendor('zoom'));
  assert.equal(CORE.normalizeVendor('Atlassian Cloud Ltd'), CORE.normalizeVendor('atlassian'));
  assert.notEqual(CORE.normalizeVendor('Notion'), CORE.normalizeVendor('Confluence'));
});

test('the same vendor twice is flagged with the duplicated amount', () => {
  const r = CORE.analyze(CORE.SAMPLE, OPTS);
  assert.equal(r.duplicates.length, 1);
  assert.equal(r.duplicates[0].entries, 2);
  assert.equal(r.duplicates[0].overlap, 480);
  assert.equal(r.duplicateWaste, 480);
});

test('idle seats are counted against the threshold', () => {
  const r = CORE.analyze(CORE.SAMPLE, OPTS);
  assert.equal(r.idle.length, 3);
  assert.equal(r.idleWaste, 940); // 480 + 300 + 160
  const strict = CORE.analyze(CORE.SAMPLE, { ...OPTS, idleAfter: 200 });
  assert.equal(strict.idle.length, 1);
});

test('renewals inside the window are sorted and past-due is separate', () => {
  const r = CORE.analyze(CORE.SAMPLE, OPTS);
  assert.equal(r.renewals.length, 8);
  assert.equal(r.renewals[0].vendor, 'Confluence');
  assert.equal(r.renewals[0].inDays, 2);
  const late = CORE.analyze(HEAD + '\nOld,Basic,x,1,10,monthly,me,1,2026-01-01,active', OPTS);
  assert.equal(late.pastDue.length, 1);
  assert.equal(late.renewals.length, 0);
});

test('cancelled subscriptions are ignored', () => {
  const r = CORE.analyze(HEAD + '\nA,Basic,x,1,10,monthly,me,1,2027-01-01,active\nA,Basic,x,1,10,monthly,me,1,2027-01-01,cancelled', OPTS);
  assert.equal(r.rows, 1);
  assert.equal(r.duplicates.length, 0);
});

test('monthly spend is annualised', () => {
  const r = CORE.analyze(HEAD + '\nA,Basic,x,1,100,monthly,me,1,2027-01-01,active', OPTS);
  assert.equal(r.monthlyTotal, 100);
  assert.equal(r.annualTotal, 1200);
});

test('the savings total is duplicates plus idle', () => {
  const r = CORE.analyze(CORE.SAMPLE, OPTS);
  assert.equal(r.savings, r.duplicateWaste + r.idleWaste);
  assert.equal(r.savings, 1420);
  assert.equal(Math.round(r.savingsPct), 28);
});

test('two vendors in one category are an overlap, not a duplicate', () => {
  const r = CORE.analyze(CORE.SAMPLE, OPTS);
  const cats = r.overlaps.map((o) => o.category).sort();
  assert.deepEqual(cats, ['docs', 'video']);
  assert.equal(r.overlaps.find((o) => o.category === 'video').vendors.length, 2);
});

test('a missing required column is an error', () => {
  assert.throws(() => CORE.analyze('vendor,seats\nA,1', OPTS), /Missing column/);
});

test('an empty export is not reported as clean', () => {
  const r = CORE.analyze(HEAD + '\n', OPTS);
  assert.equal(r.rows, 0);
  assert.match(r.headline, /No active subscriptions/);
});
