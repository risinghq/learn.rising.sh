# Celebrity link

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Where the load lands

```text
reads on the key's node   200,000/s against about 100,000/s
misses per expiry         200,000/s × 0.005 s = 1,000 reads
database during expiry    1,000 reads in 5 ms
```

The cluster hashes `link:<code>` to one node, so that node takes all 200,000
reads a second, twice what it can serve. Its queue grows, its other keys slow
down with it, and timeouts turn into misses that go to the database.

Every 60 seconds the key expires. In the 5 ms until the first fetch writes it
back, about 1,000 reads miss and each one reads the database: a burst at 200,000
reads a second, thirteen times what the database serves.

## Fix

- Add a cache inside each app server for keys read more than, say, 1,000 times a
  second, with a 1 s TTL. Each of the 20 servers then asks Redis for the link
  once a second: 20 reads a second instead of 200,000. The cost is a little
  memory per server and a link that can be one second staler than Redis.
- Collapse misses in each server: the first miss for a key fetches it, and the
  others wait on that fetch. With the local cache, at most 20 fetches reach
  Redis per second, and an expiry in Redis sends at most 20 reads to the
  database.
- Refresh the Redis key in the background a few seconds before it expires, so
  readers never see it missing.

A link changed by its owner takes up to 61 s to reach every reader: 60 s in
Redis unless the write deletes the key, then 1 s in the local caches. A short
link's target rarely changes, so a second of staleness costs nothing here.

Copying the key under eight names on different Redis nodes would also spread the
reads, at 25,000 a second per node. The local cache does more with less: it
takes the load off the network as well.
