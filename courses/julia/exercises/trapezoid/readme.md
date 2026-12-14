# Integrate with the trapezoid rule

In `trapezoid.jl`, write `trapezoid(f, a, b, n)`. Split $[a, b]$ into `n`
intervals of width $h = (b - a)/n$, evaluate `f` at the `n + 1` points, and
return

$$h\left(\tfrac12 f(x_0) + f(x_1) + \dots + f(x_{n-1}) + \tfrac12 f(x_n)\right)$$

Use `range` for the points and broadcast `f` over them.
