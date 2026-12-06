---
title: Single sign-on and SCIM provisioning
---

Organizations on the Business and Enterprise plans can require single sign-on for every member. Orrery supports SAML 2.0 and OpenID Connect, and works with common identity providers such as Okta, Microsoft Entra ID, Google Workspace, and OneLogin. Once single sign-on is enforced, members can no longer sign in with a password, and access is controlled entirely by your identity provider.

To configure SAML, an organization owner opens the security settings and copies Orrery's assertion consumer service URL and entity ID into a new application in the identity provider. The provider then supplies a metadata document containing its signing certificate and sign-in URL, which the owner uploads back to Orrery. A test login confirms the configuration before enforcement is switched on.

Domain verification proves that your organization controls an email domain. You add a DNS TXT record that Orrery provides, and once the record is detected, any user signing in with an address on that domain is routed to your identity provider. Verified domains also prevent people from creating personal Orrery accounts with company email addresses outside your organization's control.

SCIM provisioning keeps membership synchronized automatically. When your identity provider has SCIM enabled, creating a user there creates a matching Orrery member, and deactivating the user removes their access within minutes. This closes the common security gap where former employees keep access to tools because nobody remembered to remove them manually.

Groups pushed through SCIM can be mapped to Orrery roles. For example, an identity provider group named ml-platform might map to the deployer role, while a finance group maps to the billing viewer role. When a person moves between teams and their group membership changes in the identity provider, their Orrery permissions change with it, without any administrator touching Orrery directly.

Orrery uses a small set of built-in roles. Owners manage security settings and billing, admins manage members and projects, deployers create and change endpoints, developers call endpoints and view logs, and viewers have read-only access. Roles can be granted for the whole organization or for individual projects, so a contractor can be limited to a single project without seeing anything else.

Session lifetime is configurable. By default, a browser session lasts twelve hours before the user must authenticate again with the identity provider. Security teams can shorten this to as little as one hour, and can require re-authentication before sensitive actions such as creating API keys, changing roles, or disabling audit log export.

If your identity provider is unavailable, members cannot sign in to the console, though existing API keys keep working. For emergencies, owners can designate up to two break-glass accounts that are allowed to sign in with a password and hardware security key. Every break-glass sign-in triggers an alert to all owners and is recorded in the audit log.
