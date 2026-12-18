# 02 — Offline PII Redactor

A single HTML file that removes personal identifiers and credentials from a document before that document is pasted into a model, sent to a vendor or attached to a ticket. It runs in the page, offline, with no upload.

## Problem

The most common data leak in an AI rollout is not an attack. It is a well-meaning employee pasting a support ticket, a CSV export or a contract into a chat window to get help with it. That text usually carries names, emails, phone numbers, card numbers, IBANs, national IDs, internal IPs and sometimes a live API key. A redaction step that depends on a server is a step people skip. A redaction step that is one local file is a step they will use.

## Who it is for

- Support and operations teams who paste customer text into an AI assistant and need to strip identifiers first.
- Data protection and security staff who want a repeatable, inspectable redaction step that leaves no copy anywhere.
- Anyone preparing a sample, a log excerpt or a test fixture from production data.

## What it does

1. Finds identifiers by shape and, where the format has one, by checksum: emails, phone numbers (international and Egyptian mobile formats), payment cards (Luhn-checked), IBANs (mod-97 checked), Egyptian national IDs (structure and date checked), US SSNs (invalid ranges excluded), IPv4 and IPv6 addresses, JWTs, private key blocks, and common API key formats (AWS, OpenAI-style, GitHub, Slack, Google).
2. Replaces each one, with three modes: a numbered token (`[EMAIL_1]`, stable for the same value), a partial mask (`a***@example.com`, `**** **** **** 4242`), or a stable tag (`[EMAIL_3f2a91c4]`).
3. Reports where each one was (line and column), how many of each type, and a mapping table you can download as CSV.
4. Re-scans its own output and warns you if anything still matches a pattern, so a failed redaction cannot pass silently.
5. Exports the redacted text as a file and to the clipboard.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` in Chrome, Edge, Firefox or Safari.
3. Paste text or use the file picker (the file is read with `FileReader` in the page, never uploaded).
4. Press **Redact**. There is no build step, no install, no account, no server.

## Inputs

- Plain text: pasted, or opened from `.txt`, `.csv`, `.json`, `.md`, `.log`, `.tsv`, `.eml`.
- A replacement mode: token (default), partial mask, or stable tag.

## Outputs

- **Redacted text**, shown on the page, downloadable, copyable.
- **Counts by type** and a line/column table of every replacement.
- **Mapping CSV**: type, token, original value, count. Treat this file as sensitive - it is the key back to the originals. It is generated locally and never stored.
- **A re-check line**: `RE-CHECK` if a pattern still matches in the output.

## Limits

- It finds what a pattern can find. It does **not** detect personal names, street addresses, free-text medical or financial details, account references that look like ordinary words, or the meaning of a sentence. A document can be full of personal data and produce zero hits; the page says that in as many words when nothing is found.
- Names in the sample ("Ahmed Zaki") stay in the output. That is deliberate and stated, not a bug.
- Checksums catch most false card and IBAN numbers but also let a deliberately invalid test number through untouched.
- IPv6 detection is heuristic and can match a time-like string with several colons; it errs toward over-redaction.
- The mapping file, if you download it, re-identifies everything. Do not send it to the same place as the redacted text.
- Redaction is not anonymisation in the sense of a privacy regulation, and this tool is not legal advice.

## Tests

```bash
node --test tools/02-offline-pii-redactor/tests/core.test.mjs
```

Covers Luhn, IBAN mod-97, the Egyptian ID date structure, SSN invalid ranges, each detector on a realistic sample, token stability for repeated values, mask mode, a clean document producing no hits, and a zero-residual re-check.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
