import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '08-invoice-po-checker', 'index.html'));
const kinds = (r) => r.discrepancies.map((d) => d.type);
const OPTS = { priceTolerance: 0.5, qtyTolerance: 0 };

test('a clean invoice matches', () => {
  const r = CORE.compare(CORE.PO_SAMPLE, CORE.INV_CLEAN, OPTS);
  assert.equal(r.verdict, 'match');
  assert.equal(r.discrepancies.length, 0);
  assert.equal(r.lines.matched, 3);
});

test('the shipped bad invoice is rejected with priced findings', () => {
  const r = CORE.compare(CORE.PO_SAMPLE, CORE.INV_SAMPLE, OPTS);
  assert.equal(r.verdict, 'reject');
  assert.ok(kinds(r).includes('qty_over'));
  assert.ok(kinds(r).includes('price_mismatch'));
  assert.ok(kinds(r).includes('not_on_po'));
  assert.ok(kinds(r).includes('not_invoiced'));
  assert.ok(r.impact > 0);
  assert.equal(r.critical, 2);
});

test('price inside tolerance is not a finding, outside is', () => {
  const po = 'sku,description,qty,unit_price\nA,Widget,10,100';
  const inside = CORE.compare(po, 'sku,description,qty,unit_price\nA,Widget,10,100.4', { priceTolerance: 1, qtyTolerance: 0 });
  assert.equal(inside.discrepancies.length, 0);
  const outside = CORE.compare(po, 'sku,description,qty,unit_price\nA,Widget,10,101', { priceTolerance: 0.5, qtyTolerance: 0 });
  assert.ok(kinds(outside).includes('price_mismatch'));
});

test('quantity tolerance is honoured', () => {
  const po = 'sku,description,qty,unit_price\nA,Widget,100,10';
  const r = CORE.compare(po, 'sku,description,qty,unit_price\nA,Widget,102,10', { priceTolerance: 0, qtyTolerance: 3 });
  assert.equal(r.discrepancies.length, 0);
});

test('a currency mismatch is critical and blocks trust in the totals', () => {
  const r = CORE.compare('{"currency":"EUR","items":[{"sku":"A","qty":1,"unit_price":10}]}', '{"currency":"USD","items":[{"sku":"A","qty":1,"unit_price":10}]}', OPTS);
  assert.ok(kinds(r).includes('currency_mismatch'));
  assert.equal(r.verdict, 'reject');
});

test('a stated total that does not equal lines plus tax is caught', () => {
  const inv = '{"tax_rate":0.2,"total":999,"items":[{"sku":"A","qty":1,"unit_price":100}]}';
  const r = CORE.compare('{"items":[{"sku":"A","qty":1,"unit_price":100}]}', inv, OPTS);
  assert.ok(kinds(r).includes('total_mismatch'));
});

test('duplicate invoice lines are flagged', () => {
  const inv = 'sku,description,qty,unit_price\nA,Widget,1,10\nA,Widget,1,10';
  const r = CORE.compare('sku,description,qty,unit_price\nA,Widget,2,10', inv, OPTS);
  assert.ok(kinds(r).includes('duplicate_line'));
});

test('description similarity matches when the SKU is absent', () => {
  const r = CORE.compare('sku,description,qty,unit_price\nHUB-220,7 port USB hub,50,28', 'sku,description,qty,unit_price\n,7-port USB hub (rev B),50,28', OPTS);
  assert.equal(r.verdict, 'match');
  assert.match(r.matched[0].score, /fuzzy/);
});

test('an empty side is an error', () => {
  assert.throws(() => CORE.compare('', CORE.INV_CLEAN, OPTS), /empty/i);
});
