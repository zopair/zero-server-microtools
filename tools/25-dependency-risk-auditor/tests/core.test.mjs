import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '25-dependency-risk-auditor', 'index.html'));
const rules = (r) => r.findings.map((f) => f.rule);
const find = (r, rule) => r.findings.find((f) => f.rule === rule);
const pkg = (o) => JSON.stringify(o);

const CLEAN = pkg({
  name: 'acme-lib', version: '1.0.0', license: 'MIT', engines: { node: '>=20' },
  dependencies: { lodash: '4.17.21', 'date-fns': '3.6.0' },
  devDependencies: { typescript: '5.4.5' },
});

test('the shipped example is flagged on the rules it was written to catch', () => {
  const r = CORE.audit(CORE.SAMPLE);
  for (const rule of ['wildcard_range', 'source_spec', 'install_script', 'duplicate_dependency', 'known_deprecated', 'floating_major']) {
    assert.ok(rules(r).includes(rule), 'missing ' + rule + ' in ' + rules(r).join(','));
  }
  assert.equal(r.band, 'high');
  assert.ok(r.score >= 40);
  assert.match(r.verdict, /pinned\)/);
});

test('a clean package.json produces no findings', () => {
  const r = CORE.audit(CLEAN);
  assert.deepEqual(r.findings, []);
  assert.equal(r.band, 'clean');
  assert.equal(r.pinnedPct, 100);
  assert.match(r.verdict, /No declared-rule finding/);
});

test('wildcard, caret and tilde ranges are three different severities', () => {
  const r = CORE.audit(pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, dependencies: { a: '*', b: '^1.2.3', c: '~1.2.3' } }));
  assert.equal(find(r, 'wildcard_range').severity, 'high');
  assert.equal(find(r, 'wildcard_range').where, 'a');
  assert.equal(find(r, 'floating_major').severity, 'medium');
  assert.equal(find(r, 'floating_minor').severity, 'low');
});

test('a git or file source is a high finding', () => {
  const r = CORE.audit(pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, dependencies: { a: 'git+ssh://git@example.test/a.git', b: 'file:../b' } }));
  const sources = r.findings.filter((f) => f.rule === 'source_spec');
  assert.equal(sources.length, 2);
  assert.ok(sources.every((f) => f.severity === 'high'));
});

test('install hooks are flagged by name', () => {
  const r = CORE.audit(pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, scripts: { postinstall: 'node patch.js', test: 'jest' }, dependencies: {} }));
  assert.equal(find(r, 'install_script').where, 'scripts.postinstall');
  assert.equal(rules(r).filter((x) => x === 'install_script').length, 1, 'a test script is not an install hook');
});

test('a duplicate across sections is reported with both sections', () => {
  const r = CORE.audit(pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, dependencies: { a: '1.0.0' }, devDependencies: { a: '1.0.0' } }));
  const dup = find(r, 'duplicate_dependency');
  assert.match(dup.evidence, /dependencies and devDependencies/);
});

test('a missing lockfile is the critical finding and can be cleared', () => {
  const without = CORE.audit(CLEAN, { hasLockfile: false });
  assert.equal(find(without, 'no_lockfile').severity, 'critical');
  assert.equal(without.band, 'critical');
  assert.equal(rules(CORE.audit(CLEAN, { hasLockfile: true })).includes('no_lockfile'), false);
});

test('the dependency count limit is configurable', () => {
  const many = pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, dependencies: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['p' + i, '1.0.0'])) });
  assert.equal(rules(CORE.audit(many, { maxDependencies: 10 })).includes('dependency_count'), true);
  assert.equal(rules(CORE.audit(many, { maxDependencies: 50 })).includes('dependency_count'), false);
});

test('missing metadata fields are reported but do not dominate', () => {
  const r = CORE.audit(pkg({ dependencies: { a: '1.0.0' } }));
  for (const rule of ['no_name', 'no_version', 'no_licence', 'no_engines']) assert.ok(rules(r).includes(rule), 'missing ' + rule);
  assert.equal(r.counts.critical, 0);
});

test('invalid JSON, an empty file and a non-object are errors', () => {
  assert.throws(() => CORE.audit('{ "name": '), /not valid JSON/);
  assert.throws(() => CORE.audit(''), /Paste the package.json first/);
  assert.throws(() => CORE.audit('[]'), /must be a JSON object/);
  assert.throws(() => CORE.audit('"a string"'), /must be a JSON object/);
});

test('the pinned ratio counts only ranges that start with a digit', () => {
  const r = CORE.audit(pkg({ name: 'x', version: '1.0.0', license: 'MIT', engines: {}, dependencies: { a: '1.0.0', b: '^1.0.0', c: '2.1.3', d: 'latest' } }));
  assert.equal(r.pinned, 2);
  assert.equal(r.pinnedPct, 50);
});

test('findings are ordered by severity', () => {
  const r = CORE.audit(CORE.SAMPLE, { hasLockfile: false });
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  for (let i = 1; i < r.findings.length; i++) assert.ok(order[r.findings[i - 1].severity] <= order[r.findings[i].severity]);
  assert.equal(r.findings[0].severity, 'critical');
});
