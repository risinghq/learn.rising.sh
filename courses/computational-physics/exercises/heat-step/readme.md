# Heat step

In `heat_step.py`, write `heat_step(temps, eta)`. `temps` is a list of rod
temperatures at equal spacing. Return the list one time step later by the
forward-time, centred-space rule:

`new[i] = temps[i] + eta * (temps[i+1] + temps[i-1] - 2 * temps[i])`

The two end values are held at their old value. The input list must not change.
