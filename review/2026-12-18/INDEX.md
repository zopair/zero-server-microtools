# Review folder — 18 December 2026

One index for everything produced in the commercial launch cycle up to this date. **Status: Release Candidate 1.0.0-rc1, not published.** No store product exists, no draft exists, and the buyer licence is awaiting approval.

Every item below is one of the seven review points, with a direct link.

| # | Item | Where | What it is |
|---|---|---|---|
| 1 | Buyer licence, complete approved text | [private › `licence/BUYER-LICENCE-PROPOSED.md`](https://github.com/zopair/work-command-ledger/blob/review/2026-12-18/licence/BUYER-LICENCE-PROPOSED.md) | The full text of the single-individual buyer licence, with the eight bounds and the worked example |
| 2 | The proposed licence files themselves | [private › `licence/`](https://github.com/zopair/work-command-ledger/tree/review/2026-12-18/licence) | `LICENSE-PROPOSED.txt`, `LICENSING-PROPOSED.md`, `NOTICE-CHANGE-PROPOSED.md`, `README-PARAGRAPH-PROPOSED.md` — the exact ship text of each, not a description |
| 3 | Redacted public report | [`reports/LAUNCH-STATUS-2026-12-18-AR.md`](reports/LAUNCH-STATUS-2026-12-18-AR.md) · [`reports/FINAL-REPORT.md`](reports/FINAL-REPORT.md) · [`reports/POST-LAUNCH.md`](reports/POST-LAUNCH.md) | The cycle reported with no address, no balance, no payout detail and no store account operations. The full versions are [private › `reports/`](https://github.com/zopair/work-command-ledger/tree/review/2026-12-18/reports) |
| 4 | Release notes, links fixed, no untested claim | [`release/RELEASE-NOTES.md`](release/RELEASE-NOTES.md) · [`release/CHANGELOG.md`](release/CHANGELOG.md) | Version, source commit, tool list, run steps, requirements, limits, and the browser statement limited to what was actually tested |
| 5 | Release Candidate language | every document here | 1.0.0-rc1 is a Release Candidate built on pull request #2 at `9df3d74`, **not merged**, and is not a published release |
| 6 | No commercial files public | this folder | Pricing, sales copy, naming and keyword strategy are private only: [private › `commercial/`](https://github.com/zopair/work-command-ledger/tree/review/2026-12-18/commercial). No repository visibility was changed |
| 7 | Nothing created or published on the store | [`reports/FINAL-REPORT.md`](reports/FINAL-REPORT.md) §D–F | No product, no draft, no upload, no publish key. Status per product is in §F |

## Evidence

| File | What it is |
|---|---|
| [`release/MANIFEST.md`](release/MANIFEST.md) | SHA-256, size, file list and every check result for all 31 delivery packages |
| [`release/MANIFEST.json`](release/MANIFEST.json) | The same manifest as data |
| [`evidence/screenshots/`](evidence/screenshots) | 60 captures of the real interface: a 1280×720 cover and a 1280×1600 full page for each of the 30 tools |
| [`evidence/thumbnails/`](evidence/thumbnails) | 10 square 1072×1072 thumbnails for the first ten tools |

## Where the packages are

The 31 delivery zips are **not** in this public repository, because they are the saleable product. They are at [private › `release/v1.0.0-rc1`](https://github.com/zopair/work-command-ledger/tree/release/v1.0.0-rc1/releases/zero-server-microtools-v1.0.0), with the unzipped product folders, the bundle, the manifest and the release notes.

## The numbers behind the candidate

- 373 unit tests, 373 pass, 0 fail.
- Static verification: 30 tools, 0 problems.
- Rendered check: 30 of 30 passed at `#selftest` in headless Chrome 159.
- 31 packages built, extracted and checked: 31/31, including an offline run of every extracted tool and of the bundle index.
- Browsers tested: Google Chrome 159.0.8154.58 on Linux, from a local file with DNS resolving nothing. No other browser was tested.

## What is waiting

One decision: approval of the buyer licence text in item 1. Nothing has been applied, no package rebuilt, no store product created.
