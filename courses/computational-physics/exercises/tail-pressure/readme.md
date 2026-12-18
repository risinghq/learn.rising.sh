# Tail pressure

In `tail_pressure.py`, write `tail_pressure(rho, rc)`. It returns the pressure
that the pairs beyond the cutoff `rc` would add, in reduced units, assuming
`g(r) = 1` there.

`P_tail = (16 / 3) * pi * rho**2 * (2/3 * rc**-9 - rc**-3)`

`rho` is the number density. The result is negative, because the far pairs
attract.
