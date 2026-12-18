# Midnight imports

Last night at 00:00 the shortener stopped creating links for six minutes. Each
of 400 customers runs a nightly import that starts at midnight and sends 60 new
links as fast as it can. Every import stayed inside its limit.

| Part     | Setup                                                    |
| -------- | -------------------------------------------------------- |
| Database | takes 120 link creations a second                        |
| API keys | 2,000 active, each with a fixed window of 60 a minute    |
| Imports  | 400 of the keys, 60 links each, all starting at 00:00:00 |
| Clients  | retry a failed request after exactly 1 s                 |

Fill in each section of `design.md`, then check your design against the points
under `## Check` and tick each one.
