# 26 — Offboarding Access Revocation Checklist Generator

A single HTML file that turns a last working day and a list of systems into a dated, ordered revocation checklist, with an owner and the evidence to capture for every task.

## Problem

A leaver keeps access because the list of systems is in someone's head. The mailbox gets disabled on the last day, the VPN certificate stays valid, the database role is forgotten, and nobody wrote down that the password vault was the important one. The fix is not a tool that revokes: it is a checklist that names every system, the order, the deadline and the proof.

## Who it is for

- IT and HR staff running an offboarding.
- Security teams who need the evidence afterwards.
- Managers of a contractor whose access has no HR process behind it.

## What it does

1. Takes the person's name, role, last working day, whether the access is privileged, whether they are a contractor, and the systems they can reach (ids from a sixteen-system catalogue).
2. Builds a task per system with the owner (IT, Security, Finance, HR, Facilities, Manager), the risk, the deadline from the last working day, and the evidence to file.
3. Pulls every critical system forward to before the last working day when the account is privileged, so admin access closes while the person is still there to hand over.
4. Adds the universal tasks that every offboarding needs: revoke MFA devices and recovery codes, remove from groups and shared drives, transfer ownership of documents and queues, and confirm from the sign-in log that no attempt succeeded after the last day. A contractor also gets the contract-end task.
5. Orders the whole checklist by risk and timing, so the critical pre-last-day work is at the top.
6. Rolls up tasks by owner, reports any unrecognised system id instead of dropping it, and exports Markdown and CSV.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Fill the fields, press **Build the checklist**, download the Markdown. No directory connection, no account.

## Inputs

- Person, role, last working day (`YYYY-MM-DD`), privileged access, contractor.
- System ids from the catalogue: `sso, email, vpn, aws, github, ci, db, crm, slack, finance, hris, pwdmgr, badge, laptop, saas, forwarding`.
- The built-in example is a finance analyst with privileged access to ten systems, last working day 2026-12-31.

## Outputs

- **Verdict**: task count by risk, how many must happen before the last day, and the sign-in check date.
- **Summary**: counts, systems in scope, unrecognised ids.
- **Revocation order**: step, task, system, owner, due date, risk, evidence.
- **Checklist document**: Markdown with the header, the task table and a sign-off section.
- **Markdown** and **CSV** exports.

## Limits

- It cannot revoke anything. This is the checklist and the evidence sheet, not the revocation.
- Deadlines are calendar arithmetic on the date you give it; the per-system timing is a stated default, not your policy.
- The catalogue is sixteen common systems. Anything outside it is reported as unrecognised rather than guessed at.
- Whether a system holds data that must be transferred first is a question the checklist asks, not one it answers.
- It does not know about shared credentials, service accounts the leaver created, or access granted to a personal account.

## Tests

```bash
node --test tools/26-offboarding-checklist/tests/core.test.mjs
```

Twelve tests: the shipped example's ten systems and fourteen tasks, deadlines following the last working day including the pre-day handover, a critical system moving forward, privileged access pulling every critical system forward, the four universal tasks and the day-after sign-in check, the contractor's extra task, the ordering rule, every task carrying an owner and evidence, unrecognised ids reported, four invalid-input errors, catalogue completeness and the Markdown row count with its sign-off.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
