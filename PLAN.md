# Working plan: 100 zero-server micro-tools

This is the operating plan for the programme announced on LinkedIn: 100 small tools, each aimed at one urgent enterprise bottleneck, each a proof of concept that runs with no server. It is written so the work can be executed batch by batch without re-deciding anything.

- Owner: Aly Hussein Zopair (GitHub `zopair`, Gumroad `zopair.gumroad.com`)
- Repository: one monorepo, `zopair/zero-server-microtools`
- Status today: phase 1, batch 1 (tools 01-10) built, tested and documented; 90 tools planned
- Licence: proprietary, all rights reserved. A $100 standalone download licenses one named individual to use one copy on one device he owns or controls, for personal and professional work; team, institutional, multi-device and commercial licences are by written agreement only (see `LICENSE`, `LICENSING.md`, `NOTICE`)

---

## 1. Architecture: what one tool is

Every tool is **one file**: `tools/NN-slug/index.html`.

That file contains its markup, its CSS and its JavaScript inline. It has:

| Property | Rule |
|---|---|
| Build step | None. The file in the repository is the file the user opens. |
| Backend | None. No server, no function, no proxy, no queue. |
| Network | None at runtime. No `fetch`, `XMLHttpRequest`, `WebSocket`, `<script src>`, `<link>`, `@import`, iframe, worker, CDN font or icon. `scripts/verify.mjs` fails the build on any of them, including a bare `http://` or `https://` string. |
| Telemetry | None. No analytics, no error reporting, no identifiers, no cookies. Nothing is written to storage unless a tool says so in its README. |
| Dependencies | None. Only HTML, CSS, JavaScript and browser APIs (`FileReader`, `Blob`, `URL.createObjectURL`, `crypto` where useful). |
| Offline | Opens from `file://` with the network cable out, or from a USB stick, or from an email attachment. |
| Data handling | Any file the user gives it is read in the page and never leaves it. |
| Size budget | Under 200 KB per file, enforced by `scripts/verify.mjs`. |
| Testability | All logic lives in a DOM-free `<script id="core">` block that ends by defining `CORE`. The tests extract and run that exact block. |

Why one file per tool: it is the only shape that keeps the promise literally true. A folder with a bundled JS file still works, but the buyer can break it by moving one file; a single file cannot break. It also makes the Gumroad product, the GitHub artefact and the thing that was tested the same bytes.

The cost is accepted and stated: styling and a small amount of UI glue are repeated in each file. There is no shared runtime to upgrade, and no shared runtime to break either.

### The common contract every tool implements

1. `CORE.meta = { id, title, version, summary }` - `id` must equal the folder name.
2. `CORE` holds pure functions: parse input, analyse, produce a result object. No DOM access, no I/O.
3. The page has: a labelled input, a `Load example` button with a real built-in example, a `Run` button, a result panel, a `Download report` button (JSON or Markdown via `Blob`), and a footer that states the offline promise and the tool's limits.
4. `#selftest` in the URL makes the page load its example, run it and publish `{ok, verdict, summary}` on `<body data-selftest>`. That is what the rendered check asserts.
5. Errors are shown as errors, never as a plausible empty result. If input does not parse, the tool says so and points at the line.

## 2. Repository shape

**One monorepo. Not 100 repositories.**

```
zero-server-microtools/
  README.md            index of all 100, with status
  PLAN.md              this file
  LICENSE LICENSING.md NOTICE
  package.json         test, verify, render, package scripts
  scripts/             core harness, static verify, render check, packager
  .github/workflows/   one small CI job
  tools/
    01-audit-trail-verifier/{index.html,README.md,tests/core.test.mjs}
    ...
```

Reasons: one clone, one CI job, one issue tracker, one place where a buyer or a reviewer sees the whole programme; no hundred-repository burst against GitHub, which is exactly the pattern that gets an account flagged; no duplicated CI minutes; and the phase roadmap stays legible. A tool that outgrows the monorepo (needs its own release cadence or contributors) can be split out later, and that decision is not needed now.

## 3. Definition of done

A tool is done only when all nine checks pass. `scripts/verify.mjs` and `scripts/render-check.mjs` automate the mechanical ones; the rest is review.

1. **Runs offline** - opens from `file://` in a browser with no network, and the page itself loads nothing external (static check).
2. **Real input** - the built-in example is a realistic input, not a placeholder; the tool also accepts a user's own paste or file.
3. **Usable output** - a verdict a person can act on, plus the evidence behind it and a downloadable report.
4. **Automated tests** - `tools/NN-slug/tests/core.test.mjs`, `node:test`, covering the happy path, at least two edge cases and at least one failure mode.
5. **Rendered check** - the page, opened in headless Chrome at `#selftest`, runs its example and reports `ok:true` (this is a real render, not a unit assertion).
6. **README** - the sections `Problem`, `Who it is for`, `What it does`, `How to run it offline`, `Inputs`, `Outputs`, `Limits`, `Tests`, `Licence`.
7. **Honest limits** - what the tool cannot do is stated in the README and in the page footer. No implied model, no implied live data.
8. **Standalone package** - `npm run package` produces `dist/NN-slug.html` and `dist/NN-slug.zip` (HTML + README).
9. **Size and licence** - under 200 KB, copyright line present, proprietary notice intact.

## 4. Cadence

- **One batch per week, ten tools per batch.** Ten is the largest number that keeps one review pass meaningful and keeps a week honest: roughly four to five working days of build and test, one day of review and packaging, one day of listing and publication.
- **Order inside a phase is the published order** (1-20, 21-40, ...). Within a batch, order by dependency: a tool that another tool's example can reuse ships first.
- **Phase order is fixed**: phase 1 (1-20) first, then 2 (21-40), 3 (41-60), 4 (61-80), 5 (81-100). No jumping ahead because a later idea is more attractive.
- **Batch gate**: a batch is closed when all ten pass the definition of done, the full test suite is green, the ten packages are built, and the root README status table is updated. A batch that is not green does not get listed.
- **A tool can be cut.** If a tool cannot meet the definition of done honestly, it is marked `not done` with the reason in the README index and its slot is filled by the next tool in the phase. It is not shipped as a mock.

## 5. Testing: no paid service, no heavy dependency

- **Unit tests**: `node --test`, built into Node 20+. No Jest, no Vitest, no install step, no lockfile drift.
- **Core extraction**: `scripts/core-harness.mjs` reads the `<script id="core">` block out of the shipped HTML and evaluates it. Tests always run the code that ships.
- **Rendered check**: `scripts/render-check.mjs` drives a locally installed Chrome headless with `--dump-dom` on `file://.../index.html#selftest`. No Playwright, no Puppeteer, no browser download.
- **Static verification**: `scripts/verify.mjs` enforces the architecture rules (no network, no external asset, size budget, README sections, `CORE.meta.id`).
- **CI**: one job, Node 20, `npm test` then the render check, `timeout-minutes: 10`, concurrency cancellation on. No matrix, no cache upload, no artefacts beyond logs. The workflow runs on every push to `main`, on every pull request, and on demand through `workflow_dispatch`, with a concurrency group that cancels a superseded run on the same ref. CI has run green on this repository; the proof of record for each batch is still the local run, because the local run is what the batch is signed off against.

## 6. Packaging and Gumroad rule

- Each tool is packaged as one standalone download: `dist/NN-slug.zip` containing `index.html` and `README.md`. The HTML file alone is also shipped as `dist/NN-slug.html` for buyers who want the single file.
- **One Gumroad product per tool, one price: $100.** This follows the standing pricing rule for all Zopair products: $100, no discount codes, no launch pricing, no "regular $X" text. This is the price of the standalone download only; it is not a licence fee. `README.md` (Licence) and `LICENSING.md` (Price) state the same $100, and licence fees for commercial or evaluation use are not published anywhere: they are set in a signed agreement.
- Listing contents, the same shape every time: the problem in one paragraph, what the tool does, a screenshot of it working, what the buyer receives (the zip), the licence summary (one named individual, one copy, one device, personal and professional work; team and institutional use by written agreement; no resale), the limits, and a statement that it runs offline with no account and no server.
- No product is listed before its tool passes the batch gate. No claims about a tool that has not been tested are allowed in a listing.
- Bundles, if they happen, are a separate product decision for the owner. This plan does not create one.

