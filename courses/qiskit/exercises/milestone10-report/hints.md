# Hints

1. The column with noise comes from the counts, not from the ideal state; each
   `0` bit adds `+1` and each `1` bit subtracts `1`.
2. In `results`, change `noisy` using `counts`; in `report`, add the sentence to
   `citations` only if there is a `qpu`.
3. The form is
   `sum(v * sum(1 - 2 * int(b) for b in s) for s, v in counts.items()) / (___ * ___)`.
