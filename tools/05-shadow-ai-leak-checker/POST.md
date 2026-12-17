The riskiest AI paste is not from a rogue employee using an unapproved tool. It is a good employee pasting a config file into an approved one.

Tool 05 of the 100 zero-server micro-tools: the Shadow AI Prompt Leak Checker.

Paste the text you are about to send. It scores it 0-100 and lists what it found: private key blocks, AWS and model-provider keys, GitHub and Slack tokens, database connection strings with a password, JWTs, bearer headers, card numbers, internal IPs, internal hostnames, confidential markers, bulk customer-data phrases. Then it shows a safe version with placeholders you can copy instead.

No upload, no server, no account, no model: one HTML file, offline.

What it does not do: it cannot tell whether a sentence reveals strategy, pricing or a relationship, and a score of zero means "no rule matched", not "safe to publish". It flags long high-entropy strings that may just be build ids, because a false positive costs a second look and a false negative costs a key.

Code, tests and the rule list: https://github.com/zopair/zero-server-microtools

#ShadowAI #DataLoss #InfoSec #AIGovernance #ZeroServer
