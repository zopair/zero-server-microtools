# 10 — EU AI Act Compliance Readiness Scorecard

A single HTML file that takes a short questionnaire about an AI system, classifies its risk tier under the EU AI Act, lists the obligations that follow with article references, and scores how much of the required evidence already exists.

## Problem

The EU AI Act is not one rule; it is a tiered set of duties that switches on depending on what the system does, where it is used and what role the company has. Teams either assume nothing applies or assume everything does. Both are expensive: the first is a compliance gap, the second is months of work on obligations that never applied. The classification is a decision tree and the obligation list is a checklist, and both can be produced in a file with no server.

## Who it is for

- Product and engineering leads shipping an AI feature into the EU who need to know which tier they are in before scoping work.
- Compliance and legal teams who want a structured first pass to review, not a blank page.
- Founders answering a customer's security questionnaire about AI governance.

## What it does

1. Reads a questionnaire: role (provider, deployer), EU market, declared prohibited practices, high-risk domain, safety-component flag, whether the system interacts with people or generates synthetic content, whether a general-purpose model is involved, and which evidence artefacts already exist.
2. Classifies the **risk tier**: prohibited, high-risk, limited-risk or minimal-risk.
3. Builds the **obligation list** for that tier with article references: Article 5 (prohibitions), 9-15 (risk management, data governance, technical documentation, logging, instructions, human oversight, accuracy and robustness), 43 (conformity assessment), 48 (CE marking), 49 (registration), 72 (post-market monitoring), 73 (incident reporting), 27 (fundamental rights impact assessment for public-body deployers), 50 (transparency and synthetic-content marking), 53 (general-purpose model obligations), 26 (deployer duties), 4 (AI literacy).
4. Marks each obligation as applying or not, with the reason, and as having evidence or not.
5. Scores **readiness** as evidence in place over applicable obligations, and produces an ordered list of next actions, each naming the artefact to produce.
6. Exports a JSON scorecard and a Markdown version with checkboxes.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, edit the questionnaire, press **Score readiness**. No build step, no install, no account, no legal database, no network.

## Inputs

- JSON questionnaire. Booleans for the evidence fields: `risk_management`, `data_governance`, `technical_documentation`, `logging`, `instructions`, `human_oversight`, `accuracy_robustness`, `conformity_assessment`, `ce_marking`, `registration`, `post_market`, `incident_reporting`, `transparency_disclosure`, `content_marking`, `gpai_documentation`, `ai_literacy`, `deployer_duties`, `fria`.
- Classification fields: `role`, `high_risk_domain` (one of the Annex III areas or `none`), `safety_component`, `prohibited_practices[]`, `interacts_with_people`, `generates_synthetic_content`, `gpai`, `public_body`.

## Outputs

- **Tier and headline**: obligations that apply, evidence in place, open items, readiness percentage.
- **Obligation table**: reference, obligation, applies, why, evidence in place, evidence needed.
- **Next actions**, in order.
- **Markdown scorecard** with checkboxes, and a **JSON report**.

## Limits

- This is a readiness aid, not legal advice. It cannot tell you whether your system is in scope, whether an exception applies, or how a supervisory authority will read it.
- Article references are indicative and must be checked against the current consolidated text of Regulation (EU) 2024/1689, including any later amendments and implementing acts.
- The questionnaire is deliberately short. It does not cover every Annex III sub-point, the product-safety route through Annex I in detail, or the specific rules for law enforcement and migration systems.
- "Evidence in place" is your own claim. The tool records it; it does not verify it.
- Readiness is a ratio of checkboxes, not a compliance opinion. A 100% score means every listed artefact is claimed, nothing more.

## Tests

```bash
node --test tools/10-eu-ai-act-scorecard/tests/core.test.mjs
```

Covers the prohibited tier, high-risk classification from a domain and from a safety component, the limited-risk transparency duties, general-purpose model obligations, deployer duties, readiness arithmetic, the gap and next-action lists, and the error on a non-object input.

## Licence

Proprietary. Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved. No use, copying, modification or distribution without a written licence; commercial and evaluation licences by written agreement only. See the repository `LICENSE`, `LICENSING.md` and `NOTICE`.
