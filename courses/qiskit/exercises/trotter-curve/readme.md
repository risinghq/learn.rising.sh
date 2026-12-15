# The Trotter curve

Write `trotter_curve(n, J, h, dt, K)`. It returns the list of $M_Z = 1/n sum_i
chevron.l Z_i chevron.r$ after 0, 1, ..., `K` Trotter steps from `|0...0⟩`. Each
step puts `rzz` on every bond and `rx` on every spin. That is `K + 1` numbers,
and the first is 1. Careful with the angle: Qiskit rotates by half the angle you
pass, so each gate takes twice `J * dt` or `h * dt`. The curve must stay within
0.02 of the exact evolution.
