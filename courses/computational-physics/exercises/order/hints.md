# Hints

1. Call `final_error` twice: once with `dt` and once with `dt / 2`.
2. The coarse error is larger, so the ratio coarse over fine is above 1.
3. `math.log2(ratio)` gives the exponent. Euler should give about 1 and leapfrog
   about 2.
