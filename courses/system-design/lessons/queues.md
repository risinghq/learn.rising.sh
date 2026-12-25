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

## How busy a worker can be

Keeping up is not enough. Events arrive at random, so some arrive in clumps, and
a clump waits behind the events ahead of it. The busier the worker, the longer
the line a clump meets.

Guess first. A worker takes 20 ms per event. When it is busy 50% of the time, an
event is done 40 ms after it was published, on average. How long does that take
when the worker is busy 99% of the time?

1. About 80 ms.
2. About 400 ms.
3. About 2 seconds.

<details data-answer="3">
<summary>Result</summary>

The third. The worker is idle 1% of the time, and 20 ms / 0.01 = 2 s.

</details>

Drag the slider toward 100% and watch the wait.

```figure
queue-wait
```

For one worker with events arriving at random, the time from publish to done is
the service time divided by the share of time the worker is idle:

```text
time in system = service time / (1 − busy)

busy    50%   80%   90%   99%
time     2×    5×   10×  100×
```

A worker that takes 20 ms per event answers in 40 ms at 50% busy and in 2 s at
99%. Nothing got slower; the worker only got busier. A fixed service time halves
the waiting but keeps the same shape: the curve still turns up near full.

The count of events waiting follows from the rate and the time, by Little's law:
events in the system = arrival rate × time in system. At 12,000 events a second
and a 5 s delay, 60,000 events sit in the queue. So the age of the oldest event
shows trouble sooner than the length: a long queue at a high rate can be fine,
and an old event never is.

Size workers for the peak at 50% to 70% busy. Below that you pay for idle
machines; above it the wait climbs faster than the load. A pool of workers on
one queue waits less than a single worker at the same busy share, but its curve
turns up near full too.

## Batch the writes

A worker that writes each event to the database makes 12,000 writes a second at
peak. A worker that adds up 1,000 events in memory and saves the totals in one
batch makes 12 batch writes a second. Batching trades a delay of a few seconds
for a load a thousand times lower. Tell the queue the events are done only after
the batch is saved, or a crash loses every event still in memory.

## At least once

Most queues promise at-least-once delivery: an event reaches a worker, the
worker does the work, and then it tells the queue it is done. If the worker
crashes between the work and the acknowledgement, the queue sends the event
again, so the work happens twice.

Two ways to cope:

- Make the work idempotent: running it twice gives the same result as once. "Set
  the total to 41" is idempotent; "add one" is not.
- Give each event an id and keep the ids a worker has seen for the redelivery
  window, so a repeat is dropped. Save the id and the result in one transaction:
  a crash between the two brings the problem back.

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

## Where queues go wrong

- **Workers near full.** At 90% busy every event waits ten times its own work. A
  small rise in load then looks like an outage.
- **A timeout shorter than the work.** A queue hands an unacknowledged event out
  again after a visibility timeout. Work that runs longer than the timeout runs
  twice, and the copies add load at the worst time.
- **Work that is not idempotent.** Redelivery is normal, not rare. An "add one"
  worker counts a crash twice.
- **One event that always fails.** Without a try limit it goes back to the front
  forever. Move it to a dead-letter queue after a few tries.
- **Retention shorter than the outage.** Events older than the queue keeps are
  deleted, and nobody is told.
- **Order assumed.** Many queues deliver out of order, and redelivery breaks any
  order there was. Carry a time or a version in the event.
- **Alerts on length only.** A long queue at a high rate can be healthy. Alert
  on the age of the oldest event, and on workers that stopped reading.

```exercise
shortener-clicks
```

The next exercise starts from exports that were slow on Monday morning, while
the worker was working as fast as it could.

```exercise
monday-exports
```
