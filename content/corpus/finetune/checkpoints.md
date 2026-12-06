---
title: Checkpoints and model versions
---

A checkpoint is a snapshot of model weights saved during training. Orrery saves a checkpoint at the end of every epoch by default, and you can request more frequent checkpoints for long jobs. Each checkpoint records the training step, the training and validation loss at that point, and any evaluation scores computed on it.

Checkpoints let you choose the best moment in training rather than accepting the final result. Validation loss and evaluation scores often peak before training ends, and later checkpoints may be overfit. Pick the checkpoint with the best evaluation score on your own test cases, not simply the lowest training loss, since training loss always improves as the model memorizes more.

Promoting a checkpoint turns it into a model version in the registry. Versions are immutable and have stable identifiers that deployments reference. Unpromoted checkpoints are kept for thirty days after the job finishes and then deleted automatically, which keeps storage costs low while leaving time to evaluate them all.

The model registry organizes versions into models. A model such as support-assistant might contain a dozen versions trained over several months, each with its lineage, evaluation history, and deployment history. The registry shows which version is serving on each endpoint, so it is always clear what is live.

LoRA checkpoints are small, often a few hundred megabytes, because they contain only the adapter weights. At serving time, Orrery loads the adapter on top of the shared base model. Several LoRA adapters trained on the same base model can be served from one endpoint, with each request selecting its adapter, which is much cheaper than one endpoint per fine-tuned model.

Versions can be exported. You can download the weights of any version you trained, in standard safetensors format, for use outside Orrery, subject to the license of the base model. Exported LoRA adapters include a configuration file naming the base model they require, so they can be loaded correctly by common open-source serving tools.

Deleting a version requires that no endpoint is using it. The registry blocks deletion of versions referenced by any deployment, including the previous version kept for rollback. Once deleted, a version's weights are removed from storage within twenty-four hours, while its lineage record and evaluation history remain for reference.

Name and describe versions as you promote them. A short description of what changed, for example retrained with two hundred additional refund examples, saves considerable confusion months later when someone needs to know why version nine behaves differently from version eight and the person who trained it has moved on.
