# ZOPAIR Zero-Server Micro-Tools

100 small, single-file tools aimed at the operational, security, financial and AI-governance bottlenecks that cost enterprises time and money. Each tool is **one HTML file**: no build step, no backend, no network request, no telemetry, no third-party runtime dependency. It runs from `file://` with the network off, and any file it processes is read in the page and never leaves it.

**Owner and copyright:** ALY HUSSEIN ZOPAIR — علي حسين زبير. Proprietary; all rights reserved. See `LICENSE`, `LICENSING.md` and `NOTICE`.

## Status

- **Batch 1 (tools 01-10): built, tested and verified.** 112 unit tests pass, every tool passes a rendered check in headless Chrome, and each has its own README and a ready-to-post daily description.
- **Batch 2 (tools 11-20): built, tested and verified.** 126 unit tests pass, every tool passes a rendered check in headless Chrome, and each has its own README and a ready-to-post daily description.
- **Batch 3 (tools 21-30): built, tested and verified.** 125 unit tests pass, every tool passes a rendered check in headless Chrome, and each has its own README and a ready-to-post daily description.
- **Tools 31-100: planned.** Each has a per-project plan in `PLAN.md` with its problem, input, output, deterministic scope, limits, effort and batch.
- **Published where:** this repository is the source. Standalone downloads are packaged with `npm run package` and listed one per tool, at the single price of $100, with no discount codes.

## What a tool is

| Property | Rule |
|---|---|
| Shape | One `index.html` per tool, in `tools/NN-slug/`. |
| Build | None. The file in the repository is the file the user opens. |
| Network | None at runtime. No `fetch`, `XMLHttpRequest`, `WebSocket`, `<script src>`, `<link>`, `@import`, iframe, worker or CDN asset. `scripts/verify.mjs` fails on any of them, including a bare `http://` string. |
| Telemetry | None. No analytics, no identifiers, no cookies. |
| Dependencies | None. HTML, CSS, JavaScript and browser APIs only. |
| Data | Anything the user opens is read locally and never transmitted. |
| Tests | All logic lives in a DOM-free `<script id="core">` block; the tests extract and run exactly that block. |
| Size | Under 200 KB per file, enforced in CI. |

## Quick start

```bash
git clone https://github.com/zopair/zero-server-microtools
cd zero-server-microtools
open tools/01-audit-trail-verifier/index.html   # or double-click it

npm test                    # unit tests + static verification
node scripts/render-check.mjs   # opens every tool in headless Chrome at #selftest
npm run package             # dist/NN-slug.html and dist/NN-slug.zip
```

Node 20 or newer, and a locally installed Chrome or Chromium for the rendered check. Nothing is installed from a registry: the test runner is the built-in `node:test`.

## Repository layout

```
README.md            this index
PLAN.md              the general plan and a plan for each of the 100 projects
LICENSE LICENSING.md NOTICE   proprietary licence, licensing routes, attribution
package.json         test, verify, render and package scripts
scripts/             core harness, static verify, rendered check, packager
.github/workflows/   one small CI job
tools/NN-slug/       index.html, README.md, POST.md, tests/core.test.mjs
```

## The 100

`built` links to the tool; `planned` points at its section in `PLAN.md`.

