---
title: Running fine-tuning jobs
---

A fine-tuning job takes a base model and a dataset version and produces a new model version trained on your examples. Jobs are created from the console or the API by choosing the base model, the training and validation datasets, and the training method. Orrery schedules the job onto a training GPU pool and reports progress as it runs.

Two training methods are available. Full fine-tuning updates every weight in the model and can produce the largest behavior changes, but it requires more GPU memory and produces a full-size copy of the model. Low-rank adaptation, usually called LoRA, trains a small set of additional weights while freezing the original model, and is faster, cheaper, and sufficient for most tasks.

The job page charts training loss and validation loss at every evaluation step. Loss should fall steeply at first and then flatten. If validation loss flattens early, more epochs will not help much; if it rises while training loss keeps falling, the job is overfitting and an earlier checkpoint is likely to perform better than the final one.

Epochs control how many times the model sees each training example. The default is three epochs for small datasets and one epoch for large ones. Very small datasets of under one hundred examples may need more epochs to have any effect, but they are also the most prone to overfitting, so watch validation loss closely.

Jobs are billed per GPU hour while training runs, and the job creation form shows an estimated cost and duration before you start. Estimates depend on dataset size in tokens, number of epochs, base model size, and training method. LoRA jobs on small models often finish in under an hour, while full fine-tuning of large models can take a day.

Jobs can be cancelled at any time, and you are billed only for the GPU time used up to cancellation. Checkpoints saved before cancellation remain available, so cancelling a job that is clearly overfitting still leaves you with the earlier, better checkpoint. Failed jobs that fail because of a platform error are not billed.

Training runs in isolated environments. Your dataset is mounted read-only into the training container, the container has no outbound internet access, and both the container and its scratch storage are destroyed when the job finishes. Only the resulting checkpoints and the training metrics are kept, stored in your organization's model registry.

When a job completes, its final checkpoint becomes a model version that can be evaluated and deployed like any other. Fine-tuned versions record their lineage: the base model, dataset version, training method, and hyperparameters used. Deploying a fine-tuned model to an endpoint follows the same rolling or canary deployment process as any other model version.
