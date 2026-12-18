# Hints

1. The loop runs `round(t / dt)` steps. Each step is one RK4 step of the pair
   `(x, v)`.
2. The slope of `x` is `v` and the slope of `v` is `-x - b * v`. Nothing here
   depends on the time.
3. Return the energy, not the position: `0.5 * (x * x + v * v)`.
