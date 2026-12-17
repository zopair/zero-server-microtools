import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '29-legacy-data-dictionary', 'index.html'));
const table = (r, name) => r.tables.find((t) => t.name === name);
const col = (r, tableName, column) => table(r, tableName).columns.find((c) => c.name === column);
const codes = (r) => r.flags.map((f) => f.code);

test('the shipped example parses into four tables and twenty-one columns', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  assert.equal(r.counts.tables, 4);
  assert.equal(r.counts.columns, 21);
  assert.deepEqual(r.tables.map((t) => t.name), ['dbo.Customer', 'dbo.InvoiceHeader', 'dbo.InvoiceLine', 'dbo.AuditTrail']);
  assert.equal(r.band, 'review');
  assert.match(r.verdict, /4 tables, 21 columns/);
});

test('column types, nullability and defaults are read', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  const name = col(r, 'dbo.Customer', 'CustName');
  assert.equal(name.type, 'varchar(120)');
  assert.equal(name.nullable, false);
  assert.equal(col(r, 'dbo.Customer', 'EMail').nullable, true);
  assert.equal(col(r, 'dbo.Customer', 'Status').default, "'A'");
  assert.equal(col(r, 'dbo.Customer', 'CreatedOn').default, 'getdate()');
  assert.equal(col(r, 'dbo.InvoiceHeader', 'InvoiceNo').identity, true);
});

test('an inline primary key and a table-level composite key both register', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  assert.deepEqual(table(r, 'dbo.Customer').primaryKey, ['CustNo']);
  assert.deepEqual(table(r, 'dbo.InvoiceLine').primaryKey, ['InvoiceNo', 'LineNo']);
  assert.equal(col(r, 'dbo.Customer', 'CustNo').inPrimaryKey, true);
  assert.equal(codes(r).includes('no_primary_key'), true);
  const flagged = r.flags.filter((f) => f.code === 'no_primary_key').map((f) => f.table);
  assert.deepEqual(flagged, ['dbo.AuditTrail']);
});

test('a foreign key names its target table and column', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  assert.deepEqual(col(r, 'dbo.InvoiceHeader', 'CustNo').references, { table: 'dbo.Customer', column: 'CustNo' });
  assert.equal(col(r, 'dbo.InvoiceHeader', 'CustNo').purpose, 'Reference to dbo.Customer.CustNo');
  assert.equal(col(r, 'dbo.InvoiceHeader', 'CustNo').confidence, 'high');
});

test('COMMENT ON COLUMN attaches to the column and its domain', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  assert.equal(col(r, 'dbo.Customer', 'Status').comment, 'A=active, I=inactive, C=closed');
  assert.equal(codes(r).includes('undocumented_domain'), false);
});

test('an index on a table is recorded with its columns', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  assert.equal(table(r, 'dbo.InvoiceLine').indexes.length, 1);
  assert.deepEqual(table(r, 'dbo.InvoiceLine').indexes[0].columns, ['ProductCode']);
  assert.equal(table(r, 'dbo.InvoiceLine').indexes[0].unique, false);
});

test('a placeholder column name is flagged and its meaning is not invented', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  const flag = r.flags.find((f) => f.code === 'placeholder_name');
  assert.equal(flag.column, 'col6');
  assert.equal(col(r, 'dbo.InvoiceLine', 'col6').confidence, 'none');
  assert.equal(r.counts.undocumented, 1);
});

test('money stored in a float is high severity', () => {
  const r = CORE.parse('CREATE TABLE t (id int primary key, Total float not null, Rate float null)');
  const flag = r.flags.find((f) => f.code === 'float_money');
  assert.equal(flag.severity, 'high');
  assert.equal(flag.column, 'Total');
  assert.equal(r.band, 'attention');
  assert.equal(r.flags.some((f) => f.code === 'float_money' && f.column === 'Rate'), false);
});

test('a nullable foreign key and a varchar with no length are flagged', () => {
  const r = CORE.parse('CREATE TABLE a (id int primary key);\nCREATE TABLE b (id int primary key, a_id int null references a(id), note varchar)');
  assert.ok(codes(r).includes('nullable_foreign_key'));
  assert.ok(codes(r).includes('varchar_no_length'));
  const strict = CORE.parse('CREATE TABLE a (id int primary key);\nCREATE TABLE b (id int primary key, a_id int not null references a(id), note varchar(50))');
  assert.equal(codes(strict).includes('nullable_foreign_key'), false);
  assert.equal(codes(strict).includes('varchar_no_length'), false);
});

test('a table with no time column at all is flagged, one with a date column is not', () => {
  const withDate = CORE.parse('CREATE TABLE t (id int primary key, InvoiceDate datetime not null)');
  assert.equal(codes(withDate).includes('no_created_column'), false);
  const without = CORE.parse('CREATE TABLE t (id int primary key, note varchar(20))');
  assert.ok(codes(without).includes('no_created_column'));
});

test('a coded column with no recorded domain is flagged', () => {
  const r = CORE.parse('CREATE TABLE t (id int primary key, CreatedOn datetime, Status char(1) not null)');
  const flag = r.flags.find((f) => f.code === 'undocumented_domain');
  assert.equal(flag.column, 'Status');
  assert.equal(flag.severity, 'low');
});

test('a clean schema reports no flags', () => {
  const r = CORE.parse('CREATE TABLE users (id int primary key, CreatedOn datetime not null, Email varchar(255) not null)');
  assert.deepEqual(r.flags, []);
  assert.equal(r.band, 'clean');
  assert.equal(r.counts.undocumented, 0);
});

test('empty input and input with no CREATE TABLE are errors', () => {
  assert.throws(() => CORE.parse(''), /Paste the DDL first/);
  assert.throws(() => CORE.parse('  \n '), /Paste the DDL first/);
  assert.throws(() => CORE.parse('CREATE INDEX i ON t (a);'), /No CREATE TABLE statement/);
});

test('a parenthesised type does not split the column definition', () => {
  const r = CORE.parse('CREATE TABLE t (\n  id int primary key,\n  Amount decimal(12,2) not null,\n  CreatedOn datetime not null\n)');
  assert.equal(r.counts.columns, 3);
  assert.equal(col(r, 't', 'Amount').type, 'decimal(12,2)');
  assert.equal(col(r, 't', 'Amount').nullable, false);
});

test('the Markdown export carries a table per table and the inferred note caveat', () => {
  const r = CORE.parse(CORE.SAMPLE_DDL);
  const md = CORE.toMarkdown(r);
  assert.match(md, /^# Data dictionary/);
  assert.match(md, /## dbo\.InvoiceHeader/);
  assert.match(md, /\| Column \| Type \| Null \| Key \| Default \| References \| Purpose \(inferred\) \|/);
  assert.match(md, /_meaning not recorded_/);
  assert.match(md, /Purpose notes are inferred from column names and types/);
});
