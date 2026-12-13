# Hints

1. The chain is a path. Each qubit connects to the next one and to nobody else.
2. `rz` is already added on every qubit. `sx`, `x` and `measure` are added the
   same way, and `cz` only on the neighbor pairs.
3. Single-qubit gates take a dictionary with keys `(q,)`. `cz` takes one with
   keys `(a, b)`. The value of each key can be `None` or an
   `InstructionProperties`.
