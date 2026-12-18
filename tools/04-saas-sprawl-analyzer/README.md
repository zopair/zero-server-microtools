# 04 — SaaS Sprawl & Duplicate Subscription Analyzer

A single HTML file that reads a subscription export and prices the waste in it: the same vendor bought twice, seats nobody has logged into, two tools doing one job, and renewals about to charge.

## Problem

SaaS spend grows by accretion. A team buys a tool, another team buys the same tool under a different name, a contractor keeps a seat nobody uses, and the renewal arrives on a card nobody watches. The export that would show all of this exists, but it is a CSV with forty columns that nobody reads. The analysis is simple arithmetic; what is missing is a place to do it that does not involve sending the company's vendor list to a SaaS tool.

## Who it is for

- IT, procurement and finance staff who own the software budget and are asked to cut it.
- Founders and operations leads at 20-200 people, where nobody owns SaaS spend yet.
- Anyone preparing for a renewal negotiation who needs the duplicate and idle numbers first.

## What it does

1. Reads a CSV export: `vendor, plan, category, seats, monthly_cost, billing_cycle, owner, last_login_days, renewal_date, status`.
2. Normalises vendor names (case, punctuation, and suffixes like Inc, Ltd, GmbH, Cloud, Software) so "Acme Cloud Inc" and "acme cloud" are the same vendor.
3. Finds **duplicate vendors**: more than one active subscription to the same vendor, with the duplicated monthly amount (everything except the largest subscription).
4. Finds **idle seats**: subscriptions with no login for 90 days or more (threshold is a parameter), with the monthly amount and the owner.
5. Finds **category overlap**: different vendors in the same category, with the combined monthly cost and the smallest line.
6. Finds **renewals inside a window** you set (default 60 days from today), sorted by days remaining, plus renewal dates already in the past (a sign the export is stale).
7. Totals monthly and annualised spend, and reports the addressable amount and its share of the bill.
8. Exports a JSON report and a CSV of findings.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://`.
3. Paste the export, set today's date and the renewal window, press **Analyze**. No build step, no install, no account, no connector.

## Inputs

- A CSV with the columns above. `monthly_cost` is the cost per month regardless of billing cycle. `renewal_date` is `YYYY-MM-DD`. `last_login_days` may be empty for tools that do not report it.
- Today's date and a renewal window in days.
- Rows with `status` = `cancelled` are ignored.

## Outputs

- **Verdict**: monthly and annual spend, addressable monthly amount, and its percentage of the bill.
- **Tables**: duplicate vendors, idle seats, category overlaps, renewals inside the window.
- **Findings** with severity, downloadable as CSV; full report as JSON.

## Limits

- It reasons only from the export. "Unused" means the `last_login_days` column says so; a tool with no login telemetry will look unused or will be skipped, depending on the export.
- Vendor matching is name-based. The same product sold under a different brand (or a reseller) will not be matched. A false merge is possible when two different vendors normalise to the same string; the detail column shows the raw names so you can see it.
- Savings are an estimate. Notice periods, minimum terms, annual prepayment and refunds are not modelled, so the addressable number is what to negotiate, not what you will get back.
- Category overlap flags a decision to make, not a saving to book: two tools in one category may both be in real use.
- It does not read a bank statement, a card feed or an SSO log, and it is not an accounting record.

## Tests

```bash
node --test tools/04-saas-sprawl-analyzer/tests/core.test.mjs
```

Covers vendor normalisation, duplicate detection with the duplicated amount, idle seats against the threshold, the renewal window and past-due dates, cancelled-row exclusion, annualisation, the savings total, and a missing-column error.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
