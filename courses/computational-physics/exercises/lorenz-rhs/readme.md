# Write the Lorenz equations

In `lorenz_rhs.py`, write `lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3)`.
`state` is the list `[x, y, z]`. Return the list of derivatives:

```text
dx/dt = sigma * (y - x)
dy/dt = x * (rho - z) - y
dz/dt = x * y - beta * z
```
