# 25 — Supply Chain Dependency Risk Auditor

A single HTML file that reads one `package.json` and flags the supply-chain problems visible without a network: wildcard and floating ranges, git and file sources, install-time scripts, duplicated packages, deprecated names, and a dependency count nobody reviewed.

## Problem

A dependency tree hides unmaintained and vulnerable packages. Before anyone can talk about advisories, there is a cheaper question: what did this file actually agree to? A `*` range, a `postinstall` hook, a git URL pointing at `main`, the same package in two sections and forty production dependencies are all decisions that were made once and never reviewed.

## Who it is for

- Developers reviewing a dependency change.
- Security reviewers doing a pre-merge pass.
- Anyone who has to answer "why does this install script run in CI?"

## What it does

1. Parses the `package.json` and reports invalid JSON with the parser's own message.
2. Checks the four dependency sections and flags: wildcard/`latest` ranges (high), git, file, link, portal and URL sources (high), caret ranges (medium), tilde ranges (low), and the same package declared in two sections (medium).
3. Flags install hooks by name: `preinstall`, `install`, `postinstall`, `prepare` (high). A `test` script is not one.
4. Flags a dependency count above your limit, a missing `name`, `version`, `license` or `engines`, and a small snapshot list of widely deprecated packages.
5. Treats a missing lockfile as critical, since without it the tree is resolved fresh on every install.
6. Reports the pinned ratio: how many declared ranges start with a digit, and how many do not.
7. Scores the file 0-100, bands it, and orders findings by severity with the fix for each.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the file, press **Audit**. No registry call, no install, no advisory feed.

## Inputs

- One `package.json` as text.
- Whether a lockfile is committed (a checkbox, default on) and the dependency count above which you want a flag (default 40).
- The built-in example is a small dashboard package with a wildcard range, a git source, a postinstall hook, a duplicate, a deprecated package and floating ranges.

## Outputs

- **Verdict**: finding counts by severity, entries read, and the pinned ratio.
- **Summary**: counts, production dependency count, pinned count and percentage.
- **Findings table**: severity, rule, where, evidence, why it matters, fix.
- **Declared entries**: every package with its section, range and whether it is pinned.
- **JSON export**.

## Limits

- Declared rules over one file. No advisory feed, no registry lookup, no transitive tree: a clean result says nothing about a CVE.
- It cannot see what a dependency does, whether a version exists, or whether a range resolves to something unexpected today.
- The deprecated list is a small snapshot and will age.
- A legitimate install script in your own project is still flagged: the finding means "this runs on every install", which is true either way.

## Tests

```bash
node --test tools/25-dependency-risk-auditor/tests/core.test.mjs
```

Twelve tests: the shipped example's six rules and its band, a clean package producing nothing, wildcard/caret/tilde as three severities, git and file sources as high findings, install hooks flagged by name with a test script left alone, a duplicate reported with both sections, the missing lockfile as critical and clearable, the configurable dependency limit, missing metadata not dominating, four invalid-input errors, the pinned ratio, and severity ordering.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
