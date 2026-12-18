# Midnight imports

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## What happened

```text
first second     400 keys × 60 = 24,000 creations
database         120 a second
over by          24,000 / 120 = 200 times
```

Each key sent 60 in its minute, exactly its allowance, so every per-key check
passed. The limits were never meant to add up: 2,000 keys × 60 a minute is 2,000
a second on paper, against 120 a second of database. On an ordinary night the
keys do not move together. At midnight 400 of them did.

The database queued what it could not take, requests timed out, and every client
retried exactly 1 s later. Each second brought back the failures of the second
before, so the load never fell below what the database takes until the clients
gave up.

## New limits

```text
per key    token bucket of 60, refill 1 a second
global     token bucket of 20, refill 100 a second
worst second at the database    20 + 100 = 120
```

The bucket per key keeps one client from taking the rest's share. It allows the
same 60-link import at once, so honest customers notice no change. The global
bucket protects the database. It leaves the 120 a second for creations alone; if
other writes share the database, lower the global rate by their share.

## Retries

A request the global bucket refuses gets a 429 with `Retry-After` drawn at
random between 1 and 30 seconds, not the same number for everyone. The client
doubles its wait after each refusal and adds its own random part. The 400
imports then return spread across half a minute instead of in one second.

```text
work         24,000 creations
rate         100 a second through the global bucket
time         24,000 / 100 = 240 s, four minutes
```

Four minutes of steady progress replaces six minutes of none. Telling customers
to start their import at a random minute after midnight would cut the queue
further, but the limits must hold whether they do or not.
