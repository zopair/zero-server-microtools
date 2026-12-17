import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '18-key-rotation-scheduler', 'index.html'));
const HEAD = 'key_id,service,owner,created_date,last_rotated,rotation_days,scope,exposure,criticality';
const byId = (r, id) => r.keys.find((k) => k.id === id);
const opts = { asOf: '2026-12-17', soonDays: 14 };

test('the shipped example is read, and the unreadable date is set aside', () => {
  const r = CORE.schedule(CORE.SAMPLE, opts);
  assert.equal(r.keys.length, 7);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0].message, /not a YYYY-MM-DD date/);
  assert.equal(r.asOf, '2026-12-17');
});

test('due dates are calendar arithmetic across month and year boundaries', () => {
  assert.equal(CORE.toDate('2026-12-20') + 30 * 86400000, CORE.toDate('2027-01-19'));
  const r = CORE.schedule(HEAD + '\nk1,svc,o@x,2026-01-01,2026-12-20,30,prod,none,low', { asOf: '2026-12-17' });
  assert.equal(r.keys[0].due, '2027-01-19');
  assert.equal(r.keys[0].daysLeft, 33);
  assert.equal(r.keys[0].status, 'ok');
});

test('overdue and due-soon are decided by the as-of date and the window', () => {
  const r = CORE.schedule(HEAD + [
    '',
    'old,svc,o@x,2025-01-01,2026-06-01,90,prod,none,high',
    'soon,svc,o@x,2025-01-01,2026-10-01,90,prod,none,high',
    'fresh,svc,o@x,2025-01-01,2026-12-01,90,prod,none,high',
  ].join('\n'), opts);
  assert.equal(byId(r, 'old').status, 'overdue');
  assert.equal(byId(r, 'old').overdueBy, 109);   // due 2026-08-30, as of 2026-12-17
  assert.equal(byId(r, 'soon').status, 'due_soon');  // due 2026-12-30, 13 days out
  assert.equal(byId(r, 'fresh').status, 'ok');
  const wide = CORE.schedule(HEAD + '\nk1,svc,o@x,2025-01-01,2026-09-15,90,prod,none,high', { asOf: '2026-12-13', soonDays: 30 });
  assert.equal(wide.keys[0].status, 'due_soon');
  assert.equal(wide.keys[0].daysLeft, 1);
});

test('exposure, scope and criticality drive the risk order', () => {
  const r = CORE.schedule(CORE.SAMPLE, opts);
  assert.equal(r.keys[0].id, 'legacy-sftp', 'a public production key must lead: ' + r.keys.map((k) => k.id + ':' + k.risk).join(', '));
  assert.ok(r.keys[0].risk > byId(r, 'analytics-readonly').risk);
  assert.match(r.keys[0].why, /Exposure public/);
});

test('overdue days add to the risk score but stop at 100', () => {
  const r = CORE.schedule(HEAD + '\nk1,svc,o@x,2020-01-01,2020-01-01,30,prod,in_repo,high', opts);
  assert.equal(r.keys[0].risk, 100);
});

test('compliance and the production overdue count are reported', () => {
  const r = CORE.schedule(CORE.SAMPLE, opts);
  assert.equal(r.counts.overdue + r.counts.due_soon + r.counts.ok, 7);
  assert.equal(r.compliant, Math.round((r.counts.ok / 7) * 100));
  assert.ok(r.prodOverdue >= 1);
  assert.match(r.verdict, /as of 2026-12-17/);
});

test('the next-90-days calendar only holds keys that are not overdue', () => {
  const r = CORE.schedule(CORE.SAMPLE, opts);
  const overdueIds = r.keys.filter((k) => k.status === 'overdue').map((k) => k.id);
  for (const bucket of r.calendar) for (const id of bucket.keys) assert.equal(overdueIds.includes(id), false, id + ' is overdue but scheduled');
  assert.ok(r.calendar.every((c) => /^\d{4}-\d{2}$/.test(c.month)));
});

test('owners are rolled up with their worst key', () => {
  const r = CORE.schedule(CORE.SAMPLE, opts);
  const payments = r.owners.find((o) => o.owner === 'payments@acme.test');
  assert.ok(payments);
  assert.ok(payments.overdue >= 1);
  assert.ok(payments.worst.risk >= 40);
  assert.equal(r.owners[0].overdue >= r.owners[r.owners.length - 1].overdue, true);
});

test('an invalid as-of date and a non-positive window are refused', () => {
  assert.throws(() => CORE.schedule(CORE.SAMPLE, { asOf: '17/12/2026' }), /as of/);
  assert.throws(() => CORE.schedule(HEAD + '\nk1,svc,o@x,2025-01-01,2026-01-01,0,prod,none,low', opts), /No usable key rows/);
});

test('a zero-day rotation window puts the row out of the schedule with a reason', () => {
  assert.throws(() => CORE.schedule(HEAD + '\nk1,svc,o@x,2025-01-01,2026-01-01,0,prod,none,low', opts), /No usable key rows/);
});

test('an impossible date such as 2026-02-30 is rejected, not rolled forward', () => {
  assert.equal(CORE.toDate('2026-02-30'), null);
  assert.equal(CORE.toDate('2026-02-28') !== null, true);
});

test('a missing column and an empty inventory are errors', () => {
  assert.throws(() => CORE.schedule('key_id,service,owner\nk1,svc,o@x'), /Missing column "last_rotated"/);
  assert.throws(() => CORE.schedule(''), /header row and at least one key row/);
  assert.throws(() => CORE.schedule(HEAD), /header row and at least one key row/);
});

test('unknown vocabulary is warned about once per row and does not crash', () => {
  const r = CORE.schedule(HEAD + '\nk1,svc,o@x,2025-01-01,2026-12-01,90,uat,maybe,high', opts);
  assert.equal(r.keys[0].scope, 'uat');
  assert.equal(r.warnings.filter((w) => w.key === 'k1').length, 2);
  assert.ok(r.keys[0].risk > 0);
});
