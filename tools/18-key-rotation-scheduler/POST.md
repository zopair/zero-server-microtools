Every company has a production key from 2024 in a repository, and nobody knows it until something leaks.

Tool 18 of the 100 zero-server micro-tools: the API Key and Secrets Rotation Scheduler.

Paste a key inventory CSV — key id, service, owner, created date, last rotated, rotation window in days, scope, exposure, criticality. No key material, ever: the tool only needs the metadata.

It computes each key's due date by calendar arithmetic, the days left against an as-of date you pick, and a status: overdue, due within your window (14 days by default), or inside it.

Then it scores risk from the things that actually decide it: exposure (in a repo or public is worse than unknown, which is worse than none), scope (production over staging over dev), criticality, and how far overdue it is. Every score shows its components in words, so the ranking is arguable rather than magic.

You get a rotation order by risk, a 90-day calendar by month, and a "who to chase" list per owner with each owner's worst key. Rows it cannot schedule — an unreadable date, a zero-day window — are set aside with the line number and the reason instead of being dropped silently.

No vault, no provider API, no credential: one HTML file, offline, network off.

What it does not do: it schedules, it does not rotate. It cannot read your vault or confirm a rotation happened, it believes the dates you type, and exposure is whatever you recorded rather than what it measured.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SecurityEngineering #SecretsManagement #AppSec #Audit #ZeroServer
