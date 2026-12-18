A cold email does not land in spam because of one word. It lands there because of a shape: shouting, urgency, three links, no way out, and a subject line the phone cut in half.

Tool 13 of the 100 zero-server micro-tools: the Cold Email Deliverability and Spam Trigger Checker.

Paste the subject and the body as plain text. It reports what a content filter sees:

- 30 weighted trigger phrases, counted double in the subject, counted more when repeated in the body
- shouting, with an allow-list for the acronyms that are normal in B2B mail
- exclamation marks, counted separately in the subject because one is enough to matter
- link load, the hosts involved, and shortened links, which hide the destination from both filters and people
- a missing opt-out, which is a compliance problem before it is a deliverability one
- subject mechanics: too long to survive a phone, too short to say anything, or a fake "Re:" on a first contact
- pasted HTML that arrives as visible tags, and greetings that could go to anyone

It also lists what already works, so the report is not only blame, and ranks the three fixes worth making first.

No mailbox access, no sending domain, no account: one HTML file, offline, network off.

What it does not do: it does not look up SPF, DKIM or DMARC, does not check your reputation, and cannot predict any provider's filter. Authentication, list hygiene and engagement decide most of delivery, and none of that is visible in a draft. A clean score is not a guarantee.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#ColdEmail #Deliverability #Outbound #SalesOps #ZeroServer
