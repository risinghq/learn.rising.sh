# Metropolis steps

In `metropolis_steps.py`, write `metropolis_steps(spins, kT, trials)`. `spins`
is a ring of `+1` and `-1` with coupling `J = 1`. `trials` is a list of pairs
`(i, u)`. For each pair, in order:

1. Find the energy change if spin `i` flips: `2 * s[i] * (s[i-1] + s[i+1])`.
2. Accept when the change is not positive, or when `u < exp(-change / kT)`.
3. On accept, flip the spin.

Each trial sees the spins left by the trials before it. Return the new list. The
input list must not change.
