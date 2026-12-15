# Count clicks without slowing redirects

The product team wants a click count for each short link, per day. The shortener
answers about 4,000 redirects a second, 12,000 at peak, and a redirect must
still finish within 50 ms at the 99th percentile. Write in `design.md`:

- how a redirect records a click, and why that keeps the redirect fast;
- the queue's size: the event rate, the bytes a day, and how long it keeps
  events;
- how the workers write the counts, and how many database writes that makes at
  peak;
- what happens when an event is delivered twice, and when the workers are down
  for an hour.

Then check your design against the points under `## Check` and tick each one.
