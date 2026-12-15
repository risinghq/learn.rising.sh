# URL shortener: rate limiting

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Who and how many

Signed-in clients are counted by API key, anonymous ones by IP address. Each key
may create 60 links a minute. The database takes 120 writes a second at peak,
which is 7,200 a minute. A limit of 60 a minute lets 120 busy clients fill the
peak, and an ordinary user creates a few links a day, so the limit never touches
a person. An IP address gets 20 a minute, lower than a key, because many people
can share an address but each of them rarely creates more than a handful.

## How it counts

A token bucket per key: it holds 60 tokens, and refills at one token a second. A
burst of 60 passes, and the long-run rate is 60 a minute. There is no window
boundary for a client to exploit.

The buckets live in Redis, shared by all 10 servers. A small Redis script reads
the bucket, refills it from the time since the last request and takes a token as
one atomic step, so two servers cannot both take the last token. Each key
expires after two minutes without use.

## Memory

```text
1,000,000 clients × 100 B = 100 MB
```

One Redis node holds this easily.

## What the client sees

A refused client gets `429 Too Many Requests` with `Retry-After` set to the
seconds until the bucket holds a token. A well-behaved client waits.

If Redis is down, the limiter fails open: creations go on without a limit.
Creating a link is the service's job, and a short outage of the limiter costs
less than refusing every user. An alert fires at once, and the database's own
write capacity is the last guard.
