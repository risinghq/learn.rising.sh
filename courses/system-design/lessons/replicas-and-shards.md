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

## Replica lag

Most replicas copy asynchronously: the primary answers the write, then ships it.
The lag is usually a few milliseconds and grows when a replica is busy, such as
during a backup or a long query, to seconds or minutes.

Two things break when the lag grows:

- **Your own write disappears.** A user saves a change, reloads, and the reload
  reads a replica that has not applied it yet. The fix is called
  read-your-writes: send that user's reads to the primary for a while after
  their write, or to a replica only once it has applied the write's position in
  the log.
- **A failover loses writes.** If the primary dies, the promoted replica holds
  only what it had applied. At 300 writes a second and 20 s of lag, that is
  6,000 writes the system told users it saved. Synchronous copying to one
  replica closes the gap at the cost of one round trip per write.

Send only the reads that need fresh data to the primary. Sending them all puts
the whole read load back on one machine.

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

Guess first. Eight shards are full, so you add a ninth, and the rule becomes
`hash(code) mod 9`. What share of the records has to move to another shard?

1. About 1 in 9, to fill the new shard.
2. About half.
3. About 8 in 9.

<details data-answer="3">
<summary>Result</summary>

The third. A record stays only when its hash leaves the same remainder for 8 and
for 9, which happens for about 1 in 9.

</details>

With `hash(code) mod N`, changing N from 8 to 9 moves almost every record to a
new shard, a huge copy while serving traffic. Consistent hashing places shards
and keys on a ring, and a key belongs to the next shard around it. A new shard
takes a slice from its neighbours and moves about 1/N of the data. Systems that
shard for you, such as Cassandra and DynamoDB, do this.

```figure
hash-ring
```

A key keeps its shard under mod N only when its hash gives the same remainder
for both counts, which happens for about 1 key in N. So going from N − 1 to N
moves (N − 1)/N of the keys:

```text
mod N, 8 → 9 shards       89% of keys move    8 TB of the 9 TB copied
ring, 8 → 9 shards        about 11% move      1 TB copied
```

The ring has a catch. With one point per shard, the gaps between points are
uneven, and one shard can own three times its share while another owns almost
nothing. Give each shard many points, called virtual nodes: with 100 each, the
fullest of 9 shards holds about 1.2 times its share. A new shard's 100 points
also take small slices from every other shard, so no single neighbour gives up a
large one.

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

## Where replicas and shards go wrong

- **A hot key.** One viral link sends all its traffic to one shard, however even
  the rest are. Cache it in front, or copy that one key to several places.
- **Resharding with mod N.** Adding one shard copies almost all the data. Use a
  ring with virtual nodes, or start with many more shards than machines and move
  whole shards.
- **A query without the key.** "Links created by this user" when the key is the
  code asks every shard and waits for the slowest. Keep a second table keyed by
  what that query names.
- **A join or transaction across shards.** Two records on two shards cannot be
  updated together without a slow protocol. Choose a key that keeps records
  changed together on one shard.
- **Reading your own write from a replica.** The user sees the old value and
  saves again. Route their reads to the primary for a while after a write.
- **Failover onto a lagging replica.** Writes users were told succeeded are
  gone. Copy synchronously to one replica, or fail over only to a replica that
  has caught up.
- **Storage counted once.** Three copies of 3 TB is 9 TB, before indexes and
  room to grow.

```exercise
shortener-shards
```

The next exercise starts from users who saved their profile, reloaded the page
and saw the old one.

```exercise
stale-profile
```
