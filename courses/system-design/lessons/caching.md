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

## How skew sets the hit rate

How few records take most reads has a common shape. Rank the records by reads,
and the record at rank r gets reads in proportion to 1/rˢ. With s near 1, the
second record gets half the reads of the first and the hundredth gets a
hundredth. Links, videos and words in a text all come out close to this.

Guess first. A service has a million links, and s = 1. The cache holds the 1% of
links that are read most. What share of the reads does it answer?

1. About 1%.
2. About 20%.
3. About 70%.

<details data-answer="3">
<summary>Result</summary>

The third. The top 10,000 links take 68% of the reads.

</details>

```figure
zipf-cache
```

With a million links and s = 1, a cache of the top 1% answers 68% of reads, and
a cache of the top 10% answers 84%. Each tenfold step in size adds about the
same 16 points, so the first gigabytes buy the most. When reads are flatter (s =
0.8) the same 1% answers only 36%; when steeper (s = 1.2), 91%.

The curve is for a cache that always holds the most-read records. An LRU cache
holds the most recent ones and does a little worse: in a simulation of two
million reads at s = 1, an LRU holding 1% answered 59%, against 68%. Measure the
hit rate on real traffic before sizing to a curve.

## Stale data

A cached copy is stale once the database changes. Two tools bound how long:

- A time to live (TTL) expires every entry after a fixed time, so no copy is
  older than that. It needs no code on the write path.
- Deleting the key when the record changes makes the next read fetch the new
  value. Delete rather than overwrite: two writers that overwrite in the wrong
  order leave the older value behind.

Most designs use both: delete on change, and a TTL for what the delete misses.
The delete itself can get lost. Or a slow reader fetches the old value just
before the change and stores it just after the delete, and the old value is
back.

## When the cache fails

A restarted cache is empty, so for a while every read is a miss and the database
takes the full read rate, ten or a hundred times its usual load. Plan for it:
the database must survive the full rate, or the service must limit how fast
misses reach it.

A popular key that expires can send thousands of concurrent misses for the same
record to the database at once, a stampede. Collapse them: the first miss
fetches the value, and the others wait for its answer instead of fetching it
themselves.

A key can be too hot for one cache node. A cluster spreads keys across nodes,
but each key lives on one of them, and one node serves on the order of 100,000
reads a second. A link read 200,000 times a second overloads its node, whatever
the size of the cluster. Two fixes spread it: a small cache inside each app
server, which keeps the hottest keys for a second or two, or copies of the key
under several names (`k#1` to `k#8`) on different nodes, with each reader
picking one at random.

## Where caches go wrong

- **No plan for an empty cache.** A restart or a new deploy makes every read a
  miss until the hot set is back.
- **A stampede on a popular key.** Every concurrent miss fetches the same
  record. Collapse them, or refresh the key shortly before it expires.
- **A hot key.** One record takes more reads than one node serves.
- **Stale reads after a write.** A user changes a link and still sees the old
  target for up to the TTL, unless the write deletes the key.
- **A cache sized by guess.** A cache smaller than its hot set evicts records
  about to be read again. Read the hit rate off the curve, or off real traffic,
  before buying memory.

```exercise
shortener-cache
```

The next exercise puts one link under far more load than the rest.

```exercise
celebrity-link
```
