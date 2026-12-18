# Hints

1. Between samples `i` and `i + 1` the crossing is at
   `times[i] + (times[i + 1] - times[i]) * (-values[i]) / (values[i + 1] - values[i])`.
2. Collect the crossings in a list. A downward crossing is not one of them.
3. The average gap is `(last - first) / (count - 1)`.
