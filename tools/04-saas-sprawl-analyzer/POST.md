Every company has a SaaS bill nobody can explain, and the export that explains it is a CSV nobody reads.

Tool 04 of the 100 zero-server micro-tools: the SaaS Sprawl and Duplicate Subscription Analyzer.

Paste the subscription export. It normalises vendor names, then finds the same vendor bought twice, seats with no login for 90 days, two tools doing one job in the same category, and renewals charging inside the next 60 days. You get the duplicated amount, the idle amount, the annualised bill and the addressable share.

In my test export: 9 subscriptions, $5,125 a month, $1,420 of it addressable — one vendor bought twice under two spellings, three subscriptions nobody had opened in months.

No upload, no server, no connector, no account: one HTML file, offline.

What it does not do: it only knows what the export says, so "unused" means the last-login column says so. Vendor matching is name-based and can miss a reseller. Savings are what to negotiate, not what you will get back.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#SaaS #FinOps #Procurement #ITAM #ZeroServer
