Every subscription business has four numbers that decide whether it works, and most founders can recite none of them: payback, LTV against CAC, the month cash turns positive, and how fast a cohort leaks.

Tool 14 of the 100 zero-server micro-tools: the Micro-SaaS Unit Economics and Churn Simulator.

Put in six inputs: price per month, monthly churn, gross margin, cost to acquire a customer, new customers a month, and how many months to simulate. It returns:

- gross profit per customer per month, and the payback in months
- LTV, the LTV:CAC ratio with a healthy / marginal / broken band, and the half-life of a cohort
- the steady-state customer count your acquisition rate can actually hold
- a month-by-month cohort table: active, churned, MRR, gross profit, CAC spend, net and cumulative cash
- the first month cumulative cash turns positive, or a plain statement that it never does inside the horizon
- a 3x3 sensitivity grid, so the decision does not rest on one churn assumption

No account, no billing connection, no spreadsheet that drifts: one HTML file, offline, network off.

What it does not do: constant churn, constant margin and a constant flow of new customers are assumptions, not forecasts. There is no expansion revenue, no annual prepay, no seasonality and no tax, and the cumulative line is a margin line, not a bank balance.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#SaaS #UnitEconomics #Bootstrapped #Pricing #ZeroServer
