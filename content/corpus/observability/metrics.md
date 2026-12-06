---
title: Metrics and dashboards
---

Every endpoint publishes a standard set of metrics at ten-second resolution. These include request rate, error rate by status code, time to first token, total latency, tokens generated per second, queue depth, replica count, and GPU utilization. Metrics are retained for fifteen months, long enough to compare this year's seasonal peaks with last year's.

Latency metrics are reported as percentiles rather than averages. The median, ninetieth, and ninety-ninth percentiles each tell a different story: the median describes a typical request, while the ninety-ninth percentile shows the slowest one in a hundred, which is often what users complain about. An average hides both, because a few very slow requests are diluted by many fast ones.

Time to first token deserves its own attention for streaming applications. It measures how long a user waits before any text appears, and is dominated by queueing and the model processing the prompt. Total latency adds the time spent generating every output token. A chat interface can feel fast with a long total latency as long as the first token arrives quickly.

The endpoint dashboard arranges these metrics into four rows: traffic, errors, latency, and saturation. This follows a widely used method for monitoring services. When something looks wrong, read the rows from top to bottom: a change in traffic often explains a change in saturation, which in turn explains a change in latency or errors.

Custom dashboards combine metrics from several endpoints. You can chart the error rate of every production endpoint on one panel, or compare the latency of two model versions side by side. Dashboards are shared across the organization and can be pinned to a project's home page so that the team sees the same view during standups and incident calls.

Metrics can be exported to your own monitoring system. Orrery exposes a Prometheus-compatible scrape endpoint per project and supports push export to Datadog, Grafana Cloud, and New Relic. Exported metrics carry labels for endpoint, model version, region, and replica, so you can build the same breakdowns in the tools your on-call engineers already use.

Applications can attach their own labels to requests with a metadata header. A label such as feature equals summarize or customer tier equals premium is attached to the metrics produced by that request, so dashboards can show latency and token usage per product feature. Keep label values to a small fixed set; unique values per user create too many series to chart.

Cardinality limits protect dashboard performance. Each project may have up to ten thousand active metric series, and labels that would exceed the limit are dropped with a warning in the metrics settings. If you need per-user analysis, export request logs to a data warehouse instead of encoding user identifiers in metric labels.
