Every agent review ends with the same question: what stops it? Usually the answer is a person noticing.

Tool 21 of the 100 zero-server micro-tools: the Agent Kill-Switch and Circuit-Breaker Policy Generator.

Declare the limits you actually agreed — spend per hour and per day, tool calls per task, consecutive retries, task runtime, the error rate that opens the breaker, and how much autonomy the agent has. It writes the stop policy:

- seven stop triggers with the metric, the threshold, the action and who gets paged, plus an approval gate when the agent runs with anything less than full supervision
- a circuit breaker with three states and explicit entry and exit conditions, including a cool-down of twice the runtime cap and a human acknowledgement before the probe
- the three kill-switch layers a real stop needs: a flag read before every call, a queue that holds in-flight work, and credential revocation for a process that is already running — each with the test that proves it
- the escalation ladder, and an eight-item evidence checklist where every item names the artefact that proves it

It also tells you when the policy is decorative: no named owner, fully autonomous operation, retries above five, a daily cap that is not above the hourly cap, a runtime cap over an hour, an error rate that will not fire until most calls have already failed.

No account, no agent connection, no telemetry: one HTML file, offline, network off. Download the policy as Markdown and put it in the design review.

What it does not do: it generates a document, it does not enforce anything. A kill switch is only real if the runtime honours the flag and the credentials can be revoked.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#AIAgents #AgentOps #Guardrails #RiskManagement #ZeroServer
