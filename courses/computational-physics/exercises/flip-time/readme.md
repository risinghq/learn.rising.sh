# First flip

In `flip_time.py`, write `flip_time(times, angles)`. The file already imports
`math`.

`times` and `angles` are lists of equal length. `angles[i]` is the angle of the
outer arm of a double pendulum at `times[i]`, in radians. The arm has flipped
when it has swung past straight up, that is when `abs(angle)` is greater than
`math.pi`.

Return the first time at which the arm has flipped. Return `None` if it never
does. An angle of exactly `math.pi` has not flipped yet.
