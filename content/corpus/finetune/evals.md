---
title: Evaluations and benchmarks
---

An evaluation measures how well a model performs on a fixed set of test cases. Orrery evaluations run a model version against an evaluation dataset, score every response, and report aggregate results. Running the same evaluation on the base model and on your fine-tuned versions shows whether fine-tuning actually helped, and by how much.

Build your evaluation set before you start fine-tuning, and never train on it. Evaluation cases should reflect real production inputs, including the hard and unusual ones, not only typical requests. Fifty to two hundred well-chosen cases are usually enough to distinguish a better model from a worse one with reasonable confidence.

Scoring methods depend on the task. Exact match works for classification and extraction, where there is one right answer. Numeric tolerance works for calculations. For open-ended writing, Orrery supports rubric grading, where a separate grader model scores each response against criteria you write, such as whether it answers the question, cites its sources, and stays within the requested length.

Grader models need checking too. Before trusting rubric grades, score a sample of responses yourself and compare your scores with the grader's. If they often disagree, rewrite the rubric to be more specific, adding examples of good and bad responses. A grader that disagrees with careful humans measures something other than the quality you care about.

Compare models on the same cases, not on averages alone. The comparison view lists each test case with both models' responses side by side, highlighting cases where one passed and the other failed. Reading the cases a fine-tuned model newly fails is often more informative than the headline score, since it reveals what the training damaged.

Public benchmarks are a starting point, not a decision. Leaderboard scores on general knowledge or coding benchmarks say little about performance on your specific task, and popular benchmarks may have leaked into a model's training data. Always confirm a model choice with an evaluation built from your own data before moving production traffic.

Evaluations can run automatically. Attach an evaluation to a fine-tuning job and it runs on every saved checkpoint, so you can choose the best checkpoint rather than simply the last one. Attach an evaluation to an endpoint's deployment gate and a new version must reach a minimum score before its canary stage can begin.

Track evaluation results over time. Each run is stored with the model version, evaluation dataset version, and grader configuration, and the history chart shows scores across versions. A slow downward trend across several releases is easy to miss when each release is compared only with the one before it.
