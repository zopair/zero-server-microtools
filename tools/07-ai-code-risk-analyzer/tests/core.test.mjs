import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '07-ai-code-risk-analyzer', 'index.html'));
const types = (r) => r.findings.map((f) => f.type);

test('comments and strings are blanked, newlines are kept', () => {
  const s = CORE.strip('const a = "x{y}"; // c {\n/* block { */ const b = 1;');
  assert.ok(!s.includes('{y}'));
  assert.ok(!s.includes('block'));
  assert.equal(s.split('\n').length, 2);
});

test('functions are found with brace matching and line numbers', () => {
  const fns = CORE.findFunctions(CORE.strip('function a() {\n  return 1;\n}\nconst b = (x) => {\n  return x;\n};'));
  assert.deepEqual(fns.map((f) => f.name), ['a', 'b']);
  assert.equal(fns[0].line, 1);
  assert.equal(fns[1].line, 4);
});

test('branch count rises with decisions', () => {
  const fns = CORE.findFunctions(CORE.strip('function f(a,b) {\n if (a && b) { return 1; }\n for (let i=0;i<2;i++) { if (i) { return 2; } }\n return 3;\n}'));
  assert.equal(fns[0].complexity, 5); // 1 + if + && + for + if
});

test('the shipped sample is a failing grade with the expected risks', () => {
  const r = CORE.analyze(CORE.SAMPLE);
  const t = types(r);
  for (const want of ['eval', 'innerhtml', 'empty_catch', 'hardcoded_secret', 'sql_concat']) assert.ok(t.includes(want), 'missing ' + want);
  assert.equal(r.grade, 'F');
  assert.equal(r.score, 100);
  assert.ok(r.bySeverity.critical >= 2);
});

test('a string timer is caught in raw text but not in a comment', () => {
  assert.ok(types(CORE.analyze('setTimeout("alert(1)", 10)')).includes('timer_string'));
  assert.ok(!types(CORE.analyze('// setTimeout("alert(1)", 10)\nconst x = 1;')).includes('timer_string'));
});

test('empty catch is flagged, a handled one is not', () => {
  assert.ok(types(CORE.analyze('try { x(); } catch (e) {}')).includes('empty_catch'));
  assert.ok(!types(CORE.analyze('try { x(); } catch (e) { log(e); }')).includes('empty_catch'));
});

test('long and deep functions are reported', () => {
  const long = 'function big() {\n' + Array.from({ length: 70 }, (_, i) => '  const v' + i + ' = ' + i + ';').join('\n') + '\n}';
  assert.ok(types(CORE.analyze(long)).includes('long_function'));
  const deep = 'function d(a) {\n if (a) {\n  if (a) {\n   if (a) {\n    if (a) {\n     return 1;\n    }\n   }\n  }\n }\n}';
  assert.ok(types(CORE.analyze(deep)).includes('deep_nesting'));
});

test('duplicated blocks are found', () => {
  const block = '  const a = one();\n  const b = two();\n  const c = three();\n  const d = four();\n  const e = five();\n';
  const r = CORE.analyze('function x() {\n' + block + '}\nfunction y() {\n' + block + '}');
  assert.ok(types(r).includes('duplicated_block'));
});

test('clean code grades well', () => {
  const src = 'function add(a, b) {\n  return a + b;\n}\n\nfunction label(n) {\n  return n > 0 ? "positive" : "other";\n}\n';
  const r = CORE.analyze(src);
  assert.ok(['A', 'B'].includes(r.grade), 'grade was ' + r.grade);
  assert.equal(r.bySeverity.critical, 0);
});

test('empty input is an error', () => {
  assert.throws(() => CORE.analyze('   '), /Paste a file/);
});
