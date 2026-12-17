The first AI cost that surprises a finance team is the token invoice, because nobody can trace it back to a feature.

Tool 03 of the 100 zero-server micro-tools: the AI Token Spend Calculator and Budget Cap Estimator.

Give it a CSV of your own usage — model, price per million input and output tokens, requests per day, average tokens, cache hit rate — plus a monthly budget. It returns the monthly bill per model, cost per request, and the two numbers finance actually asks for: how many requests per day fit the budget, and what cache hit rate would make today's volume affordable.

No upload, no server, no account, no provider SDK: one HTML file, offline, with the network off.

What it does not do: it does not fetch current prices, and the example prices in the file are placeholders to replace with your provider's sheet. It does not model retries, embeddings, tiered contracts or a changing request mix.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#FinOps #AICosts #CloudCost #LLMOps #ZeroServer
