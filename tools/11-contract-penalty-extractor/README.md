# 11 — Contract Penalty & Hidden Fee Extractor

A single HTML file that reads pasted contract text and pulls out the clauses that cost money if nobody acts: auto-renewal, notice windows, penalties, escalators, minimum commitments and the administrative fees that hide at the back.

## Problem

Penalty, escalation and auto-renewal clauses are buried in contracts nobody re-reads. The renewal date passes, the price escalator fires, the take-or-pay shortfall lands, and the first time anyone looks at the clause is when finance asks why the invoice is bigger. A lawyer reads the whole document once; the people who live with it for three years need the twelve sentences that matter, quoted, before they sign.

## Who it is for

- Procurement and legal-ops staff screening supplier, SaaS and services agreements.
- Finance teams checking a contract against the budget line it will hit.
- Founders and small teams signing terms with no in-house counsel.

## What it does

1. Splits the pasted text into sentences, protecting abbreviations (`Inc.`, `No.`, `Art.`, `e.g.`) so a clause is not cut in half.
2. Matches twelve clause families: auto-renewal, notice period, late-payment interest, price escalation, penalty or liquidated damages, early-termination fee, minimum commitment or take-or-pay, administrative/ancillary fee, unilateral change right, uncapped liability, exclusivity, and costs shifted to the buyer.
3. Quotes the triggering sentence for each hit, with why it matters and the question to put to the other side.
4. Builds a fee schedule: every money amount and percentage in the text, next to its sentence and the clause family it belongs to.
5. Scores the text 0-100 by clause weight and bands it high / elevated / low, with counts by severity.
6. Exports the whole result as a JSON report.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the contract text, press **Extract clauses**. No install, no account, no upload.

## Inputs

- Plain contract text in the textarea: the whole agreement, or the clauses you were sent. Copy from the source document rather than a PDF viewer, which produces broken lines and ligatures.
- There is nothing else to configure. A built-in example (a services agreement extract) loads with the page so the behaviour is visible before you paste anything sensitive.

## Outputs

- **Verdict**: the number of clauses to check, split by severity, and the 0-100 risk band.
- **Clause table**: severity, clause type, the quoted sentence, why it matters, what to ask.
- **Fee schedule**: amount, clause family, sentence.
- **JSON report** for the file or the ticket.

## Limits

- It is a keyword and pattern matcher over plain text. It does not understand a clause, does not parse PDF layout, tables, annexes or scanned documents, and does not decide whether any clause is enforceable in any jurisdiction.
- It finds what its patterns describe. A penalty worded as "a credit against future invoices" without any of the trigger words is missed.
- Section headings are not reported as clauses: a fragment with fewer than four words and no number in it ("Penalties.", "Minimum Commitment.") is skipped, so a heading never poses as evidence. A real clause that short would be missed.
- Sentences are the unit of evidence. A clause split across two sentences shows whichever sentence carried the trigger word; read the surrounding paragraph.
- Amounts are captured as written (`USD 48,000`, `8%`), not normalised into one currency or converted.
- It is not legal advice. A qualified person must read the flagged clauses in the original before anything is signed, renewed or terminated on the strength of this output.

## Tests

```bash
node --test tools/11-contract-penalty-extractor/tests/core.test.mjs
```

Covers all twelve clause families on a realistic agreement extract, quote-to-source integrity, amount and percentage attachment, the fee schedule, the clean-text case, empty and too-short input errors, repeated-sentence de-duplication, abbreviation-safe sentence splitting, quote truncation, and severity ordering.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
