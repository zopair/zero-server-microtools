"We should self-host" is an opinion until someone puts a break-even number next to it.

Tool 23 of the 100 zero-server micro-tools: the Self-hosted LLM vs API Cost Break-Even Calculator.

Put in the GPU hourly cost, how many GPUs, the tokens per second you actually get, the utilisation you actually run at, the hours per month, the API price per million tokens, your fixed ops cost and your monthly volume. It returns:

- capacity in tokens per month, the GPU bill, the total self-hosted cost, and the self-hosted cost per million tokens at that utilisation
- the break-even volume: the monthly token count where the API bill equals the self-hosted cost
- both options priced at your real volume, with the gap named if your volume is above the stated capacity rather than quietly extrapolated
- a utilisation table at 20, 40, 60 and 80 percent, because utilisation is the assumption that decides the answer and nobody measures it

It also flags the assumptions that flatter self-hosting: a zero ops cost, utilisation above 90% (that is a queue, not a saving), utilisation below 15% (you are paying for idle GPUs), and an ops bill bigger than the hardware bill.

No account, no price feed, no provider SDK: one HTML file, offline, network off.

What it does not do: every number is an input, not a benchmark. It does not know your real throughput, your queue behaviour, your cold starts or the price you would negotiate, and it says nothing about latency or quality — a worse model is not cheaper at any volume.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#LLMOps #FinOps #Inference #GPUCost #ZeroServer