1. **Cryptographic Audit Trail Viewer & Verifier for AI Agents** — built · [folder](tools/01-audit-trail-verifier/) · [readme](tools/01-audit-trail-verifier/README.md)
2. **Offline PII Redactor** — built · [folder](tools/02-offline-pii-redactor/) · [readme](tools/02-offline-pii-redactor/README.md)
3. **AI Token Spend Calculator & Budget Cap Estimator** — built · [folder](tools/03-token-spend-calculator/) · [readme](tools/03-token-spend-calculator/README.md)
4. **SaaS Sprawl & Duplicate Subscription Analyzer** — built · [folder](tools/04-saas-sprawl-analyzer/) · [readme](tools/04-saas-sprawl-analyzer/README.md)
5. **Shadow AI Prompt Leak Checker** — built · [folder](tools/05-shadow-ai-leak-checker/) · [readme](tools/05-shadow-ai-leak-checker/README.md)
6. **JSON / CSV / SQL Schema Drift Detector** — built · [folder](tools/06-schema-drift-detector/) · [readme](tools/06-schema-drift-detector/README.md)
7. **AI-Generated Code Risk & Complexity Analyzer** — built · [folder](tools/07-ai-code-risk-analyzer/) · [readme](tools/07-ai-code-risk-analyzer/README.md)
8. **Invoice & Purchase Order Discrepancy Checker** — built · [folder](tools/08-invoice-po-checker/) · [readme](tools/08-invoice-po-checker/README.md)
9. **GDPR Right-to-be-Forgotten Verification Checklist Generator** — built · [folder](tools/09-gdpr-rtbf-checklist/) · [readme](tools/09-gdpr-rtbf-checklist/README.md)
10. **EU AI Act Compliance Readiness Scorecard** — built · [folder](tools/10-eu-ai-act-scorecard/) · [readme](tools/10-eu-ai-act-scorecard/README.md)
<<<<<<< HEAD
11. **Contract Penalty & Hidden Fee Extractor** — built · [folder](tools/11-contract-penalty-extractor/) · [readme](tools/11-contract-penalty-extractor/README.md)
12. **Cloud Zombie Resource Estimator** — built · [folder](tools/12-cloud-zombie-estimator/) · [readme](tools/12-cloud-zombie-estimator/README.md)
13. **Cold Email Deliverability & Spam Trigger Checker** — built · [folder](tools/13-cold-email-checker/) · [readme](tools/13-cold-email-checker/README.md)
14. **Micro-SaaS Unit Economics & Churn Simulator** — built · [folder](tools/14-unit-economics-simulator/) · [readme](tools/14-unit-economics-simulator/README.md)
15. **Kubernetes YAML Security Misconfiguration Linter** — built · [folder](tools/15-k8s-yaml-linter/) · [readme](tools/15-k8s-yaml-linter/README.md)
16. **SOC2 / ISO 27001 Vendor Security Questionnaire Helper** — built · [folder](tools/16-security-questionnaire-helper/) · [readme](tools/16-security-questionnaire-helper/README.md)
17. **Regex & Log Noise Filter Builder** — built · [folder](tools/17-log-filter-builder/) · [readme](tools/17-log-filter-builder/README.md)
18. **API Key & Secrets Rotation Scheduler** — built · [folder](tools/18-key-rotation-scheduler/) · [readme](tools/18-key-rotation-scheduler/README.md)
19. **RFP Vendor Comparison Matrix Tool** — built · [folder](tools/19-rfp-comparison-matrix/) · [readme](tools/19-rfp-comparison-matrix/README.md)
20. **Automated SOP & Meeting Action-Item Formatter** — built · [folder](tools/20-sop-action-formatter/) · [readme](tools/20-sop-action-formatter/README.md)
21. Agent Kill-Switch & Circuit-Breaker Policy Generator — planned · [plan](PLAN.md#21-agent-kill-switch-circuit-breaker-policy-generator)
22. Prompt Injection Defense Test Suite — planned · [plan](PLAN.md#22-prompt-injection-defense-test-suite)
23. Self-hosted LLM vs API Cost Break-Even Calculator — planned · [plan](PLAN.md#23-self-hosted-llm-vs-api-cost-break-even-calculator)
24. Non-Human Identity (Bot/Service Account) Inventory Tracker — planned · [plan](PLAN.md#24-non-human-identity-bot/service-account-inventory-tracker)
25. Supply Chain Dependency Risk Auditor (package.json) — planned · [plan](PLAN.md#25-supply-chain-dependency-risk-auditor-packagejson)
26. Offboarding Access Revocation Checklist Generator — planned · [plan](PLAN.md#26-offboarding-access-revocation-checklist-generator)
27. Vector DB Sizing & Cost Estimator — planned · [plan](PLAN.md#27-vector-db-sizing-cost-estimator)
28. SQL Query Performance & Bloat Analyzer — planned · [plan](PLAN.md#28-sql-query-performance-bloat-analyzer)
29. Legacy Data Dictionary Builder (from DDL) — planned · [plan](PLAN.md#29-legacy-data-dictionary-builder-from-ddl)
30. CRM Data Hygiene & Deduplication Utility — planned · [plan](PLAN.md#30-crm-data-hygiene-deduplication-utility)
=======
11. Contract Penalty & Hidden Fee Extractor — planned · [plan](PLAN.md#11-contract-penalty-hidden-fee-extractor)
12. Cloud Zombie Resource Estimator — planned · [plan](PLAN.md#12-cloud-zombie-resource-estimator)
13. Cold Email Deliverability & Spam Trigger Checker — planned · [plan](PLAN.md#13-cold-email-deliverability-spam-trigger-checker)
14. Micro-SaaS Unit Economics & Churn Simulator — planned · [plan](PLAN.md#14-micro-saas-unit-economics-churn-simulator)
15. Kubernetes YAML Security Misconfiguration Linter — planned · [plan](PLAN.md#15-kubernetes-yaml-security-misconfiguration-linter)
16. SOC2 / ISO 27001 Vendor Security Questionnaire Helper — planned · [plan](PLAN.md#16-soc2-iso-27001-vendor-security-questionnaire-helper)
17. Regex & Log Noise Filter Builder — planned · [plan](PLAN.md#17-regex-log-noise-filter-builder)
18. API Key & Secrets Rotation Scheduler — planned · [plan](PLAN.md#18-api-key-secrets-rotation-scheduler)
19. RFP Vendor Comparison Matrix Tool — planned · [plan](PLAN.md#19-rfp-vendor-comparison-matrix-tool)
20. Automated SOP & Meeting Action-Item Formatter — planned · [plan](PLAN.md#20-automated-sop-meeting-action-item-formatter)
21. Agent Kill-Switch & Circuit-Breaker Policy Generator — built · [folder](tools/21-kill-switch-policy/) · [readme](tools/21-kill-switch-policy/README.md)
22. Prompt Injection Defense Test Suite — built · [folder](tools/22-injection-test-suite/) · [readme](tools/22-injection-test-suite/README.md)
23. Self-hosted LLM vs API Cost Break-Even Calculator — built · [folder](tools/23-selfhost-vs-api/) · [readme](tools/23-selfhost-vs-api/README.md)
24. Non-Human Identity (Bot/Service Account) Inventory Tracker — built · [folder](tools/24-nonhuman-identity-tracker/) · [readme](tools/24-nonhuman-identity-tracker/README.md)
25. Supply Chain Dependency Risk Auditor (package.json) — built · [folder](tools/25-dependency-risk-auditor/) · [readme](tools/25-dependency-risk-auditor/README.md)
26. Offboarding Access Revocation Checklist Generator — built · [folder](tools/26-offboarding-checklist/) · [readme](tools/26-offboarding-checklist/README.md)
27. Vector DB Sizing & Cost Estimator — built · [folder](tools/27-vector-db-sizing/) · [readme](tools/27-vector-db-sizing/README.md)
28. SQL Query Performance & Bloat Analyzer — built · [folder](tools/28-sql-performance-analyzer/) · [readme](tools/28-sql-performance-analyzer/README.md)
29. Legacy Data Dictionary Builder (from DDL) — built · [folder](tools/29-legacy-data-dictionary/) · [readme](tools/29-legacy-data-dictionary/README.md)
30. CRM Data Hygiene & Deduplication Utility — built · [folder](tools/30-crm-dedupe/) · [readme](tools/30-crm-dedupe/README.md)
>>>>>>> fda2973 (Batch 3: tools 21-30 built, tested and verified locally)
31. Sales Commission & Split Tier Calculator — planned · [plan](PLAN.md#31-sales-commission-split-tier-calculator)
32. Usage-Based Pricing Tier Modeler — planned · [plan](PLAN.md#32-usage-based-pricing-tier-modeler)
33. B2B Accounts Receivable Aging & Follow-up Tracker — planned · [plan](PLAN.md#33-b2b-accounts-receivable-aging-follow-up-tracker)
34. Month-End Close Reconciliation Checklist & Variance Tool — planned · [plan](PLAN.md#34-month-end-close-reconciliation-checklist-variance-tool)
35. Cash Flow Sensitivity & Inflation Simulator — planned · [plan](PLAN.md#35-cash-flow-sensitivity-inflation-simulator)
36. Shipping Bill of Lading (BOL) Field Validator & Extractor — planned · [plan](PLAN.md#36-shipping-bill-of-lading-bol-field-validator-extractor)
37. Inventory Reorder Point & Demand Variance Calculator — planned · [plan](PLAN.md#37-inventory-reorder-point-demand-variance-calculator)
38. Remote Tech Interview Anti-Cheat Prompt/Task Generator — planned · [plan](PLAN.md#38-remote-tech-interview-anti-cheat-prompt/task-generator)
39. AI-Resume Fluff & Keyword-Stuffing Detector — planned · [plan](PLAN.md#39-ai-resume-fluff-keyword-stuffing-detector)
40. Employee Handbook Policy Update Diff Checker — planned · [plan](PLAN.md#40-employee-handbook-policy-update-diff-checker)
41. Technical Debt Quantifier & Refactoring ROI Calculator — planned · [plan](PLAN.md#41-technical-debt-quantifier-refactoring-roi-calculator)
42. Flaky Test Log Pattern Analyzer — planned · [plan](PLAN.md#42-flaky-test-log-pattern-analyzer)
43. Developer Onboarding 30-60-90 Day Planner Generator — planned · [plan](PLAN.md#43-developer-onboarding-30-60-90-day-planner-generator)
44. Framework Migration Effort Estimator — planned · [plan](PLAN.md#44-framework-migration-effort-estimator)
45. Changelog & Stale Documentation Drift Alert Tool — planned · [plan](PLAN.md#45-changelog-stale-documentation-drift-alert-tool)
46. Production Bug Repro-Step Standardizer — planned · [plan](PLAN.md#46-production-bug-repro-step-standardizer)
47. Microservices Latency Budget Allocator — planned · [plan](PLAN.md#47-microservices-latency-budget-allocator)
48. Cloud Egress Fee Migration Calculator (AWS vs GCP vs Azure) — planned · [plan](PLAN.md#48-cloud-egress-fee-migration-calculator-aws-vs-gcp-vs-azure)
49. Zero-Trust Network Policy Starter Generator — planned · [plan](PLAN.md#49-zero-trust-network-policy-starter-generator)
50. Deepfake Phishing Awareness Scenario Simulator — planned · [plan](PLAN.md#50-deepfake-phishing-awareness-scenario-simulator)
51. SOC Alert Triage & False-Positive Scorer — planned · [plan](PLAN.md#51-soc-alert-triage-false-positive-scorer)
52. Shadow API Endpoint Discovery Parser (OpenAPI/Swagger) — planned · [plan](PLAN.md#52-shadow-api-endpoint-discovery-parser-openapi/swagger)
53. Competitor Pricing & Feature Change Diff Tracker — planned · [plan](PLAN.md#53-competitor-pricing-feature-change-diff-tracker)
54. Buying Intent Signal Organizer — planned · [plan](PLAN.md#54-buying-intent-signal-organizer)
55. Customer Support Ticket-to-FAQ Converter — planned · [plan](PLAN.md#55-customer-support-ticket-to-faq-converter)
56. SLA Breach Risk & Response-Time Calculator — planned · [plan](PLAN.md#56-sla-breach-risk-response-time-calculator)
57. Renewal & Contract Expiration Calendar Visualizer — planned · [plan](PLAN.md#57-renewal-contract-expiration-calendar-visualizer)
58. RMA (Return Merchandise Authorization) Workflow Calculator — planned · [plan](PLAN.md#58-rma-return-merchandise-authorization-workflow-calculator)
59. Insurance Claim Document Completeness Checker — planned · [plan](PLAN.md#59-insurance-claim-document-completeness-checker)
60. Global VAT / Sales Tax Threshold Reference Tool — planned · [plan](PLAN.md#60-global-vat-sales-tax-threshold-reference-tool)
61. Remote Team Cross-Border Timezone Overlap Planner — planned · [plan](PLAN.md#61-remote-team-cross-border-timezone-overlap-planner)
62. Employee Burnout Early-Warning Survey Analyzer — planned · [plan](PLAN.md#62-employee-burnout-early-warning-survey-analyzer)
63. Shift Scheduling & Labor Cost Optimizer — planned · [plan](PLAN.md#63-shift-scheduling-labor-cost-optimizer)
64. Institutional Knowledge Transfer Checklist — planned · [plan](PLAN.md#64-institutional-knowledge-transfer-checklist)
65. Recruitment Funnel Conversion & Cost-per-Hire Calculator — planned · [plan](PLAN.md#65-recruitment-funnel-conversion-cost-per-hire-calculator)
66. Services Project Quoting & Scope-Creep Estimator — planned · [plan](PLAN.md#66-services-project-quoting-scope-creep-estimator)
67. Multi-Currency FX Margin Impact Calculator — planned · [plan](PLAN.md#67-multi-currency-fx-margin-impact-calculator)
68. Corporate Travel Expense Policy Validator — planned · [plan](PLAN.md#68-corporate-travel-expense-policy-validator)
69. Supplier Tier-2/3 Delay Risk Scorecard — planned · [plan](PLAN.md#69-supplier-tier-2/3-delay-risk-scorecard)
70. Last-Mile Delivery Route Cost Estimator — planned · [plan](PLAN.md#70-last-mile-delivery-route-cost-estimator)
71. Predictive Maintenance Schedule Builder — planned · [plan](PLAN.md#71-predictive-maintenance-schedule-builder)
72. Commercial Lease Escalation & Clause Analyzer — planned · [plan](PLAN.md#72-commercial-lease-escalation-clause-analyzer)
73. ESG Carbon Footprint Quick Estimator — planned · [plan](PLAN.md#73-esg-carbon-footprint-quick-estimator)
74. Incoming Quality Control (AQL) Sampling Calculator — planned · [plan](PLAN.md#74-incoming-quality-control-aql-sampling-calculator)
75. IT Hardware & Hybrid Asset Inventory Tracker — planned · [plan](PLAN.md#75-it-hardware-hybrid-asset-inventory-tracker)
76. Marketing Attribution Model Comparator — planned · [plan](PLAN.md#76-marketing-attribution-model-comparator)
77. Lead Scoring Weight Optimizer — planned · [plan](PLAN.md#77-lead-scoring-weight-optimizer)
78. Sales Deck Personalization Prompt Builder — planned · [plan](PLAN.md#78-sales-deck-personalization-prompt-builder)
79. Social Media Customer Complaint Sentiment Tagger — planned · [plan](PLAN.md#79-social-media-customer-complaint-sentiment-tagger)
80. Slack / Email Thread Action-Item Extractor — planned · [plan](PLAN.md#80-slack-email-thread-action-item-extractor)
81. CI/CD Pipeline Bottleneck Time Visualizer — planned · [plan](PLAN.md#81-ci/cd-pipeline-bottleneck-time-visualizer)
82. Multi-Team Internal Tool Reuse Directory Template — planned · [plan](PLAN.md#82-multi-team-internal-tool-reuse-directory-template)
83. Engineering Productivity Metric Balanced Scorecard — planned · [plan](PLAN.md#83-engineering-productivity-metric-balanced-scorecard)
84. Tool-Calling Hallucination Schema Validator — planned · [plan](PLAN.md#84-tool-calling-hallucination-schema-validator)
85. Multimodal Injection Input Sanitizer Checklist — planned · [plan](PLAN.md#85-multimodal-injection-input-sanitizer-checklist)
86. Dark Web Breach Exposure Checklist & Response Playbook — planned · [plan](PLAN.md#86-dark-web-breach-exposure-checklist-response-playbook)
87. Continuous Pentest Readiness Checklist Generator — planned · [plan](PLAN.md#87-continuous-pentest-readiness-checklist-generator)
88. Metric Drift Glossary Builder — planned · [plan](PLAN.md#88-metric-drift-glossary-builder)
89. Agent Evaluation & Regression Test Case Formatter — planned · [plan](PLAN.md#89-agent-evaluation-regression-test-case-formatter)
90. Automated Email Deliverability DNS Record Checker Guide — planned · [plan](PLAN.md#90-automated-email-deliverability-dns-record-checker-guide)
91. Support Escalation Context Handoff Template Builder — planned · [plan](PLAN.md#91-support-escalation-context-handoff-template-builder)
92. Multilingual Support Staffing Load Calculator — planned · [plan](PLAN.md#92-multilingual-support-staffing-load-calculator)
93. Remote Onboarding Cultural Integration Tracker — planned · [plan](PLAN.md#93-remote-onboarding-cultural-integration-tracker)
94. Algorithmic Hiring Bias Audit Worksheet — planned · [plan](PLAN.md#94-algorithmic-hiring-bias-audit-worksheet)
95. Performance Review Bias-Free Phrasing Checker — planned · [plan](PLAN.md#95-performance-review-bias-free-phrasing-checker)
96. Procurement 3-Way Match Helper (PO / Receipt / Invoice) — planned · [plan](PLAN.md#96-procurement-3-way-match-helper-po-receipt-invoice)
97. Reverse Logistics & Restocking Fee Calculator — planned · [plan](PLAN.md#97-reverse-logistics-restocking-fee-calculator)
98. Warehouse Receiving Coordination Checklist — planned · [plan](PLAN.md#98-warehouse-receiving-coordination-checklist)
99. Contractor Tax & Compliance Documentation Tracker — planned · [plan](PLAN.md#99-contractor-tax-compliance-documentation-tracker)
100. Enterprise AI Governance Policy Template Generator — planned · [plan](PLAN.md#100-enterprise-ai-governance-policy-template-generator)

## Definition of done

A tool is finished only when all of these hold: it runs offline from `file://`; it handles a real input (a built-in example plus the user’s own paste or file); it produces a usable output with a downloadable report; it has automated tests; it passes a rendered check in headless Chrome; it has a README with problem, audience, inputs, outputs, offline steps, limits, tests and licence; it is packaged as one standalone download; it is under 200 KB; and its copyright notice is intact.

## Testing

- `npm test` runs the unit suite (`node --test`) and `scripts/verify.mjs`, which enforces the architecture rules: no network calls, no external assets, the size budget, the required README sections and a matching `CORE.meta.id`.
- `node scripts/render-check.mjs` opens each tool in headless Chrome at `#selftest`. The page loads its own example, runs it, and writes the result to `<body data-selftest>`. A tool that renders but produces no result fails.
- The CI workflow in `.github/workflows/ci.yml` runs both steps on a single Node 20 job with a 10-minute timeout: `npm test`, then the rendered check in headless Chrome. It runs on every push to `main`, on every pull request, and on demand through `workflow_dispatch`; a concurrency group cancels a superseded run on the same ref.

## Limits that are stated, not hidden

Most of the 100 fit the zero-server shape exactly. Seven depend on a live data feed to be fully useful (13, 48, 53, 60, 69, 86, 90); those ship as deterministic checkers over data the user supplies, and their READMEs say so. Five need a large model to do the job properly (5, 7, 39, 79, 95); those implement the honest deterministic part and state what is missing. Four are compliance aids, not legal advice (9, 10, 86, 94). `PLAN.md` section 7 lists them.

## Licence

Proprietary. Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved. No use, copying, modification, sublicensing or distribution without a written licence.

- **Individual use** — buy the standalone download for a tool and use that one file yourself, for your own evaluation and internal work, with the copyright notice kept in place. No agreement needed.
- **Commercial use** — an organisation using a tool in its operations or inside something it delivers needs a written commercial licence.
- **Redistribution** — reselling, republishing, bundling or hosting the file for others needs a written licence that grants it. Buying a download does not.

The one published price is **$100 per tool** for the standalone download, with no discount codes; `PLAN.md` section 6 and `LICENSING.md` state the same price. Fees for commercial and evaluation licences are not published and are set only in a signed agreement. Third-party components keep their own terms; see `NOTICE`.