## 7. Honest limits of the zero-server promise

Most of the 100 fit the shape exactly. Some cannot, and pretending otherwise would be the one thing that destroys the credibility of the rest. There are three groups.

**A. Needs a live data feed to be useful.** These cannot be zero-server in the sense of "answers a question about the outside world today". They ship as a deterministic checker that runs on data the user exports and pastes in, and their README says plainly that the data must be refreshed by the user:

- 13. Cold Email Deliverability & Spam Trigger Checker - content analysis is offline; live DNS/SPF/DKIM/DMARC lookups are not.
- 48. Cloud Egress Fee Migration Calculator - the calculator is offline; current provider price sheets must be supplied by the user.
- 53. Competitor Pricing & Feature Change Diff Tracker - the diff is offline; fetching the competitor's pages is not.
- 60. Global VAT / Sales Tax Threshold Reference Tool - the reference data is a snapshot with a visible date; it goes stale.
- 69. Supplier Tier-2/3 Delay Risk Scorecard - scoring is offline; shipment telemetry is not.
- 86. Dark Web Breach Exposure Checklist & Response Playbook - the checklist is offline; breach data cannot be.
- 90. Automated Email Deliverability DNS Record Checker Guide - the guide and record parser are offline; the DNS query is not.

**B. Needs a large model to do the job properly.** These ship with the deterministic part that is honest without a model, and the README says which part is missing:

- 5. Shadow AI Prompt Leak Checker - detection of secrets and identifiers is deterministic and complete; "does this prompt reveal strategy" is not, and is not claimed.
- 7. AI-Generated Code Risk & Complexity Analyzer - token-based heuristics, not a parser or a type checker.
- 39. AI-Resume Fluff & Keyword-Stuffing Detector - pattern and density measures, not judgement of a person.
- 79. Social Media Customer Complaint Sentiment Tagger - lexicon and rule scoring, not a trained sentiment model; stated as such.
- 95. Performance Review Bias-Free Phrasing Checker - a phrase list with explanations, not a fairness model.

**C. Is advice, not an answer.** Compliance and legal-adjacent tools produce a structured checklist or scorecard, never a legal conclusion:

- 9. GDPR Right-to-be-Forgotten Verification Checklist Generator
- 10. EU AI Act Compliance Readiness Scorecard
- 86. Dark Web Breach Exposure Checklist
- 94. Algorithmic Hiring Bias Audit Worksheet

Every one of these carries the same line in its README and footer: it is a readiness aid, not legal advice, and a qualified person must review the output before it is relied on.

Nothing else in the 100 needs a server. Where a tool's usefulness depends on a feed or a model, the batch entry says so before the work starts, not after.

## 8. Per-project plans

One entry per project, in the published order. Each uses the same template so the 100 can be compared and scheduled: the problem, who has it, what goes in and what comes out, which part is deterministic and which would need a model, the limits, the effort, and the phase and batch. The first ten carry the extra detail of work that exists: the file, the test count and what was verified.

### 01 · Cryptographic Audit Trail Viewer & Verifier for AI Agents

- **Problem:** An agent log that can be edited proves nothing, so nobody can show what an agent actually did.
- **Who has it:** Platform, security and audit teams piloting agents.
- **Input → output:** JSONL event log with hashes and optional HMAC -> verified/broken verdict, problem lines, head hash.
- **Deterministic:** Recompute SHA-256, relink the chain, check sequence, verify HMAC.
- **Would need a model:** None.
- **Limits:** Cannot recover a deleted entry; end-truncation needs a recorded head hash.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/01-audit-trail-verifier/index.html` — SHA-256 and HMAC chain verifier, two built-in logs, expected head hash input. **12 tests passing** (11 at first build; 1 added in the repair review), rendered check passing, README and daily post written. Status: VERIFIED locally.

### 02 · Offline PII Redactor

- **Problem:** People paste tickets and exports carrying identifiers into models because redaction needs a server.
- **Who has it:** Support, ops, privacy and security staff.
- **Input → output:** Text or file -> redacted text, token map, counts, re-check.
- **Deterministic:** Pattern and checksum detection (Luhn, mod-97, date structure) with three replacement modes.
- **Would need a model:** None for identifiers; names and free text are out of scope.
- **Limits:** Does not find names, addresses or implied personal data.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/02-offline-pii-redactor/index.html` — Identifier and secret redactor with token, mask and tag modes. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 03 · AI Token Spend Calculator & Budget Cap Estimator

- **Problem:** Model spend arrives as one invoice nobody can trace to a workload.
- **Who has it:** Engineering managers, FinOps, founders pricing AI features.
- **Input → output:** Usage/price CSV plus budget -> monthly bill per model, cost per request, request cap, break-even cache rate.
- **Deterministic:** All arithmetic, including cache split and budget solve.
- **Would need a model:** None; prices are user-supplied.
- **Limits:** No live prices, no retries, embeddings or tiered contracts.
- **Effort:** 1 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/03-token-spend-calculator/index.html` — Monthly spend, request cap and break-even cache rate. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 04 · SaaS Sprawl & Duplicate Subscription Analyzer

- **Problem:** The same tool gets bought twice, seats go unused, and renewals charge unnoticed.
- **Who has it:** IT, procurement, finance, founders without a SaaS owner.
- **Input → output:** Subscription CSV -> duplicates, idle seats, category overlaps, renewals, addressable spend.
- **Deterministic:** Name normalisation, duplicate grouping, date windows, savings arithmetic.
- **Would need a model:** None.
- **Limits:** Only sees what the export says; savings are pre-negotiation.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/04-saas-sprawl-analyzer/index.html` — Duplicate, idle and overlap analysis with priced savings. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 05 · Shadow AI Prompt Leak Checker

- **Problem:** A well-meaning employee pastes a key, a connection string or customer data into a model.
- **Who has it:** Engineers, analysts, security teams writing AI policy.
- **Input → output:** Any text -> risk score, findings with fixes, safe version.
- **Deterministic:** 20 rule families including entropy and Luhn; scoring and banding.
- **Would need a model:** None; judgement of strategic sensitivity is not attempted.
- **Limits:** Cannot judge strategy or meaning; zero score is not proof of safety.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/05-shadow-ai-leak-checker/index.html` — Risk score, findings and a safe version of the prompt. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 06 · JSON / CSV / SQL Schema Drift Detector

- **Problem:** A payload changes shape and consumers break a week later.
- **Who has it:** Data and platform engineers, analytics engineers, reviewers.
- **Input → output:** Two shapes in JSON Schema, records, CSV or DDL -> classified changes, breaking flags, migration checklist.
- **Deterministic:** Format detection, type inference, diff rules.
- **Would need a model:** None.
- **Limits:** Compares shapes not values; inference is only as good as the sample.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/06-schema-drift-detector/index.html` — Four input formats, breaking-change classification, migration list. **9 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 07 · AI-Generated Code Risk & Complexity Analyzer

- **Problem:** Generated code is plausible and hides eval, innerHTML, swallowed errors and pasted keys.
- **Who has it:** Engineers reviewing model-written PRs, tech leads setting a bar.
- **Input → output:** JS/TS file -> grade, hotspots, findings with line and fix.
- **Deterministic:** Comment/string stripping, brace matching, branch counting, 17 risk rules, duplicate blocks.
- **Would need a model:** None; a real parser or type checker is out of scope.
- **Limits:** Heuristic, not a parser; a clean grade means nothing fired.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/07-ai-code-risk-analyzer/index.html` — Complexity, 17 risk rules, hotspots and duplicate blocks. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 08 · Invoice & Purchase Order Discrepancy Checker

- **Problem:** Invoices bill more than was ordered and nobody has time to match line by line.
- **Who has it:** Accounts payable, procurement, finance managers, founders.
- **Input → output:** PO and invoice in CSV or JSON -> priced discrepancies, match table, verdict.
- **Deterministic:** Line matching by SKU then trigram similarity; tolerance rules; totals and tax.
- **Would need a model:** None.
- **Limits:** Only the two documents given; no PDFs, no FX, no contract terms.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/08-invoice-po-checker/index.html` — Line matching, priced discrepancies, MATCH/REVIEW/REJECT. **9 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 09 · GDPR Right-to-be-Forgotten Verification Checklist Generator

