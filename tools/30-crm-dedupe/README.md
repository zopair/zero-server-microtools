# 30 — CRM Data Hygiene & Deduplication Utility

A single HTML file that reads a contact or company export and answers the two questions sales ops actually asks: which rows are the same entity, and how bad is the file. It gives duplicate clusters with the reason each was formed, a survivor and a merged record per cluster, the records that need fixing, and a hygiene score.

## Problem

The CRM holds the same company five times, with three spellings, one dead email and a phone number formatted four ways. Nobody trusts the pipeline because every report counts those five rows. Deduplication gets postponed because the export is too big to read and merging by hand is risky, so the file gets worse every quarter.

## Who it is for

- Sales ops and RevOps cleaning an export before an import or a migration.
- Founders who inherited a CRM and need to know whether the numbers mean anything.
- Anyone merging two systems who needs a review queue rather than an automatic merge.

## What it does

1. Reads CSV, including quoted fields with commas and doubled quotes, and matches columns by header name: name, company, email, phone.
2. Normalises before comparing: case and accents folded, punctuation removed, company suffixes (Inc, Ltd, GmbH, LLC, Co and the rest) stripped, consumer email dots and plus-addressing removed, phone reduced to its last nine digits after dropping the international prefix.
3. Clusters rows with union-find over five signals: identical normalised email, identical phone, same company plus similar name, same non-consumer email domain plus similar name, and a fuzzy name-and-company match. A name match alone only counts when neither row has an email or a phone.
4. Records the strongest reason per cluster and a confidence: high for email or phone, medium for company or domain, low for a fuzzy or name-only match.
5. Picks a survivor per cluster (fewest real issues, then earliest row) and proposes a merged record: the most common value per field, with invalid emails excluded and name and company preferring the most complete spelling.
6. Scores hygiene as the share of records with no high or medium issue, and counts each issue type.
7. Exports the report as JSON and the review queue as CSV with a keep or merge flag per row.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the CSV export, press **Find duplicates**. No account, no CRM connection, no upload.

## Inputs

- CSV text with a header row. The header is matched against name, company, email and phone aliases; a file with only a name column still runs.
- The built-in example is a sixteen-row export with three spellings of one contact, one company written two ways, an invalid email, two missing emails, a missing company and six missing phone numbers.

## Outputs

- **Verdict and hygiene score**: clusters, records covered, rows that merging would remove, and the count per issue type.
- **Duplicate clusters**: the reason, the confidence, each member row with a keep or merge flag, and the proposed merged record.
- **Records to fix**: every record with a high or medium issue and which issue.
- **JSON export** of the whole report.
- **CSV export** of the merge queue, one line per clustered row.

## Limits

- Matching is text normalisation and similarity. Two different people at one company can share a switchboard number, and one company can genuinely appear under two names; both become clusters you have to review.
- Last nine digits is a heuristic. It handles the usual ways of writing one number and will also collapse two numbers that differ only in the part it dropped.
- The hygiene score measures this file, not the CRM. A clean export from a dirty database scores well.
- It never merges anything and never writes to a CRM. A cluster is a suggestion and a merged record is a proposal.
- It reads only the columns it recognises; a duplicate that differs in every one of those fields is invisible to it.

## Tests

```bash
node --test tools/30-crm-dedupe/tests/core.test.mjs
```

Fifteen tests: the shipped example producing five clusters over sixteen records with six removable rows; an email differing only in case clustering as high confidence; one phone written three ways normalising to one value and a two-digit value rejected; consumer email dots and plus-addressing normalised while a work address is left alone; company suffixes stripped so two spellings match; two spellings of one contact clustering on company and name as medium confidence; the survivor being the member with the fewest real issues in every cluster; the merged record taking the most common value and never proposing an invalid email; issue counts with invalid email as high severity; the score as the clean share, in both a messy and a clean file; unrecognisable columns and a missing record as errors; quoted commas and doubled quotes in the CSV reader; two different people on one switchboard number surfacing as a cluster to review; a name-only file clustering only identical names with nothing else to match on; and the merge queue CSV carrying exactly one keep flag per cluster.

## Licence

Proprietary. Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved. No use, copying, modification or distribution without a written licence; commercial and evaluation licences by written agreement only. See the repository `LICENSE`, `LICENSING.md` and `NOTICE`.
