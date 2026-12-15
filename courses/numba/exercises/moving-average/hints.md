# Hints

1. Neighbouring windows share `w - 1` values. Adding them up again is wasted
   work.
2. Keep a running total. To move one step, add the value that enters the window
   and subtract the one that leaves.
3. Add up the first window with a loop, store its mean, then loop over the rest:
   `total += x[i + w - 1] - x[i - 1]` for output `i`.
