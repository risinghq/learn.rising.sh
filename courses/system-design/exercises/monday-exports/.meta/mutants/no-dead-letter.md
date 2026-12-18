# Monday exports

## Why it was slow

> Work out how busy the worker is on an average hour and on Monday's hour, and
> what that does to the time from request to email.

One worker finishes 60 / 20 = 3 a minute. Average 2 / 3 = 67% busy, 60 s per
request. Monday 2.7 / 3 = 90% busy, 200 s per request.

## The second copies

> Say what the 30 s timeout does to the 65 s exports, and what that does to the
> worker's capacity on Monday.

Each 65 s export is handed out again at 30 s and runs at least twice. Average
work 0.9 × 15 + 0.1 × 130 = 26.5 s, so at most 2.26 a minute, below Monday's
2.7. The queue grows all hour.

## The fix

> Change the timeout, the number of workers and the handling of the bad request.
> Show how busy the workers are on Monday and the wait that gives.

Timeout 3 minutes, extended while running; files named by export id. Two
workers: 2.7 / 6 = 45% busy, at most 36 s. Bad request to a dead-letter queue
after 3 tries; alert when the oldest request is 5 minutes old.

## Check

- [x] Without repeats, 2 a minute against 3 a minute is 67% busy and Monday's
      2.7 is 90%, so a request takes about 3 and 10 times the 20 s.
- [x] A 30 s timeout hands every 65 s export out again, so it runs at least
      twice and the average work rises to at least 26.5 s.
- [x] At 26.5 s one worker finishes at most 2.26 a minute, below Monday's 2.7,
      so the queue grows all hour.
- [x] My timeout is longer than the longest export, or the worker extends it
      while it runs, and a repeat writes the same file.
- [x] I chose a worker count that keeps Monday at or under 70% busy and worked
      out the wait.
- [ ] An export that always fails moves to a dead-letter queue after a few
      tries, and I alert on the age of the oldest request.
