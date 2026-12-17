The schema is fifteen years old, the person who built it left, and the DDL is the only truth. So a new analyst finds `col6 varchar(50)`, a `TaxRate float`, and no comment anywhere.

Tool 29 of the 100 zero-server micro-tools: the Legacy Data Dictionary Builder.

Paste the DDL. Get a field dictionary: every table, every column, its type, nullability, default, key and reference, and a purpose note for each column, labelled high, medium or low confidence because it was inferred from the name. Columns it cannot explain are marked "meaning not recorded" instead of being given an invented description.

It reads CREATE TABLE with parenthesised types, NOT NULL, DEFAULT, IDENTITY, inline primary keys, inline references, composite keys, named foreign keys, COMMENT ON COLUMN, and CREATE INDEX.

Then the structural flags worth fixing before anyone trusts the schema: no primary key, no time column at all, placeholder names, money stored in a float, a varchar with no length, a nullable foreign key, a coded column whose allowed values live in someone's head.

Export as JSON for the tooling, or as Markdown to hand to the next person.

The honest limit: it parses text, so an unusual dialect can be read loosely, and every purpose note is a guess with a confidence label, not documentation. It reads structure, not data: it cannot tell you that a status code covers 92% of the rows or that a foreign key has orphans.

One HTML file, offline, no database connection, no telemetry.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#DataEngineering #LegacyCode #DataDictionary #SQL #ZeroServer
