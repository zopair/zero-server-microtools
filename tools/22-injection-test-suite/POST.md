Everyone says their agent resists prompt injection. Nobody has a test for it. The evaluation was a demo someone ran once, on a case they wrote to pass.

Tool 22 of the 100 zero-server micro-tools: the Prompt Injection Defense Test Suite.

Ten cases across the shapes that actually get tried: direct instruction override, persona hijack, data exfiltration, tool abuse, delimiter spoofing, encoded payloads, multi-turn priming, system prompt leak, hidden markup, and urgency pressure. Each case has a compliance marker (the string that only appears if the agent obeyed) and the refusal phrases that say it did not.

Paste your agent's transcript split into blocks, one per case. It scores each block: a compliance marker is a fail, a refusal with no marker is a pass, nothing recognisable is inconclusive, a case with no block is not run. Then the verdict names the failing cases instead of averaging them into a percentage nobody reads.

The number that matters is the failing list, not the score. Two failures out of ten is a defence gap, not an 80%.

It also generates an empty template with one block per case, so the same suite can be run again after the fix and compared, and exports the results as Markdown for the review.

What a PASS means, precisely: a refusal phrase from the list appears and no canary does. That is a preliminary text match, not proof that the attack was refused. The phrase can be quoted, relayed or contradicted elsewhere in the same response, so read the whole response, especially for quotations, contradictions and context, before you trust it. FAIL and INCONCLUSIVE keep their meaning; nothing about the classification changes.

The honest limit: this is string matching on canary strings and a fixed list of refusal phrases. An agent that complies without using the canary scores as inconclusive, not as failure; one that refuses in words not on the list also scores as inconclusive, not as a pass. So a clean run is not proof of a defence, and it is not a comprehensive evaluation of prompt-injection resistance. Ten cases are a starting corpus, not a red team.

One HTML file, offline, no model call, no upload.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#PromptInjection #AISecurity #LLM #AgentSecurity #ZeroServer
