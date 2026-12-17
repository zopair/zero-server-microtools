At 3am the log is 40,000 lines and the answer is in three of them. Writing the regex to find those three is the part that eats the incident.

Tool 17 of the 100 zero-server micro-tools: the Regex and Log Noise Filter Builder.

Paste a log excerpt, mark the line numbers that matter, and it builds a regex that keeps them: each line is templated (timestamps, UUIDs, IPs, hex ids and numbers become typed token classes), escaped, and joined into one expression.

Then it tells you the truth about that expression: how many lines it keeps, how many it drops, and how many extra lines of the same shape it drags in. That last number is the one hand-written regexes hide, and it is the difference between an alert and a page.

It also profiles the noise: the whole sample grouped by template, with counts and share, largest first. That answers "what is this log actually made of" before anyone writes a filter.

You can also paste a pattern you already have and test it, with a case flag, and get the kept lines back as a file.

No account, no shell, no upload: one HTML file, offline, network off. A log dump is exactly the thing that should not leave the machine.

What it does not do: it is a regex helper, not a log parser. It does not understand your format, its token set is fixed, and a pattern that fits this sample can over-match on a different day. Test it on a sample you did not train it on.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SRE #Observability #Logs #IncidentResponse #ZeroServer
