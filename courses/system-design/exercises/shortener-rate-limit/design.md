# URL shortener: rate limiting

## Who and how many

> The key you count, the allowance each key gets in a period, and why that
> number.

## How it counts

> The counting method, and where the counters live so that 10 servers share
> them.

## Memory

> The memory the counters take for 1 million active clients.

## What the client sees

> The response a refused client gets, and what you do when the counter store is
> down.

## Check

- [ ] I named the key I count: an API key, an IP address or both.
- [ ] I gave a number for the allowance and the reason it is that number.
- [ ] My counters live in one store that all 10 servers share, and the update is
      atomic.
- [ ] I worked out the counters' memory for 1 million clients.
- [ ] A refused client gets a 429 and is told when to retry.
- [ ] I said whether the limiter fails open or closed when its store is down,
      and why.
