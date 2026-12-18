import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '26-offboarding-checklist', 'index.html'));
const base = { who: 'A. Example', role: 'Analyst', lastDay: '2026-12-31', systems: 'sso,email,vpn', privileged: false, contractor: false };
const bySystem = (r, id) => r.tasks.filter((t) => t.system === id);

test('the shipped example builds the full checklist', () => {
  const r = CORE.build(CORE.SAMPLE);
  assert.equal(r.lastDay, '2026-12-31');
  assert.equal(r.systems.length, 10);
  assert.equal(r.tasks.length, 14, 'ten systems plus four universal tasks');
  assert.equal(r.unknown.length, 0);
  assert.match(r.verdict, /14 task\(s\)/);
  assert.match(r.markdown, /^# Offboarding checklist: A\. Example/m);
});

test('deadlines follow the last working day and the per-system timing', () => {
  const r = CORE.build(base);
  assert.equal(bySystem(r, 'sso')[0].deadline, '2026-12-31', 'SSO goes on the last day');
  assert.equal(bySystem(r, 'vpn')[0].deadline, '2026-12-31');
  const handover = r.tasks.find((t) => /Transfer ownership/.test(t.label));
  assert.equal(handover.deadline, '2026-12-30', 'the handover has to happen before the last day');
});

test('a critical system on a privileged account moves to before the last day', () => {
  const normal = CORE.build({ ...base, systems: 'aws' });
  assert.equal(bySystem(normal, 'aws')[0].when, 'before');
  assert.equal(bySystem(normal, 'aws')[0].deadline, '2026-12-30');
  const plain = CORE.build({ ...base, systems: 'slack' });
  assert.equal(bySystem(plain, 'slack')[0].when, 'on');
});

test('privileged access pulls every critical system forward', () => {
  const r = CORE.build({ ...base, systems: 'sso,email,slack', privileged: true });
  assert.equal(bySystem(r, 'sso')[0].deadline, '2026-12-30');
  assert.equal(bySystem(r, 'email')[0].deadline, '2026-12-30');
  assert.equal(bySystem(r, 'slack')[0].deadline, '2026-12-31');
  assert.equal(r.before, 3, 'two critical systems plus the handover task');
});

test('the universal tasks are always present, including the day-after sign-in check', () => {
  const r = CORE.build(base);
  const universal = r.tasks.filter((t) => t.system === 'universal');
  assert.equal(universal.length, 4);
  const signIn = universal.find((t) => /sign in/.test(t.label));
  assert.equal(signIn.deadline, '2027-01-01');
  assert.equal(signIn.risk, 'critical');
});

test('a contractor gets the contract-end task and an employee does not', () => {
  const contractor = CORE.build({ ...base, contractor: true });
  assert.ok(contractor.tasks.some((t) => /contract record/.test(t.label)));
  assert.equal(contractor.tasks.filter((t) => t.system === 'universal').length, 5);
  assert.equal(CORE.build(base).tasks.filter((t) => t.system === 'universal').length, 4);
});

test('the order puts critical and pre-last-day work first', () => {
  const r = CORE.build(CORE.SAMPLE);
  const ranks = r.tasks.map((t) => ({ risk: t.risk, when: t.when, step: t.step }));
  const criticalBefore = ranks.filter((t) => t.risk === 'critical' && t.when === 'before').map((t) => t.step);
  const mediums = ranks.filter((t) => t.risk === 'medium').map((t) => t.step);
  assert.ok(Math.max(...criticalBefore) < Math.min(...mediums), 'a medium task is scheduled before a critical pre-day task');
  assert.deepEqual(r.tasks.map((t) => t.step), r.tasks.map((_, i) => i + 1));
});

test('every task names an owner and the evidence to capture', () => {
  const r = CORE.build(CORE.SAMPLE);
  for (const t of r.tasks) {
    assert.ok(t.owner && t.owner.length > 1, 'task without owner: ' + t.label);
    assert.ok(t.evidence && t.evidence.length > 10, 'task without evidence: ' + t.label);
  }
  assert.ok(r.byOwner.length >= 4);
});

test('unrecognised system ids are reported, not silently dropped', () => {
  const r = CORE.build({ ...base, systems: 'sso, mainframe, carrier-pigeon' });
  assert.deepEqual(r.unknown, ['mainframe', 'carrier-pigeon']);
  assert.match(r.verdict, /Unrecognised ids ignored: mainframe, carrier-pigeon/);
});

test('invalid input is refused with the field named', () => {
  assert.throws(() => CORE.build({ ...base, who: '  ' }), /Name the person leaving/);
  assert.throws(() => CORE.build({ ...base, lastDay: '31/12/2026' }), /last working day must be written as YYYY-MM-DD/);
  assert.throws(() => CORE.build({ ...base, systems: '' }), /List at least one system/);
  assert.throws(() => CORE.build({ ...base, systems: 'nothing,here' }), /None of those system ids is in the catalogue/);
});

test('the catalogue is complete and every entry is usable', () => {
  assert.ok(CORE.CATALOG.length >= 16);
  const ids = new Set();
  for (const c of CORE.CATALOG) {
    assert.ok(!ids.has(c.id), 'duplicate catalogue id: ' + c.id);
    ids.add(c.id);
    assert.ok(c.label && c.owner && c.evidence, c.id + ' is incomplete');
    assert.ok(['before', 'on', 'd1', 'd7'].includes(c.when), c.id + ' has an unknown timing');
    assert.ok(['critical', 'high', 'medium'].includes(c.risk), c.id + ' has an unknown risk');
  }
});

test('the markdown checklist has a row per task and a sign-off', () => {
  const r = CORE.build(CORE.SAMPLE);
  const rows = r.markdown.split('\n').filter((l) => /^\| \d+ \|/.test(l));
  assert.equal(rows.length, r.tasks.length);
  assert.match(r.markdown, /## Sign-off/);
});
