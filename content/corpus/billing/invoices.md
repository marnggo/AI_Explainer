---
title: Invoices and payment methods
---

Orrery bills monthly in arrears. On the first day of each month, an invoice is issued for the previous month's platform fee and usage charges. Starter and Business invoices are charged automatically to the payment method on file, while Enterprise invoices are typically paid by bank transfer with thirty-day payment terms set out in the order form.

Accepted payment methods are credit and debit cards, SEPA direct debit in Europe, ACH debit in the United States, and bank transfer for Enterprise contracts. Owners and members with the billing admin role can add or replace payment methods in the billing settings. When several methods are on file, the default method is charged first and the others act as backups.

Each invoice lists usage by line item, grouped by project and then by product: dedicated replica time per GPU type, serverless tokens per model, fine-tuning GPU hours, and storage. A downloadable CSV contains the same data at daily granularity, which finance teams use to allocate costs to internal departments or customers.

Tax is calculated from the billing address and tax identifier on your account. Organizations in the European Union that provide a valid VAT number are invoiced under the reverse charge mechanism. Sales tax is applied in United States jurisdictions where it is required. Tax details must be added before an invoice is issued, as finalized invoices cannot be edited.

Purchase order numbers can be added to invoices. If your accounts payable team requires a purchase order reference, enter it in the billing settings and it appears on every future invoice until changed. You can also add a billing contact email address so invoices reach your finance team directly rather than only the account owner.

If a payment fails, Orrery retries the charge after three, five, and seven days and emails billing contacts after each attempt. Service continues normally during this period. If the invoice is still unpaid after fourteen days, new deployments are blocked, though existing endpoints keep serving, and after thirty days endpoints are paused until the balance is settled.

Past invoices are available for download as PDF documents for the full life of the account. Each invoice has a unique number, the legal entity that issued it, and a payment status. Receipts for card payments are issued separately once the charge succeeds, and both documents can be forwarded automatically to an accounting inbox.

Billing disputes should be raised within sixty days of the invoice date. Open a billing ticket from the invoice page, describe the charge you believe is incorrect, and include the endpoint or project involved. Our billing team reviews usage records and responds within two business days, issuing a credit note if a charge was made in error.
