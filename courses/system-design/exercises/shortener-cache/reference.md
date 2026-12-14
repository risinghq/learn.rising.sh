# URL shortener: caching

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## What the cache holds

The key is the code and the value is the long URL; a redirect needs nothing
else. Entries live for 24 hours. A missing code is cached too, as "not found",
for 5 minutes, so a client that scans random codes cannot push every miss to the
database.

The cache is a Redis cluster beside the application servers. Each server reads
it with cache-aside: on a miss, it reads the database and stores the answer.

## Size

```text
hot set    100,000,000 links (30 days of new links)
entry      7 B code + about 100 B URL + about 100 B overhead ≈ 200 B
memory     100,000,000 × 200 B = 20 GB
```

An entry is smaller than the 500-byte record, because the cache keeps only the
code and the URL. With room for growth, three nodes of 16 GB hold it, and one
can fail without dropping the hit rate far.

## Database load

```text
hit rate   90%, from the 30-day hot set
average    4,000 × 0.1  = 400 reads per second
peak      12,000 × 0.1  = 1,200 reads per second
```

The key-value store handles 1,200 lookups a second across its nodes. Older links
that are opened often stay in the cache too, so the real hit rate is likely
higher.

## Failures

Deleting a link deletes its cache key in the same request, so it stops
redirecting at once. If that delete is lost, the 24-hour TTL ends it within a
day. Because redirects are `302`, browsers have not cached the link.

A cache node that restarts empty sends its share of the reads to the database:
with three nodes, a third of 12,000, 4,000 reads a second at peak. The database
is sized for that. Concurrent misses for one code are collapsed, so a popular
link that expires costs one database read, not thousands.
