# Hints

1. Walk through the times in order and stop at the first one that meets the
   condition.
2. The three lists move together. `zip` walks them at the same time.
3. Compare the absolute value of the difference with `tol`, return the time
   inside the loop and leave `None` for when the loop ends.
