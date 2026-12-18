Commission disputes eat a week every quarter, and the reason is always the same: nobody can see the arithmetic. A deal crossed two bands, a second rep helped close it, and the rounding happened in a spreadsheet three people have edited.

Tool 31 of the 100 zero-server micro-tools: the Sales Commission and Split Tier Calculator.

Paste the deal list and the plan. The plan is a quota and a handful of tier lines: 0 to 100% pays 5%, 100 to 150% pays 8%, above 150% pays 10%. Commission is marginal, so each band pays its own rate on the revenue inside it and a deal that crosses three bands produces three lines you can read.

Split deals credit each rep their share. A 60/40 deal adds 60% to one rep and 40% to the other, never the full amount to both.

Every row that cannot be paid becomes a dispute instead of a guess: a duplicate deal id, a blank rep, a negative amount, a split that totals 90, a split entry with no name. You get the reason and the row number.

The rounding is stated, not implied: each band line rounds half-up to the cent, and the total is the sum of the rounded lines, because a plan that pays per band pays per band. A plan that rounds once at the end will differ by cents, and now that difference is a decision rather than a drift.

Per rep you get credited revenue, attainment, the tier lines with base and rate, and the commission. Export the summary as CSV.

The honest limit: it applies the rules you encode. Clawbacks, renewals accelerators, manager overrides and draw are not in it unless you write them into the tiers. It calculates; it pays nothing.

One HTML file, offline, no CRM connection, no upload.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SalesOps #Commission #Finance #RevOps #ZeroServer
