A producer changes one field, the change looks harmless, and three consumers break a week later.

Tool 06 of the 100 zero-server micro-tools: the Schema Drift Detector.

Paste two descriptions of the same data shape — JSON Schema, a JSON array of sample records, a CSV, or a CREATE TABLE statement, in any combination. It classifies every difference: removed field, changed type, new required field, narrowed enum, lost nullability, and marks each one breaking or compatible with the reason. Breaking changes come with a migration checklist.

In my test pair: 4 breaking changes out of 5, including a number that became a string and an enum that lost a currency.

No upload, no server, no database connection, no account: one HTML file, offline.

What it does not do: it compares shapes, not values. Inference from samples is only as good as the sample — a field that is always null looks like a null field. Use a schema or DDL when you have one.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#DataEngineering #APIContracts #SchemaEvolution #DataQuality #ZeroServer
