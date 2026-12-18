# Hints

1. Build the list of differences with `zip`, and skip the pairs whose ideal
   value is 0.
2. An ideal value can be -1: compare its absolute value with `1e-9`.
3. Divide by the number of differences you kept.
4. Return `None` before dividing when that list is empty.
