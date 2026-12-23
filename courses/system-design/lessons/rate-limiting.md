# Rate limiting

A service shares its capacity between all its clients, so one client that sends
too much takes it from the rest. A rate limit caps what one client may do in a
period and answers the excess with an error. This lesson covers who to count,
two ways to count, and where the counters live.

You need the API design from the lesson on APIs, data and keys, and to know what
a status code is.

## What a limit protects

A limit has a reason, and the reason sets the number:

- Capacity: the database takes 120 writes a second at peak, so no client may
  take a large share of that.
- Abuse: a client that creates a million links is filling the code space or
  hiding spam.
- Cost: each request to a paid service behind ours costs money.

Write the number from the reason. "60 creations a minute per client" can be
tested and defended; "not too many" cannot.

## Who to count

The limit needs a key, the identity that gets the allowance:

| Key             | Fits when                                     | Breaks when                                                   |
| --------------- | --------------------------------------------- | ------------------------------------------------------------- |
| API key or user | Clients sign in.                              | Anyone can create a new account for free.                     |
| IP address      | Clients are anonymous.                        | Many people share one address, such as a school or an office. |
| Both            | You want a per-user limit and a floor per IP. | It costs a second counter on every request.                   |

## Two ways to count

A fixed window counts requests in each clock minute and resets at the boundary.
It is one integer per client.

Guess first. The limit is 60 requests a minute. What is the most a client can
send within two seconds without being refused?

1. 2
2. 60
3. 120

<details data-answer="3">
<summary>Result</summary>

The third. The client sends 60 requests at 12:00:59 and 60 more at 12:01:00.
Each minute holds 60, so no request breaks the rule.

</details>

That boundary is the flaw of a fixed window.

A token bucket gives each client a bucket that holds a burst of tokens and
refills at a steady rate. A request takes one token, and an empty bucket means
the request is refused:

```text
bucket size   60 tokens          the largest burst
refill rate   1 token a second   the long-run rate
```

The client may send 60 at once, then one a second. The bucket needs two numbers
per client, the token count and the time of the last refill, and it has no
boundary to game.

Both limits promise one request a second over a long run. They differ in the
short run. Move the slider to see the most one client can send in any span of
that length:

```figure
burst-bound
```

In any span of T seconds a bucket of size B that refills at r a second lets
through at most B + rT. The fixed window lets through 60 for each window the
span touches, and a span of two seconds can touch two. At two seconds the window
allows 120 and the bucket of 60 allows 62. Over three minutes they meet again:
240 against 240. The bucket's size is the burst you chose; the window's double
burst is an accident of the clock.

A smaller bucket cuts the burst but also refuses honest clients that work in
bursts, such as an import that sends 30 links at once. Size the bucket to the
largest burst a real client sends, and the rate to what it sends over an hour.

## Where the counters live

With one server, a counter in its memory is enough. With ten servers behind a
load balancer, each sees a tenth of a client's requests, so each counter
undercounts and the client gets ten times its allowance. The counters need one
shared home that every server reads and writes, such as Redis.

Two servers that read a counter, add one and write it back can both read 59 and
both write 60. The update must be atomic: Redis's `INCR` adds one in a single
step, and a script can run a bucket's refill and take as one step.

Counters are small. A million active clients at 100 bytes each take 100 MB, one
node's memory. Give each counter a time to live, so a client that goes away
leaves nothing behind.

## Limits add up

A limit per client does not cap the total. The database takes 120 creations a
second. Give 2,000 API keys a bucket of 60 each and they can, together, send
2,000 × 60 = 120,000 in one second: a thousand times what the database takes.
That never happens on an ordinary day, because clients do not move together. It
happens when they do: a nightly job that every customer schedules for midnight,
or every client retrying the moment an outage ends.

So protect the shared resource with its own limit, one bucket for all clients
together, sized below what the resource takes:

```text
per key     bucket 60, refill 1/s      stops one client taking the rest's share
global      bucket 20, refill 100/s    at most 20 + 100 = 120 in any second
```

The global bucket refuses with the same 429 when the total is over. A refusal
from it is not the client's fault, so its `Retry-After` should spread the
retries out, not name the same second for everyone.

## When the limiter fails

The shared store can go down. The service chooses what a request does then:

- Fail open: allow every request. The service stays up, without a limit for as
  long as the store is down.
- Fail closed: refuse every request. The limit holds, and so does the outage.

For a service whose job is to answer, such as the redirect, failing open is
usual. A limit that guards money or an expensive path may fail closed. Say which
you chose, and why.

## What the client sees

A refused request returns `429 Too Many Requests` with a `Retry-After` header
that says in seconds when to try again. A client that is told when to retry does
not hammer the service in the meantime.

## Where rate limits go wrong

- **The window boundary.** A fixed window lets a client send its allowance twice
  in two seconds. Use a bucket, or a sliding window, where bursts matter.
- **Counters on each server.** Ten servers with their own counters give each
  client ten allowances. The counter lives in one shared store.
- **A read, then a write.** Two servers that read 59 and both write 60 let a
  request through that should have been refused. The check and the update are
  one atomic step.
- **Allowances that add up past capacity.** Per-client limits stop one client.
  Only a global limit stops all of them moving together.
- **One address, many people.** An office or a school behind one IP gets one
  allowance for hundreds of people. Count by key where clients sign in.
- **Retries in step.** Clients refused in the same second and told to retry in
  the same second come back together. Add a random spread to `Retry-After`, and
  to the client's own backoff.
- **A limiter that takes the service down.** If every request waits on the
  counter store, its outage is your outage. Set a short timeout on the check and
  decide in advance whether to fail open or closed.

```exercise
shortener-rate-limit
```

The next exercise starts from an outage that every client caused together, while
each one stayed inside its limit.

```exercise
midnight-imports
```
