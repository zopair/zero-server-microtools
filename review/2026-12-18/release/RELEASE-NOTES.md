# ZOPAIR Zero-Server Micro-Tools — Release Candidate 1

- **Version:** 1.0.0-rc1 — a **Release Candidate**, not a published release
- **Release date:** 2026-12-18
- **Source commit:** `9df3d74f8def33dd2658c580f404e3235272da73`
- **Source branch:** `consolidate/tools-01-30` — open pull request #2, **not merged**
- **`main` at the time of building:** `0e32bf6400494a671d22c8732d2d203fb250a63b` (10 tools)
- **Copyright and ownership:** ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.
- **Status:** not published. No store listing exists. The buyer licence is unresolved, so these packages cannot be sold.

This candidate is built on a branch that has not been merged. Nothing here is a release from `main`, and nothing here has been published anywhere.

## What is in this candidate

30 tools, each one self-contained HTML file with its own README, plus licence, attribution and version files. Nothing in a package needs GitHub, a developer account, a server or an install.

| # | Tool | Folder |
|---|---|---|
| 01 | Cryptographic Audit Trail Verifier | `01-audit-trail-verifier` |
| 02 | Offline PII Redactor | `02-offline-pii-redactor` |
| 03 | AI Token Spend Calculator & Budget Cap Estimator | `03-token-spend-calculator` |
| 04 | SaaS Sprawl & Duplicate Subscription Analyzer | `04-saas-sprawl-analyzer` |
| 05 | Shadow AI Prompt Leak Checker | `05-shadow-ai-leak-checker` |
| 06 | Schema Drift Detector | `06-schema-drift-detector` |
| 07 | AI-Generated Code Risk & Complexity Analyzer | `07-ai-code-risk-analyzer` |
| 08 | Invoice & Purchase Order Discrepancy Checker | `08-invoice-po-checker` |
| 09 | GDPR Right-to-be-Forgotten Checklist Generator | `09-gdpr-rtbf-checklist` |
| 10 | EU AI Act Compliance Readiness Scorecard | `10-eu-ai-act-scorecard` |
| 11 | Contract Penalty & Hidden Fee Extractor | `11-contract-penalty-extractor` |
| 12 | Cloud Zombie Resource Estimator | `12-cloud-zombie-estimator` |
| 13 | Cold Email Deliverability & Spam Trigger Checker | `13-cold-email-checker` |
| 14 | Micro-SaaS Unit Economics & Churn Simulator | `14-unit-economics-simulator` |
| 15 | Kubernetes YAML Security Linter | `15-k8s-yaml-linter` |
| 16 | SOC2 / ISO 27001 Questionnaire Helper | `16-security-questionnaire-helper` |
| 17 | Regex & Log Noise Filter Builder | `17-log-filter-builder` |
| 18 | API Key & Secrets Rotation Scheduler | `18-key-rotation-scheduler` |
| 19 | RFP Vendor Comparison Matrix | `19-rfp-comparison-matrix` |
| 20 | SOP & Meeting Action-Item Formatter | `20-sop-action-formatter` |
| 21 | Agent Kill-Switch & Circuit-Breaker Policy Generator | `21-kill-switch-policy` |
| 22 | Prompt Injection Defense Test Suite | `22-injection-test-suite` |
| 23 | Self-hosted LLM vs API Cost Break-Even Calculator | `23-selfhost-vs-api` |
| 24 | Non-Human Identity Inventory Tracker | `24-nonhuman-identity-tracker` |
| 25 | Supply Chain Dependency Risk Auditor | `25-dependency-risk-auditor` |
| 26 | Offboarding Access Revocation Checklist Generator | `26-offboarding-checklist` |
| 27 | Vector DB Sizing & Cost Estimator | `27-vector-db-sizing` |
| 28 | SQL Query Performance & Bloat Analyzer | `28-sql-performance-analyzer` |
| 29 | Legacy Data Dictionary Builder | `29-legacy-data-dictionary` |
| 30 | CRM Data Hygiene & Deduplication Utility | `30-crm-dedupe` |

Tools 31–100 exist only as plan entries in `PLAN.md`. None of them is built, and nothing in this candidate claims they are.

## Changelog for the candidate

- Packaging for delivery, produced outside the repository: one zip per tool containing `index.html`, `README.md`, `LICENSE.txt`, `NOTICE.txt`, `VERSION.txt`; one bundle zip with all 30 and a plain HTML index; `MANIFEST.json` and `MANIFEST.md` with a SHA-256 for every package and every check.
- Tool READMEs are shipped without their `## Tests` section, because that section runs a command that only exists inside the repository.
- No tool code was changed. The `index.html` in each package is byte-identical to the file at `9df3d74`, and `VERSION.txt` records its SHA-256.

## How to run a package

1. Extract the zip anywhere you can write.
2. Open `index.html` (bundle) or the single `index.html` (one tool) in a browser.
3. Press **Load example**, then the tool's main button. Each tool's README lists its inputs, outputs and limits.

No build step, no install, no account, no network request.

## Technical requirements, and what was actually tested

- A desktop browser with JavaScript enabled. No Node.js, Python, server, administrator rights or internet connection.
- **Tested:** Google Chrome 159.0.8154.58 on Linux, opened from a `file://` path with DNS resolving nothing. That is the only browser tested.
- **Not tested:** Firefox, Safari, Edge, and every mobile browser. No other browser was available in the build environment, so no claim is made about them here.

## Limits

Each tool's README has its own `## Limits` section. In short: the analysers are pattern, keyword and arithmetic engines; they do not parse a language, follow data flow, or know your prices, contracts or infrastructure. Tools 09, 10, 11 and 16 sit next to legal, audit and certification questions and are readiness aids, not legal advice, not an audit and not a certification. Nothing here is certified, accredited, penetration-tested by a third party or "production-proven", and no such claim is made.

## Licence status

The packages carry `LICENSE.txt` and `NOTICE.txt` exactly as they exist at `9df3d74`: proprietary, all rights reserved, no licence granted by publication. `LICENSING.md` also describes an individual-use download, which those files contradict. Until the copyright holder settles that wording, these packages cannot be sold, and they have not been.

The proposed replacement texts are held in the private repository `zopair/work-command-ledger`, branch `review/licence-2026-12-18`, and are awaiting approval.

## Ownership and attribution

`NOTICE.txt` names ALY HUSSEIN ZOPAIR — علي حسين زبير as owner and copyright holder and states that there are no runtime or development dependencies, no third-party libraries, no CDN assets and no telemetry. The SHA-256 and HMAC primitives in tool 01 are original implementations checked against FIPS 180-4 and RFC 4231 vectors in the test suite. Open pull request #3 proposes a one-word change in `NOTICE` ("implementation" → "supervision"); that change is not in this candidate.

## Support and updates

No support channel and no update policy is in force for a candidate. Neither is promised by this document.

## Verification behind this candidate

- `node --test` at `9df3d74`: **373 tests, 373 pass, 0 fail**
- `scripts/verify.mjs`: **30 tools checked, 0 problems**
- `scripts/render-check.mjs`: **30 of 30 rendered and passed** at `#selftest` in headless Chrome 159
- 31 delivery packages built, extracted and checked: **31/31 verified**, including an offline run of every extracted tool and of the bundle index. Details in `MANIFEST.md`.

The packages themselves are **not** in this public repository. They are held privately at `zopair/work-command-ledger`, branch `release/v1.0.0-rc1`.
