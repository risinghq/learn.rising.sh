# URL shortener: click counts

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Recording a click

The redirect looks up the code, publishes `{ code, time }` to a queue and
answers `302`. Publishing is a write to a local broker's buffer and takes about
a millisecond, so the redirect keeps its budget. The count is not on the
redirect's path: a slow counter cannot slow a click. If the queue is unreachable
the redirect still answers, and the click is not counted: for a click count that
is an acceptable loss, and for a payment it would not be.

## The queue

```text
event      code 7 B + time 8 B + framing ≈ 100 B
rate       4,000 a second on average, 12,000 at peak
per day    4,000 × 86,400 × 100 B ≈ 35 GB
peak       12,000 × 100 B = 1.2 MB a second
```

A Kafka topic with a few partitions takes 1.2 MB a second with ease. It keeps
events for three days, about 105 GB, so a weekend outage of the workers loses
nothing.

## The workers

A worker reads a batch of events, adds them up in memory by code and day, and
writes one increment per link to the database. A batch holds 1,000 events or one
second of them, whichever comes first.

```text
12,000 events a second / batch of 1,000 events ≈ 12 batches a second
```

Each batch touches at most 1,000 links, and many events hit the same popular
link, so the database sees 12 write statements a second, not 12,000. The counts
trail the clicks by about a second.

## Failures

The queue delivers at least once, so a worker that crashes after writing and
before acknowledging gets the same batch again. The increments are not
idempotent. Each batch has an id, and the worker writes it in the same
transaction as the totals: if the id is already there, it skips the batch.
(Skipping the check would overcount by the clicks of one batch after a crash, a
rare error that a daily click count could tolerate. Say that choice.)

With the workers down for an hour, the queue grows by

```text
4,000 × 3,600 = 14,400,000 events ≈ 1.4 GB
```

which it holds easily. When the workers return they need to go faster than the
incoming rate. Ten workers that each handle 5,000 events a second take 50,000,
so the backlog of 14.4 million drains at about 46,000 a second net, in about
five minutes.
