# 12 — Cloud Zombie Resource Estimator

A single HTML file that reads a billing or inventory export and names the cloud resources that keep billing after the work stopped: what each one costs a month, why it looks idle, how confident that judgement is, and the order to shut them down in.

## Problem

Idle instances, unattached volumes, forgotten GPUs and year-old snapshots keep billing after the project ends. The bill arrives as one number per account, so the waste is invisible until someone exports the inventory and reasons row by row. Nobody does that by hand for a thousand resources, and the tooling that does it wants an API key, an agent and a subscription.

## Who it is for

- Cloud and platform engineers doing a cost review.
- FinOps staff who need a defensible list before they ask an owner to delete something.
- Founders and small teams who cannot afford a cost-optimisation platform.

## What it does

1. Reads a CSV export, one row per resource: `resource_id, type, state, age_days, cpu_avg_pct, monthly_cost, attached, last_used_days, owner`.
2. Applies five idle rules: stopped but still billed; running under the CPU idle line; storage with nothing attached; no recorded use inside the staleness window; snapshot or backup past the age limit. Each rule contributes a weighted reason, and every reason is shown in words.
3. Ranks confidence per row: stopped-and-billing and unattached storage are decisive on their own; a low CPU figure alone is a hint. One rule gives medium, nothing gives a candidate.
4. Prices the waste: monthly and annualised, per resource type and per owner.
5. Produces a numbered shutdown order by cost, with the action for each row, and a "who to chase" table by owner.
6. Reports data gaps separately: a running resource with no utilisation figure is not called a zombie, it is reported as something the export could not answer.
7. Exports the report as JSON and the action list as CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the export, set the three thresholds if the defaults do not fit, press **Find zombies**. No credential, no API, no install.

## Inputs

- A CSV export with the columns above. Extra columns are ignored; `type`, `state`, `attached` are matched by keyword, so provider-specific names (`available`, `in-use`, `deallocated`) work.
- Three thresholds: the CPU percentage under which a running resource counts as idle (default 5), the days without recorded use that count as stale (default 90), and the age in days past which a snapshot counts as old (default 180).
- The built-in example is a nine-row mixed inventory with three resources that should not be flagged, so the negative cases are visible too.

## Outputs

- **Verdict**: candidate count, monthly and annualised waste, and how many are high confidence.
- **Shutdown order**: step, resource, type, state, monthly cost, the reasons in words, confidence, action.
- **Who to chase**: owner, candidate count, monthly cost, worst item.
- **Data gaps**: the rows the export could not answer for, with what is missing.
- **JSON report** and **CSV action list**.

## Limits

- It reasons only from the columns you paste. Utilisation the export omits cannot be judged, and it says so instead of guessing.
- It never deletes, stops or calls anything. It has no cloud credential and makes no network request.
- The keyword rules are a heuristic over provider naming, not a provider inventory: a resource in a state name outside the keyword list is not recognised as stopped.
- Cost columns are read as written; currency is not detected, converted or checked, so a mixed-currency export gives a meaningless total.
- Confidence is a ranking of evidence, not a probability, and it is not an authorisation to delete. Every row is a candidate to confirm with its owner.

## Tests

```bash
node --test tools/12-cloud-zombie-estimator/tests/core.test.mjs
```

Fourteen tests: the shipped example's candidates and totals, stopped-and-billing confidence, idle CPU detection with the busy control case, unattached versus attached storage, the snapshot threshold and its sensitivity, custom thresholds plus the impossible-CPU-line error, shutdown ordering, owner rollups, the no-utilisation data gap, an unreadable cost excluded from totals, a missing column, an empty export, a clean export, and currency formatting in the cost column.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
