# Caching reads

A service that reads far more than it writes can answer most reads from memory.
This lesson covers the cache-aside pattern, how the hit rate sets the load on
the database, how to size a cache, and what to plan for when it empties or holds
stale data.

## Cache-aside

The application asks the cache first. On a miss it reads the database and stores
the answer in the cache for the next reader:

```text
read(key):
  value = cache.get(key)
  if value is missing:
    value = database.get(key)
    cache.set(key, value, ttl)
  return value
```

The cache holds copies, never the only copy. Losing it costs speed, not data.

## The hit rate

The hit rate is the share of reads the cache answers. The database sees only the
misses:

```text
database reads = reads × (1 − hit rate)
```

The comment service from the first lesson reads 2,300 times a second. At a 90%
hit rate the database sees 230 reads a second; at 99%, 23. Each extra nine
divides the database's load by ten, which is why a small cache in front of a
large database pays.

## Sizing

Reads are rarely spread evenly: a few records take most of them. Name the hot
set, the records that take most reads, and size the cache to hold it. Comments
on articles from the last week might take 90% of reads:

```text
hot set   7 days × 10,000,000 comments × 500 B = 35 GB
```

Thirty-five gigabytes fits in the memory of one large cache server, or a few
small ones. Leave room: a cache that is full evicts the least recently used
record to make space, and a cache too small for its hot set evicts records that
are about to be read again.

## Stale data

A cached copy is stale once the database changes. Two tools bound how long:

- A time to live (TTL) expires every entry after a fixed time, so no copy is
  older than that. It needs no code on the write path.
- Deleting the key when the record changes makes the next read fetch the new
  value. Delete rather than overwrite: two writers that overwrite in the wrong
  order leave the older value behind.

Most designs use both: delete on change, and a TTL to catch a delete that was
lost.

## When the cache fails

A restarted cache is empty, so for a while every read is a miss and the database
takes the full read rate, ten or a hundred times its usual load. Plan for it:
the database must survive the full rate, or the service must limit how fast
misses reach it.

A popular key that expires can send thousands of concurrent misses for the same
record to the database at once, a stampede. Collapse them: the first miss
fetches the value, and the others wait for its answer instead of fetching it
themselves.

```exercise
shortener-cache
```
