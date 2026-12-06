---
title: Postmortems and incident review
---

A postmortem is a written review of an incident, produced after it is resolved, that explains what happened, why, and what will change to prevent a repeat. Orrery writes a postmortem for every incident that affected customers, and we encourage customers to do the same for their own incidents involving models in production.

Postmortems are blameless. They assume that everyone involved acted reasonably given the information they had, and look for weaknesses in systems, tooling, and processes rather than individual mistakes. Blame makes people hide information, and an incident review without honest information cannot find real causes or prevent the next failure.

A postmortem begins with a timeline. It lists, with timestamps, when the problem started, when it was detected and how, when responders were engaged, each mitigation attempted, and when service was restored. The incident timeline in Orrery collects alerts, deployments, chat messages, and status updates automatically, so the draft timeline is mostly written before the review begins.

The timeline exposes the key intervals: time to detect, time to engage, and time to mitigate. Long detection usually means an alert was missing or too slow. Long engagement points to paging or escalation problems. Long mitigation suggests that responders lacked a runbook, a rollback path, or the access they needed during the incident.

Root cause analysis looks for contributing factors rather than a single cause. A failed deployment might involve a configuration change, a missing readiness check that would have caught it, and a canary stage that was skipped to save time. Fixing only the configuration would leave the other two factors waiting to combine again with some future change.

Every postmortem ends with action items. Each item has an owner, a due date, and a priority, and addresses one contributing factor. Good action items are specific, such as adding a warmup request to the readiness check on all production endpoints, rather than vague intentions to be more careful during deployments.

Action items are tracked to completion. Orrery's incident tooling links each item to a ticket in your issue tracker and shows the review's open items on the incident page. A postmortem whose action items are never completed has documented a problem without reducing the risk of it happening again.

Review meetings should be short and focused. The incident commander circulates the draft in advance, and the meeting is used to correct the timeline, agree on contributing factors, and confirm owners for action items. Publishing postmortems widely within the organization spreads lessons to teams who run similar systems and would otherwise learn them the hard way.
