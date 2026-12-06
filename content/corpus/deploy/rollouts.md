---
title: Rolling and canary deployments
---

Every change to an endpoint, whether a new model version, a different GPU pool, or updated serving parameters, is shipped as a deployment. Orrery never replaces all replicas at once. Instead, a rollout strategy decides how traffic moves from the old version to the new one, so a bad change affects as few requests as possible and can be reversed before most users notice anything.

The default strategy is a rolling deployment. Orrery starts a batch of new replicas, waits for them to pass readiness checks, routes traffic to them, and then retires an equal number of old replicas. The batch size defaults to twenty-five percent of the current replica count. Rolling deployments need little extra capacity and finish quickly, but every user may see the new version within minutes.

Canary deployments are slower and safer. A small slice of traffic, five percent by default, goes to the new version while the rest stays on the old one. Orrery compares error rate and latency between the two groups over an observation window. If the canary performs at least as well, traffic increases in steps; if it performs worse, the rollout pauses and waits for a decision.

Automatic rollback can be enabled for canary deployments. You define thresholds, such as an error rate above one percent or a median latency twenty percent worse than the baseline, and Orrery reverts all traffic to the previous version the moment a threshold is crossed. Rollbacks complete in seconds because the old replicas are still running throughout the canary window.

Readiness checks decide when a new replica may receive traffic. By default, a replica is ready once the model server responds to a health probe, but loading weights does not mean the model answers correctly. Add a warmup request that runs a real prompt through the model; the replica becomes ready only after that request succeeds, which catches broken weights and missing tokenizer files before users do.

Model versions are immutable. Uploading new weights creates a new version with its own identifier, and deployments reference a version rather than a mutable tag. This means a rollback always restores exactly the weights that were serving before, and the deployment history gives a complete record of which version served traffic at any moment.

Deployments can be gated by approval. When an endpoint is marked protected, a deployment pauses after the canary stage until someone with the deployer role approves it in the console or through the API. Teams commonly protect production endpoints this way while leaving staging endpoints to deploy automatically from their continuous integration pipelines.

Each deployment page shows a timeline of traffic split, error rate, and latency for both versions. Comparing the two curves is usually enough to decide whether to continue. When a rollout stalls, the timeline also shows which step is waiting, whether it is capacity in the GPU pool, a readiness check that keeps failing, or a pending approval.
