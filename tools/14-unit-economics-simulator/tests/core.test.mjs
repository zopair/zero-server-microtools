import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '14-unit-economics-simulator', 'index.html'));
const near = (a, b, eps = 0.011) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const base = { price: 49, churn: 4, margin: 85, cac: 180, newPerMonth: 25, months: 24 };

test('payback and lifetime value match a hand calculation', () => {
  const r = CORE.simulate(base);
  near(r.grossPerCustomer, 41.65);          // 49 * 0.85
  near(r.paybackMonths, 4.3);               // 180 / 41.65
  near(r.ltv, 1041.25);                     // 41.65 / 0.04
  near(r.ltvCac, 5.78);                     // 1041.25 / 180
  assert.equal(r.band, 'healthy');
  assert.equal(r.paybackBand, 'healthy');
});

test('the cohort adds new customers and churns the base only', () => {
  const r = CORE.simulate({ ...base, months: 2 });
  near(r.rows[0].active, 25);
  near(r.rows[0].churned, 0);
  near(r.rows[1].active, 49);               // 25 - 1 churned + 25 new
  near(r.rows[1].churned, 1);
  near(r.rows[1].mrr, 2401);                // 49 * 49
  near(r.rows[1].grossProfit, 2040.85);
  near(r.rows[1].net, -2459.15);            // 2040.85 - 4500 CAC
});

test('the cash break-even month is the first month cumulative turns positive', () => {
  const r = CORE.simulate(base);
  assert.equal(r.breakEvenMonth, 9);
  assert.ok(r.rows[7].cumulative < 0 && r.rows[8].cumulative >= 0, 'break-even month does not match the cumulative column');
});

test('a cohort half-life and the steady state follow from the churn rate', () => {
  const r = CORE.simulate(base);
  near(r.halfLifeMonths, 17, 0.06);         // ln(0.5)/ln(0.96)
  assert.equal(r.steadyStateCustomers, 625); // 25 / 0.04
});

test('percent and fraction inputs mean the same thing', () => {
  const a = CORE.simulate(base);
  const b = CORE.simulate({ ...base, churn: 0.04, margin: 0.85 });
  near(a.ltv, b.ltv);
  near(a.rows[5].mrr, b.rows[5].mrr);
});

test('the ratio bands split healthy, marginal and broken', () => {
  assert.equal(CORE.simulate({ ...base, cac: 2000 }).band, 'broken');
  assert.equal(CORE.simulate({ ...base, cac: 700 }).band, 'marginal');
  assert.equal(CORE.simulate(base).band, 'healthy');
});

test('zero churn does not divide by zero and says what it means', () => {
  const r = CORE.simulate({ ...base, churn: 0 });
  assert.equal(r.ltv, null);
  assert.equal(r.halfLifeMonths, null);
  assert.equal(r.steadyStateCustomers, null);
  assert.match(r.verdict, /lifetime value is unbounded/);
});

test('total churn is handled without a crash', () => {
  const r = CORE.simulate({ ...base, churn: 100, months: 3 });
  near(r.ltv, 41.65);
  near(r.rows[1].active, 25);               // every prior customer is gone, new ones replace them
  near(r.steadyStateCustomers, 25);
});

test('zero CAC leaves the ratio undefined instead of infinite', () => {
  const r = CORE.simulate({ ...base, cac: 0 });
  assert.equal(r.ltvCac, null);
  assert.equal(r.band, 'unknown');
  near(r.paybackMonths, 0);
  assert.match(r.verdict, /No cost of acquisition/);
});

test('invalid inputs are refused with the field named', () => {
  assert.throws(() => CORE.simulate({ ...base, price: 0 }), /"Price per month" must be greater than zero/);
  assert.throws(() => CORE.simulate({ ...base, churn: 140 }), /"Monthly churn"/);
  assert.throws(() => CORE.simulate({ ...base, margin: -5 }), /"Gross margin"/);
  assert.throws(() => CORE.simulate({ ...base, cac: -1 }), /"Cost to acquire one customer"/);
  assert.throws(() => CORE.simulate({ ...base, months: 0 }), /"Months to simulate"/);
  assert.throws(() => CORE.simulate({ ...base, price: 'abc' }), /"Price per month"/);
  assert.throws(() => CORE.simulate({ price: 49, churn: 0, margin: 85, cac: 180, newPerMonth: 0 }), /nothing to simulate/);
});

test('the sensitivity grid covers churn and price in both directions', () => {
  const r = CORE.simulate(base);
  assert.equal(r.sensitivity.length, 9);
  const worst = r.sensitivity.find((s) => s.churn === 8 && s.price === 39.2);
  const best = r.sensitivity.find((s) => s.churn === 2 && s.price === 58.8);
  assert.ok(worst.ratio < best.ratio, 'higher churn at a lower price must score worse');
  near(worst.payback, 5.4);
});

test('the shipped example is stable', () => {
  const r = CORE.simulate(CORE.SAMPLE);
  assert.equal(r.rows.length, 24);
  near(r.end.mrr, 19127.97);
  near(r.end.arr, 229535.64);
  near(r.end.cumulative, 126539.43);
  near(r.end.totalCac, 108000);             // 24 * 25 * 180
});
