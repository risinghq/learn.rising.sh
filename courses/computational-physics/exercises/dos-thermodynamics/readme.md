# DOS thermodynamics

In `dos_thermodynamics.py`, write `dos_thermodynamics(energies, ln_g, kT)`.
`energies` lists the energy levels of a system. `ln_g` lists the natural log of
the number of states at each level. Return `(U, C)`: the mean energy and the
heat capacity at temperature `kT`.

The weight of a level is `g * exp(-E / kT)`. Then `U = <E>` and
`C = (<E^2> - <E>^2) / kT^2`. Work with `ln_g` and never call `exp` on it alone:
`ln_g` can be so large that `exp(ln_g)` overflows.
