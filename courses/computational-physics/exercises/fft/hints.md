# Hints

1. The base case is `len(samples) == 1`. Return a copy of the list.
2. `samples[0::2]` is the even half and `samples[1::2]` the odd half.
3. Make a result list of `size` zeros. Fill the first half and the second half
   in one loop over `n` in `range(size // 2)`.
4. Compute `twist = cmath.exp(-2j * pi * n / size) * odd[n]` once, then use it
   with a plus and a minus.
