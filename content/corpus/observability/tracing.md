---
title: Distributed tracing
---

A trace follows a single request through every component that handled it. For an Orrery inference request, the trace shows time spent at the global router, waiting in the replica queue, processing the prompt, generating each batch of output tokens, and streaming the response back. Traces answer the question that metrics cannot: where did the time go for this particular slow request?

Orrery supports the W3C Trace Context standard. If your application sends a traceparent header with its request, Orrery continues that trace, and its spans appear inside your application's trace in your own tracing backend. This shows model latency in context, next to your database queries, retrieval steps, and other service calls.

Spans are exported using OpenTelemetry. Configure an OTLP endpoint and credentials in the project's observability settings, and Orrery sends spans for traced requests to your collector. Jaeger, Honeycomb, Datadog, Grafana Tempo, and any other OpenTelemetry-compatible backend can receive them without custom integration code.

Sampling controls how many requests are traced. Tracing every request at high volume is expensive and rarely useful, so the default samples one percent of requests, plus every request that fails or exceeds the latency threshold you set. This tail-based approach keeps the interesting traces, the slow and failed ones, while discarding most of the uneventful ones.

Each span carries attributes describing the request: model version, region, replica, input token count, output token count, and whether the prompt prefix was served from cache. Filtering traces by these attributes often reveals the cause of slowness quickly, for example showing that every slow request had an unusually long prompt or landed on one particular replica.

Prompt and completion text are not included in spans by default, since traces are often stored in systems with broader access than production data. You can opt in to recording truncated prompts in trace attributes for debugging, and the setting can be limited to staging projects so that production content never reaches your tracing backend.

Retrieval-augmented applications benefit most from end-to-end traces. A single user question may trigger an embedding call, a vector search, a reranking call, and a generation call. Viewing them in one trace shows whether a slow answer was caused by the model or by the retrieval steps before it, which is easy to misjudge from separate dashboards.

Traces link to logs and metrics. From a slow span, you can jump to the replica's logs at that moment, or to the endpoint's latency chart with the trace's time marked. When a trace is attached to an incident, the link is preserved in the incident timeline, so the evidence remains available during the postmortem review later.
