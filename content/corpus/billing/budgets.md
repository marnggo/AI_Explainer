---
title: Spend alerts and budgets
---

Budgets let you decide in advance how much a project or organization should spend in a month and be warned before that amount is exceeded. A budget has a monthly amount, a scope such as the whole organization or one project, and a list of alert thresholds expressed as percentages of the amount, for example fifty, eighty, and one hundred percent.

When actual spending crosses a threshold, Orrery sends an alert to the budget's recipients by email and, optionally, to Slack or a webhook. Spending is evaluated every hour from metered usage, so alerts arrive within roughly an hour of the threshold being crossed. Each threshold alerts only once per month to avoid repeated notifications.

Forecast alerts warn earlier than actual spending alerts. Orrery projects month-end spending from the trend of the last seven days, and a forecast alert fires when the projection exceeds the budget. Forecast alerts are useful early in the month, when actual spending is still low but a new endpoint or a traffic change has put the organization on course to overspend.

By default, budgets only alert; they never stop service. For development and experimental projects, you can enable a hard cap, which automatically scales the project's dedicated endpoints to zero and blocks new serverless requests once spending reaches one hundred percent of the budget. Hard caps should never be used on production projects, since they deliberately cause an outage.

A common pattern is one budget per environment. Production gets a generous budget with alerts only, staging gets a smaller budget with alerts, and individual developer sandboxes get small budgets with hard caps. This prevents a forgotten experiment on a large GPU pool from running all weekend and producing a surprising invoice.

Anomaly detection watches for spending that differs sharply from the usual pattern, even when no budget threshold has been crossed. If an endpoint that normally costs a few dollars a day suddenly costs hundreds, Orrery flags the anomaly within a few hours and identifies the endpoint and resource responsible. Anomaly alerts go to billing admins by default.

Budget alerts include context, not just a number. Each alert links to the cost explorer filtered to the budget's scope, shows the top five endpoints by spending this month, and compares current spending with the same point last month. This lets the recipient decide quickly whether the spending is expected growth or a mistake that needs action.

Budgets are configured by owners and billing admins, but anyone can be added as a recipient. Engineering leads often receive alerts for their own projects so that cost becomes a shared responsibility rather than something only finance notices after the invoice arrives. Recipients without billing access see only the summary for their scope.
