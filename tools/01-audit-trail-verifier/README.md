# 01 — Cryptographic Audit Trail Verifier

A single HTML file that checks whether an AI agent's event log is intact: it re-computes every entry's SHA-256 hash, re-links the hash chain, checks sequence continuity, and verifies HMAC-SHA256 signatures if the log was signed. Nothing is uploaded; the log is read in the page and never leaves it.

## Problem

When an agent takes actions on its own — calling tools, updating records, spending budget — the only record of what it did is a log. If that log can be edited after the fact, it proves nothing: an edited payload, a quietly deleted step, or a swapped entry all look like ordinary text. Enterprises are being asked to show an audit trail for automated decisions, and a mutable text file is not an audit trail. The usual fix is a log server with write-once storage and a subscription; the same guarantee can be demonstrated in a single file for a log that was written as a hash chain.

## Who it is for

- Platform and security engineers who are piloting agents and need to show a reviewer that the run log is tamper-evident.
- Risk, audit and compliance staff who receive an agent log export and want to know whether it holds together before they rely on it.
- Teams evaluating an agent vendor's "audit trail" claim, who need a neutral tool that reads the vendor's export.

## What it does

1. Reads a JSONL log, one entry per line, with the fields `seq`, `ts`, `actor`, `action`, `payload`, `prev`, `hash`, and optionally `sig`.
2. Recomputes each entry's hash over a canonical (key-sorted) JSON form of `{seq, ts, actor, action, payload, prev}`.
3. Compares the recorded `hash` with the recomputed one: a mismatch means the entry was edited after it was written.
4. Checks that each entry's `prev` equals the previous entry's `hash`, and that `seq` runs 1, 2, 3 … without gaps: a break means an entry was removed, duplicated or reordered.
5. Flags timestamps that go backwards (warning, not proof of tampering).
6. If you paste the shared HMAC key, verifies every `sig` with HMAC-SHA256, which also catches a forged entry written by someone who could edit the file but not sign it.
7. If you paste an expected head hash into the **Expected head hash** field, proves that nothing was appended or removed at the end: the last entry's hash must equal the value you recorded at the previous verification.
8. Produces a verdict, a table of problems with line numbers, and a JSON report you can download.

It also ships two built-in examples: a clean six-entry agent run, and the same run with one payload edited and one step deleted, so the detection is visible in ten seconds.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens in any current Chrome, Edge, Firefox or Safari from `file://`.
3. Turn off the network if you want to be sure: the page makes no request. There is no build step, no install, no server, no account.

## Inputs

- **Event log**: JSONL text, pasted or opened as a file. One JSON object per line.
- **HMAC key** (optional): the shared secret the log was signed with. Leave empty if the log has no `sig` fields.
- **Expected head hash** (optional, the text field next to the HMAC key): the last entry's hash as recorded when you last verified. Leave it empty on a first run; the report gives you the value to record. Supplying it is the only way to detect a record deleted from the end of the log, because the remaining entries still hash and link correctly.

Entry shape:

```json
{"seq":1,"ts":"2026-12-14T09:00:00Z","actor":"agent:finance-bot","action":"tool.call","payload":{"tool":"invoices.list"},"prev":"GENESIS","hash":"<64 hex>","sig":"<64 hex, optional>"}
```

## Outputs

- **Verdict**: `CHAIN VERIFIED` or `CHAIN BROKEN`, with the count of entries, critical problems and warnings.
- **Problem table**: line, code (`HASH_MISMATCH`, `PREV_MISMATCH`, `SEQ_GAP`, `SIG_MISMATCH`, `SIG_MISSING`, `HEAD_MISMATCH`, `TS_REGRESSION`, `MISSING_FIELD`, `JSON_INVALID`), severity, and a plain-language explanation of what it means.
- **Head hash**: the value to record and re-check next time.
- **Report**: a downloadable JSON file with the full result, for attaching to a review.

## Limits

- It verifies the log you give it. If the whole log was regenerated from scratch with correct hashes by someone who controls the writer, the chain will verify; a hash chain proves internal consistency, not that the writer was honest. Signing with a key held outside the log's writer is what closes that gap, and that is what the optional HMAC check is for.
- It cannot recover a deleted entry, and it cannot tell you what an entry *should* have said.
- Truncation at the end is invisible unless you supply the expected head hash from a previous verification. Keep that value outside the log, or anyone who can rewrite the log can also rewrite the head.
- SHA-256 and HMAC-SHA256 are implemented in plain JavaScript in this file (no WebCrypto, so it also runs on `file://` in every browser). They are checked against the FIPS 180-4 and RFC 4231 test vectors in the test suite. This is not a side-channel-hardened implementation and is not intended to protect a key on a hostile machine.
- A `TS_REGRESSION` warning is a hint, not proof: clocks and time zones in logs are often wrong.
- It is not an audit opinion and not evidence in a legal sense on its own.

## Tests

```bash
node --test tools/01-audit-trail-verifier/tests/core.test.mjs
```

The suite covers the published SHA-256 and HMAC vectors, a clean chain, an edited payload, a deleted entry, a reordered pair, a wrong signing key, a head-hash mismatch, invalid JSON, and key-order-independent canonicalisation. It also proves the point of the expected head hash: a log with its last record deleted verifies as clean when no head hash is supplied, and is caught as a `HEAD_MISMATCH` when the previously recorded head hash is supplied.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
