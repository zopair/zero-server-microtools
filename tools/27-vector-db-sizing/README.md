# 27 — Vector DB Sizing & Cost Estimator

A single HTML file that turns a document count, a chunking decision, an embedding dimension and a precision into vectors, memory, disk and a monthly cost, with the precision comparison that usually changes the answer by a factor of four.

## Problem

Teams pick a vector database size by guessing. Someone says "a million vectors is fine", the index is built at float32, replication doubles it, the metadata nobody counted adds a third, and the node runs out of RAM in the first week. The arithmetic is simple; the assumptions are what get missed.

## Who it is for

- AI engineers sizing a first index.
- Platform architects writing the capacity section of a design.
- Anyone comparing float32, float16 and int8 for a corpus they already have.

## What it does

1. Takes documents, chunks per document, dimensions, precision (f32, f16, int8, binary), replicas, an index overhead factor, metadata bytes per vector, a storage price and the RAM available per replica.
2. Computes the vector count, bytes per vector (dimensions times bytes plus metadata), the raw size, the size with index overhead, the total across replicas, the per-replica figure and the monthly cost.
3. Builds a precision comparison table (f32, f16, int8, binary) with bytes per vector, size, cost and the saving against float32.
4. Checks whether one replica fits in the RAM you have, and says what happens if it does not.
5. Flags the assumptions that get missed: metadata heavier than the vector itself, binary quantisation with unaligned dimensions, a corpus past 100M vectors, a zero price, and a single replica with no failover.
6. Exports the estimate as JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Change the numbers, press **Size it**. No account, no pricing feed, no engine connection.

## Inputs

- Documents, chunks per document, dimensions, precision, replicas, index overhead factor (default 1.4), metadata bytes per vector (default 256), storage price per GB-month, and RAM per replica.
- The built-in example is 250,000 documents at 6 chunks, 1536 dimensions, float16, 2 replicas, 1.4x overhead, 256 bytes of metadata, $0.12/GB-month and 64 GB of RAM.
- GB means 10^9 bytes, stated so the number can be compared with a vendor's.

## Outputs

- **Verdict**: vector count, total size, replicas, monthly cost, whether a replica fits in RAM, and the int8 alternative.
- **Summary**: vectors, bytes per vector, raw size, indexed size, total, per replica, monthly cost.
- **Precision comparison**: bytes per vector, sizes, cost and saving versus float32.
- **Assumptions to check**: the warnings above.
- **JSON export**.

## Limits

- Arithmetic on your assumptions. It does not know your engine's real overhead, how much of the index stays in RAM, how much compression your quantisation actually achieves, or what a managed service charges for the same shape.
- It ignores query load, replication lag, backups, snapshots, and the cost of the embedding model that filled the index.
- Metadata is treated as a flat per-vector cost, which is generous: variable-length JSON metadata is usually worse.
- Binary quantisation is sized at one bit per dimension; recall loss is real and is not modelled here.

## Tests

```bash
node --test tools/27-vector-db-sizing/tests/core.test.mjs
```

Eleven tests: the shipped example against hand-computed vectors, bytes, raw, indexed, total and cost; the four precisions halving down to one bit with their savings; replicas multiplying size and cost without changing the per-replica figure; the overhead factor and its floor; the RAM fit check in three states; metadata heavier than the vector; binary padding on unaligned dimensions; the single-replica and zero-price warnings; the 100M-vector planning warning; seven invalid-input errors; and the per-replica identity.

## Licence

Proprietary. Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved. No use, copying, modification or distribution without a written licence; commercial and evaluation licences by written agreement only. See the repository `LICENSE`, `LICENSING.md` and `NOTICE`.
