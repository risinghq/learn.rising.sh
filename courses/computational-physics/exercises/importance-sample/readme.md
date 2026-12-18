# Importance sampling

In `importance_sample.py`, write
`importance_integrate(f, p, inverse_cdf, uniforms)`.

Points are not drawn evenly. Each uniform number `u` becomes a point
`x = inverse_cdf(u)` that follows the density `p`. Each point counts
`f(x) / p(x)`. Return the average of those weights.
