# URL shortener: caching

## What the cache holds

Key: the code. Value: the long URL. TTL: 24 hours. Cache-aside in a Redis
cluster.

## Size

100,000,000 links × 200 B = 20 GB.

## Database load

4,000 × 0.1 = 400 reads a second, 1,200 at peak.

## Failures

A delete removes the cache key; the TTL ends a lost delete within a day. A
restarted node sends a third of the reads to the database, which is sized for
it, and concurrent misses for one code are collapsed.

## Check

- [x] I named the cache key, its value and its TTL.
- [x] My cache size follows from the hot set, about 100 million links.
- [x] I worked out the database's reads per second from my hit rate.
- [x] A deleted link stops redirecting within a time I stated.
- [x] I said how the database survives a cache that restarts empty.
