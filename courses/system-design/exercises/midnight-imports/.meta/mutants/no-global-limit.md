# Midnight imports

## What happened

> Work out the load in the first second, how far over the database it is, and
> why no limit refused it.

400 × 60 = 24,000 creations in the first second, 200 times the 120 the database
takes. Each key sent exactly its 60 a minute, so no per-key check failed.

## New limits

> Design the limit per key and the limit for all keys together. Show the most
> creations the database can see in any one second under them.

Per key: a bucket of 60 refilling 1 a second. Global: a bucket of 20 refilling
100 a second, so the worst second is 20 + 100 = 120.

## Retries

> Say what a refused import does next, so that 400 imports do not come back in
> the same second, and how long the night's imports take to finish.

429 with a random `Retry-After` of 1 to 30 s; the client doubles its wait after
each refusal. 24,000 / 100 = 240 s, four minutes.

## Check

- [x] 400 keys × 60 = 24,000 creations arrive in the first second, 200 times
      what the database takes.
- [x] Each key stayed inside its 60 a minute, so no per-key limit could refuse
      them.
- [x] My limit per key is a token bucket with a stated size and refill rate.
- [ ] I added a global limit whose worst second, burst plus refill, stays at or
      under 120.
- [x] A refused request gets a 429 with a `Retry-After` spread at random, and
      the client waits longer after each refusal.
- [x] I worked out how long the 24,000 creations take at the global rate.
