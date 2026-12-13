# Hints

1. There is one pass manager per level. Repeat the same step four times and
   change only the level.
2. Loop over `range(4)`. The `ecr` is the two-qubit gate of this chip, so look
   for it by name in the counts of the transpiled circuit.
3. `count_ops()` returns a dictionary of name to count. If the gate does not
   appear, the count is 0.
