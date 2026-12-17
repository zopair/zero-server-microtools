The most expensive server in your cloud account is usually the one nobody remembers starting.

Tool 12 of the 100 zero-server micro-tools: the Cloud Zombie Resource Estimator.

Export your inventory or billing CSV and paste it in. It reads one row per resource and applies five idle rules: stopped but still billed, running under a CPU idle line, storage with nothing attached, no recorded use inside the staleness window, and snapshots past their age limit. Every rule that fires is shown in words, not just as a flag.

It then prices the waste per month and per year, splits it by resource type and by owner, and gives you a numbered shutdown order by cost, plus a "who to chase" table so the ask lands with the right person.

The part most tools get wrong: a running resource with no utilisation figure is not called a zombie. It is reported as a data gap, because an export that cannot answer the question should not be read as an answer.

No upload, no credential, no API, no agent: one HTML file, offline, network off. Nothing is deleted; every row is a candidate to confirm with its owner.

What it does not do: it cannot see utilisation the export omits, it does not detect or convert currency, and its keyword rules are a heuristic over provider naming rather than a real inventory.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#FinOps #CloudCost #CloudOps #PlatformEngineering #ZeroServer
