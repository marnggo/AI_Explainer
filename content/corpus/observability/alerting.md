---
title: Alerting rules and on-call
---

Alerting rules watch metrics and notify people when something needs attention. A rule has a metric query, a condition such as error rate above two percent, a duration the condition must hold, and a severity. The duration matters: requiring the condition to hold for five minutes filters out brief blips that resolve on their own and would otherwise page someone for nothing.

Good alerts describe symptoms users feel, not causes. Alert on high error rates, slow time to first token, and requests failing with 503 responses, because those mean users are affected right now. High GPU utilization, by contrast, is not an emergency by itself; it is useful on a dashboard but makes a poor page, since a busy GPU is often a healthy one.

Severity decides how an alert is delivered. Critical alerts page the on-call engineer through PagerDuty, Opsgenie, or Orrery's own paging app, and repeat until acknowledged. Warning alerts post to a team chat channel without waking anyone. Informational alerts only appear in the alert history. Matching severity to real urgency is the single biggest factor in keeping on-call sustainable.

Service level objectives provide a better basis for alerts than fixed thresholds. Define an objective such as 99.5 percent of requests succeeding within two seconds over thirty days, and Orrery tracks the remaining error budget. Burn-rate alerts fire when the budget is being consumed fast enough to run out early, catching both sudden outages and slow, steady degradation.

On-call schedules are managed in Orrery or synchronized from your paging provider. Each schedule defines rotations, handoff times, and escalation steps. If the primary on-call engineer does not acknowledge a critical alert within ten minutes, it escalates to the secondary, then to the team lead, so that no critical page goes unanswered.

Every alert should link to a runbook. A runbook is a short document describing what the alert means, how to confirm the impact, and the first steps to mitigate it, such as rolling back the last deployment or adding replicas. Alerts with runbooks are resolved much faster at three in the morning, when the responder may not know the system well.

Alert fatigue is a reliability risk. When engineers receive many alerts that require no action, they start ignoring all of them, including the real ones. Review alert history monthly: delete rules that never led to action, raise thresholds on noisy ones, and merge duplicates that fire together. The goal is that every page is both urgent and actionable.

Maintenance windows silence alerts during planned work. When you schedule a window for an endpoint, matching alerts are suppressed for its duration and resume automatically afterwards. Windows are recorded in the alert history, so it is always clear later whether an alert was missed or deliberately silenced during the change.