- **Problem:** An erasure request is a one-month deadline with an incomplete system list and no evidence trail.
- **Who has it:** Privacy leads, compliance, engineering leads handling erasure tickets.
- **Input → output:** Data-estate JSON -> per-system tasks, evidence requirements, deadlines, processor notices, conflicts.
- **Deterministic:** Deadline arithmetic, task generation per deletion method, retention conflict flags.
- **Would need a model:** None.
- **Limits:** Readiness aid, not legal advice; cannot discover systems.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/09-gdpr-rtbf-checklist/index.html` — Per-system erasure checklist with deadlines and evidence. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 10 · EU AI Act Compliance Readiness Scorecard

- **Problem:** Teams either assume no AI Act duties apply or assume all of them do.
- **Who has it:** Product and engineering leads, compliance, founders answering questionnaires.
- **Input → output:** Questionnaire JSON -> risk tier, obligation list with articles, readiness score, next actions.
- **Deterministic:** Tier decision tree and obligation mapping.
- **Would need a model:** None.
- **Limits:** Readiness aid, not legal advice; article references need checking against current text.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 1
- **Built:** `tools/10-eu-ai-act-scorecard/index.html` — Risk tier, obligation list with application dates split into in force and applies later, readiness score and next actions. **22 tests passing** (10 at first build; 12 added in the repair review), rendered check passing, README and daily post written. Status: VERIFIED locally.

### 11 · Contract Penalty & Hidden Fee Extractor

- **Problem:** Penalty, escalation and auto-renewal clauses are buried in contracts nobody re-reads.
- **Who has it:** Procurement, legal ops, finance, founders signing supplier contracts.
- **Input → output:** Contract text -> clause list with type, quoted sentence, risk note, and a fee schedule.
- **Deterministic:** Keyword and pattern extraction over clause structures; date and percentage parsing.
- **Would need a model:** Understanding an unusual clause needs a model; the tool flags, it does not interpret.
- **Limits:** Text only, no PDF layout; flags candidates, a person decides.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/11-contract-penalty-extractor/index.html` — Twelve clause families with quoted sentences, a fee schedule and a 0-100 risk band. **11 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 12 · Cloud Zombie Resource Estimator

- **Problem:** Idle instances, unattached volumes and idle GPUs keep billing after the project ends.
- **Who has it:** Cloud and platform engineers, FinOps.
- **Input → output:** Billing or inventory export CSV -> idle candidates with monthly cost and a shutdown order.
- **Deterministic:** Idle rules on utilisation, age and attachment columns; cost arithmetic.
- **Would need a model:** None.
- **Limits:** Depends on export columns; cannot see utilisation the export omits.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/12-cloud-zombie-estimator/index.html` — Five idle rules, priced waste, shutdown order, owner chase list and data-gap reporting. **14 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 13 · Cold Email Deliverability & Spam Trigger Checker

- **Problem:** A cold email lands in spam and the sender never learns why.
- **Who has it:** Sales and outbound teams, founders doing outreach.
- **Input → output:** Email draft -> spam-risk findings, trigger words, structure and link issues.
- **Deterministic:** Rule-based content scoring, header and link checks on the pasted text.
- **Would need a model:** None offline; live SPF/DKIM/DMARC and reputation need DNS, which is stated as out of scope.
- **Limits:** No live DNS or reputation data; content rules only.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/13-cold-email-checker/index.html` — Thirty weighted trigger phrases, shouting, link load, shorteners, opt-out and subject mechanics. **13 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 14 · Micro-SaaS Unit Economics & Churn Simulator

- **Problem:** Founders price a subscription without seeing payback, LTV or the churn cliff.
- **Who has it:** Indie founders and small SaaS operators.
- **Input → output:** Price, churn, CAC, margin inputs -> payback months, LTV, cohort table, break-even.
- **Deterministic:** Deterministic cohort and unit-economics arithmetic.
- **Would need a model:** None.
- **Limits:** Assumes constant churn and no expansion revenue unless modelled by the user.
- **Effort:** 1 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/14-unit-economics-simulator/index.html` — Payback, LTV against CAC, cohort cash table, break-even month and a 3x3 sensitivity grid. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 15 · Kubernetes YAML Security Misconfiguration Linter

- **Problem:** A manifest ships with privileged containers, latest tags and no limits.
- **Who has it:** Platform and DevOps engineers, security reviewers.
- **Input → output:** One or more YAML manifests -> findings by resource, severity and fix.
- **Deterministic:** A small YAML reader plus rule set over the parsed structure.
- **Would need a model:** None.
- **Limits:** Not a full Kubernetes schema validator; a subset of checks.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/15-k8s-yaml-linter/index.html` — A small YAML reader plus pod and container rules with field paths and fixes. **14 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 16 · SOC2 / ISO 27001 Vendor Security Questionnaire Helper

- **Problem:** Every vendor sends a different security questionnaire and each one is answered from scratch.
- **Who has it:** Security, procurement and vendor management.
- **Input → output:** Questionnaire text -> mapped answers, evidence pointers, gaps to escalate.
- **Deterministic:** Question classification against a local answer library and control mapping.
- **Would need a model:** Free-text questions outside the library need a model or a person.
- **Limits:** Library-based; unseen questions are flagged, not answered.
- **Effort:** 2 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/16-security-questionnaire-helper/index.html` — Twenty-topic local library with draft answers, evidence pointers and SOC 2 / ISO mappings. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 17 · Regex & Log Noise Filter Builder

- **Problem:** A log is 99% noise and the one line that matters is invisible.
- **Who has it:** SRE, support engineers, developers debugging incidents.
- **Input → output:** Log sample plus a keep/drop pattern -> filtered output, match counts, pattern test results.
- **Deterministic:** Regex evaluation, pattern building from selected lines, noise statistics.
- **Would need a model:** None.
- **Limits:** Regex only; no log parsing of structured formats beyond the pattern.
- **Effort:** 1 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/17-log-filter-builder/index.html` — Regex built from marked lines, false-positive count and a template noise profile. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 18 · API Key & Secrets Rotation Scheduler

- **Problem:** Nobody knows when a key was last rotated, so nobody rotates it.
- **Who has it:** Security engineers, platform owners, small IT teams.
- **Input → output:** Key inventory CSV -> rotation schedule, overdue list, owner chase list.
- **Deterministic:** Date arithmetic, policy windows, risk ranking by exposure.
- **Would need a model:** None.
- **Limits:** It schedules; it does not rotate anything or read a vault.
- **Effort:** 1 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/18-key-rotation-scheduler/index.html` — Rotation dates, overdue and due-soon status, risk order and owner chase list. **13 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 19 · RFP Vendor Comparison Matrix Tool

- **Problem:** Vendor responses arrive in different shapes and the comparison becomes a feeling.
- **Who has it:** Procurement, IT buyers, founders running a vendor selection.
- **Input → output:** Requirement list plus vendor scores -> weighted matrix, ranking, sensitivity.
- **Deterministic:** Weighted scoring and sensitivity analysis.
- **Would need a model:** None.
- **Limits:** Garbage in, garbage out: scores are the user's judgement.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/19-rfp-comparison-matrix/index.html` — Weighted ranking, must-have gate, decisive requirement and near-tie detection. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 20 · Automated SOP & Meeting Action-Item Formatter

