# Find a sine weight

In `sine_coefficient.py`, write `sine_coefficient(f, n, slices=2000)`. The file
already imports `sin` and `pi`.

Return the weight of $sin(n t)$ in the function `f` on the range $-pi$ to $pi$:

$$ b_n = 1/pi integral_(-pi)^(pi) f(t) sin(n t) dif t $$

Use the midpoint rule with `slices` equal slices. Round the answer to 4
decimals.

For the sawtooth `f(t) = t`, the weights are 2.0, -1.0, 0.6667 for $n = 1, 2,
3$. For the square wave, which is 1 for positive `t` and -1 for negative `t`,
the weights are 1.2732, 0.0, 0.4244.
