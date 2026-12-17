import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '05-shadow-ai-leak-checker', 'index.html'));
const types = (r) => r.findings.map((f) => f.type);

test('a clean note scores zero and says it is not proof', () => {
  const r = CORE.scan('Please summarise the meeting note: we agreed to ship on Friday.');
  assert.equal(r.score, 0);
  assert.equal(r.band, 'clean');
  assert.equal(r.findings.length, 0);
  assert.match(r.verdict, /not proof/i);
});

test('a model provider key is caught as a key, not as a generic string', () => {
  const r = CORE.scan('OPENAI_API_KEY=sk-proj-9f2a1c7b4e8d3a6c5b0e1f7a2d9c4b8e6f1a3c5d7e9b2');
  assert.ok(types(r).includes('openai_key'));
  assert.equal(r.band, 'critical');
  assert.ok(!types(r).includes('high_entropy'));
});

test('each credential family is recognised', () => {
  const cases = [
    ['AKIAIOSFODNN7EXAMPLE', 'aws_key'],
    ['ghp_1234567890abcdefghijklmnopqrstuvwxyz', 'github_token'],
    ['xoxb-EXAMPLE-not-a-real-token', 'slack_token'],
    ['AIzaSyD1234567890abcdefghijklmnopqrstuv', 'google_key'],
    ['sk_live_1234567890abcdef', 'stripe_key'],
    ['postgres://svc:hunter2@db-prod-01.corp:5432/billing', 'connection_string'],
    ['Authorization: Bearer abcdefghijklmnopqrstuvwxyz123456', 'bearer'],
    ['password=Sup3rS3cret!', 'password_assignment'],
  ];
  for (const [text, type] of cases) {
    assert.ok(types(CORE.scan(text)).includes(type), `${type} not found in: ${text}`);
  }
});

test('cards must pass Luhn', () => {
  assert.ok(types(CORE.scan('card 4111 1111 1111 1111')).includes('card'));
  assert.ok(!types(CORE.scan('order 4111 1111 1111 1112')).includes('card'));
});

test('internal network detail is flagged', () => {
  assert.ok(types(CORE.scan('the box is at 10.42.7.19')).includes('internal_ip'));
  assert.ok(types(CORE.scan('call db-prod-01.corp now')).includes('internal_host'));
  assert.ok(!types(CORE.scan('the box is at 8.8.8.8')).includes('internal_ip'));
});

test('a confidential marker alone is not clean', () => {
  const r = CORE.scan('This is confidential - do not share outside the team.');
  assert.ok(types(r).includes('confidential_marker'));
  assert.notEqual(r.band, 'clean');
});

test('entropy rule flags a generated-looking string', () => {
  assert.ok(CORE.entropy('aB3xK9mQ2pL7vR4tY8nC1zW6') > 4.2);
  assert.ok(types(CORE.scan('token aB3xK9mQ2pL7vR4tY8nC1zW6')).includes('high_entropy'));
  assert.ok(!types(CORE.scan('the quick brown fox jumps over the lazy dog')).includes('high_entropy'));
});

test('the safe version replaces every finding', () => {
  const r = CORE.scan(CORE.SAMPLE);
  assert.ok(r.findings.length >= 8);
  assert.ok(!r.safe.includes('sk-proj-'));
  assert.ok(!r.safe.includes('Pa55w0rd'));
  assert.ok(!r.safe.includes('4111 1111 1111 1111'));
  assert.match(r.safe, /\[OPENAI_KEY\]/);
});

test('the sample lands in the critical band with a full score', () => {
  const r = CORE.scan(CORE.SAMPLE);
  assert.equal(r.band, 'critical');
  assert.equal(r.score, 100);
  assert.ok(r.bySeverity.critical >= 2);
});

test('repeats of one type count half after the first', () => {
  const one = CORE.scan('a@example.com');
  const two = CORE.scan('a@example.com b@example.com');
  assert.equal(one.score, 8);
  assert.equal(two.score, 12);
});
