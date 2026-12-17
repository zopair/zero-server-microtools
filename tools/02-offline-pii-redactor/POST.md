Most AI data leaks are not attacks. They are someone pasting a support ticket into a chat window.

Tool 02 of the 100 zero-server micro-tools: the Offline PII Redactor.

Paste a document, or open a .txt / .csv / .log / .json file. It finds emails, phone numbers, payment cards (Luhn-checked), IBANs (mod-97-checked), national IDs, IP addresses, JWTs, private key blocks and common API keys, then replaces them with numbered tokens, partial masks or stable tags. You get the redacted text, a line-by-line table of what was replaced, a mapping CSV, and a re-check of its own output.

No upload, no server, no account, no model, no dependency: one HTML file opened from disk, with the network off.

What it does not do: it cannot find names, street addresses or free-text medical details. A document full of personal data can produce zero hits, and the tool says so instead of pretending. Read the output before you send it.

Code, tests and the limits written out: https://github.com/zopair/zero-server-microtools

#DataPrivacy #AIGovernance #PII #InfoSec #ZeroServer
