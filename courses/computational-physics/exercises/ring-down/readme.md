# Watch the ringing fade

In `ring_down.py`, write `ring_down(b, t)`. It integrates the undriven, damped
oscillator

$$
dot.double(x) = - x - b thin dot(x)
$$

with RK4 and a step of 0.01, starting from $x = 1$, $dot(x) = 0$ at time 0. It
returns the energy $E = 1/2 ( x^2 + dot(x)^2 )$ at time `t`.

The energy starts at 1/2 and falls by about the factor $e^(-b t)$.
