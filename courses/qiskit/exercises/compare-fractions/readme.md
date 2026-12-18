# Compare two noise fractions

Write `separation(before, after)`. Each argument is a dictionary of counts from
the same GHZ circuit. A shot is good when all its bits are equal.

1. Compute the fraction of good shots $p$ in each dictionary.
2. Its variance is $p (1 - p) \/ N$, where $N$ is the shots of that dictionary.
3. Return the fraction after minus the fraction before, divided by the standard
   error of that difference.

A result between $-2$ and $2$ does not show that anything changed.
`separation({"00": 80, "01": 20}, {"00": 90, "10": 10})` returns 2.0.
