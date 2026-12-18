# 23 — Self-hosted LLM vs API Cost Break-Even Calculator

A single HTML file that answers the argument everyone has with arithmetic: at your real throughput and your real utilisation, what does a million tokens cost self-hosted, what does it cost from an API, and at what volume does the answer change.

## Problem

Teams argue about self-hosting with no break-even number. Someone quotes a GPU price, someone else quotes the API rate card, and both sides ignore the two things that decide it: the throughput you actually get and the utilisation you actually run at. A single idle GPU running at 15% makes every self-hosting argument look reasonable and every cost per token look terrible.

## Who it is for

- Engineering managers deciding where inference runs.
- FinOps and platform architects building the cost case.
- Anyone who has to defend "we should self-host" or "we should just pay the API" in a meeting.

## What it does

1. Takes the GPU hourly cost, GPU count, tokens per second per GPU, utilisation, hours per month, the API price per million tokens, the fixed monthly ops cost and your monthly volume.
2. Computes the monthly capacity in tokens, the GPU bill, the total self-hosted cost, and the self-hosted cost per million tokens at that utilisation.
3. Computes the break-even volume: the monthly token count at which the API bill equals the self-hosted cost.
4. Prices both options at your stated volume and says which is cheaper and by how much, including the case where your volume is above the stated capacity (priced as an explicit gap, not silently).
5. Runs a utilisation table at 20, 40, 60 and 80 percent, with the cost per million and which option wins at each.
6. Flags the assumptions that flatter self-hosting: a zero ops cost, utilisation above 90% (a queue, not a saving), utilisation below 15% (paying for idle GPUs), a volume above capacity, and an ops cost larger than the GPU bill.
7. Exports the comparison as Markdown and JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Put in your numbers, press **Compare**. No account, no price feed, no provider SDK.

## Inputs

- GPU cost per hour, GPU count, tokens per second per GPU, utilisation percent, hours per month (1-744).
- API price per million tokens, fixed monthly ops cost (staff, storage, egress), and your monthly volume in millions of tokens.
- The built-in example is four GPUs at $2.50/hour, 1200 tokens/second each, 35% utilisation, 730 hours, $3 per million from the API, $2,500 of fixed ops and 900M tokens a month.

**Every number is an input, not a benchmark.** Hardware prices, throughput and rate cards all change, and throughput depends on the model, the batch size and the sequence length.

## Outputs

- **Verdict**: which option is cheaper at your volume, by how much, and the break-even volume.
- **Summary**: capacity, GPU bill, total self-hosted, cost per million each way, break-even, and both costs at your volume.
- **Utilisation table**: capacity, self-hosted cost per million, break-even and the cheaper option at four utilisations.
- **Assumptions to check**: the warnings above.
- **Markdown** and **JSON** exports.

## Limits

- Arithmetic on the numbers you type. It does not know your real throughput, queue behaviour, cold starts, staffing cost beyond the fixed figure, or the price you would actually negotiate.
- Capacity is treated as fixed. Above it, the tool says so and extrapolates linearly rather than pretending the GPU count is elastic.
- It ignores latency and quality: a self-hosted model that answers worse is not cheaper at any volume, and that is not visible in this arithmetic.
- It does not model spot pricing, reserved instances, burst to API, or the engineering time to run inference at all.

## Tests

```bash
node --test tools/23-selfhost-vs-api/tests/core.test.mjs
```

Ten tests: the shipped example against hand-computed capacity, GPU bill, per-million cost, break-even, both costs at the volume and the saving; break-even as fixed cost over API price; the utilisation table's direction and its 20% verdict; a volume above capacity producing a gap and a warning; self-hosting winning above break-even; zero volume answered as a question; four assumption warnings; seven invalid-input errors naming the field; the Markdown summary and its four sensitivity rows; and the break-even multiple.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
