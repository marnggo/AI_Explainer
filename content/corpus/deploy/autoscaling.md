---
title: Autoscaling inference endpoints
---

Every Orrery endpoint runs on a pool of replicas, and the autoscaler decides how many replicas exist at any moment. It watches request concurrency per replica rather than CPU usage, because GPU inference is usually limited by how many requests a model server can batch at once. When concurrency climbs above the target you set, new replicas are scheduled within seconds; when it falls, idle replicas drain and shut down.

The main setting is target concurrency, which defaults to four in-flight requests per replica. Lower values give each request more GPU headroom and better latency, while higher values pack more work onto each replica and lower cost. For chat models with long generations, start at two. For short embedding or classification calls, values of sixteen or more are common because each request finishes quickly.

Minimum and maximum replica counts put hard bounds on scaling. A minimum of zero lets an endpoint scale down completely when no traffic arrives, which saves money on development endpoints but adds a cold start to the first request. Production endpoints usually keep at least two replicas warm so that a single node failure never leaves the endpoint unable to serve traffic while a replacement boots.

Scale-up is deliberately aggressive and scale-down is deliberately patient. The autoscaler adds replicas as soon as the concurrency average over fifteen seconds exceeds the target, but waits five minutes of sustained low load before removing any. This asymmetry prevents flapping, where replicas are created and destroyed repeatedly during bursty traffic, wasting the time each replica spends downloading weights and warming up.

Sudden traffic spikes are absorbed in two layers. First, each replica holds a short request queue, so brief bursts wait a few hundred milliseconds instead of failing. Second, the autoscaler provisions additional replicas in parallel rather than one at a time. If the spike exceeds your maximum replica count, queued requests eventually time out with a 503 response, so set the maximum with your largest expected peak in mind.

You can schedule capacity ahead of predictable peaks. A scaling schedule raises the minimum replica count during a time window, for example weekday business hours or the hour before a product launch, and lowers it afterwards. Scheduled minimums combine with reactive autoscaling, so the endpoint starts the window already warm and can still grow further if traffic exceeds what you planned.

The autoscaling panel on each endpoint shows replica count, in-flight requests, and queue depth on one timeline. When latency rises, check whether the replica count was pinned at its maximum during that period. A flat line at the ceiling means the endpoint needed more capacity than you allowed, while a rising count with high latency usually means replicas were still warming up.

Autoscaling settings can be changed without redeploying the model. Updates apply to the running endpoint within a minute and are recorded in the endpoint history alongside deployments. We recommend changing one setting at a time and watching a full traffic cycle before tuning further, since target concurrency and replica bounds interact in ways that are easy to misread from a single busy hour.
