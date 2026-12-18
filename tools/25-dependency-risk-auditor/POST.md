Before you argue about CVEs, read what the package.json actually agreed to.

Tool 25 of the 100 zero-server micro-tools: the Supply Chain Dependency Risk Auditor.

Paste one package.json. It flags what is visible without a network:

- wildcard and "latest" ranges, which install whatever exists at install time
- git, file, link and URL sources, which bypass the registry and the integrity check
- caret and tilde ranges, so you can see how much of the tree floats
- install hooks by name (preinstall, install, postinstall, prepare), because those run on every machine that installs, including CI
- the same package declared in two sections
- a dependency count above the limit you set, and missing name, version, license or engines
- a missing lockfile, which is the one critical finding: without it the tree is resolved fresh every time

You also get the pinned ratio — how many ranges start with a digit and how many do not — which is the honest measure of how much of your build is reproducible.

No registry call, no install, no advisory feed: one HTML file, offline, network off.

What it does not do: it reads declared rules over one file. It sees nothing about the transitive tree, nothing about what a dependency does, and nothing about a published vulnerability. A clean result is not a security review.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SupplyChain #AppSec #Dependencies #DevSecOps #ZeroServer
