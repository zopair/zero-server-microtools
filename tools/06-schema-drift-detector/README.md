# 06 — Schema Drift Detector

A single HTML file that compares two descriptions of a data shape and tells you which differences will break a consumer: a removed field, a changed type, a new required field, a narrowed enum, a lost nullability.

## Problem

A producer changes a payload, the change looks harmless, and three consumers break a week later. The information needed to catch it exists on both sides, but nobody diffs it, because a schema diff tool is either part of a paid platform or requires both systems to be reachable. Most drift is visible from two exports and a rule set.

## Who it is for

- Data and platform engineers who own a shared event or API contract.
- Analytics engineers whose source tables move under them.
- Anyone reviewing a producer's pull request who wants to know whether the contract changed.

## What it does

1. Reads each side as any of four formats: a **JSON Schema**, a **JSON array of sample records** (shape inferred), **CSV** (header plus rows, numbers inferred), or a **`CREATE TABLE`** statement. The two sides do not have to use the same format.
2. Builds a field model on each side: name, type, required, nullable, enum.
3. Classifies every difference: `removed`, `added`, `type_changed`, `required_added`, `required_removed`, `nullable_added`, `nullable_removed`, `enum_narrowed`, `enum_widened`.
4. Marks each as breaking or compatible, with the reason in plain language.
5. Produces a migration checklist for the breaking ones, with the concrete action per field.
6. Exports a JSON report.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, paste the two shapes, press **Compare**. No build step, no install, no account, no database connection.

## Inputs

- **Baseline**: what consumers were built against.
- **Current**: what the producer sends now.
- Each side in one of: JSON Schema, JSON array of records, JSON object (treated as one record), CSV, `CREATE TABLE` DDL.

## Outputs

- **Verdict**: `COMPATIBLE` or `BREAKING`, with counts.
- **Change table**: field, change, before, after, breaking flag, why.
- **Migration checklist** for breaking changes.
- **JSON report**.

## Limits

- It compares shapes, not values. It will not tell you that `amount` now contains negative numbers, only that its type changed.
- Inference from samples is only as good as the sample: a field that is always null in your export looks like a null field, and a field absent from every sampled row looks like it does not exist. Use a schema or DDL when you have one.
- The DDL reader handles ordinary column definitions and skips constraints; it is not a SQL parser.
- The breaking-change rules are the common ones. Whether a change breaks *your* system depends on your consumers, and the tool says "breaking" for the general case.
- It does not validate data, does not connect to a database, and does not keep a history of schemas.

## Tests

```bash
node --test tools/06-schema-drift-detector/tests/core.test.mjs
```

Covers JSON Schema diffs of every change kind, inference from sample records and CSV, DDL column extraction, a cross-format comparison, a compatible-only case, an identical pair, and the empty-side error.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
