Three vendors, forty requirements, scores out of five in a spreadsheet, and a decision that comes down to whoever argued last.

Tool 19 of the 100 zero-server micro-tools: the RFP Vendor Comparison Matrix.

Paste a CSV: requirement, weight, must_have, then one column per vendor with a score from 0 to 5. It computes the weighted score out of 100, applies the must-have gate at a pass mark you set, and ranks what is left.

The two things it adds that a spreadsheet does not:

- The gate is explicit. A vendor that fails a must-have is disqualified and ranked last with the failed requirements named, instead of quietly winning on points.
- The sensitivity is stated. It finds the requirement contributing the largest gap between the top two — the one place where a single score decides the outcome — and calls a margin under two points a near tie, so the decision goes to something the matrix cannot measure.

Unassessed cells are counted as zero and warned about, never treated as a pass. A score outside 0-5 is refused with the cell named.

No account, no upload, no vendor data leaving the machine: one HTML file, offline, network off.

What it does not do: the scores are your judgement and the weights are your priorities. It does not read vendor responses, verify a claim, price anything, or know about switching costs and reference calls that are not in the matrix.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#Procurement #VendorSelection #RFP #ITBuying #ZeroServer
