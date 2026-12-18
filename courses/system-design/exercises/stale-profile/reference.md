# Stale profile

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Why the old profile

The primary answers the save before the replicas apply it. The reload goes to a
replica, and if the replica is behind, it returns the old profile. At 50 ms of
lag a reload rarely lands in the gap. During the 2:00 backup a replica falls up
to 20 s behind, so almost every reload within 20 s of a save sees the old one.

## Where reads go

Every read on the primary does not fit:

```text
all reads on the primary    8,000 + 300 writes = 8,300 a second   > 5,000
```

Only the user who saved needs their save at once. Route their reads to the
primary for 60 s after a save, longer than the worst lag; everyone else reads
from the replicas.

```text
reads after a save     300 saves × 5 reads = 1,500 a second
primary                300 writes + 1,500 reads = 1,800      36% busy
replicas               (8,000 − 1,500) / 2 = 3,250 each      65% busy
```

A tighter rule waits for position: the save returns its position in the
primary's log, and a read goes to a replica only once the replica has applied
that position. It keeps the primary lighter, at the cost of tracking positions
per user.

## When the primary stops

The promoted replica has only what it had applied. During the backup that can be
20 s behind: up to 300 × 20 = 6,000 saves the app reported as done are lost, and
users would see older profiles than the one they saved.

```text
copy          synchronously to one replica, asynchronously to the other
cost          each save waits one round trip, about 1 ms in one region
failover      promote the synchronous replica only
backup        run it on the asynchronous replica
alert         when either replica is more than 5 s behind
```
