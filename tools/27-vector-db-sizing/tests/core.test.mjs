import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '27-vector-db-sizing', 'index.html'));
const near = (a, b, eps = 0.02) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('the shipped example matches a hand calculation', () => {
  const r = CORE.size(CORE.SAMPLE);
  assert.equal(r.vectors, 1500000);                       // 250k docs * 6 chunks
  assert.equal(r.bytesPerVector, 3328);                   // 1536 * 2 bytes (f16) + 256 metadata
  near(r.rawGb, 4.992);                                   // 1.5M * 3328 / 1e9
  near(r.indexGb, 6.99);                                  // * 1.4 overhead
  near(r.totalGb, 13.98);                                 // * 2 replicas
  near(r.monthlyCost, 1.68);                              // * $0.12
  assert.equal(r.fits, true);
  assert.match(r.verdict, /1,500,000 vectors at f16/);
});

test('each precision halves the vector bytes down to one bit', () => {
  const table = CORE.size(CORE.SAMPLE).table;
  const byPrecision = Object.fromEntries(table.map((t) => [t.precision, t]));
  assert.equal(byPrecision.f32.bytesPerVector, 6400);     // 1536*4 + 256
  assert.equal(byPrecision.f16.bytesPerVector, 3328);
  assert.equal(byPrecision.i8.bytesPerVector, 1792);
  assert.equal(byPrecision.binary.bytesPerVector, 448);   // ceil(1536/8) + 256
  assert.ok(byPrecision.f32.monthlyCost > byPrecision.f16.monthlyCost);
  assert.ok(byPrecision.f16.monthlyCost > byPrecision.i8.monthlyCost);
  assert.equal(byPrecision.f32.savingVsF32Pct, 0);
  assert.ok(byPrecision.i8.savingVsF32Pct > 60);
});

test('replicas multiply storage and cost without changing the per-replica figure', () => {
  const one = CORE.size({ ...CORE.SAMPLE, replicas: 1 });
  const three = CORE.size({ ...CORE.SAMPLE, replicas: 3 });
  near(three.totalGb, one.totalGb * 3, 0.05);
  near(three.monthlyCost, one.monthlyCost * 3, 0.05);
  near(three.perReplicaGb, one.perReplicaGb);
});

test('the overhead factor is applied after the raw vectors and cannot go below one', () => {
  const r = CORE.size({ ...CORE.SAMPLE, overheadFactor: 2 });
  near(r.indexGb, r.rawGb * 2, 0.03);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, overheadFactor: 0.5 }), /cannot be below 1/);
});

test('an index that does not fit in RAM is called out', () => {
  const small = CORE.size({ ...CORE.SAMPLE, ramGb: 4 });
  assert.equal(small.fits, false);
  assert.ok(small.warnings.some((w) => /page from disk/.test(w)));
  const none = CORE.size({ ...CORE.SAMPLE, ramGb: 0 });
  assert.equal(none.fits, null);
  assert.match(none.verdict, /fit check was skipped/);
});

test('metadata heavier than the vector itself is flagged', () => {
  const r = CORE.size({ ...CORE.SAMPLE, metadataBytes: 4096 });
  assert.ok(r.warnings.some((w) => /Metadata is larger than the vector/.test(w)));
});

test('binary quantisation with unaligned dimensions pads the vector', () => {
  const r = CORE.size({ ...CORE.SAMPLE, dimensions: 100, precision: 'binary', metadataBytes: 0 });
  assert.equal(r.bytesPerVector, 13);                     // ceil(100/8)
  assert.ok(r.warnings.some((w) => /not a multiple of eight/.test(w)));
});

test('a single replica and a zero price are both warned about', () => {
  const r = CORE.size({ ...CORE.SAMPLE, replicas: 1, pricePerGbMonth: 0 });
  assert.ok(r.warnings.some((w) => /no failover/.test(w)));
  assert.ok(r.warnings.some((w) => /Storage price is zero/.test(w)));
});

test('a very large corpus gets a planning warning', () => {
  const r = CORE.size({ ...CORE.SAMPLE, documents: 20000000 });
  assert.ok(r.vectors >= 100e6);
  assert.ok(r.warnings.some((w) => /Above 100M vectors/.test(w)));
});

test('invalid inputs are refused with the field named', () => {
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, documents: 0 }), /"Documents" must be at least one/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, chunksPerDocument: 0 }), /"Chunks per document"/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, dimensions: 4 }), /"Dimensions" must be at least 8/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, replicas: 0 }), /"Replicas" must be at least one/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, pricePerGbMonth: -1 }), /cannot be negative/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, precision: 'fp8' }), /Precision must be one of/);
  assert.throws(() => CORE.size({ ...CORE.SAMPLE, documents: 'lots' }), /needs a number/);
});

test('the per-replica figure is the figure a node has to hold', () => {
  const r = CORE.size(CORE.SAMPLE);
  near(r.perReplicaGb, r.indexGb);
  near(r.totalGb, r.perReplicaGb * r.inputs.replicas, 0.02);
});
