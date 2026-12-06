# Preset questions

Each `##` heading is a question. The text below it is a hand-written answer, grounded only in the cited passages.
Cite passages as [[chunk-id]]; the build script turns them into [1]..[5] by retrieval rank and fails if a cited
passage is not in the question's top 5.

## What happens when a sudden traffic spike hits my model?

On a dedicated endpoint, Orrery absorbs a spike in two layers: each replica queues brief bursts for a few hundred milliseconds, while the autoscaler starts extra replicas in parallel [[deploy-autoscaling-04]]. If the spike exceeds your maximum replica count, queued requests eventually fail with a 503, so size that maximum for your largest expected peak [[deploy-autoscaling-04]]. Serverless models work differently: rate limits cap requests and tokens per minute so one customer's spike cannot degrade service for everyone else [[billing-rate-limits-00]].

## How do I rotate an API key without downtime?

Use two keys at once: create a new key, deploy it alongside the old one, confirm in the key usage view that traffic has moved, then revoke the old key, which takes effect globally within sixty seconds [[security-api-keys-04]]. Plan ahead, because a key is shown only once when created and cannot be recovered later [[security-api-keys-00]].

## How can I tell if a training job is overfitting?

Watch the two loss curves: if training loss keeps falling while validation loss starts to rise, the model is memorizing its examples instead of learning the pattern [[finetune-datasets-03]]. When that happens, an earlier checkpoint will usually perform better than the final one [[finetune-training-jobs-02]], and cancelling the job still leaves you that earlier checkpoint [[finetune-training-jobs-06]].
