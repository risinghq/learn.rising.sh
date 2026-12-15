# URL shortener: sharding

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## The shard key

The key is the code. Every operation, a redirect or a create, names a code, so
each goes to one shard. Codes are random, so 6 billion distinct values fall
evenly over the shards and so do the writes. A key such as the creation date
would put every new write on the newest shard.

## Placement

The shard is found from a hash of the code placed on a ring of nodes, with many
virtual positions for each node so the load evens out. Any application server
hashes the code and sends the request straight to the owning node. The store
(DynamoDB or Cassandra) does this itself.

## Nodes

```text
storage   3 TB × 3 copies = 9 TB;  one node holds 2 TB × 60% = 1.2 TB;  9 / 1.2 = 7.5, so 8
reads     1,200 a second at peak;  one node handles 5,000;  1 node
writes    120 a second, with three copies ≈ 360 node-writes a second;  1 node
```

Storage decides: 8 nodes. Traffic is a small part of their capacity, so a node
failing leaves the rest with ease.

## Growth and hot keys

Adding a ninth node takes slices of the ring from its neighbours and moves about
1/9 of the data, and the cluster serves traffic while it copies. A `hash mod N`
placement would have moved about 8 in 9 records.

One viral link is one key, so one shard would take all its opens. But a cache
already holds that link, and the cache serves its reads, so the shard sees about
one read when the entry expires, not thousands a second. The cache is the
protection against a hot key.
