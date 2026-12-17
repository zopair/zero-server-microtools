import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '11-contract-penalty-extractor', 'index.html'));
const types = (r) => r.findings.map((f) => f.type);

test('the shipped example surfaces every clause family it was written to catch', () => {
  const r = CORE.extract(CORE.SAMPLE);
  for (const t of ['auto_renewal', 'notice_period', 'late_payment_interest', 'price_escalation', 'penalty',
    'early_termination_fee', 'minimum_commitment', 'hidden_fee', 'unilateral_change', 'uncapped_liability']) {
    assert.ok(types(r).includes(t), 'missing ' + t + ' in ' + types(r).join(','));
  }
  assert.ok(r.counts.high >= 5, 'expected at least five high findings, got ' + r.counts.high);
  assert.equal(r.band, 'high');
  assert.ok(r.score >= 60);
});

test('every finding quotes text that is actually in the contract', () => {
  const r = CORE.extract(CORE.SAMPLE);
  for (const f of r.findings) {
    const bare = f.quote.replace(/…$/, '').trim();
    assert.ok(CORE.SAMPLE.includes(bare), 'quote not found in source: ' + bare);
    assert.ok(f.why && f.ask, 'finding without a why/ask');
  }
});

test('amounts and percentages are attached to the clause that carries them', () => {
  const r = CORE.extract(CORE.SAMPLE);
  const fees = r.findings.find((f) => f.type === 'hidden_fee');
  assert.deepEqual(fees.amounts, ['EUR 2,500', 'USD 150']);
  const penalty = r.findings.find((f) => f.type === 'penalty');
  assert.deepEqual(penalty.percents, ['0.5%', '10%']);
});

test('the fee schedule lists every money amount with its sentence', () => {
  const r = CORE.extract(CORE.SAMPLE);
  const all = r.fees.flatMap((f) => f.amounts);
  for (const a of ['USD 48,000', 'EUR 2,500', 'USD 150']) assert.ok(all.includes(a), 'fee schedule missing ' + a);
  assert.ok(r.fees.every((f) => f.quote.length > 0));
});

test('a clean paragraph produces no findings and says so', () => {
  const r = CORE.extract('The parties agree to meet quarterly to review the roadmap and share product updates in good faith.');
  assert.equal(r.findings.length, 0);
  assert.equal(r.band, 'none');
  assert.equal(r.score, 0);
  assert.match(r.verdict, /No penalty, renewal, escalator or fee clause matched/);
});

test('empty input is an error, not an empty result', () => {
  assert.throws(() => CORE.extract(''), /Paste the contract text first/);
  assert.throws(() => CORE.extract('   \n  '), /Paste the contract text first/);
  assert.throws(() => CORE.extract(null), /Paste the contract text first/);
});

test('a fragment too short to be a clause is rejected with a reason', () => {
  assert.throws(() => CORE.extract('Auto-renewal applies.'), /too short/);
});

test('a repeated sentence is reported once per clause type', () => {
  const line = 'The contract shall be renewed automatically for a further term of twelve months unless notice is given.';
  const r = CORE.extract(line + ' ' + line);
  assert.equal(types(r).filter((t) => t === 'auto_renewal').length, 1);
});

test('abbreviations do not split a sentence in the middle', () => {
  const parts = CORE.splitSentences('Acme Inc. shall pay within 30 days. Beta Ltd. shall invoice monthly.');
  assert.equal(parts.length, 2);
  assert.match(parts[0], /Acme Inc\. shall pay/);
});

test('long quotes are truncated but the finding is kept', () => {
  const long = 'Supplier reserves the right to change these terms ' + 'and to apply an administrative fee '.repeat(12) + 'without notice.';
  const r = CORE.extract(long, { maxQuote: 80 });
  const f = r.findings.find((x) => x.type === 'unilateral_change');
  assert.ok(f, 'finding lost');
  assert.ok(f.quote.length <= 80, 'quote not truncated: ' + f.quote.length);
  assert.match(f.quote, /…$/);
});

test('findings are ordered high severity first', () => {
  const r = CORE.extract(CORE.SAMPLE);
  const order = { high: 0, medium: 1, low: 2 };
  for (let i = 1; i < r.findings.length; i++) {
    assert.ok(order[r.findings[i - 1].severity] <= order[r.findings[i].severity], 'severity order broken at ' + i);
  }
});
