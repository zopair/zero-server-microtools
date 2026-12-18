# 08 — Invoice & Purchase Order Discrepancy Checker

A single HTML file that compares a purchase order with the invoice against it, line by line, and prices every difference: a quantity over the order, a price that moved, a line nobody approved, a total that does not add up.

## Problem

Three-way matching is where small money leaks and where large money hides. An invoice bills 250 units against an order for 200, a unit price moved 5%, a mouse nobody ordered appears on the bill, and a total does not match its own lines. A person checking this by eye finds the obvious ones and misses the rest, and the check is skipped entirely when the queue is long. The comparison is arithmetic and string matching, which is exactly the kind of work a local file does without error.

## Who it is for

- Accounts payable teams and finance managers who approve invoices against orders.
- Operations and procurement staff in small companies where nobody has a matching module.
- Founders who sign the bills and want to see what is being charged before they sign.

## What it does

1. Reads each side as CSV (`sku, description, qty, unit_price`) or JSON (`number`, `currency`, `tax_rate`, `date`, `total`, `items[]`).
2. Matches invoice lines to order lines by SKU first, then by description similarity (trigram), and reports how each line was matched.
3. Flags: quantity over or under the order (beyond a tolerance), unit price outside a tolerance, invoice lines with no order line, order lines never invoiced, duplicate lines on the invoice, currency mismatch, PO number mismatch, invoice dated before the order, tax-rate mismatch, and a stated total that does not equal lines plus tax.
4. Prices every finding and totals the value in dispute.
5. Gives a verdict: `MATCH`, `REVIEW` or `REJECT` (any critical finding rejects).
6. Exports a JSON report and a CSV of discrepancies.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, paste the two documents, set tolerances, press **Compare**. No build step, no install, no account, no accounting system.

## Inputs

- Purchase order and invoice, each as CSV or JSON (the two sides can differ in format).
- Price tolerance in percent (default 0.5) and quantity tolerance in percent (default 0).
- Optional metadata in JSON: `number`, `po_number`, `currency`, `tax_rate`, `date`, `total`.

## Outputs

- **Verdict** with the number of discrepancies, the critical count, the value in dispute and the order value.
- **Summary**: line counts, matched count, PO value, invoice value, value in dispute.
- **Discrepancy table**: line, type, severity, ordered, billed, value, explanation.
- **Match table**: which invoice line matched which order line and how (SKU or fuzzy score).
- **Exports**: JSON report, discrepancy CSV.

## Limits

- It compares the two documents you give it. A line missing from both is invisible, and a line that is wrong in the same way on both sides will match.
- It does not read PDFs, scans or EDI files. Export to CSV or JSON first; that export is the input.
- It does not convert currencies. A currency mismatch is reported and nothing else is compared in money terms.
- It does not know your contract: rebates, volume tiers, freight, discounts and partial deliveries are not modelled, so a difference it reports may be legitimate.
- Fuzzy description matching is trigram similarity with a 0.6 threshold; it will sometimes pair the wrong lines on a terse description, which is why the match table is shown.
- It is a check, not an approval, and not an accounting record.

## Tests

```bash
node --test tools/08-invoice-po-checker/tests/core.test.mjs
```

Covers a clean match, quantity over, price outside and inside tolerance, an unapproved line, an uninvoiced line, a total mismatch, a currency mismatch, duplicate invoice lines, fuzzy description matching, CSV parsing, and the empty-document error.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
