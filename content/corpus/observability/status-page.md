---
title: Status page and incident communication
---

The Orrery status page reports the health of every platform component in every region: the API, the console, serverless models, dedicated endpoints, fine-tuning, and billing. It is hosted on separate infrastructure from the platform itself, so it remains available even during a major outage, which is exactly when customers need it most.

Components show one of four states: operational, degraded performance, partial outage, or major outage. A component is marked degraded when latency or error rates exceed normal levels but most requests still succeed, and in partial outage when a significant share of requests fail in some regions. The page also shows ninety days of history for each component.

When an incident is declared, the incident commander publishes an initial status update within fifteen minutes. The first update states what is affected, which regions, and when the next update will be posted. Updates follow at least every thirty minutes until the incident is resolved, even if there is no new information, because silence during an outage erodes trust faster than bad news.

Customers can subscribe to status updates by email, SMS, Slack, RSS, or webhook. Subscriptions can be filtered to the components and regions you use, so a team serving only from Europe is not notified about an Asia Pacific issue. Webhook subscribers receive structured JSON, which some customers feed into their own status pages and alerting.

Your own applications can expose incident information to your users. The status API returns current component states in machine-readable form, so an application can show a banner when Orrery is degraded instead of letting users experience unexplained errors. Pair this with client-side retries and fallbacks for the best user experience during an incident.

Scheduled maintenance is announced on the status page at least seven days in advance. Announcements describe the maintenance window, affected components, and expected impact, which for most maintenance is none. Changes that could interrupt service are scheduled in each region's lowest-traffic hours and rolled out region by region rather than everywhere at once.

Incident communication follows a template. Each update includes the current impact in plain language, what the team is doing about it, any action customers should take, and the time of the next update. Technical root cause is usually not included during the incident itself, since early guesses are often wrong; it comes later in the postmortem.

After resolution, the incident remains visible on the status page with its full update history. For incidents affecting availability commitments, the final update links to the service credit process. A written postmortem is published for every major outage, usually within five business days, and linked from the incident entry.
