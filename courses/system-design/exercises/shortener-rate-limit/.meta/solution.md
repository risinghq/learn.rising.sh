# URL shortener: rate limiting

## Who and how many

Count by API key, or by IP address when anonymous. 60 links a minute per key,
since the database takes 120 writes a second at peak.

## How it counts

A token bucket in Redis, shared by all 10 servers, updated by one atomic script.

## Memory

1,000,000 clients × 100 B = 100 MB.

## What the client sees

A 429 with Retry-After. When Redis is down the limiter fails open, because
creating links is the job and the database is the last guard.

## Check

- [x] I named the key I count: an API key, an IP address or both.
- [x] I gave a number for the allowance and the reason it is that number.
- [x] My counters live in one store that all 10 servers share, and the update is
      atomic.
- [x] I worked out the counters' memory for 1 million clients.
- [x] A refused client gets a 429 and is told when to retry.
- [x] I said whether the limiter fails open or closed when its store is down,
      and why.
