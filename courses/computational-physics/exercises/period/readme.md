# Measure the pendulum's period

In `period.py`, write `period(theta0, dt=0.001)`. Release a pendulum with
`g = L = 1` at rest from `theta0` radians (between 0 and π, π excluded).
Integrate it with leapfrog, with acceleration `-sin(theta)`, until `theta`
reaches 0 or turns negative. Return the full period: 4 times the moment of the
crossing.

The crossing falls between two steps. Interpolate between them.
