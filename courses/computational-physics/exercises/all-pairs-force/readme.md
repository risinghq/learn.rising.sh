# Forces in a periodic box

In `all_pairs_force.py`, write `all_pairs_force(pos, L, rc)`. `pos` is a NumPy
array of shape `(N, 3)` and `L` is the box length. Return an `(N, 3)` array with
the Lennard-Jones force on each atom, in reduced units.

For each pair:

1. Take the separation vector `d = pos[i] - pos[j]`.
2. Apply the minimum image: `d -= L * round(d / L)`.
3. Skip the pair if `|d| >= rc`.
4. The force on atom `i` is `f(r) * d / r`, where
   `f(r) = 24 * (2 * r**-13 - r**-7)`. The force on atom `j` is its negative.
