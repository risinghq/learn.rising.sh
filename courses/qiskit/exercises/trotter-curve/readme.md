# Magnetization curve

Write `trotter_curve(n, J, h, dt, K)`: `n` spins, coupling `J`, field `h`, time
step `dt` and `K` steps. It returns a list of `K + 1` numbers: the expectation
value of `magnetization(n)` at the times $k\,dt$, for $k = 0, \dots, K$, with
the chain starting in $|0\dots0\rangle$. `trotter(n, J, h, dt, steps)` and
`magnetization(n)` are already written. Careful: the point $k = 0$ counts too,
and `expectation_value` returns a complex number.
