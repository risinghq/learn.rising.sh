# Celebrity link

## Where the load lands

> Follow one second of the 200,000 reads. Which part takes them, how much over
> its limit is it, and what happens each time the key expires?

One Redis node takes 200,000 reads a second, twice its limit. Each expiry sends
200,000 × 0.005 = 1,000 reads to the database at once.

## Fix

> Change the design so the hour passes without an outage. Say what each change
> costs.

A 1 s cache in each app server: 20 reads a second reach Redis. Collapse misses
per server, so at most 20 fetches per expiry. Links can be 1 s staler; targets
rarely change.

## Check

- [x] All 200,000 reads a second land on the one cache node that holds the key,
      twice what it serves.
- [x] When the key expires, about 1,000 reads miss before the first fetch
      returns, and all of them reach the database.
- [x] My fix spreads the hot key's reads beyond one cache node.
- [x] My fix lets at most one read per server fetch an expired key.
- [x] I said how stale the link can be under my fix, and why that is acceptable.
