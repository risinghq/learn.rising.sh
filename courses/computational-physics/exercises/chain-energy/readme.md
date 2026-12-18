# Chain energy

In `chain_energy.py`, write `chain_energy(spins, J)`. `spins` is a list of `+1`
and `-1` values on a ring, so the last spin is a neighbour of the first. The
energy is

`E = -J * (sum of s[i] * s[i+1] over every bond)`

A ring of `N` spins has `N` bonds.
