# 29 — Legacy Data Dictionary Builder

A single HTML file that reads the DDL of an undocumented database and turns it into a field dictionary: every table, every column, its type, nullability, default, key and reference, plus a purpose note for each column marked as inferred from the name, and the structural problems worth fixing before anyone trusts the schema.

## Problem

The schema is fifteen years old, the person who built it left, and the DDL is the only truth. A new analyst opens `InvoiceLine` and finds `col6 varchar(50)`, a `TaxRate float`, and no comment anywhere. Every question about the data starts with a guess about what a column means, and the guesses do not agree.

## Who it is for

- Data engineers inheriting a database they did not design.
- Analysts who need to know whether a column can be null before they join on it.
- Anyone writing the data section of a migration or an integration spec.

## What it does

1. Reads CREATE TABLE statements: columns, types including parenthesised ones like `decimal(12,2)`, NOT NULL, DEFAULT, IDENTITY or auto-increment, inline PRIMARY KEY and inline REFERENCES.
2. Reads table constraints: composite primary keys, FOREIGN KEY ... REFERENCES with the target table and column, and UNIQUE.
3. Attaches COMMENT ON COLUMN text where the database has it.
4. Records CREATE INDEX statements against the table they belong to, with their columns and whether they are unique.
5. Writes a purpose note per column from the name and type, marked high, medium or low confidence, and marks the rest as "meaning not recorded" rather than inventing one.
6. Flags structural problems: no primary key, no time column at all, placeholder names like `col6`, money in a float, a varchar with no length, a nullable foreign key, and a coded column with no recorded domain.
7. Exports the dictionary as JSON and as Markdown.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the DDL, press **Build dictionary**. No account, no database connection, no schema dump tool.

## Inputs

- DDL text: CREATE TABLE, CREATE INDEX, COMMENT ON COLUMN and COMMENT ON TABLE statements.
- The built-in example is a four-table billing database: a customer table with an inline key, an invoice header with a named foreign key, an invoice line with a composite key, a placeholder column and an index, and an audit table with no primary key.

## Outputs

- **Verdict and band**: tables, columns, flags, and how many columns have no recorded meaning.
- **A table per table**: column, type, null, key, default, references, and the inferred purpose with its confidence.
- **Structural flags**: severity, where, why it matters, and the fix.
- **JSON export** of the whole dictionary.
- **Markdown export**: the same dictionary as a document to hand to someone else.

## Limits

- It parses DDL text, so a dialect it has not seen can be read loosely: procedural blocks, vendor type extensions, inherited or partitioned tables, and constraints enforced only by triggers.
- Purpose notes are inferred from names and types. They are guesses with a confidence label, not documentation. A person has to confirm every one of them.
- It reads structure, not data. It cannot tell you that `Status = 'A'` is 92% of the rows, that `CustNo` has orphans, or that `col6` is always empty.
- The rules are the structural problems that matter most; a clean flag list is not the same as a clean schema.
- Meaning that lives only in the application, a trigger or a stored procedure is not in the DDL and is not recovered here.

## Tests

```bash
node --test tools/29-legacy-data-dictionary/tests/core.test.mjs
```

Fifteen tests: the shipped example parsing into four tables and twenty-one columns; types, nullability, defaults and identity read correctly including a parenthesised type that must not split the definition; an inline primary key and a composite table-level key both registering, with only the table that has none flagged; a foreign key naming its target table and column and taking its purpose from it; COMMENT ON COLUMN attaching and silencing the domain flag; an index recorded with its columns; a placeholder name flagged without inventing a meaning; money in a float as high severity and a rate in a float left alone; a nullable foreign key and a lengthless varchar; the time-column flag in both directions; an undocumented coded column; a clean schema with no flags; empty input and DDL with no CREATE TABLE as errors; and the Markdown export.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
