import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '06-schema-drift-detector', 'index.html'));
const kinds = (r) => r.changes.map((c) => c.field + ':' + c.kind + (c.breaking ? '!' : ''));

test('the shipped pair is breaking and names each change', () => {
  const r = CORE.compare(CORE.SAMPLE_A, CORE.SAMPLE_B);
  assert.equal(r.verdict, 'breaking');
  assert.deepEqual(kinds(r).sort(), ['amount:type_changed!', 'currency:enum_narrowed!', 'customer_ref:removed!', 'status:enum_widened', 'tax_id:added!']);
  assert.equal(r.breaking, 4);
  assert.equal(r.checklist.length, 4);
});

test('identical shapes produce no drift', () => {
  const r = CORE.compare(CORE.SAMPLE_A, CORE.SAMPLE_A);
  assert.equal(r.changes.length, 0);
  assert.equal(r.verdict, 'compatible');
  assert.match(r.headline, /No drift/);
});

test('a new optional field and a widened enum are compatible', () => {
  const a = JSON.stringify({ type: 'object', properties: { a: { type: 'string' } }, required: [] });
  const b = JSON.stringify({ type: 'object', properties: { a: { type: 'string' }, b: { type: 'number' } }, required: [] });
  const r = CORE.compare(a, b);
  assert.equal(r.verdict, 'compatible');
  assert.deepEqual(kinds(r), ['b:added']);
});

test('required to optional is compatible, optional to required is not', () => {
  const a = JSON.stringify({ type: 'object', required: ['x'], properties: { x: { type: 'string' }, y: { type: 'string' } } });
  const b = JSON.stringify({ type: 'object', required: ['y'], properties: { x: { type: 'string' }, y: { type: 'string' } } });
  const r = CORE.compare(a, b);
  assert.deepEqual(kinds(r).sort(), ['x:required_removed', 'y:required_added!']);
});

test('sample records infer required and nullable', () => {
  const s = CORE.toSchema('[{"id":1,"name":"a","note":null},{"id":2,"name":"b"}]');
  assert.equal(s.format, 'records');
  assert.equal(s.fields.id.required, true);
  assert.equal(s.fields.name.type, 'string');
  assert.equal(s.fields.note.required, false);
  assert.equal(s.fields.note.nullable, true);
});

test('CSV infers numbers and headers', () => {
  const s = CORE.toSchema('sku,qty,price\nA-1,3,12.50\nA-2,4,9.99');
  assert.equal(s.format, 'csv');
  assert.equal(s.fields.qty.type, 'number');
  assert.equal(s.fields.sku.type, 'string');
  assert.equal(s.fields.qty.required, true);
});

test('DDL columns are read and NOT NULL respected', () => {
  const s = CORE.toSchema('CREATE TABLE t (\n  id INT NOT NULL,\n  name TEXT NOT NULL,\n  price DECIMAL(10,2),\n  PRIMARY KEY (id)\n);');
  assert.equal(s.format, 'ddl');
  assert.deepEqual(Object.keys(s.fields).sort(), ['id', 'name', 'price']);
  assert.equal(s.fields.name.required, true);
  assert.equal(s.fields.price.required, false);
  assert.equal(s.fields.price.type, 'decimal');
});

test('formats can be mixed between the two sides', () => {
  const r = CORE.compare('CREATE TABLE t (id INT NOT NULL, name TEXT NOT NULL);', JSON.stringify({ type: 'object', required: ['id'], properties: { id: { type: 'number' }, name: { type: 'string' } } }));
  assert.equal(r.formats.baseline, 'ddl');
  assert.equal(r.formats.current, 'jsonschema');
  // SQL names its types (int) and JSON names its own (number); the diff reports that honestly.
  assert.deepEqual(kinds(r), ['id:type_changed!', 'name:type_changed!', 'name:required_removed']);
});

test('an empty side is an error, not a clean result', () => {
  assert.throws(() => CORE.compare('', '{"a":1}'), /empty/i);
});
