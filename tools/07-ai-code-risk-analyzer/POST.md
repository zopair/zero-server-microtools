Generated code is cheap to produce and expensive to trust. It compiles, it looks tidy, and it hides an eval, an innerHTML built from input, and a catch block that swallows the failure.

Tool 07 of the 100 zero-server micro-tools: the AI-Generated Code Risk and Complexity Analyzer.

Paste a JS or TS file. It finds functions and measures branch count, length and nesting, then runs 17 risk rules: eval, new Function, innerHTML writes, document.write, string timers, SQL string concatenation, hardcoded credentials, empty catch, loose equality, TypeScript any, process.env in browser code, Math.random for security, and more. You get a grade, the five worst functions as hotspots, and a line-by-line fix list.

In my 32-line test file: 2 critical and 3 high findings, grade F.

No upload, no server, no parser dependency, no account: one HTML file, offline.

What it does not do: it is a token-based heuristic, not a parser or a type checker. It cannot tell whether the code is correct — only whether it matches a list of known-risky shapes. A clean grade means nothing fired, not safe to merge.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#CodeReview #AIEngineering #DevSecOps #StaticAnalysis #ZeroServer
