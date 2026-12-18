# Changelog

## 1.0.0-rc1 — 2026-12-18 (Release Candidate, not published, not merged)

Source commit `9df3d74f8def33dd2658c580f404e3235272da73`, branch `consolidate/tools-01-30`, open pull request #2.

Added
- Delivery packaging: 30 single-tool zips and one 30-tool bundle zip, each with `index.html`, `README.md`, `LICENSE.txt`, `NOTICE.txt`, `VERSION.txt`.
- `MANIFEST.json` and `MANIFEST.md`: SHA-256 and the full check result for every package.
- Release notes, a buyer-facing bundle index, a bundle README.

Changed
- Tool READMEs in delivery packages have their `## Tests` section removed: that section documents a repository-only command and cannot run in an extracted package.

Not changed
- No tool source, test, README text (other than the section removal above), licence file, notice or repository file was modified for this candidate.
- `main`, the pull request branches and the repository settings are untouched.

Known and stated
- The buyer licence is unresolved (`LICENSE` says no licence is granted by publication; `LICENSING.md` describes an individual-use download). Nothing can be sold until that is settled.
- Browser support was tested on Google Chrome 159 on Linux only. No other browser was tested and no claim is made about one.
- The candidate is built on an unmerged branch; it is not a release from `main`.
