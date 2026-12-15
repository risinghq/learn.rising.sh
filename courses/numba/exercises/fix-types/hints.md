# Hints

1. The error says Numba cannot unify two types for the return value. A compiled
   function returns one type on every path.
2. One `return` gives a number and the other gives an array.
3. Return an array of the same length on both paths: `np.full(len(values), lo)`.
