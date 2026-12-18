# 17 — Regex & Log Noise Filter Builder

A single HTML file that turns "these three lines are the interesting ones" into a regex, and shows what that regex keeps, what it drags in, and how the rest of the log is shaped.

## Problem

A log is 99% noise and the one line that matters is invisible. The usual fix is a regex, written by hand, tested by pasting it into a shell and squinting at the output. Two things go wrong: the pattern quietly matches a hundred lines nobody looked at, and nobody can tell what share of the log is noise in the first place.

## Who it is for

- SRE and support engineers pulling a signal out of a log dump.
- Developers debugging an incident from a pasted excerpt.
- Anyone writing an alert rule who wants to see the false positives before shipping it.

## What it does

1. Reads the log sample, one line per line, and templates it: ISO timestamps, times, dates, UUIDs, IPv4 addresses, hex ids and numbers each become a named placeholder, so lines of the same shape group together.
2. Builds a noise profile: the sample grouped by template, with counts and percentage share, largest first. That is the "what is this log actually made of" answer.
3. Builds a pattern from the line numbers you mark: each marked line is templated, escaped and turned into a regex with typed token classes, and the templates are joined into one pattern (a single expression, or an alternation when the lines have different shapes).
4. Tests any pattern, built or hand-written, against the sample: kept lines, dropped lines, match count, coverage percentage, and the case flag.
5. Reports the false positives of a built pattern: lines of the same shape that the pattern also keeps. That number is the honest cost of the pattern, and it is stated rather than hidden.
6. Exports the report as JSON and the kept lines as a log file.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the log, mark the lines, press **Build pattern**, or paste a pattern and press **Test pattern**. No account, no shell, no upload.

## Inputs

- A log sample as text, one line per line. Blank lines are ignored.
- For building: line numbers, single or ranges (`3, 4, 9` or `3-6`).
- For testing: a regular expression and an ignore-case flag. The built-in example is a ten-line API log with INFO, WARN and ERROR lines, request ids, paths and timings.

## Outputs

- **Pattern**: the expression, ready to copy.
- **Verdict and summary**: kept, dropped, coverage, and for a built pattern the false-positive count and how many templates were used.
- **Kept lines**: the filtered output.
- **Noise profile**: template, count and share, for a tested pattern.
- **JSON report** and the **kept lines** as a file.

## Limits

- A regular-expression helper, not a log parser. It does not understand your format or infer a field structure, and it does not handle multi-line events.
- A pattern that fits this sample can over- or under-match on a different day. Test a generated pattern against a sample you did not train it on; the false-positive count is measured on this sample only.
- Tokens are a fixed set: timestamp, time, date, UUID, IPv4, hex, number. An id format outside that set is kept as a literal, which makes the pattern brittle.
- Very large samples run in the page and will slow the browser down; it is built for excerpts, not for a gigabyte of logs.

## Tests

```bash
node --test tools/17-log-filter-builder/tests/core.test.mjs
```

Twelve tests: templating of timestamps, UUIDs, IPs and numbers; the noise profile's grouping, sort and total; a built pattern keeping exactly the marked lines with zero false positives; the pattern generalising to a fresh line of the same shape; escaping of regex metacharacters in log text; a hand-written pattern's kept and dropped counts; the case flag in both directions; invalid and empty patterns as errors; line-number parsing including ranges, duplicates and out-of-range; empty input; a pattern that matches nothing; and dissimilar lines producing an alternation with its extra matches reported.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
