# Low-pass filter

In `low_pass.py`, write `low_pass(samples, cutoff)`. The file already holds
`dft(samples, sign=-1)`. Calling it with `sign=1` flips the sign in the
exponent, which is the way back.

Return a list of real numbers. The steps are:

1. Transform the samples.
2. Set bin $n$ to 0 when the frequency `min(n, N - n)` is above `cutoff`.
3. Transform back with `sign=1` and divide by $N$.
4. Return the real parts.

A bin at the cutoff is kept.
