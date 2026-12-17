An erasure request is a deadline with a list attached. The deadline is one month. The list is every system that ever touched the person, the processors holding copies, and the backups that keep one for another ninety days.

Tool 09 of the 100 zero-server micro-tools: the GDPR Right-to-be-Forgotten Verification Checklist Generator.

Describe the data estate in JSON — systems, whether each holds personal data, how deletion works, backup retention, processors, legal basis. It returns a per-system checklist with the one-month deadline, the exact evidence required for each system, processor notifications with dates, a conflict list where a legal basis may exempt erasure, and a Markdown checklist you can hand to the team.

In my test estate: 11 tasks across 5 systems, 2 processor notifications, 3 conflicts including a 90-day backup retention that outlives the deadline.

No upload, no server, no account, no legal database: one HTML file, offline.

What it does not do: it is a readiness aid, not legal advice, and it cannot discover systems for you. If a system is not in the input, it is not on the checklist.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#GDPR #DataPrivacy #DSAR #Compliance #ZeroServer
