# Rate limiting

A service shares its capacity between all its clients, so one client that sends
too much takes it from the rest. A rate limit caps what one client may do in a
period and answers the excess with an error. This lesson covers who to count,
two ways to count, and where the counters live.

You need the API design from the previous lesson, and to know what a status code
is.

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
It is one integer per client. Its flaw is the boundary: a client can send 60
requests at 12:00:59 and 60 more at 12:01:00, 120 in two seconds, and break no
rule.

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

```exercise
shortener-rate-limit
```
