The CRM holds the same company five times, with three spellings, one dead email, and a phone number formatted four ways. Nobody trusts the pipeline, because every report counts all five rows.

Tool 30 of the 100 zero-server micro-tools: the CRM Data Hygiene and Deduplication Utility.

Paste a contact or company CSV export. It normalises before it compares: case and accents folded, punctuation stripped, company suffixes (Inc, Ltd, GmbH, LLC, Co and the rest) removed, consumer email dots and plus-addressing dropped, phone numbers reduced to their last nine digits after the international prefix.

Then it clusters the rows on four signals: same email, same company with a similar name, same non-consumer email domain with a similar name, and a fuzzy name-and-company match. Each cluster says which signal formed it and how much to trust it: high for email or for a phone that corroborates another signal, medium for company or domain, low for fuzzy.

A shared phone number is never enough on its own. One line can be a switchboard, a shared mobile or a recycled number, so pairs that match only on phone go into a separate list for a person to check against a second identifier instead of being merged.

Phone normalisation is deliberately strict: the country code is kept when the value was written internationally, only the trunk zero is dropped when it was not, and the two are not treated as the same number. The old last-nine-digits rule threw the country code away, so a UK mobile and a Russian number could collide; that is now a test, not a bug.

Per cluster you get a survivor (fewest real issues, earliest row) and a proposed merged record: the most common value per field, invalid emails excluded, names and companies preferring the most complete spelling. Export the review queue as CSV with a keep or merge flag on every row.

And a hygiene score you can compare month to month: the share of records with no high or medium issue, plus counts per issue type. Missing email, invalid email, missing company, missing phone, duplicate.

The honest limit: this is text similarity. Two people at one company can share a switchboard number, and one company can genuinely use two names. Both come back as clusters for you to review. It never merges anything and never writes to a CRM.

One HTML file, offline, no CRM connection, no upload.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#RevOps #CRM #DataQuality #SalesOps #ZeroServer
