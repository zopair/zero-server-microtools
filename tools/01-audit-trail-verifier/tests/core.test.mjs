import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '01-audit-trail-verifier', 'index.html'));
const line = (o) => JSON.stringify(o);
const log = (arr) => arr.map(line).join('\n');

test('SHA-256 matches the published vectors', () => {
  assert.equal(CORE.sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(CORE.sha256(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(CORE.sha256('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'),
    '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
});

test('HMAC-SHA256 matches RFC 4231 case 2', () => {
  assert.equal(CORE.hmacSha256('Jefe', 'what do ya want for nothing?'),
    '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
});

test('canonical form does not depend on key order', () => {
  assert.equal(CORE.canonical({ b: 1, a: { d: 2, c: 3 } }), CORE.canonical({ a: { c: 3, d: 2 }, b: 1 }));
});

test('a clean chain verifies', () => {
  const r = CORE.verify(CORE.SAMPLE);
  assert.equal(r.ok, true);
  assert.equal(r.entries, 6);
  assert.equal(r.critical, 0);
  assert.equal(r.problems.length, 0);
  assert.match(r.head, /^[0-9a-f]{64}$/);
});

test('an edited payload is caught on its line', () => {
  const entries = CORE.build([{ ts: 't1', actor: 'a', action: 'x', payload: { n: 1 } }]);
  entries[0].payload.n = 2;
  const r = CORE.verify(log(entries));
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.code === 'HASH_MISMATCH' && p.line === 1));
});

test('a deleted entry breaks the sequence and the link', () => {
  const r = CORE.verify(CORE.TAMPERED);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.code === 'SEQ_GAP'));
  assert.ok(r.problems.some((p) => p.code === 'PREV_MISMATCH'));
});

test('reordering two entries is detected', () => {
  const e = CORE.build([
    { ts: 't1', actor: 'a', action: 'one', payload: {} },
    { ts: 't2', actor: 'a', action: 'two', payload: {} },
  ]);
  const r = CORE.verify(log([e[1], e[0]]));
  assert.equal(r.ok, false);
  assert.ok(r.problems.length > 0);
});

test('signatures verify with the right key and fail with another', () => {
  const e = CORE.build([{ ts: 't1', actor: 'a', action: 'x', payload: {} }], { key: 'shared-secret' });
  assert.equal(CORE.verify(log(e), { key: 'shared-secret' }).ok, true);
  const wrong = CORE.verify(log(e), { key: 'other-secret' });
  assert.equal(wrong.ok, false);
  assert.ok(wrong.problems.some((p) => p.code === 'SIG_MISMATCH'));
  const unsigned = CORE.verify(log(CORE.build([{ ts: 't1', actor: 'a', action: 'x', payload: {} }])), { key: 'shared-secret' });
  assert.ok(unsigned.problems.some((p) => p.code === 'SIG_MISSING'));
});

test('a head hash catches an appended entry', () => {
  const r = CORE.verify(CORE.SAMPLE, { expectedHead: 'f'.repeat(64) });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.code === 'HEAD_MISMATCH'));
});

test('a saved head hash catches deletion of the last entry', () => {
  const full = CORE.build([
    { ts: 't1', actor: 'a', action: 'one', payload: {} },
    { ts: 't2', actor: 'a', action: 'two', payload: {} },
    { ts: 't3', actor: 'a', action: 'three', payload: {} },
  ]);
  const head = CORE.verify(log(full)).head; // recorded the last time the log was verified
  const truncated = log(full.slice(0, 2)); // the last record was deleted afterwards

  // Without the recorded head hash the truncation is invisible: the remaining chain is intact.
  const blind = CORE.verify(truncated);
  assert.equal(blind.ok, true);
  assert.equal(blind.entries, 2);

  // With it, the same file is caught.
  const caught = CORE.verify(truncated, { expectedHead: head });
  assert.equal(caught.ok, false);
  assert.ok(caught.problems.some((p) => p.code === 'HEAD_MISMATCH'));
  assert.equal(caught.critical, 1);

  // And the head hash still matches the log it came from.
  assert.equal(CORE.verify(log(full), { expectedHead: head }).ok, true);
});

test('invalid JSON and missing fields are reported, not swallowed', () => {
  const r = CORE.verify('{"seq":1,"ts":"t","actor":"a","action":"x","payload":{}}\nnot json');
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.code === 'JSON_INVALID' && p.line === 2));
  assert.ok(r.problems.some((p) => p.code === 'MISSING_FIELD'));
});

test('an empty log is not reported as verified', () => {
  const r = CORE.verify('   ');
  assert.equal(r.ok, false);
  assert.equal(r.entries, 0);
});
