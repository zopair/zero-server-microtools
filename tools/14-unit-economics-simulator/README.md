# 14 — Micro-SaaS Unit Economics & Churn Simulator

A single HTML file that turns a price, a churn rate, a gross margin, a cost of acquisition and a flow of new customers into the numbers that decide whether a subscription business works: payback months, LTV against CAC, the month cumulative cash turns positive, and how fast a cohort leaks away.

## Problem

Founders price a subscription without seeing payback, lifetime value or the churn cliff. A spreadsheet gets built, then drifts, then disagrees with the next one. The questions are always the same: how many months before a customer pays back what it cost to get them, what is a customer worth at this churn rate, when does the cash line cross zero, and how much does the answer move if churn is twice as bad as hoped.

## Who it is for

- Indie founders and small SaaS operators setting or defending a price.
- Operators modelling a pricing change before they ship it.
- Anyone who has to answer "what happens if churn doubles?" in a meeting.

## What it does

1. Takes six inputs: price per month, monthly churn, gross margin, cost to acquire one customer, new customers per month, and the number of months to simulate.
2. Computes gross profit per customer per month, the payback in months, LTV, the LTV:CAC ratio with a healthy / marginal / broken band, the half-life of a cohort, and the steady-state customer count that the acquisition rate can hold.
3. Simulates month by month: the base churns, new customers are added, and each month carries MRR, gross profit, acquisition spend, net cash and cumulative cash.
4. Reports the first month cumulative cash turns positive, or says plainly that it never does inside the horizon.
5. Runs a 3×3 sensitivity grid (half, equal and double churn, against a 20% lower, equal and 20% higher price) so the decision does not rest on one assumption.
6. Exports the report as JSON and the cohort table as CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Change the inputs, press **Simulate**. No account, no billing connection, no install.

## Inputs

- Price per month, in any single currency.
- Monthly churn percent: `4` and `0.04` are both read as four percent.
- Gross margin percent, same convention.
- Cost to acquire one customer, and new customers per month.
- Months to simulate, 1-120. The built-in example is a $49 product at 4% monthly churn, 85% margin, $180 CAC and 25 new customers a month over 24 months.

## Outputs

- **Verdict**: LTV:CAC with its band, payback with its band, the break-even month, and a note when zero churn makes LTV unbounded.
- **Summary**: gross profit per customer, payback, LTV, cohort half-life, steady-state customers, final MRR and ARR run-rate.
- **Sensitivity grid**: nine combinations of churn and price with LTV, ratio and payback.
- **Cohort and cash table**: month, active, churned, MRR, gross profit, CAC spend, net, cumulative.
- **JSON report** and **CSV cohort table**.

## Limits

- Constant churn, constant margin, constant acquisition cost and a constant flow of new customers are assumptions, not forecasts. Real cohorts churn unevenly, and the first month is usually the worst.
- No expansion revenue, no annual prepay, no seasonality, no tax, no payroll, no discounting, no failed payments and no reactivation. Cash ignores when customers actually pay, so the cumulative line is a margin line, not a bank balance.
- LTV as gross profit divided by churn is the simple form. It overstates value when churn is high or the horizon is short.
- It is arithmetic on your own numbers and assumes they are right. A wrong CAC or a churn rate taken from one good month gives a confident wrong answer.

## Tests

```bash
node --test tools/14-unit-economics-simulator/tests/core.test.mjs
```

Twelve tests: hand-checked payback and LTV, the cohort's churn-then-add order for the first two months, the break-even month against the cumulative column, half-life and steady state, percent versus fraction inputs, the three ratio bands, zero churn, total churn, zero CAC, six invalid-input errors with the field named, the sensitivity grid's direction and a spot value, and the stability of the shipped example.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
