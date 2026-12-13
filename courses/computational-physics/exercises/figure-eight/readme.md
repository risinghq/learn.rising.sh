# Close the figure eight

In `figure_eight.py`, write
`simulate(positions, velocities, masses, dt, steps)`. Integrate the bodies with
leapfrog for `steps` steps of `dt`, using the `accelerations` the file already
has, and return the tuple `(positions, velocities)` at the end.

Leave the arrays you receive unchanged. NumPy's `+=` writes into the caller's
array, so work on copies.

The file's last lines run one period of the lesson's figure eight and print how
far the bodies land from where they started.
