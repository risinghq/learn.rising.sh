# URL shortener: sharding

## The shard key

The code. Every request names it, and random codes spread data and writes
evenly.

## Placement

Hash the code onto a ring of nodes with virtual positions; the application
server goes straight to the owner.

## Nodes

9 TB with three copies over 1.2 TB per node needs 8 nodes. Traffic needs 1.
Storage decides: 8.

## Growth and hot keys

A ninth node takes about 1/9 of the data from its neighbours. A viral link is
held by the cache, so its shard sees one read when the entry expires.

## Check

- [x] My shard key is the code, and I said why it spreads writes and reads
      evenly.
- [x] A request names the key, so it goes to one shard.
- [x] I counted the three copies in the storage, 9 TB.
- [x] I worked out the nodes from storage and from traffic and took the larger.
- [x] Adding a node moves about 1/N of the data, not nearly all of it.
- [x] I said how one very popular link is served without overloading its shard.
