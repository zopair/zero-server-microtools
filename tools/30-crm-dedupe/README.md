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
2. Normalises before comparing: case and accents folded, punctuation removed, company suffixes (Inc, Ltd, GmbH, LLC, Co and the rest) stripped, consumer email dots and plus-addressing removed, and phone numbers reduced to their digits under the policy below.
3. Clusters rows with union-find over four signals: identical normalised email, same company plus similar name, same non-consumer email domain plus similar name, and a fuzzy name-and-company match. A name match alone only counts when neither row has an email or a phone. A shared phone number is not one of those signals: it corroborates a cluster that already has a reason, and on its own it is listed for review instead of merged.
4. Records the strongest reason per cluster and a confidence: high for email or phone, medium for company or domain, low for a fuzzy or name-only match.
5. Picks a survivor per cluster (fewest real issues, then earliest row) and proposes a merged record: the most common value per field, with invalid emails excluded and name and company preferring the most complete spelling.
6. Scores hygiene as the share of records with no high or medium issue, and counts each issue type.
7. Exports the report as JSON and the review queue as CSV with a keep or merge flag per row.

## The phone normalisation policy, in words

1. Everything that is not a digit is removed.
2. If the value was written internationally, meaning it began with `+` or `00`, the digits after that prefix are kept with the country code included: `+44 7911 123456` and `0044 7911 123456` both become `447911123456`.
3. If it was written nationally, the leading trunk zero is removed and no country code is added: `0100 123 4567` becomes `1001234567`.
4. Anything shorter than seven digits or longer than fifteen is discarded rather than guessed at.
5. Two numbers match only when those keys are equal. A national and an international form of the same line therefore do not match, because the tool has no country context to join them, and joining them on a guess is what produced the cross-country collisions this policy replaces.

Why the old rule was wrong: reducing a number to its last nine digits threw the country code away, so `+44 7911 123456` (a UK mobile) and `+7 911 123 456` (a Russian number) both became `911123456`. Two different people in two different countries then looked like one. The tests in `tests/core.test.mjs` pin both the collision and the policy that replaces it.

A phone match is never sufficient on its own. A cluster needs an email match, or a name with a company or a work email domain. A pair that shares only a phone number appears in a separate "phone matches that are not enough to merge" list, with the reason, for a person to check against a second identifier.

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
- Phone matching is deliberately conservative and will miss real duplicates: the same line written once nationally and once with a country code does not match, and no country code is inferred from a national number. Feeding the file in one format avoids this.
- A shared phone number never merges anything on its own, so a duplicate that has nothing else in common stays in the review list rather than the cluster list.
- The hygiene score measures this file, not the CRM. A clean export from a dirty database scores well.
- It never merges anything and never writes to a CRM. A cluster is a suggestion and a merged record is a proposal.
- It reads only the columns it recognises; a duplicate that differs in every one of those fields is invisible to it.

## Tests

```bash
node --test tools/30-crm-dedupe/tests/core.test.mjs
```

Twenty-two tests: the shipped example producing five clusters over sixteen records with five removable rows and one phone-only pair listed for review; an email differing only in case clustering as high confidence; two numbers in different countries keeping different keys (the collision the old rule produced); an international number keeping its country code and a national one losing only its trunk zero; a national and an international form of one line not being treated as equal; junk and out-of-range numbers normalising to nothing; a shared phone alone never forming a cluster; a phone match corroborating a name-and-company match instead of replacing it; consumer email dots and plus-addressing normalised while a work address is left alone; company suffixes stripped so two spellings match; two spellings of one contact clustering on company and name; the survivor being the member with the fewest real issues; the merged record taking the most common value and never proposing an invalid email; issue counts with invalid email as high severity; the score as the clean share in a messy and a clean file; unrecognisable columns and a missing record as errors; quoted commas and doubled quotes in the CSV reader; two different people on one switchboard number listed rather than merged; a name-only file clustering only identical names; and the merge queue CSV carrying exactly one keep flag per cluster.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
