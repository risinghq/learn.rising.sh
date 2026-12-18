# Hints

1. Turn `u` into `x` with `inverse_cdf(u)` before you call `f` or `p`.
2. Weight by dividing: `f(x) / p(x)`. Where `p` is large, points are common, so
   each counts less.
3. Average the weights with a sum divided by the count.
