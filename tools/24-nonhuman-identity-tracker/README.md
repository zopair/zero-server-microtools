# 24 — Non-Human Identity Inventory Tracker

A single HTML file that reads a service-account, bot and API-key export and ranks the identities an attacker would take first: nobody owns, nobody used, credentials past the policy, production admin scope, no second factor.

## Problem

Service accounts outnumber people and nobody owns them. They are created for a migration, left running, and never rotated, because no human's name is on them. The export exists in every cloud and directory, but it is a flat list with no notion of what is wrong, so the review becomes a manual scan that nobody finishes.

## Who it is for

- Security and platform teams running an identity review.
- Anyone preparing for an access-review or audit question about non-human accounts.
- Small teams with no identity-governance platform.

## What it does

1. Reads a CSV export: `identity_id, type, owner, created, last_used, credential_age_days, mfa, scope, environment`.
2. Applies six rules with published weights: no owner (25), never used (20), production admin scope (20), no second factor in production (20), credential past the age limit (15), unused past the staleness window (15), plus a dormancy flag at twice the window (10).
3. Scores each identity 0-100, bands it critical / high / medium / low, and gives the action: disable now, rotate and assign an owner, next rotation cycle, or none.
4. Ranks the whole inventory by risk, so the worklist order is the order that reduces exposure fastest.
5. Rolls up by identity type and by owner, with each owner's worst identity.
6. Reports data gaps instead of guessing: an unreadable credential age is set aside with the line number, and an unparseable last-used date is reported as unknown rather than treated as unused.
7. Exports the inventory as JSON and the ranked list as CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the export, set the as-of date and the two thresholds, press **Rank the identities**. No credential, no directory connection.

## Inputs

- The CSV export described above. `scope` is read, write or admin; `environment` is prod, staging or dev; `last_used` may be a date, empty or `never`; `mfa` is yes, no or n/a.
- An as-of date for the staleness arithmetic, a staleness window in days (default 90) and a credential age limit (default 365).
- The built-in example is eight rows with one unreadable age, one unowned identity, one never-used bot and one production admin key.

## Outputs

- **Verdict**: counts by band, unowned, never used, production admin, and the identity to start with.
- **Summary**: totals and data gaps.
- **Ranked table**: rank, identity, type, owner, environment and scope, last used, credential age, risk, the reasons in words, the action.
- **By type and owner**: counts and each owner's worst identity.
- **Rows out of the ranking**: line, identity, what is wrong.
- **JSON** and **CSV** exports.

## Limits

- It reasons only from the columns you paste. An identity with no last-used data is reported as unknown, not assumed unused.
- It cannot disable, rotate or revoke anything, cannot see permissions beyond the scope column, and cannot tell whether a "bot" is a person in disguise.
- The risk weights are a fixed opinion, published in the code and shown per row, not a model of your environment. Change the thresholds, not the arithmetic, if your policy differs.
- It knows nothing about which identities are internet-facing, which hold customer data, or which are shared between teams.

## Tests

```bash
node --test tools/24-nonhuman-identity-tracker/tests/core.test.mjs
```

Twelve tests: the shipped example's rows and its set-aside row, an unowned identity topping the list, staleness measured from the as-of date and re-based, the credential age limit and its sensitivity, production admin and missing MFA as separate findings, never-used distinguished from stale, risk driving the ranking and band thresholds, the owner rollup, an unknown date reported as a warning, four input errors, a clean inventory producing no risk, and dormancy suggesting deletion over rotation.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
