# 21 — Agent Kill-Switch & Circuit-Breaker Policy Generator

A single HTML file that turns the limits you agreed for an agent into a written stop policy: what triggers a pause, what opens the breaker, who gets paged, what the kill switch must actually do, and what evidence proves it worked.

## Problem

An agent in a loop spends money and nobody agreed the stop conditions. The thresholds live in someone's head, the kill switch is a deployment, and the first review happens after the invoice. A policy document that names the trigger, the threshold, the action and the owner is the cheapest control available, and almost nobody writes one before the incident.

## Who it is for

- Platform teams deploying agents with tool access.
- Risk and security owners who have to sign off on autonomy.
- Anyone who has been asked "what stops it?" in a design review.

## What it does

1. Takes the agent's name, owner, autonomy level and six declared limits: spend per hour, spend per day, tool calls per task, consecutive retries, task runtime and the error rate that opens the breaker.
2. Generates seven stop triggers (spend per hour, spend per day, tool calls, retries, runtime, error rate, manual kill) and, for anything other than fully supervised operation, an eighth: an approval gate for a single action above half the hourly cap or any destructive tool call.
3. Writes the circuit breaker as three states with explicit entry and exit conditions, with a cool-down of twice the runtime cap and a human acknowledgement before a probe.
4. Names the three kill-switch layers that a real stop needs (flag, queue drain, credential revocation) and gives a test for each.
5. Writes the escalation ladder and an eight-item evidence checklist, each item with the artefact that proves it.
6. Flags the combinations that make a policy decorative: no named owner, fully autonomous operation, retries above five, a daily cap that is not above the hourly cap, a runtime cap over an hour, an error rate that will not fire until most calls have failed.
7. Exports the policy as Markdown and as JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Set the limits, press **Generate the policy**, download the Markdown. No account, no agent connection, no telemetry.

## Inputs

- Agent name and owner (the owner may be blank, but the policy is then flagged as unowned).
- Autonomy: supervised, human in the loop, or autonomous.
- Spend cap per hour and per day, tool calls per task, consecutive retries, task runtime cap in minutes, and the error rate that opens the breaker.
- The built-in example is a human-in-the-loop invoice triage agent with $25/hour, $200/day, 40 tool calls, 3 retries, 15 minutes and a 20% breaker.

## Outputs

- **Verdict**: trigger count, breaker states, and what to fix before the policy is safe.
- **Warnings**: the risky combinations, each in one line.
- **Trigger table**: id, metric, threshold, action, who is paged, why it matters.
- **Policy document**: Markdown with the triggers, breaker states, kill-switch layers, escalation ladder and evidence checklist.
- **Markdown** and **JSON** exports.

## Limits

- It generates a document from the limits you declare. It does not enforce anything, does not see your agent's telemetry, and cannot tell whether a trigger fired.
- A kill switch is only real if the runtime honours the flag and the credentials can be revoked. The document says what to build, not what exists.
- The thresholds are your numbers, not a recommendation: the tool has no idea what a call costs in your system.
- Nothing here replaces a platform-level budget, a gateway rate limit or a credential broker. If those exist, this policy should point at them rather than duplicate them.

## Tests

```bash
node --test tools/21-kill-switch-policy/tests/core.test.mjs
```

Twelve tests: the shipped example's trigger order, states, kill-switch layers and sections; declared limits reaching the thresholds and the header; the approval gate absent when supervised and present when autonomous; the cool-down scaling with the runtime cap; every kill-switch layer naming a test; four risky combinations warned about at once; an unnamed agent refused; four invalid-limit errors naming the field; an unowned policy flagged rather than refused; byte-identical output for identical input; and every checklist item carrying evidence.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
