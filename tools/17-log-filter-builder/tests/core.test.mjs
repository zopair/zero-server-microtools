import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '17-log-filter-builder', 'index.html'));
const LOG = CORE.SAMPLE;

test('templating replaces timestamps, uuids, ips and numbers with named placeholders', () => {
  const t = CORE.template('2026-12-17T09:14:02.113Z ERROR id=9b8a7c6d-5e4f-4a3b-2c1d-0e9f8a7b6c5d host=10.2.3.44 ms=1204');
  assert.ok(!/\d{4}-\d{2}-\d{2}T/.test(t), 'timestamp not templated: ' + t);
  assert.ok(!/9b8a7c6d/.test(t), 'uuid not templated: ' + t);
  assert.ok(!/10\.2\.3\.44/.test(t), 'ip not templated: ' + t);
  assert.ok(!/1204/.test(t), 'number not templated: ' + t);
  assert.match(t, /ERROR/);
});

test('the noise profile groups the sample by template and counts it', () => {
  const r = CORE.testPattern(LOG, 'ERROR');
  assert.equal(r.total, 10);
  assert.ok(r.noise.length >= 3);
  assert.equal(r.noise.reduce((s, n) => s + n.count, 0), 10);
  assert.ok(r.noise[0].count >= r.noise[1].count, 'noise profile is not sorted');
});

test('a pattern built from the marked lines keeps exactly those lines', () => {
  const r = CORE.buildPattern(LOG, '3, 5, 9');
  assert.equal(r.keepCount, 3);
  assert.equal(r.coverage, 100);
  assert.equal(r.falsePositives, 0, 'pattern leaked: ' + r.pattern);
  assert.equal(r.matched, 3);
  assert.equal(r.kept.length, 3);
  assert.match(r.verdict, /keeps all 3/);
});

test('the built pattern is a real regex that survives a new line of the same shape', () => {
  const r = CORE.buildPattern(LOG, '9');
  const fresh = '2026-12-18T01:02:03.456Z ERROR db pool exhausted id=00000000-1111-4222-8333-444444444444 host=10.9.9.9 conns=51 max=51';
  const re = new RegExp(r.pattern, 'i');
  assert.ok(re.test(fresh), 'pattern did not generalise: ' + r.pattern);
});

test('special characters in the log are escaped, not treated as regex syntax', () => {
  const text = 'price [usd] = 12 (net)\nother line $100 + tax';
  const r = CORE.buildPattern(text, '1');
  const re = new RegExp(r.pattern, 'i');
  assert.ok(re.test('price [usd] = 12 (net)'), 'escaped pattern did not match its own line: ' + r.pattern);
  assert.equal(re.test('other line $100 + tax'), false);
});

test('a hand-written pattern reports what it keeps and drops', () => {
  const r = CORE.testPattern(LOG, 'ERROR|WARN');
  assert.equal(r.matched, 4);
  assert.equal(r.dropped.length, 6);
  assert.equal(r.coverage, 40);
  assert.equal(r.kept.length, r.matched);
});

test('the case flag is honoured', () => {
  const sensitive = CORE.testPattern(LOG, 'error', { ignoreCase: false });
  const insensitive = CORE.testPattern(LOG, 'error', { ignoreCase: true });
  assert.equal(sensitive.matched, 2, 'lower-case error= fields only');
  assert.equal(insensitive.matched, 3, 'the ERROR level lines as well');
  assert.ok(sensitive.matched < insensitive.matched);
  assert.match(CORE.testPattern(LOG, 'panic').verdict, /matches none/);
});

test('an invalid pattern is an error with the engine message, not an empty result', () => {
  assert.throws(() => CORE.testPattern(LOG, 'ERROR('), /not valid/);
  assert.throws(() => CORE.testPattern(LOG, ''), /Give a pattern to test/);
});

test('line specifications are parsed and validated', () => {
  assert.deepEqual(CORE.parseIndexes('3, 4, 9', 10), [2, 3, 8]);
  assert.deepEqual(CORE.parseIndexes('2-4', 10), [1, 2, 3]);
  assert.deepEqual(CORE.parseIndexes('4,4,2', 10), [1, 3]);
  assert.throws(() => CORE.parseIndexes('11', 10), /outside the sample/);
  assert.throws(() => CORE.parseIndexes('zero', 10), /not a line number/);
  assert.throws(() => CORE.parseIndexes('', 10), /at least one line number/);
});

test('empty log input is an error', () => {
  assert.throws(() => CORE.buildPattern('', '1'), /Paste some log lines/);
  assert.throws(() => CORE.testPattern('   ', 'ERROR'), /Paste some log lines/);
});

test('a pattern that matches nothing says so plainly', () => {
  const r = CORE.testPattern(LOG, 'panic');
  assert.equal(r.matched, 0);
  assert.match(r.verdict, /matches none/);
});

test('keeping dissimilar lines produces an alternation and reports the extra lines it drags in', () => {
  const r = CORE.buildPattern(LOG, '1, 9');
  assert.match(r.pattern, /^\(\?:/);
  assert.equal(r.templateCount, 2);
  assert.equal(r.matched, 4, 'line 1 shares its template with two other INFO request lines');
  assert.equal(r.falsePositives, 2);
  assert.match(r.verdict, /plus 2 more/);
});
