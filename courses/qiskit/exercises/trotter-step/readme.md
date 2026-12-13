# A Trotter step

Complete `trotter_step(J, h, dt)`, where `J` is the coupling, `h` the field and
`dt` the time step. Return a 2-qubit circuit with an `rzz` between the two
qubits and then an `rx` on each, so that it is the Trotter step of $H =
J\,Z_0Z_1 + h\,(X_0 + X_1)$. Careful: `rzz(θ, a, b)` applies
$e^{-i\frac{θ}{2}Z_aZ_b}$ and `rx(θ, q)` applies $e^{-i\frac{θ}{2}X_q}$, so the
angle you write is not simply $J\,dt$.
