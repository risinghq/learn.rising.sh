# Hints

1. One RK4 step needs four slopes of the pair `(x, v)`. The slope of `x` is `v`
   and the slope of `v` is `-x - b * v + cos(w * t)`.
2. The drive depends on the time, so the slope function takes `t` and the
   half-step slopes use `t + dt / 2`.
3. Keep a running `peak`. Update it only after `t` passes 200, so the start
   stays out of the measurement.
