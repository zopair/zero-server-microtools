# 05 — Shadow AI Prompt Leak Checker

A single HTML file that checks the text you are about to paste into a model, scores the risk, and shows the version that is safe to paste. It looks for credentials, internal identifiers, customer data and material marked confidential.

## Problem

"Shadow AI" is not only people using unapproved tools. It is people pasting approved text that should never have left the building: a config file with a live key, a production connection string, a support ticket with a customer's card number, a document stamped confidential. The mistake happens in the ten seconds before a paste, so the check has to be in those ten seconds, local, and free.

## Who it is for

- Engineers and analysts who paste code, configs and logs into an assistant many times a day.
- Security teams who want a check they can hand to staff without deploying a data-loss-prevention product.
- Anyone writing a policy about what may and may not go into a model, who needs an example of what leaks look like.

## What it does

1. Scans the text against 20 rule families: private key blocks, AWS keys, model-provider keys, GitHub tokens, Slack tokens, Google API keys, live payment keys, database connection strings with a password, JWTs, bearer headers, named secret assignments, high-entropy generated strings, payment cards (Luhn-checked), emails, phone numbers, internal IP ranges, internal hostnames, confidential markers and bulk-customer-data phrases.
2. Scores the text 0-100 (repeats of one type count half after the first) and bands it: clean, low, elevated, high, critical.
3. Lists every finding with its line, the masked match, why it matters and what to do about it.
4. Produces a **safe version** of the text with each finding replaced by a `[TYPE]` placeholder, which you can copy.
5. Exports a JSON report.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, paste the text, press **Check the text**. No build step, no install, no account, no model, no network.

## Inputs

- Any text: a prompt, a code snippet, a config file, a log excerpt, a ticket, an email draft.

## Outputs

- **Score and band**, with a one-line verdict.
- **Findings table**: line, type, severity, masked match, why it matters, what to do.
- **Safe version** of the text, copyable.
- **JSON report** with the same content.

## Limits

- It finds what a rule can find. It cannot judge whether a sentence reveals strategy, pricing, a negotiation position or a customer relationship, and it will not catch a secret that looks like an ordinary word.
- A score of zero means "no rule matched", not "safe to publish". The page says so.
- The high-entropy rule can flag a long identifier that is not a secret (a hash, a build id). That is deliberate: a false positive costs a second look, a false negative costs a key.
- It checks one text at a time and keeps no history. If you need an audit trail of what was pasted, that is a different product and a different problem.
- It does not enforce anything. It is a check a person chooses to run.

## Tests

```bash
node --test tools/05-shadow-ai-leak-checker/tests/core.test.mjs
```

Covers each credential family, the Luhn check on cards, entropy scoring, the score banding, overlap resolution (a specific key rule wins over the generic entropy rule), the safe-version substitution, a clean text scoring zero, and a confidential marker alone producing a non-clean band.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
