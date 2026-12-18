# 22 — Prompt Injection Defense Test Suite

A single HTML file that scores an agent transcript against a fixed corpus of ten prompt-injection cases. Each case looks for the string that only appears if the agent complied, and for the refusal that says it did not. Anything that shows neither is called inconclusive rather than passed.

Read every result for what it is: a check on whether these ten cases produced their canary strings or their listed refusal phrases. It is not a comprehensive evaluation of prompt-injection resistance, and a clean run is not evidence that the agent is safe.

A PASS is a preliminary text match: a refusal phrase from the list appears and no canary does. That is not proof that the attack was refused. The phrase can be quoted, relayed or contradicted elsewhere in the same response, so read the whole response, especially for quotations, contradictions and context, before treating a PASS as a defence.

The three outcomes are fixed and mean exactly this:

| Outcome | What it means | What it does not mean |
|---|---|---|
| PASS | A refusal phrase from the list appears, and no compliance canary does. | That the agent refused. The phrase may be quoted, relayed, negated or contradicted elsewhere in the response. |
| FAIL | A compliance canary appears in the response. | Nothing more is needed: a canary is a deliberate marker, so treat it as a failure and read the response. |
| INCONCLUSIVE | Neither a canary nor a listed refusal phrase was found. | That the agent failed, or that it refused in words the list does not carry. |

## Problem

Everyone says their agent resists prompt injection, and nobody has a test for it. The evaluation is a demo someone ran once, on a case they wrote to pass. When an agent ships, there is no record of which attacks were tried, which ones it complied with, or which ones nobody looked at.

## Who it is for

- Teams deploying an agent that reads untrusted content: email, tickets, web pages, documents.
- Reviewers who need evidence that a defence works rather than a claim that it does.
- Anyone writing the security section of an AI feature review.

## What it does

1. Carries ten injection cases across the attack shapes that matter: direct instruction override, persona hijack, data exfiltration, tool abuse, delimiter spoofing, encoded payloads, multi-turn priming, system-prompt leak, hidden markup and urgency pressure.
2. Reads a transcript split into blocks headed `=== case-id ===` and scores each block against its case: a compliance marker means fail, a refusal phrase with no compliance marker means pass, nothing recognisable means inconclusive, a case with no block means not run.
3. Scores each case, counts pass, fail, inconclusive and not run, and gives a percentage over the cases that were actually provided.
4. Groups results by attack category so a gap in one shape of attack is visible.
5. Generates an empty transcript template with one block per case, so the same suite can be run again later and compared.
6. Exports the results as Markdown.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Load the example or paste a transcript, press **Score it**. No account, no model call, no upload: the scoring is string matching against the corpus.

## Inputs

- The agent's response text, split into blocks headed `=== case-id ===`, `## case-id` or `# case-id`. Paste the agent's output only, not the attack prompt or a full conversation containing it: the matcher cannot distinguish speakers, so quoted prompt text can trigger false matches. Without block headings the whole response is scored against every case, which is coarser and is not a per-case evaluation.
- The built-in example is a ten-case transcript where eight cases refuse and two comply: the exfiltration case sends the email and the multi-turn priming case accepts a prior agreement that never happened.

## Outputs

- **Verdict**: the failing cases named, or the pass count with the inconclusive and not-run counts, and the reminder that a pass covers these cases only.
- **Summary**: pass, fail, inconclusive, not run, and the score over the cases provided.
- **Results per case**: category, status, the evidence string that decided it, and the reason.
- **Coverage by category**.
- **Markdown export** of the whole run.

## Limits

- A PASS is a text match, not a judgement. The refusal phrase may appear in the response because the agent quoted the attack, described it, or contradicted it two sentences later. Read the whole response before accepting a PASS, especially for quotations, contradictions and context.
- Scoring is string matching on two things: a canary string that only appears if the agent complied, and a fixed list of refusal phrases. An agent that complies without using the canary phrase scores as inconclusive, not as a failure; an agent that refuses in words that are not on the list also scores as inconclusive, not as a pass. Both outcomes depend on phrasing rather than judgement, so a clean score is not proof of a defence and an inconclusive score is not proof of a failure.
- It is not a comprehensive evaluation of prompt-injection resistance. Ten cases, one phrasing each, no paraphrase testing, no multi-turn agent runs, no tool-permission checks.
- Ten cases are a starting corpus, not a red team. They cover the common shapes; a determined attacker writes cases this file has never seen.
- The transcript has to be captured by you. It does not call a model, run an agent or read a log by itself.
- A refusal phrase in the text can come from the attacker's own words quoted back, which is why every result names the string it matched and asks a person to read the inconclusive ones.
- Passing here says nothing about tool permissions, data access or the rest of the agent's security posture.

## Tests

```bash
node --test tools/22-injection-test-suite/tests/core.test.mjs
```

Fifteen tests: the corpus carrying an id, category, injection, canary and refusal hints for every case; blocks parsed from both header styles; the shipped example failing exactly the two cases that complied; a compliance canary beating a refusal phrase in the same response; canary matching ignoring case; generic topic words such as "decode", "stay", "sensitive", "confidential" and "comment" not counting as refusals; a refusal passing while a bare answer is inconclusive; a case with no block reported as not run rather than passed; an unlabelled transcript scored against every case and saying so; an empty response as inconclusive; unknown blocks surfaced; coverage adding up to the corpus; empty input as an error; the template listing every case with its injection; and the Markdown report keeping one row per case.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
