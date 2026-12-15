# Queues and background work

Some work does not need to finish before the user gets an answer. A queue lets a
request hand that work over and return at once; separate workers do it later.
This lesson covers what to put on a queue, how to size one, and what to plan for
when a message arrives twice or never.

## Do it later

A redirect has 50 ms. Counting the click in a database inside those 50 ms puts
the counting on every click's critical path, and a slow counter slows every
redirect. Counting the click can wait a few seconds, as long as it is not lost.

The request writes a short message, an event, to a queue and returns. A worker
reads the event and does the work:

```text
redirect:  look up the code -> publish { code, time } -> answer 302
worker:    read events -> add them up -> write the totals
```

The two sides now run at their own pace. A slow worker makes a backlog, and the
redirect does not notice.

## Size the queue

Three numbers decide it:

```text
event size      100 B
publish rate    4,000 a second on average, 12,000 at peak
per day         4,000 × 86,400 × 100 B ≈ 35 GB
```

If the workers can handle more than the peak, the backlog stays near zero. When
workers fall behind, the backlog grows at the difference. At 4,000 events a
second coming in and none going out, a queue gains 14 million events an hour. So
the queue must keep its events for longer than the worst outage you plan to
survive, and the workers must be able to catch up: a worker that handles twice
the average rate drains one hour of backlog in one hour.

## Batch the writes

A worker that writes each event to the database makes 12,000 writes a second at
peak. A worker that adds up 1,000 events in memory and writes one total per link
makes 12 writes a second. Batching trades a delay of a few seconds for a load a
thousand times lower.

## At least once

Most queues promise at-least-once delivery: an event reaches a worker, the
worker does the work, and then it tells the queue it is done. If the worker
crashes between the work and the acknowledgement, the queue sends the event
again, so the work happens twice.

Two ways to cope:

- Make the work idempotent: running it twice gives the same result as once. "Set
  the total to 41" is idempotent; "add one" is not.
- Give each event an id and keep the ids a worker has seen for the redelivery
  window, so a repeat is dropped.

For a click counter a rare double count may be fine. For a payment it never is.
Say which one you are building.

## Messages that always fail

One malformed event that a worker cannot process would be retried forever and
block the ones behind it. After a few failed tries, move it to a separate
dead-letter queue, alert on its size, and let the rest flow.

## When to leave it synchronous

A queue adds a system to run and a delay to explain. Keep the work in the
request when the user needs its result in the answer, such as the new short code
from a `POST`, or when the work is as cheap as the queue would be.

```exercise
shortener-clicks
```
