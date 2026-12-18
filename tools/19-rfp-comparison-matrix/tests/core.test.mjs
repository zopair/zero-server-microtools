import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '19-rfp-comparison-matrix', 'index.html'));
const HEAD = 'requirement,weight,must_have,A,B';
const v = (r, name) => r.vendors.find((x) => x.vendor === name);

test('weighted scores match a hand calculation', () => {
  const r = CORE.rank([HEAD, 'r1,10,no,5,3', 'r2,10,no,1,3'].join('\n'));
  // A: (10*5 + 10*1) / (20*5) = 60/100 = 60 ; B: (30+30)/100 = 60
  assert.equal(v(r, 'A').score, 60);
  assert.equal(v(r, 'B').score, 60);
  assert.equal(r.margin, 0);
  assert.equal(r.nearTie, false);
  assert.ok(r.ties.length >= 1, 'an exact tie should be reported');
});

test('the must-have gate disqualifies a vendor and ranks it last', () => {
  const r = CORE.rank([HEAD, 'r1,10,yes,5,1', 'r2,10,no,1,5'].join('\n'), { passMark: 3 });
  assert.equal(v(r, 'A').qualified, true);
  assert.equal(v(r, 'B').qualified, false);
  assert.deepEqual(v(r, 'B').failedMustHaves, ['r1']);
  assert.equal(r.winner, 'A');
  assert.equal(r.vendors[r.vendors.length - 1].vendor, 'B');
  assert.equal(r.vendors[r.vendors.length - 1].rank, null);
  assert.match(r.verdict, /failed a must-have/);
});

test('a pass mark can be moved', () => {
  const text = [HEAD, 'r1,10,yes,5,2'].join('\n');
  assert.equal(CORE.rank(text, { passMark: 3 }).winner, 'A');
  assert.equal(CORE.rank(text, { passMark: 2 }).qualifiedCount, 2);
});

test('the shipped example ranks Nimbus first and names the decisive requirement', () => {
  const r = CORE.rank(CORE.SAMPLE);
  assert.equal(r.winner, 'Nimbus Cloud');
  assert.ok(r.margin > 0);
  assert.ok(r.decisive, 'no decisive requirement reported');
  assert.ok(r.decisive.requirement.length > 0);
  assert.equal(r.requirements.length, 10);
  assert.equal(r.totalWeight, 56);
  assert.equal(r.disqualifiedCount, 1, 'Orbit fails the SSO and SOC 2 must-haves');
});

test('the decisive requirement is the one with the biggest gap between the top two', () => {
  const r = CORE.rank([HEAD, 'cheap,10,no,5,1', 'minor,1,no,1,2'].join('\n'));
  assert.equal(r.decisive.requirement, 'cheap');
  assert.ok(r.decisive.gap > 0);
});

test('no vendor passing the gate is stated as such', () => {
  const r = CORE.rank([HEAD, 'r1,10,yes,1,1'].join('\n'), { passMark: 4 });
  assert.equal(r.winner, null);
  assert.equal(r.qualifiedCount, 0);
  assert.match(r.verdict, /No vendor passes the must-have gate/);
});

test('an out-of-range score is an error naming the cell', () => {
  assert.throws(() => CORE.rank([HEAD, 'r1,10,no,6,3'].join('\n')), /score for A is "6"/);
  assert.throws(() => CORE.rank([HEAD, 'r1,10,no,-1,3'].join('\n')), /score for A is "-1"/);
  assert.throws(() => CORE.rank([HEAD, 'r1,10,no,abc,3'].join('\n')), /score for A is "abc"/);
});

test('a blank score is counted as zero and warned about', () => {
  const r = CORE.rank([HEAD, 'r1,10,no,,4'].join('\n'));
  assert.equal(v(r, 'A').score, 0);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0].message, /counted as 0/);
});

test('a bad weight, a missing column and too few vendors are errors', () => {
  assert.throws(() => CORE.rank([HEAD, 'r1,0,no,3,3'].join('\n')), /weight "0" must be a positive number/);
  assert.throws(() => CORE.rank('requirement,weight\nr1,10'), /Missing column "must_have"/);
  assert.throws(() => CORE.rank('requirement,weight,must_have,A\nr1,10,no,3'), /at least two vendor columns/);
  assert.throws(() => CORE.rank(''), /header row and at least one requirement row/);
});

test('weights may carry a percent sign and must-have accepts several spellings', () => {
  const r = CORE.rank(['requirement,weight,must_have,A,B', 'r1,20%,yes,5,3', 'r2,10,required,2,4'].join('\n'));
  assert.equal(r.totalWeight, 30);
  assert.equal(r.requirements[0].mustHave, true);
  assert.equal(r.requirements[1].mustHave, true);
});

test('a one-point margin is called a near tie', () => {
  const r = CORE.rank(['requirement,weight,must_have,A,B', 'r1,100,no,5,4'].join('\n'));
  assert.equal(r.margin, 20);
  const close = CORE.rank(['requirement,weight,must_have,A,B', 'r1,50,no,5,4', 'r2,50,no,4,5'].join('\n'));
  assert.equal(close.margin, 0);
  const near = CORE.rank(['requirement,weight,must_have,A,B,C', 'r1,100,no,5,5,4', 'r2,0.4,no,5,4,5'].join('\n'));
  assert.ok(near.margin > 0 && near.margin < 2, 'margin was ' + near.margin);
  assert.equal(near.nearTie, true);
  assert.match(near.verdict, /under two points/);
});

test('per-requirement contributions are exposed for each vendor', () => {
  const r = CORE.rank([HEAD, 'r1,10,no,5,1'].join('\n'));
  assert.deepEqual(v(r, 'A').perRequirement[0], { requirement: 'r1', weight: 10, score: 5, contribution: 50 });
  assert.equal(v(r, 'A').points, 50);
});
