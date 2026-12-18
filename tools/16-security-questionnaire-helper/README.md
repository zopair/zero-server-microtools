# 16 — SOC2 / ISO 27001 Questionnaire Helper

A single HTML file that reads a vendor security questionnaire and maps every question to a local answer library: a draft answer, the evidence to attach, and the SOC 2 and ISO 27001 controls it covers. Questions the library cannot place are flagged for a person instead of guessed at.

## Problem

Every vendor sends a different security questionnaire and each one is answered from scratch, by someone who has to remember where the policy lives, which control number applies and what the last audit said. The answers already exist; the mapping does not. Meanwhile a confidently wrong answer on a security questionnaire is a contractual misrepresentation, so guessing is worse than admitting a gap.

## Who it is for

- Security and compliance staff answering vendor questionnaires.
- Procurement and vendor-management teams reviewing the answers they receive.
- Founders of small vendors who get a 200-question spreadsheet and no compliance team.

## What it does

1. Reads the questionnaire as one question per line, stripping `1.`, `1)`, `Q4)`, bullets and `[ ]` checkboxes. Section headings and title lines are recognised and skipped.
2. Classifies each question against a 20-topic local library (access control, MFA, encryption at rest and in transit, logging, incident response, backup, continuity, subprocessors, change management, vulnerability management, screening, training, physical security, retention, availability, key management, risk, residency, governance).
3. Scores by weighted keyword hits: two or more hits gives an answer, exactly one gives a "check this" row with the weak guess shown, no hits gives "needs a person".
4. Attaches the draft answer, the evidence pointer and the control mappings (SOC 2 CC/A/P/C series, ISO 27001:2022 Annex A) to every classified question.
5. Detects duplicate questions and counts them separately, so coverage is computed on unique questions only.
6. Lists the gaps and the weak matches as the work to do by hand.
7. Exports JSON, and a Markdown answer sheet with one row per question.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the questionnaire, press **Map the questions**. No account, no model, no upload: an inbound vendor questionnaire is exactly the document you should not paste into a web service.

## Inputs

- The questionnaire as text, one question per line, numbered or not. The built-in example is a twelve-line vendor questionnaire with a duplicate and one out-of-scope question, so both cases are visible.

## Outputs

- **Verdict**: questions read, answered, needing a check, needing a person, duplicates, and the coverage percentage.
- **Summary**: counts and how many distinct topics were used.
- **Answers table**: number, question, topic, status, draft answer, evidence to attach, control mappings.
- **To confirm by hand**: the unclassified questions and the weak matches, with line numbers.
- **JSON** and **Markdown** exports.

## Limits

- Keyword classification against a fixed library, not an audit, not a certification, and not legal or security advice.
- It cannot tell whether a control is really operating. Every draft answer must be verified against your own evidence and signed by someone accountable for it.
- The library answers are generic shapes. The evidence pointers are placeholders: replace them with your real document names before anything is sent.
- A statement-shaped line with no question mark and no interrogative or imperative opening is treated as a heading and skipped. A real question phrased that way would be missed, so check the count against the questionnaire you sent in.
- Control mappings are indicative. Confirm them against the audit report and the statement of applicability that your auditor accepted.

## Tests

```bash
node --test tools/16-security-questionnaire-helper/tests/core.test.mjs
```

Twelve tests: ten canonical questions landing on the right topic, an unrelated question left unclassified, a single weak keyword producing a check row rather than an answer, numbering and bullet stripping, the shipped example's duplicate and gap with its coverage, coverage computed on unique questions, the library's completeness (answer, evidence and both frameworks for every topic), a two-topic question picking the stronger match, confidence rising with hits, empty and heading-only input errors, the Markdown sheet's row count and header, and the status and topic counts adding up.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
