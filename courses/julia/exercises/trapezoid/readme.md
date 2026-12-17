# Integrate with the trapezoid rule

In `trapezoid.jl`, write `trapezoid(f, a, b, n)`. Split $[ a , b ]$ into `n`
intervals of width $h = ( b - a ) / n$, evaluate `f` at the `n + 1` points, and
return

$$
h lr((inline(1/2) f ( x_0 ) + f ( x_1 ) + ... + f ( x_(n - 1) ) + inline(1/2) f ( x_n )))
$$

Use `range` for the points and broadcast `f` over them.
