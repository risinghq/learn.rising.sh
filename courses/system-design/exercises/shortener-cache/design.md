# URL shortener: caching

## What the cache holds

> The key, the value and the TTL, and where the cache sits between the servers
> and the database.

## Size

> The hot set in links and in bytes, and the memory the cache needs.

## Database load

> The reads per second the database sees at your hit rate, on average and at
> peak.

## Failures

> How a deleted link stops redirecting, and what the database sees when the
> cache restarts empty.

## Check

- [ ] I named the cache key, its value and its TTL.
- [ ] My cache size follows from the hot set, about 100 million links.
- [ ] I worked out the database's reads per second from my hit rate.
- [ ] A deleted link stops redirecting within a time I stated.
- [ ] I said how the database survives a cache that restarts empty.
