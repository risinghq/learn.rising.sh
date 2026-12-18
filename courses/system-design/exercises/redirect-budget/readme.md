# Budget the redirect

A redirect passes through four parts, one instance of each. Their measured
availability over a month:

| Part          | Availability |
| ------------- | ------------ |
| Load balancer | 99.99%       |
| App server    | 99.95%       |
| Redis cache   | 99.9%        |
| Database      | 99.95%       |

The target for redirects is 99.9% over a 30-day month, at most 43 minutes down.

A stats page shows a link's clicks. It asks 30 shards in parallel and waits for
all of them. Each shard answers within 50 ms 99% of the time.

Fill in each section of `design.md`, then check your design against the points
under `## Check` and tick each one.
