# Cross a surface

In `section_crossings.py`, write `section_crossings(states)`.

`states` is a list of `(x, y, px, py)` tuples, taken at equal time steps. Find
each place where `x` goes from below zero to zero or above: `states[i][0] < 0`
and `states[i + 1][0] >= 0`. Place the crossing by linear interpolation between
the two states, and return `(y, py)` there. Return the crossings in time order.
Return an empty list when there are none.
