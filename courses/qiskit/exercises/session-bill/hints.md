# Hints

1. Sort the jobs by start. The charge is the time of the jobs plus the part of
   each wait that is charged.
2. A wait of `gap` seconds charges `min(gap, ttl)`.
3. Each job is followed by one wait. It ends at the start of the next job, or at
   `closed` after the last one. `zip` the ends with the starts shifted by one
   and with `closed` added.
