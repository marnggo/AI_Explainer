---
title: Audit logs
---

The audit log records every action that changes your organization's configuration or accesses sensitive settings. Each entry captures who acted, which identity they used, the action taken, the resource affected, the source IP address, and the time. Entries are immutable: not even organization owners can edit or delete them, which makes the log trustworthy evidence during an investigation.

Recorded actions include sign-ins and failed sign-in attempts, role changes, member invitations and removals, API key creation and revocation, endpoint deployments, changes to network exposure, single sign-on configuration changes, and exports of data. Inference requests themselves are not audit events, because their volume would overwhelm the log; request logging is configured separately.

Audit entries are retained for one year on Business plans and seven years on Enterprise plans. The console offers a searchable view filtered by actor, action type, resource, and time range. A common first step in an investigation is filtering by a single API key or member to reconstruct exactly what that identity did during a suspicious window.

Most security teams stream audit events into their own security information and event management system. Orrery supports continuous export to Splunk, Datadog, Elastic, and any HTTPS webhook, as well as hourly batch export to an object storage bucket you own. Exports deliver events within a minute of the action, so detection rules in your own tooling can react quickly.

Some events are flagged as high risk and can trigger alerts. These include disabling single sign-on enforcement, creating an owner, making a private endpoint public, using a break-glass account, and turning off audit export. Owners can route high-risk alerts to email, Slack, or a paging service, so a dangerous change is noticed even outside business hours.

Disabling audit log export is itself logged and alerted. An attacker who gains administrative access often tries to cover their tracks by turning off monitoring first, so Orrery requires re-authentication for this action and notifies every owner immediately. The export cannot be disabled silently, and the gap in delivered events is visible in your own systems.

Each audit entry includes a request identifier that links to related events. For example, a deployment entry links to the API call that started it and the approval that allowed it to continue. Following these links lets an investigator see the whole chain of actions behind a change instead of piecing it together from timestamps alone.

Auditors frequently ask for evidence of access reviews. The access review report lists every member, service account, and API key with its role, last activity date, and who granted it. Exporting this report each quarter and recording which access was removed is a simple way to satisfy the periodic review controls in SOC 2 and ISO 27001.
