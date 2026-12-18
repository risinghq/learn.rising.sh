# Stale profile

Users of a social app edit their profile, save, and reload the page. Some of
them see the old profile and save again. Most reports come between 2:00 and 2:30
at night. Someone proposes sending every read to the primary.

| Part        | Setup                                                      |
| ----------- | ---------------------------------------------------------- |
| Database    | one primary and two replicas, copied asynchronously        |
| Each server | answers 5,000 queries a second, kept under 70%: 3,500      |
| Traffic     | 8,000 reads and 300 writes a second                        |
| Lag         | 50 ms most of the day, up to 20 s during the 2:00 backup   |
| After save  | a user makes about 5 more reads in the next minute         |
| Failover    | a replica is promoted automatically when the primary stops |

Fill in each section of `design.md`, then check your design against the points
under `## Check` and tick each one.
