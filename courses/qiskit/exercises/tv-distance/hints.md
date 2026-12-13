# Hints

1. Compare fractions, not counts: divide each count by the total of its
   dictionary.
2. Loop over the union of the keys of `a` and `b`: a bitstring missing from a
   count has value 0.
3. For each bitstring `x`, `abs(a.get(x, 0) / sum(a.values()) - ...)`. Add them
   all up and divide by 2.
