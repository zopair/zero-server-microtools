import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '23-selfhost-vs-api', 'index.html'));
const near = (a, b, eps = 0.02) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('the shipped example matches a hand calculation', () => {
  const r = CORE.compare(CORE.SAMPLE);
  // 1200 t/s * 4 GPUs * 3600 s * 730 h * 35% = 4,415.04M tokens
  near(r.capacityMillions, 4415.04, 0.02);
  near(r.hardwareMonthly, 7300);              // 2.5 * 4 * 730
  near(r.selfHostMonthly, 9800);
  near(r.selfHostPerMillion, 2.22);
  near(r.breakEvenMillions, 3266.67);
  near(r.apiAtRequested, 2700);               // 900M * $3
  near(r.selfHostAtRequested, 9800);
  assert.equal(r.cheaper, 'api');
  near(r.saving, 7100);
  assert.equal(r.capacityGapMillions, 0);
});

test('break-even is the fixed cost divided by the API price per million', () => {
  const r = CORE.compare({ ...CORE.SAMPLE, opsMonthly: 0, gpuHourlyCost: 1, gpuCount: 2, hoursPerMonth: 500, apiPricePerMillion: 5 });
  near(r.breakEvenMillions, r.selfHostMonthly / 5);
  near(r.selfHostMonthly, 1000);              // 1 * 2 * 500
});

test('utilisation changes the cost per million in the right direction', () => {
  const r = CORE.compare(CORE.SAMPLE);
  const perMillion = r.utilisation.map((u) => u.selfHostPerMillion);
  for (let i = 1; i < perMillion.length; i++) assert.ok(perMillion[i] < perMillion[i - 1], 'utilisation table is not monotonic');
  assert.equal(r.utilisation[0].utilisationPct, 20);
  assert.equal(r.utilisation[0].cheaper, 'api', 'at 20% the API should win at $3/M');
  assert.equal(r.utilisation[3].cheaper, 'self_hosted');
  near(r.utilisation[0].selfHostPerMillion, 3.89);
});

test('a volume above capacity is priced as a gap and warned about', () => {
  const r = CORE.compare({ ...CORE.SAMPLE, volumeMillions: 6000 });
  near(r.capacityGapMillions, 1584.96, 0.02);
  assert.ok(r.selfHostAtRequested > r.selfHostMonthly);
  assert.ok(r.warnings.some((w) => /above this capacity/.test(w)));
});

test('self-hosting wins above the break-even volume', () => {
  const r = CORE.compare({ ...CORE.SAMPLE, volumeMillions: 4000 });
  assert.equal(r.cheaper, 'self_hosted');
  assert.ok(r.saving > 0);
});

test('zero volume is answered as a question, not a verdict', () => {
  const r = CORE.compare({ ...CORE.SAMPLE, volumeMillions: 0 });
  assert.match(r.verdict, /Set a monthly volume above zero/);
  assert.equal(r.apiAtRequested, 0);
});

test('the assumption warnings fire on the combinations that flatter self-hosting', () => {
  const free = CORE.compare({ ...CORE.SAMPLE, opsMonthly: 0 });
  assert.ok(free.warnings.some((w) => /Fixed monthly ops cost is zero/.test(w)));
  const hot = CORE.compare({ ...CORE.SAMPLE, utilisationPct: 95 });
  assert.ok(hot.warnings.some((w) => /above 90%/.test(w)));
  const cold = CORE.compare({ ...CORE.SAMPLE, utilisationPct: 10 });
  assert.ok(cold.warnings.some((w) => /below 15%/.test(w)));
  const staffHeavy = CORE.compare({ ...CORE.SAMPLE, opsMonthly: 9000 });
  assert.ok(staffHeavy.warnings.some((w) => /staffing decision/.test(w)));
});

test('invalid inputs are refused with the field named', () => {
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, gpuHourlyCost: -1 }), /"GPU cost per hour" cannot be negative/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, gpuCount: 0 }), /"GPUs" must be at least one/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, utilisationPct: 0 }), /"Utilisation \(%\)" must be between 1 and 100/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, utilisationPct: 140 }), /between 1 and 100/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, hoursPerMonth: 800 }), /between 1 and 744/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, apiPricePerMillion: 0 }), /must be greater than zero/);
  assert.throws(() => CORE.compare({ ...CORE.SAMPLE, tokensPerSecondPerGpu: 'fast' }), /needs a number/);
});

test('the markdown summary carries the comparison and the sensitivity table', () => {
  const md = CORE.toMarkdown(CORE.compare(CORE.SAMPLE));
  assert.match(md, /^# Self-hosted vs API/m);
  assert.match(md, /\| Break-even volume \| 3266.67M tokens\/month \|/);
  assert.match(md, /## Utilisation sensitivity/);
  assert.equal(md.split('\n').filter((l) => /^\| \d+% \|/.test(l)).length, 4);
});

test('the break-even multiple is relative to the stated volume', () => {
  const r = CORE.compare({ ...CORE.SAMPLE, volumeMillions: 1000 });
  near(r.breakEvenMultiple, 3.27);
});
