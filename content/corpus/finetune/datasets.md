---
title: Preparing training datasets
---

Fine-tuning teaches an existing model to behave the way your examples show. The quality of the result depends far more on the training dataset than on any setting you choose later. A few hundred carefully written examples that demonstrate exactly the behavior you want will usually beat tens of thousands of noisy examples scraped together from logs.

Datasets are uploaded as JSON Lines files, with one training example per line. For chat models, each example is a list of messages with roles, system, user, and assistant, and the model learns to produce the assistant turns. For completion models, each example is a prompt and the completion that should follow it. The dataset validator checks the format before any training begins.

Every example should match how the model will be used in production. Use the same system prompt, the same formatting, and inputs of the same length and style that real users send. A model fine-tuned on short, tidy questions often performs poorly on long, messy real queries, because it never saw anything like them during training.

Hold back a validation split. Orrery uses ten percent of your examples for validation by default, never training on them, and reports validation loss throughout the run. If training loss keeps falling while validation loss starts to rise, the model is memorizing the training examples rather than learning the general pattern, which is called overfitting.

Deduplicate before uploading. Repeated examples carry extra weight in training and push the model toward copying them word for word. The validator reports exact duplicates and near-duplicates, and also flags examples that appear in both the training and validation splits, which would make validation scores look better than they really are.

Balance the dataset across the behaviors you care about. If ninety percent of examples are one type of request, the model will become very good at that type and may get worse at the others. Count examples per category before training, and write additional examples for the categories that are underrepresented rather than duplicating existing ones.

Label quality matters more than label quantity. Review a random sample of assistant responses yourself before training, looking for errors, inconsistent tone, and answers that contradict each other. One reviewer working through two hundred examples will catch most systematic problems, such as a template that produced a wrong answer hundreds of times.

Datasets are versioned. Uploading a corrected file creates a new dataset version rather than replacing the old one, and every training job records exactly which version it used. This makes it possible to reproduce a model later, or to explain how a particular checkpoint was trained when its behavior is questioned.
