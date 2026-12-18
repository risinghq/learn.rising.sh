# Survive a celebrity link

A celebrity posts a short link. For the next hour it gets 200,000 redirects a
second, fifty times the rest of the service together.

| Part        | Setup                                              |
| ----------- | -------------------------------------------------- |
| App servers | 20, behind the load balancer                       |
| Cache       | Redis cluster, 6 nodes, about 100,000 reads/s each |
| Cache entry | key `link:<code>`, TTL 60 s                        |
| Database    | one read takes 5 ms, about 15,000 reads/s in total |

Fill in each section of `design.md`, then check your design against the points
under `## Check` and tick each one.
