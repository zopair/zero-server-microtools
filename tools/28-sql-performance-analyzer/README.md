# 28 — SQL Query Performance & Bloat Analyzer

A single HTML file that reads a query, and optionally its EXPLAIN output, and names what makes it slow or dangerous: the statement with no WHERE, the leading wildcard, the function wrapped around the indexed column, the sequential scan, the external sort. Each finding comes with the line that triggered it and a fix to test.

## Problem

A slow query gets blamed on the database. The plan is never read, so the sequential scan over two million rows stays invisible, the `WHERE lower(email) = ...` looks fine to everyone who reads it, and the `ORDER BY` with no `LIMIT` keeps sorting a table to return a page nobody scrolls to. None of this is hard to spot. It just is not spotted.

## Who it is for

- Backend and data engineers looking at a query before it ships.
- DBAs reviewing a batch of slow queries from a log.
- Anyone handed an EXPLAIN output who wants the smells named in order.

## What it does

1. Takes SQL text and optional EXPLAIN or EXPLAIN ANALYZE text, plus a row threshold above which a sequential scan counts as a problem (default 10,000).
2. Runs twelve pattern rules over the SQL: DELETE or UPDATE with no WHERE, `SELECT *`, a leading wildcard, a function on the indexed column, `NOT IN` with a subquery, a comma join with no join predicate, DISTINCT over a join, UNION without ALL, ORDER BY with no LIMIT or window function, a large OFFSET, and OR across columns.
3. Reads the plan for a sequential scan above the threshold, an external merge sort, a nested loop, a cost in the five figures, and rows removed by a filter after the scan.
4. Sorts the findings critical, high, medium, low, each with the triggering text, why it matters and what to try.
5. Proposes index candidates from equality predicates, join keys and sort keys, resolving table aliases so it suggests `orders.status`, not `o.status`.
6. Gives a verdict and a band, and exports the whole analysis as JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste a query, optionally paste the plan, press **Analyse**. No account, no database connection, no schema.

## Inputs

- SQL text. Anything from one statement to a script; the rules read it as text.
- Optional EXPLAIN or EXPLAIN ANALYZE output, as the database prints it.
- The sequential-scan row threshold.
- The built-in example is a join between orders and customers with a leading-wildcard LIKE, a function on a column, a NOT IN subquery, a large OFFSET and an ORDER BY with no LIMIT, against a plan with a sequential scan, an external sort, a nested loop and a five-figure cost.

## Outputs

- **Verdict** and band, with the count of critical, high, medium and low findings.
- **Summary** of what was read: statements, plan present, rule count.
- **Findings**: severity, rule, the triggering text, why it matters, what to try.
- **Index candidates**: table, column, and why that column.
- **JSON export** of findings, suggestions, counts and band.

## Limits

- It reads text. It does not parse SQL into a tree, so a predicate split across subqueries or a dynamically built statement can be missed.
- It does not know your indexes, row counts, data distribution or the database engine, so a suggested index may already exist or may be the wrong one.
- A sequential scan on a small table is correct, which is why the threshold exists; on a large table with a selective predicate it is the problem.
- It cannot tell a slow query from a fast one. Only the plan, the timing and the row counts can.
- Applying a suggested index costs write throughput on every insert and update. Every suggestion is a hypothesis to test with EXPLAIN.

## Tests

```bash
node --test tools/28-sql-performance-analyzer/tests/core.test.mjs
```

Twelve tests: the shipped example flagged on both the SQL and the plan; DELETE and UPDATE with no WHERE as critical and first; a leading wildcard high and a trailing one silent; a function on the indexed column versus a plain comparison; NOT IN and UNION without ALL; ORDER BY flagged only without a LIMIT or window function; the sequential-scan row threshold in three states including the configurable one; an external sort and a five-figure cost read from the plan; index candidates from equality, join and sort keys with alias resolution and no duplicates; a clean query producing no findings and the caveat that says so; empty SQL as an error and an empty plan as simply absent; and severity ordering.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
