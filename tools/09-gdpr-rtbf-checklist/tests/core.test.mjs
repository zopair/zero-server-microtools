import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '09-gdpr-rtbf-checklist', 'index.html'));
const estate = (systems, date = '2026-12-17') => ({ organisation: 'Test Ltd', request_date: date, systems });

test('deadlines clamp to the end of the month', () => {
  assert.equal(CORE.addMonths('2026-12-17', 1), '2027-01-17');
  assert.equal(CORE.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(CORE.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(CORE.addMonths('2026-11-30', 3), '2027-02-28');
});

test('the one-month deadline and the three-month limit are both reported', () => {
  const r = CORE.generate(estate([{ name: 'CRM', holds_personal_data: true }], '2026-12-17'));
  assert.equal(r.deadline, '2027-01-17');
  assert.equal(r.extensionDeadline, '2027-03-17');
});

test('one erase task per system that holds personal data, plus verify and respond', () => {
  const r = CORE.generate(estate([
    { name: 'CRM', holds_personal_data: true },
    { name: 'Badge system', holds_personal_data: false },
  ]));
  assert.equal(r.tasks.filter((t) => t.type === 'erase').length, 1);
  assert.equal(r.tasks.filter((t) => t.type === 'verify').length, 1);
  assert.equal(r.tasks.filter((t) => t.type === 'respond').length, 1);
  assert.equal(r.skipped.length, 1);
});

test('the deletion method changes the action', () => {
  const anon = CORE.generate(estate([{ name: 'S', holds_personal_data: true, deletion_method: 'anonymise' }]));
  assert.match(anon.tasks[0].action, /Anonymise/);
  const key = CORE.generate(estate([{ name: 'S', holds_personal_data: true, deletion_method: 'crypto shred' }]));
  assert.match(key.tasks[0].action, /encryption key/);
});

test('a backup beyond a month is a conflict with an expiry date', () => {
  const r = CORE.generate(estate([{ name: 'CRM', holds_personal_data: true, backup_retention_days: 90 }]));
  const backup = r.tasks.find((t) => t.type === 'backup');
  assert.ok(backup);
  assert.match(backup.evidence, /90 days/);
  assert.equal(r.conflicts.length, 1);
  assert.match(r.conflicts[0].reason, /exceeds the one-month deadline/);
  const short = CORE.generate(estate([{ name: 'CRM', holds_personal_data: true, backup_retention_days: 14 }]));
  assert.equal(short.conflicts.length, 0);
});

test('processors get a notification task', () => {
  const r = CORE.generate(estate([{ name: 'Desk', holds_personal_data: true, processor: 'Helpdesk Co', processor_contact: 'dpo@helpdesk.example' }]));
  assert.equal(r.notifications.length, 1);
  assert.equal(r.notifications[0].processor, 'Helpdesk Co');
  assert.ok(r.tasks.some((t) => t.type === 'notify_processor'));
});

test('a legal obligation turns the erase task into a documented exemption', () => {
  const r = CORE.generate(estate([{ name: 'Billing', holds_personal_data: true, legal_basis: 'legal_obligation' }]));
  const task = r.tasks.find((t) => t.type === 'erase');
  assert.match(task.action, /Assess the exemption/);
  assert.match(task.evidence, /Written assessment/);
  assert.equal(r.conflicts.length, 1);
});

test('the markdown checklist carries checkboxes and the deadline', () => {
  const r = CORE.generate(JSON.parse(CORE.SAMPLE));
  assert.match(r.markdown, /- \[ \] \*\*T01\*\*/);
  assert.match(r.markdown, /Deadline \(one month, Article 12\(3\)\): \*\*2027-01-17\*\*/);
  assert.match(r.markdown, /ALY HUSSEIN ZOPAIR/);
});

test('completeness counts done over applicable tasks', () => {
  const r = CORE.verify({ statuses: { T01: 'done', T02: 'done', T03: 'blocked', T04: 'na' } }, ['T01', 'T02', 'T03', 'T04']);
  assert.equal(r.done, 2);
  assert.equal(r.notApplicable, 1);
  assert.equal(r.completeness, 67);
  assert.deepEqual(r.outstanding, []);
});

test('missing systems is an error, not an empty checklist', () => {
  assert.throws(() => CORE.generate({ organisation: 'x' }), /systems/);
  assert.throws(() => CORE.generate(estate([{ name: 'A', holds_personal_data: true }], '17-12-2026')), /YYYY-MM-DD/);
});
