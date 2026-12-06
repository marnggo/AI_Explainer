---
title: Hyperparameters and LoRA adapters
---

Hyperparameters are the settings that control how training proceeds, as opposed to the weights that training learns. Orrery chooses sensible defaults for every base model, and most fine-tuning jobs succeed without changing any of them. Adjust hyperparameters only after a first run shows a specific problem, such as overfitting or too little change in behavior.

The learning rate controls how large each update to the weights is. Too high and training becomes unstable, with loss jumping around or the model forgetting general abilities it had before. Too low and the model barely changes. Orrery expresses learning rate as a multiplier on the base model's recommended value, so a multiplier of one is a safe starting point.

Batch size is the number of examples processed before each weight update. Larger batches produce smoother, more stable training but fewer updates per epoch. The default batch size scales with dataset size. For small datasets, smaller batches give the model more updates to learn from, which can matter when there are only a few hundred examples.

LoRA rank sets the capacity of the adapter. A rank of eight or sixteen is enough for most style and format changes, such as always answering in a particular structure or tone. Higher ranks, such as sixty-four, let the adapter learn more complex new behavior, at the cost of slightly more memory and a greater risk of overfitting small datasets.

LoRA alpha scales the adapter's influence on the model's output, and is usually set to twice the rank. The target modules setting chooses which layers receive adapters. Applying adapters to all attention and feed-forward layers gives the best results for most tasks, while attention-only adapters train faster and suit lighter changes.

Warmup gradually increases the learning rate over the first steps of training, which avoids large destabilizing updates while the optimizer is still gathering statistics. The default warmup covers the first three percent of steps. After warmup, the learning rate decays smoothly toward zero by the end of training, following a cosine schedule.

Change one hyperparameter at a time and compare runs with the same evaluation. If a model overfits, first reduce epochs, then lower the learning rate, then reduce LoRA rank. If a model changes too little, increase epochs or learning rate. Changing several settings at once makes it impossible to tell which one caused the improvement or the regression.

Hyperparameter sweeps automate this comparison. A sweep launches several jobs with different values for one or two settings, runs the same evaluation on each, and ranks the results. Sweeps multiply training cost by the number of jobs, so restrict them to small models or LoRA training, and to the settings most likely to matter.
