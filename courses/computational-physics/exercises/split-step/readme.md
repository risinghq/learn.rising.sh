# One split step

In `split_step.py`, write `split_step(psi, V, x, dt)`. It advances a quantum
wave function by one time step `dt`. Use units where `hbar = 1` and `m = 1`, so

`i * d(psi)/dt = -1/2 * d2(psi)/dx2 + V * psi`

`psi` is a complex array on the evenly spaced grid `x`, and `V` is the potential
on the same grid. Do the step in three parts, a half step of potential, a full
step of kinetic energy, and a half step of potential:

1. Multiply by `exp(-1j * V * dt / 2)`.
2. Take the FFT. Multiply by `exp(-1j * k**2 * dt / 2)`, where `k` are the wave
   numbers of the grid. Take the inverse FFT.
3. Multiply by `exp(-1j * V * dt / 2)` again.

Return the new array.
