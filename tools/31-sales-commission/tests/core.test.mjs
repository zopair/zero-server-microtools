import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '31-sales-commission', 'index.html'));
const PLAN = 'quota=1000\ntier=0,1.0,0.10\ntier=1.0,2.0,0.20\ntier=2.0,,0.30';
const one = (amount, plan = PLAN) => CORE.compute('deal_id,rep,amount,split\nD-1,Aly,' + amount + ',', plan);

test('the shipped example credits two reps and rejects four rows', () => {
  const r = CORE.compute(CORE.SAMPLE_CSV, CORE.SAMPLE_PLAN);
  assert.equal(r.rows, 9);
  assert.equal(r.valid, 5);
  assert.equal(r.disputes.length, 4);
  assert.equal(r.reps.length, 2);
  assert.deepEqual(r.reps.map((x) => x.rep).sort(), ['Aly', 'Sara']);
});

test('the shipped example produces the exact per-rep commission', () => {
  const r = CORE.compute(CORE.SAMPLE_CSV, CORE.SAMPLE_PLAN);
  const aly = r.reps.find((x) => x.rep === 'Aly');
  const sara = r.reps.find((x) => x.rep === 'Sara');
  assert.equal(aly.credited, 35400);
  assert.equal(aly.commission, 1770);
  assert.equal(sara.credited, 42600);
  assert.equal(sara.commission, 2130);
  assert.equal(r.totals.credited, 78000);
  assert.equal(r.totals.commission, 3900);
});

test('commission is marginal, so a deal across three bands pays each band its own rate', () => {
  const r = one(2500);
  const rep = r.reps[0];
  assert.equal(rep.credited, 2500);
  assert.equal(rep.tiers.length, 3);
  assert.deepEqual(rep.tiers.map((t) => t.commission), [100, 200, 150]);
  assert.equal(rep.commission, 450);
  assert.equal(rep.attainment, 2.5);
});

test('exactly reaching quota pays only the first band', () => {
  const r = one(1000);
  assert.equal(r.reps[0].tiers.length, 1);
  assert.equal(r.reps[0].commission, 100);
  assert.equal(r.reps[0].attainment, 1);
});

test('each band line rounds half-up to the cent and the total is the sum of rounded lines', () => {
  const plan = 'quota=100\ntier=0,1.0,0.0333';
  const r = one(10.10, plan);
  assert.equal(r.reps[0].tiers[0].commission, 0.34);
  assert.equal(r.reps[0].commission, 0.34);
  assert.equal(CORE.round2(1.005), 1.01);
  assert.equal(CORE.round2(2.675), 2.68);
});

test('a split deal credits each rep their share, not the whole amount', () => {
  const r = CORE.compute('deal_id,rep,amount,split\nD-1,Aly;Sara,9000,Aly:60;Sara:40', CORE.SAMPLE_PLAN);
  assert.equal(r.reps.find((x) => x.rep === 'Aly').credited, 5400);
  assert.equal(r.reps.find((x) => x.rep === 'Sara').credited, 3600);
  assert.equal(r.totals.credited, 9000);
});

test('a split that does not total 100 is a dispute, not a payment', () => {
  const r = CORE.compute('deal_id,rep,amount,split\nD-1,Sam,7000,Aly:50;Sara:40', CORE.SAMPLE_PLAN);
  assert.equal(r.valid, 0);
  assert.match(r.disputes[0].issue, /total 90/);
  assert.equal(r.reps.length, 0);
});

test('a split entry without a percent is a dispute', () => {
  const r = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,100,Aly;Sara:50', CORE.SAMPLE_PLAN);
  assert.equal(r.valid, 0);
  assert.match(r.disputes[0].issue, /name:percent/);
});

test('a duplicate deal id is rejected on the second appearance only', () => {
  const r = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,100,\nD-1,Aly,100,', CORE.SAMPLE_PLAN);
  assert.equal(r.valid, 1);
  assert.equal(r.disputes.length, 1);
  assert.equal(r.disputes[0].row, 3);
  assert.match(r.disputes[0].issue, /more than once/);
  assert.equal(r.reps[0].credited, 100);
});

test('a blank rep is a dispute and the row pays nobody', () => {
  const r = CORE.compute('deal_id,rep,amount,split\nD-1,,500,', CORE.SAMPLE_PLAN);
  assert.equal(r.valid, 0);
  assert.match(r.disputes[0].issue, /rep is blank/);
});

test('a zero or negative amount is a dispute', () => {
  const zero = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,0,', CORE.SAMPLE_PLAN);
  assert.match(zero.disputes[0].issue, /greater than zero/);
  const negative = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,-2000,', CORE.SAMPLE_PLAN);
  assert.match(negative.disputes[0].issue, /greater than zero/);
});

test('a non-numeric amount is a dispute, and a currency-formatted amount is not', () => {
  const bad = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,abc,', CORE.SAMPLE_PLAN);
  assert.match(bad.disputes[0].issue, /not a number/);
  const good = CORE.compute('deal_id,rep,amount,split\nD-1,Aly,"$1,200.50",', CORE.SAMPLE_PLAN);
  assert.equal(good.reps[0].credited, 1200.5);
});

test('quoted CSV fields with commas and doubled quotes parse correctly', () => {
  const rows = CORE.parseCsv('a,b\n"x,y","he said ""hi"""');
  assert.deepEqual(rows[1], ['x,y', 'he said "hi"']);
});

test('a plan with a tier gap is refused', () => {
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0,1.0,0.05\ntier=1.5,,0.10'), /gap or overlap/);
});

test('a plan with an overlapping tier is refused', () => {
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0,1.5,0.05\ntier=1.0,,0.10'), /gap or overlap/);
});

test('a plan that does not start at zero, or has no quota, is refused', () => {
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0.5,,0.10'), /start at 0/);
  assert.throws(() => CORE.parsePlan('tier=0,,0.10'), /positive quota/);
  assert.throws(() => CORE.parsePlan('quota=1000'), /at least one tier/);
});

test('an open-ended tier is only allowed last', () => {
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0,,0.10\ntier=1.0,,0.20'), /open-ended tier must be the last/);
});

test('a negative tier rate is refused', () => {
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0,,0.10\ntier=1.0,,0.20'), /open-ended tier must be the last/);
  assert.throws(() => CORE.parsePlan('quota=1000\ntier=0,, -0.1'), /cannot be negative/);
});

test('an empty deal list is an error rather than a zero payout', () => {
  assert.throws(() => CORE.compute('', CORE.SAMPLE_PLAN), /empty/);
});

test('missing required columns are named in the error', () => {
  assert.throws(() => CORE.compute('deal_id,amount\nD-1,100', CORE.SAMPLE_PLAN), /deal_id, rep and amount/);
});

test('the CSV export carries one line per rep with two decimal places', () => {
  const r = CORE.compute(CORE.SAMPLE_CSV, CORE.SAMPLE_PLAN);
  const csv = CORE.toCsv(r);
  const lines = csv.trim().split('\n');
  assert.equal(lines[0], 'rep,credited,attainment,commission');
  assert.equal(lines.length, 3);
  assert.match(csv, /Aly,35400\.00,0\.71,1770\.00/);
});
