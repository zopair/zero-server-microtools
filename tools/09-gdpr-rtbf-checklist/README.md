# 09 — GDPR Right-to-be-Forgotten Verification Checklist Generator

A single HTML file that turns a description of where a company keeps personal data into a per-system erasure checklist: what to delete, in which system, what evidence proves it, who to notify, and which data cannot be deleted and why.

## Problem

An erasure request is a deadline with a list attached. The deadline is one month (Article 12(3)); the list is every system that ever touched the person, including the ones nobody remembers, the processors who hold copies, and the backups that will keep a copy for another ninety days. Teams miss deadlines not because they refuse to act but because the list is incomplete and the evidence is not collected as they go. The list and the evidence sheet are mechanical, and a generator makes them complete before the clock starts.

## Who it is for

- Privacy and compliance leads at small and mid-size companies without a dedicated privacy platform.
- Engineering leads who receive an erasure ticket and need to know which systems and which evidence.
- Anyone who has to answer "prove that you deleted it" with something better than a promise.

## What it does

1. Reads a JSON description of the data estate: systems, whether each holds personal data, how deletion works, backup retention, processors, legal basis, owner.
2. Computes the **deadline** (one calendar month from the request date, clamped to the month end) and the **extension limit** (three months, i.e. one plus two, with notice).
3. Generates one **erase task** per system that holds personal data, with the action matched to the declared deletion method (delete, anonymise, redact, crypto-shred), the owner, the due date and the exact evidence required.
4. Adds a **backup task** wherever a retention period is declared, with the date the last copy expires, and flags any backup retention beyond the one-month deadline.
5. Adds a **processor notification** task for every declared processor, with the instruction and the confirmation to obtain.
6. Flags **retention conflicts** where a declared legal basis (legal obligation, contract, legal claim) can exempt erasure under Article 17(3), and converts those tasks into a documented exemption assessment instead of a delete.
7. Always adds a final verification task and a response-to-subject task.
8. Produces a Markdown checklist with checkboxes, downloadable, plus a JSON report.
9. `verify()` scores a completed run: done, blocked, not applicable, outstanding, and a completeness percentage.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, paste the data-estate JSON, press **Generate checklist**. No build step, no install, no account, no legal database, no network.

## Inputs

- JSON: `organisation`, `request_id`, `request_date` (`YYYY-MM-DD`), and `systems[]` where each system may carry `name`, `type`, `category`, `holds_personal_data`, `deletion_method`, `backup_retention_days`, `processor`, `processor_contact`, `legal_basis`, `retention_conflict`, `owner`.
- A system with `holds_personal_data: false` is listed as out of scope instead of generating tasks.

## Outputs

- **Deadlines**: request date, one-month deadline, extension limit.
- **Task table**: id, system, action, owner, due date, evidence required, and a conflict note where one applies.
- **Conflicts list** and **processors to notify**.
- **Markdown checklist** with checkboxes, downloadable as `.md`.
- **JSON report** with everything above.
- `CORE.verify(run, taskIds)` for scoring a completed checklist.

## Limits

- It is a readiness aid, not legal advice. It knows Article 12(3) timing and Article 17(3) exemptions only as flags you supply; it knows nothing about your sector rules, your contracts or your supervisory authority's guidance.
- The deadline calculation is calendar months with end-of-month clamping; it does not account for your jurisdiction's public holidays.
- It cannot discover systems for you. If a system is not in the input, it is not on the checklist — which is exactly the failure mode a privacy lead has to guard against.
- Backup handling is described, not performed: it states the date the last copy expires and asks for evidence.
- The completeness score counts only the tasks you pass in; marking a task `na` removes it from the denominator, which is a judgement a reviewer must be able to defend.
- A qualified person must review every checklist before it is used.

## Tests

```bash
node --test tools/09-gdpr-rtbf-checklist/tests/core.test.mjs
```

Covers month-end and leap-year deadline arithmetic, task generation per deletion method, backup tasks and the over-deadline conflict, processor notifications, legal-basis exemptions, out-of-scope systems, the Markdown checklist shape, and the completeness score.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
