# Hints

1. An expectation value of Z is an average: bit 0 counts $+ 1$ and bit 1 counts
   $- 1$.
2. Loop over the string and count pairs of the dictionary, and pick the
   character of qubit `k` counting from the right.
3. For each string, add count times sign, then divide by the total number of
   shots, which is the sum of the counts.
