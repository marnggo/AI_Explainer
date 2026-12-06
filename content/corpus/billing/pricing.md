---
title: Pricing and plans
---

Orrery offers three plans: Starter, Business, and Enterprise. Starter is pay-as-you-go with no monthly fee and is designed for individuals and early prototypes. Business adds team features, single sign-on, and higher default limits for a flat monthly platform fee per organization. Enterprise is priced by contract and includes dedicated capacity, customer-managed keys, and a named support engineer.

Usage is billed separately from the plan fee. Dedicated endpoints are billed per replica per second of runtime, at an hourly rate that depends on the GPU type. Serverless endpoints for popular open models are billed per million tokens instead, with separate prices for input tokens and output tokens, because generating output costs more compute than reading input.

Per-second billing means you pay only while replicas exist. A replica that runs for ninety seconds during a traffic burst costs ninety seconds of its hourly rate, with a one-minute minimum per replica start. Endpoints that scale to zero cost nothing while idle, which makes them inexpensive for development, but each wake-up incurs a cold start and the one-minute minimum.

Token prices for serverless models are listed on the pricing page and quoted per million tokens. Input tokens are typically priced at one quarter to one third of output tokens. Cached input, where the same prompt prefix is reused across requests, is billed at a further discount, so applications with long shared system prompts pay much less than the raw token count suggests.

Choosing between dedicated and serverless is mostly a question of volume. Serverless is cheaper at low and unpredictable volumes because you pay nothing when idle. Above a few hundred million tokens per day on one model, a dedicated endpoint running at high utilization usually costs less per token, and it also gives you control over the model version and serving settings.

Storage is billed per gigabyte per month for uploaded model weights, fine-tuning datasets, and retained request logs. The first fifty gigabytes are included on Business plans. Fine-tuning jobs are billed per GPU hour used during training, and evaluation runs are billed like ordinary inference on the endpoint that performs them.

Plan changes take effect immediately. Upgrading from Starter to Business prorates the platform fee for the remainder of the month, and downgrading takes effect at the end of the current billing period so that you keep paid features until then. Usage charges are never prorated, since they are calculated from what you actually consumed.

The cost explorer in the console breaks spending down by project, endpoint, model, and day. It also forecasts the month-end total based on recent usage. Comparing cost per million tokens across endpoints in the cost explorer is the quickest way to spot an endpoint running on a larger GPU pool than its traffic justifies.
