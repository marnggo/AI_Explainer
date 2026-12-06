---
title: Network isolation and private endpoints
---

By default, Orrery endpoints are reachable over the public internet through TLS-encrypted HTTPS, protected by API key authentication. For organizations that do not want inference traffic to cross the public internet at all, private endpoints expose a model only inside your own cloud network, with no public hostname that an attacker could even attempt to reach.

Private endpoints are built on cloud provider private connectivity, such as AWS PrivateLink, Azure Private Link, and Google Private Service Connect. You create an interface endpoint in your virtual private cloud that connects to Orrery's service, and traffic flows across the cloud provider's backbone network. Your security groups and network access control lists govern which workloads can reach it.

Once an endpoint is made private, its public hostname can be disabled entirely. Requests from the internet then fail at the network layer before reaching any authentication logic. Many security teams require this setting for endpoints that process customer data, because it removes an entire class of attack, credential stuffing and leaked keys used from outside the network.

Egress from model replicas is denied by default. A running model cannot open outbound connections to the internet, which prevents a compromised or malicious model from exfiltrating prompts or calling external services. If a custom container genuinely needs outbound access, for example to fetch a tokenizer at startup, administrators can allow specific destination hostnames.

Replicas from different customers never share a network namespace. On shared GPU pools, each replica runs in its own sandboxed container with a dedicated virtual network interface, and firewall rules block traffic between tenants. Dedicated pools go further, assigning whole machines to a single organization so that no other customer's workload runs on the same physical host.

Mutual TLS can be required for private endpoints. Your clients present a certificate issued by a certificate authority you upload, and Orrery rejects any connection without a valid client certificate before the request reaches the model. Mutual TLS is commonly combined with API keys, so that a request must come from an approved machine and carry valid credentials.

The console's network view lists every endpoint with its exposure: public, private, or both. Security reviews often start here, because a single overlooked public endpoint undermines an otherwise private architecture. Organization policies can forbid public endpoints entirely, in which case any attempt to create one is rejected with an explanation.

DNS for private endpoints resolves only inside your network. We provide a private hosted zone that you associate with your virtual private cloud, so application code keeps using the same Orrery hostname while traffic silently takes the private path. Testing from outside the network should fail to resolve, which is a quick way to confirm the configuration.
