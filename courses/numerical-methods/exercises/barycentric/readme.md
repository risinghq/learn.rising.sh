# Evaluate a thousand points

Write two functions in `barycentric.py`.

`weights(xs)` returns the list of weights $w_i = 1/(product_(j != i) ( x_i - x_j
))$.

`evaluate(xs, ys, w, x)` returns the interpolant at `x` with the barycentric
formula:

$$
p ( x ) = (sum_i (w_i y_i)/(x - x_i))/(sum_i w_i/(x - x_i)) .
$$

When `x` equals one of the `xs`, return the matching `ys` value. The tests also
pass weights of their own, so `evaluate` must use the `w` it is given.
