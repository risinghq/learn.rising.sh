# Swap accept

In `swap_accept.py`, write `swap_accept(kT_a, kT_b, energy_a, energy_b, u)`. Two
copies of one system run at temperatures `kT_a` and `kT_b`. Their current
energies are `energy_a` and `energy_b`. Return `True` when the two copies should
swap configurations.

With `beta = 1 / kT`, accept when
`u < exp((beta_a - beta_b) * (energy_a - energy_b))`. A swap that has a ratio of
1 or more is always accepted. Do not call `exp` with a number large enough to
overflow.
