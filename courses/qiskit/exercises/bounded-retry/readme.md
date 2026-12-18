# Retry, but not forever

Write `bounded_retry(angle, tries)`. It returns a circuit with one qubit and one
classical register named `c` of one bit. The circuit repeats these steps at most
`tries` times:

1. Apply `ry(angle)`.
2. Measure the qubit into the bit.
3. If the bit is 1, leave the loop.

Use `for_loop` and `break_loop`. There is no reset: a try that fails has just
measured 0, so the qubit is already in the state that the next try needs.

Each try succeeds with probability `sin(angle / 2) ** 2`. For `angle = pi / 3`
that is 0.25, so after three tries the bit is still 0 in about 42 % of the
shots.
