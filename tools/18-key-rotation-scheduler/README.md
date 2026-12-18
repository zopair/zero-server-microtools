# 18 — API Key & Secrets Rotation Scheduler

A single HTML file that turns a key inventory into a rotation schedule: which keys are past their window, which are due in the next fortnight, who owns each one, and which to rotate first when only three can be done this week.

## Problem

Nobody knows when a key was last rotated, so nobody rotates it. The inventory lives in five places, the vault knows only what was put in it, and the calendar reminder that would have caught a 90-day window does not exist. The result is a production key from 2024 sitting in a repository, and a scramble after a leak.

## Who it is for

- Security engineers and platform owners running a rotation policy.
- Small IT teams with no secrets-management platform.
- Anyone preparing for an audit question about key rotation.

## What it does

1. Reads a CSV inventory: `key_id, service, owner, created_date, last_rotated, rotation_days, scope, exposure, criticality`. Dates are `YYYY-MM-DD`; the key itself is never needed and never asked for.
2. Computes each key's due date by calendar arithmetic, the days left against an as-of date you choose, and a status: overdue, due soon (within a configurable window, default 14 days) or inside its window.
3. Scores risk 0-100 from exposure (in a repository or public is worse than unknown, which is worse than none), scope (production over staging over dev), criticality, and how far overdue the key is. Every score shows its components in words.
4. Ranks the whole inventory by risk, so the worklist order is the order that reduces exposure fastest.
5. Buckets everything due in the next 90 days by month.
6. Rolls up the keys that need action by owner, with each owner's worst key, which is the chase list.
7. Sets aside rows it cannot schedule (an unreadable date, a zero or non-numeric rotation window) with the line number and the reason, rather than silently dropping them or inventing a date.
8. Reports the compliance percentage and how many overdue keys are production.
9. Exports the schedule as JSON and CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the inventory, set the as-of date, press **Build the schedule**. No vault, no provider API, no credential.

## Inputs

- The inventory CSV described above. `scope` is prod, staging or dev; `exposure` is none, unknown, public or in_repo; `criticality` is high, medium or low. Unrecognised values are warned about and scored conservatively rather than rejected.
- An as-of date, so the schedule can be rebuilt for a past review date or a future planning date, and a due-soon window in days.
- The built-in example is an eight-row inventory with one unreadable date, so the set-aside path is visible.

## Outputs

- **Verdict**: overdue and due-soon counts, how many overdue keys are production, and the key to rotate first.
- **Summary**: keys, overdue, due soon, inside window, compliance percentage, production overdue.
- **Rotation order**: rank, key, service, status, due date, days left, risk, the score's components, owner.
- **Next 90 days**: month buckets with the keys due.
- **Who to chase**: owner, keys needing action, overdue count, worst key.
- **Rows out of the schedule**: line, key, what is wrong.
- **JSON** and **CSV** exports.

## Limits

- It schedules; it does not rotate anything, cannot read your vault, and does not verify that a rotation actually happened. Marking a key as rotated is a separate, human step.
- Dates are taken as written. A wrong `last_rotated` produces a confident wrong schedule, and the tool cannot tell.
- Exposure is whatever you recorded, not what the tool measured. A key marked `none` that is in fact in a repository is invisible to it.
- The risk weights are a fixed opinion, published in the code and shown per key, not a model of your threat.
- Nothing here is a substitute for a secrets manager that enforces rotation itself.

## Tests

```bash
node --test tools/18-key-rotation-scheduler/tests/core.test.mjs
```

Thirteen tests: the shipped example's rows and its set-aside row, calendar arithmetic across a year boundary, overdue and due-soon status with a movable window, risk ordering driven by exposure, scope and criticality, the risk cap at 100, compliance and production-overdue counts, the 90-day calendar excluding overdue keys, owner rollups, an invalid as-of date, a zero-day window, an impossible date like 2026-02-30, missing columns and an empty inventory, and unknown vocabulary being warned about rather than crashing.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
