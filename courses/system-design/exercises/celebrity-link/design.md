# Celebrity link

## Where the load lands

> Follow one second of the 200,000 reads. Which part takes them, how much over
> its limit is it, and what happens each time the key expires?

## Fix

> Change the design so the hour passes without an outage. Say what each change
> costs.

## Check

- [ ] All 200,000 reads a second land on the one cache node that holds the key,
      twice what it serves.
- [ ] When the key expires, about 1,000 reads miss before the first fetch
      returns, and all of them reach the database.
- [ ] My fix spreads the hot key's reads beyond one cache node.
- [ ] My fix lets at most one read per server fetch an expired key.
- [ ] I said how stale the link can be under my fix, and why that is acceptable.
