# Redirect availability and latency budget

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Availability of the path

```text
0.9999 × 0.9995 × 0.999 × 0.9995  ≈ 0.99790
down per month   0.0021 × 43,200 min ≈ 91 min
```

The target allows 43 minutes, so the path misses it by more than double. Every
part is better than 99.9% on its own; chaining four of them is what loses.

## What to change

- Make the cache optional. When Redis times out, the app server reads the
  database and still redirects. Redis leaves the chain, and the path becomes
  0.9999 × 0.9995 × 0.9995 ≈ 99.89%, about 48 minutes. Close, still short. The
  cost: while Redis is down the database takes every read, about 4,000 a second
  on average and 12,000 at peak, so it must be sized for that or the app must
  shed load.
- Run two app servers behind the load balancer. A request fails only when both
  are down: 1 − 0.0005² ≈ 99.99998%. The path becomes 0.9999 × 0.9999998 ×
  0.9995 ≈ 99.94%, about 26 minutes. The cost is a second server and keeping no
  state on either.
- A database replica that takes over on failure would bring the path to about
  99.99%. It costs a second copy of 3 TB and a failover that must be tested, so
  I would leave it for a later target.

## Tail of the stats page

```text
all 30 fast        0.99³⁰ ≈ 0.740
at least one slow  1 − 0.740 ≈ 26%
```

A quarter of page loads take longer than 50 ms, though each shard is slow only
1% of the time. To cut it:

- Hedge: if a shard has not answered within its 95th percentile, send the same
  read to its replica and take the first answer. This costs about 5% more reads.
- Keep a running total per link, updated as clicks arrive, so the page reads one
  row instead of 30 shards. This costs a write per click and a total that can
  lag by a few seconds.
