# Accept or reject

In `accept_move.py`, write `accept_move(delta_e, kT, u)`. It decides a
Metropolis trial. `delta_e` is the energy change of the flip, `kT` is the
temperature in energy units and `u` is a uniform number in `[0, 1)`.

Accept (return `True`) when the energy does not rise. Otherwise accept when
`u < exp(-delta_e / kT)`.
