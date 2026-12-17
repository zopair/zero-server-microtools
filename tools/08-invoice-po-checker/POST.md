Three-way matching is where small money leaks and large money hides: 250 units billed against an order for 200, a price that moved 5%, a line nobody ordered.

Tool 08 of the 100 zero-server micro-tools: the Invoice and Purchase Order Discrepancy Checker.

Paste the order and the invoice — CSV or JSON, either side in either format. It matches lines by SKU and then by description similarity, and flags quantity over or under, price outside tolerance, lines not on the order, ordered lines never billed, duplicate lines, currency mismatch, PO number mismatch, tax-rate mismatch, and a total that does not equal its own lines. Every finding is priced, and the verdict is MATCH, REVIEW or REJECT.

In my test pair: 5 discrepancies, 2 critical, 4,040 in dispute against a 4,220 order.

No upload, no server, no accounting system, no account: one HTML file, offline.

What it does not do: it compares only the two documents you give it, does not read PDFs or scans, does not convert currency, and does not know your contract terms — a difference it reports may be legitimate.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#AccountsPayable #Procurement #FinanceOps #ThreeWayMatch #ZeroServer
