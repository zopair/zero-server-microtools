# Final report — Zero-Server Micro-Tools commercial launch

Prepared 18 December 2026. **Public, redacted version.** It records the engineering work, the verification and the status. Commercial analysis, pricing, licence texts and every account-specific detail are held in the private repository `zopair/work-command-ledger`, branch `review/2026-12-18`, and are deliberately absent here.

**Headline:** the Release Candidate is built and its delivery files are verified. **Nothing was published and no store product exists**, because the buyer licence in the repository denies a paying buyer the right to use what they buy. That is a rights-holder decision and it is still open.

## A. Repository

| Item | Value |
|---|---|
| Repository | https://github.com/zopair/zero-server-microtools (public) |
| `main` SHA | `0e32bf6400494a671d22c8732d2d203fb250a63b` — 10 tools |
| Candidate source SHA | `9df3d74f8def33dd2658c580f404e3235272da73` on `consolidate/tools-01-30` — 30 tools |
| Branches | 6: `main`, `batch/01-phase1-tools-01-10`, `batch/02-phase1-tools-11-20`, `consolidate/tools-01-30`, `notice/attribution-2026-12-17`, `review/batch-1-repair-2026-12-17` |
| Releases / tags | none |
| CI | 14 runs; candidate head green; 2 historical failures, both fixed |

- **PR #2** — https://github.com/zopair/zero-server-microtools/pull/2 — open, not merged. CI: https://github.com/zopair/zero-server-microtools/actions/runs/50238286691 — success.
- **PR #3** — https://github.com/zopair/zero-server-microtools/pull/3 — open, not merged, one word in `NOTICE`. CI: https://github.com/zopair/zero-server-microtools/actions/runs/50119050210 — success.
- Historical failures, both superseded: https://github.com/zopair/zero-server-microtools/actions/runs/50237833190 and https://github.com/zopair/zero-server-microtools/actions/runs/50237704079. `main` push: https://github.com/zopair/zero-server-microtools/actions/runs/50097048349

**Files changed in the repository: none by this work.** No commit, branch, PR, issue or comment was created on GitHub in the repository itself, and no repository file was edited. `main` and both pull requests are untouched.

**The 30 tools exist; the other 70 do not claim to.** `tools/` holds exactly 30 directories, each with `index.html`, `README.md`, `POST.md` and `tests/core.test.mjs`. `README.md` lists 30 as built and 31–100 as planned, each pointing at its section in `PLAN.md`.

## B. Quality

Run on `9df3d74`:

| Check | Result |
|---|---|
| `node --test tools/*/tests/*.test.mjs` | **373 tests, 373 pass, 0 fail** |
| `scripts/verify.mjs` | **30 tools checked, 0 problems** |
| `scripts/render-check.mjs` (headless Chrome 159) | **30 of 30 rendered and passed** at `#selftest` |
| Merge-conflict markers | none |

Static verification forbids any external URL, `fetch`, XHR, WebSocket, EventSource, `sendBeacon`, Worker, dynamic import, iframe, `<script src>`, `<link>` and `@import`, and enforces a 200 KB budget, matching `CORE.meta.id`, the required README sections and the copyright line.

Boundary and adversarial coverage is in the suites, not only the happy path: FIPS 180-4 and RFC 4231 vectors, an edited payload, a deleted entry, a reordered pair, a wrong signing key and a head-hash mismatch in tool 01; a cross-country phone collision and a shared switchboard in tool 30; container-versus-pod `runAsNonRoot` precedence and duplicate YAML keys in tool 15; a false-positive-word regression in tool 22.

No test was added, because the defects found are in packaging and documentation, not in tool logic.

## C. Licensing

**The conflict.** `LICENSE`, which ships inside every package as `LICENSE.txt`, says publication grants no licence and that use needs a written licence. `LICENSING.md` advertises an individual-use download with no agreement needed, and then says a written agreement governs every licence. Each tool's `README.md` repeats the no-use line and ships inside the product. A buyer paying for a tool would receive files that deny them the right to open it.

**State:** nothing applied, nothing rebuilt, no product created. The proposed replacement texts — the buyer licence, `LICENSING.md`, the `NOTICE` block, the 30 README paragraphs and the bundle statements — are in the private repository, branch `review/2026-12-18`, folder `licence/`, awaiting approval.

No external component is claimed as owned. `NOTICE` records no runtime dependencies, no third-party libraries, no CDN assets, no telemetry, and that the SHA-256/HMAC code in tool 01 is an original implementation checked against published vectors.

## D. Store

A read-only inspection of the store account was performed. **No account detail of any kind is published here** — no address, no balance, no payout information, no verification state, no operational data. It is in the private report.

What can be said publicly: the store was not modified. **No product was created, no draft was created, and nothing was published** for this project. Existing products were left exactly as they were. No publish key or API key was created or used.

## E. Sales readiness

| Test | Result |
|---|---|
| Sales page | **NOT EXECUTED** — no page exists; the licence line on it is the unsettled text |
| Purchase test | **NOT EXECUTED** — nothing is published, and a real purchase was ruled out |
| Delivery test on the store | **NOT EXECUTED** — no product to deliver |
| Delivery test, locally | **PASSED** — 31/31 packages: zip integrity, extraction, five required files, no development files, version and SHA match, and an offline run of every extracted tool with DNS resolving nothing |
| Product run test | **PASSED** — every extracted tool ran its built-in example; the bundle index lists all 30 |
| Screenshots of the real interface | **PRODUCED** — 60 captures plus 10 thumbnails, inspected visually |

