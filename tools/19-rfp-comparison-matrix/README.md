# 19 — RFP Vendor Comparison Matrix

A single HTML file that turns requirement weights and vendor scores into a ranked matrix, applies a must-have gate, shows the margin between the top two, and names the one requirement that actually decides the winner.

## Problem

Vendor responses arrive in different shapes and the comparison becomes a feeling. Someone builds a spreadsheet with scores out of five, the weights drift, a vendor that fails a hard requirement wins on points, and the meeting re-litigates the arithmetic instead of the decision. What a buyer needs is the arithmetic done once, the gate applied explicitly, and the sensitivity stated: which requirement, if the score were wrong, would flip the ranking.

## Who it is for

- Procurement and IT buyers running a vendor selection.
- Founders and operations leads choosing between three tools.
- Anyone who has to defend a recommendation to a committee.

## What it does

1. Reads a CSV matrix: `requirement, weight, must_have` followed by one column per vendor holding a score from 0 to 5.
2. Computes a weighted score out of 100 per vendor: points earned divided by the maximum possible points.
3. Applies the must-have gate at a pass mark you set (default 3): any must-have scored below it disqualifies the vendor, which is then ranked last with the failed requirements listed.
4. Ranks the qualified vendors and reports the margin between the top two.
5. Finds the decisive requirement: the requirement contributing the largest gap between the top two, which is where a single score decides the outcome.
6. Reports exact ties and calls a margin under two points a near tie, so the decision goes to something the matrix cannot measure.
7. Sets aside unassessed cells as warnings (counted as zero, never as a pass) and refuses a score outside 0-5, naming the cell.
8. Exports the matrix as JSON and the ranking as CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the matrix, set the pass mark, press **Rank the vendors**. No account, no upload, no vendor data leaving the machine.

## Inputs

- The matrix CSV described above. Weights may carry a percent sign (`20%`); `must_have` accepts yes/no, y/n, true, required. A blank vendor cell means unassessed.
- A must-have pass mark, 0-5.
- The built-in example is ten requirements across three vendors, with one vendor failing two must-haves, so the gate is visible.

## Outputs

- **Verdict**: the winner and its score, the margin, the decisive requirement, any disqualification and any tie.
- **Summary**: winner, score, margin, qualified count, disqualified count, total weight, pass mark.
- **Ranked matrix**: rank, vendor, weighted score, points, qualified status, must-haves failed.
- **What decides it**: the requirement-by-requirement scores for the top three vendors, with the gap that decides the ranking.
- **Unassessed cells**: line, requirement and what is missing.
- **JSON** and **CSV** exports.

## Limits

- Garbage in, garbage out. The scores are your judgement and the weights are your priorities; the tool does the arithmetic and shows what that arithmetic depends on.
- The must-have gate is a rule you set, not a legal or commercial test.
- A sensitivity result says which requirement would change the answer, not which vendor is right.
- It does not read vendor responses, does not verify a single claim, does not price anything and does not know about switching costs, contract terms or reference calls that are not in the matrix.
- Scores are taken as independent; it does not model correlation between requirements.

## Tests

```bash
node --test tools/19-rfp-comparison-matrix/tests/core.test.mjs
```

Twelve tests: hand-checked weighted scores and an exact tie, the must-have gate disqualifying and re-ranking a vendor, a movable pass mark, the shipped example's winner, margin, decisive requirement and disqualified vendor, the decisive requirement tracking the largest gap, the no-qualified-vendor case, out-of-range scores as errors naming the cell, a blank score counted as zero with a warning, weight and header validation errors, percent weights with several must-have spellings, the near-tie rule, and per-requirement contributions.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
