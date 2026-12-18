# Redirect availability and latency budget

## Availability of the path

> Multiply the four parts. What availability does the redirect have, and how
> many minutes a month is that down? Does it meet the target?

0.9999 × 0.9995 × 0.999 × 0.9995 ≈ 99.79%, about 91 minutes a month. It misses
the 43-minute target.

## What to change

> Change the design so the redirect meets 99.9%. Say what each change costs.

- On a Redis timeout, read the database. The database must take 12,000 reads a
  second at peak.
- Two app servers. Path ≈ 99.94%, about 26 minutes.

## Tail of the stats page

> What share of stats page loads waits on at least one shard slower than 50 ms?
> How would you cut it?

1 − 0.99³⁰ ≈ 26%. Hedge slow shard reads to a replica, for about 5% more reads.

## Check

- [x] The path as given is about 99.79%, about 90 minutes down a month, and
      misses the target.
- [x] A cache failure sends reads to the database instead of failing the
      redirect.
- [ ] I checked that the database can take the reads the cache was absorbing.
- [x] About 26% of stats page loads wait on a shard slower than 50 ms.
- [x] I named a way to cut that tail, and what it costs.