- **Problem:** Meeting notes stay prose, so actions are lost and the SOP never gets written.
- **Who has it:** Operations, project managers, team leads.
- **Input → output:** Raw notes -> action items with owner and due date, decisions, and an SOP skeleton.
- **Deterministic:** Pattern extraction of owners, dates and imperatives; template rendering.
- **Would need a model:** Understanding an ambiguous note needs a model; unresolved items are flagged.
- **Limits:** Extraction is rule-based; ambiguous notes stay flagged for a person.
- **Effort:** 1.5 d · **Phase 1 · Highest priority**, batch 2
- **Built:** `tools/20-sop-action-formatter/index.html` — Actions with owner and resolved due date, decisions, open questions and an SOP skeleton. **13 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 21 · Agent Kill-Switch & Circuit-Breaker Policy Generator

- **Problem:** An agent in a loop spends money and nobody agreed the stop conditions.
- **Who has it:** Platform teams deploying agents, risk owners.
- **Input → output:** Agent description and limits -> a policy document with triggers, thresholds and stop actions.
- **Deterministic:** Template generation from declared limits and thresholds.
- **Would need a model:** None.
- **Limits:** Generates policy text; enforcing it needs a runtime outside this file.
- **Effort:** 1 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/21-kill-switch-policy/index.html` — Trigger, threshold and stop-action policy with a spend circuit breaker. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 22 · Prompt Injection Defense Test Suite

- **Problem:** Nobody tests whether an agent obeys injected instructions until it does.
- **Who has it:** Security and AI engineers building tool-using agents.
- **Input → output:** Injection test corpus plus a target transcript -> pass/fail per case, coverage gaps.
- **Deterministic:** Deterministic corpus and transcript scoring.
- **Would need a model:** Judging a nuanced partial compliance needs a model.
- **Limits:** Tests the corpus you run, not your whole attack surface.
- **Effort:** 2 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/22-injection-test-suite/index.html` — Attack corpus, scored runs and a defence report against a checklist. **14 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 23 · Self-hosted LLM vs API Cost Break-Even Calculator

- **Problem:** Teams argue about self-hosting with no break-even number.
- **Who has it:** Engineering managers, FinOps, platform architects.
- **Input → output:** GPU cost, throughput, utilisation and API price -> break-even volume and monthly comparison.
- **Deterministic:** Arithmetic with explicit assumptions.
- **Would need a model:** None.
- **Limits:** Assumptions are the user's; hardware prices are inputs, not live data.
- **Effort:** 1 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/23-selfhost-vs-api/index.html` — Break-even request volume, monthly cost crossover and payback. **10 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 24 · Non-Human Identity (Bot/Service Account) Inventory Tracker

- **Problem:** Service accounts outnumber people and nobody owns them.
- **Who has it:** Security and platform teams.
- **Input → output:** Identity export CSV -> inventory, owners missing, stale credentials, risk ranking.
- **Deterministic:** Parsing, ownership rules, age arithmetic.
- **Would need a model:** None.
- **Limits:** Only what the export contains.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/24-nonhuman-identity-tracker/index.html` — Inventory of bots and service accounts with owner, scope and rotation age. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 25 · Supply Chain Dependency Risk Auditor (package.json)

- **Problem:** A dependency tree hides unmaintained and vulnerable packages.
- **Who has it:** Developers and security reviewers.
- **Input → output:** package.json (and lockfile excerpt) -> dependency list with risk flags from declared rules.
- **Deterministic:** Parsing, licence and version rules, duplicate detection.
- **Would need a model:** Vulnerability matching against a live advisory feed needs a feed; offline it checks declared rules only.
- **Limits:** No live CVE feed; version and licence rules only.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/25-dependency-risk-auditor/index.html` — Declared-rule risk flags over package.json: licence, age, duplicates, unpinned. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 26 · Offboarding Access Revocation Checklist Generator

- **Problem:** A leaver keeps access because the list of systems is in someone's head.
- **Who has it:** IT, HR, security.
- **Input → output:** Role and system list -> per-system revocation tasks with evidence and deadlines.
- **Deterministic:** Task generation and deadline arithmetic.
- **Would need a model:** None.
- **Limits:** Cannot revoke anything; produces the checklist and the evidence sheet.
- **Effort:** 1 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/26-offboarding-checklist/index.html` — Per-system revocation tasks with evidence fields and deadlines. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 27 · Vector DB Sizing & Cost Estimator

- **Problem:** Teams pick a vector database size by guessing.
- **Who has it:** AI engineers, platform architects.
- **Input → output:** Document count, dimensions, precision, replicas -> memory, storage and monthly cost estimate.
- **Deterministic:** Arithmetic on vector size and overhead factors.
- **Would need a model:** None.
- **Limits:** Uses stated overhead assumptions; real index overhead varies by engine.
- **Effort:** 1 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/27-vector-db-sizing/index.html` — Vectors, memory, disk and monthly cost across four precisions. **11 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 28 · SQL Query Performance & Bloat Analyzer

- **Problem:** A slow query is blamed on the database without reading the plan.
- **Who has it:** Backend and data engineers, DBAs.
- **Input → output:** Query text and optional EXPLAIN output -> smells, index suggestions, rewrite hints.
- **Deterministic:** Pattern rules over SQL and plan text.
- **Would need a model:** None.
- **Limits:** Not a cost-based optimiser; suggestions need testing on the real schema.
- **Effort:** 2 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/28-sql-performance-analyzer/index.html` — Pattern rules over SQL and EXPLAIN text with index candidates. **12 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 29 · Legacy Data Dictionary Builder (from DDL)

