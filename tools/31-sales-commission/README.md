# 31 — Sales Commission & Split Tier Calculator

A single HTML file that turns a deal list and a plan into the number each rep is owed, with every tier line visible and every unpayable row named. It answers the two questions that eat a week after quarter close: what does each rep get, and which rows cannot be paid without a decision.

## Problem

Commission disputes come from arithmetic nobody can see. A deal crosses two bands, a second rep helped close it, and the rounding happens somewhere in a spreadsheet that three people have edited. By the time the number is questioned, the plan document and the spreadsheet disagree and the quarter is already being re-forecast.

## Who it is for

- Sales ops and finance running monthly or quarterly commission.
- Sales managers who need to explain a payout line by line.
- Founders paying a small team from a plan that only exists in prose.

## What it does

1. Reads a deal CSV with `deal_id`, `rep`, `amount` and an optional `split`. Quoted fields, commas inside quotes and currency formatting (`$1,200.50`) are handled.
2. Reads the plan as `quota=` plus one `tier=start,end,rate` line per band, where start and end are multiples of quota and an empty end means open-ended. Tiers must start at 0 and leave no gap or overlap, and the plan is refused if they do not.
3. Applies the tiers marginally: each band pays its own rate on the revenue inside that band, so a deal that crosses three bands produces three lines.
4. Credits split deals to each rep by percentage, so a 60/40 deal adds 60% to one rep and 40% to the other and never the full amount to both.
5. Lists disputes instead of guessing: a blank deal id, a repeated deal id, a blank rep, an amount that is not a number, a zero or negative amount, a split entry without a name or a percent, and a split that does not total 100.
6. Reports per rep: credited revenue, attainment against quota, the tier lines with base and rate, and the commission. Totals for the file.
7. Exports the result as JSON and the per-rep summary as CSV.

## The rounding policy, in words

1. Each tier line is computed as `portion × rate` and rounded half-up to the cent.
2. The rep's commission is the sum of those already-rounded lines, rounded half-up again.
3. Rounding is never deferred to the end of the calculation, because a plan that pays per band pays per band.
4. `round2(1.005)` is `1.01` and `round2(2.675)` is `2.68`: the epsilon is added before scaling so binary floating point does not round a half-cent down.
5. A plan that rounds differently, or that rounds once at the end, will differ by cents. The tests pin this behaviour so a change is a decision, not a drift.

## The split policy, in words

A split cell looks like `Aly:60;Sara:40`. Entries are separated by `;` or `|`, every entry needs a name and a percent, there must be at least two, and the percentages must total exactly 100. A split that totals 90, or names no rep, becomes a dispute rather than a payment, because paying a guessed split is how a dispute becomes a lawsuit.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the deal CSV and the plan, then press **Calculate commission**.

## Tests

`node --test tools/31-sales-commission/tests/core.test.mjs` — 21 tests over the shipped core: the sample's exact per-rep numbers, marginal banding across three bands, the quota boundary, half-up rounding per band line, split crediting, every dispute case (duplicate id, blank rep, non-positive amount, non-numeric amount, split total, split entry shape), quoted CSV, plan validation (gap, overlap, non-zero start, missing quota, no tiers, open-ended tier not last, negative rate), empty input, missing columns, and the CSV export.

## Limits

- It calculates; it pays nothing and connects to nothing.
- Only the rules you encode are applied. Clawbacks, renewal accelerators, manager overrides, SPIFFs and draw against commission are not modelled unless they are written into the tiers.
- Splits are by percentage of the deal. A split by role (one rep gets the new logo, the other the expansion) has to be expressed as two deals.
- Attainment is measured on credited revenue against the single quota in the plan. Team quotas, ramped quotas and mid-quarter quota changes need one run per period.
- A deal id is assumed unique per period, so the same id in two periods must be suffixed.
