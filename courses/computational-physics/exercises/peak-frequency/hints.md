# Hints

1. Take the sizes `abs(value)` of the first half of the bins, from 1 to
   `count // 2`.
2. Find the index of the largest size. `max(range(...), key=...)` does it.
3. Bin `n` is at `n * rate / count` Hz.
4. Round the answer to 2 decimals.
