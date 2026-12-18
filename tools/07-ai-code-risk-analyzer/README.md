# 07 — AI-Generated Code Risk & Complexity Analyzer

A single HTML file that reviews code a model wrote before a person trusts it: the functions that got too complex, the risky APIs, the swallowed errors, the hardcoded secrets, the copy-pasted blocks.

## Problem

Generated code is cheap to produce and expensive to trust. It tends to be plausible: it compiles, it looks tidy, and it hides the things a reviewer would catch in a minute — an `eval`, an `innerHTML` built from input, a `catch {}` that swallows the failure, a key pasted into the file, one function doing nine things. A reviewer with forty of these to read will miss some. The mechanical part of that review can be done by a file that never leaves the machine.

## Who it is for

- Engineers who accept model-written pull requests and want a first pass before reading.
- Tech leads setting a review bar for generated code in a team.
- Anyone learning what risky generated code looks like, with a worked example.

## What it does

1. Strips comments and string literals so brace counting and keyword scanning are not fooled, then finds functions (`function`, arrow assignments, function expressions) with brace matching.
2. Computes per function: line count, branch count (an approximation of cyclomatic complexity from `if`, `for`, `while`, `case`, `catch`, `&&`, `||`, `??`, `?`), and maximum nesting.
3. Runs 17 risk rules: `eval`, `new Function`, `innerHTML`/`outerHTML` writes, `document.write`, `dangerouslySetInnerHTML`, string timers, SQL string concatenation, hardcoded credentials, empty `catch`, loose equality, `var`, `console.log`, TODO/FIXME, TypeScript `any`, `process.env` in browser code, `Math.random` for security, `debugger`.
4. Flags long functions (>60 lines), complex ones (>10 and >15 branches) and deep nesting (>4).
5. Finds duplicated five-line blocks by normalised text and reports the line numbers.
6. Scores 0-100 with a letter grade, lists the five worst functions as hotspots, and exports a JSON report.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it, paste a file or open one, press **Analyze**. No build step, no install, no account, no parser dependency, no network.

## Inputs

- A JavaScript or TypeScript source file, pasted or opened (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.jsx`).

## Outputs

- **Grade and score**, with a summary line.
- **Metrics**: lines, functions, average and worst branch count, comment share, duplicated blocks.
- **Hotspot table**: the five most complex functions with line, length, branch count, nesting.
- **Findings table**: line, type, severity, why it matters, what to do.
- **JSON report**.

## Limits

- This is a token-based heuristic, not a parser and not a type checker. It does not resolve imports, follow data flow, or understand a framework.
- The branch count is an approximation of cyclomatic complexity, not the textbook measure.
- String literals are blanked for most rules, so a risky pattern that exists only inside a string is not flagged — except for the three rules that need the raw text (secrets, string timers, SQL concatenation).
- Duplicate detection works on normalised lines; reformatting defeats it, and a legitimate repeated pattern will be flagged.
- It cannot tell whether the code is correct, only whether it matches a list of known-risky shapes. A clean grade means "nothing fired", not "safe to merge".

## Tests

```bash
node --test tools/07-ai-code-risk-analyzer/tests/core.test.mjs
```

Covers comment and string stripping, function discovery, branch counting on a known function, each risky API rule, secrets and SQL concatenation against the raw source, empty catch, long and deep functions, duplicate blocks, a clean file grading well, and the empty-input error.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
