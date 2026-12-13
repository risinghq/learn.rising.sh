# Hints

1. The first measurement needs a classical bit and must happen before the `if`.
2. `qc.if_test` takes a pair `(bit, value)` and runs its block when the measured
   bit equals that value.
3. Inside the block, flip the qubit back. After the block, measure it into the
   second classical bit.
