---
title: API keys and service accounts
---

Applications authenticate to Orrery endpoints with API keys sent in the Authorization header. Every key belongs either to a member or to a service account, and inherits that identity's permissions. Keys are shown exactly once when created; Orrery stores only a salted hash, so a lost key cannot be recovered and must be replaced with a new one.

Service accounts are non-human identities intended for production systems. Unlike a member's personal key, a service account key keeps working when the person who created it leaves the company. Create one service account per application or environment, grant it the narrowest role that works, and name it after the system that uses it so audit entries are easy to interpret.

Keys can be scoped more tightly than their owner's role. A scope can restrict a key to specific endpoints, to read-only operations, or to inference calls only, with no access to deployment or configuration APIs. A key used by a public-facing web backend, for example, should be able to call one endpoint and nothing else, which limits the damage if the key ever leaks.

Every key can carry an expiry date, and organizations can require one. Security teams commonly set a maximum lifetime of ninety days for service account keys. Orrery emails the key's owner fourteen days before expiry, and the console lists keys that are about to expire so that rotation can be planned rather than discovered through a production outage.

Rotation without downtime uses two keys at once. Create a new key, deploy it to your application alongside the old one, confirm in the key usage view that traffic has moved to the new key, and then revoke the old key. Revocation takes effect globally within sixty seconds, and requests using a revoked key receive a 401 response.

Leaked keys are detected automatically in many cases. Orrery participates in secret scanning programs with major code hosting platforms, so a key pushed to a public repository is reported to us and revoked within minutes. The key's owner and all organization owners receive an email explaining where the key was found and which key replaced it, if any.

IP allowlists add a network condition to key authentication. When an allowlist is set on a key or service account, requests are accepted only from the listed address ranges, even if the key itself is valid. This is useful for backend services with fixed egress addresses, but impractical for keys used from laptops or mobile clients whose addresses change.

Never embed API keys in browser or mobile application code, where any user can extract them. Instead, call Orrery from your own backend, or issue short-lived tokens through the token exchange API. Short-lived tokens last fifteen minutes, are limited to one endpoint, and are safe to hand to a browser because a stolen token expires quickly.
