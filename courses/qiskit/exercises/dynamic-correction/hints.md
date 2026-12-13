# Hints

1. The first measurement needs a classical bit and must happen before the `if`.
2. Use `qc.if_test((qc.clbits[0], 1))` to branch on that measurement.
3. Inside the block add `qc.x(0)`, then measure with `qc.measure(0, 1)`.
