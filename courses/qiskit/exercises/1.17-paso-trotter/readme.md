# Un paso de Trotter

Completa `paso_trotter(J, h, dt)`: `J` es el acoplamiento, `h` el campo y `dt`
el paso de tiempo. Devuelve un circuito de 2 qubits con una `rzz` entre los dos
y después una `rx` en cada uno, de modo que sea el paso de Trotter de $H =
J\,Z_0Z_1 + h\,(X_0 + X_1)$. Ojo: `rzz(θ, a, b)` aplica
$e^{-i\frac{θ}{2}Z_aZ_b}$ y `rx(θ, q)` aplica $e^{-i\frac{θ}{2}X_q}$, así que el
ángulo que escribes no es $J\,dt$ a secas.
