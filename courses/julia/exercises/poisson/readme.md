# Poisson in one dimension

Solve −u″(x) = f(x) on the interval (0, 1) with u(0) = u(1) = 0. Put `n`
interior points at `x_i = i·h` with `h = 1 / (n + 1)`, and replace the second
derivative with the central difference:

```text
−u[i-1] + 2u[i] − u[i+1] = h² f(x_i)
```

In `poisson.jl`, write `solve_poisson(f, n)`. It returns the vector of `n`
values `u(x_i)`.

The system is tridiagonal, so a test solves it with `n = 200_000`. A dense
matrix of that size would need hundreds of gigabytes.
