# Count the broadcasts

Write `count_broadcasts(circuit)`, which returns how many broadcasts the `if`s
of a circuit need.

1. Walk the instructions in order. Each `if` has a condition `(target, value)`,
   where the target is a bit or a whole register.
2. The first `if` on a target costs one broadcast.
3. A later `if` on the same target is free, unless a measurement has written to
   one of its bits since the last broadcast of that target. Then it costs one
   more.
4. A bit and the register that contains it are different targets.

With a register `c0` and no measurement in between, `(c0, 1)` followed by
`(c0, 3)` gives `1`. With a measurement into `c0[0]` between them it gives `2`.
