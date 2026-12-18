import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '21-kill-switch-policy', 'index.html'));
const ids = (r) => r.triggers.map((t) => t.id);

test('the shipped example produces the full policy', () => {
  const r = CORE.generate(CORE.SAMPLE);
  assert.equal(r.triggers.length, 8, 'seven base triggers plus the approval gate');
  assert.deepEqual(ids(r), ['spend_hour', 'spend_day', 'tool_calls', 'retries', 'runtime', 'error_rate', 'manual', 'approval_gate']);
  assert.equal(r.states.length, 3);
  assert.equal(r.killSwitch.length, 3);
  assert.equal(r.checklist.length, 8);
  assert.equal(r.warnings.length, 0);
  assert.match(r.markdown, /^# Agent stop policy: invoice-triage-agent/m);
  for (const section of ['## Stop triggers', '## Circuit breaker', '## Kill switch', '## Escalation', '## Evidence checklist']) {
    assert.ok(r.markdown.includes(section), 'policy is missing ' + section);
  }
});

test('declared limits appear in the trigger thresholds and the header', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, spendPerHour: 40, spendPerDay: 400, toolCallsPerTask: 12, runtimeMinutes: 5, errorRatePct: 10 });
  assert.equal(r.triggers.find((t) => t.id === 'spend_hour').threshold, '$40 / hour');
  assert.equal(r.triggers.find((t) => t.id === 'tool_calls').threshold, '12 calls');
  assert.equal(r.triggers.find((t) => t.id === 'runtime').threshold, '5 minutes');
  assert.equal(r.triggers.find((t) => t.id === 'error_rate').threshold, '10%');
  assert.match(r.markdown, /Limits: \$40\/hour, \$400\/day, 12 tool calls per task/);
});

test('a supervised agent gets no approval gate', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, autonomy: 'supervised' });
  assert.equal(ids(r).includes('approval_gate'), false);
  assert.equal(r.triggers.length, 7);
  assert.match(r.verdict, /human approving actions\./);
});

test('autonomous autonomy adds the gate and the warning', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, autonomy: 'autonomous' });
  assert.ok(ids(r).includes('approval_gate'));
  assert.equal(r.triggers.find((t) => t.id === 'approval_gate').threshold, '$12.5 or any destructive tool call');
  assert.ok(r.warnings.some((w) => /autonomous/.test(w)));
});

test('the breaker cool-down scales with the runtime cap', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, runtimeMinutes: 7 });
  assert.match(r.states.find((s) => s.state === 'open').exits, /14 minutes/);
});

test('each kill-switch layer names how to test it', () => {
  const r = CORE.generate(CORE.SAMPLE);
  assert.deepEqual(r.killSwitch.map((k) => k.layer), ['Flag', 'Queue', 'Credentials']);
  for (const k of r.killSwitch) assert.ok(k.what.length > 20 && k.test.length > 20, k.layer + ' is not testable');
});

test('risky combinations are warned about, not silently accepted', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, retriesPerStep: 8, runtimeMinutes: 120, errorRatePct: 70, spendPerDay: 20 });
  assert.equal(r.warnings.length, 4);
  assert.ok(r.warnings.some((w) => /five/.test(w)));
  assert.ok(r.warnings.some((w) => /hour/.test(w)));
  assert.ok(r.warnings.some((w) => /50%/.test(w)));
  assert.ok(r.warnings.some((w) => /daily cap is not above/.test(w)));
});

test('an unnamed agent is refused', () => {
  assert.throws(() => CORE.generate({ ...CORE.SAMPLE, name: '   ' }), /Give the agent a name/);
  assert.throws(() => CORE.generate({}), /Give the agent a name/);
});

test('a missing or impossible limit is refused with the field named', () => {
  assert.throws(() => CORE.generate({ ...CORE.SAMPLE, spendPerHour: 'abc' }), /"Spend cap per hour" needs a number/);
  assert.throws(() => CORE.generate({ ...CORE.SAMPLE, toolCallsPerTask: 0 }), /"Tool calls per task" must be greater than zero/);
  assert.throws(() => CORE.generate({ ...CORE.SAMPLE, errorRatePct: 140 }), /between 0 and 100/);
  assert.throws(() => CORE.generate({ ...CORE.SAMPLE, autonomy: 'yolo' }), /Autonomy must be one of/);
});

test('an unowned policy is allowed but flagged', () => {
  const r = CORE.generate({ ...CORE.SAMPLE, owner: '' });
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0], /No owner is named/);
  assert.match(r.markdown, /Owner: UNASSIGNED/);
});

test('the same input produces the same policy', () => {
  assert.equal(CORE.generate(CORE.SAMPLE).markdown, CORE.generate(CORE.SAMPLE).markdown);
});

test('every checklist item carries the evidence that proves it', () => {
  const r = CORE.generate(CORE.SAMPLE);
  for (const c of r.checklist) assert.ok(c.item.length > 20 && c.evidence.length > 10, 'weak checklist item: ' + c.item);
});
