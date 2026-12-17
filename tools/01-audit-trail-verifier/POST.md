An AI agent's log is only evidence if it cannot be edited afterwards. Today it is a text file.

Tool 01 of the 100 zero-server micro-tools: the Cryptographic Audit Trail Verifier.

Paste an agent event log as JSONL. It recomputes every SHA-256 hash, re-links the hash chain, checks that sequence numbers are continuous, and verifies HMAC-SHA256 signatures if the log was signed. It reports the exact line where an entry was edited, where a step was deleted, where the chain was cut, or where a signature came from another key. It also gives you the head hash to record. Paste that hash into the expected head hash field on the next run and the check covers the end of the log as well: an appended entry, a replaced final entry or a deleted last record all show up as a head mismatch. Without it, a record deleted from the end leaves a chain that still verifies, which is the one gap a hash chain cannot close by itself.

In the built-in tampered example it names all three defects in under a second.

No upload, no server, no account, no dependency: one HTML file, offline. SHA-256 and HMAC are implemented in the file and checked against the FIPS 180-4 and RFC 4231 test vectors in its test suite.

What it does not do: it proves the log you loaded is internally consistent, not that the writer was honest. Truncation at the end is invisible unless you supply the recorded head hash, and that hash has to be kept somewhere the log's writer cannot edit. It cannot recover a deleted entry.

Code, tests and limits: https://github.com/zopair/zero-server-microtools

#AIGovernance #AuditTrail #Cryptography #InfoSec #ZeroServer
