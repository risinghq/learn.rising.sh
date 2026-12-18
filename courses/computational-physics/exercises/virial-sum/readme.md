# Virial sum

In `virial_sum.py`, write `virial_sum(pos, L, rc)`. `pos` is a NumPy array of
shape `(N, 3)`, `L` is the box length and `rc` is the cutoff. Return the virial

`W = sum over pairs i < j of r_ij · f_ij`

for the Lennard-Jones force in reduced units. It is a single number.

For each pair:

1. Take the separation `d = pos[i] - pos[j]` and apply the minimum image:
   `d -= L * round(d / L)`.
2. Skip the pair if `|d| >= rc`.
3. Add `r * f(r) = 24 * (2 * r**-12 - r**-6)`.
