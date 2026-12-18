# 03 — AI Token Spend Calculator & Budget Cap Estimator

A single HTML file that turns a usage profile into a monthly bill per model, and then answers the two questions finance asks: how many requests fit inside a budget, and what cache hit rate would make the current volume affordable.

## Problem

Model spend is the first AI cost that surprises a finance team, because the invoice is a single number that nobody can trace back to a feature, a team or a request. Every estimate is either a spreadsheet that goes stale or a vendor calculator that assumes the vendor's own mix. A team needs a defensible number it can rebuild from its own usage: requests per day, tokens per request, price per million tokens, cache share.

## Who it is for

- Engineering managers and platform owners who have to put a monthly number against an AI feature before it ships.
- Finance and FinOps staff who receive one invoice and need to split it by workload.
- Founders pricing a product whose marginal cost is tokens.

## What it does

1. Reads a CSV table, one row per model: `model, input_price_per_mtok, output_price_per_mtok, requests_per_day, avg_input_tokens, avg_output_tokens, cache_hit_rate, cache_read_price_per_mtok`.
2. Computes monthly requests, input and output tokens, input cost (splitting cached and fresh input), output cost, total, cost per request and cost per million tokens, per model and in total.
3. Compares the total with the budget you set, and reports the headroom or the overspend.
4. Estimates the **request cap**: how many requests per day the budget covers at the same mix, and how much of today's volume that is.
5. Estimates the **break-even cache hit rate**: the share of input that would have to be served from cache for that model to fit the budget.
6. Names the largest line and its share of spend, because that is where a cut actually moves the number.
7. Exports a JSON report and a CSV table.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://`.
3. Edit the table, set the budget and days per month, press **Calculate**. No build step, no install, no account, no provider SDK.

## Inputs

- The usage/price CSV described above. `cache_hit_rate` accepts `0.45` or `45` (both mean 45%). `cache_read_price_per_mtok` may be left empty.
- Monthly budget in dollars (or any currency, as long as the prices are in the same one).
- Days per month, 1-31.

**The prices in the shipped example are placeholders.** They are shaped like real rate cards so the arithmetic is easy to follow, but they are not a price list: provider prices change and differ by region and contract. Replace them with your provider's current sheet before you show the number to anyone.

## Outputs

- **Verdict**: inside or over budget, with the exact amounts.
- **Summary**: monthly spend, cost per request, blended cost per 1M tokens, requests per month, cache saving.
- **Budget cap**: request cap per day at the same mix, the percentage cut that implies, daily allowance, and affordable tokens per month.
- **Per-model table**: requests, input cost, output cost, total, cost per request, cache saving, break-even hit rate.
- **Exports**: JSON report, CSV table.

## Limits

- It is arithmetic on the numbers you type. It does not fetch prices and cannot tell you whether your price is current.
- It does not model retries, failed calls, embeddings, fine-tuning, storage, batch discounts, tiered or negotiated pricing, per-minute charges, or a request mix that changes during the month.
- It assumes each request has the same token profile. A long-tail workload (a few huge documents plus many short calls) will be underestimated by an average; split it into separate rows instead.
- Cached input is priced at the rate you supply; if the cell is empty the tool assumes 25% of the input price and says so.
- The request cap is a linear scaling of the current mix, not a promise: real providers bill in whole tokens and apply rounding.
- It is a planning estimate, not an invoice reconciliation.

## Tests

```bash
node --test tools/03-token-spend-calculator/tests/core.test.mjs
```

Covers the base arithmetic against hand-computed values, cache splitting, the budget comparison, the request cap, the break-even hit rate, percent-style hit rates, quoted CSV fields, and a missing-column error.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
