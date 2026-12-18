The slow query is rarely the database's fault. It is a `WHERE lower(email) = ...` that nobody flagged in review, and an ORDER BY with no LIMIT sorting two million rows to return twelve.

Tool 28 of the 100 zero-server micro-tools: the SQL Query Performance and Bloat Analyzer.

Paste the query. Paste the EXPLAIN output if you have it. It names what makes the query slow or dangerous, each finding with the line that triggered it, why it matters, and what to try.

The rules are the ones that keep showing up in review: DELETE or UPDATE with no WHERE, SELECT *, a LIKE with a leading wildcard, a function wrapped around the indexed column, NOT IN with a subquery, a comma join with no join predicate, DISTINCT over a join, UNION where UNION ALL would do, ORDER BY with no LIMIT, a large OFFSET, and OR across different columns.

From the plan it reads the sequential scan above your row threshold, the external merge sort, the nested loop, and the five-figure cost.

Then it proposes index candidates from your equality predicates, join keys and sort keys, with table aliases resolved, so you get `orders.status` and not `o.status`.

The honest limit: it reads text. It does not parse SQL into a tree, does not know your schema, your indexes, your row counts or your engine, and cannot tell a slow query from a fast one without the plan. A suggested index costs write throughput on every insert. Every finding is a hypothesis to test with EXPLAIN, not an optimisation to apply.

One HTML file, offline, no database connection, no telemetry.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SQL #PostgreSQL #DatabasePerformance #Backend #ZeroServer
