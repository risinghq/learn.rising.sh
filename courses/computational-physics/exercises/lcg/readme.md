# Linear congruential generator

In `lcg.py`, write `lcg(seed, a, c, m, n)`.

It returns a NumPy array of `n` numbers in `[0, 1)`. Start from the integer
`seed`. Each step updates the integer state:

`x = (a * x + c) % m`

and the number it returns is `x / m`. The seed itself is not returned: the first
number comes from the first update.
