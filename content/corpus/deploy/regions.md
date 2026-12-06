---
title: Regions and failover
---

Orrery operates in six regions: two in North America, two in Europe, and two in Asia Pacific. Each endpoint is deployed to one or more regions that you choose. Serving from a region close to your users cuts network latency, which matters most for interactive chat where the time to the first token shapes how responsive an application feels.

A single-region endpoint is the simplest option and the cheapest. Its replicas are spread across at least two availability zones inside the region, so the failure of one data center building does not take the endpoint down. For many applications, zone redundancy within one region is enough, and the extra cost and complexity of serving from several regions is not justified.

Multi-region endpoints run replicas in two or more regions behind one global hostname. Requests are routed to the nearest healthy region based on the caller's location. Each region autoscales independently, because traffic peaks follow the sun: European replicas scale up in the European morning while North American replicas are still at their overnight minimum.

Failover is automatic. Orrery health-checks every region continuously, and if a region stops answering or its error rate crosses a threshold, the global router sends new requests to the next nearest region within about thirty seconds. In-flight streaming responses in the failed region are interrupted, so clients should retry idempotent requests on connection errors.

Failover only helps if the surviving regions have enough capacity. When one region absorbs another region's traffic, its autoscaler must add replicas quickly, and GPU capacity may be tight during a wide outage. For critical endpoints, set minimum replica counts in each region high enough that any single region can carry a meaningful share of peak load on its own while it scales.

Region pinning restricts where requests are processed. A pinned endpoint never routes traffic outside its allowed regions, even during failover. Pinning is used when contracts or regulations require processing to stay inside a geography, for example within the European Union. A pinned endpoint with only one region gives up automatic failover entirely, so pin to at least two regions where possible.

Model weights are replicated to every region an endpoint uses before deployment begins. Large models can take several minutes to copy, which is why adding a new region to an existing endpoint is not instant. The console shows replication progress per region, and the new region only starts receiving traffic after its replicas pass readiness checks.

You can test failover without waiting for an outage. The drain region action removes a region from the global router for a period you choose, sending its traffic elsewhere exactly as a real failure would. Running a drain during a quiet period each quarter confirms that the remaining regions scale correctly and that your clients retry the way you expect.
