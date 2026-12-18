# 13 — Cold Email Deliverability & Spam Trigger Checker

A single HTML file that reads a cold email draft and reports what a content filter sees: trigger words, shouting, punctuation, link load, shortened links, a missing opt-out, and a subject line that will be cut off on a phone.

## Problem

A cold email lands in spam and the sender never learns why. The usual advice is a list of words to avoid, which is both incomplete and out of date, and the tools that check it want your mailbox, your sending domain or a subscription. What a sender can do on their own is look at the draft the way a filter does: for shouting, urgency phrasing, link load, an absent opt-out and a subject that is too long to survive a mobile client.

## Who it is for

- Sales and outbound teams writing first-touch emails by hand.
- Founders doing their own outreach without a marketing platform.
- Anyone who has to explain to a manager why a campaign went to spam.

## What it does

1. Reads a subject line and a body as plain text.
2. Matches 30 trigger phrases, weighted, in the subject (where they count double) and in the body (where repeats count more).
3. Measures shouting: fully capitalised words, with a short allow-list for acronyms that are normal in B2B mail (`API`, `SOC2`, `ROI`, `Q3`).
4. Counts exclamation marks separately in subject and body, because a single one in a subject is a strong content marker.
5. Counts links, lists their hosts, and flags shortened links (bit.ly, tinyurl and eight more) as a high finding, since a hidden destination is a risk signal for filters and recipients alike.
6. Checks for an opt-out sentence, and treats its absence as a high finding: it is a compliance problem in most jurisdictions as well as a complaint magnet.
7. Checks subject mechanics: length in both directions (over 60 characters gets truncated on mobile; under 12 says nothing), a fake `Re:`/`Fwd:` prefix on a first contact.
8. Checks structure: too short, too long, pasted HTML arriving as visible tags, and a greeting that could go to anyone.
9. Lists what already works, so the report is not only blame, and ranks the top three fixes.
10. Exports the whole result as JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the subject and body, press **Check the draft**. No mailbox access, no account, no sending-domain setup.

## Inputs

- Subject line (plain text).
- Body (plain text, exactly as it will be sent). One field may be empty; both empty is an error.
- A built-in example: a deliberately bad cold email that trips most rules, so every finding is visible before you paste your own draft.

## Outputs

- **Verdict**: a 0-100 content-risk score with a low / medium / high band and counts by severity.
- **Stats**: subject length, word count, link count, link hosts, exclamation count, opt-out present or missing.
- **Findings**: severity, where (subject or body), the exact evidence, why it matters, what to change.
- **What already works**: the positives worth keeping.
- **JSON report**.

## Limits

- This is content analysis only. It does not look up SPF, DKIM or DMARC, does not check IP or domain reputation, does not send a test message, and cannot predict any provider's filter.
- A clean score is not a delivery guarantee, and a flag is not proof the mail will bounce. Authentication, list hygiene, sending volume, recipient engagement and complaint rates decide most of delivery, and none of them are visible in a draft.
- The phrase list is a heuristic snapshot. Filters change and providers do not publish their rules.
- It has no opinion on whether the outreach is welcome, lawful in your jurisdiction, or compliant with the consent rules that apply to you. That is a question for your own policy and, where it matters, a lawyer.

## Tests

```bash
node --test tools/13-cold-email-checker/tests/core.test.mjs
```

Thirteen tests: the shipped example's band and reasons, a clean draft scoring low with its positives intact, shouting versus normal acronyms, subject versus body exclamation weight, link load and shortener detection with host extraction, the missing-opt-out high finding and its cleared case, the fake reply prefix, subject length in both directions, pasted HTML, the empty-input errors and the one-field-empty case, the 100-point cap, severity ordering with the top three fixes, and the draft statistics.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
