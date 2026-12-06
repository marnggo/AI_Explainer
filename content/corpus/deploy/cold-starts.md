---
title: Cold starts and model loading
---

A cold start is the delay between Orrery deciding a new replica is needed and that replica serving its first request. It has three parts: scheduling the replica onto a machine with a free GPU, pulling the container image, and loading the model weights into GPU memory. For small models the whole process takes under twenty seconds, while large models can take several minutes.

Weight loading usually dominates. Orrery caches model weights on local NVMe drives in each GPU pool, so a replica scheduled onto a machine that has already served your model loads from local disk at several gigabytes per second. Replicas landing on a machine without the cached weights must fetch them from regional object storage first, which is several times slower.

Weight caching is automatic for any model version deployed in the last seven days. You can also prefetch weights to a pool before a deployment by using the warm cache action, which is useful before a launch or a scheduled traffic peak. Prefetched weights stay cached as long as the model version is referenced by any endpoint.

Scale-to-zero endpoints always pay a cold start on the first request after an idle period. Orrery holds that request in a queue while a replica starts, so the caller receives a slow response rather than an error, provided the client timeout is long enough. Set client timeouts above your model's measured cold start time, which is shown on the endpoint overview page.

Container image size also matters. Orrery's standard serving images are preloaded on every machine, so endpoints using them skip the image pull. Custom containers must be pulled on first use in each pool; keeping custom images small, ideally under five gigabytes, and avoiding bundling weights inside the image keeps this step short.

Compiled kernels can add time after weights load. Some serving engines compile or autotune GPU kernels for each new batch shape on first use, which makes the first few requests slower than the rest. Enabling the warmup request in your readiness check runs these compilations before the replica receives real traffic, so users never see the slow first calls.

To measure cold starts, look at the replica lifecycle chart on the endpoint page. It breaks every replica start into scheduling, image pull, weight load, and warmup phases. If scheduling is slow, the GPU pool is short of capacity; if weight loading is slow, the weights were not cached; and if warmup is slow, the serving engine is compiling kernels.

The most reliable way to avoid cold starts on a latency-sensitive endpoint is to never scale to zero. Keep a minimum of one or two replicas warm, use a scaling schedule to raise that minimum ahead of known peaks, and let the autoscaler handle the rest. The cost of one idle replica is usually far smaller than the cost of slow first impressions.
