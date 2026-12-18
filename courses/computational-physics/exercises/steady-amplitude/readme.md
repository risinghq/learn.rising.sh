# Measure the steady swing

In `steady_amplitude.py`, write `steady_amplitude(w, b)`. It integrates

$$
dot.double(x) = - x - b thin dot(x) + cos ( omega t )
$$

with RK4, starting from $x = 0$, $dot(x) = 0$ at $t = 0$, with a step of 0.01
and 30000 steps (up to $t = 300$). It returns the largest $| x |$ over the steps
with $t > 200$, after the start has faded.
