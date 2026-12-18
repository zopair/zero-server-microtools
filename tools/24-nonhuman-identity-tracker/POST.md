Service accounts outnumber people in most companies, and not one of them has a name on it.

Tool 24 of the 100 zero-server micro-tools: the Non-Human Identity Inventory Tracker.

Paste a CSV export of your service accounts, bots and API keys — id, type, owner, created, last used, credential age, MFA, scope, environment. It ranks them by what an attacker would take first:

- no owner: nobody is accountable for rotating or revoking it
- never used, or unused past your staleness window
- credential older than your age limit
- production admin scope
- production identity with no second factor
- dormant past twice the window, which is a deletion candidate rather than a rotation one

Every identity gets a risk score with its reasons in words, a band, and an action: disable now, rotate and assign an owner, next cycle, or none. You also get a rollup by identity type and by owner, with each owner's worst identity, so the ask lands with a person.

Data gaps are reported, not guessed: an unreadable credential age is set aside with the line number, and an unparseable last-used date is "unknown" rather than "unused".

No credential, no directory connection, no upload: one HTML file, offline, network off.

What it does not do: it cannot disable anything, cannot see permissions beyond the scope column, and the weights are a fixed published opinion, not a model of your environment.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#IdentitySecurity #NHI #AccessReview #CloudSecurity #ZeroServer
