# Replicas and shards

One database server has a limit on its disk, its memory and the requests it
answers. This lesson covers two ways past it: copies of the data, called
replicas, and slices of the data, called shards. They solve different problems,
and a large system usually has both.

## Replicas

A replica is a full copy of the data on another machine. Writes go to one
primary and flow to its replicas; reads can go to any of them.

- Replicas add read capacity: three copies answer three times the reads.
- They add availability: when the primary fails, a replica takes over.
- They do not add write capacity or storage. Each machine still holds all the
  data and takes every write.
- A replica lags the primary by a short time, so a read from one may miss a
  write that finished a moment ago. Read from the primary when that matters.

Count replicas in the storage. The shortener's 3 TB of links is 9 TB with three
copies.

## Shards

A shard holds one slice of the data. A shard key, a field of each record, picks
the slice, so a record lives on exactly one shard. Each shard holds a fraction
of the data and takes a fraction of the writes, so the system grows by adding
shards.

```text
shard = hash(code) mod number of shards
```

A shard is usually also replicated, so a three-shard system with three copies
each has nine machines.

## Pick the key

A good shard key has three properties:

- Many distinct values, so the slices are small and even.
- An even spread of requests. A key that sends most traffic to one value makes a
  hot shard, and that machine is the limit again.
- Every common query names it, so one request goes to one shard. A query without
  the key must ask every shard.

The shortener's queries all name the code, and codes are random, so `code` is a
good key. Sharding by creation date would put every new write, and most reads,
on the newest shard.

## Hash or range

A hash spreads keys evenly and loses their order. A range keeps the order: a
shard owns "codes from `a` to `f`". Ranges suit queries such as "everything from
last week"; a hash suits point lookups by key, as here.

## Adding a shard

With `hash(code) mod N`, changing N from 8 to 9 moves almost every record to a
new shard, a huge copy while serving traffic. Consistent hashing places shards
and keys on a ring, and a key belongs to the next shard around it. A new shard
takes a slice from its neighbours and moves about 1/N of the data. Systems that
shard for you, such as Cassandra and DynamoDB, do this.

## Size by the scarce resource

Work out which limit you reach first: storage, writes or reads. Divide the total
by what one node safely holds, leaving room to grow, and take the largest
answer.

```text
data with replicas   9 TB
usable per node      1.2 TB     (2 TB disk, filled to 60%)
nodes                9 / 1.2 = 7.5, so 8
```

Eight nodes can take 12,000 reads a second with ease, so storage decides the
size, not traffic.

```exercise
shortener-shards
```
