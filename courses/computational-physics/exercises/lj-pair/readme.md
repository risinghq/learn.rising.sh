# The Lennard-Jones pair

In `lj_pair.py`, write `lj_pair(r)`. Two atoms sit a distance `r` apart. Use
reduced units, where the length scale and the well depth are both 1. Return a
tuple `(energy, force)`:

`energy = 4 * (r**-12 - r**-6)`

`force = -d(energy)/dr = 24 * (2 * r**-13 - r**-7)`

A positive force pushes the atoms apart. A negative force pulls them together.