- **Problem:** An old schema has no documentation and the DDL is the only truth.
- **Who has it:** Data engineers, analysts inheriting a database.
- **Input → output:** DDL -> field dictionary with types, nullability, keys, and inferred purpose notes.
- **Deterministic:** DDL parsing and table/column extraction.
- **Would need a model:** Naming a column's business meaning needs a model or a person.
- **Limits:** Structure only; purpose is a placeholder for a human to fill.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/29-legacy-data-dictionary/index.html` — DDL to a field dictionary with keys, references and inferred purpose notes. **15 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 30 · CRM Data Hygiene & Deduplication Utility

- **Problem:** The CRM holds the same company five times and nobody trusts the pipeline.
- **Who has it:** Sales ops, RevOps, founders.
- **Input → output:** Contact/company CSV -> duplicate clusters, merge suggestions, hygiene score.
- **Deterministic:** Normalisation and similarity clustering.
- **Would need a model:** None.
- **Limits:** Similarity can merge different entities; every cluster is a suggestion.
- **Effort:** 2 d · **Phase 2 · High priority, engineering and security**, batch 3
- **Built:** `tools/30-crm-dedupe/index.html` — Duplicate clusters, merge suggestions and a hygiene score from a CSV export. **15 tests passing**, rendered check passing, README and daily post written. Status: VERIFIED locally.

### 31 · Sales Commission & Split Tier Calculator

- **Problem:** Commission disputes eat a week every quarter.
- **Who has it:** Sales ops, finance, sales managers.
- **Input → output:** Deal list and plan rules -> per-rep commission, tier splits, dispute list.
- **Deterministic:** Tiered arithmetic with rounding rules made explicit.
- **Would need a model:** None.
- **Limits:** Only the rules you encode; plan exceptions need review.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 32 · Usage-Based Pricing Tier Modeler

- **Problem:** Usage pricing is set by intuition and surprises both sides at the first invoice.
- **Who has it:** Founders, product managers, finance.
- **Input → output:** Usage distribution and tier definitions -> revenue, margin and cliff analysis per customer.
- **Deterministic:** Distribution arithmetic and cliff detection.
- **Would need a model:** None.
- **Limits:** Assumes the usage distribution you supply.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 33 · B2B Accounts Receivable Aging & Follow-up Tracker

- **Problem:** Invoices age quietly and chasing starts too late.
- **Who has it:** Finance, AR clerks, founders.
- **Input → output:** Invoice CSV -> aging buckets, risk ranking, follow-up schedule and letter drafts.
- **Deterministic:** Date arithmetic, bucketing, template letters.
- **Would need a model:** None for the letters; tone variation could use a model.
- **Limits:** Does not send anything; produces the schedule and drafts.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 34 · Month-End Close Reconciliation Checklist & Variance Tool

- **Problem:** Close is a scramble with a different checklist every month.
- **Who has it:** Controllers, finance teams.
- **Input → output:** Account balances for two periods -> variance table, checklist, explanations required.
- **Deterministic:** Variance arithmetic and threshold rules.
- **Would need a model:** Explaining a variance needs a person or a model; the tool asks the question.
- **Limits:** Does not read a ledger; input is the trial balance export.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 35 · Cash Flow Sensitivity & Inflation Simulator

- **Problem:** One assumption change and the runway number is wrong.
- **Who has it:** Founders, finance, operators.
- **Input → output:** Baseline cash flow plus sensitivity ranges -> scenario table and runway under each.
- **Deterministic:** Deterministic scenario arithmetic.
- **Would need a model:** None.
- **Limits:** Model, not a forecast; assumptions are the user's.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 36 · Shipping Bill of Lading (BOL) Field Validator & Extractor

- **Problem:** A BOL with a wrong field stops a container at the port.
- **Who has it:** Freight forwarders, exporters, logistics coordinators.
- **Input → output:** BOL text -> extracted fields, missing or inconsistent values, validation notes.
- **Deterministic:** Field extraction by pattern plus consistency rules (weights, counts, ports).
- **Would need a model:** Reading a scanned or unusual BOL needs OCR and a model; text only here.
- **Limits:** Text input only; no OCR, no carrier API.
- **Effort:** 2 d · **Phase 2 · High priority, engineering and security**, batch 4

### 37 · Inventory Reorder Point & Demand Variance Calculator

- **Problem:** Stockouts and overstock both come from a reorder point nobody recalculated.
- **Who has it:** Operations, warehouse and supply chain managers.
- **Input → output:** Sales history and lead times -> reorder point, safety stock, service level per SKU.
- **Deterministic:** Statistical arithmetic with explicit service-level factor.
- **Would need a model:** None.
- **Limits:** Assumes stationary demand; seasonality must be supplied as separate periods.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 38 · Remote Tech Interview Anti-Cheat Prompt/Task Generator

- **Problem:** Interview tasks are reused and answers circulate.
- **Who has it:** Hiring managers, engineering interviewers.
- **Input → output:** Role, level and stack -> a fresh task set with variants and scoring rubric.
- **Deterministic:** Template composition from a local bank with deterministic variants.
- **Would need a model:** Genuinely novel task design benefits from a model; this assembles from a bank.
- **Limits:** Bank-based, not generated from scratch; states that.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 39 · AI-Resume Fluff & Keyword-Stuffing Detector

- **Problem:** Resumes are optimised for filters and say nothing.
- **Who has it:** Recruiters, hiring managers.
- **Input → output:** Resume text -> fluff phrases, keyword density, unsupported claims list.
- **Deterministic:** Phrase lists, density measures, claim-without-evidence patterns.
- **Would need a model:** Judging real competence needs a model or a person; not claimed.
- **Limits:** Measures wording, not ability; a plain resume can score badly.
- **Effort:** 1 d · **Phase 2 · High priority, engineering and security**, batch 4

### 40 · Employee Handbook Policy Update Diff Checker

- **Problem:** A policy changes and nobody knows which paragraph moved.
- **Who has it:** HR, legal ops, operations.
- **Input → output:** Two handbook versions -> changed sections, added and removed clauses, summary.
- **Deterministic:** Text diff at paragraph level with normalisation.
- **Would need a model:** Interpreting legal effect needs a person.
- **Limits:** Text diff only; formatting changes are reported as changes.
- **Effort:** 1.5 d · **Phase 2 · High priority, engineering and security**, batch 4

### 41 · Technical Debt Quantifier & Refactoring ROI Calculator

- **Problem:** Debt is argued about with adjectives, not numbers.
- **Who has it:** Engineering managers, tech leads.
- **Input → output:** Debt item list with effort and impact -> interest estimate, ROI ranking, payback.
- **Deterministic:** Deterministic scoring and payback arithmetic.
- **Would need a model:** None.
- **Limits:** Scores are the team's judgement entered as numbers.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 42 · Flaky Test Log Pattern Analyzer

- **Problem:** A flaky suite trains everyone to ignore red.
- **Who has it:** QA and platform engineers.
- **Input → output:** Test log history -> failing tests ranked by flakiness, timing patterns, suspect causes.
- **Deterministic:** Pattern grouping and frequency statistics.
- **Would need a model:** Root-causing a flake needs the code; not attempted.
- **Limits:** Correlates logs; does not read the test code.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 43 · Developer Onboarding 30-60-90 Day Planner Generator

- **Problem:** Onboarding is improvised and the first month is wasted.
- **Who has it:** Engineering managers, team leads.
- **Input → output:** Role, stack and team size -> a 30-60-90 plan with milestones and check-ins.
- **Deterministic:** Template composition with role-specific tracks.
- **Would need a model:** None.
- **Limits:** Generic plan; local specifics must be edited in.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 44 · Framework Migration Effort Estimator

- **Problem:** A migration estimate is a guess with a date attached.
- **Who has it:** Tech leads, architects, product managers.
- **Input → output:** Source and target framework plus inventory counts -> effort range, risk factors, phased plan.
- **Deterministic:** Rule-based effort factors and range arithmetic.
- **Would need a model:** None.
- **Limits:** Factors are heuristics from declared inventory, not a code scan.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 45 · Changelog & Stale Documentation Drift Alert Tool

- **Problem:** Docs describe a version that shipped a year ago.
- **Who has it:** Developer relations, tech writers, maintainers.
- **Input → output:** Changelog and doc pages -> stale pages by version and date, update queue.
- **Deterministic:** Date and version comparison rules.
- **Would need a model:** Judging whether prose is still accurate needs a model or a person.
- **Limits:** Detects age and version drift, not factual drift.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 46 · Production Bug Repro-Step Standardizer

- **Problem:** Bug reports arrive as a paragraph and a screenshot.
- **Who has it:** Support, QA, engineers on call.
- **Input → output:** Free-text bug report -> a structured repro template with missing fields flagged.
- **Deterministic:** Field extraction and template completion.
- **Would need a model:** None.
- **Limits:** Structures what is there; does not reproduce the bug.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 47 · Microservices Latency Budget Allocator

- **Problem:** Nobody agrees which service may spend the milliseconds.
- **Who has it:** Platform architects, SRE.
- **Input → output:** Service list with current p95 and a target -> per-service budget, over-budget list.
- **Deterministic:** Arithmetic allocation and variance reporting.
- **Would need a model:** None.
- **Limits:** Uses declared percentiles; no tracing data.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 48 · Cloud Egress Fee Migration Calculator (AWS vs GCP vs Azure)

- **Problem:** Egress makes a cloud migration more expensive than the business case said.
- **Who has it:** Cloud architects, FinOps.
- **Input → output:** Traffic volumes and a provider price sheet you paste -> monthly egress comparison.
- **Deterministic:** Arithmetic on supplied rates and volumes.
- **Would need a model:** None; current rates are not fetched.
- **Limits:** Price sheets are user-supplied and go stale; states the date used.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 49 · Zero-Trust Network Policy Starter Generator

- **Problem:** Zero-trust stays a slide because the first policy is hard to write.
- **Who has it:** Security and network engineers.
- **Input → output:** Service inventory and flows -> starter policy rules with deny-by-default and exceptions.
- **Deterministic:** Template generation from declared flows.
- **Would need a model:** None.
- **Limits:** A starting point; must be reviewed before deployment.
- **Effort:** 2 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 50 · Deepfake Phishing Awareness Scenario Simulator

- **Problem:** Staff have never seen a convincing synthetic request.
- **Who has it:** Security awareness and training teams.
- **Input → output:** Scenario parameters -> a set of awareness scenarios with red flags and a scoring sheet.
- **Deterministic:** Template composition and red-flag mapping.
- **Would need a model:** Generating the media itself needs a model and is out of scope.
- **Limits:** Text scenarios only; no media generation.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 5

### 51 · SOC Alert Triage & False-Positive Scorer

- **Problem:** Analysts re-triage the same noisy alerts every week.
- **Who has it:** SOC analysts, security engineers.
- **Input → output:** Alert export -> clusters, false-positive likelihood from history, triage queue.
- **Deterministic:** Frequency and history-based scoring.
- **Would need a model:** None.
- **Limits:** Needs historical labels in the export to be useful.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 52 · Shadow API Endpoint Discovery Parser (OpenAPI/Swagger)

- **Problem:** APIs exist that nobody documented or owns.
- **Who has it:** API platform teams, security.
- **Input → output:** OpenAPI/Swagger JSON -> endpoint inventory, undocumented or deprecated routes, owner gaps.
- **Deterministic:** Spec parsing and inventory comparison.
- **Would need a model:** None.
- **Limits:** Only the specs you supply; no traffic discovery.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 53 · Competitor Pricing & Feature Change Diff Tracker

- **Problem:** Competitor pages change silently and the sales team finds out from a prospect.
- **Who has it:** Product marketing, founders, sales enablement.
- **Input → output:** Two saved snapshots of a pricing page -> changes in price, plan and feature wording.
- **Deterministic:** Diff of normalised text and extracted numbers.
- **Would need a model:** None offline; capturing the snapshot needs the browser and is out of scope.
- **Limits:** No fetching: you supply both snapshots.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 54 · Buying Intent Signal Organizer

- **Problem:** Intent data arrives from three vendors and is never combined.
- **Who has it:** Demand generation, sales ops.
- **Input → output:** Intent export CSV -> accounts ranked by combined signal with a source breakdown.
- **Deterministic:** Normalisation and weighted scoring.
- **Would need a model:** None.
- **Limits:** Only the exports you give it; no vendor integration.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 55 · Customer Support Ticket-to-FAQ Converter

- **Problem:** The same question is answered weekly and never becomes documentation.
- **Who has it:** Support leads, knowledge managers.
- **Input → output:** Ticket export -> clustered questions, draft FAQ entries, frequency ranking.
- **Deterministic:** Clustering by similarity and template drafting.
- **Would need a model:** Polishing the prose needs a model; drafts are deliberately plain.
- **Limits:** Drafts need review; clustering is similarity-based.
- **Effort:** 2 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 56 · SLA Breach Risk & Response-Time Calculator

- **Problem:** An SLA is breached before anyone notices the clock.
- **Who has it:** Support managers, service delivery.
- **Input → output:** Ticket list with timestamps and SLA terms -> breach risk per ticket, remaining time, ranking.
- **Deterministic:** Time arithmetic against working calendars.
- **Would need a model:** None.
- **Limits:** Uses the calendar and terms you supply.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 57 · Renewal & Contract Expiration Calendar Visualizer

- **Problem:** Contracts expire quietly and the renewal window closes.
- **Who has it:** Procurement, vendor management, finance.
- **Input → output:** Contract list with dates -> a calendar view, notice-window alerts, owner list.
- **Deterministic:** Date arithmetic and calendar rendering.
- **Would need a model:** None.
- **Limits:** Dates must be entered; no contract reading.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 58 · RMA (Return Merchandise Authorization) Workflow Calculator

- **Problem:** Returns cost more than they should because the fee rules are unclear.
- **Who has it:** E-commerce ops, customer service.
- **Input → output:** Return cases and policy rules -> restocking fee, shipping cost, refund amount, exceptions.
- **Deterministic:** Rule arithmetic with explicit policy.
- **Would need a model:** None.
- **Limits:** Only the policy you encode.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 59 · Insurance Claim Document Completeness Checker

- **Problem:** A claim is rejected for a missing page.
- **Who has it:** Claims handlers, brokers, small businesses.
- **Input → output:** Claim document checklist and what was supplied -> missing items, completeness score.
- **Deterministic:** Checklist comparison and scoring.
- **Would need a model:** Reading the documents themselves needs OCR and a model.
- **Limits:** Checks presence, not content.
- **Effort:** 1 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 60 · Global VAT / Sales Tax Threshold Reference Tool

- **Problem:** A company crosses a VAT threshold without noticing.
- **Who has it:** Finance, e-commerce operators, founders selling cross-border.
- **Input → output:** Revenue by country and a dated reference table -> threshold proximity, registration flags.
- **Deterministic:** Arithmetic against a bundled snapshot with a visible date.
- **Would need a model:** None.
- **Limits:** The table is a snapshot and goes stale; the date is shown.
- **Effort:** 1.5 d · **Phase 3 · Medium-high, DevEx and operations**, batch 6

### 61 · Remote Team Cross-Border Timezone Overlap Planner

- **Problem:** Meetings are scheduled at 22:00 for someone and nobody checks.
- **Who has it:** Remote team leads, project managers.
- **Input → output:** Team time zones and working hours -> overlap windows, best meeting slots.
- **Deterministic:** Time-zone arithmetic with declared hours.
- **Would need a model:** None.
- **Limits:** Uses declared hours; DST edge cases are shown explicitly.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 62 · Employee Burnout Early-Warning Survey Analyzer

- **Problem:** Survey results sit in a spreadsheet until someone resigns.
- **Who has it:** HR, people ops, team leads.
- **Input → output:** Anonymous survey CSV -> trend indicators, risk groups, suggested actions.
- **Deterministic:** Aggregation and threshold rules with small-cell suppression.
- **Would need a model:** None.
- **Limits:** Aggregates self-reports; not a clinical instrument.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 63 · Shift Scheduling & Labor Cost Optimizer

- **Problem:** Shifts are built by hand and cost more than the demand needs.
- **Who has it:** Operations managers, retail and warehouse leads.
- **Input → output:** Demand per hour and staff rules -> a suggested schedule and cost comparison.
- **Deterministic:** Greedy scheduling and cost arithmetic.
- **Would need a model:** None.
- **Limits:** Heuristic schedule, not an optimal solver; rules must be encoded.
- **Effort:** 2.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 64 · Institutional Knowledge Transfer Checklist

- **Problem:** The one person who knows the system leaves.
- **Who has it:** Managers, operations leads.
- **Input → output:** Role and system list -> a knowledge transfer plan with artefacts and interviews.
- **Deterministic:** Template generation with coverage checks.
- **Would need a model:** None.
- **Limits:** A plan, not the knowledge itself.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 65 · Recruitment Funnel Conversion & Cost-per-Hire Calculator

- **Problem:** Cost per hire is unknown and the funnel leak is invisible.
- **Who has it:** Recruiters, HR, hiring managers.
- **Input → output:** Funnel stage counts and costs -> conversion per stage, cost per hire, worst leak.
- **Deterministic:** Arithmetic and funnel analysis.
- **Would need a model:** None.
- **Limits:** Only the data you enter.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 66 · Services Project Quoting & Scope-Creep Estimator

- **Problem:** Quotes are optimistic and scope creep is discovered at the invoice.
- **Who has it:** Agencies, consultants, freelancers.
- **Input → output:** Role rates, estimates and a change log -> quote, margin, creep cost.
- **Deterministic:** Arithmetic with explicit assumptions.
- **Would need a model:** None.
- **Limits:** A model of the deal, not a guarantee.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 67 · Multi-Currency FX Margin Impact Calculator

- **Problem:** FX moves and the margin disappears between quote and payment.
- **Who has it:** Finance, exporters, agencies billing abroad.
- **Input → output:** Amounts, currencies and rates -> margin impact, sensitivity table, break-even rate.
- **Deterministic:** Arithmetic with user-supplied rates.
- **Would need a model:** None; no live rates.
- **Limits:** Rates are inputs, not live data.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 68 · Corporate Travel Expense Policy Validator

- **Problem:** Expense reports are checked by eye against a policy nobody remembers.
- **Who has it:** Finance, operations, travellers.
- **Input → output:** Expense CSV and policy rules -> violations, amounts, policy references.
- **Deterministic:** Rule evaluation and arithmetic.
- **Would need a model:** None.
- **Limits:** Only the rules you encode; receipts are not read.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 69 · Supplier Tier-2/3 Delay Risk Scorecard

- **Problem:** A tier-3 supplier stops and the tier-1 contract says nothing.
- **Who has it:** Supply chain and procurement teams.
- **Input → output:** Supplier list with lead time, concentration, geography and audit data -> risk score and ranking.
- **Deterministic:** Weighted scoring on declared factors.
- **Would need a model:** None offline; shipment telemetry needs a feed.
- **Limits:** Scoring only; no live logistics data.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 70 · Last-Mile Delivery Route Cost Estimator

- **Problem:** Delivery cost per drop is unknown until the invoice.
- **Who has it:** Operations, e-commerce logistics.
- **Input → output:** Stops, distances, time windows -> route cost estimate and per-drop economics.
- **Deterministic:** Distance and cost arithmetic on supplied data.
- **Would need a model:** None; routing optimisation needs a solver.
- **Limits:** Estimate, not an optimiser; no map service.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 7

### 71 · Predictive Maintenance Schedule Builder

- **Problem:** Maintenance is reactive because the schedule lives in a technician's head.
- **Who has it:** Maintenance and facilities managers.
- **Input → output:** Asset list with hours, intervals and downtime cost -> schedule and cost of deferral.
- **Deterministic:** Interval arithmetic and ranking.
- **Would need a model:** Actual failure prediction needs sensor data and a model; not claimed.
- **Limits:** Interval-based planning, not prediction.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 72 · Commercial Lease Escalation & Clause Analyzer

- **Problem:** Escalation clauses compound and nobody models the total.
- **Who has it:** Facilities, finance, small landlords.
- **Input → output:** Lease terms -> total cost over term, escalation steps, unusual clauses flagged.
- **Deterministic:** Arithmetic and clause pattern flags.
- **Would need a model:** Interpreting legal effect needs a person.
- **Limits:** Not legal advice; text and terms only.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 73 · ESG Carbon Footprint Quick Estimator

- **Problem:** A customer asks for a carbon number and nobody has one.
- **Who has it:** Operations, sustainability leads, exporters.
- **Input → output:** Activity data and emission factors you supply -> scope 1/2/3 estimate with sources.
- **Deterministic:** Arithmetic against a bundled factor table with dates.
- **Would need a model:** None.
- **Limits:** Estimate with stated factors; not an audited inventory.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 74 · Incoming Quality Control (AQL) Sampling Calculator

- **Problem:** Sampling plans are copied from an old sheet and applied to the wrong lot size.
- **Who has it:** Quality managers, warehouse and manufacturing.
- **Input → output:** Lot size, inspection level, AQL -> sample size, accept/reject numbers, plan table.
- **Deterministic:** Standard AQL arithmetic.
- **Would need a model:** None.
- **Limits:** Uses published tables; not a substitute for the standard itself.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 75 · IT Hardware & Hybrid Asset Inventory Tracker

- **Problem:** Assets are bought, moved and lost without a record.
- **Who has it:** IT operations, finance.
- **Input → output:** Asset CSV -> inventory, warranty and age alerts, assignment gaps, refresh plan.
- **Deterministic:** Parsing, date arithmetic, gap detection.
- **Would need a model:** None.
- **Limits:** Only what the export holds.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 76 · Marketing Attribution Model Comparator

- **Problem:** Three attribution models give three answers and nobody knows which to trust.
- **Who has it:** Marketing leads, growth analysts.
- **Input → output:** Touchpoint CSV -> results under first, last, linear and position-based models side by side.
- **Deterministic:** Deterministic attribution arithmetic.
- **Would need a model:** None.
- **Limits:** Models are conventions, not truth; the comparison is the product.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 77 · Lead Scoring Weight Optimizer

- **Problem:** Lead scores are set once and never revisited.
- **Who has it:** Sales ops, demand generation.
- **Input → output:** Closed-won/lost history with attributes -> suggested weights and lift per attribute.
- **Deterministic:** Simple statistical lift and logistic-style weighting.
- **Would need a model:** None.
- **Limits:** Correlation, not causation; small samples are flagged.
- **Effort:** 2 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 78 · Sales Deck Personalization Prompt Builder

- **Problem:** Personalisation is either fake or takes an hour per account.
- **Who has it:** Account executives, sales enablement.
- **Input → output:** Account facts -> a structured personalisation brief and prompt.
- **Deterministic:** Template composition from supplied facts.
- **Would need a model:** Writing the final prose needs a model; the brief is the deliverable.
- **Limits:** Assembles facts; invents nothing.
- **Effort:** 1 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 79 · Social Media Customer Complaint Sentiment Tagger

- **Problem:** Complaints are found days late and triaged by mood.
- **Who has it:** Social and support teams.
- **Input → output:** Comment export -> sentiment and urgency tags from a lexicon, plus escalation list.
- **Deterministic:** Lexicon and rule scoring, negation handling.
- **Would need a model:** A trained sentiment model would do better; not claimed.
- **Limits:** Lexicon-based; sarcasm is missed and stated.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 80 · Slack / Email Thread Action-Item Extractor

- **Problem:** Actions agreed in a thread are never tracked.
- **Who has it:** Project managers, team leads.
- **Input → output:** Thread text -> action items with owner and due date, decisions, open questions.
- **Deterministic:** Pattern extraction and template output.
- **Would need a model:** Ambiguous threads need a model; uncertain items are flagged.
- **Limits:** Extraction only; no integration with Slack or mail.
- **Effort:** 1.5 d · **Phase 4 · Medium, HR, finance and logistics**, batch 8

### 81 · CI/CD Pipeline Bottleneck Time Visualizer

- **Problem:** A pipeline takes 40 minutes and nobody knows which stage.
- **Who has it:** Platform and DevOps engineers.
- **Input → output:** Pipeline stage timings -> a chart, the critical stage, and the queue time share.
- **Deterministic:** Arithmetic and simple SVG rendering.
- **Would need a model:** None.
- **Limits:** Uses exported timings; no CI integration.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 82 · Multi-Team Internal Tool Reuse Directory Template

- **Problem:** Three teams build the same internal tool.
- **Who has it:** Platform teams, engineering managers.
- **Input → output:** Tool entries -> a searchable directory page with owners, status and reuse notes.
- **Deterministic:** Static data rendering and filtering.
- **Would need a model:** None.
- **Limits:** A directory, not a discovery engine.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 83 · Engineering Productivity Metric Balanced Scorecard

- **Problem:** One metric (commits, story points) drives the wrong behaviour.
- **Who has it:** Engineering leaders.
- **Input → output:** Metric inputs -> a balanced scorecard with definitions and gaming warnings.
- **Deterministic:** Arithmetic and template rendering.
- **Would need a model:** None.
- **Limits:** Definitions are the hard part; the tool makes them explicit.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 84 · Tool-Calling Hallucination Schema Validator

- **Problem:** A model calls a tool with the wrong arguments and the agent fails late.
- **Who has it:** AI engineers building tool-using agents.
- **Input → output:** Tool schema and a call payload -> schema validation result and corrected example.
- **Deterministic:** JSON Schema validation written locally.
- **Would need a model:** None.
- **Limits:** Validates shape, not intent.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 85 · Multimodal Injection Input Sanitizer Checklist

- **Problem:** Images and documents carry instructions the text filter never sees.
- **Who has it:** Security and AI engineers.
- **Input → output:** Input inventory -> a per-modality checklist with controls and evidence.
- **Deterministic:** Checklist generation from declared inputs.
- **Would need a model:** Analysing the media itself needs models; out of scope.
- **Limits:** A checklist, not a scanner.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 86 · Dark Web Breach Exposure Checklist & Response Playbook

- **Problem:** A breach notice arrives and the first hour is improvised.
- **Who has it:** Security teams, small businesses.
- **Input → output:** Exposure type -> a response playbook with owners, steps and notification duties.
- **Deterministic:** Template generation and deadline arithmetic.
- **Would need a model:** None offline; breach data needs a feed, stated as out of scope.
- **Limits:** No breach data; the playbook only.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 87 · Continuous Pentest Readiness Checklist Generator

- **Problem:** A pentest is booked and the team scrambles for scope and evidence.
- **Who has it:** Security engineers, CTOs of small teams.
- **Input → output:** Environment description -> scope sheet, evidence checklist, readiness score.
- **Deterministic:** Checklist generation and scoring.
- **Would need a model:** None.
- **Limits:** Preparation only; it does not test anything.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 88 · Metric Drift Glossary Builder

- **Problem:** Two teams define active user differently and the board deck contradicts itself.
- **Who has it:** Data and analytics teams.
- **Input → output:** Metric definitions -> a glossary with formula, owner, source and conflicts flagged.
- **Deterministic:** Structured comparison of definitions.
- **Would need a model:** None.
- **Limits:** Detects definition conflicts, not data drift.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 89 · Agent Evaluation & Regression Test Case Formatter

- **Problem:** Agent tests are ad-hoc prompts with no expected result.
- **Who has it:** AI engineers, QA.
- **Input → output:** Case list -> a formatted evaluation suite with inputs, expected properties and pass rules.
- **Deterministic:** Template formatting and validation of case completeness.
- **Would need a model:** None.
- **Limits:** Formats cases; running them needs a harness.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 90 · Automated Email Deliverability DNS Record Checker Guide

- **Problem:** SPF, DKIM and DMARC are misconfigured and mail silently fails.
- **Who has it:** Marketing ops, IT, founders.
- **Input → output:** Pasted DNS records -> parsed records, configuration findings, a fix guide.
- **Deterministic:** Record parsing and rule checks.
- **Would need a model:** None offline; the live DNS query needs a resolver, stated as out of scope.
- **Limits:** Parses what you paste; no live lookup.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 9

### 91 · Support Escalation Context Handoff Template Builder

- **Problem:** Escalations arrive as a link and no context.
- **Who has it:** Support leads, on-call engineers.
- **Input → output:** Ticket facts -> a handoff brief with reproduction, impact, what was tried.
- **Deterministic:** Template completion and missing-field flags.
- **Would need a model:** None.
- **Limits:** Structures the handoff; does not read the ticket system.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 92 · Multilingual Support Staffing Load Calculator

- **Problem:** Languages are staffed by whoever happens to speak one.
- **Who has it:** Support operations, workforce planning.
- **Input → output:** Ticket volume by language, handling time, coverage hours -> required staff per language.
- **Deterministic:** Erlang-style arithmetic with declared assumptions.
- **Would need a model:** None.
- **Limits:** Volume-driven model; assumes steady arrival.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 93 · Remote Onboarding Cultural Integration Tracker

- **Problem:** Remote hires are onboarded technically and forgotten socially.
- **Who has it:** People ops, remote team leads.
- **Input → output:** New-hire checklist -> a 90-day integration plan with social milestones and check-ins.
- **Deterministic:** Template generation with milestone dates.
- **Would need a model:** None.
- **Limits:** A plan, not a measurement of a person.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 94 · Algorithmic Hiring Bias Audit Worksheet

- **Problem:** A hiring tool is audited with no method.
- **Who has it:** HR, compliance, hiring managers.
- **Input → output:** Hiring funnel counts by group -> adverse-impact ratios, sample-size warnings, worksheet.
- **Deterministic:** Standard four-fifths arithmetic with small-sample flags.
- **Would need a model:** None.
- **Limits:** Arithmetic on supplied counts; not a legal finding.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 95 · Performance Review Bias-Free Phrasing Checker

- **Problem:** Reviews carry gendered and personality-based phrasing that skews outcomes.
- **Who has it:** Managers, HR.
- **Input → output:** Review text -> flagged phrases with alternatives and a coverage summary.
- **Deterministic:** Phrase list and rule matching.
- **Would need a model:** Judging fairness overall needs a model or a person.
- **Limits:** Phrase-based; a clean result is not a fair review.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 96 · Procurement 3-Way Match Helper (PO / Receipt / Invoice)

- **Problem:** Goods receipt is the missing leg of three-way matching.
- **Who has it:** Procurement, accounts payable.
- **Input → output:** PO, receipt and invoice -> matched lines, quantity and price differences, hold list.
- **Deterministic:** Three-way line matching and tolerance rules.
- **Would need a model:** None.
- **Limits:** Only the three documents supplied.
- **Effort:** 2 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 97 · Reverse Logistics & Restocking Fee Calculator

- **Problem:** Returns cost more than the margin on the sale.
- **Who has it:** E-commerce operations, finance.
- **Input → output:** Return cases and policy -> restocking fee, shipping, net refund, margin impact.
- **Deterministic:** Rule arithmetic with explicit policy.
- **Would need a model:** None.
- **Limits:** Only the policy you encode.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 98 · Warehouse Receiving Coordination Checklist

- **Problem:** Receiving is where inventory records and reality diverge.
- **Who has it:** Warehouse managers, operations.
- **Input → output:** Shipment list -> a receiving checklist per shipment with discrepancy fields.
- **Deterministic:** Template generation and checklist arithmetic.
- **Would need a model:** None.
- **Limits:** A checklist; no scanning or WMS integration.
- **Effort:** 1 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 99 · Contractor Tax & Compliance Documentation Tracker

- **Problem:** Contractor paperwork is collected once and never renewed.
- **Who has it:** Finance, operations, HR.
- **Input → output:** Contractor list with document dates -> expiry calendar, missing documents, risk list.
- **Deterministic:** Date arithmetic and completeness checks.
- **Would need a model:** None.
- **Limits:** Not tax advice; tracks documents, not correctness.
- **Effort:** 1.5 d · **Phase 5 · Specialized and bundle additions**, batch 10

### 100 · Enterprise AI Governance Policy Template Generator

- **Problem:** An AI policy is requested and nobody knows what to put in it.
- **Who has it:** Executives, compliance, security leads.
- **Input → output:** Organisation profile and AI use list -> a policy draft with sections, roles and review cadence.
- **Deterministic:** Template composition from a local library.
- **Would need a model:** None.
- **Limits:** A draft to be reviewed by legal, not an adopted policy.
- **Effort:** 2 d · **Phase 5 · Specialized and bundle additions**, batch 10

## 9. Batch map

| Batch | Tools | Phase | State |
|---|---|---|---|
| 1 | 01-10 | Phase 1 · Highest priority | built, tested, verified locally |
| 2 | 11-20 | Phase 1 · Highest priority | planned |
| 3 | 21-30 | Phase 2 · High priority, engineering and security | planned |
| 4 | 31-40 | Phase 2 · High priority, engineering and security | planned |
| 5 | 41-50 | Phase 3 · Medium-high, DevEx and operations | planned |
| 6 | 51-60 | Phase 3 · Medium-high, DevEx and operations | planned |
| 7 | 61-70 | Phase 4 · Medium, HR, finance and logistics | planned |
| 8 | 71-80 | Phase 4 · Medium, HR, finance and logistics | planned |
| 9 | 81-90 | Phase 5 · Specialized and bundle additions | planned |
| 10 | 91-100 | Phase 5 · Specialized and bundle additions | planned |

## 10. Rules that do not bend

- Free sources only: no paid API, no paid hosting, no paid model, no paid scanner.
- No model weights or large models are downloaded or run as part of this programme.
- No mass repository creation, no rapid-fire API calls, no automated posting. One monorepo, one CI job, human-paced publishing.
- No tool is described as working until it has been run and its output inspected.
- Nothing is published to Gumroad or LinkedIn without the owner's explicit go-ahead.