## F. Status per product

`READY` = every gate this work can close is closed. `PUBLISHED` = live. `BLOCKED` = waiting on a decision. `NOT EXECUTED` = not attempted.

| Product | Status | Reason |
|---|---|---|
| 01 Audit Trail Verifier | BLOCKED | Licence; overlaps an existing product in the store; excluded from standalone sale by the owner |
| 02 Offline PII Redactor | READY | Package verified; licence blocks sale |
| 03 Token Spend Calculator | BLOCKED | Licence; thin as a standalone |
| 04 SaaS Sprawl Analyzer | READY | Package verified; licence blocks sale |
| 05 Shadow AI Leak Checker | BLOCKED | Licence; result wording must be settled first |
| 06 Schema Drift Detector | READY | Package verified; licence blocks sale |
| 07 AI Code Risk Analyzer | BLOCKED | Licence; grade wording must be settled first |
| 08 Invoice & PO Checker | READY | Package verified; licence blocks sale |
| 09 GDPR RTBF Checklist | BLOCKED | Licence; legal-adjacency wording |
| 10 EU AI Act Scorecard | BLOCKED | Licence; legal-adjacency wording |
| 11 Contract Penalty Extractor | BLOCKED | Licence; keyword matching only, no PDF parsing |
| 12 Cloud Zombie Estimator | READY | Package verified; licence blocks sale |
| 13 Cold Email Checker | BLOCKED | Licence; content-only checker |
| 14 Unit Economics Simulator | BLOCKED | Licence; calculator-level value |
| 15 K8s YAML Linter | READY | Package verified; licence blocks sale |
| 16 Security Questionnaire Helper | BLOCKED | Licence; "not a certification" must lead |
| 17 Log Filter Builder | BLOCKED | Licence; narrower audience |
| 18 Key Rotation Scheduler | BLOCKED | Licence; narrower audience |
| 19 RFP Comparison Matrix | BLOCKED | Licence; calculator-level value |
| 20 SOP Action Formatter | READY | Package verified; licence blocks sale |
| 21 Kill-Switch Policy | BLOCKED | Licence; generates documents, enforces nothing |
| 22 Injection Test Suite | BLOCKED | Licence; ten fixed cases, must not be sold as an evaluation |
| 23 Self-host vs API | BLOCKED | Licence; calculator-level value |
| 24 Non-Human Identity Tracker | BLOCKED | Licence; narrower audience |
| 25 Dependency Risk Auditor | BLOCKED | Licence; bundle candidate |
| 26 Offboarding Checklist | READY | Package verified; licence blocks sale |
| 27 Vector DB Sizing | READY | Package verified; licence blocks sale |
| 28 SQL Performance Analyzer | BLOCKED | Licence; bundle candidate |
| 29 Legacy Data Dictionary | BLOCKED | Licence; bundle candidate |
| 30 CRM Dedupe | READY | Package verified; licence blocks sale |
| Bundle proposals (5) | BLOCKED | Licence, and no bundle price is approved |
| Store drafts | NOT EXECUTED | The product licence line is the unsettled text |
| Purchase and delivery test | NOT EXECUTED | Nothing published; a real purchase was ruled out |

Ten products are engineering-ready and one decision from sale. **None is published.**

## G. Evidence

- Repository: https://github.com/zopair/zero-server-microtools
- `main`: https://github.com/zopair/zero-server-microtools/commit/0e32bf6400494a671d22c8732d2d203fb250a63b
- Candidate source: https://github.com/zopair/zero-server-microtools/commit/9df3d74f8def33dd2658c580f404e3235272da73
- PR #2: https://github.com/zopair/zero-server-microtools/pull/2 · PR #3: https://github.com/zopair/zero-server-microtools/pull/3
- CI: https://github.com/zopair/zero-server-microtools/actions/runs/50238286691 · https://github.com/zopair/zero-server-microtools/actions/runs/50119050210 · https://github.com/zopair/zero-server-microtools/actions/runs/50097048349
- Releases: none — https://github.com/zopair/zero-server-microtools/releases
- Storefront: https://zopair.gumroad.com — no product of this project exists there
- This review folder: `review/2026-12-18/` on branch `review/2026-12-18`
- Private material: `zopair/work-command-ledger`, branch `review/2026-12-18` (licence texts, commercial analysis, full unredacted reports) and branch `release/v1.0.0-rc1` (the 31 packages)

## What could not be done, and why

1. Publishing, or creating any draft — the buyer licence grants nothing.
2. Bundle prices — none is approved, and inventing one is forbidden.
3. Pushing to the repository from a script — no commit credential exists; this review folder was published through the web interface and a temporary deploy key that was deleted and verified revoked.
4. A real purchase or delivery test — nothing is published, and a real purchase was ruled out.
5. Firefox, Safari and Edge — not available in the build environment. Chrome 159 on Linux is the only browser tested, and no other claim is made.
