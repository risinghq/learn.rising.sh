# Monday exports

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Why it was slow

```text
work per export    0.9 × 15 s + 0.1 × 65 s = 20 s
worker finishes    60 / 20 = 3 a minute
average hour       2 / 3 = 67% busy    20 s / (1 − 0.67) = 60 s
Monday 9:00        2.7 / 3 = 90% busy  20 s / (1 − 0.90) = 200 s
```

Even with no other fault, Monday's hour puts the worker at 90% and a request
waits ten times its own work. The export code is not slow; the worker is full.
Making the export 10% faster moves Monday from 90% to 81% busy, which still
waits more than five times the work.

## The second copies

A 65 s export is still running when its 30 s timeout runs out, so the queue
hands it out again and the worker builds it a second time later. Every long
export runs at least twice:

```text
work per export    0.9 × 15 s + 0.1 × 130 s = 26.5 s at least
worker finishes    60 / 26.5 = 2.26 a minute at most
Monday 9:00        2.7 a minute in, 2.26 out: the queue grows all hour
```

Arrivals above capacity have no steady wait: each request waits behind all the
ones left over before it. By 10:00 about 26 exports are left over, more than ten
minutes of work, and the random clumps add the rest of the 15 minutes. The bad
request adds its own failed tries on top, forever.

## The fix

```text
timeout       3 minutes, and the worker extends it every 30 s while it runs
repeat        the file is named by the export id, so a second run overwrites it
workers       2 on the same queue: 6 a minute
Monday 9:00   2.7 / 6 = 45% busy   at most 20 s / (1 − 0.45) ≈ 36 s
bad request   to a dead-letter queue after 3 failed tries, with an alert
alert         when the oldest request is more than 5 minutes old
```

The curve for one worker is an upper bound here: two workers on one queue wait
less than two workers with a queue each. A third worker buys little more at 30%
busy.
