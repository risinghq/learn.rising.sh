# Integrate with Simpson's rule

In `simpson.jl`, write `simpson(f, a, b, n)`. Split $[ a , b ]$ into `n`
intervals of width $h = ( b - a ) / n$, evaluate `f` at the `n + 1` points, and
return

$$
h / 3 lr((f ( x_0 ) + 4 f ( x_1 ) + 2 f ( x_2 ) + ... + 2 f ( x_(n - 2) ) + 4 f ( x_(n - 1) ) + f ( x_n )))
$$

The weights pair up intervals, so `n` must be even. For an odd `n`, throw an
`ArgumentError` instead of returning a wrong number.
