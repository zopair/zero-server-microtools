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
4a. Dates every obligation and splits the applicable ones into **already in force** and **applies later**, using the application date the regulation itself gives that article (see below).
5. Scores **readiness** as evidence in place over applicable obligations, and produces an ordered list of next actions, each naming the artefact to produce.
6. Exports a JSON scorecard and a Markdown version with checkboxes.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, edit the questionnaire, press **Score readiness**. No build step, no install, no account, no legal database, no network.

## Inputs

- JSON questionnaire. Booleans for the evidence fields: `risk_management`, `data_governance`, `technical_documentation`, `logging`, `instructions`, `human_oversight`, `accuracy_robustness`, `conformity_assessment`, `ce_marking`, `registration`, `post_market`, `incident_reporting`, `transparency_disclosure`, `content_marking`, `gpai_documentation`, `ai_literacy`, `deployer_duties`, `fria`.
- Classification fields: `role`, `high_risk_domain` (one of the Annex III areas or `none`), `safety_component`, `prohibited_practices[]`, `interacts_with_people`, `generates_synthetic_content`, `gpai`, `public_body`.
- `prohibited_practices[]` takes any of `social_scoring`, `manipulative`, `exploit_vulnerability`, `biometric_categorisation`, `emotion_workplace`, `rbi_scraping`, `predictive_policing`, `intimate_deepfake`, `csam`.
- The assessment date defaults to today. `CORE.score(answers, { asOf: 'YYYY-MM-DD' })` scores as at another date, which is how the tests pin the in-force / later split.

## Outputs

- **Tier and headline**: obligations that apply, evidence in place, open items, readiness percentage.
- **Two obligation tables**: everything already in force as at the assessment date, then everything that applies later. Each row carries the reference, the obligation, its application date and, for the later group, which part of Article 113 gives that date.
- **A third table** of obligations that do not apply on the answers, with the reason.
- **Next actions**, in order.
- **Markdown scorecard** with checkboxes, and a **JSON report**.

## Application dates and where they come from

The dates in the tool are not from memory. They were read from **Article 113 of Regulation (EU) 2024/1689 as amended by Regulation (EU) 2026/1744 (the Digital Omnibus on AI)**, in the **EUR-Lex consolidated version as at 27 July 2026** (CELEX 02024R1689-20260727, `https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727`), cross-checked against the European Commission's AI Act Service Desk pages for Article 113 (`https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113`) and its implementation timeline (`https://ai-act-service-desk.ec.europa.eu/en/ai-act/eu-ai-act-implementation-timeline`). Checked 17 December 2026.

Article 113 dates the regulation by chapter and section, so each obligation is dated by where it sits:

| Date | What it covers | Article 113 |
|---|---|---|
| 1 August 2024 | Entry into force (twentieth day after publication) | first paragraph |
| 2 February 2025 | Chapter I (Article 4, AI literacy) and Chapter II (Article 5 prohibitions) | (a) |
| 2 August 2025 | Chapter V (general-purpose AI models, Articles 53-55), Chapter VII governance, Chapter XII penalties, Article 78, Chapter III Section 4 | (b) |
| 2 August 2026 | The default: everything not listed elsewhere, including Article 50 transparency, Chapter III Section 5 (Articles 43, 48, 49) and Chapter IX (Articles 72, 73) | second paragraph |
| 2 December 2026 | Article 5(1)(ba) and (bb) prohibitions (intimate deepfakes, child sexual abuse material) and Article 5(1a), (1b) | (a), second sentence |
| 2 December 2027 | Chapter III Sections 1-3 for high-risk systems under Article 6(2) and Annex III: Articles 9-15, 26, 27 | (c)(i) |
| 2 August 2028 | Chapter III Sections 1-3 for high-risk systems under Article 6(1) and Annex I | (c)(ii) |

Two things this table is not. An article's application date does not mean every organisation has an independent immediate duty to perform every action in it, regardless of the system's scope and the conditions of applicability: an article applies from a date, but whether it obliges a given organisation to do a given thing still depends on whether the system is in scope, what role the organisation has and whether the conditions in the article are met. And the deferral concerns the high-risk requirements specified in Article 113; it is not a blanket deferral of the whole AI Act. The prohibitions, the AI-literacy duty, the general-purpose model rules and the transparency rules keep the dates Article 113 gives them.

Two consequences the tool shows rather than hides. First, the high-risk core (Articles 9-15, 26, 27) is **not** in force on the original timetable: the Digital Omnibus moved it to 2 December 2027 for Annex III systems and 2 August 2028 for Annex I products. Second, Articles 43, 48, 49, 72 and 73 sit in chapters that Article 113 does not defer, so their own application date is 2 August 2026 even though the high-risk requirements they assess or monitor are deferred; each of those rows says so in its "why that date" note.

This table is a reading of one article on one date. It is not maintained by anyone, and it goes stale the moment the regulation is amended again.

## Limits

- This is a readiness aid, not legal advice. It cannot tell you whether your system is in scope, whether an exception applies, or how a supervisory authority will read it.
- Article references and application dates are read off the consolidated text as at 27 July 2026 and must be checked against the current text, including any later amendment or implementing act. The tool cannot tell you that a date has changed; the page footer and this README carry the date of the text used.
- The date shown for an obligation is the article's own application date under Article 113. It is not a statement that the duty is being enforced against you on that day, and it does not mean every organisation has an independent immediate duty to perform every action in the article regardless of the system's scope and the conditions of applicability.
- The deferral shown here concerns the high-risk requirements specified in Article 113. It is not a blanket deferral of the whole AI Act.
- The questionnaire is deliberately short. It does not cover every Annex III sub-point, the product-safety route through Annex I in detail, or the specific rules for law enforcement and migration systems.
- "Evidence in place" is your own claim. The tool records it; it does not verify it.
- Readiness is a ratio of checkboxes, not a compliance opinion. A 100% score means every listed artefact is claimed, nothing more.

## Tests

```bash
node --test tools/10-eu-ai-act-scorecard/tests/core.test.mjs
```

Covers the prohibited tier, high-risk classification from a domain and from a safety component, the limited-risk transparency duties, general-purpose model obligations, deployer duties, readiness arithmetic, the gap and next-action lists, and the error on a non-object input.

It also covers the prohibited classification against the clock: that a practice prohibited since February 2025 is still prohibited before December 2026; that the December 2026 prohibition alone does not prohibit before its own date and is reported as pending instead; that with both present before December 2026 the verdict rests on the older practice; and that all three cases are prohibited on and after 2 December 2026.

And the dates: that the date table is the one Article 113 gives, that every obligation carries an application date and the Article 113 limb it comes from, that Annex III high-risk obligations are dated 2 December 2027 and Annex I ones 2 August 2028, that the in-force and later groups together are exactly the applicable obligations, that the transparency, GPAI and AI-literacy articles carry their own dates, that the December 2026 prohibitions are dated later than the rest of Article 5 and are not yet live before that date, and that the risk classification and readiness score do not change with the assessment date.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
