# Redirect availability and latency budget

## Availability of the path

> Multiply the four parts. What availability does the redirect have, and how
> many minutes a month is that down? Does it meet the target?

## What to change

> Change the design so the redirect meets 99.9%. Say what each change costs.

## Tail of the stats page

> What share of stats page loads waits on at least one shard slower than 50 ms?
> How would you cut it?

## Check

- [ ] The path as given is about 99.79%, about 90 minutes down a month, and
      misses the target.
- [ ] A cache failure sends reads to the database instead of failing the
      redirect.
- [ ] I checked that the database can take the reads the cache was absorbing.
- [ ] About 26% of stats page loads wait on a shard slower than 50 ms.
- [ ] I named a way to cut that tail, and what it costs.
