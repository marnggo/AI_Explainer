---
title: Encryption and key management
---

All data handled by Orrery is encrypted in transit and at rest. Connections to the API and console require TLS 1.2 or newer, with TLS 1.3 preferred, and internal traffic between Orrery services is encrypted with mutual TLS. There is no configuration that sends prompts, completions, or model weights across a network in plaintext.

At rest, stored data is encrypted with AES-256. This covers uploaded model weights, fine-tuning datasets, logged requests if logging is enabled, and backups. By default, the encryption keys are generated and managed by Orrery in a hardware-backed key management service, and are rotated automatically every year without any action from customers.

Enterprise customers can bring their own key. With customer-managed keys, Orrery encrypts your stored data with a key that lives in your own cloud key management service, and we must request permission to use it for every decryption. You can see every use of the key in your cloud provider's logs, and you can revoke our access at any time.

Revoking a customer-managed key is a deliberate kill switch. Within minutes of revocation, Orrery can no longer decrypt your stored weights, datasets, or logs, so endpoints using those weights stop serving once their replicas restart. This is irreversible for data whose key you destroy, so most organizations revoke access temporarily during an incident rather than deleting the key outright.

Envelope encryption keeps key usage efficient. Each object is encrypted with its own data key, and that data key is itself encrypted by your master key. Orrery only calls your key management service to unwrap data keys, not to process every byte, which keeps latency low and means key rotation does not require re-encrypting the stored objects themselves.

Prompts and completions are held in GPU memory only while a request is processing. They are not written to disk unless you enable request logging, and GPU memory is cleared between requests from different customers on shared pools. Disabling request logging is the simplest way to guarantee that inference content never touches persistent storage at all.

Secrets that your custom containers need, such as tokens for a private model registry, are stored in Orrery's secret manager rather than in environment variables baked into images. Secrets are encrypted with your organization's key, injected into replicas at startup, and never shown again in the console after creation, though they can be replaced or deleted.

Our encryption practices are reviewed in our annual SOC 2 Type II audit and our ISO 27001 certification. Reports are available to customers under a non-disclosure agreement through the trust center. Security questionnaires frequently ask about key rotation intervals and customer-managed key support, and the trust center includes pre-filled answers to the most common ones.
