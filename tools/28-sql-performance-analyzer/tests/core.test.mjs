import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '28-sql-performance-analyzer', 'index.html'));
const rules = (r) => r.findings.map((f) => f.rule);
const find = (r, rule) => r.findings.find((f) => f.rule === rule);

test('the shipped example is flagged on both the SQL and the plan', () => {
  const r = CORE.analyse(CORE.SAMPLE_SQL, CORE.SAMPLE_PLAN);
  for (const rule of ['select_star', 'function_on_column', 'leading_wildcard', 'not_in_subquery', 'order_by_no_limit', 'large_offset', 'seq_scan', 'external_sort', 'nested_loop', 'filter_after_scan']) {
    assert.ok(rules(r).includes(rule), 'missing ' + rule + ' in ' + rules(r).join(','));
  }
  assert.equal(r.hasPlan, true);
  assert.equal(r.band, 'high');
  assert.match(r.verdict, /index candidate/);
});

test('a DELETE or UPDATE with no WHERE is critical and comes first', () => {
  const del = CORE.analyse('DELETE FROM orders');
  assert.equal(find(del, 'delete_without_where').severity, 'critical');
  assert.equal(del.findings[0].rule, 'delete_without_where');
  const upd = CORE.analyse('UPDATE orders SET status = \'void\'');
  assert.equal(find(upd, 'update_without_where').severity, 'critical');
  const safe = CORE.analyse('DELETE FROM orders WHERE id = 42');
  assert.equal(rules(safe).includes('delete_without_where'), false);
});

test('a leading wildcard is high and a trailing one is not', () => {
  assert.ok(rules(CORE.analyse("SELECT id FROM t WHERE name LIKE '%x'")).includes('leading_wildcard'));
  assert.equal(rules(CORE.analyse("SELECT id FROM t WHERE name LIKE 'x%'")).includes('leading_wildcard'), false);
});

test('a function wrapped around the indexed column is called out', () => {
  assert.ok(rules(CORE.analyse("SELECT id FROM users WHERE lower(email) = 'a@b.test'")).includes('function_on_column'));
  assert.equal(rules(CORE.analyse("SELECT id FROM users WHERE email = 'a@b.test'")).includes('function_on_column'), false);
});

test('NOT IN with a subquery and UNION without ALL are separate findings', () => {
  assert.ok(rules(CORE.analyse('SELECT id FROM t WHERE id NOT IN (SELECT id FROM b)')).includes('not_in_subquery'));
  assert.ok(rules(CORE.analyse('SELECT id FROM a UNION SELECT id FROM b')).includes('union_not_all'));
  assert.equal(rules(CORE.analyse('SELECT id FROM a UNION ALL SELECT id FROM b')).includes('union_not_all'), false);
});

test('ORDER BY is only flagged without a LIMIT or a window function', () => {
  assert.ok(rules(CORE.analyse('SELECT id FROM t ORDER BY created_at')).includes('order_by_no_limit'));
  assert.equal(rules(CORE.analyse('SELECT id FROM t ORDER BY created_at LIMIT 20')).includes('order_by_no_limit'), false);
  assert.equal(rules(CORE.analyse('SELECT id, row_number() OVER (ORDER BY created_at) FROM t')).includes('order_by_no_limit'), false);
});

test('a sequential scan is high only above the row threshold', () => {
  const plan = 'Seq Scan on orders  (cost=0.00..7200.00 rows=50000 width=512)';
  assert.equal(find(CORE.analyse('SELECT id FROM orders WHERE status = 1', plan), 'seq_scan').severity, 'high');
  const small = CORE.analyse('SELECT id FROM orders WHERE status = 1', 'Seq Scan on orders  (cost=0.00..12.00 rows=40 width=512)');
  assert.equal(rules(small).includes('seq_scan'), false);
  const moved = CORE.analyse('SELECT id FROM orders WHERE status = 1', plan, { seqScanRows: 100000 });
  assert.equal(rules(moved).includes('seq_scan'), false);
});

test('an external sort and a five-figure cost are reported from the plan', () => {
  const r = CORE.analyse('SELECT id FROM t ORDER BY x LIMIT 10', 'Sort  (cost=18234.55..18359.55 rows=50000 width=812)\n  Sort Method: external merge  Disk: 41008kB');
  assert.ok(rules(r).includes('external_sort'));
  assert.ok(rules(r).includes('high_cost'));
});

test('index candidates come from equality predicates, join keys and sort keys', () => {
  const r = CORE.analyse("SELECT o.id FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.status = 'paid' ORDER BY o.created_at LIMIT 10");
  const cols = r.suggestions.map((s) => s.table + '.' + s.column);
  assert.ok(cols.includes('orders.customer_id'));
  assert.ok(cols.includes('customers.id'));
  assert.ok(cols.includes('orders.status'));
  assert.ok(cols.includes('orders.created_at'));
  assert.equal(new Set(cols).size, cols.length, 'a column was suggested twice');
});

test('a clean query with no plan produces no findings and says what that means', () => {
  const r = CORE.analyse('SELECT id, total FROM orders WHERE customer_id = 42 LIMIT 1');
  assert.deepEqual(r.findings, []);
  assert.equal(r.band, 'clean');
  assert.match(r.verdict, /not a performance guarantee/);
  assert.equal(r.hasPlan, false);
});

test('empty SQL is an error; an empty plan is simply absent', () => {
  assert.throws(() => CORE.analyse(''), /Paste the SQL first/);
  assert.throws(() => CORE.analyse('   '), /Paste the SQL first/);
  const r = CORE.analyse('SELECT id FROM t', '');
  assert.equal(r.hasPlan, false);
  assert.equal(r.findings.length, 0);
});

test('severity ordering puts the data-changing findings first', () => {
  const r = CORE.analyse('SELECT * FROM t ORDER BY x');
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  for (let i = 1; i < r.findings.length; i++) assert.ok(order[r.findings[i - 1].severity] <= order[r.findings[i].severity]);
  assert.equal(r.counts.critical, 0);
});
