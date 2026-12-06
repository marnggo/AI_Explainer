---
title: Rate limits and quotas
---

Rate limits cap how quickly an organization can call serverless models, measured in requests per minute and tokens per minute. They protect shared capacity so that a single customer's traffic spike cannot degrade service for everyone else. Dedicated endpoints are not rate limited by Orrery; their throughput is bounded by the replicas you provision instead.

Limits depend on your plan and usage tier. New Starter organizations begin at the lowest tier, and tiers rise automatically as you accumulate paid usage and a history of successful payments. Business and Enterprise organizations start at higher tiers. The limits page in the console shows your current tier, the limits for each model, and what is required to reach the next tier.

When a request exceeds a limit, Orrery responds with status code 429 and a Retry-After header indicating how many seconds to wait. Response headers on every successful request also report the remaining requests and tokens in the current window, so well-behaved clients can slow down before they hit the limit rather than after.

Clients should handle 429 responses with exponential backoff and jitter. Retry after the interval in the Retry-After header, double the wait after each further failure, and add a random delay so that many clients do not retry at the same moment. Retrying immediately in a tight loop only consumes more of the limit and prolongs the period of rejected requests.

Token limits count both input and output tokens. Because the output length is not known in advance, Orrery reserves the request's maximum output tokens against the limit when the request starts and releases the unused portion when it finishes. Setting a realistic maximum output length lets more concurrent requests fit within the same tokens per minute limit.

Quotas are different from rate limits. A quota is a cap on total resources, such as the maximum number of dedicated replicas, GPUs of a particular type, or concurrent fine-tuning jobs an organization may run. Quotas prevent runaway spending and accidental over-provisioning, and they apply to dedicated capacity where rate limits do not.

You can request higher limits or quotas from the limits page. Describe your expected traffic, the models involved, and when you need the increase. Most requests are approved within one business day; very large increases for scarce GPU types may require a capacity reservation or a conversation with our sales team about an Enterprise agreement.

Organizations can also set their own lower limits per project or per API key. This is useful for protecting a production budget from a development project, or for capping how much a single customer of your own application can consume. Self-imposed limits behave exactly like Orrery's limits and return the same 429 responses when exceeded.
