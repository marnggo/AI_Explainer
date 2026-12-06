---
title: GPU pools and instance types
---

A GPU pool is the set of machines an endpoint's replicas are scheduled onto. Each pool has a single accelerator type, such as an 80 gigabyte H100, a 48 gigabyte L40S, or a 24 gigabyte L4, and a fixed number of GPUs per replica. Choosing the pool is the most important deployment decision you make, because it determines which models fit, how fast they generate tokens, and what each replica costs per hour.

Start by checking memory. A model's weights must fit in GPU memory with room left for the key-value cache that grows with context length and batch size. As a rough rule, a seven billion parameter model in sixteen-bit precision needs about fourteen gigabytes for weights alone. Seventy billion parameter models need multiple GPUs per replica, which Orrery handles with tensor parallelism across the GPUs in one machine.

Smaller accelerators are often the better value. An L4 replica costs a fraction of an H100 and serves small models with excellent latency, especially for embeddings, rerankers, and classifiers. Reserve the largest GPUs for models that genuinely need the memory or the throughput. The deployment wizard estimates tokens per second for each pool so you can compare cost per million tokens instead of cost per hour.

Quantization changes which pools a model fits on. Serving weights in eight-bit or four-bit formats roughly halves or quarters memory use, letting a model move to a cheaper accelerator or freeing memory for larger batches. Quality loss is usually small for eight-bit formats and noticeable for some tasks at four bits, so run your evaluation suite on the quantized variant before switching production traffic.

Pools are regional, and capacity for the newest accelerators is sometimes constrained. If a deployment cannot obtain GPUs, it stays in a pending state and the console shows which pool is exhausted. You can list fallback pools in priority order, and the scheduler will place replicas on the first pool with available capacity, which keeps an endpoint serving during shortages at the cost of some performance variation.

Dedicated pools reserve machines for your organization alone. Shared pools place your replicas on machines that may also run other customers' replicas, isolated at the container and GPU level. Dedicated pools give predictable performance and are required for some compliance programs, while shared pools are cheaper and scale up faster because capacity is drawn from a much larger fleet.

Each replica reports GPU utilization, memory used, and tokens generated per second. Utilization consistently below thirty percent usually means the pool is larger than the model needs, or target concurrency is set too low to keep the GPU busy. Memory close to one hundred percent with rising latency suggests the key-value cache is under pressure, and a larger accelerator or shorter maximum context will help.

You can move an endpoint between pools without downtime. Orrery starts replicas on the new pool, waits until they pass health checks, shifts traffic over, and then drains the old replicas. The move counts as a deployment, so it appears in the endpoint history and can be rolled back with one click if latency or error rates look worse afterwards.
